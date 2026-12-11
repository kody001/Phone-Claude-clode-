// node tools/render.mjs cues data/cues.json            -> every sound cue {n, t, v} plus the duration
// node tools/render.mjs seg out.mp4 f0 f1 [fps]          -> frames f0..f1-1 (at fps) encoded to H.264, 1920x1080
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { serve } from './serve.mjs';
const [mode, out, a0, a1, fpsA] = process.argv.slice(2);
const { srv, port } = serve(); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', (e) => console.error('pageerror:', e.message));
await p.goto(`http://127.0.0.1:${port}/index.html?capture=1`);
await p.waitForFunction('window.OP && (window.OP.ready || window.OP.bootError)', null, { timeout: 120000 });
const be = await p.evaluate('window.OP.bootError'); if (be) { console.error('BOOT ERROR', be); process.exit(1); }
if (mode === 'cues') {
  const cues = await p.evaluate('window.OP.cues()'), dur = await p.evaluate('window.OP.duration()');
  fs.writeFileSync(out, JSON.stringify({ dur, cues })); console.log(out, cues.length, 'cues', dur, 's');
} else if (mode === 'seg') {
  const fps = +(fpsA || 60), f0 = +a0, f1 = +a1;
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(fps), '-g', String(fps * 2), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const d = await p.evaluate((t) => window.OP.frame(t, 0.93), f / fps);
    const buf = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if ((f - f0) % 600 === 0) console.log(`${out}: frame ${f} (${f - f0}/${f1 - f0}) ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  console.log(`${out}: done ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
await b.close(); srv.close();
