import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGES } from '../js/content.js';
import { maxPresents } from '../js/scoring.js';

const ofType = (t) => CHALLENGES.filter((c) => c.type === t);

test('there are 12 challenges with ids 1..12', () => {
  assert.deepEqual(CHALLENGES.map((c) => c.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});

test('round types: three match-ups, one spot the bug, two of the rest (myth + hot take share a slot)', () => {
  for (const t of ['choice', 'emoji', 'boundaries']) assert.equal(ofType(t).length, 2, t);
  assert.equal(ofType('match').length, 3);
  assert.equal(ofType('bug').length, 1);
  assert.equal(ofType('myth').length, 1);
  assert.equal(ofType('hottake').length, 1);
});

test('every challenge has its words and a timer', () => {
  for (const c of CHALLENGES) {
    for (const k of ['title', 'prompt', 'why', 'talkAbout']) assert.ok(c[k]?.trim(), `${c.id} ${k}`);
    assert.ok(c.seconds > 0, `${c.id} seconds`);
    assert.ok(maxPresents(c) > 0, `${c.id} max`);
  }
});

test('option rounds use 0/1/2 presents with a best answer', () => {
  for (const c of [...ofType('choice'), ...ofType('myth'), ...ofType('hottake')]) {
    assert.ok(c.options.every((o) => [0, 1, 2].includes(o.presents) && o.text.trim()), `${c.id}`);
    assert.ok(c.options.some((o) => o.presents === 2), `${c.id} has a 2`);
  }
  assert.deepEqual(ofType('myth')[0].options.map((o) => o.text), ['Myth', 'Fact', 'It depends']);
});

test('emoji rounds have 4-6 emojis and an answer', () => {
  for (const c of ofType('emoji')) {
    assert.ok(c.emojis.length >= 4 && c.emojis.length <= 6, `${c.id}`);
    assert.ok(c.answer.trim());
  }
});

test('boundary edges are among the shown values, with decoys', () => {
  for (const c of ofType('boundaries')) {
    assert.ok(c.edges.every((e) => c.values.includes(e)), `${c.id}`);
    assert.ok(c.values.length > c.edges.length, `${c.id}`);
  }
});

test('match rounds have 4 pairs', () => {
  for (const c of ofType('match')) {
    assert.equal(c.pairs.length, 4);
    assert.ok(c.pairs.every((p) => p.term.trim() && p.description.trim()));
  }
});

test('bug rounds have fewer picks than hotspots, a red herring and unique ids', () => {
  for (const c of ofType('bug')) {
    assert.ok(c.picks < c.hotspots.length, `${c.id}`);
    assert.ok(c.hotspots.some((h) => h.presents === 0), `${c.id} herring`);
    assert.equal(new Set(c.hotspots.map((h) => h.id)).size, c.hotspots.length);
    assert.ok(c.hotspots.every((h) => h.label.trim() && h.note.trim()));
  }
});
