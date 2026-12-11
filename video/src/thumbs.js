// YouTube thumbnails: one staged still per entry, built from the film's own characters (no redrawing),
// then bold quote text in white with one yellow word, neon rim light and a little story detail on top.
// Render: node tools/thumb.mjs <name> out.jpg
import { A, P, N } from './dsl.js';
import { W, H, TAU, rgba, clamp } from './lib.js';

const FONT = (px) => `900 ${px}px Inter`;
const YEL = '#ffd21f';

// screen position of a world point under a still camera
const toScreen = (sh, x, y) => { const [cx, cy, z] = sh.cam.a; return [(x - cx) * z + W / 2, (y - cy) * z + H / 2]; };

// "quote" text: parts = [[text, colour], ...]; thick black outline, a hard drop shadow, slight tilt
function quote(x, parts, cx, cy, px, o = {}) {
  x.save(); x.translate(cx, cy); x.rotate(o.rot ?? -0.035); x.font = FONT(px); x.textBaseline = 'middle'; x.lineJoin = 'round'; x.miterLimit = 2;
  if (x.letterSpacing !== undefined) x.letterSpacing = `${-px * 0.02}px`;
  const ws = parts.map(([t]) => x.measureText(t).width), tw = ws.reduce((a, b) => a + b, 0);
  let x0 = o.align === 'left' ? 0 : o.align === 'right' ? -tw : -tw / 2;
  const each = (fn) => { let xx = x0; parts.forEach((p, i) => { fn(p, xx); xx += ws[i]; }); };
  // drop shadow
  x.fillStyle = 'rgba(10,4,24,0.9)'; x.strokeStyle = 'rgba(10,4,24,0.9)'; x.lineWidth = px * 0.26;
  each(([t], xx) => { x.strokeText(t, xx + px * 0.03, px * 0.09); x.fillText(t, xx + px * 0.03, px * 0.09); });
  // outline
  x.strokeStyle = '#0d0716'; x.lineWidth = px * 0.2; each(([t], xx) => x.strokeText(t, xx, 0));
  // fill, with a soft top-to-bottom shade so it reads as a solid shape
  each(([t, c], xx) => { const g = x.createLinearGradient(0, -px * 0.5, 0, px * 0.5); g.addColorStop(0, c); g.addColorStop(1, c === YEL ? '#ffb000' : '#e9e4f2'); x.fillStyle = g; x.fillText(t, xx, 0); });
  x.restore();
}
// glowing sound waves: arcs spreading from a speaker's mouth toward a listener
function waves(x, [x0, y0], [x1, y1], c, n = 3, o = {}) {
  const a = Math.atan2(y1 - y0, x1 - x0), r0 = o.r0 ?? 60, gap = o.gap ?? 46, sp = o.sp ?? 0.55;
  x.save(); x.translate(x0, y0); x.rotate(a); x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r = r0 + i * gap, al = 1 - i * 0.12;
    for (const [lw, col, bl] of [[18, rgba(c, 0.3 * al), 34], [9, rgba(c, al), 16], [3.5, rgba('#ffffff', al), 0]]) { x.shadowColor = c; x.shadowBlur = bl; x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.arc(0, 0, r, -sp, sp); x.stroke(); }
  }
  x.restore();
}
// round cereal hoops flying out of the box
function cereal(x, pts) {
  for (const [px, py, r, a] of pts) {
    x.save(); x.translate(px, py); x.rotate(a); x.scale(1, 0.8);
    x.lineWidth = r * 0.55; x.strokeStyle = '#3a1a08'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke();
    x.lineWidth = r * 0.36; x.strokeStyle = '#f2b23a'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke();
    x.lineWidth = r * 0.12; x.strokeStyle = '#ffe08a'; x.beginPath(); x.arc(-r * 0.1, -r * 0.1, r, 3.6, 5.2); x.stroke();
    x.restore();
  }
}
// bold comic speech bubble with a tail pointing at the speaker
function bubble(x, text, cx, cy, px, [tx, ty], o = {}) {
  x.save(); x.font = FONT(px); const w = x.measureText(text).width + px * 0.9, h = px * 1.45;
  x.translate(cx, cy); x.rotate(o.rot ?? 0); tx -= cx; ty -= cy;
  const ca = Math.cos(-(o.rot ?? 0)), sa = Math.sin(-(o.rot ?? 0)); [tx, ty] = [tx * ca - ty * sa, tx * sa + ty * ca];
  const path = () => { x.beginPath(); const r = h / 2, a = Math.atan2(ty, tx), bx = Math.cos(a) * w * 0.32, by = Math.sin(a) * h * 0.3;
    x.roundRect(-w / 2, -h / 2, w, h, r); x.moveTo(bx - Math.sin(a) * px * 0.32, by + Math.cos(a) * px * 0.32); x.lineTo(tx * 0.55, ty * 0.55); x.lineTo(bx + Math.sin(a) * px * 0.32, by - Math.cos(a) * px * 0.32); };
  x.lineJoin = 'round'; x.shadowColor = 'rgba(10,4,24,0.6)'; x.shadowOffsetY = px * 0.12; x.shadowBlur = px * 0.2;
  path(); x.strokeStyle = '#120a1e'; x.lineWidth = px * 0.24; x.stroke(); x.shadowColor = 'transparent';
  path(); x.fillStyle = o.bg ?? '#ffffff'; x.fill();
  x.fillStyle = o.c ?? '#1a1030'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 0, px * 0.04);
  x.restore();
}
function sparkle(x, px, py, r, c = '#ffffff') {
  x.save(); x.translate(px, py); x.shadowColor = c; x.shadowBlur = r * 1.2; x.fillStyle = c; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8, rr = i % 2 ? r * 0.22 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.restore();
}

// 1. Biscuit drops the secret; Cody freezes mid-breakfast.
function mom(o = {}) {
  return {
    at: 2,
    shot: {
      bg: 'kitchen', bgo: { night: true }, vig: 0.75,
      grade: { mode: 'soft-light', c: '#ff3aa8', a: 0.28 },
      cam: { a: [955, 600, 1.72], b: [955, 600, 1.72], hand: 0 },
      actors: [
        N('dog:biscuit', 640, 1090, 1.4, { id: 'bis', face: { brow: -0.15, ang: 0.45, lid: 0.45, mouth: 0.42, eye: 1.05, look: [0.9, -0.55] }, opt: { happy: true }, glow: ['#ffcc33', 30, 2] }),
        P('cereal', 960, 860, 0.6, { rot: -0.75 }),
        A('cody', 1255, 1120, 0.74, { id: 'cody', arms: o.arms || [[2.2, 2.75], [2.2, 2.75]], face: { brow: 1.35, eye: 1.5, mouth: 0.9, sweat: 1, look: o.look || [-0.4, 0.3] }, glow: ['#ff2fd0', 40, 3] }),
      ],
    },
    post(x, sh) {
      const mouth = toScreen(sh, 640 + 30, 1090 - 1.4 * 186);
      waves(x, mouth, toScreen(sh, 1100, 560), '#3df2ff', 3, { r0: 215, gap: 52, sp: 0.42 });
      const [bx, by] = toScreen(sh, 975, 700);
      cereal(x, [[bx - 40, by - 70, 20, 0.3], [bx + 30, by - 130, 16, 1.2], [bx - 110, by - 160, 18, 2.2], [bx + 80, by - 40, 14, 0.8], [bx - 10, by - 220, 13, 1.7], [bx + 110, by - 190, 15, 0.4], [bx - 160, by - 60, 12, 2.6]]);
      for (const [sx, sy, r] of [[150, 610, 16], [1820, 120, 20], [1060, 80, 12], [1880, 700, 14]]) sparkle(x, sx, sy, r);
      quote(x, [['“your mom ', '#ffffff'], ['knows', YEL], ['..”', '#ffffff']], 80, 170, 150, { align: 'left', rot: -0.04 });
    },
  };
}

// 2. Every animal at once: Cody can't shut the voices out.
function voices() {
  const talk = (k, x, y, sc, o = {}) => N(k, x, y, sc, { glow: ['#c9a8ff', 18, 1], ...o, face: { brow: 0.5, mouth: 0.62, eye: 1.1, ...(o.face || {}) } });
  return {
    at: 2.35,
    shot: {
      bg: 'void', vig: 0.7, grade: { mode: 'soft-light', c: '#7a3cff', a: 0.3 },
      cam: { a: [960, 560, 1.0], b: [960, 560, 1.0], hand: 0 },
      actors: [
        talk('bird:sparrow', 300, 420, 1.25, { opt: { pose: 'fly' } }),
        talk('bird:parrot', 1640, 380, 1.0, { opt: { pose: 'fly' }, flip: 1 }),
        talk('dog:biscuit', 250, 1130, 1.35, { face: { brow: 0.3, mouth: 0.55, look: [0.7, -0.4] } }),
        talk('squirrel', 560, 1110, 1.05, { face: { look: [0.6, -0.5] } }),
        talk('rodent:rat', 1370, 1085, 1.7, { flip: 1, face: { look: [-0.5, -0.5] } }),
        talk('cat:princess', 1690, 1110, 1.3, { flip: 1, face: { brow: -0.2, ang: 0.4, mouth: 0.5, look: [-0.6, -0.4] } }),
        A('cody', 960, 1250, 0.98, { id: 'cody', pose: 'coverEars', face: { brow: 1.4, ang: -0.35, eye: 1.45, mouth: 1, sweat: 1, look: [0, -0.15] }, glow: ['#ff2fd0', 44, 3] }),
      ],
    },
    post(x) {
      bubble(x, 'FEED ME!', 300, 610, 46, [270, 760], { rot: -0.06 });
      bubble(x, 'MINE!', 600, 790, 40, [580, 900], { rot: 0.05 });
      bubble(x, 'HEY!!', 330, 225, 44, [320, 330], { rot: -0.05 });
      bubble(x, 'HUMAN!', 1620, 220, 44, [1640, 330], { rot: 0.05 });
      bubble(x, 'FOOD?', 1340, 870, 40, [1330, 980], { rot: -0.04 });
      bubble(x, "HE'S LYING", 1660, 690, 40, [1680, 800], { rot: 0.04, bg: '#ffe14a' });
      for (const [sx, sy, r] of [[110, 500, 14], [1820, 470, 18], [760, 330, 10], [1190, 300, 12]]) sparkle(x, sx, sy, r);
      quote(x, [['“i hear ', '#ffffff'], ['everything', YEL], ['..”', '#ffffff']], 960, 110, 124, { rot: -0.03 });
    },
  };
}
// 3. The festival flood: the embankment bursts and Midnight the crow brings the warning.
function flood() {
  return {
    at: 1.45,
    shot: {
      bg: 'embank', bgo: { crack: -5, burst: 0.2 }, vig: 0.85, dark: 0.12, grade: { mode: 'soft-light', c: '#2a6cff', a: 0.4 },
      cam: { a: [1180, 600, 1.12], b: [1180, 600, 1.12], hand: 0 },
      fx: [{ k: 'splash', x: 1030, y: 560, at: 0.2, n: 40, w: 1.3 }, { k: 'rain', a: 0.45 }, { k: 'debris', n: 8 }],
      actors: [
        N('bird:crow', 720, 540, 1.7, { id: 'mid', face: { brow: 0.9, ang: -0.45, mouth: 0.75, eye: 1.25 }, opt: { pose: 'fly' }, glow: ['#5ad8ff', 26, 2] }),
        A('cody', 1480, 1230, 0.9, { id: 'cody', arms: [[2.2, 2.75], [0.95, 1.1]], face: { brow: 1.4, ang: -0.4, eye: 1.5, mouth: 1, sweat: 1, look: [-0.55, -0.1] }, glow: ['#ff2fd0', 44, 3] }),
      ],
    },
    post(x) {
      quote(x, [['“the ', '#ffffff'], ['water', YEL], [' is coming..”', '#ffffff']], 60, 130, 120, { align: 'left', rot: -0.035 });
    },
  };
}

export const THUMBS = {
  mom: mom(),
  voices: voices(),
  flood: flood(),
};
