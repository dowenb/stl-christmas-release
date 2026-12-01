// Per-challenge countdown. onExpire fires once when it reaches 0; the timer then stops.
export function createTimer({ seconds, onTick = () => {}, onExpire = () => {} }) {
  let left = seconds;
  let handle = null;

  const stop = () => { clearInterval(handle); handle = null; };

  return {
    start() {
      if (handle) return;
      handle = setInterval(() => {
        left = Math.max(0, left - 1);
        onTick(left);
        if (left === 0) { stop(); onExpire(); }
      }, 1000);
    },
    pause: stop,
    reset(s = seconds) { stop(); left = s; onTick(left); },
    add(delta) { left = Math.max(0, left + delta); onTick(left); },
    remaining: () => left,
    running: () => handle !== null,
  };
}

export const formatClock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
