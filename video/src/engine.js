// Timeline + frame renderer. Scenes are anchored to words in the voiceover.
import { W, H, C, clamp, lerp, ease, font, FONTS, handText } from './core.js';

const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9$%.']/g, '').replace(/\.+$/, '').replace(/^'+|'+$/g, '');

export class Timeline {
  constructor(words, dur) {
    this.words = words; this.dur = dur; this.nw = words.map(w => norm(w.w)); this.scenes = []; this.cursor = 0;
  }
  findIdx(phrase, from = 0, nth = 1) {
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    let found = 0;
    for (let i = from; i < this.nw.length; i++) {
      let ok = true; for (let k = 0; k < toks.length; k++) if (this.nw[i + k] !== toks[k]) { ok = false; break; }
      if (ok && ++found === nth) return i;
    }
    const msg = `phrase not found: "${phrase}" (from word ${from}: "${this.words[from]?.w}")`;
    (this.missing ||= []).push(msg); if (typeof process !== 'undefined' && process.env && process.env.STRICT) throw new Error(msg);
    return Math.min(from, this.nw.length - 1);
  }
  // add a scene starting at `phrase` (searched after the previous scene's start)
  scene(phrase, build, opts = {}) {
    const i = typeof phrase === 'number' ? phrase : this.findIdx(phrase, this.cursor);
    const start = typeof phrase === 'number' ? phrase : Math.max(0, this.words[i].s - (opts.lead ?? .08));
    const tl = this, si = typeof phrase === 'number' ? this.cursor : i;
    const ctx = {
      t: start,
      at: (p, nth = 1) => tl.words[tl.findIdx(p, si, nth)].s,
      end: (p, nth = 1) => { const toks = p.split(/\s+/).filter(Boolean).length; return tl.words[tl.findIdx(p, si, nth) + toks - 1].e; },
      words: tl.words,
    };
    const sc = { start, ...opts };
    const r = build(ctx);
    sc.els = (Array.isArray(r) ? r : r.els).filter(Boolean).sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
    if (!Array.isArray(r)) Object.assign(sc, r, { els: sc.els });
    this.scenes.push(sc); this.cursor = si + 1;
    return sc;
  }
  finalize() {
    this.scenes.sort((a, b) => a.start - b.start);
    this.scenes.forEach((s, i) => { s.end = i + 1 < this.scenes.length ? this.scenes[i + 1].start : this.dur + .6; });
    this.captions = buildCaptions(this.words);
  }
  sceneAt(t) { let lo = 0, hi = this.scenes.length - 1, r = this.scenes[0]; while (lo <= hi) { const m = (lo + hi) >> 1; if (this.scenes[m].start <= t) { r = this.scenes[m]; lo = m + 1; } else hi = m - 1; } return r; }
}

export function renderFrame(ctx, tl, t, A, opts = {}) {
  const sc = tl.sceneAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = sc.bg || '#ffffff'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  // camera: {z0,z1,x0,y0,x1,y1} over scene, or keys [[t,z,x,y]]
  const cam = sc.cam || {};
  let z = 1, cx = W / 2, cy = H / 2;
  if (cam.keys) {
    const K = cam.keys; let k0 = K[0], k1 = K[0];
    for (const k of K) { if (t >= k[0]) k0 = k; }
    k1 = K[Math.min(K.indexOf(k0) + 1, K.length - 1)];
    const p = k1 === k0 ? 1 : ease.inOut(clamp((t - k0[0]) / (k0[4] ?? Math.min(.8, k1[0] - k0[0]))));
    const nxt = k1[0] > k0[0] && t > k1[0] - (k0[4] ?? .8) ? k1 : null;
    z = k0[1]; cx = k0[2]; cy = k0[3];
    if (k1 !== k0) { const q = ease.inOut(clamp((t - (k1[0] - .7)) / .7)); z = lerp(k0[1], k1[1], q); cx = lerp(k0[2], k1[2], q); cy = lerp(k0[3], k1[3], q); }
  } else {
    const p = ease.inOut(clamp((t - sc.start) / Math.max(1, sc.end - sc.start)));
    z = lerp(cam.z0 ?? 1, cam.z1 ?? 1.045, p); cx = lerp(cam.x0 ?? W / 2, cam.x1 ?? cam.x0 ?? W / 2, p); cy = lerp(cam.y0 ?? H / 2, cam.y1 ?? cam.y0 ?? H / 2, p);
  }
  if (sc.shake) for (const st of [].concat(sc.shake)) if (t > st && t < st + .5) { const k = 1 - (t - st) / .5; ctx.translate(Math.sin(t * 70) * 10 * k, Math.cos(t * 55) * 8 * k); }
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
  for (const el of sc.els) { ctx.save(); try { el.draw(ctx, t, A); } catch (e) { if (!opts.quiet) console.error('draw error', e); } ctx.restore(); }
  ctx.restore();
  if (sc.post) sc.post(ctx, t, A);
  if (opts.captions !== false && !sc.noCaptions) drawCaptions(ctx, tl.captions, t);
}

// ---------- captions ----------
function buildCaptions(words) {
  const chunks = []; let cur = [];
  const flush = () => { if (cur.length) chunks.push(cur); cur = []; };
  words.forEach((w, i) => {
    cur.push(w);
    const nx = words[i + 1];
    const chars = cur.reduce((s, x) => s + x.w.length + 1, 0);
    const punct = /[.,?!…:;"”]$/.test(w.w) || /…$/.test(w.w);
    const gap = nx ? nx.s - w.e : 9;
    if (!nx || gap > .32 || (punct && cur.length >= 2) || cur.length >= 6 || chars > 30 || (nx && nx.p !== w.p)) flush();
  });
  flush();
  return chunks.map((c, i) => {
    const nx = chunks[i + 1];
    const end = nx && nx[0].s - c[c.length - 1].e < .7 ? nx[0].s : c[c.length - 1].e + .35;
    return { s: c[0].s - .05, e: end, words: c };
  });
}
function cleanWord(w) { return w.replace(/^["“]+|["”]+$/g, '').replace(/…$/, '').replace(/\.\.\.$/, '').replace(/,$/, ',').replace(/\.$/, '.'); }
export function drawCaptions(ctx, caps, t) {
  let lo = 0, hi = caps.length - 1, c = null;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (caps[m].e <= t) lo = m + 1; else if (caps[m].s > t) hi = m - 1; else { c = caps[m]; break; } }
  if (!c) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const size = 54; font(ctx, size, FONTS.cap, '800');
  const items = c.words.map(w => ({ w, text: cleanWord(w.w) }));
  const sp = size * .28;
  items.forEach(it => it.width = ctx.measureText(it.text).width);
  const total = items.reduce((s, it) => s + it.width, 0) + sp * (items.length - 1);
  let x = W / 2 - total / 2; const y = 1006;
  const pop = ease.back(clamp((t - c.s) / .18));
  ctx.translate(W / 2, y); ctx.scale(.9 + .1 * pop, .9 + .1 * pop); ctx.translate(-W / 2, -y);
  ctx.fillStyle = 'rgba(255,255,255,.93)'; ctx.shadowColor = 'rgba(0,0,0,.18)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
  ctx.beginPath(); ctx.roundRect(x - 26, y - size * .78, total + 52, size * 1.5, 22); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  for (const it of items) {
    const active = t >= it.w.s - .03 && t < Math.max(it.w.e, it.w.s + .12);
    if (active) { ctx.fillStyle = '#ffd92e'; ctx.beginPath(); ctx.roundRect(x - 8, y - size * .58, it.width + 16, size * 1.12, 10); ctx.fill(); }
    ctx.fillStyle = it.w.emph ? C.red : '#141414';
    ctx.fillText(it.text, x, y + 3);
    x += it.width + sp;
  }
  ctx.restore();
}
