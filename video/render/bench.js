const { chromium } = require('playwright');
const { serve } = require('./serve');
const path = require('path');
(async () => {
  const srv = await serve(path.resolve(__dirname, '../engine'), 8766);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('http://127.0.0.1:8766/index.html');
  await page.waitForFunction(() => window.READY === true);
  let t0 = Date.now();
  for (let i = 0; i < 60; i++) { await page.evaluate(t => window.render(t), 8 + i / 60); await page.locator('#c').screenshot({ type: 'jpeg', quality: 92 }); }
  console.log('screenshot jpeg ms/frame', (Date.now() - t0) / 60);
  t0 = Date.now(); let bytes = 0;
  for (let i = 0; i < 60; i++) { const d = await page.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, 8 + i / 60); bytes += d.length; }
  console.log('toDataURL jpeg ms/frame', (Date.now() - t0) / 60, 'avg KB', bytes / 60 / 1024 | 0);
  t0 = Date.now();
  const cdp = await page.context().newCDPSession(page);
  for (let i = 0; i < 60; i++) { await page.evaluate(t => window.render(t), 8 + i / 60); await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } }); }
  console.log('cdp jpeg ms/frame', (Date.now() - t0) / 60);
  t0 = Date.now();
  for (let i = 0; i < 60; i++) { await page.evaluate(t => window.render(t), 8 + i / 60); }
  console.log('render only ms/frame', (Date.now() - t0) / 60);
  await browser.close(); srv.close();
})();
