// Renders every set/camera to PNG stills with Playwright + three.js (headless Chromium).
// usage: node env/render_sets.js [set[:variant] ...] [--w 2304 --h 1296]
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'bg');
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
let W = 2304, H = 1296;
const list = [];
for (let i = 0; i < args.length; i++) { if (args[i] === '--w') W = +args[++i]; else if (args[i] === '--h') H = +args[++i]; else list.push(args[i]); }
const ALL = ['hall', 'class', 'cafe', 'lab', 'library', 'lot', 'pizza', 'pizza:night', 'road', 'carint', 'gate', 'mansion', 'mansion:open', 'mansion:party', 'foyer', 'dining', 'office', 'ballroom', 'bedroom', 'bedroom:day', 'jaden', 'porch', 'pext'];
const todo = list.length ? list : ALL;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage();
  p.on('console', (m) => { if (m.type() === 'error') console.log('PAGE', m.text()); });
  p.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await p.goto(`http://localhost:${port}/env/index.html`);
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const metaFile = path.join(OUT, 'meta.json');
  const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
  for (const item of todo) {
    const [set, variant] = item.split(':');
    const t0 = Date.now();
    const cams = await p.evaluate(([s, v]) => window.build(s, v), [set, variant || '']);
    for (const cam of cams) {
      const key = `${set}${variant ? '_' + variant : ''}_${cam}`;
      const r = await p.evaluate(([c, w, h]) => window.shot(c, w, h), [cam, W, H]);
      fs.writeFileSync(path.join(OUT, key + '.png'), Buffer.from(r.bg.split(',')[1], 'base64'));
      if (r.fg) fs.writeFileSync(path.join(OUT, key + '_fg.png'), Buffer.from(r.fg.split(',')[1], 'base64'));
      meta[key] = { vp: r.vp, w: W, h: H, fg: !!r.fg, fov: r.fov, pos: r.pos, look: r.look };
      console.log('rendered', key, ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
    fs.writeFileSync(metaFile, JSON.stringify(meta));
  }
  await b.close(); srv.close();
});
