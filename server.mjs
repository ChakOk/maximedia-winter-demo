import { createServer } from 'node:http';
import { isIP, SocketAddress } from 'node:net';
import { constants, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { openGame } from './server/game.mjs';

const types = {html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8',
  css:'text/css; charset=utf-8', webp:'image/webp', jpg:'image/jpeg', png:'image/png', woff2:'font/woff2'};
const routes = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'], ['/style.css','style.css'],
  ['/app.js','app.js'], ['/holidays.js','holidays.js'], ['/weather.js','weather.js'],
  ['/teatr/','teatr/index.html'], ['/teatr/index.html','teatr/index.html'],
  ['/teatr/quiz.js','teatr/quiz.js'], ['/teatr/style.css','teatr/style.css'],
  ['/quiz/','quiz/index.html'], ['/quiz/index.html','quiz/index.html'],
  ['/office/','server/office.html'], ['/office/office.js','server/office.js']
]);

function serveFile(path, res) {
  if (['/teatr','/office','/quiz'].includes(path)) {
    res.writeHead(308, {Location: path + '/'}).end();
    return;
  }
  const file = routes.get(path) || (/^\/assets\/[a-zA-Z0-9_-]+\.(?:png|webp|jpg|woff2)$/.test(path) && path.slice(1));
  if (!file) return res.writeHead(404).end();
  let content;
  try { content = readFileSync(new URL(file, import.meta.url)); }
  catch { return res.writeHead(404).end(); }
  if (file === 'teatr/index.html') {
    content = content.toString().replace('data-api=""', 'data-api="/api/teatr"');
  }
  res.writeHead(200, {'Content-Type': types[file.split('.').pop()]}).end(content);
}

function normalizeIp(address) {
  if (typeof address !== 'string' || !isIP(address)) return null;
  const ip = new SocketAddress({address, family: isIP(address) === 6 ? 'ipv6' : 'ipv4'}).address;
  return ip.replace(/^::ffff:(?=\d+\.)/i, '');
}

function authorized(header, key) {
  const given = Buffer.from(header || '');
  const expected = Buffer.from('Bearer ' + key);
  return Boolean(key) && given.length === expected.length && timingSafeEqual(given, expected);
}

export function createApp(game, {officeKey, proxy, secure = false} = {}) {
  const trusted = proxy && normalizeIp(proxy);
  if (proxy && !trusted) throw Error('Укажите IP доверенного прокси.');
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    const path = req.url.split('?')[0];
    if (['GET','HEAD'].includes(req.method)) return serveFile(path, res);
    const send = (status, data) => res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'}).end(JSON.stringify(data));
    if (req.method !== 'POST' || !['/api/teatr','/api/office'].includes(path)) return send(404, {});
    if (req.headers['content-type']?.split(';')[0] !== 'application/json' ||
        (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) return send(403, {});
    let body;
    try {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 2048) return send(413, {});
      }
      body = JSON.parse(raw);
      if (!body || typeof body !== 'object') return send(400, {});
    } catch { return send(400, {}); }
    try {
      if (path === '/api/office') {
        if (!authorized(req.headers.authorization, officeKey)) return send(403, {});
        if (!['check','redeem'].includes(body.action)) return send(400, {});
        const result = game.office(body.action, body.code);
        return result ? send(200, result) : send(404, {});
      }
      if (!['status','start','answer','open'].includes(body.action)) return send(400, {});
      const peer = normalizeIp(req.socket.remoteAddress);
      const ip = trusted && peer === trusted ? normalizeIp(req.headers['x-real-ip']) : peer;
      if (!ip) return send(503, {});
      let token = /(?:^|;\s*)winterPlayer=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
      if (!token) {
        if (body.action !== 'status') return send(409, {});
        token = randomBytes(32).toString('hex');
        res.setHeader('Set-Cookie', 'winterPlayer=' + token +
          '; Path=/api/teatr; Max-Age=15552000; HttpOnly; SameSite=Strict' + (secure ? '; Secure' : ''));
      }
      return send(200, game.play(token, ip, body));
    } catch (error) {
      console.error('Ошибка викторины', error.code || error.name);
      return send(503, {});
    }
  });
}

if (import.meta.main) {
  const dir = process.env.QUIZ_DATA || join(import.meta.dirname, 'data');
  mkdirSync(dir, {recursive:true, mode:0o700});
  const database = join(dir, 'quiz.sqlite');
  try { copyFileSync(new URL('./server/quiz-template.sqlite', import.meta.url), database, constants.COPYFILE_EXCL); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  const game = openGame(database, {dailyLimit: Number(process.env.QUIZ_DAILY_LIMIT)});
  const keyFile = join(dir, 'office.key');
  try { writeFileSync(keyFile, randomBytes(24).toString('base64url'), {flag:'wx', mode:0o600}); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  const officeKey = readFileSync(keyFile, 'utf8').trim();
  if (officeKey.length < 24) throw Error('Проверьте ключ менеджера.');
  const proxy = process.env.QUIZ_PROXY;
  const server = createApp(game, {officeKey, proxy, secure:Boolean(proxy) || process.env.QUIZ_HTTPS === '1'});
  server.on('close', game.close);
  const host = process.env.HOST || '127.0.0.1';
  server.listen(Number(process.env.PORT || 8080), host, () => {
    console.log('Викторина запущена на ' + host + ':' + server.address().port + '/teatr/');
  });
  process.once('SIGINT', () => server.close());
  process.once('SIGTERM', () => server.close());
}
