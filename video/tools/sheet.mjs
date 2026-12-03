// Contact sheet of frames for checking the storyboard:
//   node tools/sheet.mjs out.jpg <t1> <t2> ...   (times in seconds, or Ln for line starts, Ln+0.5 etc.)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
const [, , out, ...times] = process.argv;
const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('console', m => { if (m.type() !== 'log') console.log('console:', m.text()); });
p.on('pageerror', e => console.log('pageerror:', e.message));
await p.goto('file://' + process.cwd() + '/render.html');
await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const url = await p.evaluate(async (times) => {
  const { renderFrame } = await import('./src/main.js');
  const { T } = await import('./src/core.js');
  const { missing } = await import('./src/engine.js');
  if (missing.length) console.warn('MISSING ANCHORS: ' + [...new Set(missing)].join(' | '));
  const c = document.getElementById('c'), ctx = c.getContext('2d');
  const cols = times.length > 9 ? 4 : 3, tw = 640, th = 360;
  const rows = Math.ceil(times.length / cols);
  const sh = document.createElement('canvas'); sh.width = cols * tw; sh.height = rows * th;
  const sx = sh.getContext('2d'); sx.fillStyle = '#888'; sx.fillRect(0, 0, sh.width, sh.height);
  times.forEach((tt, i) => {
    const t = /^L/.test(tt) ? T(tt) : +tt;
    renderFrame(ctx, t);
    sx.drawImage(c, (i % cols) * tw, Math.floor(i / cols) * th, tw - 4, th - 4);
    sx.fillStyle = '#c00'; sx.font = 'bold 22px sans-serif'; sx.fillText(tt + ' (' + t.toFixed(1) + 's)', (i % cols) * tw + 8, Math.floor(i / cols) * th + 26);
  });
  return sh.toDataURL('image/jpeg', 0.85);
}, times);
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
await browser.close();
