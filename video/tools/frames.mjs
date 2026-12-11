// node tools/frames.mjs out_prefix t1,t2,...   -> JPEG frames;  node tools/frames.mjs sheet out.jpg t0 t1 step [cols]  -> contact sheet
//  node tools/frames.mjs bench t0 n  -> time n frames
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs'; import { serve } from './serve.mjs';
const [mode, ...rest] = process.argv.slice(2);
const { srv, port } = serve(); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = []; p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
await p.goto(`http://127.0.0.1:${port}/index.html?capture=1`);
await p.waitForFunction('window.OP && (window.OP.ready || window.OP.bootError)', null, { timeout: 120000 });
const be = await p.evaluate('window.OP.bootError'); if (be) { console.log('BOOT ERROR', be); process.exit(1); }
const grab = async (t, q = 0.85) => Buffer.from((await p.evaluate(([t, q]) => window.OP.frame(t, q), [t, q])).split(',')[1], 'base64');
if (mode === 'sheet') {
  const [out, t0, t1, step, cols = 6] = rest; const ts = []; for (let t = +t0; t <= +t1 + 1e-6; t += +step) ts.push(+t.toFixed(3));
  const imgs = []; for (const t of ts) imgs.push('data:image/jpeg;base64,' + (await grab(t, 0.7)).toString('base64'));
  const html = await p.evaluate(async ([imgs, ts, cols]) => { const w = 480, h = 270, rows = Math.ceil(imgs.length / cols), c = document.createElement('canvas'); c.width = w * cols; c.height = h * rows; const x = c.getContext('2d');
    for (let i = 0; i < imgs.length; i++) { const im = new Image(); im.src = imgs[i]; await im.decode(); x.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h); x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect((i % cols) * w, Math.floor(i / cols) * h, 92, 26); x.fillStyle = '#fff'; x.font = '18px monospace'; x.fillText(ts[i].toFixed(1), (i % cols) * w + 6, Math.floor(i / cols) * h + 19); }
    return c.toDataURL('image/jpeg', 0.8); }, [imgs, ts, +cols]);
  fs.writeFileSync(out, Buffer.from(html.split(',')[1], 'base64')); console.log(out, ts.length, 'frames');
} else if (mode === 'bench') {
  const [t0, n] = rest; let t = performance.now(); for (let i = 0; i < +n; i++) await p.evaluate((t) => window.OP.draw(t), +t0 + i / 60); const dr = (performance.now() - t) / +n;
  t = performance.now(); for (let i = 0; i < +n; i++) await grab(+t0 + i / 60, 0.9); const fr = (performance.now() - t) / +n; console.log(`draw ${dr.toFixed(1)} ms/frame, draw+jpeg ${fr.toFixed(1)} ms/frame`);
} else { const ts = rest[0].split(',').map(Number); for (const t of ts) { const f = `${mode}_${t.toFixed(2)}.jpg`; fs.writeFileSync(f, await grab(t, 0.9)); console.log(f); } }
if (errs.length) console.log('ERRORS:\n' + [...new Set(errs)].slice(0, 20).join('\n'));
await b.close(); srv.close();
