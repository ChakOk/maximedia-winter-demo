import { advance, gameDay, newRound, view, wishFor } from './round.js';

const key = 'maximedia-winter-v3';

function update(body) {
  const now = Date.now(), day = gameDay(now);
  const data = JSON.parse(localStorage.getItem(key) || '{"awards":[]}');
  if (data.round?.day !== day) data.round = null;
  if (!data.round && body.action === 'start') {
    data.round = newRound(day, crypto.randomUUID(), n => Math.floor(Math.random() * n));
  }
  const {feedback, finish} = advance(data.round, body);
  if (finish && !data.awards.some(gift => gameDay(gift.at) === day)) {
    data.awards.unshift({at: now, wish: wishFor(day)});
  }
  if (body.action !== 'status') localStorage.setItem(key, JSON.stringify(data));
  return view(now, data.round, data.awards, feedback);
}

export async function playLocal(body) {
  try {
    return await (navigator.locks ? navigator.locks.request(key, () => update(body)) : update(body));
  } catch {
    throw new Error('Включите сохранение данных сайта в браузере, чтобы продолжить игру.');
  }
}
