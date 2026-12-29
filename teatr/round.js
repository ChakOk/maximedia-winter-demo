import { bank } from './questions.js';

const dayMs = 86400000;
const offset = 5 * 3600000;
export const gameDay = now => Math.floor((now + offset) / dayMs);
const orders = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]];
const wishes = [
  'Пусть в новом году будет больше вечеров, когда все, кого вы любите, собираются за одним столом!',
  'Пусть в январе придёт добрая весть, которой вы давно ждёте.',
  'Пусть среди зимы у вас найдётся целый день для любимого дела и ни одной причины спешить!',
  'Желаем, чтобы в новом году у вашей давней мечты появилась дата в календаре.',
  'Пусть вас почаще зовут на прогулки, в гости и в маленькие путешествия!',
  'Пусть дома пахнет мандаринами и выпечкой, а за дверью ждут приятные сюрпризы.',
  'Желаем вам сил для смелых планов и друзей, которые с радостью скажут «Давай вместе!»',
  'Пусть этой зимой выпадет самый пушистый снег именно в ваш выходной!',
  'Пусть в новом году в вашем телефоне будет больше фотографий, которые хочется распечатать.',
  'Желаем вам чаще встречать рассвет в тех местах, где давно хотелось побывать.',
  'Пусть в этом году возобновится одна дорогая вам дружба. А начать её можно с простого «Как ты?»',
  'Пусть в новом году любимое занятие принесёт вам и радость, и первый большой успех!',
  'Пусть в вашей семье появится новая праздничная традиция, которую захочется повторять каждый год.',
  'Пусть новый год начнётся с уютного утра, вкусного завтрака и звонка от близкого человека!'
];
export const wishFor = day => wishes[day % wishes.length];

export function newRound(day, id, randomInt) {
  // У каждой группы свой сдвиг. За любой интервал в семь дней пройдём каждую строку ровно раз.
  const shifts = [0, 3, 5, 1, 4];
  return {
    day, id, index: 0, score: 0,
    pack: bank.map((group, i) => [(day + shifts[i]) % group.length, randomInt(orders.length)])
  };
}

function question(round) {
  const [row, permutation] = round.pack[round.index];
  const [scene, story, text, answers, why] = bank[round.index][row];
  const order = orders[permutation];
  return {
    visible: {scene, story, text, options: order.map(i => answers[i])},
    correct: order.indexOf(0), why
  };
}

export function advance(round, {action, roundId, index, choice}) {
  if (!round || round.id !== roundId) return {};
  if (action === 'open' && round.index === bank.length && round.score >= 4) {
    return {finish: 'draw'};
  }
  if (action !== 'answer' || index !== round.index || index >= bank.length ||
      !Number.isInteger(choice) || choice < 0 || choice > 2) return {};
  const {correct, why} = question(round);
  if (correct === choice) round.score++;
  round.index++;
  const finish = round.index === bank.length && round.score < 4 ? 'wish' : null;
  return {feedback: {index, choice, correct, why}, finish};
}

export function view(now, round, awards, feedback) {
  const day = gameDay(now);
  const state = {now, reset: (day + 1) * dayMs - offset, awards, feedback, phase: 'home'};
  if (!round) return state;
  Object.assign(state, {index: round.index, score: round.score, roundId: round.id});
  if (round.index < bank.length) return {...state, phase: 'play', question: question(round).visible};
  const today = awards.find(item => gameDay(item.at) === day);
  if (!today) return {...state, phase: 'gift'};
  return {...state, phase: today.wish ? 'wish' : 'win', today};
}
