// find frames where text on a left-facing character/prop would have been mirrored (before the textU fix)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [tA = 0, tB = 1e9, step = 0.25] = process.argv.slice(2).map(Number);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html'));
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const hits = await p.evaluate(([tA, tB, step]) => {
    const out = [];
    for (let t = tA; t < Math.min(tB, DUR); t += step) { window.__mirText = 0; renderFrame(Math.round(t * 60)); if (window.__mirText) out.push(+t.toFixed(2)); }
    return out;
  }, [tA, tB, step]);
  const segs = [...new Set(hits.map(t => Math.floor(t * 60 / 2000)))];
  console.log(JSON.stringify({ n: hits.length, segs, first: hits.slice(0, 40) }));
  await b.close();
})();
