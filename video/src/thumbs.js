// YouTube thumbnails (1920x1080): white background, big black serif headline, hand-drawn chart/props,
// the Elon mascot as the channel character and imperfect stick extras.
import { W, H, rng, loadImage } from './core.js';
import { loadMascot, drawMascot } from './mascot.js';
import { drawStick } from './stick.js';
import * as D from './draw.js';
import * as P from './props.js';
import { CAST } from './kit.js';
import { SP } from './engine.js';

const { COL, INK, FONT } = D;
const SERIF = '"Liberation Serif", "Times New Roman", serif';
const HEAD = ['YOU’RE LAST', 'IN LINE'];

export async function initThumbs(base = './') {
  await Promise.all(['Patrick Hand', 'Caveat Brush', 'Kalam', 'Gochi Hand', 'Inter'].map(f => document.fonts.load(`40px "${f}"`)));
  await document.fonts.load(`bold 100px "Liberation Serif"`);
  await loadMascot(base + 'assets/mascot/', loadImage);
}

// headline: black bold serif, top-left, fitted to maxW
function headline(ctx, { x = 64, y = 60, maxW = 1060, lines = HEAD, gap = 1.0, color = INK } = {}) {
  ctx.save(); ctx.font = `bold 100px ${SERIF}`;
  const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
  const size = Math.floor(100 * maxW / widest);
  ctx.font = `bold ${size}px ${SERIF}`; ctx.fillStyle = color; ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * gap));
  ctx.restore();
  return size;
}
const serif = (ctx, str, x, y, size, color = INK, align = 'center') => {
  ctx.save(); ctx.font = `bold ${size}px ${SERIF}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); ctx.restore();
};
const stick = (ctx, who, x, y, s, arms, expr, extra = {}) => {
  const a = typeof arms === 'string' ? SP[arms] : arms;
  drawStick(ctx, CAST[who], { x, y, s, t: 0.8, armL: a[0], armR: a[1], expr, still: true, ...extra });
};
const elon = (ctx, o) => drawMascot(ctx, { t: 0.4, still: true, blink: false, ...o });

// jagged "stock" line from a to b following shape f(u) (0..1 -> 0..1 of the vertical move)
function stockLine(a, b, f, { seed = 'stk', jag = 10, step = 7 } = {}) {
  const r = rng(seed), n = Math.max(2, Math.round(Math.abs(b[0] - a[0]) / step)), pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, edge = Math.min(u, 1 - u) * 8;
    pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * f(u) + (r() - 0.5) * jag * 2 * Math.min(1, edge)]);
  }
  return pts;
}
const strokeRaw = (ctx, pts, w, color) => {
  ctx.save(); ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore();
};

// money bag with eyes, stubby arms and legs (walking)
function bagGuy(ctx, x, y, s = 1, { seed = 'bg', look = 1, label = '$', color = '#7a9a6a' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  D.line(ctx, [[-22, 50], [-38, 120], [-62, 122]], { w: 7, seed: seed + 'l1' });
  D.line(ctx, [[22, 50], [44, 118], [70, 116]], { w: 7, seed: seed + 'l2' });
  P.moneyBag(ctx, 0, 0, 1.25, { seed, label, color });
  D.line(ctx, [[-70, 10], [-96, 46], [-80, 70]], { w: 7, seed: seed + 'a1' });
  D.line(ctx, [[70, 10], [100, 40], [92, 68]], { w: 7, seed: seed + 'a2' });
  for (const ex of [-20, 22]) { D.ellipse(ctx, ex, -20, 14, 18, { fill: '#fff', w: 4, seed: seed + 'e' + ex }); D.circle(ctx, ex + look * 5, -18, 6, { fill: INK, w: 0, stroke: false, seed: seed + 'p' + ex }); }
  ctx.restore();
}

// price tag pointing left, with a hole and a string
function priceTag(ctx, x, y, { w = 520, h = 220, rot = 0, fill = '#fff', str = '$83', color = INK, size = 150, seed = 'tag' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const L = -w / 2;
  D.line(ctx, [[L + 52, 0], [L - 10, -70], [L - 70, -150]], { w: 5, seed: seed + 's' });
  const poly = [[L, 0], [L + 80, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [L + 80, h / 2]];
  ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); poly.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); ctx.fill(); ctx.restore();
  D.shape(ctx, poly, { fill: null, w: 7, seed });
  D.circle(ctx, L + 52, 0, 16, { fill: '#fff', w: 5, seed: seed + 'h' });
  serif(ctx, str, 40, 8, size, color);
  ctx.restore();
}

const THUMBS = [
  // 1: the crash chart
  (ctx) => {
    headline(ctx, { maxW: 1000 });
    for (const gy of [560, 740, 920]) D.line(ctx, [[640, gy], [1890, gy]], { w: 3, color: '#e4e4e4', seed: 'g' + gy, amp: 0.4 });
    const peak = [1440, 470], end = [1846, 850];
    const up = stockLine([640, 990], peak, u => Math.pow(u, 2.3), { seed: 'up', jag: 9 });
    const down = stockLine(peak, end, u => 1 - Math.pow(1 - u, 1.4) + Math.sin(u * 18) * 0.035, { seed: 'dn', jag: 13 });
    ctx.save(); ctx.fillStyle = 'rgba(255,120,130,0.28)'; ctx.fillRect(peak[0], peak[1], 1890 - peak[0], end[1] + 36 - peak[1]); ctx.restore();
    D.line(ctx, [[peak[0], peak[1]], [1890, peak[1]]], { w: 3, color: '#777', seed: 'dash', dash: [10, 8], amp: 0 });
    strokeRaw(ctx, up, 7, '#9a9a9a');
    strokeRaw(ctx, down, 9, '#ff1a1a');
    D.circle(ctx, end[0], end[1], 15, { fill: '#ff1a1a', w: 0, stroke: false, seed: 'dot' });
    serif(ctx, '−20%', 1870, 548, 118, COL.red, 'right');
    serif(ctx, 'INSIDERS', 900, 745, 78, '#8a8a8a');
    serif(ctx, 'YOU', 1760, 990, 112, COL.red);
    bagGuy(ctx, 1290, 925, 0.95, { seed: 'bag1', look: 1 });
    elon(ctx, { x: 330, y: 1150, s: 1.0, expr: 'surprised', arms: { l: 'hip', r: 'point' } });
  },
  // 2: the queue to the IPO door
  (ctx) => {
    headline(ctx, { maxW: 980 });
    P.door(ctx, 1790, 1010, 1.35, { label: 'IPO', seed: 'td' });
    stick(ctx, 'fat', 1585, 1010, 1.2, 'hold', 'smug', { look: 1, hold: { r: (c, hx, hy) => P.moneyBag(c, hx + 10, hy - 10, 0.8, { seed: 'qb' }) } });
    stick(ctx, 'banker', 1410, 1010, 1.15, 'rest', 'smug', { look: 1 });
    stick(ctx, 'fund1', 1245, 1010, 1.12, 'hips', 'happy', { look: 1 });
    stick(ctx, 'exec', 1080, 1010, 1.15, 'rest', 'smug', { look: 1 });
    stick(ctx, 'fund3', 920, 1010, 1.1, 'rest', 'happy', { look: 1 });
    for (let i = 0; i < 3; i++) D.circle(ctx, 720 + i * 46, 930, 9, { fill: INK, w: 0, stroke: false, seed: 'd' + i });
    stick(ctx, 'you', 570, 1010, 0.95, 'phoneR', 'sad', { look: 1, hold: { r: (c, hx, hy) => P.phone(c, hx, hy - 30, 0.45, { price: '$111', label: 'BUY' }) } });
    serif(ctx, 'YOU', 570, 560, 96, COL.red);
    D.arrow(ctx, 570, 610, 570, 650, { w: 8, head: 26, color: COL.red, bend: 0 });
    elon(ctx, { x: 210, y: 1150, s: 0.92, expr: 'laugh', arms: { l: 'hip', r: 'point' } });
  },
  // 3: $83 for them, $111 for you
  (ctx) => {
    headline(ctx, { maxW: 1000 });
    priceTag(ctx, 1560, 430, { w: 560, h: 230, rot: 0.07, fill: '#ffc9c9', str: '$111', color: COL.red, size: 160, seed: 'tg2' });
    serif(ctx, 'YOU PAY', 1600, 600, 64, COL.red);
    priceTag(ctx, 470, 760, { w: 470, h: 210, rot: -0.06, fill: '#d3f9d8', str: '$83', color: COL.dgreen, size: 150, seed: 'tg1' });
    serif(ctx, 'THEY PAY', 470, 905, 64, COL.dgreen);
    stick(ctx, 'fat', 160, 1060, 0.95, 'hips', 'smug', { look: 1 });
    stick(ctx, 'you', 1770, 1060, 0.9, 'facepalm', 'sad', { look: -1 });
    elon(ctx, { x: 1060, y: 1150, s: 1.02, expr: 'surprised', arms: { l: 'point', r: 'pointUp' } });
  },
];

export function drawThumb(ctx, i) {
  ctx.save(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  THUMBS[i](ctx);
  ctx.restore();
}
export const count = THUMBS.length;
