import test from 'node:test';
import assert from 'node:assert/strict';
import { createWaterOnlyState, decideWaterOnly } from './waterOnlyRules.js';
test('water repeats until wet, independently from nutrients', () => {
  const s = createWaterOnlyState(true, false, 0);
  const step = (t: number, h: number) => decideWaterOnly(s, [h,0,0,0], t, t);
  assert.equal(step(5000,0).pulse,-1); assert.equal(step(10000,0).pulse,-1);
  assert.equal(step(15000,0).pulse,0); assert.equal(step(20000,0).pulse,-1);
  assert.equal(step(25000,30).pulse,0);
  assert.ok(step(30000,40).stop.includes(0)); assert.equal(step(35000,30).pulse,-1);
});
test('only the deficient nutrient opens, even with wet soil', () => {
  for (let deficient = 1; deficient < 4; deficient++) {
    const s = createWaterOnlyState(false,true,0);
    const values = [80,100,100,100]; values[deficient] = 0;
    decideWaterOnly(s,values,5000,5000); decideWaterOnly(s,values,10000,10000);
    assert.equal(decideWaterOnly(s,values,15000,15000).pulse,deficient);
    values[deficient] = 15;
    assert.ok(decideWaterOnly(s,values,20000,20000).stop.includes(deficient));
  }
});
test('persistent zero has finite budget; invalid data and disabled groups never pump', () => {
  const s = createWaterOnlyState(true,true,0);
  for (let t=5000;t<300000;t+=5000) decideWaterOnly(s,[0,0,0,0],t,t);
  assert.deepEqual(s.pulses,[10,3,3,3]);
  assert.equal(decideWaterOnly(s,[0,0,0,0],300000,300000).disarm,true);
  const invalid = createWaterOnlyState(true,true,0);
  for (let t=5000;t<50000;t+=5000) assert.equal(decideWaterOnly(invalid,[null,undefined,NaN,-1],t,t).pulse,-1);
  const off = createWaterOnlyState(false,false,0);
  for (let t=5000;t<50000;t+=5000) assert.equal(decideWaterOnly(off,[0,0,0,0],t,t).pulse,-1);
});
