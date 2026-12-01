const KEY = 'stl-xmas-v1';

export const createState = () => ({ results: {}, answers: {}, nudge: 0 });

// Replaces any earlier result for this present, so replaying never double counts.
// The answer is kept so a revisit can show the present in its answered state.
export const recordResult = (s, id, presents, answer) => ({
  ...s, results: { ...s.results, [id]: presents }, answers: { ...s.answers, [id]: answer },
});

export const isDelivered = (s, id) => Object.hasOwn(s.results, id);

const earned = (s) => Object.values(s.results).reduce((n, p) => n + p, 0);

// With max given, the nudge is kept so the total stays within 0..max, so the next nudge moves the meter at once.
export function applyNudge(s, delta, max = Infinity) {
  const total = Math.min(max, Math.max(0, delivered(s, max) + delta)); // from the total on screen
  return { ...s, nudge: total - earned(s) };
}

export function delivered(s, max) {
  return Math.min(max, Math.max(0, earned(s) + s.nudge));
}

export const routeDay = (count, max) => 1 + Math.round((24 * count) / (max || 1));

const ENDINGS = [
  [0.75, 'Shipped on Christmas Day!', 'Every feature wrapped, tested and under the tree. The elves are taking January off.'],
  [0.4, 'Shipped, with a Boxing Day hotfix', 'Most gifts landed perfectly. One or two need a patch after the turkey.'],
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
    if (s && s.results && typeof s.results === 'object' && typeof s.nudge === 'number') return { answers: {}, ...s };
  } catch { /* no storage, blocked storage or bad JSON: start fresh */ }
  return createState();
}

export function saveState(storage, s) {
  try { storage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable: the game still works */ }
}
