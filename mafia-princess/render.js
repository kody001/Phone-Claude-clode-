// Node renderer: draws every frame with the same JS scene code as index.html and pipes it to ffmpeg.
// usage: node render.js --out out.mp4 [--start 0] [--end 60] [--fps 60] [--scale 1] [--crf 18] [--preset veryfast] [--still t1,t2,...]
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const ROOT = __dirname;
const { createCanvas, loadImage, GlobalFonts, Path2D } = require('@napi-rs/canvas');
globalThis.Path2D = Path2D;
GlobalFonts.registerFromPath(path.join(ROOT, 'assets/Poppins-ExtraBold.ttf'), 'Poppins');
GlobalFonts.registerFromPath(path.join(ROOT, 'assets/Poppins-Black.ttf'), 'Poppins');
GlobalFonts.registerFromPath(path.join(ROOT, 'assets/Caveat-Bold.ttf'), 'Caveat');
for (const f of ['core', 'chars', 'props', 'overlays', 'engine', 'story']) require(path.join(ROOT, 'src', f + '.js'));
const MP = globalThis.MP;

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out', path.join(ROOT, 'out', 'video.mp4'));
const fps = +arg('fps', 60), scale = +arg('scale', 1), crf = arg('crf', '18'), preset = arg('preset', 'veryfast');
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/words.json')));
const env = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/env.json')));
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/bg/meta.json')));
const DURATION = +arg('duration', 1069.25 + 3.0);
MP.prepare(MP.STORY, words, env, meta, DURATION);
const start = +arg('start', 0), end = Math.min(+arg('end', DURATION), DURATION);

const cache = new Map();
const order = [];
async function ensure(keys) {
  for (const k of keys) {
    if (cache.has(k)) continue;
    let f = path.join(ROOT, 'assets/bg', k + '.jpg');
    if (!fs.existsSync(f)) f = path.join(ROOT, 'assets/bg', k + '.png');
    if (!fs.existsSync(f)) { cache.set(k, null); continue; }
    cache.set(k, await loadImage(f)); order.push(k);
    while (order.length > 14) cache.delete(order.shift());
  }
}
const getImg = (k) => cache.get(k) || null;
const makeCanvas = (w, h) => createCanvas(w, h);

(async () => {
  MP.assets.heroHead = await loadImage(path.join(ROOT, 'assets/hero_head_flat.png'));
  MP.assets.heroBack = await loadImage(path.join(ROOT, 'assets/hero_back.png'));
  const W = MP.W, H = MP.H;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const OW = Math.round((W * scale) / 2) * 2, OH = Math.round((H * scale) / 2) * 2;
  const stills = arg('still', null);
  if (stills) {
    for (const ts of stills.split(',')) {
      const t = +ts; const s = MP.SHOTS[MP.shotAt(t)];
      await ensure(MP.shotImages(s));
      MP.renderFrame(ctx, t, getImg, makeCanvas);
      const o = scale !== 1 ? createCanvas(OW, OH) : canvas;
      if (scale !== 1) o.getContext('2d').drawImage(canvas, 0, 0, OW, OH);
      const f = out.replace(/\.(png|mp4)$/, '') + `_${t.toFixed(2)}.png`;
      fs.writeFileSync(f, o.toBuffer('image/png'));
      console.log('still', f);
    }
    return;
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const small = scale !== 1 ? createCanvas(OW, OH) : null;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', preset, '-crf', crf, '-pix_fmt', 'yuv420p', '-g', String(fps * 2), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(start * fps), n1 = Math.round(end * fps);
  const t0 = Date.now();
  let lastShot = -1;
  for (let n = n0; n < n1; n++) {
    const t = n / fps;
    const si = MP.shotAt(t);
    if (si !== lastShot) {
      await ensure(MP.shotImages(MP.SHOTS[si]));
      if (MP.SHOTS[si + 1]) await ensure(MP.shotImages(MP.SHOTS[si + 1]));
      lastShot = si;
    }
    MP.renderFrame(ctx, t, getImg, makeCanvas);
    let buf;
    if (small) { const sc = small.getContext('2d'); sc.drawImage(canvas, 0, 0, OW, OH); buf = sc.getImageData(0, 0, OW, OH).data; }
    else buf = ctx.getImageData(0, 0, W, H).data;
    const okw = ff.stdin.write(Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength));
    if (!okw) await new Promise((r) => ff.stdin.once('drain', r));
    if ((n - n0) % (fps * 10) === 0) {
      const el = (Date.now() - t0) / 1000, done = n - n0 + 1;
      console.log(`frame ${n} t=${t.toFixed(1)}s  ${(done / el).toFixed(1)} fps  eta ${(((n1 - n) / (done / el)) / 60).toFixed(1)} min`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('done', out, ((Date.now() - t0) / 1000).toFixed(0) + 's');
})();
