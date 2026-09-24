import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceDemo, type DemoState } from './demoState.js';
const initial = (): DemoState => ({ until: 300000, lastAt: 0, lastStamp: -1, count: 0, next: -1, wetRequired: false, low: 20, high: 40, water: true, npk: true });
test('three readings, sequential pulses, hysteresis and wet rearming', () => {
  const s = initial();
  assert.deepEqual([5000,10000,15000,20000,25000,30000,35000].map(t => advanceDemo(s, 0, t, t)), [-1,-1,0,1,2,3,-1]);
  assert.equal(advanceDemo(s, 30, 40000, 40000), -1);
  assert.equal(advanceDemo(s, 40, 45000, 45000), -2);
  assert.deepEqual([50000,55000,60000].map(t => advanceDemo(s, 0, t, t)), [-1,-1,0]);
  assert.equal(advanceDemo(s, 41, 65000, 65000), -2);
  assert.equal(s.next, -1);
});
test('duplicates, invalid readings, expiry and disabled water', () => {
  const s = initial(); s.water = false;
  assert.equal(advanceDemo(s, 0, 5000, 5000), -1);
  assert.equal(advanceDemo(s, 0, 5000, 10000), -1);
  assert.equal(s.count, 1);
  assert.equal(advanceDemo(s, 0, 6000, 6000), -1);
  assert.equal(s.count, 1);
  assert.equal(advanceDemo(s, 0, 10000, 10000), -1);
  assert.equal(advanceDemo(s, 0, 15000, 15000), 1);
  for (const v of [null, undefined, NaN, -1, 101, '0']) assert.equal(advanceDemo(initial(), v, 5000, 5000), -3);
  assert.equal(advanceDemo(initial(), 0, 300000, 300000), -3);
});
test('intermediate humidity resets confirmation, disabled pumps never start', () => {
  const s = initial();
  for (const [t, h] of [[5000,0],[10000,30],[15000,0],[20000,0]] as const) assert.equal(advanceDemo(s, h, t, t), -1);
  assert.equal(advanceDemo(s, 0, 25000, 25000), 0);
  assert.equal(advanceDemo(s, 40, 26000, 26000), -2);
  const disabled = initial(); disabled.water = disabled.npk = false;
  for (let t = 5000; t < 100000; t += 5000) assert.equal(advanceDemo(disabled, 0, t, t), -1);
});
