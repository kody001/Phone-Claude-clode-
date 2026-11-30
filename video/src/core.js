// Core drawing + animation helpers shared by the browser preview and the Node renderer.
export const W = 1920, H = 1080, FPS = 60;

export const C = {
  ink: '#161616', paper: '#ffffff', red: '#d8262c', green: '#2e9b3a', dgreen: '#1f7a2c',
  yellow: '#ffe14d', orange: '#ffb03b', blue: '#2f6fd1', grey: '#8a8f98', lgrey: '#d9dce1',
  skin: '#f6c8a2', brown: '#7a4a26', board: '#2f7d3b', boardFrame: '#6b3f22', money: '#5fb85a',
  purple: '#6b4bd8', navy: '#22314f', oracle: '#c74634', gold: '#f2b632',
};

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invlerp = (a, b, v) => clamp((v - a) / (b - a));
export const ease = {
  lin: t => t,
  inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI) / 3) + 1,
};
// progress 0..1 of an animation starting at t0 lasting d seconds
export const prog = (t, t0, d, e = ease.out) => e(clamp((t - t0) / d));

export function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function noise(seed, x) { // smooth 1D value noise in [-1,1]
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return (lerp(hash(seed * 13.7 + i), hash(seed * 13.7 + i + 1), u)) * 2 - 1;
}
export function strSeed(s) { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; }

// ---------- hand-drawn strokes ----------
// Jitter a polyline perpendicular to its direction, then draw it smoothly.
export function jitterPts(pts, seed = 1, amp = 1.6, step = 36) {
  const out = [];
  for (let k = 0; k < pts.length - 1; k++) {
    const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(len / step));
    const nx = -(y2 - y1) / (len || 1), ny = (x2 - x1) / (len || 1);
    for (let i = 0; i < n; i++) {
      const t = i / n, j = noise(seed + k * 7, (out.length) * 0.9) * amp;
      out.push([x1 + (x2 - x1) * t + nx * j, y1 + (y2 - y1) * t + ny * j]);
    }
  }
  const last = pts[pts.length - 1];
  out.push([last[0] + noise(seed, 99) * amp * .5, last[1] + noise(seed, 77) * amp * .5]);
  return out;
}
export function smoothPath(ctx, p, closed = false) {
  if (p.length < 2) return;
  ctx.moveTo(p[0][0], p[0][1]);
  if (p.length === 2) { ctx.lineTo(p[1][0], p[1][1]); return; }
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
    ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my);
  }
  const l = p[p.length - 1]; ctx.lineTo(l[0], l[1]);
  if (closed) ctx.closePath();
}
export function stroke(ctx, pts, { w = 5, color = C.ink, seed = 1, amp = 1.4, cap = 'round', progress = 1, closed = false } = {}) {
  let p = jitterPts(closed ? [...pts, pts[0]] : pts, seed, amp);
  if (progress < 1) p = cutPath(p, progress);
  if (p.length < 2) return;
  ctx.save(); ctx.beginPath(); smoothPath(ctx, p, false);
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
export function cutPath(p, f) { // keep first fraction f of polyline by length
  let total = 0; const seg = [];
  for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(d); total += d; }
  let want = total * clamp(f), out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    if (want >= seg[i - 1]) { out.push(p[i]); want -= seg[i - 1]; }
    else { const t = want / (seg[i - 1] || 1); out.push([lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t)]); break; }
  }
  return out;
}
export function blob(ctx, pts, { fill = null, line = C.ink, w = 5, seed = 1, amp = 1.3 } = {}) {
  const p = jitterPts([...pts, pts[0]], seed, amp, 30);
  ctx.save(); ctx.beginPath(); smoothPath(ctx, p, true);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line && w > 0) { ctx.lineWidth = w; ctx.strokeStyle = line; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}
export function rectPts(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
export function wrect(ctx, x, y, w, h, o = {}) { blob(ctx, rectPts(x, y, w, h), o); }
export function circlePts(cx, cy, rx, ry = rx, n = 28, seed = 3, irr = 0.025) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, k = 1 + noise(seed, i * .7) * irr;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return pts;
}
export function wcircle(ctx, cx, cy, r, o = {}) { blob(ctx, circlePts(cx, cy, r, o.ry || r, 30, o.seed || 3, o.irr ?? .025), { ...o, amp: o.amp ?? .6 }); }

// ---------- text ----------
export const FONTS = {
  hand: '"Patrick Hand"', marker: '"Permanent Marker"', chalk: '"Gochi Hand"', cap: '"Baloo 2"',
  serif: '"Merriweather"', sans: '"Inter"', kalam: '"Kalam"',
};
export function font(ctx, size, fam = FONTS.hand, weight = '') { ctx.font = `${weight} ${Math.round(size)}px ${fam}`.trim(); }
// write-on text: reveals left->right (handwriting feel)
export function handText(ctx, str, x, y, { size = 60, fam = FONTS.hand, color = C.ink, align = 'center', reveal = 1, rot = 0, outline = 0, outlineColor = '#fff', baseline = 'middle', weight = '' } = {}) {
  if (reveal <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); font(ctx, size, fam, weight);
  ctx.textAlign = align; ctx.textBaseline = baseline;
  const w = ctx.measureText(str).width;
  if (reveal < 1) {
    const x0 = align === 'center' ? -w / 2 : align === 'right' ? -w : 0;
    ctx.beginPath(); ctx.rect(x0 - 10, -size * 1.2, (w + 20) * reveal, size * 2.4); ctx.clip();
  }
  if (outline) { ctx.lineWidth = outline; ctx.strokeStyle = outlineColor; ctx.lineJoin = 'round'; ctx.strokeText(str, 0, 0); }
  ctx.fillStyle = color; ctx.fillText(str, 0, 0);
  ctx.restore();
  return w;
}
export function wrapLines(ctx, text, maxW) {
  const words = text.split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

// pop-in transform helper: scale with overshoot around (x,y)
export function popScale(t, t0, d = .35) { return t < t0 ? 0 : ease.back(clamp((t - t0) / d)); }
export function withPop(ctx, t, t0, x, y, fn, { d = .35, rot = 0, from = 'pop', out = null } = {}) {
  if (t < t0) return;
  let s = 1, a = 1, dx = 0, dy = 0;
  const p = clamp((t - t0) / d);
  if (from === 'pop') s = ease.back(p);
  else if (from === 'fade') a = p;
  else if (from === 'drop') { dy = -(1 - ease.back(p)) * 500; }
  else if (from === 'left') dx = -(1 - ease.out(p)) * 1400;
  else if (from === 'right') dx = (1 - ease.out(p)) * 1400;
  else if (from === 'up') dy = (1 - ease.out(p)) * 900;
  else if (from === 'none') s = 1;
  if (out != null && t > out) { const q = clamp((t - out) / .25); s *= 1 - ease.in(q); if (q >= 1) return; }
  if (s <= 0.001) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x + dx, y + dy); ctx.rotate(rot); ctx.scale(s, s); fn(); ctx.restore();
}
