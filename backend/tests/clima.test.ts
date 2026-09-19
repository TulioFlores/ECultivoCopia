import test from 'node:test';
import assert from 'node:assert/strict';
import { createWeatherService, resumirClima, avisosClima, type Forecast } from '../src/services/clima.service.js';
import { parseConfiguracionClima, ubicacionSchema } from '../src/services/clima.validation.js';

const start = Date.UTC(2026, 8, 19, 0);
function fixture(): Forecast {
  return { timezone: 'America/Mexico_City',
    current: { time: start / 1000, temperature_2m: 22, relative_humidity_2m: 60, precipitation: 0, wind_speed_10m: 5, weather_code: 0 },
    hourly: { time: Array.from({ length: 192 }, (_, i) => start / 1000 + i * 3600), temperature_2m: Array(192).fill(22), precipitation: Array(192).fill(0), precipitation_probability: Array(192).fill(0) },
    daily: { time: Array.from({ length: 8 }, (_, i) => start / 1000 + i * 86400), temperature_2m_min: Array(8).fill(15), temperature_2m_max: Array(8).fill(26), precipitation_sum: Array(8).fill(0), precipitation_probability_max: Array(8).fill(0) } };
}
const location = { latitud: 19.04, longitud: -98.2, zona_horaria: 'America/Mexico_City' };
test('validación: registro antiguo sin ubicación y coordenadas cero son válidos', () => {
  assert.equal(parseConfiguracionClima(undefined), undefined);
  assert.equal(ubicacionSchema.parse({ nombre: 'Lugar', latitud: 0, longitud: 0 }).latitud, 0);
  assert.equal(parseConfiguracionClima(JSON.stringify({ ubicacion_id: null, tipo_espacio: 'interior', recibe_lluvia: false }))?.ubicacion_id, null);
});
test('rechaza coordenadas fuera de rango, zona inválida, JSON roto y lluvia bajo techo', () => {
  for (const data of [{ latitud: 91, longitud: 0 }, { latitud: 0, longitud: -181 }, { latitud: '', longitud: 0 }, { latitud: 0, longitud: 0, zona_horaria: 'invalid/zone' }])
    assert.throws(() => ubicacionSchema.parse({ nombre: 'Lugar', ...data }));
  assert.throws(() => parseConfiguracionClima('{'));
  assert.throws(() => parseConfiguracionClima({ ubicacion_id: null, tipo_espacio: 'interior', recibe_lluvia: true }));
  assert.throws(() => parseConfiguracionClima({ ubicacion_id: 'otro', tipo_espacio: 'exterior', recibe_lluvia: false }));
});
test('comparte llamadas simultáneas y caché por coordenadas, actualiza a los 5 minutos', async () => {
  let calls = 0; let time = start;
  const get = createWeatherService((async () => { calls++; return new Response(JSON.stringify(fixture())); }) as typeof fetch, () => time);
  await Promise.all([get(location), get(location)]);
  await get(location);
  assert.equal(calls, 1);
  await get(location, true);
  assert.equal(calls, 2);
  time += 5 * 60_000;
  await get(location); assert.equal(calls, 3);
  await get({ ...location, latitud: 18 }); assert.equal(calls, 4);
});
test('fallo del proveedor conserva datos marcados, limita reintentos y rechaza datos mayores a 6 horas', async () => {
  let calls = 0; let time = start; let fail = false;
  const get = createWeatherService((async () => { calls++; if (fail) throw new Error('network'); return new Response(JSON.stringify(fixture())); }) as typeof fetch, () => time);
  const first = await get(location); fail = true; time += 31 * 60_000;
  const stale = await get(location);
  assert.equal(stale.desactualizado, true); assert.equal(stale.actualizado_en, first.actualizado_en);
  await get(location); assert.equal(calls, 2);
  time += 6 * 60 * 60_000; await assert.rejects(get(location));
});
test('rechaza respuesta corrupta, HTTP 429 y pronóstico incompleto', async () => {
  const short = fixture(); short.hourly.time = [];
  for (const response of [new Response('{}'), new Response('{}', { status: 429 }), new Response(JSON.stringify(short))]) {
    const get = createWeatherService((async () => response) as typeof fetch, () => start);
    await assert.rejects(get(location));
  }
});
test('horas se seleccionan desde ahora en UTC, preserva valores nulos y siete días', () => {
  const p = fixture(); p.hourly.temperature_2m[23] = null;
  const result = resumirClima({ pronostico: p, actualizado_en: new Date(start).toISOString(), desactualizado: false }, start + 23.5 * 3600000);
  assert.equal(result.horas.length, 24); assert.equal(result.horas[0].temperatura, null);
  assert.equal(result.horas[0].tiempo, '2026-09-19T23:00:00.000Z'); assert.equal(result.dias.length, 7);
});
test('avisos: relaciona lluvia con riego y respeta cubierta, lluvia directa y antigüedad de sensores', () => {
  const p = fixture(); p.hourly.precipitation[0] = 2; p.hourly.precipitation_probability[0] = 90;
  p.hourly.temperature_2m[1] = -1; p.hourly.temperature_2m[2] = 36;
  const clima = resumirClima({ pronostico: p, actualizado_en: new Date(start).toISOString(), desactualizado: false }, start);
  const cultivo = { tipo_espacio: 'exterior', recibe_lluvia: true, hum_tierra: 10, tiempo: new Date(start) };
  const avisos = avisosClima(clima, cultivo, start);
  assert.equal(avisos.length, 3); assert.match(avisos.join(' '), /10%/); assert.match(avisos.join(' '), /reducir o posponer/);
  assert.match(avisosClima(clima, { ...cultivo, tiempo: new Date(start - 3600001) }, start).join(' '), /Falta una lectura/);
  for (const tipo_espacio of ['interior', 'invernadero']) assert.equal(avisosClima(clima, { ...cultivo, tipo_espacio }, start).length, 1);
  assert.doesNotMatch(avisosClima(clima, { ...cultivo, recibe_lluvia: false }, start).join(' '), /Lluvia probable/);
  assert.equal(avisosClima({ ...clima, desactualizado: true }, cultivo, start).length, 1);
});
test('referencia por especie y datos faltantes no se interpretan como seguridad del cultivo', () => {
  const p = fixture();
  const weather = { pronostico: p, actualizado_en: new Date(start).toISOString(), desactualizado: false };
  const cultivo = { tipo_espacio: 'exterior', recibe_lluvia: false, especie: 'Solanum lycopersicum', temperatura_aire_optima: 28 };
  const avisos = avisosClima(resumirClima(weather, start), cultivo, start);
  assert.match(avisos.join(' '), /Solanum lycopersicum/); assert.match(avisos.join(' '), /28 °C/);
  p.hourly.temperature_2m.fill(null);
  assert.match(avisosClima(resumirClima(weather, start), cultivo, start).join(' '), /incompleto/);
  assert.doesNotMatch(avisosClima(resumirClima(weather, start), cultivo, start).join(' '), /Sin avisos/);
});
