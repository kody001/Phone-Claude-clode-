// For every review time, draw the frame and test the mascot's arms/stick against his head and suit.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const times = fs.readFileSync(path.join(ROOT, 'work/review_times.txt'), 'utf8').split(',').map(Number);
const shots = JSON.parse(fs.readFileSync(path.join(ROOT, 'work/shots.json'), 'utf8'));
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.statusCode = 404; return r.end(); } r.end(fs.readFileSync(p)); }).listen(0);
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?render=1`);
  await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
  // sample each shot at several moments
  const res = await pg.evaluate(({ shots }) => {
    const out = [];
    const S = V.shots;
    S.forEach((sh, i) => {
      for (let k = 1; k <= 6; k++) {
        const t = sh.start + (sh.end - sh.start) * k / 7;
        V.mascotDebug = []; window.drawOnly(t);
        for (const d of V.mascotDebug) {
          if (!d.moved) continue;
          const segs = [[d.P, d.E], [d.E, d.W]]; if (d.stick) segs.push([d.W, d.stick]);
          let head = false, suit = 0;
          segs.forEach(([a, b2], si) => { for (let q = 0; q <= 20; q++) { const x = a[0] + (b2[0] - a[0]) * q / 20, y = a[1] + (b2[1] - a[1]) * q / 20;
            if (((x - 700) / 108) ** 2 + ((y - 262) / 138) ** 2 < 1) head = true;
            if (si < 2 && q > 2 && x > 612 && x < 786 && y > 478 && y < 645) suit++; } });
          out.total = (out.total || 0) + 1;
          if (head || suit > 4) out.push({ shot: i, phrase: sh.phrase, t: +t.toFixed(2), side: d.side, head, suit });
        }
      }
    });
    V.mascotDebug = null;
    return { out, total: out.total };
  }, { shots });
  const seen = new Set();
  console.log('posed-arm samples checked:', res.total);
  for (const r of res.out) { const key = r.shot + r.side + r.head; if (seen.has(key)) continue; seen.add(key); console.log(JSON.stringify(r)); }
  console.log('flagged', seen.size);
  await b.close(); srv.close();
})();
