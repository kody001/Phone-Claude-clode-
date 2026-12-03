// Capture real web pages as screenshots for the video, and record where the
// quoted sentence sits so the video can draw an animated highlighter over it.
//
//   node tools/capture_sources.mjs data/sources.json assets/shots [id ...]
//
// For every source: load the page, strip cookie banners / pop-ups / sticky bars,
// find the phrase, widen it to its whole sentence, and screenshot the article
// column from the headline down to a little below that sentence.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import fs from 'node:fs';
import path from 'node:path';

const [, , srcFile, outDir, ...only] = process.argv;
const sources = JSON.parse(fs.readFileSync(srcFile, 'utf8')).filter(s => !only.length || only.includes(s.id));
fs.mkdirSync(outDir, { recursive: true });

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const DSF = 1.5;
const browser = await chromium.launch();

async function cleanPage(page) {
  await page.evaluate(() => {
    const bad = /(cookie|consent|gdpr|onetrust|didomi|truste|cmp-|paywall|regwall|newsletter|subscribe|signup|sign-up|modal|popup|pop-up|overlay|interstitial|piano|tp-container|ad-slot|adslot|advert|sticky|banner-ad|outbrain|taboola|toast|notification-bar|app-banner)/i;
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const cs = getComputedStyle(el);
      const idc = (el.id || '') + ' ' + (typeof el.className === 'string' ? el.className : '');
      if (cs.position === 'fixed' || cs.position === 'sticky') { el.remove(); continue; }
      if (bad.test(idc) && !el.querySelector('h1') && !/article|content|story|post-body|main/i.test(idc)) {
        const r = el.getBoundingClientRect();
        if (r.height < 1400) el.remove();
      }
    }
    for (const f of document.querySelectorAll('iframe, ins, [aria-modal="true"], dialog')) f.remove();
    document.documentElement.style.overflow = 'visible';
    document.body.style.overflow = 'visible';
    document.body.style.position = 'static';
    for (const el of document.querySelectorAll('[style*="blur"]')) el.style.filter = 'none';
  });
}

async function locate(page, phrases) {
  return page.evaluate((phrases) => {
    const norm = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ');
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => {
        const p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        const cs = getComputedStyle(p);
        if (cs.display === 'none' || cs.visibility === 'hidden') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = []; let text = '';
    for (let n; (n = walker.nextNode());) { nodes.push([n, text.length]); text += norm(n.data); }
    const posToNode = (pos) => {
      let lo = 0, hi = nodes.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (nodes[mid][1] <= pos) lo = mid; else hi = mid - 1; }
      return [nodes[lo][0], pos - nodes[lo][1]];
    };
    const blockOf = (node) => {
      let el = node.parentElement;
      while (el && getComputedStyle(el).display.startsWith('inline')) el = el.parentElement;
      return el;
    };
    const found = [];
    const lower = text.toLowerCase();
    const h1 = document.querySelector('h1');
    const h1r = h1 ? h1.getBoundingClientRect() : null;
    for (const ph of phrases) {
      let idx = -1, from = 0;
      // prefer an occurrence inside a paragraph/list item (not nav, not headline)
      while (true) {
        idx = lower.indexOf(norm(ph).toLowerCase(), from);
        if (idx < 0) break;
        const [n] = posToNode(idx);
        const blk = blockOf(n);
        if (blk && blk.closest('p, li, blockquote, td') && !blk.closest('nav, header, footer, aside')) break;
        from = idx + 1;
      }
      if (idx < 0) continue;
      const [sn] = posToNode(idx);
      const blk = blockOf(sn);
      // widen to the sentence inside this block
      const btext = norm(blk.textContent);
      const bstart = text.indexOf(btext.slice(0, 40), Math.max(0, idx - btext.length - 5));
      let s = idx, e = idx + ph.length;
      if (bstart >= 0 && bstart <= idx) {
        const rel = idx - bstart;
        const before = btext.slice(0, rel);
        const m = Math.max(before.lastIndexOf('. '), before.lastIndexOf('? '), before.lastIndexOf('! '), before.lastIndexOf('." '));
        s = bstart + (m >= 0 ? m + 2 : 0);
        while (text[s] === ' ' || text[s] === '"') s++;
        const after = btext.slice(rel + ph.length);
        const mm = after.search(/[.?!]["']?(\s|$)/);
        e = idx + ph.length + (mm >= 0 ? mm + 1 : after.length);
      }
      const range = document.createRange();
      const [a, ao] = posToNode(s); const [b, bo] = posToNode(Math.min(e, text.length - 1));
      range.setStart(a, Math.min(ao, a.length)); range.setEnd(b, Math.min(bo + 1, b.length));
      const rects = Array.from(range.getClientRects()).filter(r => r.width > 2 && r.height > 4)
        .map(r => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }));
      // merge rects on the same line
      const lines = [];
      for (const r of rects.sort((p, q) => p.y - q.y || p.x - q.x)) {
        const L = lines.find(l => Math.abs(l.y - r.y) < r.h * 0.5);
        if (L) { const x2 = Math.max(L.x + L.w, r.x + r.w); L.x = Math.min(L.x, r.x); L.w = x2 - L.x; L.h = Math.max(L.h, r.h); }
        else lines.push({ ...r });
      }
      // article column: nearest ancestor that is reasonably wide
      let col = blk; while (col && col.getBoundingClientRect().width < 500) col = col.parentElement;
      const cr = (col || blk).getBoundingClientRect();
      found.push({ phrase: ph, sentence: text.slice(s, e).trim(), lines, col: { x: cr.left + scrollX, w: cr.width } });
    }
    return {
      title: document.title,
      h1: h1 ? h1.innerText.trim() : null,
      h1rect: h1r ? { x: h1r.left + scrollX, y: h1r.top + scrollY, w: h1r.width, h: h1r.height } : null,
      docH: document.documentElement.scrollHeight,
      found,
    };
  }, phrases);
}

for (const src of sources) {
  const ctx = await browser.newContext({ userAgent: UA, viewport: { width: 1280, height: 900 }, deviceScaleFactor: DSF, locale: 'en-US', javaScriptEnabled: true });
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (/doubleclick|googlesyndication|adservice|amazon-adsystem|taboola|outbrain|scorecardresearch|chartbeat|onetrust|cookielaw|didomi|quantserve|criteo|pubmatic|rubiconproject|moatads|piano\.io|tinypass/.test(u)) return r.abort();
    return r.continue();
  });
  const page = await ctx.newPage();
  const rec = { id: src.id, url: src.url, ok: false };
  try {
    const resp = await page.goto(src.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    rec.status = resp ? resp.status() : null;
    await page.waitForTimeout(3500);
    // trigger lazy content
    for (let y = 0; y < 6000; y += 800) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(600);
    await cleanPage(page);
    await page.waitForTimeout(300);
    const info = await locate(page, src.find);
    Object.assign(rec, { title: info.title, h1: info.h1, found: info.found.map(f => ({ phrase: f.phrase, sentence: f.sentence })) });
    const target = info.found[0];
    const colX = target ? Math.max(0, target.col.x - 40) : 0;
    const colW = target ? Math.min(1280 - colX, target.col.w + 80) : 1280;
    let top = info.h1rect ? Math.max(0, info.h1rect.y - 120) : 0;
    let bottom;
    if (target) {
      const ys = info.found.flatMap(f => f.lines.map(l => l.y + l.h));
      bottom = Math.max(...ys) + 420;
      const firstY = Math.min(...info.found.flatMap(f => f.lines.map(l => l.y)));
      if (bottom - top > 4200) top = Math.max(0, firstY - 900);
    } else bottom = top + 1400;
    bottom = Math.min(bottom, info.docH);
    const clip = { x: colX, y: top, width: colW, height: Math.max(600, bottom - top) };
    const file = path.join(outDir, `${src.id}.png`);
    await page.screenshot({ path: file, clip, fullPage: true });
    rec.file = `${src.id}.png`;
    rec.size = { w: Math.round(clip.width * DSF), h: Math.round(clip.height * DSF) };
    rec.headline = info.h1rect ? { x: (info.h1rect.x - clip.x) * DSF, y: (info.h1rect.y - clip.y) * DSF, w: info.h1rect.w * DSF, h: info.h1rect.h * DSF } : null;
    rec.highlights = info.found.map(f => ({
      phrase: f.phrase, sentence: f.sentence,
      lines: f.lines.map(l => ({ x: (l.x - clip.x) * DSF, y: (l.y - clip.y) * DSF, w: l.w * DSF, h: l.h * DSF })),
    }));
    rec.ok = info.found.length > 0;
  } catch (e) {
    rec.error = String(e).slice(0, 300);
  }
  fs.writeFileSync(path.join(outDir, `${src.id}.json`), JSON.stringify(rec, null, 1));
  console.log(`${rec.ok ? 'OK ' : 'XX '} ${src.id} ${rec.status || ''} ${rec.error || ''} ${(rec.found || []).map(f => '[' + f.sentence.slice(0, 90) + ']').join(' ')}`);
  await ctx.close();
}
await browser.close();
