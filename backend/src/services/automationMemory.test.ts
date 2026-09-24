import test from 'node:test';
import assert from 'node:assert/strict';
import { getAutomation, setAutomation, disableAutomation, withAutomationLock } from './automationMemory.js';

test('defaults are off; configuration is per plant and copied', () => {
  const first = getAutomation('test-a');
  assert.equal(first.modo_demostracion, false);
  assert.equal(first.riego_automatico, false);
  assert.equal(first.demo_humedad_baja, null);
  first.modo_demostracion = true;
  assert.equal(getAutomation('test-a').modo_demostracion, false);
  setAutomation('test-a', first);
  first.riego_automatico = true;
  assert.equal(getAutomation('test-a').riego_automatico, false);
  assert.equal(getAutomation('test-b').modo_demostracion, false);
  disableAutomation('test-a');
  assert.equal(getAutomation('test-a').modo_demostracion, false);
});
test('per-device lock prevents overlap and releases after errors', async () => {
  await withAutomationLock('lock', async () => {
    await assert.rejects(withAutomationLock('lock', async () => {}), /Configuración en curso/);
    let executed = false;
    await withAutomationLock('lock', async () => { executed = true; }, false);
    assert.equal(executed, false);
    await withAutomationLock('another', async () => {});
  });
  await assert.rejects(withAutomationLock('lock', async () => { throw new Error('test'); }));
  await withAutomationLock('lock', async () => {});
});
