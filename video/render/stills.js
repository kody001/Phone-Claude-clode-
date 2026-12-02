// Render still frames at given times: node stills.js out_dir t1 t2 ...
const { chromium } = require('playwright');
const { serve } = require('./serve');
const path = require('path');
(async () => {
  const [out, ...times] = process.argv.slice(2);
  const srv = await serve(path.resolve(__dirname, '../engine'), 8765);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') console.log('PAGE', m.type(), m.text()); });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('http://127.0.0.1:8765/index.html');
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  require('fs').mkdirSync(out, { recursive: true });
  for (const t of times) {
    await page.evaluate(t => window.render(t), parseFloat(t));
    await page.locator('#c').screenshot({ path: `${out}/t_${String(t).padStart(6, '0')}.png` });
  }
  await browser.close(); srv.close();
})();
