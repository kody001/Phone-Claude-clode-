// Check every stick figure in every shot: arms/sticks must not cross their own head.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.statusCode = 404; return r.end(); } r.end(fs.readFileSync(p)); }).listen(0);
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?render=1`);
  await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
  const res = await pg.evaluate(() => {
    const out = []; let total = 0;
    V.shots.forEach((sh, i) => {
      for (let k = 1; k <= 8; k++) {
        const t = sh.start + (sh.end - sh.start) * k / 9;
        V.stickDebug = []; window.drawOnly(t);
        for (const d of V.stickDebug) {
          total++;
          const segs = [[d.S, d.E, 0.25], [d.E, d.H, 0]]; if (d.stick) segs.push([d.H, d.stick, 0]);
          let hit = false;
          for (const [a, c, skip] of segs) for (let q = 0; q <= 24; q++) {
            const f = q / 24; if (f < skip) continue;
            const x = a[0] + (c[0] - a[0]) * f, y = a[1] + (c[1] - a[1]) * f;
            if (Math.hypot(x - d.head[0], y - d.head[1]) < d.r * 0.92) hit = true;
          }
          if (hit) out.push({ shot: i, phrase: sh.phrase, t: +t.toFixed(2), name: d.name });
        }
      }
    });
    V.stickDebug = null;
    return { out, total };
  });
  console.log('stick arm samples checked:', res.total);
  const seen = new Set();
  for (const r of res.out) { const k = r.shot + '|' + r.name; if (seen.has(k)) continue; seen.add(k); console.log(JSON.stringify(r)); }
  console.log('flagged', seen.size);
  await b.close(); srv.close();
})();
