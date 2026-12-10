import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAST, DEFAULT_CAST, castFrom, fillCast, playersText } from '../js/cast.js';

test('the default cast is a generic host and two players', () => {
  assert.equal(CAST.host, 'Host');
  assert.deepEqual(CAST.players, ['Player 1', 'Player 2']);
});

test('playersText joins names naturally', () => {
  assert.equal(playersText({ players: ['Player 1', 'Player 2'] }), 'Player 1 & Player 2');
  assert.equal(playersText({ players: ['A', 'B', 'C'] }), 'A, B & C');
  assert.equal(playersText({ players: ['Solo'] }), 'Solo');
  assert.equal(playersText({ players: [] }), 'the elves');
});

test('fillCast swaps {host} and {players} placeholders', () => {
  const cast = { host: 'Host', players: ['Player 1', 'Player 2'] };
  assert.equal(fillCast('{host}, pick the verdict for {players}!', cast), 'Host, pick the verdict for Player 1 & Player 2!');
  assert.equal(fillCast('no placeholders', cast), 'no placeholders');
});

test('castFrom trims names and falls back to the defaults when blank', () => {
  assert.deepEqual(castFrom(' Ann ', 'Bo,  Cy ,'), { host: 'Ann', players: ['Bo', 'Cy'] });
  assert.deepEqual(castFrom('  ', ' , '), DEFAULT_CAST);
});
