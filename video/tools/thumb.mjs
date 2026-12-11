// node tools/thumb.mjs <name> out.jpg  -> 1280x720 YouTube thumbnail from src/thumbs.js (JPEG, well under YouTube's 2 MB cap)
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs'; import { serve } from './serve.mjs';
const [name, out, mode] = process.argv.slice(2); // mode 'toon' = flat 2D finish
const { srv, port } = serve(); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await p.goto(`http://127.0.0.1:${port}/index.html?capture=1`);
await p.waitForFunction('window.OP && (window.OP.ready || window.OP.bootError)', null, { timeout: 120000 });
const url = await p.evaluate(async ([name, toon]) => {
  const src = await window.OP.still(name, toon), im = new Image(); im.src = src; await im.decode();
  // downscale in two halving-ish steps for a crisp 1280x720
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 1280, 720);
  return c.toDataURL('image/jpeg', 0.93);
}, [name, mode === 'toon']);
fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log(out, fs.statSync(out).size, 'bytes');
if (errs.length) console.log('ERRORS:\n' + [...new Set(errs)].slice(0, 20).join('\n'));
await b.close(); srv.close();
