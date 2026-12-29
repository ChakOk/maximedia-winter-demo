import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { bank } from '../teatr/questions.js';
import { advance, gameDay, newRound, view } from '../teatr/round.js';
import { openGame } from '../server/game.mjs';
import { createApp } from '../server.mjs';

const before = Date.parse('2026-12-31T23:59:59.999+05:00');
const ip = '192.0.2.25';
const status = {action:'status'};
const start = {action:'start'};
const open = state => ({action:'open', roundId:state.roundId});
const answer = (state, choice) => ({action:'answer', index:state.index, roundId:state.roundId, choice});
const testLimit = 3;

test('Шаблон SQLite соответствует схеме и не содержит данных или ключей', () => {
  const template = new DatabaseSync(new URL('../server/quiz-template.sqlite', import.meta.url), {readOnly:true});
  const expected = new DatabaseSync(':memory:');
  expected.exec(readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8'));
  const schema = "SELECT name, replace(sql, char(13), '') AS sql FROM sqlite_schema ORDER BY name";
  assert.deepEqual(template.prepare(schema).all(), expected.prepare(schema).all());
  for (const table of ['settings', 'rounds', 'gifts']) {
    assert.equal(template.prepare('SELECT count(*) AS n FROM ' + table).get().n, 0);
  }
  template.close();
  expected.close();
});

function finish(game, token, score = 5) {
  let state = game.play(token, ip, start);
  for (let i = 0; i < 5; i++) state = game.play(token, ip, answer(state, i < score ? 0 : 1));
  assert.equal(state.score, score);
  return state;
}

test('В любые семь дней ровно 35 разных вопросов, смена в полночь UTC+5', () => {
  assert.deepEqual(bank.map(group => group.length), [7,7,7,7,7]);
  assert.equal(gameDay(before + 1), gameDay(before) + 1);
  for (let offset = -7; offset < 7; offset++) {
    const seen = new Set();
    for (let i = 0; i < 7; i++) {
      const now = before + (offset + i) * 86400000;
      const round = newRound(gameDay(now), 'test', () => i % 6);
      for (let j = 0; j < 5; j++) {
        const state = view(now, round, []);
        assert.equal(state.reset, now + 1);
        assert.equal(state.index, j);
        assert.equal(state.question.correct, undefined);
        assert.equal(state.question.why, undefined);
        assert.equal(new Set(state.question.options).size, 3);
        seen.add(state.question.text);
        const correct = bank[j][round.pack[j][0]][3][0];
        advance(round, answer(state, state.question.options.indexOf(correct)));
      }
      assert.equal(round.score, 5);
    }
    assert.equal(seen.size, 35);
  }
});

test('Старые, повторные и некорректные запросы не меняют счёт и не дают повторную попытку', t => {
  let time = before;
  const game = openGame(':memory:', {dailyLimit:testLimit, now:() => time, random:() => 0});
  t.after(game.close);
  const play = body => game.play('a', ip, body);
  const s = play(start);
  assert.deepEqual(play(start), s);
  assert.equal(play(open(s)).phase, 'play');
  for (const choice of [-1, 3, 0.1, '0', null]) assert.equal(play(answer(s, choice)).index, 0);
  assert.equal(play(answer(s, 0)).score, 1);
  assert.equal(play(answer(s, 0)).index, 1);
  time++;
  assert.equal(play(status).phase, 'home');
  assert.equal(play(start).index, 0);
  assert.equal(play(answer(s, 0)).index, 0);
});

test('Порог, граница шанса и пожелания при любом результате', t => {
  let roll = 16, draws = 0;
  const game = openGame(':memory:', {dailyLimit:testLimit, random:n => n === 100 ? (draws++, roll) : 0});
  t.after(game.close);
  for (let score = 0; score < 4; score++) {
    const state = finish(game, String(score), score);
    assert.equal(state.phase, 'wish');
    assert.ok(state.today.wish);
    assert.equal(game.play(String(score), ip, open(state)).awards.length, 1);
  }
  assert.equal(draws, 0);
  const success = finish(game, '4', 4);
  assert.equal(success.phase, 'gift');
  assert.equal(game.play('4', ip, open(success)).phase, 'win');
  roll = 17;
  const miss = finish(game, '5');
  assert.equal(game.play('5', ip, open(miss)).phase, 'wish');
  roll = 0;
  assert.equal(game.play('5', ip, open(miss)).phase, 'wish');
  assert.equal(draws, 2);
});

test('Общий лимит, граница суток, сохранение в SQLite, IP и однократная выдача', t => {
  const dir = mkdtempSync(join(tmpdir(), 'winter-game-'));
  const path = join(dir, 'test.sqlite');
  let time = before;
  const opts = {now:() => time, random:() => 0};
  let game = openGame(path, {...opts, dailyLimit:testLimit});
  t.after(() => {game.close(); rmSync(dir, {recursive:true, force:true});});
  const codes = new Set();
  for (let i = 0; i < testLimit; i++) {
    const token = 'token' + i;
    const s = finish(game, token);
    const win = game.play(token, ip, open(s));
    assert.match(win.today.code, /^[A-F0-9]{16}$/);
    codes.add(win.today.code);
    assert.deepEqual(game.play(token, ip, open(s)), win);
    assert.equal(win.awards.length, 1);
  }
  assert.equal(codes.size, testLimit);
  const first = [...codes][0];
  const checkDb = new DatabaseSync(path, {readOnly:true});
  const record = checkDb.prepare('SELECT ip_key, code_hash FROM gifts LIMIT 1').get();
  checkDb.close();
  assert.match(record.ip_key, /^[a-f0-9]{64}$/);
  assert.match(record.code_hash, /^[a-f0-9]{64}$/);
  game.close();
  game = openGame(path, opts);
  assert.deepEqual(game.play('stranger', ip, status).awards, []);
  assert.equal(game.play('token0', '2001:db8::1', status).today.code, first);
  const formatted = first.toLowerCase().match(/.{4}/g).join('-');
  assert.equal(game.office('check', formatted).redeemedAt, null);
  assert.equal(game.office('redeem', formatted).issued, true);
  assert.equal(game.office('redeem', formatted).issued, false);
  assert.equal(game.office('check', 'wrong'), null);
  const redeemed = game.play('token0', ip, status).today;
  assert.equal(redeemed.redeemed, true);
  assert.equal(redeemed.code, undefined);
  const late = finish(game, 'late');
  assert.equal(game.play('late', ip, open(late)).phase, 'wish');
  time++;
  const next = finish(game, 'token0');
  const win = game.play('token0', ip, open(next));
  assert.equal(win.phase, 'win');
  assert.notEqual(win.today.code, first);
  assert.equal(win.awards.length, 2);
  assert.equal(win.awards[1].redeemed, true);
});

test('HTTP скрывает служебные данные и учитывает одновременные открытия', async t => {
  const game = openGame(':memory:', {dailyLimit:testLimit, random:() => 0});
  const server = createApp(game, {officeKey:'test-only'});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {server.close(); game.close();});
  const url = 'http://127.0.0.1:' + server.address().port;
  const post = (body, cookie = '', path = '/api/teatr', authorization = '') => fetch(url + path, {
    method:'POST', headers:{'Content-Type':'application/json', cookie, authorization}, body:JSON.stringify(body)
  });
  for (const file of ['/server/game.mjs','/teatr/questions.js','/data/office.key','/data/quiz.sqlite','/.git/config']) {
    assert.equal((await fetch(url + file)).status, 404);
  }
  assert.match(await (await fetch(url + '/teatr/')).text(), /data-api="\/api\/teatr"/);
  assert.equal((await post(start)).status, 409);
  assert.equal((await post({action:'check'}, '', '/api/office')).status, 403);
  const players = await Promise.all(Array.from({length:12}, async () => {
    const initial = await post(status);
    const cookie = initial.headers.get('set-cookie').split(';')[0];
    assert.match(initial.headers.get('set-cookie'), /HttpOnly/);
    let s = await (await post(start, cookie)).json();
    for (let i = 0; i < 5; i++) s = await (await post(answer(s, 0), cookie)).json();
    return {s, cookie};
  }));
  const results = await Promise.all(players.map(async ({s,cookie}) => (await post(open(s), cookie)).json()));
  assert.equal(results.filter(s => s.phase === 'win').length, testLimit);
  assert.ok(results.every(s => s.today.code || s.today.wish));
  assert.doesNotMatch(JSON.stringify(results), /daily_limit|chance|ip_key|code_hash|remaining/);
  const code = results.find(s => s.today.code).today.code;
  const office = await post({action:'check', code}, '', '/api/office', 'Bearer test-only');
  assert.equal(office.status, 200);
  assert.equal((await office.json()).redeemedAt, null);
});
