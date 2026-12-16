// core.js — math, easing, noise, color, canvas helpers, painterly primitives, post FX.
'use strict';
const W = 1920, H = 1080, FPS = 60, TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const seg = (p, a, b) => clamp((p - a) / (b - a)); // progress of p within [a,b]
const E = {
  lin: t => t,
  in: t => t * t, out: t => 1 - (1 - t) * (1 - t),
  inOut: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  in3: t => t * t * t, out3: t => 1 - Math.pow(1 - t, 3),
  inOut3: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out5: t => 1 - Math.pow(1 - t, 5), in5: t => Math.pow(t, 5),
  sine: t => -(Math.cos(PI * t) - 1) / 2,
  expo: t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (TAU / 3)) + 1),
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};
const ease = (name, t) => (E[name] || E.inOut)(clamp(t));

// deterministic RNG
function rng(seed) {
  let a = (seed | 0) ^ 0x9e3779b9;
  const f = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (lo, hi) => lo + (hi - lo) * f();
  f.i = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.g = () => (f() + f() + f() + f() - 2) / 2; // approx gaussian -1..1
  return f;
}
function hash1(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash1(i + seed * 57.3), hash1(i + 1 + seed * 57.3), u) * 2 - 1; }
function fbm1(x, seed = 0, oct = 3) { let v = 0, a = 0.5, fr = 1; for (let o = 0; o < oct; o++) { v += a * noise1(x * fr, seed + o * 13); a *= 0.5; fr *= 2; } return v; }

// colors
const _cc = new Map();
function rgb(c) { if (_cc.has(c)) return _cc.get(c); let h = c.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; _cc.set(c, v); return v; }
const hx = v => '#' + v.map(x => Math.round(clamp(x, 0, 255)).toString(16).padStart(2, '0')).join('');
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return hx([lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)]); }
function rgba(c, a) { const v = rgb(c); return `rgba(${v[0]},${v[1]},${v[2]},${a})`; }
const dk = (c, k) => mix(c, '#000000', k), lt = (c, k) => mix(c, '#ffffff', k);

// canvas
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const CACHE = new Map();
function cached(key, w, h, fn) {
  let c = CACHE.get(key);
  if (!c) { c = mkCanvas(w, h); const x = c.getContext('2d'); fn(x, w, h); CACHE.set(key, c); }
  return c;
}
function cacheTrim(keep) { if (CACHE.size > keep) { const ks = [...CACHE.keys()]; for (let i = 0; i < ks.length - keep; i++) CACHE.delete(ks[i]); } }

// ---------- path helpers ----------
function poly(x, pts, close = true) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); if (close) x.closePath(); }
// Catmull-Rom smooth path through points
function smooth(x, pts, close = true, tension = 0.5, begin = true) {
  const n = pts.length; if (n < 2) return; if (begin) x.beginPath();
  const P = i => (close ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  x.moveTo(pts[0][0], pts[0][1]);
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), k = tension / 3;
    x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
  }
  if (close) x.closePath();
}
// outline a thick polyline with per-point widths -> closed smooth path (limbs, tapered strokes)
function capsulePts(pts, widths) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = widths[i] / 2; L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  // round caps
  const capA = [], capB = [];
  { const p = pts[0], q = pts[1]; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]); const w = widths[0] / 2; for (let k = 3; k >= 1; k--) { const a = ang + PI / 2 + (k / 4) * PI; capA.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]); } }
  { const p = pts[n - 1], q = pts[n - 2]; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]); const w = widths[n - 1] / 2; for (let k = 3; k >= 1; k--) { const a = ang + PI / 2 + (k / 4) * PI; capB.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]); } }
  return [...L, ...capB, ...R.reverse(), ...capA];
}
function capsule(x, pts, widths) { smooth(x, capsulePts(pts, widths), true, 0.35); }
function ink(x, fill, lw, col = '#141216') { if (fill) { x.fillStyle = fill; x.fill(); } if (lw > 0) { x.lineWidth = lw; x.strokeStyle = col; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); } }
function circle(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, Math.max(0.01, r), 0, TAU); }
function ell(x, cx, cy, rx, ry, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.max(0.01, Math.abs(rx)), Math.max(0.01, Math.abs(ry)), rot, 0, TAU); }
function rrect(x, X, Y, w, h, r) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function line(x, x1, y1, x2, y2, lw, col) { x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.lineWidth = lw; x.strokeStyle = col; x.lineCap = 'round'; x.stroke(); }
// irregular blob
function blob(x, cx, cy, rx, ry, seed, jag = 0.25, n = 10) { const R = rng(seed); const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = 1 + (R() - 0.5) * 2 * jag; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } smooth(x, pts, true, 0.5); }
function vgrad(x, y0, y1, stops) { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function lgrad(x, x0, y0, x1, y1, stops) { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rgrad(x, cx, cy, r0, r1, stops) { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

// ---------- painterly texturing ----------
// scatter soft brush dabs inside current clip to fake hand-painted texture
function brushTexture(x, X, Y, w, h, seed, opt = {}) {
  const R = rng(seed), n = opt.n || Math.floor((w * h) / 900), cols = opt.cols || ['#ffffff', '#000000'], a = opt.a || 0.05, sz = opt.size || 18;
  x.save();
  for (let i = 0; i < n; i++) {
    const px = X + R() * w, py = Y + R() * h, s = sz * (0.4 + R()), rot = (opt.rot != null ? opt.rot : R() * PI) + (R() - 0.5) * 0.4;
    x.globalAlpha = a * (0.3 + R() * 0.7); x.fillStyle = cols[Math.floor(R() * cols.length)];
    x.beginPath(); x.ellipse(px, py, s, s * (opt.flat || 0.35), rot, 0, TAU); x.fill();
  }
  x.restore();
}
// directional streaks (wood grain, grass, concrete trowel marks)
function streaks(x, X, Y, w, h, seed, opt = {}) {
  const R = rng(seed), n = opt.n || 200; x.save(); x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = X + R() * w, py = Y + R() * h, l = (opt.len || 60) * (0.4 + R()), ang = (opt.ang || 0) + (R() - 0.5) * (opt.jit || 0.1);
    x.globalAlpha = (opt.a || 0.08) * (0.3 + R()); x.strokeStyle = opt.cols ? opt.cols[Math.floor(R() * opt.cols.length)] : '#000'; x.lineWidth = (opt.lw || 2) * (0.5 + R());
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); x.stroke();
  }
  x.restore();
}
// speckle (dust, concrete pores)
function speckle(x, X, Y, w, h, seed, n, col, a, size = 2) { const R = rng(seed); x.save(); x.fillStyle = col; for (let i = 0; i < n; i++) { x.globalAlpha = a * R(); const s = size * (0.3 + R()); x.fillRect(X + R() * w, Y + R() * h, s, s); } x.restore(); }

// ---------- text ----------
const FONTS = { hand: 'PatrickHand', script: 'Caveat', bold: 'Oswald', news: 'OldStandard', newsB: 'OldStandardB', mono: 'ShareTechMono' };
function txt(x, s, X, Y, o = {}) {
  x.save(); x.font = `${o.weight || ''} ${o.size || 40}px ${o.font || FONTS.hand}`.trim(); x.textAlign = o.align || 'center'; x.textBaseline = o.base || 'middle';
  if (o.ls) x.letterSpacing = o.ls + 'px';
  if (o.stroke) { x.lineWidth = o.stroke; x.strokeStyle = o.strokeCol || '#000'; x.lineJoin = 'round'; x.strokeText(s, X, Y); }
  x.fillStyle = o.col || '#fff'; if (o.alpha != null) x.globalAlpha *= o.alpha; x.fillText(s, X, Y); x.restore();
}

// ---------- post-processing ----------
const POST = { grain: [], vign: null, leak: null };
function postInit() {
  for (let k = 0; k < 6; k++) {
    const c = mkCanvas(384, 384), x = c.getContext('2d'), id = x.createImageData(384, 384), R = rng(1000 + k);
    for (let i = 0; i < id.data.length; i += 4) { const v = R() < 0.5 ? 0 : 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = Math.floor(R() * R() * 60); }
    x.putImageData(id, 0, 0); POST.grain.push(c);
  }
  POST.vign = cached('vign', W, H, (x) => { x.fillStyle = rgrad(x, W / 2, H / 2, H * 0.35, W * 0.62, [[0, 'rgba(0,0,0,0)'], [0.7, 'rgba(10,5,20,0.18)'], [1, 'rgba(10,5,20,0.62)']]); x.fillRect(0, 0, W, H); });
}
// grade: {tint:'#hex', tintA, warm/cool leak, vignette, grain, bright, contrast, bloomSpots}
function post(x, frame, g = {}) {
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  if (g.lift) { x.globalCompositeOperation = 'screen'; x.fillStyle = rgba(g.liftCol || '#2a2140', g.lift); x.fillRect(0, 0, W, H); }
  if (g.tint) { x.globalCompositeOperation = g.tintMode || 'soft-light'; x.globalAlpha = g.tintA != null ? g.tintA : 0.35; x.fillStyle = g.tint; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  if (g.leak !== 0) { // warm light leak from a corner (reference look)
    x.globalCompositeOperation = 'screen'; const lx = g.leakX != null ? g.leakX : W * 0.15, ly = g.leakY != null ? g.leakY : -H * 0.1;
    x.fillStyle = rgrad(x, lx, ly, 0, W * 0.75, [[0, rgba(g.leakCol || '#ffb070', (g.leak || 0.16))], [1, 'rgba(0,0,0,0)']]); x.fillRect(0, 0, W, H);
  }
  x.globalCompositeOperation = 'source-over';
  if (g.vignette !== 0) { x.globalAlpha = g.vignette != null ? g.vignette : 1; x.drawImage(POST.vign, 0, 0); x.globalAlpha = 1; }
  if (g.flash) { x.globalCompositeOperation = 'lighter'; x.fillStyle = rgba(g.flashCol || '#ffffff', g.flash); x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  if (g.fade) { x.fillStyle = rgba(g.fadeCol || '#000000', g.fade); x.fillRect(0, 0, W, H); }
  // film grain, refreshed at 24fps like the reference
  const gi = Math.floor(frame / 2.5);
  const tile = POST.grain[gi % POST.grain.length];
  x.globalCompositeOperation = 'overlay'; x.globalAlpha = g.grain != null ? g.grain : 0.55;
  const R = rng(gi * 7 + 3), ox = -Math.floor(R() * 384), oy = -Math.floor(R() * 384);
  x.fillStyle = x.createPattern(tile, 'repeat'); x.translate(ox, oy); x.fillRect(0, 0, W + 384, H + 384);
  x.restore();
}
