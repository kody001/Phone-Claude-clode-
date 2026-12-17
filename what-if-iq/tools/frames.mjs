// Contact sheet: node tools/frames.mjs out.png [shotFrom shotTo] [--at 0.5] [--cols 4]
import { createCanvas } from './node_host.mjs';
import { W, H } from '../src/engine.js';
import { loadRuntime } from '../src/timeline.js';
import fs from 'fs';
const args = process.argv.slice(2);
const out = args[0]; const a = +(args[1] ?? 0); let b = +(args[2] ?? a + 11);
const at = args.includes('--at') ? +args[args.indexOf('--at') + 1] : 0.6;
const cols = args.includes('--cols') ? +args[args.indexOf('--cols') + 1] : 4;
const rt = loadRuntime(); b = Math.min(b, rt.shots.length - 1);
const n = b - a + 1, rows = Math.ceil(n / cols), tw = 480, th = 270;
const sheet = createCanvas(tw * cols, th * rows), sx = sheet.getContext('2d');
const c = createCanvas(W, H), ctx = c.getContext('2d');
let ms = 0;
for (let i = a; i <= b; i++) {
  const s = rt.shots[i]; const T = s.start + (s.end - s.start) * at;
  const t0 = Date.now(); rt.render(ctx, T); ms += Date.now() - t0;
  const k = i - a; sx.drawImage(c, (k % cols) * tw, Math.floor(k / cols) * th, tw, th);
  sx.fillStyle = 'rgba(0,0,0,0.6)'; sx.fillRect((k % cols) * tw, Math.floor(k / cols) * th, 150, 26); sx.fillStyle = '#fff'; sx.font = '18px Nunito'; sx.fillText(`#${i} ${s.start.toFixed(1)}s ${s.id || ''}`, (k % cols) * tw + 6, Math.floor(k / cols) * th + 19);
}
fs.writeFileSync(out, sheet.toBuffer('image/png'));
console.log('shots', rt.shots.length, 'avg ms/frame', (ms / n).toFixed(1), 'duration', rt.duration.toFixed(1));
