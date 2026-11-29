// Renders the HTML/JS scenes frame-by-frame in headless Chromium and encodes 1080p60 H.264.
// Usage:
//   node render.js snap <t1,t2,...> <outdir>          -> PNG stills for checking
//   node render.js seg <startFrame> <endFrame> <out>  -> one video segment (no audio)
//   node render.js all <workers> <final.mp4>          -> full render, parallel segments, concat + voiceover
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const FPS = 60;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
async function openPage(port) {
  const browser = await chromium.launch({ args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 2; });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${port}/src/index.html?render=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 60000 });
  return { browser, page };
}
async function snap(times, outdir) {
  const srv = await serve(); const { browser, page } = await openPage(srv.address().port);
  fs.mkdirSync(outdir, { recursive: true });
  for (const t of times) {
    const url = await page.evaluate((t) => { renderAt(t); return document.getElementById('c').toDataURL('image/png'); }, t);
    fs.writeFileSync(path.join(outdir, `snap_${String(t.toFixed(2)).padStart(7, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await browser.close(); srv.close();
}
async function seg(f0, f1, out, port) {
  const own = !port; let srv; if (own) { srv = await serve(); port = srv.address().port; }
  const { browser, page } = await openPage(port);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '20', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const B = 30; const t0 = Date.now();
  for (let f = f0; f < f1; f += B) {
    const n = Math.min(B, f1 - f);
    const urls = await page.evaluate(([f, n, fps]) => { const a = []; for (let i = 0; i < n; i++) a.push(grab((f + i) / fps, 0.94).slice(23)); return a; }, [f, n, FPS]);
    for (const u of urls) { const ok = ff.stdin.write(Buffer.from(u, 'base64')); if (!ok) await new Promise(r => ff.stdin.once('drain', r)); }
    if (((f - f0) / B) % 20 === 0) { const done = f + n - f0; const el = (Date.now() - t0) / 1000; console.log(`[${out}] ${done}/${f1 - f0} frames, ${(done / el).toFixed(1)} fps`); }
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); if (own) srv.close();
}
async function all(workers, final) {
  const total = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data.js'), 'utf8').replace(/^window.VDATA=/, '').replace(/;\s*$/, '')).total;
  const frames = Math.ceil(total * FPS) + FPS; // 1s tail
  const dir = path.join(ROOT, 'out/segs'); fs.mkdirSync(dir, { recursive: true });
  const per = Math.ceil(frames / workers); const jobs = [];
  const srv = await serve(); const port = srv.address().port;
  for (let w = 0; w < workers; w++) { const a = w * per, b = Math.min(frames, a + per); if (a >= b) continue; jobs.push(seg(a, b, path.join(dir, `seg${w}.mp4`), port)); }
  await Promise.all(jobs); srv.close();
  fs.writeFileSync(path.join(dir, 'list.txt'), jobs.map((_, w) => `file 'seg${w}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-i', path.join(ROOT, 'assets/voiceover.mp3'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', final], { stdio: 'inherit' });
  console.log('done', final);
}
(async () => {
  const [mode, a, b, c] = process.argv.slice(2);
  if (mode === 'snap') await snap(a.split(',').map(Number), b);
  else if (mode === 'seg') await seg(+a, +b, c);
  else if (mode === 'all') await all(+a, b);
})().catch(e => { console.error(e); process.exit(1); });
