// Renders the three YouTube thumbnails (1280x720) to PNG + JPG.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/src/thumbs.html`);
  await page.waitForFunction('window.READY === true');
  const out = path.join(ROOT, 'out/thumbs'); fs.mkdirSync(out, { recursive: true });
  for (const n of (process.argv[2] ? process.argv[2].split(',').map(Number) : [1, 2, 3])) {
    const url = await page.evaluate(n => drawThumb(n), n);
    const png = path.join(out, `thumbnail_${n}.png`); fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-q:v', '2', path.join(out, `thumbnail_${n}.jpg`)]);
  }
  await browser.close(); srv.close(); console.log('ok');
})();
