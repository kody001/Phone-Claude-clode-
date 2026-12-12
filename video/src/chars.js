// Character rig. Heads, brows, eyes, lower lips and hands are the user's reference pixels (cut out, never redrawn).
// Only the modern clothes, necks (head-matched skin), girls' extra hair pieces and accessories are drawn here.
import { clamp, lerp, TAU, shade, rgba, mix, smooth, ell, rr, poly, clay, clayCap, inkCap, ink, capsulePath, grain, wob, hash, dotEye } from './lib.js';
import { IMG, META, hairLayer, hairColors } from './assets.js';
import { warpRows, warpCols, silOf, lookEye, cacheGet, cachePut, canvasFor } from './turn.js';
import { mk } from './lib.js';

// body metrics in each head's own source-pixel units (origin = between the feet on the ground, y down)
export const RIG = {
  cody: { kind: 'clay', neckY: -484, shY: -458, shW: 118, waistW: 90, hipY: -262, hipW: 68, up: 104, lo: 100, armR: [28, 23], thigh: 124, shin: 120, legR: [30, 26], neckW: 40, scale: 1, brow: 16, open: 30, skin: ['#efd2c2', '#d9a487', '#c97d4f'] },
  longface: { kind: 'clay', neckY: -480, shY: -455, shW: 122, waistW: 104, hipY: -128, hipW: 90, up: 160, lo: 148, armR: [25, 21], thigh: 56, shin: 54, legR: [32, 29], neckW: 46, scale: 1, brow: 14, open: 30, skin: ['#d2a493', '#c27b5b', '#a9592f'] },
  girl: { kind: 'ink', neckY: -620, shY: -598, shW: 150, waistW: 112, hipY: -305, hipW: 108, up: 128, lo: 122, armR: [30, 26], thigh: 148, shin: 139, legR: [33, 29], neckW: 56, scale: 0.78, handS: 1.15, brow: 22, open: 44, skin: ['#ecb68d', '#e4a77b', '#cf8c5e'] },
  kid: { kind: 'ink', neckY: -500, shY: -480, shW: 128, waistW: 100, hipY: -246, hipW: 96, up: 106, lo: 100, armR: [28, 24], thigh: 116, shin: 112, legR: [30, 27], neckW: 52, scale: 0.6, handS: 1.05, brow: 22, open: 44, skin: ['#ecb68d', '#e4a77b', '#cf8c5e'] },
};
const INK = '#3a1d14';
export const POSE = {
  stand: { arms: [[0.14, 0.08], [0.14, 0.08]] },
  relax: { arms: [[0.08, 0.02], [0.08, 0.02]] },
  hips: { arms: [[0.75, -0.95], [0.75, -0.95]] },
  shrug: { arms: [[0.5, 1.95], [0.5, 1.95]] },
  armsUp: { arms: [[2.55, 2.95], [2.55, 2.95]] },
  cheer: { arms: [[2.3, 2.7], [2.3, 2.7]] },
  coverEars: { arms: [[2.05, 3.3], [2.05, 3.3]] },
  headGrab: { arms: [[2.45, 3.55], [2.45, 3.55]] },
  holdFront: { arms: [[0.3, -1.25], [0.3, -1.25]] },
  holdUp: { arms: [[0.35, -2.0], [0.35, -2.0]] },
  mouthCover: { arms: [[0.28, -2.45], [0.28, -2.45]] },
  pointR: { arms: [[0.14, 0.08], [1.4, 1.5]] },
  pointL: { arms: [[1.4, 1.5], [0.14, 0.08]] },
  pointUpR: { arms: [[0.14, 0.08], [2.5, 2.95]] },
  waveR: { arms: [[0.14, 0.08], [2.2, 2.85]] },
  thinkR: { arms: [[0.14, 0.08], [0.3, -2.3]] },
  raiseR: { arms: [[0.14, 0.08], [2.75, 3.1]] },
  reachR: { arms: [[0.14, 0.08], [0.95, 1.1]] },
  reachL: { arms: [[0.95, 1.1], [0.14, 0.08]] },
  holdR: { arms: [[0.14, 0.08], [0.32, -1.3]] },
  holdL: { arms: [[0.32, -1.3], [0.14, 0.08]] },
  eatR: { arms: [[0.3, -1.25], [0.22, -2.35]] },
  phoneR: { arms: [[0.14, 0.08], [0.25, -2.6]] },
  phoneFront: { arms: [[0.3, -1.6], [0.3, -1.6]] },
  facepalm: { arms: [[0.14, 0.08], [0.5, -2.75]] },
  grabOut: { arms: [[0.14, 0.08], [1.2, 1.0]] },
  pushR: { arms: [[0.14, 0.08], [1.5, 1.4]] },
  pull: { arms: [[1.1, 0.6], [1.1, 0.6]] },
  kneelHold: { arms: [[0.4, -1.1], [0.4, -1.1]] },
  knees: { arms: [[0.32, -0.55], [0.32, -0.55]] },
  hug: { arms: [[0.7, -1.6], [0.7, -1.6]] },
  crossed: { arms: [[0.35, -1.45], [0.4, -1.55]] },
  fists: { arms: [[0.55, -0.4], [0.55, -0.4]] },
};
// faces: brow raise, ang (+ angry / - worried), eye scale, lid (upper lid closure), mouth open
export const FACE = {
  neutral: {}, calm: { lid: 0.15 },
  happy: { brow: 0.6, ang: -0.12, mouth: 0.12, blush: 0.35 },
  grin: { brow: 0.7, ang: -0.15, mouth: 0.35, blush: 0.4 },
  shock: { brow: 1.25, eye: 1.4, mouth: 0.75 },
  surprised: { brow: 1, eye: 1.25, mouth: 0.3 },
  scared: { brow: 1, ang: -0.45, eye: 1.3, mouth: 0.4, sweat: 1 },
  scream: { brow: 1.4, eye: 1.45, mouth: 1 },
  angry: { brow: -0.7, ang: 0.5, eye: 0.95, mark: 'anger' },
  mad: { brow: -0.6, ang: 0.45, mouth: 0.25 },
  sad: { brow: 0.45, ang: -0.45, eye: 0.9, lid: 0.2 },
  cry: { brow: 0.5, ang: -0.5, lid: 0.35, tear: 1, mouth: 0.2 },
  annoyed: { brow: -0.45, ang: 0.15, lid: 0.45 },
  tired: { brow: -0.2, ang: -0.25, lid: 0.55, mouth: 0.05 },
  confused: { brow: 0.6, ang: 0, eye: 1.05, skew: 1, mark: '?' },
  smug: { brow: -0.2, ang: 0.12, lid: 0.35 },
  worried: { brow: 0.7, ang: -0.5, eye: 1.05, sweat: 1 },
  determined: { brow: -0.5, ang: 0.4, eye: 1.05 },
  proud: { brow: 0.4, lid: 0.3, mouth: 0.05, blush: 0.3 },
  dazed: { brow: 0.2, lid: 0.25, eye: 0.9, mark: 'dizzy' },
  chew: { lid: 0.2 },
  focus: { brow: -0.25, ang: 0.2, eye: 1.05 },
  stare: { brow: 0, eye: 1.15 },
  love: { brow: 0.7, ang: -0.3, eye: 1.1, mouth: 0.1, blush: 0.8 },
};
const FKEYS = ['brow', 'ang', 'eye', 'lid', 'mouth', 'blush', 'sweat', 'tear', 'skew'];
export function blendFace(a, b, t) { const o = {}; for (const k of FKEYS) o[k] = lerp(a[k] ?? (k === 'eye' ? 1 : 0), b[k] ?? (k === 'eye' ? 1 : 0), t); o.mark = t < 0.5 ? a.mark : b.mark; o.closed = (t < 0.5 ? a : b).closed; o.look = (t < 0.5 ? a : b).look; return o; }

const seamY = (S, x) => { for (let i = 0; i < S.length - 1; i++) if (x <= S[i + 1][0] || i === S.length - 2) { const u = clamp((x - S[i][0]) / (S[i + 1][0] - S[i][0])); return lerp(S[i][1], S[i + 1][1], u); } return S[0][1]; };
function part(k, p) { const M = META[k].parts[p]; return { img: IMG[`${k}_${p}`], x: M[0], y: M[1], w: M[2], h: M[3] }; }

// ---- thumbnail look: big white cartoon eyes for Cody (STYLE.bigEyes; the film never sets it) ----
export const STYLE = { bigEyes: false };
const BIG = { c: [[170, 166], [330, 164]], rx: 43, ry: 52 }; // eye centres, just outside the nose on each side
function bigEye(ctx, i, F, M) {
  const es = 1 + ((F.eye ?? 1) - 1) * 0.35, [cx, cy] = BIG.c[i], rx = BIG.rx * es, ry = BIG.ry * es;
  const lk0 = clamp(F.look?.[0] ?? 0, -1, 1), lk1 = clamp(F.look?.[1] ?? 0, -1, 1), lid = clamp(F.lid ?? 0, 0, 0.8), ang = (F.ang ?? 0) * (i ? -1 : 1);
  const oval = () => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); };
  ctx.save(); ctx.lineJoin = 'round';
  if (F.blink) { ctx.strokeStyle = '#120a10'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - rx, cy); ctx.quadraticCurveTo(cx, cy + ry * 0.45, cx + rx, cy); ctx.stroke(); ctx.restore(); return; }
  oval(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); oval(); ctx.clip();
  const g = ctx.createLinearGradient(0, cy - ry, 0, cy + ry); g.addColorStop(0, 'rgba(120,110,150,0.28)'); g.addColorStop(0.35, 'rgba(120,110,150,0)'); ctx.fillStyle = g; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  const pr = rx * 0.5, px = cx + lk0 * (rx - pr - 3), py = cy + lk1 * (ry - pr - 4) + ry * 0.06;
  ctx.fillStyle = '#0c0812'; ctx.beginPath(); ctx.ellipse(px, py, pr, pr * 1.12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.42, pr * 0.3, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(px + pr * 0.38, py + pr * 0.35, pr * 0.12, 0, TAU); ctx.fill();
  // upper lid: skin comes down over the eye; its edge tilts with the mood (angry = inner end down, worried = outer end down)
  if (lid > 0.02 || Math.abs(ang) > 0.05) {
    const ly = cy - ry + ry * 2 * lid, tilt = clamp(ang, -1, 1) * ry * 0.35 * (lid > 0.02 ? 1 : 0.5), inner = i ? cx - rx : cx + rx, outer = i ? cx + rx : cx - rx;
    const y0 = ly + tilt, y1 = ly - tilt; // y at inner and outer end
    ctx.fillStyle = M.lids?.[i] ?? M.skin ?? '#d8a080'; ctx.beginPath(); ctx.moveTo(inner, cy - ry - 4); ctx.lineTo(outer, cy - ry - 4); ctx.lineTo(outer, y1); ctx.lineTo(inner, y0); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.save(); ctx.strokeStyle = '#0c0812'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(inner + (i ? 4 : -4), y0); ctx.lineTo(outer + (i ? -4 : 4), y1); ctx.stroke();
  }
  ctx.restore();
  oval(); ctx.strokeStyle = '#0c0812'; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}

// ---- the head: base pixels + movable brows/eyes/lower lip ----
export function drawHead(ctx, key, F, o = {}) {
  const M = META[key], R = RIG[key === 'girl' ? 'girl' : key], base = IMG[`${key}_head`];
  // back hair styles (girls) are drawn by the caller before this
  if (key === 'girl') {
    ctx.drawImage(base, 0, 0);
    ctx.drawImage(hairLayer(o.hair || 'orange'), M.parts.hair[0], M.parts.hair[1]);
    if (o.clip) { const c = part('girl', 'clip'); ctx.drawImage(c.img, c.x, c.y); }
  } else ctx.drawImage(base, 0, 0);
  // mouth
  const open = clamp(F.mouth ?? 0, 0, 1.2) * R.open;
  if (open > 0.6) drawMouth(ctx, key, M, open);
  // eyes
  const eyes = key === 'girl' ? [part('girl', 'eye0'), part('girl', 'eye1')] : [part(key, 'eye0'), part(key, 'eye1')];
  const es = F.eye ?? 1, lid = clamp(F.lid ?? 0, 0, 1), gl = key === 'girl', lk0 = clamp(F.look?.[0] ?? 0, -1, 1), lk1 = clamp(F.look?.[1] ?? 0, -1, 1);
  const lx = lk0 * (gl ? 3 : 7), ly = lk1 * (gl ? 3 : 8);
  const big = STYLE.bigEyes && key === 'cody';
  eyes.forEach((e, i) => {
    if (big) return bigEye(ctx, i, F, M);
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    if (F.blink) {
      ctx.save(); ctx.strokeStyle = key === 'girl' ? '#140a0a' : '#2a1a14'; ctx.lineCap = 'round';
      if (key === 'girl') { ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(e.x + 8, cy - 2); ctx.quadraticCurveTo(cx, cy + 16, e.x + e.w - 8, cy - 2); ctx.stroke(); }
      else { const r = e.w / 2 - 3; ctx.lineWidth = r * 0.42; ctx.beginPath(); ctx.arc(cx, cy - r * 0.9, r * 1.35, 0.28 * Math.PI, 0.72 * Math.PI); ctx.stroke(); }
      ctx.restore(); return;
    }
    ctx.save(); ctx.translate(cx + lx, cy + ly); ctx.scale(es, es * (F.skew && i === 0 ? 1.12 : 1)); ctx.drawImage(gl ? lookEye(e.img, 'g' + i, lk0, lk1) : e.img, -e.w / 2, -e.h / 2); ctx.restore();
    if (lid > 0.02) { // upper lid = the base face pixels redrawn over the top of the eye
      const top = cy - (e.h / 2) * es - 2, hh = (e.h * es + 4) * lid;
      ctx.save(); ctx.beginPath(); ctx.rect(e.x - 10, top - 4, e.w + 20, hh + 4); ctx.clip(); ctx.drawImage(base, 0, 0);
      if (key === 'girl') ctx.drawImage(hairLayer(o.hair || 'orange'), M.parts.hair[0], M.parts.hair[1]);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = key === 'girl' ? '#1a0d0a' : 'rgba(60,30,20,0.75)'; ctx.lineWidth = key === 'girl' ? 6 : 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(e.x + (key === 'girl' ? 6 : 2), top + hh); ctx.lineTo(e.x + e.w - (key === 'girl' ? 6 : 2), top + hh); ctx.stroke(); ctx.restore();
    }
  });
  // brows
  const br = (F.brow ?? 0) * R.brow, ang = (F.ang ?? 0) * 0.45;
  if (key === 'longface') {
    const b = part('longface', 'brow0'), hw = b.w / 2;
    for (let s = 0; s < 2; s++) {
      ctx.save(); const cx = b.x + hw * (s ? 1.5 : 0.5), cy = b.y + b.h / 2;
      ctx.translate(cx, cy - br + (F.ang ?? 0) * 3); ctx.rotate(s ? -ang : ang);
      ctx.drawImage(b.img, s ? hw : 0, 0, hw, b.h, -hw / 2 - (s ? 0.5 : 0), -b.h / 2, hw + 0.5, b.h); ctx.restore();
    }
  } else if (!big) { // with the big cartoon eyes the lids carry the expression, as in the reference style
    for (let s = 0; s < 2; s++) {
      const b = part(key, 'brow' + s), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      const extra = F.skew && s === 0 ? R.brow * 0.6 : 0;
      ctx.save(); ctx.translate(cx, cy - br - extra); ctx.rotate(s ? -ang : ang); ctx.drawImage(b.img, -b.w / 2, -b.h / 2); ctx.restore();
    }
  }
  // blush
  if ((F.blush ?? 0) > 0.02) {
    const [e0, e1] = eyes; ctx.save(); ctx.globalAlpha = 0.45 * F.blush;
    for (const e of [e0, e1]) { const cx = e.x + e.w / 2, cy = e.y + e.h * (key === 'girl' ? 2.0 : 3.2); const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, key === 'girl' ? 60 : 34); g.addColorStop(0, '#ff5a6a'); g.addColorStop(1, 'rgba(255,90,106,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 70, cy - 70, 140, 140); }
    ctx.restore();
  }
}
function drawMouth(ctx, key, M, open) {
  const ll = part(key, 'lowlip'), S = M.seam, x0 = M.lipx[0], x1 = M.lipx[1], xc = (x0 + x1) / 2, hw = (x1 - x0) / 2;
  const d = (x) => open * Math.pow(Math.max(0, 1 - ((x - xc) / hw) ** 2), 0.75);
  ctx.save(); ctx.beginPath();
  const N = 28;
  for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); i ? ctx.lineTo(x, seamY(S, x)) : ctx.moveTo(x, seamY(S, x)); }
  for (let i = N; i >= 0; i--) { const x = lerp(x0, x1, i / N); ctx.lineTo(x, seamY(S, x) + d(x) + 6); }
  ctx.closePath();
  const sy = seamY(S, xc), g = ctx.createLinearGradient(0, sy, 0, sy + open);
  g.addColorStop(0, key === 'girl' ? '#2a0608' : '#1c0806'); g.addColorStop(1, key === 'girl' ? '#5a1416' : '#3c120c');
  ctx.fillStyle = g; ctx.fill(); ctx.clip();
  ell(ctx, xc, sy + open + 4, hw * 0.45, open * 0.45); ctx.fillStyle = key === 'girl' ? '#c2414c' : '#a8464a'; ctx.fill();
  if (key === 'girl') { ctx.fillStyle = '#fff8f0'; rr(ctx, xc - hw * 0.42, sy - 4, hw * 0.84, Math.min(open * 0.28, 16), 6); ctx.fill(); }
  ctx.restore();
  const SN = 48, sw = ll.w / SN;
  for (let i = 0; i < SN; i++) {
    const sx = i * sw, wx = ll.x + sx + sw / 2;
    ctx.drawImage(ll.img, sx, 0, sw + 1.2, ll.h, ll.x + sx, ll.y + d(wx), sw + 1.2, ll.h);
  }
}

// ---- girls' extra hairstyles (drawn in her hair colour; behind or around the copied head) ----
function hairBack(ctx, style, hc) {
  const [dk, md, lt] = hc, S = (p) => ink(ctx, p, md, { lw: 6, ink: shade(dk, -0.3), shadeFn: () => { ctx.fillStyle = rgba(dk, 0.35); ctx.fillRect(-400, 300, 1600, 900); } });
  if (style === 'long') S(() => smooth(ctx, [[30, 220], [-20, 520], [0, 860], [140, 900], [336, 880], [530, 900], [672, 860], [692, 520], [642, 220]]));
  if (style === 'curly') S(() => { ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, r = 380 + (i % 2) * 30; ctx.moveTo(336 + Math.cos(a) * r + 70, 330 + Math.sin(a) * r * 0.95); ctx.arc(336 + Math.cos(a) * r, 330 + Math.sin(a) * r * 0.95, 70, 0, TAU); } });
  if (style === 'bun') { S(() => ell(ctx, 336, -55, 120, 100)); }
  if (style === 'highbun') { S(() => ell(ctx, 336, -95, 130, 110)); }
  if (style === 'pony') S(() => smooth(ctx, [[560, 120], [700, 160], [790, 360], [760, 640], [700, 760], [690, 560], [640, 330], [560, 220]]));
  if (style === 'pigtails') for (const s of [-1, 1]) S(() => { const x = 336 + s * 360; smooth(ctx, [[x - s * 40, 220], [x + s * 70, 260], [x + s * 110, 470], [x + s * 60, 640], [x - s * 10, 520], [x - s * 30, 330]]); });
  if (style === 'braids') for (const s of [-1, 1]) for (let k = 0; k < 6; k++) S(() => ell(ctx, 336 + s * 300 + s * k * 4, 520 + k * 62, 46 - k * 2, 40));
}
function hairFront(ctx, style, hc) {
  const [dk, md] = hc;
  if (style === 'pigtails') for (const s of [-1, 1]) { ctx.save(); rr(ctx, 336 + s * 345 - 22, 225, 44, 40, 14); ctx.fillStyle = '#ff6fa0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (style === 'pony') { ctx.save(); rr(ctx, 590, 130, 50, 44, 14); ctx.fillStyle = '#7b5cff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  if (style === 'headband') { ctx.save(); ctx.lineWidth = 26; ctx.strokeStyle = '#ff5d73'; ctx.beginPath(); ctx.arc(336, 330, 315, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); ctx.restore(); }
  if (style === 'bun' || style === 'highbun') { ctx.save(); const y = style === 'bun' ? 18 : -18; rr(ctx, 296, y, 80, 22, 10); ctx.fillStyle = '#ffd34d'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
}

// ---- clay accessories for the men (head-local coords) ----
const NOSE = { cody: [240, 186], longface: [306, 223] }, TOP = { cody: [252, 44, 440], longface: [296, 26, 360] };
function accessory(ctx, key, a) {
  const n = NOSE[key], tp = TOP[key], M = META[key];
  if (a === 'mustache' || a === 'whiteMustache') {
    const c = a === 'mustache' ? '#4a2a18' : '#e8e4e0';
    clay(ctx, () => { ctx.beginPath(); ctx.moveTo(n[0], n[1] + 6); ctx.bezierCurveTo(n[0] - 40, n[1] - 10, n[0] - 95, n[1] + 10, n[0] - 120, n[1] + 2); ctx.bezierCurveTo(n[0] - 100, n[1] + 40, n[0] - 40, n[1] + 44, n[0], n[1] + 26); ctx.bezierCurveTo(n[0] + 40, n[1] + 44, n[0] + 100, n[1] + 40, n[0] + 120, n[1] + 2); ctx.bezierCurveTo(n[0] + 95, n[1] + 10, n[0] + 40, n[1] - 10, n[0], n[1] + 6); }, c, n[0] - 120, n[1] - 10, 240, 54);
  }
  if (a === 'beard') clay(ctx, () => smooth(ctx, [[M.lipx[0] - 30, M.seam[0][1] + 20], [M.lipx[0] - 10, M.seam[0][1] + 110], [(M.lipx[0] + M.lipx[1]) / 2, M.seam[0][1] + 150], [M.lipx[1] + 10, M.seam[0][1] + 110], [M.lipx[1] + 30, M.seam[0][1] + 20], [(M.lipx[0] + M.lipx[1]) / 2, M.seam[0][1] + 80]]), '#3b2416', M.lipx[0] - 30, M.seam[0][1], M.lipx[1] - M.lipx[0] + 60, 150);
  if (a === 'glasses' || a === 'sunglasses') {
    const E = M.eyes; ctx.save(); ctx.lineWidth = 7; ctx.strokeStyle = '#2a2018';
    for (const e of E) { ell(ctx, e[0], e[1], key === 'cody' ? 30 : 24, key === 'cody' ? 26 : 22); if (a === 'sunglasses') { ctx.fillStyle = 'rgba(15,10,25,0.92)'; ctx.fill(); } else { ctx.fillStyle = 'rgba(200,230,255,0.18)'; ctx.fill(); } ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(E[0][0] + 24, E[0][1] - 4); ctx.lineTo(E[1][0] - 24, E[1][1] - 4); ctx.stroke(); ctx.restore();
  }
  const capShape = (c, c2, brim) => {
    const w = tp[2] / 2, by = tp[1] + 78;
    clay(ctx, () => { ctx.beginPath(); ctx.ellipse(tp[0], by, w, w * 0.62, 0, Math.PI, TAU); ctx.closePath(); }, c, tp[0] - w, by - w * 0.62, w * 2, w * 0.62);
    if (brim) clay(ctx, () => ell(ctx, tp[0] + brim * w * 0.42, by + 4, w * 0.8, 22, brim * 0.04), c2, tp[0] + brim * w * 0.42 - w * 0.8, by - 18, w * 1.6, 44);
    else { ctx.save(); ctx.fillStyle = c2; rr(ctx, tp[0] - w, by - 14, w * 2, 22, 10); ctx.fill(); ctx.restore(); }
  };
  if (a === 'cap') capShape('#d8433a', '#b8322c', 1);
  if (a === 'capBack') capShape('#2f6fd0', '#2457a8', 0);
  if (a === 'securityCap') { capShape('#1d2440', '#141a30', 1); ctx.save(); ell(ctx, tp[0], tp[1] + 40, 26, 22); ctx.fillStyle = '#e6c04a'; ctx.fill(); ctx.restore(); }
  if (a === 'hardhat') { const w = tp[2] / 2 + 10, by = tp[1] + 80; clay(ctx, () => { ctx.beginPath(); ctx.ellipse(tp[0], by, w, w * 0.7, 0, Math.PI, TAU); ctx.closePath(); }, '#f2c12e', tp[0] - w, by - w * 0.7, w * 2, w * 0.7); clay(ctx, () => ell(ctx, tp[0], by + 2, w * 1.15, 22), '#e0aa1a', tp[0] - w * 1.15, by - 20, w * 2.3, 44); }
  if (a === 'flatcap') { const w = tp[2] / 2, by = tp[1] + 80; clay(ctx, () => { ctx.beginPath(); ctx.ellipse(tp[0], by, w, w * 0.45, 0, Math.PI, TAU); ctx.closePath(); }, '#6d5a48', tp[0] - w, by - w * 0.45, w * 2, w * 0.45); clay(ctx, () => ell(ctx, tp[0] + w * 0.25, by + 2, w * 0.75, 20), '#5a4838', tp[0] - w * 0.5, by - 18, w * 1.5, 40); }
  if (a === 'headset') { ctx.save(); ctx.lineWidth = 12; ctx.strokeStyle = '#222'; ctx.beginPath(); ctx.arc(tp[0], tp[1] + 190, 215, 1.05 * Math.PI, 1.95 * Math.PI); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tp[0] + 205, tp[1] + 230); ctx.quadraticCurveTo(tp[0] + 170, M.seam[0][1], (M.lipx[1] + tp[0]) / 2 + 40, M.seam[0][1] - 6); ctx.stroke(); ell(ctx, (M.lipx[1] + tp[0]) / 2 + 40, M.seam[0][1] - 6, 12, 10); ctx.fillStyle = '#333'; ctx.fill(); ctx.restore(); }
  if (a === 'beanie') { const w = tp[2] / 2, by = tp[1] + 86; clay(ctx, () => { ctx.beginPath(); ctx.ellipse(tp[0], by, w, w * 0.72, 0, Math.PI, TAU); ctx.closePath(); }, '#3b7a5a', tp[0] - w, by - w * 0.72, w * 2, w * 0.72); }
  if (a === 'spinach') { ctx.save(); ctx.fillStyle = '#2f8a2a'; const sx = (M.lipx[0] + M.lipx[1]) / 2, sy = seamY(M.seam, sx); ell(ctx, sx - 18, sy - 2, 10, 5); ctx.fill(); ell(ctx, sx + 14, sy - 1, 7, 4); ctx.fill(); ctx.restore(); }
}

// ---- clothes ----
function torsoPts(R, len = 0, flare = 0) {
  const { shY, shW, waistW, hipY } = R, hy = hipY + 16 + len, mid = (shY + hipY) / 2;
  return [[-shW * 0.3, shY - 8], [-shW * 0.86, shY - 2], [-shW, shY + 30], [-shW * 0.94, mid - 20], [-waistW - flare * 0.3, hipY - 20], [-waistW - flare, hy], [waistW + flare, hy], [waistW + flare * 0.3, hipY - 20], [shW * 0.94, mid - 20], [shW, shY + 30], [shW * 0.86, shY - 2], [shW * 0.3, shY - 8]];
}
function fillShape(ctx, mode, path, c, bx, by, bw, bh, o = {}) { if (mode === 'clay') clay(ctx, path, c, bx, by, bw, bh, o); else ink(ctx, path, c, { lw: 6, shadeFn: o.shadeFn || (() => { ctx.fillStyle = rgba(shade(c, -0.5), 0.18); ctx.fillRect(bx + bw * 0.55, by - 10, bw, bh + 40); }) }); }
function line(ctx, mode, pts, c, w) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); }

function drawTorso(ctx, R, top, mode, skin) {
  const { shY, shW, waistW, hipY, neckW } = R, T = top || { t: 'tee', c: '#ffffff' }, c = T.c;
  const long = { dress: 170, robe: 260, coat: 120 }[T.t] || 0, flare = { dress: 70, robe: 30, coat: 20 }[T.t] || 0;
  const bx = -shW - 10, by = shY - 20, bw = shW * 2 + 20, bh = hipY - shY + 40 + long;
  if (T.t === 'hoodie') fillShape(ctx, mode, () => ell(ctx, 0, shY - 4, neckW * 2.4, 46), shade(c, -0.12), -neckW * 2.4, shY - 50, neckW * 4.8, 92);
  fillShape(ctx, mode, () => smooth(ctx, torsoPts(R, long, flare)), c, bx, by, bw, bh);
  const hy = hipY + 16 + long;
  if (T.t === 'plaid' || T.pattern === 'plaid') { ctx.save(); smooth(ctx, torsoPts(R, long, flare)); ctx.clip(); ctx.globalAlpha = 0.28; ctx.strokeStyle = T.c2 || '#2a1a40'; ctx.lineWidth = 12; for (let x = -shW; x <= shW; x += 46) { ctx.beginPath(); ctx.moveTo(x, shY - 30); ctx.lineTo(x, hy + 10); ctx.stroke(); } for (let y = shY; y <= hy; y += 46) { ctx.beginPath(); ctx.moveTo(-shW - 20, y); ctx.lineTo(shW + 20, y); ctx.stroke(); } ctx.restore(); }
  if (T.t === 'stripes' || T.pattern === 'stripes') { ctx.save(); smooth(ctx, torsoPts(R, long, flare)); ctx.clip(); ctx.fillStyle = T.c2 || '#fff4d8'; for (let y = shY + 90; y < hy; y += 70) ctx.fillRect(-shW - 20, y, shW * 2 + 40, 16); ctx.restore(); }
  if (T.t === 'sweater') { // ribbed hem + collar
    fillShape(ctx, mode, () => rr(ctx, -waistW - 4, hy - 30, waistW * 2 + 8, 32, 14), shade(c, -0.12), -waistW, hy - 30, waistW * 2, 32, { grain: false });
    ctx.save(); ctx.strokeStyle = rgba(shade(c, -0.45), 0.35); ctx.lineWidth = 3; for (let x = -waistW + 10; x < waistW; x += 13) { ctx.beginPath(); ctx.moveTo(x, hy - 26); ctx.lineTo(x, hy - 2); ctx.stroke(); } ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.12; ctx.strokeStyle = shade(c, -0.5); ctx.lineWidth = 3; for (let x = -shW * 0.6; x <= shW * 0.6; x += 26) { ctx.beginPath(); ctx.moveTo(x, shY + 40); ctx.lineTo(x * 0.9, hy - 34); ctx.stroke(); } ctx.restore();
  }
  if (T.t === 'shirt' || T.t === 'plaid' || T.t === 'uniform' || T.t === 'polo') {
    line(ctx, mode, [[0, shY + 20], [0, hy - 4]], rgba(shade(c, -0.5), 0.5), 4);
    for (let y = shY + 60; y < hy - 20; y += 52) { ctx.save(); ell(ctx, 6, y, 7, 7); ctx.fillStyle = shade(c, -0.35); ctx.fill(); ctx.restore(); }
    for (const s of [-1, 1]) fillShape(ctx, mode, () => poly(ctx, [[s * neckW * 0.2, shY + 26], [s * neckW * 1.6, shY - 10], [s * neckW * 1.4, shY + 30]]), shade(c, 0.08), s < 0 ? -neckW * 1.6 : 0, shY - 10, neckW * 1.6, 40, { grain: false });
  }
  if (T.t === 'uniform') { ctx.save(); poly(ctx, [[-shW * 0.55, shY + 70], [-shW * 0.3, shY + 70], [-shW * 0.32, shY + 110], [-shW * 0.43, shY + 122], [-shW * 0.54, shY + 110]]); ctx.fillStyle = '#e8c24a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#8a6a1a'; ctx.stroke(); ctx.restore(); }
  if (T.t === 'suit' || T.t === 'blazer' || T.t === 'cardigan' || T.t === 'coat') {
    const inner = T.inner || '#f4f0ea';
    fillShape(ctx, mode, () => poly(ctx, [[-neckW * 1.1, shY - 6], [neckW * 1.1, shY - 6], [neckW * 0.3, shY + (hipY - shY) * 0.55], [-neckW * 0.3, shY + (hipY - shY) * 0.55]]), inner, -neckW * 1.1, shY - 6, neckW * 2.2, (hipY - shY) * 0.55, { grain: false });
    if (T.tie) fillShape(ctx, mode, () => poly(ctx, [[-10, shY + 8], [10, shY + 8], [18, shY + 120], [0, shY + 150], [-18, shY + 120]]), T.tie, -18, shY + 8, 36, 142, { grain: false });
    for (const s of [-1, 1]) fillShape(ctx, mode, () => poly(ctx, [[s * neckW * 1.15, shY - 10], [s * neckW * 0.25, shY + (hipY - shY) * 0.58], [s * neckW * 1.9, shY + 70], [s * neckW * 2.0, shY + 20]]), shade(c, 0.1), s < 0 ? -neckW * 2 : 0, shY - 10, neckW * 2, (hipY - shY) * 0.6, { grain: false });
    if (T.bow) { ctx.save(); ctx.fillStyle = T.bow; poly(ctx, [[0, shY + 14], [-30, shY - 2], [-30, shY + 30]]); ctx.fill(); poly(ctx, [[0, shY + 14], [30, shY - 2], [30, shY + 30]]); ctx.fill(); ell(ctx, 0, shY + 14, 9, 9); ctx.fill(); ctx.restore(); }
    if (T.sparkle) { ctx.save(); smooth(ctx, torsoPts(R, long, flare)); ctx.clip(); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.25 + hash(i) * 0.5})`; ell(ctx, -shW + hash(i * 3.1) * shW * 2, shY + hash(i * 7.7) * (hipY - shY + long), 3, 3); ctx.fill(); } ctx.restore(); }
  }
  if (T.t === 'hoodie') { fillShape(ctx, mode, () => rr(ctx, -waistW * 0.75, hipY - 92, waistW * 1.5, 82, 26), shade(c, -0.08), -waistW * 0.75, hipY - 92, waistW * 1.5, 82, { grain: false }); line(ctx, mode, [[-16, shY + 6], [-20, shY + 110]], '#f2efe8', 6); line(ctx, mode, [[16, shY + 6], [20, shY + 110]], '#f2efe8', 6); }
  if (T.t === 'hivis') { ctx.save(); smooth(ctx, torsoPts(R, long, flare)); ctx.clip(); ctx.fillStyle = '#e8eef2'; ctx.fillRect(-shW - 20, shY + (hipY - shY) * 0.45, shW * 2 + 40, 26); ctx.fillRect(-shW - 20, shY + (hipY - shY) * 0.72, shW * 2 + 40, 26); ctx.restore(); }
  if (T.t === 'robe') { line(ctx, mode, [[-waistW, hipY - 60], [waistW, hipY - 50]], shade(c, -0.3), 18); line(ctx, mode, [[-neckW * 0.9, shY - 4], [neckW * 0.3, hipY - 50]], shade(c, -0.25), 6); }
  if (T.t === 'dress') { line(ctx, mode, [[-waistW + 6, hipY - 20], [waistW - 6, hipY - 20]], shade(c, -0.25), 12); }
  if (T.apron) { fillShape(ctx, mode, () => rr(ctx, -waistW * 0.78, shY + 50, waistW * 1.56, hipY - shY + 70, 30), T.apron, -waistW * 0.78, shY + 50, waistW * 1.56, hipY - shY + 70, { grain: false }); line(ctx, mode, [[-waistW * 0.6, shY + 54], [-neckW * 0.9, shY - 4]], T.apron, 10); line(ctx, mode, [[waistW * 0.6, shY + 54], [neckW * 0.9, shY - 4]], T.apron, 10); ctx.save(); rr(ctx, -waistW * 0.4, hipY - 40, waistW * 0.8, 50, 12); ctx.strokeStyle = rgba(shade(T.apron, -0.5), 0.5); ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  if (T.overalls) { fillShape(ctx, mode, () => rr(ctx, -waistW * 0.7, shY + 90, waistW * 1.4, hipY - shY - 60, 18), T.overalls, -waistW * 0.7, shY + 90, waistW * 1.4, hipY - shY, { grain: false }); line(ctx, mode, [[-waistW * 0.55, shY + 96], [-shW * 0.55, shY + 4]], T.overalls, 18); line(ctx, mode, [[waistW * 0.55, shY + 96], [shW * 0.55, shY + 4]], T.overalls, 18); for (const s of [-1, 1]) { ctx.save(); ell(ctx, s * waistW * 0.55, shY + 102, 9, 9); ctx.fillStyle = '#f2d36b'; ctx.fill(); ctx.restore(); } }
  if (T.print === 'heart') { ctx.save(); ctx.fillStyle = T.c2 || '#ff5d8a'; const y = shY + 120; ctx.beginPath(); ctx.moveTo(0, y + 30); ctx.bezierCurveTo(-60, y - 10, -30, y - 50, 0, y - 18); ctx.bezierCurveTo(30, y - 50, 60, y - 10, 0, y + 30); ctx.fill(); ctx.restore(); }
  if (T.print === 'star') { ctx.save(); ctx.fillStyle = T.c2 || '#ffd34d'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 50; ctx.lineTo(Math.cos(a) * r, shY + 130 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  if (T.badge) { ctx.save(); rr(ctx, shW * 0.25, shY + 70, 70, 46, 8); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#d33'; ctx.fillRect(shW * 0.25, shY + 70, 70, 12); ctx.restore(); }
  // collar opening for crew necks
  if (['sweater', 'tee', 'hoodie', 'dress', 'hivis'].includes(T.t)) fillShape(ctx, mode, () => { ctx.beginPath(); ctx.ellipse(0, shY - 4, neckW * 1.25, 22, 0, 0, TAU); ctx.ellipse(0, shY - 8, neckW * 0.92, 13, 0, 0, TAU, true); }, shade(c, T.t === 'sweater' ? -0.1 : -0.05), -neckW * 1.25, shY - 26, neckW * 2.5, 44, { grain: false });
}
function drawNeck(ctx, R, mode) {
  const [lt, md, dk] = R.skin, y0 = R.neckY - 40, y1 = R.shY + 6, w = R.neckW;
  ctx.save(); rr(ctx, -w, y0, w * 2, y1 - y0, w * 0.6);
  const g = ctx.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, lt); g.addColorStop(0.5, md); g.addColorStop(1, dk);
  ctx.fillStyle = g; ctx.fill();
  const g2 = ctx.createLinearGradient(0, y0, 0, y1); g2.addColorStop(0, 'rgba(40,15,10,0.55)'); g2.addColorStop(0.55, 'rgba(40,15,10,0.12)'); g2.addColorStop(1, 'rgba(40,15,10,0.2)');
  ctx.fillStyle = g2; ctx.fill();
  if (mode === 'ink') { ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); }
  ctx.restore();
}
function drawLeg(ctx, R, mode, side, L, bottom, shoe, skin) {
  const hx = side * R.hipW * 0.55, hy = R.hipY - 10;
  const kx = hx + Math.sin(L[0]) * side * R.thigh * (L[2] ?? 1), ky = hy + Math.cos(L[0]) * R.thigh * (L[2] ?? 1);
  const ax = kx + Math.sin(L[1]) * side * R.shin, ay = ky + Math.cos(L[1]) * R.shin;
  return legSegs(ctx, R, mode, side, hx, hy, kx, ky, ax, ay, bottom, shoe);
}
// sitting on the ground with the knees drawn up (front view): the shins rise in front of the body
function kneesUp(ctx, R, mode, side, bottom, shoe) {
  const hx = side * R.hipW * 0.5, hy = R.hipY - 6, kx = side * R.hipW * 0.98, ky = R.hipY - R.thigh * 0.62, ax = side * R.hipW * 0.8, ay = R.hipY + 2;
  legSegs(ctx, R, mode, side, hx, hy, kx, ky, ax, ay, bottom, shoe);
  kneeShine(ctx, kx, ky, R, bottom);
}
// kneeling, seen from the front: the thighs reach the ground and the shins go back out of sight
function kneelLeg(ctx, R, mode, side, bottom) {
  const B = bottom || { t: 'jeans', c: '#1f2c57' }, [r0, r1] = R.legR, hx = side * R.hipW * 0.55, hy = R.hipY - 10, kx = hx + side * 8, ky = hy + R.thigh * 0.98;
  const bare = B.t === 'shorts' || B.t === 'skirt' || B.t === 'none', c = bare ? R.skin[1] : B.c;
  const cap = (x0, y0, x1, y1, a, b, cc) => (mode === 'clay' ? clayCap(ctx, x0, y0, x1, y1, a, b, cc) : inkCap(ctx, x0, y0, x1, y1, a, b, cc));
  cap(hx, hy, kx, ky, r0 * (bare ? 0.82 : 1), r1 * (bare ? 0.82 : 1), c);
  if (B.t === 'shorts') cap(hx, hy - 4, lerp(hx, kx, 0.55), lerp(hy, ky, 0.55), r0 * 1.08, r0 * 1.02, B.c);
  kneeShine(ctx, kx, ky, R, bottom);
}
// seated on a chair, bed or bench: the thighs point at the camera, so the knees read as round caps over the lap
function kneeCap(ctx, R, side, L, bottom) {
  const hx = side * R.hipW * 0.55, hy = R.hipY - 10, kx = hx + Math.sin(L[0]) * side * R.thigh * (L[2] ?? 1), ky = hy + Math.cos(L[0]) * R.thigh * (L[2] ?? 1);
  kneeShine(ctx, kx, ky, R, bottom);
}
function kneeShine(ctx, kx, ky, R, bottom) {
  const B = bottom || { t: 'jeans', c: '#1f2c57' }, bare = B.t === 'shorts' || B.t === 'skirt' || B.t === 'none', c = bare ? R.skin[1] : B.c, r = R.legR[0] * 1.08;
  ctx.save(); ctx.beginPath(); ctx.ellipse(kx, ky, r, r * 0.86, 0, 0, TAU); const g = ctx.createRadialGradient(kx - r * 0.3, ky - r * 0.35, 1, kx, ky, r); g.addColorStop(0, shade(c, 0.28)); g.addColorStop(0.6, c); g.addColorStop(1, shade(c, -0.25)); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = rgba('#2a1420', 0.45); ctx.stroke(); ctx.restore();
}
function legSegs(ctx, R, mode, side, hx, hy, kx, ky, ax, ay, bottom, shoe, foot) {
  const B = bottom || { t: 'jeans', c: '#1f2c57' }, [r0, r1] = R.legR;
  const cap = (x0, y0, x1, y1, a, b, c) => (mode === 'clay' ? clayCap(ctx, x0, y0, x1, y1, a, b, c) : inkCap(ctx, x0, y0, x1, y1, a, b, c));
  const skinC = R.skin[1];
  if (B.t === 'shorts' || B.t === 'skirt' || B.t === 'none') {
    cap(hx, hy, kx, ky, r0 * 0.82, r1 * 0.82, skinC); cap(kx, ky, ax, ay, r1 * 0.82, r1 * 0.75, skinC);
    if (B.t === 'shorts') cap(hx, hy - 4, lerp(hx, kx, 0.55), lerp(hy, ky, 0.55), r0 * 1.08, r0 * 1.02, B.c);
    if (B.socks) cap(lerp(kx, ax, 0.6), lerp(ky, ay, 0.6), ax, ay, r1 * 0.8, r1 * 0.78, B.socks);
  } else {
    cap(hx, hy - 6, kx, ky, r0, r1 * 1.02, B.c); cap(kx, ky, ax, ay, r1 * 1.02, r1 * 1.05, B.c);
    if (B.t === 'jeans') {
      // outer seam, offset from the bone toward the leg's outside (or its front while striding)
      const off = (x0, y0, x1, y1, r) => { const a = Math.atan2(y1 - y0, x1 - x0); let nx = -Math.sin(a), ny = Math.cos(a); const want = foot ? foot.dir || side : side; if (nx * want < 0) { nx = -nx; ny = -ny; } return [nx * r * 0.55, ny * r * 0.55]; };
      const [o1x, o1y] = off(hx, hy, kx, ky, r0), [o2x, o2y] = off(kx, ky, ax, ay, r1);
      ctx.save(); ctx.strokeStyle = rgba('#c9a45a', 0.55); ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(hx + o1x, hy + o1y); ctx.lineTo(kx + (o1x + o2x) / 2, ky + (o1y + o2y) / 2); ctx.lineTo(ax + o2x, ay + o2y - 10); ctx.stroke(); ctx.restore();
    }
  }
  drawShoe(ctx, mode, side, ax, ay, R, shoe, foot);
  return [ax, ay];
}
// two-bone IK: knee bends toward `dir` (forward); dir 0 = facing camera (straight, foreshortened)
function ik(hx, hy, fx, fy, L1, L2, dir) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy);
  const mx = (L1 + L2) * 0.999;
  if (d > mx) { const k = mx / d; dx *= k; dy *= k; d = mx; fx = hx + dx; fy = hy + dy; }
  if (!dir) { const k = L1 / (L1 + L2); return [hx + dx * k, hy + dy * k, fx, fy]; }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  let px = -dy / d, py = dx / d; if (px * dir < 0) { px = -px; py = -py; }
  return [hx + (dx * a) / d + px * h, hy + (dy * a) / d + py * h, fx, fy];
}
const sstep = (u) => u * u * (3 - 2 * u);
// Walk / run cycle in the rig's own pixel units, modelled on the reference: planted feet, heel strike and toe-off,
// knees that bend, the body dipping on each contact, a forward lean, and arms swinging against the legs.
export function walkPose(R, st, s) {
  const W_ = st.walk, run = !!W_.run, L = R.thigh + R.shin;
  const vLoc = Math.max(1, W_.v / Math.max(s, 1e-3));
  const beta = run ? 0.38 : 0.62;
  const T = clamp(((run ? 1.05 : 0.68) * L) / (vLoc * beta), run ? 0.5 : 0.82, run ? 0.72 : 1.25);
  const S = Math.min(vLoc * beta * T, L * (run ? 1.35 : 1.05));
  const c = (W_.u / T) % 1;
  const w = clamp(Math.min(W_.u / 0.18, (W_.dur + 0.18 - W_.u) / 0.22, 1));
  const dir = W_.dir, front = dir === 0;
  const hy0 = R.hipY - 10;
  // hip height: lowest at double support, highest at mid-stance (walk) / in flight (run)
  const drop = run ? L * (0.07 - 0.05 * Math.cos(TAU * 2 * (c - beta / 2 - 0.25))) : L * (0.045 - 0.026 * Math.cos(TAU * 2 * (c - beta / 2)));
  const legs = [], feet = [];
  for (const side of [-1, 1]) {
    const near = front ? side < 0 : side === -dir;
    const psi = (c + (near ? 0 : 0.5)) % 1;
    const hxStand = side * R.hipW * 0.55, hx = front ? hxStand : lerp(hxStand, side * R.hipW * 0.2, w);
    const hy = hy0 + drop * w;
    let fwd, lift, pitch;
    if (psi < beta) { const u = psi / beta; fwd = lerp(0.5, -0.5, u); lift = 0; pitch = u < 0.15 ? lerp(-0.3, 0, u / 0.15) : u > 0.7 ? lerp(0, 0.55, (u - 0.7) / 0.3) : 0; }
    else { const u = (psi - beta) / (1 - beta); fwd = lerp(-0.5, 0.5, sstep(u)); lift = Math.sin(Math.PI * u) * (run ? 0.32 : 0.13) * L + (run ? Math.max(0, Math.sin(Math.PI * u * 1.6)) * 0.18 * L : 0); pitch = lerp(0.5, -0.3, sstep(u)); }
    const heel = Math.max(0, pitch) * R.legR[1] * 0.9;
    let fx, fy;
    if (front) { fx = hxStand; fy = hy0 + L - lift * 0.9 * w - heel * w; }
    else { fx = lerp(hxStand, hx + dir * fwd * S, w); fy = hy0 + L - (lift + heel) * w; }
    const [kx, ky, ax, ay] = ik(hx, hy, fx, fy, R.thigh, R.shin, front ? 0 : dir);
    legs.push({ side, near, hx, hy, kx, ky, ax, ay, foot: { dir: front ? 0 : dir, pitch: pitch * w, w: front ? 0 : w } });
    feet.push(fwd);
  }
  // arms: each swings opposite to the leg on its own side
  const A = run ? 0.75 : 0.42, arms = [];
  for (const [i, side] of [[0, -1], [1, 1]]) {
    const leg = legs.find((l) => l.side === side), psi = (c + (leg.near ? 0 : 0.5)) % 1;
    let sw = -A * Math.cos(TAU * (psi - (run ? 0.12 : 0.08)));
    // a frontal torso seen in 3/4: the near arm swings mostly back (not across the belly), the far one mostly forward
    if (!front) sw = leg.near ? (sw > 0 ? sw * 0.35 : sw * 1.1) : (sw < 0 ? sw * 0.5 : sw * 1.05);
    if (front) { arms[i] = [0.06 + sw * 0.12, 0.1 + Math.max(0, -sw) * 0.5]; continue; }
    const a0 = side * dir * sw, bend = run ? 1.45 : 0.12 + 0.5 * Math.max(0, sw / A);
    arms[i] = [a0, a0 + side * dir * bend];
  }
  const lean = front ? 0 : dir * (run ? 0.13 : 0.045) * w;
  const tilt = (front ? 0.03 : 0.022) * Math.sin(TAU * c * 2) * w;
  const sway = front ? Math.sin(TAU * c) * R.hipW * 0.12 * w : 0;
  return { legs, arms, w, drop: drop * w, lean, tilt, sway, farSide: front ? 0 : dir };
}
function drawShoe(ctx, mode, side, x, y, R, S, foot) {
  S = S || { t: 'sneaker', c: '#f3f1ee' };
  const fw = foot ? foot.w : 0, dir = foot ? foot.dir : 0;
  const c = side < 0 && S.left ? S.left : S.c, w = R.legR[1] * 1.45, h = R.legR[1] * 1.05, sx = x + side * 8 * (1 - fw) + dir * w * 0.35 * fw, sy = y + 6;
  ctx.save();
  if (fw > 0 && dir) { ctx.translate(x, y); ctx.rotate(foot.pitch * dir); ctx.translate(-x, -y); }
  // seen from the side the shoe is longer toward the toe
  const tf = 1 + 0.45 * fw, xa = dir >= 0 ? sx - w : sx - w * tf, xb = dir >= 0 ? sx + w * tf : sx + w;
  const path = () => { ctx.beginPath(); ctx.moveTo(xa, sy + h * 0.55); ctx.bezierCurveTo(xa, sy - h * 0.9, xb, sy - h * 0.9, xb, sy + h * 0.55); ctx.closePath(); };
  if (mode === 'clay') clay(ctx, path, c, xa, sy - h, xb - xa, h * 1.6, { lo: 0.25 }); else ink(ctx, path, c, { lw: 5 });
  ctx.fillStyle = S.sole || (S.t === 'boot' ? '#3a2416' : '#d8d2cc'); rr(ctx, xa - 2, sy + h * 0.4, xb - xa + 4, h * 0.32, 6); ctx.fill();
  if (S.t === 'sneaker') { const mx = (xa + xb) / 2 + dir * w * 0.12 * fw; ctx.strokeStyle = S.c2 || '#8a7ab8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx - w * 0.7, sy + h * 0.1); ctx.quadraticCurveTo(mx, sy - h * 0.25, mx + w * 0.7, sy + h * 0.1); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(mx - 8, sy - h * 0.45 + i * 8 + 8); ctx.lineTo(mx + 8, sy - h * 0.45 + i * 8 + 8); ctx.stroke(); } }
  ctx.restore();
}
function drawArm(ctx, R, mode, side, A, top, key, handImg, hold, out, xf) {
  const sx = side * (R.shW - R.armR[0] * 0.55), sy = R.shY + R.armR[0] * 0.9;
  const ex = sx + Math.sin(A[0]) * side * R.up, ey = sy + Math.cos(A[0]) * R.up;
  const wx = ex + Math.sin(A[1]) * side * R.lo, wy = ey + Math.cos(A[1]) * R.lo;
  const T = top || { t: 'tee', c: '#fff' }, c = T.c, sleeve = T.sleeve || ({ tee: 'short', polo: 'short', dress: 'short', hivis: 'long', uniform: 'short' }[T.t] || 'long');
  const [r0, r1] = R.armR, skinC = R.skin[1];
  const cap = (x0, y0, x1, y1, a, b, col) => (mode === 'clay' ? clayCap(ctx, x0, y0, x1, y1, a, b, col) : inkCap(ctx, x0, y0, x1, y1, a, b, col));
  const sc = T.sleeveC || c;
  if (sleeve === 'long') { cap(sx, sy, ex, ey, r0, r1 * 1.05, sc); cap(ex, ey, wx, wy, r1 * 1.05, r1, sc); }
  else { cap(sx, sy, ex, ey, r0 * 0.78, r1 * 0.85, skinC); cap(ex, ey, wx, wy, r1 * 0.85, r1 * 0.78, skinC); cap(sx, sy, lerp(sx, ex, 0.55), lerp(sy, ey, 0.55), r0 * 1.1, r0 * 1.02, sc); }
  if (sleeve === 'long' && T.t === 'sweater') { const ux = wx - Math.sin(A[1]) * side * 16, uy = wy - Math.cos(A[1]) * 16; cap(ux, uy, wx, wy, r1 * 1.08, r1 * 1.08, shade(sc, -0.12)); }
  // the hand (reference pixels); mirrored for the other side
  const rot = -A[1] * side, M = META[key === 'girl' ? 'girl' : key];
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(rot); if (side < 0) ctx.scale(-1, 1);
  const hs = R.handS || 1; ctx.scale(hs, hs);
  ctx.drawImage(handImg, -M.wrist[0], -M.wrist[1] - 10);
  if (hold) { ctx.save(); if (side < 0) ctx.scale(-1, 1); hold(ctx); ctx.restore(); }
  ctx.restore();
  if (out && xf) out[side < 0 ? 'wL' : 'wR'] = xf(wx, wy);
  return [wx, wy];
}

// ---- main entry: draw a cast member at a state ----
// ch = cast spec, st = { x, y, s, flip, arms, legs, lean, tilt, bob, squash, face, blink, hold:{L,R}, t }
export function drawChar(ctx, ch, st) {
  const key = ch.head, R = RIG[ch.kid ? 'kid' : key], mode = R.kind, M = META[key];
  const s = (st.s ?? 0.6) * R.scale, flip = st.flip ? -1 : 1;
  ctx.save(); ctx.translate(st.x, st.y);
  // contact shadow
  ctx.save(); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 170 * s); g.addColorStop(0, 'rgba(20,8,30,0.38)'); g.addColorStop(1, 'rgba(20,8,30,0)'); ctx.fillStyle = g; ctx.scale(1, 0.22); ctx.beginPath(); ctx.arc(0, 0, 170 * s, 0, TAU); ctx.fill(); ctx.restore();
  ctx.scale(s * flip, s * (1 + (st.squash ?? 0)));
  const WP = st.walk ? walkPose(R, st, s) : null;
  const gsit = (st.sit ?? 0) > 1.5; // sitting on the ground, knees up
  const sitDrop = gsit ? -R.hipY * 0.94 : (st.sit ?? 0) * R.thigh * 0.85;
  const kneel = st.kneel ?? 0;
  const knl = kneel > 0.5 && !WP && !gsit; // kneeling, front view: knees on the ground, shins hidden behind
  ctx.translate(WP ? WP.sway : 0, (st.bob ?? 0) * (WP ? 1 - WP.w : 1) + sitDrop + (knl ? kneel * (-(R.hipY - 10) - R.thigh * 0.98) : kneel * R.shin * 0.8));
  // legs (sitting: thighs foreshortened toward camera)
  const legs = st.legs || [[0, 0], [0, 0]];
  const sit = gsit ? 0 : st.sit ?? 0;
  const Lpose = (i) => { const l = legs[i]; return [l[0] + sit * 0.16, l[1] - sit * 0.1, 1 - sit * 0.72 - kneel * 0.5]; };
  const out = st.out || {};
  const outfit = ch.outfit || {};
  if (WP) { // far leg first, then the near one
    for (const l of [...WP.legs].sort((p, q) => p.near - q.near)) legSegs(ctx, R, mode, l.side, l.hx, l.hy, l.kx, l.ky, l.ax, l.ay, outfit.bottom, outfit.shoes, l.foot);
    ctx.translate(0, WP.drop);
  } else if (knl) for (const i of [0, 1]) kneelLeg(ctx, R, mode, i ? 1 : -1, outfit.bottom);
  else if (!gsit) for (const i of [0, 1]) { ctx.save(); const lift = st.lift ? st.lift[i] : 0; ctx.translate(0, -lift); drawLeg(ctx, R, mode, i ? 1 : -1, Lpose(i), outfit.bottom, outfit.shoes); ctx.restore(); }
  // lean pivots around hips
  const lean = (st.lean ?? 0) + (WP ? WP.lean : 0);
  ctx.save(); ctx.translate(0, R.hipY); ctx.rotate(lean); ctx.translate(0, -R.hipY);
  const hc = hairColors(ch.hair?.color);
  // back hair (girls)
  const pitch = clamp(st.pitch ?? 0, -1, 1), headXf = () => { ctx.translate(0, R.neckY + (st.headY ?? 0) + (pitch > 0 ? pitch * 12 : pitch * 16)); ctx.rotate((st.tilt ?? 0) + (WP ? WP.tilt : 0)); };
  if (key === 'girl' && ch.hair?.style) { ctx.save(); headXf(); ctx.translate(-M.chin[0], -M.chin[1]); hairBack(ctx, ch.hair.style, hc); ctx.restore(); }
  let arms = st.arms || POSE.stand.arms;
  if (WP && !st.keepArms) arms = arms.map((A, i) => [lerp(A[0], WP.arms[i][0], WP.w), lerp(A[1], WP.arms[i][1], WP.w)]);
  const handImg = IMG[`${key}_hand`];
  const xf = (px, py) => { const m = ctx.getTransform(); return [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f]; };
  // while striding, the far arm passes behind the body
  const farI = WP && WP.farSide && WP.w > 0.5 ? (WP.farSide > 0 ? 1 : 0) : -1;
  if (farI >= 0) drawArm(ctx, R, mode, farI ? 1 : -1, arms[farI], outfit.top, key, handImg, st.hold ? st.hold[farI ? 'R' : 'L'] : null, out, xf);
  drawNeck(ctx, R, mode);
  drawTorso(ctx, R, outfit.top, mode, R.skin);
  if (gsit) for (const i of [0, 1]) kneesUp(ctx, R, mode, i ? 1 : -1, outfit.bottom, outfit.shoes);
  else if (sit > 0.5 && !WP) for (const i of [0, 1]) kneeCap(ctx, R, i ? 1 : -1, Lpose(i), outfit.bottom);
  const late = [];
  for (const i of [0, 1]) {
    if (i === farI) continue;
    const side = i ? 1 : -1, A = arms[i];
    const up = Math.cos(A[0]) * R.up + Math.cos(A[1]) * R.lo < -(R.shY - R.neckY) - 40;
    const hold = st.hold ? st.hold[i ? 'R' : 'L'] : null;
    if (up) late.push(() => drawArm(ctx, R, mode, side, A, outfit.top, key, handImg, hold, out, xf));
    else drawArm(ctx, R, mode, side, A, outfit.top, key, handImg, hold, out, xf);
  }
  // head
  ctx.save(); headXf(); ctx.translate(-M.chin[0], -M.chin[1]);
  out.head = xf(M.chin[0], M.chin[1] - 220);
  const F = { ...(st.face || {}), blink: st.blink };
  headBlock(ctx, key, ch, st, F, hc);
  ctx.restore();
  for (const f of late) f();
  ctx.restore();
  ctx.restore();
  return out;
}
// ---- the head with its turn: everything that belongs to the face is composed at screen resolution, then slid sideways ----
const HATS = new Set(['cap', 'capBack', 'securityCap', 'hardhat', 'beanie', 'flatcap', 'headset']);
const MX = 200, MY = 230, MB = 90, RS = [0.25, 0.35, 0.5, 0.7, 1, 1.3, 1.6];
function faceLayers(c, key, ch, st, F, hc) {
  drawHead(c, key, F, { hair: ch.hair?.color, clip: ch.hair?.clip });
  if (key === 'girl' && ch.hair?.style) hairFront(c, ch.hair.style, hc);
  for (const a of [...(ch.acc || []), ...(st.headAcc || [])]) if (!HATS.has(a)) accessory(c, key, a);
  faceFx(c, key, META[key], F, st.t ?? 0, 'in');
}
function hats(c, key, ch, st) { for (const a of [...(ch.acc || []), ...(st.headAcc || [])]) if (HATS.has(a)) accessory(c, key, a); }
let SCRATCH = {};
function headBlock(ctx, key, ch, st, F, hc) {
  const M = META[key], turn = clamp(st.turn ?? 0, -1, 1), pitch = clamp(st.pitch ?? 0, -1, 1), t = st.t ?? 0;
  if (Math.abs(turn) < 0.012 && Math.abs(pitch) < 0.012) { faceLayers(ctx, key, ch, st, F, hc); hats(ctx, key, ch, st); faceFx(ctx, key, M, F, t, 'out'); return; }
  const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b) * 1.08, rs = RS.find((r) => r >= sc) ?? RS[RS.length - 1];
  const base = IMG[`${key}_head`], w = Math.ceil((base.width + 2 * MX) * rs), h = Math.ceil((base.height + MY + MB) * rs);
  const r2 = (v) => (v === undefined ? '' : Math.round(v * 100));
  const anim = (F.sweat ?? 0) > 0.05 || (F.tear ?? 0) > 0.05;
  const sig = anim ? null : [key, rs, Math.round(turn * 100), Math.round(pitch * 100), ch.hair?.color, ch.hair?.clip ? 1 : 0, ch.hair?.style, (ch.acc || []).join(','), (st.headAcc || []).join(','),
    r2(F.brow), r2(F.ang), r2(F.eye), r2(F.lid), r2(F.mouth), r2(F.blush), F.skew ? 1 : 0, F.blink ? 1 : 0, F.closed ? 1 : 0, F.look ? F.look.map(r2).join('/') : ''].join('|');
  let hit = cacheGet(sig);
  if (!hit) {
    const cv = sig ? canvasFor(w, h) : (SCRATCH[w + 'x' + h] ||= mk(w, h)), c = cv.getContext('2d', { willReadFrequently: true });
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(rs, 0, 0, rs, MX * rs, MY * rs);
    faceLayers(c, key, ch, st, F, hc);
    c.setTransform(1, 0, 0, 1, 0, 0);
    const S = silOf(key), y0 = Math.floor(MY * rs), y1 = Math.min(h, Math.ceil((MY + base.height) * rs)), id = c.getImageData(0, y0, w, y1 - y0);
    const rowOf = (r) => Math.min(S.h - 1, Math.max(0, Math.round((r + y0) / rs - MY)));
    if (Math.abs(turn) >= 0.005) warpRows(id, turn * 0.48, (r) => (S.xc[rowOf(r)] + MX) * rs, (r) => S.hw[rowOf(r)] * rs);
    if (Math.abs(pitch) >= 0.005) { const colOf = (x) => Math.min(S.w - 1, Math.max(0, Math.round(x / rs - MX))); warpCols(id, pitch * 0.3, (x) => (S.yc[colOf(x)] + MY) * rs - y0, (x) => S.hh[colOf(x)] * rs, Math.floor(MX * rs), Math.ceil((MX + S.w) * rs)); }
    c.putImageData(id, 0, y0);
    hit = { cv }; cachePut(sig, hit);
  }
  ctx.drawImage(hit.cv, 0, 0, w, h, -MX, -MY, w / rs, h / rs);
  // hats ride along as a whole
  ctx.save(); ctx.translate(turn * base.width * 0.09, pitch * base.height * 0.04); hats(ctx, key, ch, st); ctx.restore();
  faceFx(ctx, key, M, F, t, 'out');
}
function faceFx(ctx, key, M, F, t, part = 'all') {
  const W = IMG[`${key}_head`].width, top = key === 'girl' ? 80 : 60;
  if (part === 'out') F = { mark: F.mark }; else if (part === 'in') F = { ...F, mark: undefined };
  if ((F.sweat ?? 0) > 0.05) { ctx.save(); ctx.globalAlpha = clamp(F.sweat); const x = W * 0.86, y = top + 120 + ((t * 40) % 30); ctx.fillStyle = '#9fd8ff'; ctx.strokeStyle = '#2a5a8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.quadraticCurveTo(x + 22, y, x, y + 14); ctx.quadraticCurveTo(x - 22, y, x, y - 34); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if ((F.tear ?? 0) > 0.05) { ctx.save(); ctx.globalAlpha = clamp(F.tear) * 0.85; ctx.fillStyle = '#8fd0ff'; const E = key === 'girl' ? [M.eyes[0], M.eyes[1]] : M.eyes; for (const e of E) { const len = 40 + ((t * 70) % 60); rr(ctx, e[0] - 6, e[1] + 10, 12, len, 6); ctx.fill(); ell(ctx, e[0], e[1] + 14 + len, 10, 12); ctx.fill(); } ctx.restore(); }
  if (F.mark === 'anger') { ctx.save(); ctx.strokeStyle = '#e8283a'; ctx.lineWidth = 9; ctx.lineCap = 'round'; const x = W * 0.8, y = top + 30, p = 1 + 0.12 * Math.sin(t * 14); ctx.translate(x, y); ctx.scale(p, p); for (const [a, b] of [[[-26, -8], [-8, -8]], [[-8, -8], [-8, -26]], [[8, -26], [8, -8]], [[8, -8], [26, -8]], [[26, 8], [8, 8]], [[8, 8], [8, 26]], [[-8, 26], [-8, 8]], [[-8, 8], [-26, 8]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); } ctx.restore(); }
  if (F.mark === '?' || F.mark === '!') { ctx.save(); ctx.font = '900 120px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 12; ctx.strokeStyle = '#1b1030'; const y = top - 30 + Math.sin(t * 5) * 6; ctx.strokeText(F.mark, W * 0.85, y); ctx.fillStyle = F.mark === '!' ? '#ffd84a' : '#ffffff'; ctx.fillText(F.mark, W * 0.85, y); ctx.restore(); }
  if (F.mark === 'dizzy') { ctx.save(); for (let i = 0; i < 3; i++) { const a = t * 3 + (i * TAU) / 3; const x = W / 2 + Math.cos(a) * W * 0.38, y = top - 20 + Math.sin(a) * 26; ctx.fillStyle = '#ffd84a'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const aa = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 9 : 22; ctx.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r); } ctx.closePath(); ctx.fill(); } ctx.restore(); }
  if (F.mark === 'zzz') { ctx.save(); ctx.font = '900 70px Inter, sans-serif'; ctx.fillStyle = '#e8e4ff'; ctx.strokeStyle = '#1b1030'; ctx.lineWidth = 8; for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = Math.sin(p * Math.PI); const x = W * 0.85 + p * 90, y = top - p * 140; ctx.strokeText('z', x, y); ctx.fillText('z', x, y); } ctx.restore(); }
  if (F.mark === 'sparkle') { ctx.save(); for (let i = 0; i < 4; i++) { const p = (t * 1.3 + i / 4) % 1, x = W * (0.1 + 0.8 * hash(i + 3)), y = top + 40 + 200 * hash(i + 9); ctx.globalAlpha = Math.sin(p * Math.PI); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); for (let k = 0; k < 8; k++) { const aa = (k * Math.PI) / 4, r = k % 2 ? 6 : 26 * p + 6; ctx.lineTo(x + Math.cos(aa) * r, y + Math.sin(aa) * r); } ctx.fill(); } ctx.restore(); }
}
