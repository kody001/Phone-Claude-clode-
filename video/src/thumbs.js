// YouTube thumbnails (1920x1080) in the reference style: white page, big black serif headline (title case
// with a full stop), grey price line that turns into a red crash inside a pink zone with a dashed top,
// serif labels, a green US-map character with eyes and legs, a money-bag character, and the Elon mascot
// standing in for the peeking stickman.
import { W, H, rng, loadImage } from './core.js';
import { loadMascot, drawMascot } from './mascot.js';
import * as D from './draw.js';

const { INK } = D;
const SERIF = '"Liberation Serif", "Times New Roman", serif';
const RED = '#ff1c1c', LABEL_RED = '#d42020', GREY = '#8c8c8c', MAPG = '#4e9a4c', MAPLINE = '#14351a';
let US = null;   // [mainland, alaska, ...islands] in Albers-USA px (975x610)

export async function initThumbs(base = './') {
  await document.fonts.load(`bold 100px "Liberation Serif"`);
  await document.fonts.load(`40px "Caveat Brush"`);
  await loadMascot(base + 'assets/mascot/', loadImage);
  US = await (await fetch(base + 'assets/us_map.json')).json();
}

// ---------- type ----------
function headline(ctx, lines = ['You’re Last', 'In Line.'], { x = 84, y = 64, size = 168, gap = 1.0 } = {}) {
  ctx.save(); ctx.font = `bold ${size}px ${SERIF}`; ctx.fillStyle = INK; ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * gap)); ctx.restore();
}
function serif(ctx, str, x, y, size, color = INK, align = 'center') {
  ctx.save(); ctx.font = `bold ${size}px ${SERIF}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y); ctx.restore();
}

// ---------- chart ----------
// jagged stock line from a to b; f(u) maps progress 0..1 to the share of the vertical move
function stock(a, b, f, { seed = 'stk', jag = 9, step = 4, walk = 1 } = {}) {
  const r = rng(seed), n = Math.max(2, Math.round(Math.abs(b[0] - a[0]) / step)), pts = [];
  const wk = [0]; for (let i = 1; i <= n; i++) wk.push(wk[i - 1] + (r() - 0.5) * jag * walk);
  for (let i = 0; i <= n; i++) {
    const u = i / n, k = Math.min(1, Math.min(u, 1 - u) * 12);
    const bridge = wk[i] - u * wk[n];
    pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * f(u) + (bridge + (r() - 0.5) * jag * 0.9) * k]);
  }
  return pts;
}
function poly(ctx, pts, w, color) {
  ctx.save(); ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
}
function grid(ctx, x1, x2, ys) {
  ctx.save(); ctx.strokeStyle = '#e2e2e2'; ctx.lineWidth = 3;
  for (const y of ys) { ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke(); }
  ctx.restore();
}
// red crash with the pink zone and dashed top line
function crash(ctx, peak, end, { right = 1850, seed = 'dn', pad = 40 } = {}) {
  const pts = stock(peak, end, u => 1 - Math.pow(1 - u, 2.1), { seed, jag: 24, step: 4, walk: 1.8 });
  ctx.save(); ctx.fillStyle = 'rgba(255,90,100,0.22)'; ctx.fillRect(peak[0], peak[1], right - peak[0], end[1] + pad - peak[1]); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#6d6d6d'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
  ctx.beginPath(); ctx.moveTo(peak[0], peak[1]); ctx.lineTo(right, peak[1]); ctx.stroke(); ctx.restore();
  poly(ctx, pts, 10, RED);
  ctx.save(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(end[0], end[1], 16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// ---------- characters ----------
const MB = () => { const m = US[0]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of m) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
// green US map with eyes, arms and legs. (x, y) = top-left of the mainland, w = mainland width.
function mapGuy(ctx, x, y, w, { look = [0.4, -0.5], brows = 'worried', legs = true, arms = true, alaska = true } = {}) {
  const b = MB(), k = w / b.w;
  const P = (u, v) => [x + u * w, y + v * b.h * k];
  const tx = ([px, py]) => [x + (px - b.x0) * k, y + (py - b.y0) * k];
  const h = b.h * k;
  if (legs) {   // legs behind the map
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const [lx, ly] = P(0.39, 0.86), [rx, ry] = P(0.55, 0.9), gl = y + h * 1.32;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - w * 0.02, gl); ctx.lineTo(lx - w * 0.075, gl); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + w * 0.02, gl); ctx.lineTo(rx + w * 0.075, gl); ctx.stroke();
    ctx.restore();
  }
  const rings = US.filter((_, i) => alaska || i === 0);
  ctx.save(); ctx.fillStyle = MAPG; ctx.strokeStyle = MAPLINE; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  for (const r of rings) { ctx.beginPath(); r.forEach((p, i) => { const [px, py] = tx(p); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
  const er = w * 0.042;   // eyes
  for (const [u, v] of [[0.41, 0.4], [0.5, 0.4]]) {
    const [ex, ey] = P(u, v);
    ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(ex, ey, er, er * 1.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex + look[0] * er * 0.45, ey + look[1] * er * 0.62, er * 0.42, er * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (brows) {
      const s = u < 0.45 ? 1 : -1, tilt = brows === 'worried' ? -0.35 : brows === 'angry' ? 0.35 : 0;
      ctx.save(); ctx.translate(ex, ey - er * 1.75); ctx.rotate(tilt * s); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-er * 0.8, 0); ctx.lineTo(er * 0.8, 0); ctx.stroke(); ctx.restore();
    }
  }
  if (arms) {   // arms hanging in front, like the reference
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const L = [P(0.33, 0.48), P(0.3, 0.66), P(0.33, 0.78)], R = [P(0.58, 0.48), P(0.62, 0.66), P(0.6, 0.78)];
    for (const [a, m, e] of [L, R]) { ctx.beginPath(); ctx.moveTo(...a); ctx.quadraticCurveTo(...m, ...e); ctx.stroke(); }
    ctx.restore();
  }
  return { P, h, w };
}

// money-bag character: green sack, gold $, little arms hugging it, stick legs; optional face / top hat
function bagGuy(ctx, x, y, s = 1, { hat = false, face = false, look = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-28, 70); ctx.lineTo(-34, 150); ctx.lineTo(-64, 152); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(28, 70); ctx.lineTo(34, 150); ctx.lineTo(64, 152); ctx.stroke();
  const sack = new Path2D('M -30 -70 C -40 -60 -36 -50 -22 -44 C -70 -30 -96 10 -92 46 C -88 84 -50 100 0 100 C 50 100 88 84 92 46 C 96 10 70 -30 22 -44 C 36 -50 40 -60 30 -70 C 18 -80 8 -64 0 -74 C -8 -64 -18 -80 -30 -70 Z');
  ctx.fillStyle = '#5f855a'; ctx.fill(sack); ctx.lineWidth = 6; ctx.strokeStyle = '#17301a'; ctx.stroke(sack);
  ctx.fillStyle = '#3c5a39'; ctx.beginPath(); ctx.ellipse(0, -46, 26, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = `bold 92px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 9; ctx.strokeStyle = '#2b2b10'; ctx.strokeText('$', 0, 34); ctx.fillStyle = '#f2c230'; ctx.fillText('$', 0, 34);
  ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-82, 0); ctx.quadraticCurveTo(-118, 34, -84, 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(82, 0); ctx.quadraticCurveTo(118, 34, 84, 62); ctx.stroke();
  if (face) {
    for (const ex of [-22, 22]) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(ex, -14, 11, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + look * 4, -11, 5.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 16, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  if (hat) {
    ctx.fillStyle = '#151515'; ctx.fillRect(-34, -150, 68, 78); ctx.fillRect(-52, -78, 104, 12);
    ctx.fillStyle = '#c92a2a'; ctx.fillRect(-34, -96, 68, 14);
  }
  ctx.restore();
}
const elon = (ctx, o) => drawMascot(ctx, { t: 0.4, still: true, blink: false, ...o });

// ---------- the three thumbnails ----------
const THUMBS = [
  // 1. Closest to the reference: the map watches the private line climb, then the public crash.
  (ctx) => {
    headline(ctx);
    grid(ctx, 860, 1850, [330, 520, 715]);
    const m = mapGuy(ctx, 400, 600, 640, { look: [0.7, -0.6], brows: 'worried' });
    const start = m.P(0.985, 0.33), peak = [1410, 238], end = [1820, 610];
    poly(ctx, stock(start, peak, u => Math.pow(u, 1.9), { seed: 'g1', jag: 14 }), 8, '#9a9a9a');
    crash(ctx, peak, end, { seed: 'r1' });
    serif(ctx, 'Private', 1120, 420, 100, GREY);
    serif(ctx, '−20%', 1700, 300, 108, LABEL_RED);
    serif(ctx, 'Public', 1735, 800, 100, LABEL_RED);
    bagGuy(ctx, 1520, 870, 1.15);
    elon(ctx, { x: 180, y: 1062, s: 0.8, expr: 'surprised', arms: { l: 'hip', r: 'stick' }, stick: 'r', stickLen: 150 });
  },
  // 2. Roles swapped: the insider money bag sits at the start of the climb, the map (you) ends at the bottom.
  (ctx) => {
    headline(ctx);
    grid(ctx, 700, 1850, [330, 520, 715]);
    bagGuy(ctx, 620, 790, 1.35, { hat: true, face: true, look: 1 });
    const peak = [1330, 238], end = [1700, 560];
    poly(ctx, stock([770, 860], peak, u => Math.pow(u, 1.7), { seed: 'g2', jag: 14 }), 8, '#9a9a9a');
    crash(ctx, peak, end, { seed: 'r2', pad: 30 });
    serif(ctx, 'Insiders', 1000, 470, 92, GREY);
    serif(ctx, '−20%', 1700, 305, 108, LABEL_RED);
    mapGuy(ctx, 1390, 660, 440, { look: [-0.2, -0.7], brows: 'worried', alaska: false });
    serif(ctx, 'You', 1250, 990, 104, LABEL_RED);
    elon(ctx, { x: 190, y: 1062, s: 0.8, expr: 'smug', arms: { l: 'hip', r: 'point' } });
  },
  // 3. The line: money bags march up to the IPO peak first, the map waits last at the bottom.
  (ctx) => {
    headline(ctx);
    grid(ctx, 700, 1850, [330, 520, 715]);
    const peak = [1440, 250], end = [1820, 590], a = [520, 900];
    const line = stock(a, peak, u => Math.pow(u, 1.5), { seed: 'g3', jag: 10 });
    poly(ctx, line, 8, '#9a9a9a');
    crash(ctx, peak, end, { seed: 'r3' });
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(peak[0], peak[1]); ctx.lineTo(peak[0], peak[1] - 120); ctx.stroke();
    ctx.fillStyle = LABEL_RED; ctx.beginPath(); ctx.moveTo(peak[0], peak[1] - 120); ctx.lineTo(peak[0] + 110, peak[1] - 95); ctx.lineTo(peak[0], peak[1] - 70); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    serif(ctx, 'IPO', peak[0] + 58, peak[1] - 160, 64, INK);
    const at = (u) => line[Math.round(u * (line.length - 1))];
    [[0.86, true], [0.7, false], [0.54, true]].forEach(([u, hat]) => { const [bx, by] = at(u); bagGuy(ctx, bx, by - 128 * 0.72, 0.72, { hat, face: true, look: 1 }); });
    serif(ctx, '−20%', 1705, 320, 104, LABEL_RED);
    mapGuy(ctx, 420, 770, 360, { look: [0.8, -0.5], brows: 'worried', alaska: false });
    serif(ctx, 'You', 600, 690, 96, LABEL_RED);
    elon(ctx, { x: 170, y: 1062, s: 0.72, expr: 'laugh', arms: { l: 'hip', r: 'pointDown' } });
  },
];

export function drawThumb(ctx, i) {
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  THUMBS[i](ctx);
  ctx.restore();
}
export const count = THUMBS.length;
