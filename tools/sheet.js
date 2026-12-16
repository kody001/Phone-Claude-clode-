// Contact sheet of shots for review: node tools/sheet.js <out.png> [fromShot] [toShot] [pos 0..1] [cols]
// Renders each shot at `pos` of its duration, tiles them 480x270 with labels; logs page errors.
const path = require('path'), fs = require('fs');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }
(async () => {
  const [,, out, a, b, pos, cols] = process.argv;
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', m => { const t = m.text(); if (/ERR|rror/.test(t)) console.log('console:', t.slice(0, 300)); }); p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?render=1');
  await p.waitForFunction(() => window.APP && APP.ready, null, { timeout: 20000 });
  const info = await p.evaluate(() => ({ n: TL.shots.length, total: TL.total }));
  console.log('shots', info.n, 'total', info.total.toFixed(1));
  const from = +a || 0, to = Math.min(info.n, b ? +b : info.n), C = +cols || 4;
  const { url, errs } = await p.evaluate(({ from, to, pos, C }) => {
    const errs = []; const n = to - from, R = Math.ceil(n / C), tw = 480, th = 270;
    const sc = document.createElement('canvas'); sc.width = C * tw; sc.height = R * (th + 26); const sx = sc.getContext('2d');
    sx.fillStyle = '#111'; sx.fillRect(0, 0, sc.width, sc.height);
    for (let i = from; i < to; i++) {
      const s = TL.shots[i], f = Math.floor((s.start + s.dur * pos) * FPS);
      let err = null; try { renderFrame(APP.x, f); } catch (e) { err = e.message; errs.push(`#${i} line ${s.beat.id}: ${e.message} ${(e.stack || '').split('\n')[1] || ''}`); APP.x.setTransform(1, 0, 0, 1, 0, 0); APP.x.fillStyle = '#600'; APP.x.fillRect(0, 0, W, H); }
      const k = i - from, X = (k % C) * tw, Y = Math.floor(k / C) * (th + 26);
      sx.drawImage(APP.canvas, X, Y + 26, tw, th);
      sx.fillStyle = '#ddd'; sx.font = '15px sans-serif'; sx.fillText(`#${i} ${s.beat.id} @${s.start.toFixed(1)}s ${s.beat.text.slice(0, 40)}`, X + 4, Y + 18);
    }
    return { url: sc.toDataURL('image/jpeg', 0.85), errs };
  }, { from, to, pos: pos != null ? +pos : 0.6, C });
  errs.forEach(e => console.log('SHOTERR', e));
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  await br.close();
})();
