// dump SFX cues + card appearances to build/cues.json
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve(__dirname, '../src/index.html'));
  await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const d = await p.evaluate(() => ({ sfx: SFX, cards: SHOTS.flatMap(s => (s.C || []).map(c => ({ k: c.k, t: c.ta }))), cuts: SHOTS.map(s => s.t0), nf: NFRAMES }));
  fs.writeFileSync(path.resolve(__dirname, '../build/cues.json'), JSON.stringify(d));
  console.log(d.sfx.length, 'sfx', d.cards.length, 'cards', d.cuts.length, 'cuts', d.nf, 'frames');
  await b.close();
})();
