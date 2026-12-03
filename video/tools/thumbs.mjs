// Render the YouTube thumbnails: node tools/thumbs.mjs [outDir]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const out = process.argv[2] || 'out/thumbnails';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.log('pageerror:', e.message));
p.on('console', m => { if (m.type() !== 'log') console.log('console:', m.text()); });
await p.goto('file://' + process.cwd() + '/thumbs.html');
await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
const n = await p.evaluate(() => window.count);
for (let i = 0; i < n; i++) {
  const url = await p.evaluate((i) => window.renderThumb(i, 0.95), i);
  const f = `${out}/thumbnail_${i + 1}.jpg`;
  fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  console.log(f, (fs.statSync(f).size / 1024).toFixed(0) + 'KB');
}
await browser.close();
