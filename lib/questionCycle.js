import { topics } from './topics.js';
// Keep each category independent. Only consume questions once play begins.
export const count = 50;
export const categoriesPerGame = 6;
const key = id => 'ten:questions:v2:' + id;
function history(id) {
  try {
    const data = JSON.parse(localStorage.getItem(key(id)));
    if (data && Array.isArray(data.seen) && data.seen.every(n => Number.isInteger(n) && n >= 0 && n < count)) return data;
  } catch {}
  return {seen: []};
}

export function draw(id) {
  const {seen} = history(id);
  const exclude = seen.length === count ? seen.slice(-10) : seen;
  const options = Array.from({length:count}, (_, i) => i).filter(i => !exclude.includes(i));
  const last = topics[id][seen.at(-1)];
  const different = options.filter(i=>topics[id][i] !== last);
  const pool = different.length ? different : options;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function record(id, question, room) {
  const data = history(id);
  if (data.room === room) return;
  const seen = data.seen.length === count ? [] : data.seen;
  if (!seen.includes(question)) seen.push(question);
  localStorage.setItem(key(id), JSON.stringify({seen, room}));
}

// One bit per title keeps a ten-category room small.
export function previousMask(id) {
  const {seen} = history(id);
  return seen.length === count ? 0 : seen.reduce((mask,n) => mask + 2 ** n, 0);
}

export function remember(id, question, room, mask) {
  if (!mask) return record(id, question, room);
  const seen = Array.from({length:count}, (_, i) => i)
    .filter(i => i !== question && Math.floor(mask / 2 ** i) % 2);
  seen.push(question);
  localStorage.setItem(key(id), JSON.stringify({seen, room}));
}
