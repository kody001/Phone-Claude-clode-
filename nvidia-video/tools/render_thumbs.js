// Render the three thumbnail canvases in thumbs.html to PNG files in out/.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader('Content-Type', MIME[path.extname(p)] || 'application/octet-stream'); r.end(fs.readFileSync(p)); }).listen(0);
  const b = await chromium.launch(); const pg = await b.newPage();
  pg.on('pageerror', e => console.log('[pageerror]', e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/thumbs.html`);
  await pg.waitForFunction('window.READY === true', null, { timeout: 60000 });
  fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  for (const [id, name] of [['t1', 'thumbnail_1_seen_this_before'], ['t2', 'thumbnail_2_became_the_bank'], ['t3', 'thumbnail_3_somebody_has_to_pay']]) {
    const url = await pg.evaluate(id => document.getElementById(id).toDataURL('image/png'), id);
    const f = path.join(ROOT, 'out', name + '.png');
    fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    console.log(f, fs.statSync(f).size);
  }
  await b.close(); srv.close();
})();
