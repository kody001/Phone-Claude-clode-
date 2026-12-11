// YouTube thumbnails in the channel's IFNation-inspired look: huge faces, pink neon rim light and dark outlines,
// a dark blurred night set full of bokeh, glowing pink "magic" lines and bubbles, and a big rounded quote on top
// (white, one yellow word). Characters are the film's own (no redrawing). Render: node tools/thumb.mjs <name> out.jpg
import { A, P, N } from './dsl.js';
import { W, H, TAU, rgba, clamp, hash } from './lib.js';

let FONTS = null;
export function fonts() {
  FONTS = FONTS || Promise.all([['Nunito', 'Nunito-Black-latin', '900'], ['Fredoka', 'Fredoka-Bold-latin', '700']].map(async ([f, file, w]) => { const ff = new FontFace(f, `url(assets/fonts/${file}.woff2)`, { weight: w }); await ff.load(); document.fonts.add(ff); }));
  return FONTS;
}
const YEL = '#ffe414', PINK = '#ff2bd6', INK = '#0c0614';
const R = (i, k) => hash(i * 7.31 + k * 13.7);

// every character: soft pink halo, dark outline, pink light on the edges
const LOOK = (o = {}) => ({ c: rgba(PINK, 0.85), blur: 38, n: 1, line: INK, lw: 5, rim: '#ff6ae8', rimD: [12, 8], rimA: 0.85, ...o });

// ---------- 2D pieces ----------
function title(x, parts, cx, cy, px, o = {}) {
  x.save(); x.font = `900 ${px}px Nunito`; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (x.letterSpacing !== undefined) x.letterSpacing = `${-px * 0.015}px`;
  const ws = parts.map(([t]) => x.measureText(t).width), tw = ws.reduce((a, b) => a + b, 0);
  let x0 = o.align === 'left' ? cx : cx - tw / 2;
  const each = (fn) => { let xx = x0; parts.forEach((p, i) => { fn(p, xx); xx += ws[i]; }); };
  x.fillStyle = INK; x.strokeStyle = INK; x.lineWidth = px * 0.16;
  each(([t], xx) => { x.strokeText(t, xx, cy + px * 0.075); x.fillText(t, xx, cy + px * 0.075); }); // hard shadow below
  x.lineWidth = px * 0.13; each(([t], xx) => x.strokeText(t, xx, cy));
  each(([t, c], xx) => { x.fillStyle = c; x.fillText(t, xx, cy); });
  x.restore();
}
// dark night grade behind the actors + blurred bokeh lights
function night(x, o = {}) {
  x.save();
  x.globalCompositeOperation = 'multiply'; x.fillStyle = o.tint ?? '#3a3a9a'; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over'; x.fillStyle = rgba('#070720', o.dark ?? 0.35); x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(W * (o.gx ?? 0.5), H * (o.gy ?? 0.55), 50, W * 0.5, H * 0.5, W * 0.7); g.addColorStop(0, rgba(o.glow ?? '#ff3ac8', 0.22)); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(0, 0, W, H);
  const cols = o.bokeh ?? ['#ff4fd8', '#ffb347', '#4fc8ff', '#ff4fd8', '#ffe27a'];
  for (let i = 0; i < (o.nb ?? 26); i++) {
    const bx = R(i, 1) * W, by = (o.by0 ?? 0.08) * H + R(i, 2) * H * (o.byH ?? 0.6), br = 14 + R(i, 3) * 46, c = cols[i % cols.length];
    const gg = x.createRadialGradient(bx, by, 0, bx, by, br); gg.addColorStop(0, rgba(c, 0.55)); gg.addColorStop(0.7, rgba(c, 0.3)); gg.addColorStop(1, rgba(c, 0));
    x.fillStyle = gg; x.beginPath(); x.arc(bx, by, br, 0, TAU); x.fill();
  }
  x.restore();
}
function glitter(x, n = 90, seed = 3) {
  x.save(); x.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const px = R(i + seed * 100, 4) * W, py = R(i + seed * 100, 5) * H, r = 1.5 + R(i + seed * 100, 6) * 4; x.fillStyle = rgba('#ffffff', 0.35 + R(i, 7) * 0.5); x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  x.restore();
}
function star(x, px, py, r, c = '#ffffff') {
  x.save(); x.translate(px, py); x.shadowColor = c; x.shadowBlur = r * 1.4; x.fillStyle = c; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, rr = i % 2 ? r * 0.2 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.restore();
}
// glowing pink stream (quadratic curve) with sparkles riding along it
function neonLine(x, [x0, y0], [qx, qy], [x1, y1], o = {}) {
  const c = o.c ?? PINK; x.save(); x.lineCap = 'round';
  const path = () => { x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(qx, qy, x1, y1); };
  for (const [lw, col, bl] of [[30, rgba(c, 0.25), 50], [14, rgba(c, 0.8), 26], [6, '#ffd8f6', 8]]) { x.shadowColor = c; x.shadowBlur = bl; x.strokeStyle = col; x.lineWidth = lw; path(); x.stroke(); }
  x.shadowBlur = 0;
  for (let i = 0; i < 70; i++) { const u = R(i, 8), a = 1 - u, px = a * a * x0 + 2 * a * u * qx + u * u * x1 + (R(i, 9) - 0.5) * 70, py = a * a * y0 + 2 * a * u * qy + u * u * y1 + (R(i, 10) - 0.5) * 70; x.fillStyle = rgba(i % 3 ? '#ffb8f0' : '#ffffff', 0.5 + R(i, 11) * 0.5); x.beginPath(); x.arc(px, py, 1.5 + R(i, 12) * 3.5, 0, TAU); x.fill(); }
  star(x, x1, y1, 34, '#ffffff'); star(x, x1, y1, 22, '#ff9ef0');
  x.restore();
}
// neon outline speech bubble
function neonBubble(x, text, cx, cy, px, [tx, ty], o = {}) {
  const c = o.c ?? PINK; x.save(); x.font = `700 ${px}px Fredoka`; const w = x.measureText(text).width + px * 1.1, h = px * 1.7;
  const path = () => { x.beginPath(); x.ellipse(cx, cy, w / 2, h / 2, 0, 0, TAU); const a = Math.atan2(ty - cy, tx - cx), bx = cx + Math.cos(a) * w * 0.4, by = cy + Math.sin(a) * h * 0.4; x.moveTo(bx - 18, by); x.lineTo(tx, ty); x.lineTo(bx + 18, by + 4); };
  x.lineJoin = 'round'; x.fillStyle = rgba('#1a0420', 0.55); path(); x.fill();
  for (const [lw, col, bl] of [[16, rgba(c, 0.35), 36], [7, c, 18], [2.5, '#ffe0fa', 0]]) { x.shadowColor = c; x.shadowBlur = bl; x.strokeStyle = col; x.lineWidth = lw; path(); x.stroke(); }
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = c; x.shadowBlur = 22; x.fillStyle = '#ffe6fb'; x.fillText(text, cx, cy + px * 0.05); x.shadowBlur = 0; x.fillText(text, cx, cy + px * 0.05);
  x.restore();
}

// cartoon sweat drop (outlined, with a highlight)
function sweat(x, px, py, r, rot = 0) {
  x.save(); x.translate(px, py); x.rotate(rot); const path = () => { x.beginPath(); x.moveTo(0, -r * 1.6); x.bezierCurveTo(r * 0.9, -r * 0.4, r, r * 0.9, 0, r); x.bezierCurveTo(-r, r * 0.9, -r * 0.9, -r * 0.4, 0, -r * 1.6); };
  x.lineJoin = 'round'; path(); x.lineWidth = r * 0.32; x.strokeStyle = INK; x.stroke(); const g = x.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#bff0ff'); g.addColorStop(1, '#4ab8f0'); x.fillStyle = g; x.fill();
  x.fillStyle = 'rgba(255,255,255,0.85)'; x.beginPath(); x.ellipse(-r * 0.32, r * 0.1, r * 0.18, r * 0.32, 0.3, 0, TAU); x.fill(); x.restore();
}

// ---------- thumbnails ----------
// 1. Busted: Biscuit snitches, Cody sweats, Mom already knows.
function mom() {
  return {
    at: 2,
    shot: {
      bg: 'kitchen', bgo: { night: true }, blur: 9, vig: 0.55,
      cam: { a: [960, 540, 1], b: [960, 540, 1], hand: 0 },
      under: (x) => night(x, { gx: 0.5, gy: 0.45 }),
      actors: [
        A('grace', 950, 1215, 0.86, { id: 'mom', pose: 'hips', face: { brow: -0.8, ang: 0.65, lid: 0.32, look: [0.45, 0.1] }, glow: LOOK({ dof: 2, rimA: 0.75 }) }),
        N('dog:biscuit', 470, 1330, 2.55, { id: 'bis', face: { brow: -0.2, ang: 0.5, lid: 0.5, mouth: 0.3, look: [1, -0.4] }, glow: LOOK({ lw: 6 }) }),
        A('cody', 1500, 1430, 1.18, { id: 'cody', face: { brow: 1.4, ang: -0.5, eye: 1.6, mouth: 0.6, sweat: 1, look: [-0.55, 0.1] }, glow: LOOK({ lw: 6, rimD: [-12, 8] }) }),
      ],
    },
    post(x) {
      glitter(x, 70, 2);
      neonLine(x, [600, 880], [930, 1040], [1235, 720]);
      neonBubble(x, 'woof.', 330, 320, 66, [400, 480]);
      sweat(x, 1790, 470, 26, 0.3); sweat(x, 1830, 590, 18, 0.45);
      title(x, [['“your mom ', '#ffffff'], ['knows', YEL], ['..”', '#ffffff']], 960, 110, 170);
    },
  };
}

// 2. The cat spills the neighbour's secret; smug Cody hears it all, Derek sweats.
function money() {
  return {
    at: 2.6,
    shot: {
      bg: 'shed', blur: 9, vig: 0.55,
      cam: { a: [960, 540, 1], b: [960, 540, 1], hand: 0 },
      under: (x) => night(x, { tint: '#2c3c9a', gx: 0.62, gy: 0.4, bokeh: ['#4fc8ff', '#ff4fd8', '#ffe27a', '#4fc8ff'] }),
      actors: [
        A('derek', 1560, 1235, 0.84, { id: 'derek', arms: [[0.14, 0.08], [0.45, -1.35]], opt: { hold: { R: 'money' } }, face: { brow: 1.45, ang: -0.6, eye: 1.5, mouth: 0.55, sweat: 1, look: [-0.7, 0] }, glow: LOOK({ dof: 2, rimA: 0.75 }) }),
        A('cody', 640, 1440, 1.2, { id: 'cody', face: { brow: -0.3, ang: 0.35, lid: 0.5, mouth: 0.04, look: [0.45, 0] }, glow: LOOK({ lw: 6 }) }),
        N('cat:princess', 1150, 1250, 2.3, { id: 'cat', flip: 1, face: { brow: -0.25, ang: 0.45, lid: 0.45, mouth: 0.3, look: [-1, -0.2] }, glow: LOOK({ lw: 6, rimD: [-12, 8] }) }),
      ],
    },
    post(x) {
      glitter(x, 70, 5);
      neonLine(x, [985, 760], [950, 640], [890, 640]);
      neonBubble(x, 'meow.', 1290, 330, 62, [1200, 470]);
      sweat(x, 1730, 470, 22, 0.35); sweat(x, 1380, 520, 18, -0.4);
      title(x, [['“he hides ', '#ffffff'], ['money', YEL], ['..”', '#ffffff']], 960, 110, 170);
    },
  };
}
// 3. The festival flood: Midnight the crow screams the warning, Cody freezes.
function water() {
  return {
    at: 1.6,
    shot: {
      bg: 'embank', bgo: { crack: -5, burst: 0.1 }, blur: 6, vig: 0.55,
      cam: { a: [1000, 600, 1.05], b: [1000, 600, 1.05], hand: 0 },
      under: (x) => night(x, { tint: '#5a6ae0', dark: 0.12, gx: 0.5, gy: 0.6, glow: '#3ac8ff' }),
      fx: [{ k: 'splash', x: 1030, y: 560, at: 0.1, n: 50, w: 1.5 }, { k: 'rain', a: 0.4 }],
      actors: [
        N('bird:crow', 600, 640, 2.7, { id: 'mid', face: { brow: 0.9, ang: -0.45, mouth: 0.8, eye: 1.25 }, opt: { pose: 'fly', shadow: false }, glow: LOOK({ lw: 6, c: rgba('#3ac8ff', 0.85), rim: '#8ae8ff' }) }),
        A('cody', 1450, 1440, 1.2, { id: 'cody', face: { brow: 1.45, ang: -0.5, eye: 1.6, mouth: 0.95, sweat: 1, look: [-0.6, -0.15] }, glow: LOOK({ lw: 6, rimD: [-12, 8] }) }),
      ],
    },
    post(x) {
      glitter(x, 60, 8);
      neonLine(x, [880, 390], [1100, 330], [1185, 700], { c: '#2ad4ff' });
      neonBubble(x, 'CAW!!', 330, 330, 66, [470, 450], { c: '#2ad4ff' });
      sweat(x, 1760, 450, 24, 0.3); sweat(x, 1110, 520, 18, -0.4);
      title(x, [['“the ', '#ffffff'], ['water', YEL], [' is coming..”', '#ffffff']], 960, 110, 150);
    },
  };
}

export const THUMBS = { mom: mom(), money: money(), water: water() };
