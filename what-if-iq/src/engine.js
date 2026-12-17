// Core engine shared by the browser preview (index.html) and the Node renderer (render.mjs).
// Canvas 2D only. Units: pixels at 1920x1080.

export const W = 1920, H = 1080, FPS = 60;

// ---------- canvas factory (injected by host) ----------
let _make = null;
export function setCanvasFactory(fn) { _make = fn; }
export function makeCanvas(w, h) { return _make(w, h); }

// ---------- math ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const smooth = t => t * t * (3 - 2 * t);
export const ease = {
  lin: t => t,
  inQ: t => t * t,
  outQ: t => 1 - (1 - t) * (1 - t),
  io: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  ioC: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outC: t => 1 - Math.pow(1 - t, 3),
  inC: t => t * t * t,
  outBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outElastic: t => (t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1),
  outBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};
// keyframe tween: k = [[t, v], [t, v], ...] ; v number or array
export function kf(k, t, e = ease.io) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const [t0, v0] = k[i - 1], [t1, v1, ee] = k[i];
      const u = (ee || e)((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], u)) : lerp(v0, v1, u);
    }
  }
  return k[k.length - 1][1];
}
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise1(x) { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), smooth(f)) * 2 - 1; }
export const wob = (t, speed = 1, seed = 0) => noise1(t * speed + seed * 17.3);

// ---------- colors ----------
export function hex(c) { if (Array.isArray(c)) return c; if (c.startsWith('rgb')) return c.slice(c.indexOf('(') + 1, c.indexOf(')')).split(',').slice(0, 3).map(Number); c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function rgb(a, al = 1) { return al >= 1 ? `rgb(${a[0] | 0},${a[1] | 0},${a[2] | 0})` : `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`; }
export function mix(c1, c2, t) { const a = typeof c1 === 'string' ? hex(c1) : c1, b = typeof c2 === 'string' ? hex(c2) : c2; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
export function shade(c, k) { const a = typeof c === 'string' ? hex(c) : c; return k >= 0 ? mix(a, [255, 248, 236], k) : mix(a, [28, 14, 48], -k); }
export const C = {
  ink: '#2a1b63', ink2: '#3a2a80', inkSoft: 'rgba(42,27,99,0.55)', white: '#fbfaff', skinShade: '#e3def3',
  lilac: '#b9a1ec', lilacShade: '#9a80d8', lilacDeep: '#8468c6', lilacLight: '#d4c4f7',
  jeans: '#2c3a78', jeansShade: '#202b5e', sole: '#d9d6e8',
  badge: '#232052', badgeText: '#ffffff',
};

// ---------- drawing helpers ----------
export function rr(ctx, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
export function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2); }
export function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); }
export function fillStroke(ctx, fill, stroke = C.ink, lw = 4) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } }
export function poly(ctx, pts) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); }
export function line(ctx, x1, y1, x2, y2, col, lw) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(); }
// outlined thick stroke along a path (limbs): draw ink wide then colour narrower
export function limb(ctx, pts, width, color, ow, ink = C.ink) {
  const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(); ctx.strokeStyle = ink; ctx.lineWidth = width + ow * 2; ctx.stroke();
  path(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
export function text(ctx, s, x, y, { size = 48, font = 'Fredoka', weight = '700', color = '#fff', align = 'center', base = 'middle', stroke = null, sw = 0, maxW = 0, alpha = 1, ls = 0 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base;
  if (maxW) { const m = ctx.measureText(s).width; if (m > maxW) { ctx.font = `${weight} ${size * maxW / m}px ${font}`; } }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = sw; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}
export function wrapText(ctx, s, maxW, size, font = 'Fredoka', weight = '600') {
  ctx.font = `${weight} ${size}px ${font}`; const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}

// ---------- 3D projection ----------
export class Cam {
  constructor({ x = 0, y = 1.4, z = -5, yaw = 0, pitch = 0, fov = 50, roll = 0 } = {}) { Object.assign(this, { x, y, z, yaw, pitch, fov, roll }); this.update(); }
  set(o) { Object.assign(this, o); this.update(); return this; }
  update() {
    this.f = (W / 2) / Math.tan((this.fov * Math.PI / 180) / 2);
    const y = this.yaw * Math.PI / 180, p = this.pitch * Math.PI / 180;
    this.cy = Math.cos(y); this.sy = Math.sin(y); this.cp = Math.cos(p); this.sp = Math.sin(p);
  }
  // world -> camera space
  toCam(px, py, pz) {
    const dx = px - this.x, dy = py - this.y, dz = pz - this.z;
    const x1 = dx * this.cy - dz * this.sy, z1 = dx * this.sy + dz * this.cy;
    const zc = -dy * this.sp + z1 * this.cp, yc = dy * this.cp + z1 * this.sp;
    return [x1, yc, zc];
  }
  proj(px, py, pz) { const [x, y, z] = this.toCam(px, py, pz); return this.projC(x, y, z); }
  projC(x, y, z) { const zz = Math.max(z, 0.001); return [W / 2 + this.f * x / zz, H / 2 - this.f * y / zz, this.f / zz, z]; }
}
const NEAR = 0.06;
function clipNear(pc) { // pc: array of camera-space points
  const out = [];
  for (let i = 0; i < pc.length; i++) {
    const a = pc[i], b = pc[(i + 1) % pc.length];
    const ain = a[2] > NEAR, bin = b[2] > NEAR;
    if (ain) out.push(a);
    if (ain !== bin) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), NEAR]); }
  }
  return out;
}
// draw a world-space polygon. style: fill colour/gradient fn, stroke
export function poly3(ctx, cam, pts, fill, { stroke = null, lw = 2, alpha = 1, comp = null } = {}) {
  const pc = clipNear(pts.map(p => cam.toCam(p[0], p[1], p[2])));
  if (pc.length < 3) return null;
  const sp = pc.map(p => cam.projC(p[0], p[1], p[2]));
  ctx.save(); if (alpha < 1) ctx.globalAlpha *= alpha; if (comp) ctx.globalCompositeOperation = comp;
  poly(ctx, sp);
  if (fill) { ctx.fillStyle = typeof fill === 'function' ? fill(sp) : fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
  return sp;
}
export function avgDepth(cam, pts) { let s = 0; for (const p of pts) s += cam.toCam(p[0], p[1], p[2])[2]; return s / pts.length; }
// screen-space linear gradient between two world points
export function grad3(ctx, cam, p0, p1, stops) {
  const a = cam.proj(...p0), b = cam.proj(...p1);
  const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
  stops.forEach(([o, c]) => g.addColorStop(o, c)); return g;
}

// ---------- post: colour grade, matching the reference's warm, soft, saturated look ----------
let _bloom = null, _bloom2 = null;
export function grade(ctx, { warmth = 1, vignette = 1, bloom = 1, lift = 1 } = {}) {
  ctx.save();
  // bloom: blurred copy screened on top (soft glow of highlights)
  if (bloom > 0) {
    if (!_bloom) { _bloom = makeCanvas(240, 135); _bloom2 = makeCanvas(480, 270); }
    const b2 = _bloom2.getContext('2d'), b = _bloom.getContext('2d');
    b2.globalCompositeOperation = 'copy'; b2.drawImage(ctx.canvas, 0, 0, 480, 270);
    b.globalCompositeOperation = 'copy'; b.drawImage(_bloom2, 0, 0, 240, 135);
    // crush darks so only highlights glow
    b.globalCompositeOperation = 'multiply'; b.fillStyle = 'rgb(150,140,130)'; b.fillRect(0, 0, 240, 135);
    ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.16 * bloom;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(_bloom, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  // warm highlights (split-tone), very light shadow lift
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = `rgba(255,180,100,${0.12 * warmth})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = `rgba(34,16,52,${0.025 * lift})`; ctx.fillRect(0, 0, W, H);
  // vignette
  ctx.globalCompositeOperation = 'multiply';
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.08);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, `rgba(${lerp(255, 170, vignette)},${lerp(255, 150, vignette)},${lerp(255, 175, vignette)},1)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rich, punchy colour like the reference: more saturation and contrast, deeper midtones
  if (!_gbuf) _gbuf = makeCanvas(W, H);
  const gb = _gbuf.getContext('2d'); gb.globalCompositeOperation = 'copy'; gb.drawImage(ctx.canvas, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'copy';
  ctx.filter = `saturate(${GRADE.sat}) contrast(${GRADE.con}) brightness(${GRADE.bri})`; ctx.drawImage(_gbuf, 0, 0); ctx.filter = 'none';
  ctx.restore();
}
let _gbuf = null;
export const GRADE = { sat: 1.35, con: 1.16, bri: 0.88 };

// soft-focus helper: render fn into a reduced canvas and draw it back blurred
const _soft = {};
export function softLayer(ctx, amount, fn) {
  const k = amount <= 0 ? 1 : Math.max(2, Math.round(amount));
  if (k === 1) { fn(ctx); return; }
  const key = 'k' + k;
  if (!_soft[key]) _soft[key] = makeCanvas(Math.ceil(W / k), Math.ceil(H / k));
  const c = _soft[key], x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
  x.setTransform(1 / k, 0, 0, 1 / k, 0, 0); fn(x); x.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, W, H); ctx.restore();
}
