// Render still frames at given times (seconds) to PNGs for checking.
import { chromium } from 'playwright';
import path from 'path';
const [,, root, outdir, ...times] = process.argv;
const b = await chromium.launch({ args: ['--disable-gpu', '--allow-file-access-from-files'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', e => console.error('pageerror', e.message));
p.on('console', m => console.log('console', m.text()));
await p.goto('file://' + path.resolve(root, 'index.html') + '?render=1');
await p.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
for (const t of times) {
  const data = await p.evaluate(t => { window.renderAt(+t); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, t);
  const fs = await import('fs');
  fs.writeFileSync(path.join(outdir, `f_${(+t).toFixed(2)}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
}
await b.close();
