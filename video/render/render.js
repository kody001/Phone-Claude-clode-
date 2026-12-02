// Render the timeline to H.264 segments in parallel: each worker drives its own Chromium page, pulls JPEG frames from the
// canvas and pipes them into its own ffmpeg. usage: node render.js outDir fromFrame toFrame workers [crf] [preset]
const { chromium } = require('playwright');
const { serve } = require('./serve');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const [out, F0, F1, NW, CRF = '20', PRESET = 'veryfast'] = process.argv.slice(2);
const from = +F0, to = +F1, nw = +NW, FPS = 60;
fs.mkdirSync(out, { recursive: true });
(async () => {
  const srv = await serve(path.resolve(__dirname, '../engine'), 8790);
  const browser = await chromium.launch();
  const per = Math.ceil((to - from) / nw);
  const t0 = Date.now();
  let done = 0;
  const jobs = [];
  for (let w = 0; w < nw; w++) {
    const a = from + w * per, b = Math.min(to, a + per);
    if (a >= b) continue;
    jobs.push((async () => {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      page.on('pageerror', e => console.log('PAGEERROR', e.message));
      await page.goto('http://127.0.0.1:8790/index.html');
      await page.waitForFunction(() => window.READY === true, null, { timeout: 120000 });
      const file = path.join(out, `seg_${String(a).padStart(6, '0')}.mp4`);
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', PRESET, '-crf', CRF, '-pix_fmt', 'yuv420p', '-g', '120', '-threads', '2', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
      const closed = new Promise(r => ff.on('close', r));
      const BATCH = 6;
      for (let f = a; f < b; f += BATCH) {
        const n = Math.min(BATCH, b - f);
        const urls = await page.evaluate(({ f, n }) => { const c = document.getElementById('c'); const res = []; for (let k = 0; k < n; k++) { window.render((f + k) / 60); res.push(c.toDataURL('image/jpeg', 0.94)); } return res; }, { f, n });
        for (const u of urls) { const ok = ff.stdin.write(Buffer.from(u.slice(23), 'base64')); if (!ok) await new Promise(r => ff.stdin.once('drain', r)); }
        done += n;
        if (w === 0 && (f - a) % 1800 < BATCH) { const el = (Date.now() - t0) / 1000; console.log(`progress ${done}/${to - from} frames, ${(done / el).toFixed(1)} fps, eta ${((to - from - done) / (done / el) / 60).toFixed(1)} min`); }
      }
      ff.stdin.end(); await closed; await page.close();
    })());
  }
  await Promise.all(jobs);
  console.log('done in', ((Date.now() - t0) / 1000).toFixed(1), 's');
  await browser.close(); srv.close();
})();
