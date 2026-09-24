// Isolated browser test: every API is mocked; no real pump commands.
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { build } = require('esbuild');
const { chromium } = require('playwright');
(async () => {
  const root = path.resolve(__dirname, '..');
  const bundle = await build({ stdin: { contents: `import React from 'react'; import {createRoot} from 'react-dom/client'; import Controls from './components/Planta/AutomationControls'; createRoot(document.getElementById('root')).render(<Controls dispositivoId="test"/>);`, loader: 'tsx', resolveDir: root }, bundle: true, write: false, jsx: 'automatic', alias: { '@': root }, define: { 'process.env.NODE_ENV': '"development"' } });
  const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html'); res.end(`<div id="root"></div><script>${bundle.outputFiles[0].text.replaceAll('</script','<\\/script')}</script>`); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    let config = { modo_demostracion: false, riego_automatico: false, fertilizacion_automatica: false, demo_humedad_baja: null, demo_humedad_alta: null };
    const writes = [];
    await page.route('**/api/**', async route => {
      const req = route.request();
      if (req.url().endsWith('/csrf-token')) return route.fulfill({ json: { csrfToken: 'mock' } });
      assert.ok(req.url().endsWith('/automatizacion'));
      if (req.method() === 'POST') {
        assert.equal(req.headers()['x-csrf-token'], 'mock');
        const body = req.postDataJSON(); writes.push(body);
        if (body.detener_todas) config = { ...config, modo_demostracion: false, riego_automatico: false, fertilizacion_automatica: false };
        else Object.assign(config, body);
      }
      return route.fulfill({ json: { datos: config, mensaje: 'Configuración simulada' } });
    });
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    assert.equal(await page.locator('input').count(), 0);
    assert.equal(await page.getByRole('button').count(), 2);
    await page.getByRole('button', { name: 'Activar riego automático', exact: true }).click();
    await page.getByRole('button', { name: 'Desactivar riego · volver a manual', exact: true }).waitFor();
    await page.getByRole('button', { name: 'Activar fertilización automática', exact: true }).click();
    await page.getByRole('button', { name: 'Desactivar fertilización · volver a manual', exact: true }).click();
    await page.getByRole('button', { name: 'Activar fertilización automática', exact: true }).waitFor();
    assert.equal(config.riego_automatico, true);
    assert.equal(config.fertilizacion_automatica, false);
    await page.getByRole('button', { name: 'Desactivar riego · volver a manual', exact: true }).click();
    await page.getByRole('button', { name: 'Activar riego automático', exact: true }).waitFor();
    assert.equal(config.riego_automatico, false);
    console.log('PASS: two buttons, no inputs, independent manual mode and CSRF');
  } finally { if (browser) await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
