const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const keys = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html')); await p.waitForFunction('window.ready === true');
  for (const k of keys) { const d = await p.evaluate(k => { ctx.setTransform(1,0,0,1,0,0); drawBg(ctx, k); return document.getElementById('c').toDataURL('image/jpeg', 0.85); }, k); fs.writeFileSync(`build/bg_${k.replace('|','-')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  if (errs.length) console.log(errs.join('\n')); await b.close();
})();
