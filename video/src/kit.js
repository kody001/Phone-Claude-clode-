// Storyboard kit: the cast of extra stick characters and shorthand helpers used by the story files.
import { W, H, clamp, ease, lerp } from './core.js';
import { M, St, Shot, Txt, Pr, Logo, Bub, Arr, Fx, Chart, Bars, scene, A, D, P, SHOTS } from './engine.js';
export { M, St, Shot, Txt, Pr, Logo, Bub, Arr, Fx, Chart, Bars, scene, A, D, P };
const { COL, FONT, INK } = D;
export { COL, FONT, INK };

// anchors: L(12) line start, E(12) line end, w(12,'eighty') word start; add "+0.3" with off()
export const L = (n, o = 0) => `L${n}${o ? (o > 0 ? '+' : '') + o : ''}`;
export const E = (n, o = 0) => `L${n}e${o ? (o > 0 ? '+' : '') + o : ''}`;
export const w = (n, word, o = 0) => `L${n}:'${word}'${o ? (o > 0 ? '+' : '') + o : ''}`;

// ---------------- cast (every extra is a unique, imperfect stickman) ----------------
export const CAST = {
  ceo: { id: 'ceo', hair: 'messy', hairColor: '#3a2716', shirt: '#74c0fc', skin: COL.skin, headR: 50 },
  banker: { id: 'banker', hair: 'slick', hairColor: '#1b1b1b', shirt: '#2b2d42', tie: COL.red, glasses: true, skin: COL.skin2, headR: 46 },
  bezos: { id: 'bezos', hair: 'bald', shirt: '#1d3557', skin: COL.skin, headR: 50, headW: 1.08 },
  banker97: { id: 'banker97', hair: 'side', hairColor: '#7a4b22', shirt: '#495057', tie: '#1c7ed6', mustache: true, hairC: 1, skin: COL.skin2 },
  lady: { id: 'lady', hair: 'bun', hairColor: '#b5651d', dress: '#f783ac', earrings: true, blush: true, skin: COL.skin },
  broker: { id: 'broker', hair: 'slick', hairColor: '#5c3d1e', shirt: '#343a40', tie: '#2f9e44', hat: 'visor', hatColor: '#2f9e44', skin: COL.skin3 },
  skeptic: { id: 'skeptic', hair: 'curly', hairColor: '#2b1d12', glasses: true, shirt: '#ffd43b', skin: COL.skin3, headR: 47 },
  ff: { id: 'ff', hair: 'side', hairColor: '#d9b44a', shirt: '#868e96', tie: '#212529', skin: COL.skin },
  cashier: { id: 'cashier', hair: 'spiky', hairColor: '#212121', hat: 'cap', hatColor: '#e03131', apron: '#40c057', skin: COL.skin2 },
  gate: { id: 'gate', hair: 'bald', mustache: true, hairColor: '#5f5f5f', shirt: '#212529', tie: COL.gold, hat: 'top', skin: COL.skin, headR: 46 },
  wsd: { id: 'wsd', hair: 'slick', hairColor: '#c9a13b', shirt: '#1c2f5a', tie: '#f08c00', skin: COL.skin, headR: 47 },
  joe: { id: 'joe', hair: 'messy', hairColor: '#3b2a1a', shirt: '#ff922b', skin: COL.skin3, headR: 48 },
  you: { id: 'you', hair: 'spiky', hairColor: '#222', shirt: '#4dabf7', skin: COL.skin, headR: 48 },
  fat: { id: 'fat', hair: 'slick', hairColor: '#333', shirt: '#2b2d42', tie: COL.gold, skin: COL.skin2, headR: 54, hat: 'top' },
  fund1: { id: 'fund1', hair: 'side', hairColor: '#111', shirt: '#1864ab', tie: '#fff', glasses: true, skin: COL.skin },
  fund2: { id: 'fund2', hair: 'bald', shirt: '#5f3dc4', tie: COL.gold, beard: true, hairColor: '#4a3020', skin: COL.skin3 },
  fund3: { id: 'fund3', hair: 'long', hairColor: '#212121', shirt: '#2b8a3e', earrings: true, skin: COL.skin4 },
  prof: { id: 'prof', hair: 'messy', hairColor: '#adb5bd', glasses: true, beard: true, shirt: '#e9ecef', tie: '#862e9c', skin: COL.skin },
  exec: { id: 'exec', hair: 'afro', hairColor: '#2b1d12', shirt: '#862e9c', tie: '#fcc419', skin: COL.skin4, headR: 50 },
  emp: { id: 'emp', hair: 'curly', hairColor: '#6b3e1f', shirt: '#dee2e6', badge: true, skin: COL.skin },
  emp2: { id: 'emp2', hair: 'mohawk', hairColor: '#e8590c', shirt: '#dee2e6', badge: true, skin: COL.skin2 },
  insider: { id: 'insider', hair: 'slick', hairColor: '#495057', shirt: '#343a40', tie: '#c92a2a', glasses: true, skin: COL.skin },
};
// speaker of each script line (1-based); everything else is the narrator (Elon mascot)
export const SPEAKERS = {
  20: 'ceo', 22: 'ceo', 21: 'banker', 23: 'banker',
  33: 'bezos', 35: 'bezos', 34: 'banker97',
  43: 'lady', 45: 'lady', 47: 'lady', 44: 'broker', 46: 'broker', 48: 'broker',
  67: 'skeptic', 69: 'skeptic', 68: 'ff', 70: 'ff',
  77: 'cashier', 79: 'cashier', 81: 'cashier', 83: 'cashier', 78: 'gate', 80: 'gate', 82: 'gate', 84: 'gate',
  113: 'wsd', 115: 'wsd', 117: 'wsd', 119: 'wsd', 114: 'joe', 116: 'joe', 118: 'joe', 120: 'joe',
};

// ---------------- shorthands ----------------
// narrator standing on the right side of the frame
export const nar = (o = {}) => M({ x: 1560, y: 1010, s: 0.8, ...o });
// narrator peeking in from the bottom-right corner with a pointer stick aimed at a screenshot
export const peek = (at, o = {}) => M({ x: 1730, y: 1110, s: 0.95, at, anim: 'slideR', dur: 0.45, stick: 'l', stickLen: 260, pose: { l: 'stick', r: 'relax', e: 'smile' }, ...o });
// screenshot that fills the left/centre of the frame
export const shot = (id, at, o = {}) => Shot(id, { at, box: [70, 50, 1360, 910], ...o });
// big marker text
export const big = (str, at, o = {}) => Txt(str, { at, size: 120, font: FONT.marker, ...o });
export const note = (str, at, o = {}) => Txt(str, { at, size: 64, font: FONT.hand, ...o });
// stick character
export const st = (who, at, o = {}) => St(CAST[who], { at, s: 1.7, ...o });
// chalkboard with text
export const board = (str, at, o = {}) => Fx((ctx, t, lt) => P.chalkboard(ctx, o.x ?? 640, o.y ?? 420, o.w ?? 820, o.h ?? 420, str, { size: o.size ?? 86, seed: 'cb' + str }), { at, anim: 'pop', x: o.x ?? 640, y: o.y ?? 420, ...o });
// pie: slices [{v,color,label}]
export const pie = (slices, at, o = {}) => Fx((ctx, t, lt) => P.pie(ctx, o.x ?? 700, o.y ?? 520, o.r ?? 300, slices, { p: ease.inOut(clamp(lt / 0.8)), seed: 'pie' + (o.seed || '') }), { at, anim: 'none', ...o });
// red stamp text that slams in
export const stamp = (str, at, o = {}) => Fx((ctx, t, lt) => {
  const k = clamp(lt / 0.18), s = lerp(2.2, 1, ease.out(k));
  ctx.save(); ctx.translate(o.x ?? W / 2, o.y ?? H / 2); ctx.rotate(o.rot ?? -0.12); ctx.scale(s, s); ctx.globalAlpha *= k;
  const size = o.size ?? 110; ctx.font = `${size}px ${FONT.marker}`; const tw = ctx.measureText(str).width;
  D.rect(ctx, -tw / 2 - 30, -size * 0.62, tw + 60, size * 1.24, { fill: null, w: 9, color: o.color ?? COL.red, r: 10, seed: 'st' + str });
  D.text(ctx, str, 0, 4, { size, font: FONT.marker, color: o.color ?? COL.red });
  ctx.restore();
}, { at, anim: 'none', ...o });
// question marks / exclamation popping around a point
export const qmarks = (x, y, at, o = {}) => Fx((ctx, t, lt) => {
  const ch = o.ch ?? '?';
  [[-90, -40, -0.3, 1], [0, -110, 0.1, 1.25], [95, -30, 0.35, 0.9]].forEach(([dx, dy, r, sc], i) => {
    const k = ease.outBack(clamp((lt - i * 0.12) / 0.3));
    if (k <= 0) return;
    D.text(ctx, ch, x + dx, y + dy + Math.sin(t * 3 + i) * 6, { size: 90 * sc * k, font: FONT.marker, color: o.color ?? INK, rot: r });
  });
}, { at, anim: 'none', ...o });
// money raining down
export const moneyRain = (at, o = {}) => Fx((ctx, t, lt) => {
  const n = o.n ?? 26;
  for (let i = 0; i < n; i++) {
    const x = (i * 397) % (o.w ?? W) + (o.x0 ?? 0), sp = 260 + (i * 53) % 200;
    const y = -120 + ((lt * sp + i * 173) % (H + 200));
    P.bill(ctx, x, y, 0.55, { rot: Math.sin(t * 2 + i) * 0.6, seed: 'rain' + (i % 5) });
  }
}, { at, anim: 'none', ...o });
// small labelled arrow pointing at something
export const tagArrow = (str, x, y, tx, ty, at, o = {}) => [Arr(x, y, tx, ty, { at, color: o.color ?? COL.red, w: 7 }), Txt(str, { at, x: x + (o.dx ?? 0), y: y + (o.dy ?? -50), size: o.size ?? 56, font: FONT.marker, color: o.color ?? COL.red })];
// crossed-out drawing: red X over a region
export const cross = (x, y, r, at, o = {}) => Fx((ctx, t, lt) => {
  const p = clamp(lt / 0.35);
  D.linePartial(ctx, [[x - r, y - r], [x + r, y + r]], clamp(p * 2), { w: 12, color: COL.red, seed: 'x1' + x });
  if (p > 0.5) D.linePartial(ctx, [[x + r, y - r], [x - r, y + r]], clamp(p * 2 - 1), { w: 12, color: COL.red, seed: 'x2' + x });
}, { at, anim: 'none', ...o });
// a dialogue bubble for a stick at x (head around y≈440 for s=1.7)
export const say = (str, line, x, o = {}) => Bub(str, { at: L(line, -0.05), out: o.out ?? E(line, 0.35), x: x + (o.dx ?? 0), y: o.y ?? 210, tx: x + (o.tdx ?? 0), ty: o.ty ?? 400, size: o.size ?? 50, maxW: o.maxW ?? 560, seed: 's' + line, ...o });
// "night" tint for a scene background
export const NIGHT = '#1d2440';
// line separating price levels etc.
export const hline = (x1, x2, y, at, o = {}) => Fx((ctx, t, lt) => D.linePartial(ctx, [[x1, y], [x2, y]], ease.out(clamp(lt / 0.4)), { w: o.w ?? 6, color: o.color ?? INK, seed: 'hl' + y }), { at, anim: 'none', ...o });
// generic labelled box ("card") with text, for diagrams
export const card = (str, x, y, at, o = {}) => Fx((ctx) => {
  const size = o.size ?? 52; const wdt = o.w ?? Math.max(220, D.measure(ctx, str, size, o.font ?? FONT.marker) + 70), h = o.h ?? size * 1.7;
  D.rect(ctx, x - wdt / 2, y - h / 2, wdt, h, { fill: o.fill ?? '#fff', w: 5, r: 14, seed: 'cd' + str });
  D.text(ctx, str, x, y + 2, { size, font: o.font ?? FONT.marker, color: o.color ?? INK, maxW: wdt - 30 });
}, { at, anim: 'pop', x, y, ...o });
