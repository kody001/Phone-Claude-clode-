// node tools/bake.js env variant W H [views,comma] [outdir]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [env, variant, W = 2880, H = 1620, views, outdir = path.join(__dirname, '../build/bg')] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
  p.on('pageerror', (e) => console.log('pageerror:', e.message));
  await p.goto('file://' + path.resolve(__dirname, '../src/env/bake.html'));
  await p.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const t0 = Date.now();
  const res = await p.evaluate(([e, v, w, h, vs]) => window.bake(e, v, w, h, vs), [env, variant, +W, +H, views ? views.split(',') : null]);
  fs.mkdirSync(outdir, { recursive: true });
  const camFile = path.join(outdir, 'cameras.json');
  const cams = fs.existsSync(camFile) ? JSON.parse(fs.readFileSync(camFile)) : {};
  for (const [id, r] of Object.entries(res)) {
    const key = `${env}.${variant}.${id}`;
    fs.writeFileSync(path.join(outdir, key + '.png'), Buffer.from(r.main.split(',')[1], 'base64'));
    if (r.fg) fs.writeFileSync(path.join(outdir, key + '.fg.png'), Buffer.from(r.fg.split(',')[1], 'base64'));
    cams[key] = { vp: r.vp, W: r.W, H: r.H, fg: !!r.fg, pos: r.pos };
    console.log('baked', key);
  }
  fs.writeFileSync(camFile, JSON.stringify(cams));
  console.log('time', ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await b.close();
})();
