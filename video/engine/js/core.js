// Core helpers: math, easing, seeded randomness, asset loading and hand-drawn drawing primitives.
'use strict';
const W = 1920, H = 1080, FPS = 60;
const INK = '#141414';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = {
  linear: t => t,
  inOut: t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  elastic: t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
};
const prog = (t, t0, dur) => clamp((t - t0) / Math.max(dur, 1e-6));

// deterministic pseudo random
function hash(n) { n = (n << 13) ^ n; return 1.0 - ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 1073741824.0; }
function rnd(seed) { return (hash(Math.floor(seed * 9973) + 17) + 1) / 2; }
function strSeed(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h % 100000); }
function noise1(x, seed = 0) { const i = Math.floor(x), f = x - i; const a = hash(i + seed * 131), b = hash(i + 1 + seed * 131); const u = f * f * (3 - 2 * f); return a + (b - a) * u; }

// ---------- assets
const IMG = {};
function loadImage(key, src) {
  return new Promise((res) => { const im = new Image(); im.onload = () => { IMG[key] = im; res(im); }; im.onerror = () => { console.warn('missing image', src); res(null); }; im.src = src; });
}

// ---------- hand-drawn paths
// Jitter a polyline's points with smooth, seeded noise so lines look drawn by hand (but stay still between frames).
function wob(points, amp = 2.2, seed = 1) {
  return points.map((p, i) => [p[0] + (rnd(seed + i * 1.37) - 0.5) * amp * 2, p[1] + (rnd(seed + i * 2.71 + 50) - 0.5) * amp * 2]);
}
function pathPoly(ctx, pts, close = false) {
  ctx.beginPath();
  if (pts.length < 3) { ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); if (close) ctx.closePath(); return; }
  // smooth with quadratic midpoints
  const P = close ? [...pts, pts[0], pts[1]] : pts;
  ctx.moveTo(close ? (P[0][0] + P[1][0]) / 2 : P[0][0], close ? (P[0][1] + P[1][1]) / 2 : P[0][1]);
  for (let i = 1; i < P.length - 1; i++) {
    const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2;
    ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my);
  }
  if (!close) ctx.lineTo(...P[P.length - 1]);
  else ctx.closePath();
}
// Subdivide a polyline so wobble applies along long edges.
function subdiv(pts, step = 40, close = false) {
  const out = []; const P = close ? [...pts, pts[0]] : pts;
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = [P[i], P[i + 1]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(d / step));
    for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]);
  }
  if (!close) out.push(P[P.length - 1]);
  return out;
}
function stroke(ctx, w = 5, col = INK) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
function fill(ctx, col) { ctx.fillStyle = col; ctx.fill(); }

// shape helpers (all hand-drawn: filled + outlined)
function hPoly(ctx, pts, { fillc = null, line = 5, col = INK, seed = 1, amp = 1.6, close = true, step = 45 } = {}) {
  const P = wob(subdiv(pts, step, close), amp, seed);
  if (close) { ctx.beginPath(); ctx.moveTo(...P[0]); for (const p of P.slice(1)) ctx.lineTo(...p); ctx.closePath(); }
  else pathPoly(ctx, P, false);
  if (fillc) fill(ctx, fillc);
  if (line) stroke(ctx, line, col);
}
function hRect(ctx, x, y, w, h, o = {}) { hPoly(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
function hRound(ctx, x, y, w, h, r, o = {}) {
  const pts = []; const seg = 5;
  const corners = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  for (const [cx, cy, a0] of corners) for (let k = 0; k <= seg; k++) { const a = (a0 + 90 * k / seg) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  hPoly(ctx, pts, { step: 30, ...o });
}
function hEllipse(ctx, cx, cy, rx, ry, { fillc = null, line = 5, col = INK, seed = 1, amp = 1.4, n = 28 } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  const P = wob(pts, amp, seed);
  pathPoly(ctx, P, true);
  if (fillc) fill(ctx, fillc);
  if (line) stroke(ctx, line, col);
}
function hLine(ctx, pts, { line = 5, col = INK, seed = 3, amp = 1.2 } = {}) {
  const P = wob(subdiv(pts, 30), amp, seed); pathPoly(ctx, P, false); stroke(ctx, line, col);
}
// hand-drawn arrow from a to b with slight curve
function hArrow(ctx, a, b, { line = 7, col = '#d62828', seed = 5, bend = 0.15, head = 26 } = {}) {
  const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1]]); }
  pathPoly(ctx, wob(pts, 1.2, seed), false); stroke(ctx, line, col);
  const ang = Math.atan2(b[1] - pts[14][1], b[0] - pts[14][0]);
  ctx.beginPath(); ctx.moveTo(b[0] - head * Math.cos(ang - 0.45), b[1] - head * Math.sin(ang - 0.45)); ctx.lineTo(b[0], b[1]);
  ctx.lineTo(b[0] - head * Math.cos(ang + 0.45), b[1] - head * Math.sin(ang + 0.45)); stroke(ctx, line, col);
}
// partially drawn arrow (p = 0..1)
function hArrowP(ctx, a, b, p, o = {}) { if (p <= 0) return; const e = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]; hArrow(ctx, a, e, { ...o, head: p > 0.85 ? (o.head || 26) : 0 }); }

// hand-drawn circle annotation (red loop), p = draw progress
function hLoop(ctx, cx, cy, rx, ry, p = 1, { line = 6, col = '#d62828', seed = 9 } = {}) {
  const n = 40, pts = [];
  for (let i = 0; i <= n * 1.12 * p; i++) { const a = -2.2 + i / n * Math.PI * 2; const k = 1 + 0.05 * Math.sin(i * 0.7 + seed); pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]); }
  if (pts.length < 2) return; pathPoly(ctx, wob(pts, 1.5, seed), false); stroke(ctx, line, col);
}

// ---------- text
const FONT_HAND = '"Patrick Hand", "Gochi Hand", sans-serif';
const FONT_MARK = '"Gochi Hand", "Patrick Hand", sans-serif';
const FONT_CAP = '"Nunito", sans-serif';
function hText(ctx, str, x, y, { size = 64, col = INK, font = FONT_HAND, align = 'center', base = 'middle', rot = 0, outline = 0, ocol = '#fff', weight = '' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base;
  const lines = String(str).split('\n');
  lines.forEach((ln, i) => {
    const yy = (i - (lines.length - 1) / 2) * size * 1.08;
    if (outline) { ctx.lineWidth = outline; ctx.strokeStyle = ocol; ctx.lineJoin = 'round'; ctx.strokeText(ln, 0, yy); }
    ctx.fillStyle = col; ctx.fillText(ln, 0, yy);
  });
  ctx.restore();
}
// typewriter / write-on progress for text
function hTextP(ctx, str, x, y, p, o = {}) { const n = Math.ceil(str.length * clamp(p)); hText(ctx, str.slice(0, n), x, y, o); }
