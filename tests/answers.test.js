import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGES } from '../js/content.js';
import { answerLines } from '../js/answers.js';

test('every challenge has host answer lines', () => {
  for (const c of CHALLENGES) assert.ok(answerLines(c).length > 0 && answerLines(c).every((l) => l.trim()), `${c.id}`);
});

test('choice lines show each option with its presents', () => {
  const c = { type: 'choice', options: [{ text: 'a', presents: 0 }, { text: 'b', presents: 2 }] };
  assert.deepEqual(answerLines(c), ['🎁 0 · A. a', '🎁 2 · B. b']);
});
