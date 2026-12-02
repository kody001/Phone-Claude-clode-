// Render one frame per shot (70% through it) at reduced size and tile them into review sheets.
const { chromium } = require('playwright');
const { serve } = require('./serve');
const path = require('path'), fs = require('fs');
(async () => {
  const out = process.argv[2]; const from = +(process.argv[3] || 0), to = +(process.argv[4] || 9999), frac = +(process.argv[5] || 0.7);
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(path.resolve(__dirname, '../engine'), 8768);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto('http://127.0.0.1:8768/index.html');
  await page.waitForFunction(() => window.READY === true);
  const shots = await page.evaluate(() => Scene.shots.map(s => [s.start, s.end, String(s.anchor)]));
  const tiles = [];
  for (let i = from; i < Math.min(to, shots.length); i++) {
    const [a, b, name] = shots[i]; const t = a + (b - a) * frac;
    const url = await page.evaluate(({ t, i, name }) => { window.render(t); const c = document.getElementById('c'); const s = document.createElement('canvas'); s.width = 640; s.height = 360; const x = s.getContext('2d'); x.drawImage(c, 0, 0, 640, 360); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 0, 640, 24); x.fillStyle = '#fff'; x.font = '16px sans-serif'; x.fillText(`#${i} ${t.toFixed(1)}s ${name}`.slice(0, 70), 6, 17); return s.toDataURL('image/jpeg', 0.85); }, { t, i, name });
    tiles.push(url);
  }
  // compose sheets of 12 (3 cols x 4 rows)
  for (let k = 0; k < tiles.length; k += 12) {
    const sheet = await page.evaluate(async (urls) => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1440; const x = c.getContext('2d'); x.fillStyle = '#555'; x.fillRect(0, 0, 1920, 1440);
      for (let i = 0; i < urls.length; i++) { const im = new Image(); im.src = urls[i]; await im.decode(); x.drawImage(im, (i % 3) * 640, Math.floor(i / 3) * 360); x.strokeStyle = '#000'; x.strokeRect((i % 3) * 640, Math.floor(i / 3) * 360, 640, 360); }
      return c.toDataURL('image/jpeg', 0.82); }, tiles.slice(k, k + 12));
    fs.writeFileSync(`${out}/sheet_${String(from + k).padStart(3, '0')}.jpg`, Buffer.from(sheet.split(',')[1], 'base64'));
  }
  console.log('shots', shots.length, 'tiles', tiles.length);
  await browser.close(); srv.close();
})();
