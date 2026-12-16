// usage: node tools/shot.js <html relative path> <out.png> [waitms]
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const path = require('path');
(async () => {
  const [,, page_, out, wait] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(page_)); await p.waitForTimeout(+wait || 400);
  await (await p.$('canvas')).screenshot({ path: out }); await b.close();
})();
