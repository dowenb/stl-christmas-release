import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreAnswer, maxPresents, totalMax, outcome } from '../js/scoring.js';

const choice = { type: 'choice', options: [{ text: 'a', presents: 0 }, { text: 'b', presents: 1 }, { text: 'c', presents: 2 }] };
const emoji = { type: 'emoji', emojis: ['🧭', '🗺️', '🔦', '🤔'], answer: 'Exploratory testing' };
const bounds = { type: 'boundaries', values: [0, 1, 5, 10, 11, 20], edges: [0, 1, 10, 11] };
const match = { type: 'match', pairs: [{}, {}, {}, {}] };
const bug = { type: 'bug', picks: 2, hotspots: [{ id: 'a', presents: 2 }, { id: 'b', presents: 1 }, { id: 'c', presents: 0 }] };

test('choice-like rounds score the chosen option', () => {
  assert.equal(scoreAnswer(choice, { optionIndex: 1 }), 1);
  assert.equal(scoreAnswer({ ...choice, type: 'myth' }, { optionIndex: 2 }), 2);
  assert.equal(scoreAnswer({ ...choice, type: 'hottake' }, { optionIndex: 0 }), 0);
  assert.equal(maxPresents(choice), 2);
});

test('emoji: 4 on the first two emojis, one less per reveal after, gave up 0', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((revealed) => scoreAnswer(emoji, { solved: true, revealed })), [4, 4, 3, 2, 1, 1]);
  assert.equal(scoreAnswer(emoji, { solved: false, revealed: 4 }), 0);
  assert.equal(maxPresents(emoji), 4);
});

test('boundaries: one present per distinct edge picked', () => {
  assert.equal(scoreAnswer(bounds, { selected: [1, 10, 5] }), 2);
  assert.equal(scoreAnswer(bounds, { selected: [1, 1] }), 1);
  assert.equal(maxPresents(bounds), 4);
});

test('match: one present per term linked to its own description', () => {
  assert.equal(scoreAnswer(match, { links: [[0, 0], [1, 2], [2, 1], [3, 3]] }), 2);
  assert.equal(maxPresents(match), 4);
});

test('bug: sum of picked hotspots, max is the best `picks` hotspots', () => {
  assert.equal(scoreAnswer(bug, { selected: ['a', 'b'] }), 3);
  assert.equal(scoreAnswer(bug, { selected: ['c'] }), 0);
  assert.equal(maxPresents(bug), 3);
});

test('totalMax sums every challenge max', () => {
  assert.equal(totalMax([choice, emoji, bounds, match, bug]), 2 + 4 + 4 + 4 + 3);
});

test('outcome is full, partial or none', () => {
  assert.equal(outcome(2, 2), 'full');
  assert.equal(outcome(1, 2), 'partial');
  assert.equal(outcome(0, 2), 'none');
});
