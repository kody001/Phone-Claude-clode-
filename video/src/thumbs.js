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
const LOOK = (o = {}) => ({ c: rgba(PINK, 0.8), blur: 40, n: 1, neon: '#ff3ee0', nw: 4, line: INK, lw: 6, rim: '#ff6ae8', rimD: [12, 8], rimA: 0.85, ...o });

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
  for (const [lx, ly, lr, lc] of o.lamps || []) { const gl = x.createRadialGradient(lx, ly, 0, lx, ly, lr); gl.addColorStop(0, rgba(lc, 0.75)); gl.addColorStop(0.25, rgba(lc, 0.35)); gl.addColorStop(1, rgba(lc, 0)); x.fillStyle = gl; x.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); }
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
// thick glowing beam (IFNation-style): wide halo, hot colour, white core, flares at both ends, sparkles
function beam(x, [x0, y0], [qx, qy], [x1, y1], o = {}) {
  const c = o.c ?? PINK; x.save(); x.lineCap = 'round';
  const path = () => { x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(qx, qy, x1, y1); };
  const k0 = o.w ?? 1.5; for (const [lw, col, bl] of [[56 * k0, rgba(c, 0.22), 60], [30 * k0, rgba(c, 0.55), 34], [17 * k0, c, 20], [7 * k0, '#ffffff', 10]]) { x.shadowColor = c; x.shadowBlur = bl; x.strokeStyle = col; x.lineWidth = lw; path(); x.stroke(); }
  x.shadowBlur = 0;
  for (let i = 0; i < 90; i++) { const u = R(i, 8), a = 1 - u, px = a * a * x0 + 2 * a * u * qx + u * u * x1 + (R(i, 9) - 0.5) * 90, py = a * a * y0 + 2 * a * u * qy + u * u * y1 + (R(i, 10) - 0.5) * 90; x.fillStyle = rgba(i % 3 ? o.spark ?? '#ffc2f4' : '#ffffff', 0.45 + R(i, 11) * 0.55); x.beginPath(); x.arc(px, py, 1.5 + R(i, 12) * 4, 0, TAU); x.fill(); }
  for (const [px, py, k] of [[x0, y0, o.k0 ?? 0.45], [x1, y1, 1.15]]) { const g = x.createRadialGradient(px, py, 0, px, py, 70 * k); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, rgba(c, 0.6)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(px, py, 70 * k, 0, TAU); x.fill(); star(x, px, py, 38 * k); }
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
// Layout grammar of the references: Cody huge in the bottom-left corner with a hand gesture, the other character
// facing him from the right, a thick glowing beam from their mouth to his head, a warm-lamp night room behind.
// 1. Busted: Biscuit snitches, Cody sweats with the cereal box, Mom already knows.
function mom() {
  return {
    at: 2,
    shot: {
      bg: 'kitchen', bgo: { night: true }, blur: 3.5, vig: 0.5,
      cam: { a: [960, 540, 1], b: [960, 540, 1], hand: 0 },
      under: (x) => night(x, { tint: '#4a4ab8', dark: 0.2, gx: 0.7, gy: 0.5, nb: 16, lamps: [[1260, 300, 380, '#ffb24a'], [240, 560, 260, '#ff9a3a']] }),
      actors: [
        A('graceApron', 1720, 990, 0.74, { id: 'mom', pose: 'hips', face: { brow: -0.85, ang: 0.7, lid: 0.3, look: [-0.6, 0.05] }, glow: LOOK({ dof: 1.5, rimA: 0.75, rimD: [-12, 8] }) }),
        N('dog:biscuit', 1230, 1090, 2.05, { id: 'bis', face: { brow: -0.2, ang: 0.5, lid: 0.5, mouth: 0.35, look: [-1, -0.2] }, glow: LOOK({ rimD: [-12, 8] }) }),
        A('cody', 430, 1560, 1.42, { id: 'cody', arms: [[0.32, -1.3], [1.25, 2.3]], opt: { hold: { L: 'cereal' } }, face: { brow: 1.45, ang: -0.55, eye: 1.6, mouth: 0.55, sweat: 1, look: [0.65, -0.05] }, glow: LOOK({ lw: 7 }) }),
      ],
    },
    post(x) {
      glitter(x, 50, 2);
      beam(x, [1170, 735], [960, 560], [748, 610]);
      neonBubble(x, 'woof.', 1500, 330, 66, [1350, 450]);
      sweat(x, 110, 330, 30, -0.3); sweat(x, 70, 470, 20, -0.4);
      title(x, [['“your mom ', '#ffffff'], ['knows', YEL], ['..”', '#ffffff']], 960, 108, 176);
    },
  };
}
// 2. Paid in tuna: Princess spills the neighbour's secret, Derek sweats behind his shed.
function money() {
  return {
    at: 2.6,
    shot: {
      bg: 'shed', blur: 3.5, vig: 0.5,
      cam: { a: [960, 540, 1], b: [960, 540, 1], hand: 0 },
      under: (x) => night(x, { tint: '#3444b0', dark: 0.28, gx: 0.7, gy: 0.45, nb: 16, lamps: [[1500, 260, 340, '#ffb24a'], [880, 420, 240, '#ffcf6a']], bokeh: ['#4fc8ff', '#ffe27a', '#ff4fd8'] }),
      actors: [
        A('derek', 1730, 1060, 0.76, { id: 'derek', arms: [[0.14, 0.08], [0.45, -1.35]], opt: { hold: { R: 'money' } }, face: { brow: 1.45, ang: -0.6, eye: 1.5, mouth: 0.55, sweat: 1, look: [-0.7, 0] }, glow: LOOK({ dof: 1.5, rimA: 0.75, rimD: [-12, 8] }) }),
        N('cat:princess', 1220, 1120, 2.15, { id: 'cat', flip: 1, face: { brow: -0.25, ang: 0.45, lid: 0.45, mouth: 0.32, look: [-1, -0.2] }, glow: LOOK({ rimD: [-12, 8] }) }),
        A('cody', 430, 1560, 1.42, { id: 'cody', arms: [[0.14, 0.08], [2.05, 1.05]], opt: { hold: { R: 'tuna' } }, face: { brow: -0.35, ang: 0.4, lid: 0.5, mouth: 0.04, look: [0.6, 0] }, glow: LOOK({ lw: 7 }) }),
      ],
    },
    post(x) {
      glitter(x, 50, 5);
      beam(x, [1135, 722], [950, 600], [740, 615], { c: '#36f06a', spark: '#c8ffd8' });
      neonBubble(x, 'meow.', 1450, 360, 66, [1300, 480], { c: '#36f06a' });
      sweat(x, 1880, 420, 24, 0.35); sweat(x, 1600, 470, 18, -0.4);
      title(x, [['“he hides ', '#ffffff'], ['money', YEL], ['..”', '#ffffff']], 960, 108, 176);
    },
  };
}
// 3. The festival flood: Midnight the crow screams the warning, the wall bursts, Cody freezes.
function water() {
  return {
    at: 1.6,
    shot: {
      bg: 'embank', bgo: { crack: -5, burst: 0.1 }, blur: 3, vig: 0.5,
      cam: { a: [1000, 600, 1.05], b: [1000, 600, 1.05], hand: 0 },
      under: (x) => night(x, { tint: '#5a6ae0', dark: 0.12, gx: 0.6, gy: 0.6, glow: '#3ac8ff', nb: 16, lamps: [[1700, 260, 300, '#ffb24a']] }),
      fx: [{ k: 'splash', x: 1030, y: 560, at: 0.1, n: 50, w: 1.5 }, { k: 'rain', a: 0.35 }],
      actors: [
        N('bird:crow', 1320, 640, 2.5, { id: 'mid', flip: 1, face: { brow: 0.9, ang: -0.45, mouth: 0.85, eye: 1.25 }, opt: { pose: 'fly', shadow: false }, glow: LOOK({ c: rgba('#3ac8ff', 0.8), neon: '#5ad8ff', rim: '#8ae8ff', rimD: [-12, 8] }) }),
        A('cody', 430, 1560, 1.42, { id: 'cody', arms: [[2.2, 2.75], [1.3, 2.2]], face: { brow: 1.5, ang: -0.55, eye: 1.6, mouth: 1, sweat: 1, look: [0.6, -0.1] }, glow: LOOK({ lw: 7 }) }),
      ],
    },
    post(x) {
      glitter(x, 40, 8);
      beam(x, [1030, 365], [860, 330], [735, 520], { c: '#2ad4ff', spark: '#c8f4ff' });
      neonBubble(x, 'CAW!!', 1560, 300, 66, [1300, 380], { c: '#2ad4ff' });
      sweat(x, 110, 330, 30, -0.3); sweat(x, 70, 470, 20, -0.4);
      title(x, [['“the ', '#ffffff'], ['water', YEL], [' is coming..”', '#ffffff']], 960, 108, 156);
    },
  };
}

export const THUMBS = { mom: mom(), money: money(), water: water() };
