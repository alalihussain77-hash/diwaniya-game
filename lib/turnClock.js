// The first team's original deadline anchors alternating turns, even after a
// backgrounded phone misses several ticks. Starting team two sets it to now.
export function turnClock(firstDeadline, duration, now) {
  const elapsed = Math.max(0, now - (firstDeadline - duration));
  return {
    team: Math.floor(elapsed / duration) % 2,
    seconds: Math.ceil((duration - elapsed % duration) / 1000),
  };
}
