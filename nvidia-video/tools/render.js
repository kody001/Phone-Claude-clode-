// Render the HTML/JS scenes to MP4 (or stills) with headless Chromium + ffmpeg.
// usage: node tools/render.js stills 1.5,10,22 [outdir]
//        node tools/render.js video <workers> [startSec] [endSec]
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const FPS = 60;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.statusCode = 404; return rsp.end(); }
      rsp.setHeader('Content-Type', MIME[path.extname(p)] || 'application/octet-stream');
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}
async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1200 } });
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('[page]', m.text()); });
  page.on('pageerror', e => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?render=1`);
  await page.waitForFunction('window.READY === true', null, { timeout: 120000 });
  return page;
}
(async () => {
  const mode = process.argv[2] || 'stills';
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch();
  if (mode === 'stills') {
    const times = (process.argv[3] || '1').split(',').map(Number);
    const out = process.argv[4] || path.join(ROOT, 'work', 'stills');
    fs.mkdirSync(out, { recursive: true });
    const page = await openPage(browser, port);
    for (const t of times) {
      const url = await page.evaluate(t => window.renderFrame(t, 0.9), t);
      fs.writeFileSync(path.join(out, `f_${t.toFixed(2)}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
    console.log('stills done', out);
  } else if (mode === 'list') {
    const page = await openPage(browser, port);
    const list = await page.evaluate('window.shotList()');
    fs.writeFileSync(path.join(ROOT, 'work', 'shots.json'), JSON.stringify(list));
    console.log(list.length, 'shots');
  } else if (mode === 'video') {
    const workers = parseInt(process.argv[3] || '3', 10);
    const dur = parseFloat(process.argv[5] || '0') || null;
    const startS = parseFloat(process.argv[4] || '0');
    const page0 = await openPage(browser, port);
    const total = dur || (await page0.evaluate('window.DURATION'));
    await page0.close();
    const f0 = Math.round(startS * FPS), f1 = Math.ceil(total * FPS);
    const segDir = path.join(ROOT, 'work', 'segs');
    fs.mkdirSync(segDir, { recursive: true });
    const n = f1 - f0, per = Math.ceil(n / workers);
    const t0 = Date.now();
    let doneFrames = 0;
    const jobs = [];
    for (let w = 0; w < workers; w++) {
      const a = f0 + w * per, b = Math.min(f1, a + per);
      if (a >= b) continue;
      jobs.push((async () => {
        const page = await openPage(browser, port);
        const file = path.join(segDir, `seg_${String(w).padStart(2, '0')}.mp4`);
        const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
          '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '19', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2',
          '-g', '120', '-threads', '2', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] });
        for (let f = a; f < b; f++) {
          const url = await page.evaluate(t => window.renderFrame(t, 0.95), f / FPS);
          const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
          if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
          doneFrames++;
          if (doneFrames % 600 === 0) {
            const el = (Date.now() - t0) / 1000;
            console.log(`frames ${doneFrames}/${n}  ${(doneFrames / el).toFixed(1)} fps  eta ${((n - doneFrames) / (doneFrames / el) / 60).toFixed(1)} min`);
          }
        }
        ff.stdin.end();
        await new Promise(r => ff.on('close', r));
        await page.close();
        return file;
      })());
    }
    const files = await Promise.all(jobs);
    fs.writeFileSync(path.join(segDir, 'list.txt'), files.map(f => `file '${f}'`).join('\n'));
    console.log('segments done in', ((Date.now() - t0) / 60000).toFixed(1), 'min');
  }
  await browser.close();
  srv.close();
})();
