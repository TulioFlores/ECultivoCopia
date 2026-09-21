import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as esperar } from 'node:timers/promises';
import { ControlBombas } from '../src/services/controlBombas.js';
const mac = '24:0A:C4:00:01:10';
test('manual bloquea ON/OFF de IA durante y despues de la dosis', async () => {
  const enviados: string[] = [];
  const c = new ControlBombas(async (_, accion) => { enviados.push(accion); });
  await c.ejecutar({ mac, bomba: 'B1', accion: 'DOSIS', duracion: 20, origen: 'manual' });
  for (const accion of ['ON', 'OFF'] as const) await assert.rejects(c.ejecutar({ mac, bomba: 'B1', accion, origen: 'ia' }));
  await esperar(50);
  await assert.rejects(c.ejecutar({ mac, bomba: 'B1', accion: 'ON', origen: 'ia' }));
  assert.deepEqual(enviados, ['B1_ON', 'B1_OFF']);
  await c.ejecutar({ mac, bomba: 'B1', accion: 'AUTO', origen: 'manual' });
  await c.ejecutar({ mac, bomba: 'B1', accion: 'ON', origen: 'ia' });
  assert.equal(enviados.at(-1), 'B1_ON');
});
test('OFF manual cancela dosis IA y bloquea reencendido', async () => {
  const enviados: string[] = [];
  const c = new ControlBombas(async (_, accion) => { enviados.push(accion); });
  await c.ejecutar({ mac, bomba: 'B_NORMAL', accion: 'DOSIS', duracion: 20, origen: 'ia' });
  await c.ejecutar({ mac, bomba: 'B_NORMAL', accion: 'OFF', origen: 'manual' });
  await esperar(50);
  await assert.rejects(c.ejecutar({ mac, bomba: 'B_NORMAL', accion: 'ON', origen: 'ia' }));
  assert.deepEqual(enviados, ['B_NORMAL_ON', 'B_NORMAL_OFF']);
});
test('dos solicitudes concurrentes no duplican dosis; otros canales son independientes', async () => {
  const enviados: string[] = [];
  const c = new ControlBombas(async (_, accion) => { enviados.push(accion); });
  const orden = { mac, bomba: 'B2', accion: 'DOSIS' as const, duracion: 20, origen: 'ia' as const };
  const resultados = await Promise.allSettled([c.ejecutar(orden), c.ejecutar(orden)]);
  assert.equal(resultados.filter(r => r.status === 'fulfilled').length, 1);
  await c.ejecutar({ ...orden, bomba: 'B3' });
  await esperar(50);
  await assert.rejects(c.ejecutar(orden));
  assert.deepEqual(enviados.sort(), ['B2_OFF', 'B2_ON', 'B3_OFF', 'B3_ON']);
});
