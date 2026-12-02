// Screenshot real news pages and record where each quoted sentence sits, so the video can sweep a highlighter over it.
// usage: node capture.js specs.json outDir [onlyId]
const { chromium } = require('playwright');
const fs = require('fs');
const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3]; const only = process.argv[4];
fs.mkdirSync(out, { recursive: true });
const DSF = 2;

const pageFns = `
window.__norm = (s) => s.replace(/[\\u2018\\u2019\\u201B\\u2032]/g, "'").replace(/[\\u201C\\u201D\\u2033]/g, '"')
  .replace(/[\\u2013\\u2014]/g, '-').replace(/\\u00A0/g, ' ');
window.__findRange = (quote) => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n =>
    (n.parentElement && !['SCRIPT','STYLE','NOSCRIPT'].includes(n.parentElement.tagName) && n.parentElement.offsetParent !== null) ? 1 : 2 });
  let text = '', map = []; let lastSpace = true;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const s = __norm(n.nodeValue);
    for (let i = 0; i < s.length; i++) {
      let c = s[i]; if (/\\s/.test(c)) { if (lastSpace) continue; c = ' '; lastSpace = true; } else lastSpace = false;
      text += c; map.push([n, i]);
    }
  }
  const q = __norm(quote).replace(/\\s+/g, ' ').trim();
  let idx = text.indexOf(q);
  if (idx < 0) idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return null;
  const r = document.createRange();
  const [sn, so] = map[idx], [en, eo] = map[idx + q.length - 1];
  r.setStart(sn, so); r.setEnd(en, eo + 1);
  return r;
};
window.__cleanup = (keepTop) => {
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    if ((cs.position === 'fixed' || cs.position === 'sticky')) {
      const r = el.getBoundingClientRect();
      if (keepTop && r.top < 5 && r.height < 200) { el.style.position = 'absolute'; continue; }
      el.style.setProperty('display', 'none', 'important');
    }
  }
  const kill = 'iframe, [id*="google_ads"], [class*="advert"], [class*="ad-slot"], [class*="AdSlot"], [id*="onetrust"], [class*="cookie"], [id*="cookie"], [class*="newsletter"], [class*="paywall"], [class*="Paywall"], .ad, .ads, aside[class*="ad"], [aria-label="Advertisement"], [class*="adthrive"], [id*="taboola"], [class*="taboola"]';
  for (const el of document.querySelectorAll(kill)) el.style.setProperty('visibility', 'hidden', 'important');
  document.documentElement.style.scrollBehavior = 'auto';
};
`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: DSF, locale: 'en-US',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' });
  const results = fs.existsSync(`${out}/captures.json`) ? JSON.parse(fs.readFileSync(`${out}/captures.json`, 'utf8')) : {};
  for (const spec of specs) {
    if (only && !only.split(',').includes(spec.id)) continue;
    const page = await ctx.newPage();
    try {
    try {
      await page.goto(spec.url, { waitUntil: 'domcontentloaded', timeout: 90000 });
    } catch (e) { console.log(spec.id, 'goto error', e.message.split('\n')[0]); }
    await page.waitForTimeout(spec.wait || 6000);
    await page.evaluate(pageFns);
    // trigger lazy images
    for (let y = 0; y < 6000; y += 700) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(150); }
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200);
    for (const view of spec.views) {
      const name = `${spec.id}__${view.name}`;
      await page.evaluate(k => __cleanup(k), !!view.keepHeader);
      if (view.css) await page.evaluate(css => { const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }, view.css);
      // where to put the clip
      const info = await page.evaluate(({ view }) => {
        const quotes = view.quotes || [];
        const anchorQ = view.anchor || quotes[0];
        let anchorEl = null, aRect = null;
        if (view.selector) { anchorEl = document.querySelector(view.selector); }
        else if (anchorQ) { const r = __findRange(anchorQ); if (r) { aRect = r.getBoundingClientRect(); anchorEl = r.startContainer.parentElement; } }
        if (!anchorEl) return { error: 'anchor not found: ' + (view.selector || anchorQ) };
        // text column = nearest ancestor between 520 and 1000px wide
        let col = anchorEl; while (col && col.getBoundingClientRect().width < 520) col = col.parentElement;
        const cr = (col || anchorEl).getBoundingClientRect();
        const ar = aRect || anchorEl.getBoundingClientRect();
        const absTop = ar.top + window.scrollY;
        return { colLeft: cr.left, colWidth: Math.min(cr.width, 1000), absTop, docH: document.documentElement.scrollHeight };
      }, { view });
      if (info.error) { console.log(name, info.error); continue; }
      const above = view.above ?? 260, height = view.height ?? 760;
      const targetTop = view.top === 0 ? 0 : Math.max(0, info.absTop - above);
      await page.evaluate(y => window.scrollTo(0, y), targetTop); await page.waitForTimeout(700);
      const scrollY = await page.evaluate(() => window.scrollY);
      const pad = view.pad ?? 36;
      let clip = { x: Math.max(0, info.colLeft - pad), y: (view.top === 0 ? 0 : info.absTop - above - scrollY), width: (view.width || info.colWidth + pad * 2), height };
      if (view.top === 0) clip.y = 0;
      if (view.x !== undefined) clip.x = view.x;
      clip.width = Math.min(clip.width, 1280 - clip.x); clip.height = Math.min(clip.height, 1000 - Math.max(0, clip.y)); clip.y = Math.max(0, clip.y);
      const rects = await page.evaluate(({ quotes, clip }) => quotes.map(q => {
        const r = __findRange(q); if (!r) return { quote: q, missing: true, rects: [] };
        // merge rects per line
        const lines = [];
        for (const b of r.getClientRects()) {
          if (b.width < 2) continue;
          const L = lines.find(l => Math.abs(l.y - b.top) < b.height * 0.5);
          if (L) { L.x0 = Math.min(L.x0, b.left); L.x1 = Math.max(L.x1, b.right); L.h = Math.max(L.h, b.height); }
          else lines.push({ y: b.top, x0: b.left, x1: b.right, h: b.height });
        }
        return { quote: q, rects: lines.sort((a, b) => a.y - b.y).map(l => [l.x0 - clip.x, l.y - clip.y, l.x1 - l.x0, l.h]) };
      }), { quotes: view.quotes || [], clip });
      await page.screenshot({ path: `${out}/${name}.png`, clip });
      results[name] = { url: spec.url, source: spec.source, w: clip.width, h: clip.height, dsf: DSF, highlights: rects };
      console.log(name, JSON.stringify(clip), rects.map(r => r.missing ? 'MISSING:' + r.quote.slice(0, 40) : r.rects.length + ' lines').join(' | '));
    }
    } catch (e) { console.log(spec.id, 'FAILED', e.message.split('\n')[0]); }
    await page.close();
    fs.writeFileSync(`${out}/captures.json`, JSON.stringify(results, null, 1));
  }
  await browser.close();
})();
