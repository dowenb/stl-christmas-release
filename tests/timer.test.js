import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createTimer } from '../js/timer.js';

function setup(seconds) {
  mock.timers.enable({ apis: ['setInterval'] });
  const ticks = [];
  let expired = 0;
  const t = createTimer({ seconds, onTick: (r) => ticks.push(r), onExpire: () => expired++ });
  return { t, ticks, expiredCount: () => expired };
}

test('counts down each second and expires exactly once', (ctx) => {
  ctx.after(() => mock.timers.reset());
  const { t, ticks, expiredCount } = setup(3);
  t.start();
  mock.timers.tick(10_000);
  assert.deepEqual(ticks, [2, 1, 0]);
  assert.equal(expiredCount(), 1);
  assert.equal(t.running(), false);
});

test('pause stops the countdown and prevents expiry', (ctx) => {
  ctx.after(() => mock.timers.reset());
  const { t, expiredCount } = setup(3);
  t.start();
  mock.timers.tick(1000);
  t.pause();
  mock.timers.tick(10_000);
  assert.equal(t.remaining(), 2);
  assert.equal(expiredCount(), 0);
});

test('add extends time and never goes below zero', (ctx) => {
  ctx.after(() => mock.timers.reset());
  const { t } = setup(30);
  t.add(15);
  assert.equal(t.remaining(), 45);
  t.add(-999);
  assert.equal(t.remaining(), 0);
});

test('reset stops and sets the remaining time', (ctx) => {
  ctx.after(() => mock.timers.reset());
  const { t, expiredCount } = setup(3);
  t.start();
  t.reset(30);
  assert.equal(t.running(), false);
  assert.equal(t.remaining(), 30);
  mock.timers.tick(60_000);
  assert.equal(expiredCount(), 0);
});

test('starting a timer already at zero expires on the next tick', (ctx) => {
  ctx.after(() => mock.timers.reset());
  const { t, expiredCount } = setup(5);
  t.add(-5);
  t.start();
  mock.timers.tick(1000);
  assert.equal(expiredCount(), 1);
});
