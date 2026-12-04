// Render frames [f0,f1) of the video to an MP4 chunk (no audio).
// usage: node tools/render.js f0 f1 out.mp4 [--preview W] [--frames list.png]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      fs.readFile(p, (e, d) => {
        if (e) { rsp.writeHead(404); rsp.end(); return; }
        rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
        rsp.end(d);
      });
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
(async () => {
  const args = process.argv.slice(2);
  const f0 = +args[0], f1 = +args[1], out = args[2];
  const stills = args.includes('--stills');
  const srv = await serve();
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
  await p.goto(`http://127.0.0.1:${port}/src/render.html`);
  const info = await p.evaluate(() => window.boot());
  console.log('boot', JSON.stringify(info));
  if (args.includes('--shots')) {
    const ts = await p.evaluate(() => window.SHOTS.map((s) => [s.t, s.end, s.v || (s.split ? 'split' : '')]));
    fs.writeFileSync(out, JSON.stringify(ts));
    await b.close(); srv.close();
    return;
  }
  if (stills) {
    // out is a directory; frames given in args after --stills as comma list of seconds
    const secs = args[args.indexOf('--stills') + 1].split(',').map(Number);
    fs.mkdirSync(out, { recursive: true });
    for (const s of secs) {
      const f = Math.round(s * 60);
      await p.evaluate(([a, b2]) => ENGINE.prepare(a, b2), [f, f + 1]);
      const d = await p.evaluate((ff) => ENGINE.frameJPEG(ff, 0.9), f);
      fs.writeFileSync(path.join(out, `t${s.toFixed(2).padStart(7, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    }
    await b.close(); srv.close();
    return;
  }
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  const STEP = 600; // prepare in windows of 10 s
  for (let w0 = f0; w0 < f1; w0 += STEP) {
    const w1 = Math.min(f1, w0 + STEP);
    await p.evaluate(([a, b2]) => ENGINE.prepare(a, b2), [w0, w1]);
    for (let f = w0; f < w1; f += 6) {
      const batch = [];
      for (let k = f; k < Math.min(w1, f + 6); k++) batch.push(k);
      const imgs = await p.evaluate((fs2) => fs2.map((x) => ENGINE.frameJPEG(x, 0.92)), batch);
      for (const d of imgs) {
        const buf = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      }
    }
    const done = w1 - f0, el = (Date.now() - t0) / 1000;
    console.log(`${out}: ${done}/${f1 - f0} frames, ${(done / el).toFixed(1)} fps`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  await b.close();
  srv.close();
})();
