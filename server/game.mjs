import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash, createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto';
import { advance, gameDay, newRound, view, wishFor } from '../teatr/round.js';

const digest = value => createHash('sha256').update(value).digest('hex');
const mac = (secret, value) => createHmac('sha256', secret).update(value).digest('hex');
const chance = 17;

export function openGame(path, {dailyLimit, now = Date.now, random = randomInt} = {}) {
  const db = new DatabaseSync(path);
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  let settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  if (!settings) {
    if (!Number.isSafeInteger(dailyLimit) || dailyLimit < 1) {
      db.close();
      throw Error('Для новой базы укажите QUIZ_DAILY_LIMIT в окружении сервера.');
    }
    db.prepare('INSERT OR IGNORE INTO settings VALUES (1, ?, ?)').run(dailyLimit, randomBytes(32).toString('hex'));
    settings = db.prepare('SELECT * FROM settings WHERE id = 1').get();
  }

  const getRound = db.prepare('SELECT progress FROM rounds WHERE owner = ? AND day = ?');
  const save = db.prepare(`INSERT INTO rounds VALUES (?, ?, ?)
    ON CONFLICT(owner, day) DO UPDATE SET progress = excluded.progress`);
  const history = db.prepare(`SELECT day, awarded_at AS at, wish, redeemed_at FROM gifts
    WHERE owner = ? ORDER BY day DESC`);
  const total = db.prepare('SELECT count(*) AS n FROM gifts WHERE day = ? AND code_hash IS NOT NULL');
  const award = db.prepare('INSERT INTO gifts(owner, day, awarded_at, wish, ip_key, code_hash) VALUES (?, ?, ?, ?, ?, ?)');
  const lookup = db.prepare('SELECT awarded_at AS at, redeemed_at AS redeemedAt FROM gifts WHERE code_hash = ?');
  const mark = db.prepare('UPDATE gifts SET redeemed_at = ? WHERE code_hash = ? AND redeemed_at IS NULL');

  function play(token, ip, body) {
    const owner = digest(token);
    const code = day => mac(settings.secret, 'gift:' + token + ':' + day).slice(0, 16).toUpperCase();
    // Получаем блокировку до проверки остатка. Повторный запрос возвращает тот же подарок.
    db.exec(body.action === 'status' ? 'BEGIN' : 'BEGIN IMMEDIATE');
    try {
      const time = now(), day = gameDay(time);
      const stored = getRound.get(owner, day);
      let round = stored ? JSON.parse(stored.progress) : null;
      if (!round && body.action === 'start') round = newRound(day, randomUUID(), random);
      const {feedback, finish} = advance(round, body);
      if (round && (!stored || feedback)) save.run(owner, day, JSON.stringify(round));

      let gifts = history.all(owner);
      if (finish && gifts[0]?.day !== day) {
        const win = finish === 'draw' && total.get(day).n < settings.daily_limit && random(100) < chance;
        if (win) {
          award.run(owner, day, time, null, mac(settings.secret, 'ip:' + ip), digest(code(day)));
        } else {
          award.run(owner, day, time, wishFor(day), null, null);
        }
        gifts = history.all(owner);
      }
      const awards = gifts.map(({day, at, wish, redeemed_at}) => {
        if (wish) return {at, wish};
        return redeemed_at ? {at, redeemed: true} : {at, code: code(day)};
      });
      const result = view(time, round, awards, feedback);
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function office(action, input) {
    const code = typeof input === 'string' ? input.replace(/[\s-]/g, '').toUpperCase() : '';
    if (!/^[0-9A-F]{16}$/.test(code)) return null;
    const hash = digest(code);
    const issued = action === 'redeem' && mark.run(now(), hash).changes === 1;
    const gift = lookup.get(hash);
    return gift ? {...gift, issued} : null;
  }

  return {play, office, close: () => db.close()};
}
