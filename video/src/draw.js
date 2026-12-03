// Hand-drawn drawing primitives: slightly wobbly, intentionally imperfect lines and shapes,
// in the style of the reference videos (thick black outlines, flat colours, marker text).
import { rng, noise1, clamp, ease } from './core.js';

export const INK = '#151515';
export const FONT = {
  hand: '"Patrick Hand", "Comic Sans MS", sans-serif',
  marker: '"Caveat Brush", "Patrick Hand", sans-serif',
  bold: '"Kalam", "Patrick Hand", sans-serif',
  gochi: '"Gochi Hand", "Patrick Hand", sans-serif',
  sans: '"Inter", Arial, sans-serif',
};
export const COL = {
  skin: '#f6c79c', skin2: '#e7b07e', skin3: '#c98d5c', skin4: '#8d5a3b',
  red: '#d7262b', green: '#2f9e44', dgreen: '#1f6f33', blue: '#2f6fd6', lblue: '#a9d2f0',
  yellow: '#ffd43b', orange: '#f08c00', gray: '#8a8f98', lgray: '#d9dce1', paper: '#fdfaf1',
  money: '#7fc97f', moneyD: '#3d8b3d', gold: '#f2c230', brown: '#8b5a2b', navy: '#1c2f5a',
  pink: '#ff6fb5', purple: '#7b4fd6', hlYellow: 'rgba(255,230,0,0.55)', hlPink: 'rgba(255,80,200,0.42)', hlGreen: 'rgba(60,240,120,0.45)',
};

// resample a polyline and push points sideways with smooth noise
export function wobble(pts, seed, amp = 1.4, step = 14, closed = false) {
  const n = noise1(seed);
  const out = [];
  const P = closed ? [...pts, pts[0]] : pts;
  let dist = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[i + 1];
    const L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const k = Math.max(1, Math.ceil(L / step));
    const nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    for (let j = 0; j < k; j++) {
      const u = j / k, d = dist + u * L;
      const o = amp * n(d * 0.045);
      out.push([x1 + (x2 - x1) * u + nx * o, y1 + (y2 - y1) * u + ny * o]);
    }
    dist += L;
  }
  if (!closed) out.push(P[P.length - 1]);
  return out;
}

export function tracePath(ctx, pts, closed = false) {
  ctx.beginPath();
  if (pts.length < 3) { ctx.moveTo(...pts[0]); for (const p of pts.slice(1)) ctx.lineTo(...p); if (closed) ctx.closePath(); return; }
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(...pts[pts.length - 1]);
  if (closed) ctx.closePath();
}

export function line(ctx, pts, { w = 5, color = INK, seed = 'l', amp = 1.2, cap = 'round', alpha = 1, dash = null } = {}) {
  const p = amp > 0 ? wobble(pts, seed, amp) : pts;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = color;
  if (dash) ctx.setLineDash(dash);
  tracePath(ctx, p);
  ctx.stroke();
  ctx.restore();
}

// partial line (for "drawing on" animations), p in 0..1
export function linePartial(ctx, pts, p, opts = {}) {
  if (p <= 0) return;
  const segs = []; let total = 0;
  for (let i = 0; i < pts.length - 1; i++) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); segs.push(L); total += L; }
  let want = total * clamp(p), out = [pts[0]];
  for (let i = 0; i < segs.length && want > 0; i++) {
    if (want >= segs[i]) { out.push(pts[i + 1]); want -= segs[i]; }
    else { const u = want / segs[i]; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]); want = 0; }
  }
  if (out.length > 1) line(ctx, out, opts);
}

export function shape(ctx, pts, { fill = null, w = 5, color = INK, seed = 's', amp = 1.2, alpha = 1, stroke = true } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (fill) { ctx.fillStyle = fill; tracePath(ctx, pts, true); ctx.fill(); }
  if (stroke && w > 0) {
    const p = wobble(pts, seed, amp, 14, true);
    // overshoot the start a little: hand-drawn closing stroke
    p.push(p[0], p[1] || p[0]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = color;
    tracePath(ctx, p);
    ctx.stroke();
  }
  ctx.restore();
}

export function ellipsePts(cx, cy, rx, ry, seed = 'e', jitter = 0.025, n = 40) {
  const r = rng(seed); const nz = noise1(seed + 'n');
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + jitter * nz(a * 2.2) + (r() - 0.5) * 0.004;
    out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return out;
}
export function circle(ctx, cx, cy, r, opts = {}) { shape(ctx, ellipsePts(cx, cy, r, r, opts.seed || 'c' + r), { amp: 0.6, ...opts }); }
export function ellipse(ctx, cx, cy, rx, ry, opts = {}) { shape(ctx, ellipsePts(cx, cy, rx, ry, opts.seed || 'e' + rx), { amp: 0.6, ...opts }); }

export function rectPts(x, y, w, h, r = 6) {
  if (r <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const pts = [];
  const corner = (cx, cy, a0) => { for (let i = 0; i <= 4; i++) { const a = a0 + (i / 4) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  return pts;
}
export function rect(ctx, x, y, w, h, opts = {}) { shape(ctx, rectPts(x, y, w, h, opts.r ?? 8), opts); }

export function text(ctx, str, x, y, { size = 48, font = FONT.hand, color = INK, align = 'center', baseline = 'middle', weight = '', stroke = null, strokeW = 8, alpha = 1, maxW = 0, rot = 0, lineH = 1.12 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y); if (rot) ctx.rotate(rot);
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align; ctx.textBaseline = baseline;
  const lines = maxW ? wrap(ctx, String(str), maxW) : String(str).split('\n');
  const lh = size * lineH;
  const y0 = baseline === 'middle' ? -((lines.length - 1) * lh) / 2 : 0;
  lines.forEach((ln, i) => {
    if (stroke) { ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(ln, 0, y0 + i * lh); }
    ctx.fillStyle = color; ctx.fillText(ln, 0, y0 + i * lh);
  });
  ctx.restore();
}
export function wrap(ctx, str, maxW) {
  const out = [];
  for (const para of str.split('\n')) {
    let cur = '';
    for (const w of para.split(' ')) {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t;
    }
    out.push(cur);
  }
  return out;
}
export function measure(ctx, str, size, font = FONT.hand) { ctx.save(); ctx.font = `${size}px ${font}`; const w = ctx.measureText(str).width; ctx.restore(); return w; }

// highlighter marker sweep over a rectangle (p = 0..1)
export function highlight(ctx, x, y, w, h, p, color = COL.hlYellow, seed = 'hl') {
  if (p <= 0) return;
  const r = rng(seed);
  const ww = w * clamp(p);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = color;
  const j = () => (r() - 0.5) * h * 0.12;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + j());
  ctx.lineTo(x + ww + 4, y + j());
  ctx.lineTo(x + ww + 2, y + h + j());
  ctx.lineTo(x - 2, y + h + j());
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function arrow(ctx, x1, y1, x2, y2, { w = 7, color = COL.red, head = 26, seed = 'ar', bend = 0.12, p = 1 } = {}) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const pts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2]); }
  linePartial(ctx, pts, p, { w, color, seed, amp: 1 });
  if (p >= 0.98) {
    const [ax, ay] = pts[pts.length - 3];
    const a = Math.atan2(y2 - ay, x2 - ax);
    line(ctx, [[x2 - Math.cos(a - 0.5) * head, y2 - Math.sin(a - 0.5) * head], [x2, y2], [x2 - Math.cos(a + 0.5) * head, y2 - Math.sin(a + 0.5) * head]], { w, color, seed: seed + 'h', amp: 0.6 });
  }
}

// scribbled "text lines" used on papers and documents
export function scribbleLines(ctx, x, y, w, h, { rows = 4, w: lw = 3, color = INK, seed = 'sc' } = {}) {
  const r = rng(seed);
  for (let i = 0; i < rows; i++) {
    const yy = y + (i + 0.5) * (h / rows);
    const len = w * (0.55 + r() * 0.45);
    const pts = [];
    for (let k = 0; k <= 10; k++) pts.push([x + (k / 10) * len, yy + Math.sin(k * 1.9 + r() * 6) * 3]);
    line(ctx, pts, { w: lw, color, seed: seed + i, amp: 1 });
  }
}

export function bubble(ctx, x, y, w, h, tx, ty, { fill = '#fff', w: lw = 5, seed = 'bb', thought = false } = {}) {
  // rounded speech bubble with a tail pointing to (tx, ty)
  const cx = x + w / 2, cy = y + h / 2;
  const pts = ellipsePts(cx, cy, w / 2, h / 2, seed, 0.03, 48);
  // tail base: nearest perimeter direction
  const a = Math.atan2(ty - cy, tx - cx);
  const b1 = [cx + Math.cos(a - 0.22) * w / 2 * 0.92, cy + Math.sin(a - 0.22) * h / 2 * 0.92];
  const b2 = [cx + Math.cos(a + 0.22) * w / 2 * 0.92, cy + Math.sin(a + 0.22) * h / 2 * 0.92];
  ctx.save();
  if (!thought) {
    shape(ctx, [b1, [tx, ty], b2], { fill, w: lw, seed: seed + 't', amp: 0.5 });
  } else {
    for (let i = 1; i <= 2; i++) { const u = i / 3; circle(ctx, cx + (tx - cx) * (0.7 + u * 0.3), cy + (ty - cy) * (0.7 + u * 0.3), 12 - i * 3, { fill, w: lw - 1, seed: seed + i }); }
  }
  shape(ctx, pts, { fill, w: lw, seed, amp: 0.8 });
  if (!thought) { // hide the seam between tail and ellipse
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(...b1); ctx.lineTo(cx + (tx - cx) * 0.25, cy + (ty - cy) * 0.25); ctx.lineTo(...b2); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// pop-in transform: scale with overshoot around (x, y)
export function popIn(ctx, t, t0, x, y, d = 0.35) {
  const p = clamp((t - t0) / d);
  const s = p <= 0 ? 0 : ease.outBack(p);
  ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
  return p > 0;
}
export const visible = (t, t0, t1 = 1e9) => t >= t0 && t < t1;

export function shadowed(ctx, fn, { blur = 30, oy = 10, color = 'rgba(0,0,0,0.25)' } = {}) {
  ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; ctx.shadowOffsetY = oy; fn(); ctx.restore();
}
