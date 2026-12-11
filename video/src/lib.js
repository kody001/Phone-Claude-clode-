// Shared helpers: math, easing, colour, noise, clay/2D shading primitives.
export const W = 1920, H = 1080, FPS = 60;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const TAU = Math.PI * 2;
export const ease = {
  lin: (t) => t,
  io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  sine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
};
export function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hash(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
export function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
export const wob = (t, sp = 1, seed = 0) => noise1(t * sp + seed * 17.3);

// ---------- colour ----------
export function hex(c) { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map((x) => x + x).join(''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
export const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
export function mix(c1, c2, t) { const a = hex(c1), b = hex(c2); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join(''); }
export const shade = (c, t) => (t >= 0 ? mix(c, '#ffffff', t) : mix(c, '#000000', -t));
export function rgba(c, a) { const [r, g, b] = hex(c); return rgb(r, g, b, a); }
export function warm(c, t) { return mix(c, '#ff9a4a', t); }

export function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

// ---------- texture (painterly grain, built once) ----------
let _tex = null;
export function texture() {
  if (_tex) return _tex;
  const c = mk(512, 512), x = c.getContext('2d'), r = rng(7);
  x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const px = r() * 512, py = r() * 512, l = 6 + r() * 26, a = r() * Math.PI, v = (r() * 80 + 88) | 0;
    x.strokeStyle = rgb(v, v, v, 0.22); x.lineWidth = 1 + r() * 3.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l * 0.4); x.stroke();
  }
  const id = x.getImageData(0, 0, 512, 512), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(id, 0, 0);
  _tex = c; return c;
}
export function grain(ctx, x, y, w, h, alpha = 0.18, mode = 'overlay') {
  ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = mode;
  ctx.fillStyle = ctx.createPattern(texture(), 'repeat'); ctx.fillRect(x, y, w, h); ctx.restore();
}

// ---------- shapes ----------
export function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); }
export function poly(ctx, pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
export function smooth(ctx, pts, close = true) {
  ctx.beginPath(); const n = pts.length;
  const P = (i) => pts[close ? (i + n) % n : clamp(i, 0, n - 1)];
  ctx.moveTo(...(close ? mid(P(-1), P(0)) : P(0)));
  for (let i = 0; i < (close ? n : n - 1); i++) { const m = mid(P(i), P(i + 1)); ctx.quadraticCurveTo(P(i)[0], P(i)[1], m[0], m[1]); }
  if (!close) ctx.lineTo(...P(n - 1)); else ctx.closePath();
}
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

// Clay-look fill: soft light from upper-left, darker rim, fine grain. `path` builds the current path.
export function clay(ctx, path, base, bx, by, bw, bh, o = {}) {
  const lx = o.lx ?? -0.35, ly = o.ly ?? -0.45;
  ctx.save(); path();
  const g = ctx.createRadialGradient(bx + bw * (0.5 + lx * 0.5), by + bh * (0.5 + ly * 0.5), Math.min(bw, bh) * 0.05, bx + bw / 2, by + bh / 2, Math.max(bw, bh) * 0.75);
  g.addColorStop(0, shade(base, o.hi ?? 0.22)); g.addColorStop(0.55, base); g.addColorStop(1, shade(base, -(o.lo ?? 0.38)));
  ctx.fillStyle = g; ctx.fill();
  ctx.clip();
  ctx.lineWidth = Math.min(bw, bh) * (o.rim ?? 0.12); ctx.strokeStyle = 'rgba(30,10,20,0.22)'; ctx.stroke();
  if (o.grain !== false) grain(ctx, bx - 4, by - 4, bw + 8, bh + 8, o.grainA ?? 0.22);
  ctx.restore();
}
// tapered capsule from (x0,y0,r0) to (x1,y1,r1)
export function capsulePath(ctx, x0, y0, x1, y1, r0, r1) {
  const a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0);
  const s = clamp((r0 - r1) / Math.max(d, 1e-3), -0.99, 0.99), o = Math.acos(s);
  ctx.beginPath(); ctx.arc(x0, y0, r0, a + o, a - o + TAU, false); ctx.arc(x1, y1, r1, a - o, a + o, false); ctx.closePath();
}
// clay tube (limb/sleeve): gradient across the limb
export function clayCap(ctx, x0, y0, x1, y1, r0, r1, base, o = {}) {
  ctx.save(); capsulePath(ctx, x0, y0, x1, y1, r0, r1);
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, r = Math.max(r0, r1);
  const sgn = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;
  const g = ctx.createLinearGradient(mx + nx * r * sgn, my + ny * r * sgn, mx - nx * r * sgn, my - ny * r * sgn);
  g.addColorStop(0, shade(base, o.hi ?? 0.2)); g.addColorStop(0.45, base); g.addColorStop(1, shade(base, -(o.lo ?? 0.4)));
  ctx.fillStyle = g; ctx.fill();
  if (o.grain !== false) { ctx.clip(); grain(ctx, Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.abs(x1 - x0) + 2 * r, Math.abs(y1 - y0) + 2 * r, 0.2); }
  ctx.restore();
}
// flat 2D tube with ink outline (for the girls' drawn style)
export function inkCap(ctx, x0, y0, x1, y1, r0, r1, base, o = {}) {
  ctx.save(); capsulePath(ctx, x0, y0, x1, y1, r0, r1);
  ctx.fillStyle = base; ctx.fill();
  ctx.save(); ctx.clip();
  const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), r = Math.max(r0, r1);
  ctx.translate(nx * r * 0.55, ny * r * 0.55); capsulePath(ctx, x0, y0, x1, y1, r0, r1); ctx.fillStyle = shade(base, -0.18); ctx.fill();
  ctx.restore();
  capsulePath(ctx, x0, y0, x1, y1, r0, r1); ctx.lineWidth = o.lw ?? 5; ctx.strokeStyle = o.ink ?? '#3a1d14'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}
export function ink(ctx, path, fill, o = {}) {
  ctx.save(); path(); ctx.fillStyle = fill; ctx.fill();
  if (o.shadeFn) { ctx.save(); ctx.clip(); o.shadeFn(); ctx.restore(); }
  path(); ctx.lineWidth = o.lw ?? 5; ctx.strokeStyle = o.ink ?? '#3a1d14'; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
}
// glossy dot eye (cavemen/animal style)
export function dotEye(ctx, x, y, r, blink = 0) {
  if (blink > 0.5) { ctx.save(); ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = r * 0.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - r * 0.6, r * 1.2, 0.35 * Math.PI, 0.65 * Math.PI); ctx.stroke(); ctx.restore(); return; }
  ctx.save(); ell(ctx, x, y, r, r); const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#5a4a48'); g.addColorStop(0.5, '#1c1414'); g.addColorStop(1, '#050303');
  ctx.fillStyle = g; ctx.fill(); ell(ctx, x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.22); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.restore();
}
export function shadowBlob(ctx, x, y, rx, ry, a = 0.35) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, `rgba(20,10,30,${a})`); g.addColorStop(1, 'rgba(20,10,30,0)');
  ctx.fillStyle = g; ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, rx, 0, TAU); ctx.fill(); ctx.restore();
}
export function text(ctx, s, x, y, o = {}) {
  ctx.save(); ctx.font = `${o.weight ?? 900} ${o.size ?? 48}px ${o.font ?? 'Inter, sans-serif'}`; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = o.base ?? 'middle';
  if (o.stroke) { ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor ?? '#1b1030'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.color ?? '#fff'; ctx.fillText(s, x, y); ctx.restore();
}
