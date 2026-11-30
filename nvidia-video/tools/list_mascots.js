const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.statusCode = 404; return r.end(); } r.end(fs.readFileSync(p)); }).listen(0);
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?render=1`);
  await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
  const rows = await pg.evaluate(() => V.shots.map((sh, i) => {
    const m = sh.els.find(e => e._states && e.draw && e.draw.toString().includes('drawMascot'));
    const kinds = sh.els.filter(e => e !== m).map(e => e.draw.toString().includes('doc_') ? 'DOC' : e.draw.toString().includes('drawStick') ? 'K' : 'p').join('');
    return [i, (sh.end - sh.start).toFixed(1), sh.phrase, m ? [m.x, m.y, m.s, m.rot || 0, m.pose, m.e, m.tx !== undefined ? 'tx' + m.tx + ',' + m.ty : '', (m.acts || []).length] : null, kinds.includes('DOC') ? 'DOC' : '', (kinds.match(/K/g) || []).length + 'K'];
  }));
  fs.writeFileSync(path.join(ROOT, 'work/mascot_list.json'), JSON.stringify(rows));
  for (const r of rows) console.log(JSON.stringify(r));
  await b.close(); srv.close();
})();
