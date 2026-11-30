// Capture article screenshots + word boxes so sentences can be highlighted in the video.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'web');
const targets = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const only = process.argv[3];

(async () => {
  const browser = await chromium.launch();
  for (const t of targets) {
    if (only && t.id !== only) continue;
    const ctx = await browser.newContext({
      viewport: { width: t.width || 1280, height: 900 }, deviceScaleFactor: 2,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      locale: 'en-US',
    });
    const page = await ctx.newPage();
    const blocked = new Set();
    page.on('requestfailed', r => { try { blocked.add(new URL(r.url()).host); } catch {} });
    try {
      const resp = await page.goto(t.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(2500);
      // dismiss consent / popups, hide sticky stuff & ads
      for (const txt of ['Accept All', 'Accept all', 'Accept', 'I Accept', 'Agree', 'Got it', 'OK', 'Close', 'No thanks']) {
        const b = page.getByRole('button', { name: txt, exact: true });
        if (await b.count().catch(() => 0)) { await b.first().click({ timeout: 1500 }).catch(() => {}); }
      }
      await page.evaluate((hide) => {
        for (const sel of hide || []) document.querySelectorAll(sel).forEach(e => e.remove());
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          if ((cs.position === 'fixed' || cs.position === 'sticky') && el.tagName !== 'HTML') el.style.setProperty('position', 'static', 'important');
        }
        document.querySelectorAll('iframe, [id*="google_ads"], [class*="ad-slot"], [class*="AdWrapper"], [class*="advert"], [id*="ad-"], [class*="newsletter"], [class*="Newsletter"]').forEach(e => e.style.setProperty('display', 'none', 'important'));
        window.scrollTo(0, 0);
      }, t.hide);
      if (t.scrollTo) {
        await page.evaluate((s) => { const el = document.querySelector(s); if (el) el.scrollIntoView(); }, t.scrollTo);
      }
      await page.waitForTimeout(800);
      const clipTop = t.clipTop || 0;
      const clipH = t.clipHeight || 3200;
      const dims = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
      const h = Math.min(clipH, dims.h - clipTop);
      await page.screenshot({ path: path.join(OUT, t.id + '.png'), clip: { x: 0, y: clipTop, width: t.width || 1280, height: h }, fullPage: true });
      // word boxes in page coords (relative to clip)
      const words = await page.evaluate(([top, hh]) => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const r = document.createRange();
        while (walker.nextNode()) {
          const n = walker.currentNode; const s = n.textContent;
          if (!s.trim()) continue;
          const pe = n.parentElement; if (!pe) continue;
          const cs = getComputedStyle(pe); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
          const re = /\S+/g; let m;
          while ((m = re.exec(s))) {
            r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
            const b = r.getBoundingClientRect();
            const y = b.top + window.scrollY - top;
            if (b.width < 1 || y < 0 || y > hh) continue;
            out.push([m[0], Math.round(b.left + window.scrollX), Math.round(y), Math.round(b.width), Math.round(b.height)]);
          }
        }
        return out;
      }, [clipTop, h]);
      fs.writeFileSync(path.join(OUT, t.id + '.json'), JSON.stringify({ url: t.url, width: t.width || 1280, height: h, words }));
      console.log('OK', t.id, resp && resp.status(), 'h=' + h, 'words=' + words.length, 'blocked:', [...blocked].join(','));
    } catch (e) {
      console.log('FAIL', t.id, e.message.split('\n')[0], 'blocked:', [...blocked].join(','));
    }
    await ctx.close();
  }
  await browser.close();
})();
