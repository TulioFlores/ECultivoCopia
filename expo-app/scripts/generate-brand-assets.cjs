// Conversión determinista del logo oficial; no modifica su geometría.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('../../ecultivo-web/node_modules/sharp');
const root = path.resolve(__dirname, '..');
const svg = fs.readFileSync(path.resolve(root, '../ecultivo-web/public/logo_ecultivo.svg'), 'utf8');
const white = svg.replace(/#[0-9a-fA-F]{6}/g, '#ffffff');
async function render(name, size, logoSize, source, background) {
  const logo = await sharp(Buffer.from(source)).resize(logoSize, logoSize, { fit: 'contain', background: '#00000000' }).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: logo, gravity: 'centre' }]).png()
    .toFile(path.join(root, 'assets/images', name));
}
async function main() {
  await render('ecultivo-icon.png', 1024, 700, svg, '#FFFFFF');
  await render('ecultivo-adaptive.png', 1024, 600, svg, '#00000000');
  await render('ecultivo-monochrome.png', 1024, 600, white, '#00000000');
  await render('ecultivo-splash.png', 512, 440, svg, '#00000000');
  await render('ecultivo-notification.png', 96, 84, white, '#00000000');
  await render('ecultivo-favicon.png', 64, 54, svg, '#FFFFFF');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
