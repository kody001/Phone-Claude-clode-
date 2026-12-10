// usage: node tools/render.js <startFrame> <endFrame(excl)> <out.mp4> [crf]
// renders frames with headless Chromium and pipes JPEGs into ffmpeg (H.264, 60 fps)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [a, b, out, crf = '17'] = process.argv.slice(2); const f0 = +a, f1 = +b;
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html'));
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  if (process.env.NOGRAIN) await p.evaluate('window.NOGRAIN = true');
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', crf, '-pix_fmt', 'yuv420p', '-threads', '2', '-r', '60', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  // warm up (shot state such as caches) a few frames before the segment start
  await p.evaluate(([s]) => { for (let k = Math.max(0, s - 3); k < s; k++) renderFrame(k); }, [f0]);
  const t0 = Date.now(); const B = 8;
  for (let f = f0; f < f1; f += B) {
    const list = await p.evaluate(([s, e]) => { const o = []; for (let k = s; k < e; k++) { renderFrame(k); o.push(document.getElementById('c').toDataURL('image/jpeg', 0.94).slice(23)); } return o; }, [f, Math.min(f + B, f1)]);
    for (const d of list) { const buf = Buffer.from(d, 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    if ((f - f0) % 600 < B) process.stdout.write(`[${out}] ${f - f0}/${f1 - f0} ${((Date.now() - t0) / Math.max(1, f - f0)).toFixed(1)} ms/f\n`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  if (errs.length) console.log('ERRORS', errs.slice(0, 5).join('\n'));
  console.log(`[${out}] done ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  await br.close();
})();
