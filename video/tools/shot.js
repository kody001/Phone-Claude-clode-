// usage: node tools/shot.js <page-relative-url> <out.png>
const { chromium } = require('playwright');
(async () => {
  const [url, out] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '../src/' + url));
  await p.waitForFunction('window.done === true', null, { timeout: 60000 });
  if (errs.length) console.log('ERRORS', errs.join('\n'));
  const err = await p.evaluate('window.err'); if (err) console.log('ERR', err);
  await p.screenshot({ path: out });
  await b.close();
})();
