import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAST, fillCast, playersText } from '../js/cast.js';

test('the default cast is Ben hosting Gary and Ujjwal', () => {
  assert.equal(CAST.host, 'Ben');
  assert.deepEqual(CAST.players, ['Gary', 'Ujjwal']);
});

test('playersText joins names naturally', () => {
  assert.equal(playersText({ players: ['Gary', 'Ujjwal'] }), 'Gary & Ujjwal');
  assert.equal(playersText({ players: ['A', 'B', 'C'] }), 'A, B & C');
  assert.equal(playersText({ players: ['Solo'] }), 'Solo');
  assert.equal(playersText({ players: [] }), 'the elves');
});

test('fillCast swaps {host} and {players} placeholders', () => {
  const cast = { host: 'Ben', players: ['Gary', 'Ujjwal'] };
  assert.equal(fillCast('{host}, pick the verdict for {players}!', cast), 'Ben, pick the verdict for Gary & Ujjwal!');
  assert.equal(fillCast('no placeholders', cast), 'no placeholders');
});
