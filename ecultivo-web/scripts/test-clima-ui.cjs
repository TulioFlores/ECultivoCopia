// Prueba aislada: sirve solo los componentes meteorológicos y simula todas las APIs.
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const postcss = require('postcss');
const tailwind = require('@tailwindcss/postcss');
const { chromium } = require('playwright');

(async () => {
  const root = path.resolve(__dirname, '..');
  const output = path.join(os.tmpdir(), 'ecultivo-clima-qa');
  await fs.mkdir(output, { recursive: true });
  const bundle = await esbuild.build({ stdin: { contents: `import React from 'react'; import {createRoot} from 'react-dom/client'; import ClimaCard from './components/Clima/ClimaCard'; createRoot(document.getElementById('root')).render(<ClimaCard dispositivoId="00000000-0000-4000-8000-000000000001"/>);`, loader: 'tsx', resolveDir: root },
    bundle: true, write: false, jsx: 'automatic', alias: { '@': root }, define: { 'process.env.NODE_ENV': '"development"' } });
  const css = await postcss([tailwind({ base: root })]).process(await fs.readFile(path.join(root, 'app/globals.css'), 'utf8'), { from: path.join(root, 'app/globals.css') });
  const html = `<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width, initial-scale=1"/><style>${css.css} body{margin:0;padding:24px;background:#f5f7f5;color:#193324;font-family:Arial,sans-serif} #root{max-width:540px;margin:auto;--color-surface:white}</style></head><body><main id="root"></main><script>${bundle.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script></body></html>`;
  const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html'); res.end(html); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const id = '00000000-0000-4000-8000-000000000002';
    let config = { ubicacion_id: null, tipo_espacio: 'exterior', recibe_lluvia: false };
    let places = [];
    let outage = false;
    const place = { id, nombre: 'Puebla, México', latitud: 19.04, longitud: -98.2, zona_horaria: 'America/Mexico_City' };
    const clima = { zona_horaria: place.zona_horaria, actualizado_en: '2026-09-19T16:00:00Z', desactualizado: false, fuente: 'Open-Meteo',
      actual: { tiempo: '2026-09-19T16:00:00Z', temperatura: 24, humedad: 60, viento: 8, precipitacion: 0 },
      horas: Array.from({ length: 24 }, (_, i) => ({ tiempo: new Date(Date.UTC(2026, 8, 19, 16 + i)).toISOString(), temperatura: 24, precipitacion: 2, probabilidad_lluvia: 80 })),
      dias: Array.from({ length: 7 }, (_, i) => ({ tiempo: new Date(Date.UTC(2026, 8, 19 + i, 6)).toISOString(), minima: 14, maxima: 27, precipitacion: 3, probabilidad_lluvia: 80 })) };
    await page.route('**/api/**', async route => {
      const request = route.request(), url = new URL(request.url());
      let data;
      if (url.pathname.endsWith('/csrf-token')) data = { csrfToken: 'test' };
      else if (url.pathname.endsWith('/buscar')) data = { datos: [place] };
      else if (url.pathname.endsWith('/ubicaciones')) {
        if (request.method() === 'POST') { places.push({ ...request.postDataJSON(), id }); data = { datos: places.at(-1) }; }
        else data = { datos: places };
      } else if (url.pathname.endsWith('/ubicacion')) {
        assert.equal(request.headers()['x-csrf-token'], 'test'); config = request.postDataJSON(); data = { success: true };
      } else if (url.pathname.endsWith('/clima')) data = { datos: { configuracion: config, ubicacion: config.ubicacion_id ? places[0] : null,
        clima: config.ubicacion_id && !outage ? clima : null, avisos: ['Lluvia probable. Consulta los sensores antes de ajustar el riego.'], ...(outage ? { error_clima: 'El proveedor meteorológico no está disponible.' } : {}) } };
      else throw new Error('Petición inesperada: ' + url.pathname);
      await route.fulfill({ json: data });
    });
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.getByText('Añade una ubicación para consultar el pronóstico.').waitFor();
    await page.getByRole('button', { name: 'Añadir ubicación', exact: true }).click();
    await page.getByLabel('Buscar localidad', { exact: true }).fill('Puebla');
    await page.getByRole('button', { name: 'Buscar localidad', exact: true }).click();
    await page.getByRole('button', { name: 'Puebla, México', exact: true }).click();
    await page.getByLabel('Nombre del lugar').fill('Huerto de casa');
    await page.getByRole('button', { name: 'Guardar y seleccionar lugar', exact: true }).click();
    await page.getByLabel('Recibe lluvia directamente').check();
    await page.getByRole('button', { name: 'Guardar cambios en la planta' }).click();
    await page.getByText('24 °C', { exact: true }).first().waitFor();
    assert.equal(config.ubicacion_id, id); assert.equal(config.recibe_lluvia, true);
    await page.getByText('Pronóstico de 7 días', { exact: true }).click();
    await page.screenshot({ path: path.join(output, 'clima-web-desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByText('Próximas 24 horas', { exact: true }).click();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No debe desbordar horizontalmente');
    await page.screenshot({ path: path.join(output, 'clima-web-mobile.png'), fullPage: true });
    await page.getByRole('button', { name: 'Editar ubicación', exact: true }).click();
    await page.getByLabel('Tipo de espacio').selectOption('interior');
    assert.equal(await page.getByLabel('Recibe lluvia directamente').count(), 0);
    await page.getByRole('button', { name: 'Guardar cambios en la planta' }).click();
    await page.getByText('Huerto de casa · interior · Sin lluvia directa', { exact: true }).waitFor();
    assert.equal(config.recibe_lluvia, false);
    outage = true;
    await page.getByRole('button', { name: 'Actualizar', exact: true }).click();
    await page.getByText('El proveedor meteorológico no está disponible.', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'Editar ubicación', exact: true }).click();
    await page.getByLabel('Lugar guardado').selectOption('');
    await page.getByRole('button', { name: 'Guardar cambios en la planta' }).click();
    await page.getByText('Añade una ubicación para consultar el pronóstico.').waitFor();
    assert.equal(config.ubicacion_id, null); assert.deepEqual(errors, []);
    console.log('PASS: lugar nuevo/reutilizable, asociación, CSRF, pronóstico, móvil sin desborde, interior, proveedor caído y quitar ubicación.');
    console.log('Capturas:', output);
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
