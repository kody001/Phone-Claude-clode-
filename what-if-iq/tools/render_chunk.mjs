// Render frames [f0, f1) to an mp4 chunk: node tools/render_chunk.mjs f0 f1 out.mp4
import { createCanvas } from './node_host.mjs';
import { W, H, FPS } from '../src/engine.js';
import { loadRuntime } from '../src/timeline.js';
import { spawn } from 'child_process';
import fs from 'fs';
const [f0, f1] = [+process.argv[2], +process.argv[3]]; const out = process.argv[4];
const rt = loadRuntime();
const c = createCanvas(W, H), ctx = c.getContext('2d');
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-threads', '2', out + '.part.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
const write = (buf) => new Promise((res) => { if (ff.stdin.write(buf)) res(); else ff.stdin.once('drain', res); });
const t0 = Date.now();
for (let f = f0; f < f1; f++) {
  rt.render(ctx, f / FPS);
  const img = ctx.getImageData(0, 0, W, H);
  await write(Buffer.from(img.data.buffer, img.data.byteOffset, img.data.byteLength));
}
ff.stdin.end();
ff.on('close', (code) => { if (code === 0) { fs.renameSync(out + '.part.mp4', out); console.log(`chunk ${f0}-${f1} done in ${((Date.now() - t0) / 1000).toFixed(0)}s`); } else { console.error('ffmpeg failed', code); process.exit(1); } });
