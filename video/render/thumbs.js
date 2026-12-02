// Render the three thumbnails at 1920x1080 (PNG); make_thumbs then downsizes to YouTube's 1280x720.
const { chromium } = require('playwright');
const { serve } = require('./serve');
const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const srv = await serve(path.resolve(__dirname, '../engine'), 8795);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('http://127.0.0.1:8795/' + (process.argv[3] || 'thumbs.html'));
  await page.waitForFunction(() => window.READY === true);
  for (const n of ['A', 'B', 'C']) {
    const url = await page.evaluate(n => { window.draw(n); return document.getElementById('c').toDataURL('image/png'); }, n);
    fs.writeFileSync(`${out}/thumb_${n}_1080.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await browser.close(); srv.close();
})();
