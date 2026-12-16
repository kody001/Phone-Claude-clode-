// tools/render.js — render the HTML/JS scenes to MP4 with headless Chromium, in parallel segments.
// usage: node tools/render.js [--out out/video.mp4] [--workers 3] [--from 0] [--to <sec>] [--step 1] [--audio build/sfx.wav] [--crf 19]
//        node tools/render.js --cues build/cues.json        (export SFX cue sheet only)
//        node tools/render.js --stills 10,95.5,300 --dir build/stills   (PNG stills at given seconds)
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }
const ROOT = path.resolve(__dirname, '..');
const A = {}; process.argv.slice(2).forEach((v, i, a) => { if (v.startsWith('--')) A[v.slice(2)] = a[i + 1] && !a[i + 1].startsWith('--') ? a[i + 1] : true; });
const FPS = 60;

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGEERROR', e.message));
  page.on('console', m => { if (/ERR|Error/.test(m.text())) console.error('console:', m.text()); });
  await page.goto('file://' + path.join(ROOT, 'index.html') + '?render=1');
  await page.waitForFunction(() => window.APP && APP.ready, null, { timeout: 60000 });
  return page;
}
function runFF(args) { const p = spawn('ffmpeg', args, { stdio: ['pipe', 'ignore', 'inherit'] }); p.done = new Promise((r, j) => p.on('close', c => (c ? j(new Error('ffmpeg ' + c)) : r()))); return p; }

(async () => {
  const browser0 = await chromium.launch();
  const page0 = await openPage(browser0);
  const total = await page0.evaluate(() => TL.total);
  if (A.cues) { const cues = await page0.evaluate(() => RENDER.cues()); fs.mkdirSync(path.dirname(path.resolve(A.cues)), { recursive: true }); fs.writeFileSync(A.cues, JSON.stringify(cues, null, 1)); console.log('cues', cues.cues.length, 'total', total.toFixed(2)); await browser0.close(); return; }
  if (A.stills) {
    const dir = A.dir || 'build/stills'; fs.mkdirSync(dir, { recursive: true });
    for (const s of String(A.stills).split(',')) { const f = Math.round(parseFloat(s) * FPS); const url = await page0.evaluate(f => RENDER.frame(f, 0.9), f); fs.writeFileSync(path.join(dir, `still_${String(s).padStart(7, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64')); }
    console.log('stills done'); await browser0.close(); return;
  }
  await browser0.close();
  const from = Math.round((+A.from || 0) * FPS), to = Math.round((A.to ? +A.to : total) * FPS), step = +A.step || 1;
  const nW = +A.workers || 3, out = path.resolve(A.out || 'out/video.mp4'), crf = A.crf || '19';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const tmp = path.join(path.dirname(out), '.segments'); fs.mkdirSync(tmp, { recursive: true });
  if (A.chunks) return chunked({ from, to, nW, out, crf, tmp, total });
  const nFrames = Math.ceil((to - from) / step), per = Math.ceil(nFrames / nW);
  const t0 = Date.now(); const prog = new Array(nW).fill(0);
  const logTimer = setInterval(() => { const done = prog.reduce((a, b) => a + b, 0), el = (Date.now() - t0) / 1000; const msg = `${done}/${nFrames} frames  ${(done / el).toFixed(1)} fps  eta ${((nFrames - done) / Math.max(0.1, done / el) / 60).toFixed(1)} min`; console.log(msg); fs.writeFileSync(path.join(tmp, 'progress.txt'), msg + '\n'); }, 15000);
  const segs = [];
  await Promise.all(Array.from({ length: nW }, async (_, w) => {
    const a = w * per, b = Math.min(nFrames, a + per); if (a >= b) return;
    const seg = path.join(tmp, `seg_${String(w).padStart(2, '0')}.mp4`); segs[w] = seg;
    const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
    const page = await openPage(browser);
    const ff = runFF(['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS / step), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', A.preset || 'medium', '-crf', String(crf), '-tune', 'film', '-pix_fmt', 'yuv420p', '-g', '120', '-threads', '2', '-r', String(FPS / step), seg]);
    for (let i = a; i < b; i++) {
      const f = from + i * step;
      const url = await page.evaluate(f => RENDER.frame(f, 0.93), f);
      const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      prog[w]++;
    }
    ff.stdin.end(); await ff.done; await browser.close();
  }));
  clearInterval(logTimer);
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, segs.filter(Boolean).map(s => `file '${s}'`).join('\n'));
  const audio = A.audio && fs.existsSync(A.audio) ? A.audio : null;
  const args = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list];
  if (audio) args.push('-ss', String(from / FPS), '-t', String((to - from) / FPS), '-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000');
  args.push('-c:v', 'copy', '-movflags', '+faststart', out);
  await runFF(args).done;
  console.log(`done ${out} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
})().catch(e => { console.error(e); process.exit(1); });

// Resumable mode: --chunks <sec> [--ranges a-b,c-d (frames)]. Each chunk is written to .segments/c_<start>_<end>.mp4
// and only renamed into place once finalized, so a killed run resumes where it stopped. Every c_*.mp4 present is
// concatenated in frame order (gaps are an error), then the audio is muxed in.
async function chunked({ from, to, nW, out, crf, tmp, total }) {
  const CH = Math.max(60, Math.round(+A.chunks * FPS));
  const ranges = A.ranges ? String(A.ranges).split(',').map(r => r.split('-').map(Number)) : [[from, to]];
  const nm = (a, b) => path.join(tmp, `c_${String(a).padStart(8, '0')}_${String(b).padStart(8, '0')}.mp4`);
  const jobs = []; for (const [a, b] of ranges) for (let s = a; s < b; s += CH) jobs.push([s, Math.min(b, s + CH)]);
  const todo = jobs.filter(([a, b]) => !fs.existsSync(nm(a, b)));
  const nFrames = todo.reduce((n, [a, b]) => n + b - a, 0); let done = 0; const t0 = Date.now();
  console.log(`chunks: ${jobs.length} total, ${todo.length} to render (${nFrames} frames)`);
  const logTimer = setInterval(() => { const el = (Date.now() - t0) / 1000; const msg = `${done}/${nFrames} frames  ${(done / el).toFixed(1)} fps  eta ${((nFrames - done) / Math.max(0.1, done / el) / 60).toFixed(1)} min`; console.log(msg); fs.writeFileSync(path.join(tmp, 'progress.txt'), msg + '\n'); }, 15000);
  await Promise.all(Array.from({ length: Math.min(nW, todo.length) }, async () => {
    const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] });
    const page = await openPage(browser);
    while (todo.length) {
      const [a, b] = todo.shift(); const part = nm(a, b) + '.part.mp4';
      const ff = runFF(['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', A.preset || 'medium', '-crf', String(crf), '-tune', 'film', '-pix_fmt', 'yuv420p', '-g', '120', '-threads', '2', '-r', String(FPS), '-video_track_timescale', '15360', part]);
      for (let f = a; f < b; f++) {
        const url = await page.evaluate(f => RENDER.frame(f, 0.93), f);
        const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        done++;
      }
      ff.stdin.end(); await ff.done; fs.renameSync(part, nm(a, b));
    }
    await browser.close();
  }));
  clearInterval(logTimer);
  if (A['no-final']) return;
  const files = fs.readdirSync(tmp).filter(f => /^c_\d{8}_\d{8}\.mp4$/.test(f)).sort();
  let cur = from;
  for (const f of files) { const [, a, b] = f.match(/^c_(\d{8})_(\d{8})/).map(Number); if (a !== cur) throw new Error(`gap/overlap at frame ${cur}: next chunk ${f}`); cur = b; }
  if (cur < to) throw new Error(`missing frames ${cur}-${to}`);
  const list = path.join(tmp, 'list.txt'); fs.writeFileSync(list, files.map(f => `file '${path.join(tmp, f)}'`).join('\n'));
  const audio = A.audio && fs.existsSync(A.audio) ? A.audio : null;
  const args = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list];
  if (audio) args.push('-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', String((to - from) / FPS));
  args.push('-c:v', 'copy', '-movflags', '+faststart', out);
  await runFF(args).done;
  console.log(`done ${out} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}
