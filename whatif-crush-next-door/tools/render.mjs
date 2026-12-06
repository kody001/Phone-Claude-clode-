// Render frames [start,end) of index.html to an H.264 MP4 segment via headless Chromium.
import { chromium } from 'playwright';
import { spawn } from 'child_process';
import path from 'path';
const [,, root, start, end, out, crf = '17'] = process.argv;
const S = +start, N = +end;
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '60', '-i', '-',
  '-c:v', 'libx264', '-preset', process.env.X264_PRESET || 'medium', '-crf', crf, '-pix_fmt', 'yuv420p', '-r', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const b = await chromium.launch({ args: ['--disable-gpu', '--allow-file-access-from-files', '--disable-web-security'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.error('pageerror', e.message));
p.on('console', m => { if (m.type() === 'error') console.error('console', m.text()); });
await p.goto('file://' + path.resolve(root, 'index.html') + '?render=1');
await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const t0 = Date.now();
for (let i = S; i < N; i++) {
  const data = await p.evaluate(i => { window.renderFrame(i); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, i);
  const buf = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if ((i - S) % 600 === 0) console.log(`[${path.basename(out)}] frame ${i} (${((i - S) / ((Date.now() - t0) / 1000 + 1e-3)).toFixed(1)} fps)`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await b.close();
console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0) + 's');
