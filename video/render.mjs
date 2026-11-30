// Node renderer: runs the same HTML/JS scene code on a Skia canvas and pipes raw frames to ffmpeg.
// usage: node render.mjs <startSec> <endSec> <out.mp4> [--fps 60] [--still t1,t2,... outdir]
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import { spawn } from 'child_process';
import { W, H } from './src/core.js';
import { renderFrame } from './src/engine.js';
import { buildTimeline, ASSET_FILES } from './src/scenes.js';
import { loadAssets } from './src/assets.js';

for (const f of fs.readdirSync('assets/fonts')) GlobalFonts.registerFromPath('assets/fonts/' + f);
const A = await loadAssets(p => loadImage(fs.readFileSync(p)), './', async p => JSON.parse(fs.readFileSync(p)), ASSET_FILES);
const dur = JSON.parse(fs.readFileSync('data/words.json')).dur;
const tl = buildTimeline(A.words, dur);
if (tl.missing) { console.error('MISSING PHRASES:\n' + tl.missing.join('\n')); }
const args = process.argv.slice(2);
const cv = createCanvas(W, H), ctx = cv.getContext('2d');

if (args[0] === '--still') {
  const times = args[1].split(',').map(Number), outdir = args[2]; fs.mkdirSync(outdir, { recursive: true });
  for (const t of times) { renderFrame(ctx, tl, t, A); fs.writeFileSync(`${outdir}/f_${t.toFixed(2)}.jpg`, cv.toBuffer('image/jpeg', 85)); }
  console.log('stills', times.length, 'scenes', tl.scenes.length);
  process.exit(0);
}
const fps = Number((args.find(a => a.startsWith('--fps=')) || '--fps=60').split('=')[1]);
const t0 = Number(args[0]), t1 = Math.min(Number(args[1]), dur + 2.5), out = args[2];
const f0 = Math.round(t0 * fps), f1 = Math.round(t1 * fps);
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', process.env.PRESET || 'medium', '-crf', process.env.CRF || '19', '-tune', 'animation', '-pix_fmt', 'yuv420p',
  '-threads', process.env.THREADS || '2', '-g', String(fps * 2), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const start = Date.now();
for (let f = f0; f < f1; f++) {
  renderFrame(ctx, tl, f / fps, A, { quiet: true });
  const buf = ctx.getImageData(0, 0, W, H).data;
  if (!ff.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength))) await new Promise(r => ff.stdin.once('drain', r));
  if ((f - f0) % 600 === 0) console.error(`[${out}] frame ${f - f0}/${f1 - f0} ${((f - f0) / ((Date.now() - start) / 1000 + 1e-3)).toFixed(1)} fps`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
console.error(`[${out}] done ${f1 - f0} frames in ${((Date.now() - start) / 1000).toFixed(0)}s`);
