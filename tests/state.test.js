import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createState, recordResult, isDelivered, applyNudge, delivered,
  routeDay, endingFor, loadState, saveState,
} from '../js/state.js';

const fakeStorage = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
};

test('recording the same present twice counts once, latest wins', () => {
  let s = recordResult(createState(), 1, 2);
  s = recordResult(s, 1, 1);
  assert.equal(delivered(s, 10), 1);
  assert.ok(isDelivered(s, 1));
  assert.ok(!isDelivered(s, 2));
});

test('recordResult does not mutate the old state', () => {
  const a = createState();
  recordResult(a, 1, 2);
  assert.deepEqual(a, createState());
});

test('delivered clamps between 0 and max after nudges', () => {
  const s = recordResult(createState(), 1, 2);
  assert.equal(delivered(applyNudge(s, -5), 10), 0);
  assert.equal(delivered(applyNudge(s, 50), 10), 10);
  assert.equal(delivered(applyNudge(s, 1), 10), 3);
});

test('nudging past 0 or max never leaves the meter stuck', () => {
  const s = recordResult(createState(), 1, 2);
  const low = applyNudge(applyNudge(s, -5, 10), 1, 10);
  assert.equal(delivered(low, 10), 1);
  const high = applyNudge(applyNudge(s, 50, 10), -1, 10);
  assert.equal(delivered(high, 10), 9);
});

test('a nudge moves the meter at once even after a replay lowered the score', () => {
  let s = recordResult(recordResult(createState(), 1, 2), 3, 4); // earned 6
  s = applyNudge(s, -6, 36); // meter 0
  s = recordResult(s, 3, 1); // replay: earned 3, meter still 0
  assert.equal(delivered(s, 36), 0);
  assert.equal(delivered(applyNudge(s, 1, 36), 36), 1);

  let t = applyNudge(recordResult(createState(), 1, 2), 8, 10); // meter 10
  t = recordResult(t, 2, 2); // earned rises, meter still 10
  assert.equal(delivered(applyNudge(t, -1, 10), 10), 9);
});

test('routeDay runs from 1 Dec to 25 Dec', () => {
  assert.equal(routeDay(0, 24), 1);
  assert.equal(routeDay(12, 24), 13);
  assert.equal(routeDay(24, 24), 25);
});

test('three endings at 0.75 and 0.4; the best needs no 100%', () => {
  assert.equal(endingFor(75, 100).title, 'Shipped on Christmas Day!');
  assert.equal(endingFor(74, 100).title, 'Shipped, with a Boxing Day hotfix');
  assert.equal(endingFor(40, 100).title, 'Shipped, with a Boxing Day hotfix');
  assert.equal(endingFor(39, 100).title, "Shipped anyway. It's Christmas!");
  assert.ok(endingFor(0, 10).line.length > 0);
});

test('save then load round-trips the state', () => {
  const st = fakeStorage();
  const s = applyNudge(recordResult(createState(), 3, 2, { selected: [0, 1] }), 1);
  saveState(st, s);
  assert.deepEqual(loadState(st), s);
});

test('loadState falls back to a fresh state when storage misbehaves', () => {
  const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
  assert.deepEqual(loadState(throwing), createState());
  assert.doesNotThrow(() => saveState(throwing, createState()));
  const garbage = { getItem: () => '{garbage', setItem() {} };
  assert.deepEqual(loadState(garbage), createState());
  assert.deepEqual(loadState(null), createState());
  const wrongShape = { getItem: () => '"hello"', setItem() {} };
  assert.deepEqual(loadState(wrongShape), createState());
});

test('the answer is kept with the result, and old saves still load', () => {
  const s = recordResult(createState(), 4, 1, { optionIndex: 2 });
  assert.deepEqual(s.answers[4], { optionIndex: 2 });
  const old = { getItem: () => JSON.stringify({ results: { 1: 2 }, nudge: 0 }), setItem() {} };
  assert.deepEqual(loadState(old).answers, {});
});

test('playing every present through hits the target: full marks fill the meter and earn the best ending', async () => {
  const { CHALLENGES } = await import('../js/content.js');
  const { maxPresents, totalMax } = await import('../js/scoring.js');
  const MAX = totalMax(CHALLENGES);
  const play = (share) => CHALLENGES.reduce((s, c) => recordResult(s, c.id, Math.floor(maxPresents(c) * share)), createState());
  assert.equal(delivered(play(1), MAX), MAX);
  assert.equal(endingFor(delivered(play(1), MAX), MAX).title, 'Shipped on Christmas Day!');
  assert.equal(endingFor(delivered(play(0.5), MAX), MAX).title, 'Shipped, with a Boxing Day hotfix');
  assert.equal(endingFor(delivered(play(0), MAX), MAX).title, "Shipped anyway. It's Christmas!");
});
