// Load the page and report timeline errors, shot count and any page errors.
const { chromium } = require('playwright');
const { serve } = require('./serve');
const path = require('path');
(async () => {
  const srv = await serve(path.resolve(__dirname, '../engine'), 8767);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('http://127.0.0.1:8767/index.html');
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 }).catch(e => console.log('not ready'));
  const r = await page.evaluate(() => ({ errors: Scene.errors, n: Scene.shots.length, durs: Scene.shots.map(s => +(s.end - s.start).toFixed(2)), starts: Scene.shots.map(s => +s.start.toFixed(2)), anchors: Scene.shots.map(s => String(s.anchor)) }));
  console.log('shots', r.n, 'errors', r.errors.length); r.errors.forEach(e => console.log('  ', e));
  const bad = r.durs.map((d, i) => [d, r.anchors[i], r.starts[i]]).filter(x => x[0] < 0.6 || x[0] > 12);
  console.log('very short/long shots:', JSON.stringify(bad));
  // render every 0.5s to catch runtime exceptions
  const errs = await page.evaluate(() => { const out = []; for (let t = 0; t < 939; t += 0.5) { try { window.render(t); } catch (e) { out.push(t + ': ' + e.message); if (out.length > 15) break; } } return out; });
  console.log('render errors', errs.length); errs.forEach(e => console.log('  ', e));
  await browser.close(); srv.close();
})();
