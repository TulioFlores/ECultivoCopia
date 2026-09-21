import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as esperar } from 'node:timers/promises';
import { Dosificador } from '../src/services/dosificacion.service.js';

test('cada bomba recibe ON y OFF y rechaza otra dosis simultanea', async () => {
  for (const bomba of ['B_NORMAL', 'B1', 'B2', 'B3', 'B4']) {
    const ordenes: string[] = [];
    const d = new Dosificador(async (_, accion) => { ordenes.push(accion); });
    await d.iniciar('test', bomba, 20);
    await assert.rejects(d.iniciar('test', bomba, 20));
    assert.deepEqual(ordenes, [`${bomba}_ON`]);
    await esperar(50);
    assert.deepEqual(ordenes, [`${bomba}_ON`, `${bomba}_OFF`]);
    assert.equal(d.ocupada('test', bomba), false);
  }
});

test('OFF manual cancela el temporizador sin apagar una dosis posterior', async () => {
  const ordenes: string[] = [];
  const d = new Dosificador(async (_, accion) => { ordenes.push(accion); });
  await d.iniciar('test', 'B1', 20);
  await d.detener('test', 'B1');
  await esperar(50);
  assert.deepEqual(ordenes, ['B1_ON', 'B1_OFF']);
});

test('un error al enviar ON conserva el OFF de respaldo', async () => {
  const ordenes: string[] = [];
  const d = new Dosificador(async (_, accion) => {
    ordenes.push(accion);
    if (accion.endsWith('_ON')) throw new Error('fallo');
  });
  await assert.rejects(d.iniciar('test', 'B2', 20));
  await esperar(50);
  assert.deepEqual(ordenes, ['B2_ON', 'B2_OFF']);
});
