// Keep each category independent. Only consume questions once play begins.
export const count = 50;
const key = id => 'ten:questions:v1:' + id;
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
  return options[Math.floor(Math.random() * options.length)];
}

export function record(id, question, room) {
  const data = history(id);
  if (data.room === room) return;
  const seen = data.seen.length === count ? [] : data.seen;
  if (!seen.includes(question)) seen.push(question);
  localStorage.setItem(key(id), JSON.stringify({seen, room}));
}
