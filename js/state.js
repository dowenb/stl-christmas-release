const KEY = 'stl-xmas-v1';

export const createState = () => ({ results: {}, nudge: 0 });

// Replaces any earlier result for this present, so replaying never double counts.
export const recordResult = (s, id, presents) => ({ ...s, results: { ...s.results, [id]: presents } });

export const isDelivered = (s, id) => Object.hasOwn(s.results, id);

export const applyNudge = (s, delta) => ({ ...s, nudge: s.nudge + delta });

export function delivered(s, max) {
  const sum = Object.values(s.results).reduce((n, p) => n + p, 0) + s.nudge;
  return Math.min(max, Math.max(0, sum));
}

export const routeDay = (count, max) => 1 + Math.round((24 * count) / (max || 1));

const ENDINGS = [
  [0.9, 'Shipped on Christmas Day!', 'Every feature wrapped, tested and under the tree. The elves are taking January off.'],
  [0.6, 'Shipped, with a Boxing Day hotfix', 'Most gifts landed perfectly. One or two need a patch after the turkey.'],
  [0.3, 'Shipped to most of the world (beta)', 'A partial rollout! Santa is calling it a canary release.'],
  [0, "Shipped anyway. It's Christmas!", 'It is held together with tinsel and hope, but the sleigh took off.'],
];

export function endingFor(count, max) {
  const f = count / (max || 1);
  const [, title, line] = ENDINGS.find(([min]) => f >= min);
  return { title, line };
}

export function loadState(storage) {
  try {
    const s = JSON.parse(storage.getItem(KEY));
    if (s && s.results && typeof s.results === 'object' && typeof s.nudge === 'number') return s;
  } catch { /* no storage, blocked storage or bad JSON: start fresh */ }
  return createState();
}

export function saveState(storage, s) {
  try { storage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable: the game still works */ }
}
