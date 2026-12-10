// usage: node tools/frames.js out_prefix t1 t2 ...   (times in seconds) -> out_prefix_<t>.jpg
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [pre, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html'));
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const err = await p.evaluate('window.err'); if (err) { console.log('ERR', err); }
  let list = ts;
  if (ts[0] && ts[0].startsWith('shots:')) { const [x, y] = ts[0].slice(6).split('-').map(Number); list = await p.evaluate(([x, y]) => SHOTS.filter(s => s.t0 >= LS(x) - 0.3 && s.t0 < (y + 1 < LINES.length ? LS(y + 1) - 0.2 : 1e9)).map(s => (Math.min(s.t1, s.t0 + 3) * 0.55 + s.t0 * 0.45).toFixed(2)), [x, y]); }
  for (const t of list) {
    const d = await p.evaluate(tt => { const f = Math.round(tt * 60); for (let k = Math.max(0, f - 3); k <= f; k++) renderFrame(k); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, parseFloat(t));
    fs.writeFileSync(`${pre}_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  if (errs.length) console.log('ERRORS\n' + errs.join('\n'));
  await b.close();
})();
