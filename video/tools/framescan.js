// flag shots where actors exist but no visible actor's head is inside the frame
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html'));
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const out = await p.evaluate(() => SHOTS.map(s => {
    const t = (s.t0 + s.t1) / 2, c = camAt(s, t); const cx = c.x, cy = c.y, z = c.z;
    const vis = s.A.filter(ac => !ac.hide && (ac.alpha ?? 1) > 0.2);
    if (!vis.length) return null;
    const hw = 960 / z, hh = 540 / z;
    const inside = vis.filter(ac => { const [hx, hy] = headC(ac); return Math.abs(hx - cx) < hw * 0.95 && hy - cy > -hh * 0.98 && hy - cy < hh * 0.75; });
    return inside.length ? null : { i: s.idx, t: +s.t0.toFixed(2), cam: [Math.round(cx), Math.round(cy), +(+z).toFixed(2)], who: vis.map(a => a.w + '@' + a.x + ',' + a.y + ' h' + headC(a).map(Math.round)) };
  }).filter(Boolean));
  console.log(JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{'));
  await b.close();
})();
