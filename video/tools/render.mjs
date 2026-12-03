// Render the video to MP4.
//   node tools/render.mjs [--start 0] [--end <dur>] [--workers 3] [--fps 60] [--q 0.92] [--crf 20] [--out out/video.mp4]
// Each worker is its own headless Chromium rendering a contiguous range of frames (every frame is a pure
// function of time, so ranges are independent). Frames are piped as JPEG into ffmpeg, the chunks are joined
// losslessly, and the voiceover is muxed in as AAC with +faststart so the file plays and saves on phones.
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const fps = +arg('fps', 60), q = +arg('q', 0.92), crf = arg('crf', '20'), workers = +arg('workers', 3);
const out = path.resolve(arg('out', 'out/video.mp4'));
const tmp = path.resolve(arg('tmp', 'out/chunks'));
const preset = arg('preset', 'veryfast'), batch = 30;
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(path.dirname(out), { recursive: true });

const page0 = async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-gpu-vsync'] });
  const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text()); });
  await p.goto('file://' + process.cwd() + '/render.html');
  await p.waitForFunction(() => window.ready === true, null, { timeout: 180000 });
  return { browser, p };
};

// probe duration
const probe = await page0();
const info = await probe.p.evaluate(() => window.info);
await probe.browser.close();
const start = +arg('start', 0), end = Math.min(+arg('end', info.duration), info.duration);
const f0 = Math.round(start * fps), f1 = Math.ceil(end * fps);
const total = f1 - f0;
console.log(`rendering ${total} frames (${start}s-${end}s) @${fps}fps with ${workers} workers`);

const t0 = Date.now();
const done = new Array(workers).fill(0);
let lastLog = 0;
const log = () => {
  const n = done.reduce((a, b) => a + b, 0), el = (Date.now() - t0) / 1000;
  if (Date.now() - lastLog < 15000 && n < total) return; lastLog = Date.now();
  console.log(`${n}/${total} frames  ${(n / el).toFixed(1)} fps  elapsed ${(el / 60).toFixed(1)}m  eta ${((total - n) / (n / el) / 60).toFixed(1)}m`);
};

const per = Math.ceil(total / workers);
const runWorker = async (k) => {
  const a = f0 + k * per, b = Math.min(f1, a + per);
  const file = path.join(tmp, `chunk${k}.mp4`);
  if (a >= b) return null;
  const { browser, p } = await page0();
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', preset, '-tune', 'animation', '-crf', crf, '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2',
    '-g', String(fps * 2), '-threads', '2', '-r', String(fps), file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg exit ' + c))));
  const write = (buf) => new Promise(res => { if (ff.stdin.write(buf)) res(); else ff.stdin.once('drain', res); });
  for (let f = a; f < b; f += batch) {
    const n = Math.min(batch, b - f);
    const urls = await p.evaluate(([f, n, fps, q]) => window.renderBatch(f, n, fps, q), [f, n, fps, q]);
    for (const u of urls) await write(Buffer.from(u.slice(u.indexOf(',') + 1), 'base64'));
    done[k] += n; log();
  }
  const errs = await p.evaluate(() => window.errors.slice(0, 20));
  if (errs.length) console.log(`worker ${k} errors:`, errs);
  ff.stdin.end();
  await ffDone; await browser.close();
  return file;
};
const files = (await Promise.all([...Array(workers).keys()].map(runWorker))).filter(Boolean);
console.log(`frames done in ${((Date.now() - t0) / 60000).toFixed(1)}m`);

// join chunks + mux audio
const list = path.join(tmp, 'list.txt');
fs.writeFileSync(list, files.map(f => `file '${f}'`).join('\n'));
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
  '-ss', String(start), '-t', String(end - start), '-i', 'audio/voiceover.mp3',
  '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
  '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) { console.log('mux failed'); process.exit(1); }
console.log('wrote', out, (fs.statSync(out).size / 1e6).toFixed(1) + 'MB', `total ${((Date.now() - t0) / 60000).toFixed(1)}m`);
