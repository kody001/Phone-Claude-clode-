// Hand-drawn, intentionally imperfect stickmen for every character other than the mascot.
import { C, stroke, blob, wcircle, circlePts, noise, clamp, ease, strSeed, handText, FONTS, rectPts } from './core.js';
import { poseAt, elbow, keyAt } from './pose.js';

export const CHARS = {
  altman:   { skin: '#f3cba6', hair: { style: 'short', color: '#5a3d26' }, torso: { type: 'sweater', color: '#8b9bb0' }, badge: 'openai' },
  oracle:   { skin: '#efc29b', hair: { style: 'side', color: '#c9c9c9' }, torso: { type: 'suit', color: '#c74634', tie: '#6e1a12' }, badge: 'oracle' },
  softbank: { skin: '#f0c49c', hair: { style: 'bald' }, glasses: 'round', torso: { type: 'suit', color: '#3b3f46', tie: '#f2c230' }, badge: 'softbank' },
  coreweave:{ skin: '#e2a982', hair: { style: 'short', color: '#2b2b2b' }, beard: '#2b2b2b', torso: { type: 'hoodie', color: '#5b46c9' }, badge: 'coreweave' },
  jensen:   { skin: '#efc6a0', hair: { style: 'swept', color: '#4a4a4a' }, torso: { type: 'leather', color: '#1d1d1d' }, badge: 'nvidia' },
  amazon:   { skin: '#c98c5f', hair: { style: 'buzz', color: '#222' }, torso: { type: 'shirt', color: '#ff9900' }, badge: 'amazon' },
  friar:    { skin: '#f5d1b0', hair: { style: 'long', color: '#c9a063' }, torso: { type: 'blazer', color: '#26375e' } },
  sacks:    { skin: '#f1c7a1', hair: { style: 'balding', color: '#6b5a4a' }, torso: { type: 'suit', color: '#2a2f3a', tie: '#b22' }, hat: 'crown' },
  cfo:      { skin: '#f3cfae', hair: { style: 'bob', color: '#3a2a20' }, torso: { type: 'blazer', color: '#c74634' } },
  pimco:    { skin: '#eec39e', hair: { style: 'slick', color: '#222' }, torso: { type: 'suit', color: '#1f3b73', tie: '#8fd3e8' }, badge: 'pimco' },
  hsbc:     { skin: '#f0c8a4', hair: { style: 'side', color: '#7a5a3a' }, torso: { type: 'suit', color: '#555b66', tie: '#db0011' }, hat: 'tophat', badge: 'hsbc' },
  ing:      { skin: '#e8b892', hair: { style: 'curly', color: '#3b2a1e' }, torso: { type: 'suit', color: '#ff6200', tie: '#1d1d6b' }, badge: 'ing' },
  banker:   { skin: '#f0c8a4', hair: { style: 'side', color: '#555' }, torso: { type: 'suit', color: '#444b55', tie: '#2e9b3a' }, hat: 'tophat', mustache: '#555' },
  trader:   { skin: '#d9a47c', hair: { style: 'spiky', color: '#1b1b1b' }, torso: { type: 'shirt', color: '#4f86d9', tie: '#223' }, headset: true },
  trader2:  { skin: '#f4cfb0', hair: { style: 'bun', color: '#7b4b2a' }, torso: { type: 'shirt', color: '#e0e0e0', tie: '#c33' }, headset: true },
  guy:      { skin: '#f6c8a2', hair: { style: 'spiky', color: '#151515' }, torso: { type: 'stick' } },
  green:    { skin: '#efc6a0', hair: { style: 'bald' }, torso: { type: 'tunic', color: '#3c8f3a' } },
  hoodie:   { skin: '#d6a57e', hair: { style: 'buzz', color: '#333' }, torso: { type: 'hoodie', color: '#8a8a8a' }, glasses: 'sun' },
  curly:    { skin: '#c48b63', hair: { style: 'curly', color: '#2a2a2a' }, torso: { type: 'stick' } },
  headband: { skin: '#e3b088', hair: { style: 'shaggy', color: '#8a5a2b' }, torso: { type: 'stick' }, headband: '#c62828' },
  grandma:  { skin: '#f3d3b8', hair: { style: 'curly', color: '#e2e2e2' }, glasses: 'round', torso: { type: 'dress', color: '#a57cc9' } },
  grandpa:  { skin: '#eec4a0', hair: { style: 'balding', color: '#e0e0e0' }, glasses: 'round', torso: { type: 'sweater', color: '#8a6d4b' }, mustache: '#ddd' },
  bride:    { skin: '#f3cba6', hair: { style: 'long', color: '#5a3d26' }, torso: { type: 'dress', color: '#ffffff' }, veil: true },
  voter1:   { skin: '#a86f4a', hair: { style: 'afro', color: '#1c1c1c' }, torso: { type: 'shirt', color: '#2e9b3a' } },
  voter2:   { skin: '#f2c9a7', hair: { style: 'ponytail', color: '#e0a33a' }, torso: { type: 'shirt', color: '#e04f5f' } },
  voter3:   { skin: '#ddb08a', hair: { style: 'cap', color: '#1f5fbf' }, torso: { type: 'shirt', color: '#f2b632' }, beard: '#5a3a22' },
  gymguy:   { skin: '#e8b48c', hair: { style: 'buzz', color: '#222' }, torso: { type: 'tank', color: '#e53935' }, headband: '#1e88e5' },
  landlord: { skin: '#f0c49c', hair: { style: 'balding', color: '#5a4a3a' }, torso: { type: 'sweater', color: '#6d8b5a' }, mustache: '#5a4a3a' },
  viewer:   { skin: '#f6c8a2', hair: { style: 'spiky', color: '#151515' }, torso: { type: 'stick' } },
  exec:     { skin: '#f1c7a1', hair: { style: 'slick', color: '#3b2a1e' }, torso: { type: 'suit', color: '#2a2f3a', tie: '#888' } },
};

const INK = '#151515';
const HEAD_R = 62, SPINE = 150, ARM = 64, LEG = 70;

// opts: {x,y,s,char, poseKeys, faceKeys, flip, label, seed, walk, words, bob, look}
export function drawStick(ctx, t, o, logos = {}) {
  const ch = typeof o.char === 'string' ? CHARS[o.char] : o.char;
  const seed = o.seed ?? strSeed(o.char || 'x');
  const s = o.s ?? 1, flip = o.flip ? -1 : 1;
  const pose = o.pose || poseAt(t, o.poseKeys || [{ t: -99, pose: 'idle' }]);
  const bob = Math.sin(t * 2.4 + seed) * 2.2 + (o.jump ? -Math.abs(Math.sin((t - o.jump) * 7)) * 30 * clamp(1 - (t - o.jump) / 1.2) : 0);
  ctx.save(); ctx.translate(o.x, o.y + bob * s); ctx.scale(s * flip, s); ctx.rotate((o.lean || 0) * Math.PI / 180);
  const hip = [0, -2 * LEG + 4], neck = [0, hip[1] - SPINE], sh = [0, neck[1] + 20];
  const head = [0, neck[1] - HEAD_R + 6];
  const W = 6.5;
  // legs
  const walk = o.walk ? t * 8 : null;
  for (const [k, side] of [['legL', -1], ['legR', 1]]) {
    const lp = pose[k];
    let fx = lp.x * 2 * LEG + side * 22, fy = hip[1] + lp.y * 2 * LEG;
    if (walk != null) { const ph = walk + (side > 0 ? Math.PI : 0); fx += Math.sin(ph) * 30; fy -= Math.max(0, Math.cos(ph)) * 16; }
    const [kx, ky] = elbow(hip, [fx, fy], LEG, side > 0 ? -1 : 1);
    stroke(ctx, [hip, [kx, ky], [fx, fy]], { w: W, seed: seed + side * 3, amp: 1.1 });
    stroke(ctx, [[fx, fy], [fx + side * 20, fy + 1]], { w: W, seed: seed + side * 9, amp: .5 });
  }
  // torso
  drawTorso(ctx, ch.torso || { type: 'stick' }, neck, hip, seed, W);
  // arms
  const hands = {};
  for (const [k, side] of [['L', -1], ['R', 1]]) {
    const hp = pose[k];
    const target = [sh[0] + hp.x * 2 * ARM, sh[1] + hp.y * 2 * ARM];
    const [ex, ey, hx, hy] = elbow(sh, target, ARM, hp.bend);
    const base = ch.torso && ['suit', 'blazer', 'leather', 'hoodie', 'sweater', 'shirt'].includes(ch.torso.type) ? [sh[0] + side * 18, sh[1] + 4] : sh;
    stroke(ctx, [base, [ex, ey], [hx, hy]], { w: W, seed: seed + side * 5, amp: 1 });
    hands[k] = [hx, hy];
    if (o.stick && o.stick.arm === k) {
      const an = (o.stick.angle ?? -20) * Math.PI / 180, len = o.stick.len || 300;
      stroke(ctx, [[hx - Math.cos(an) * 12, hy - Math.sin(an) * 12], [hx + Math.cos(an) * len, hy + Math.sin(an) * len]], { w: 6, color: '#6a3d1e', seed: seed + 4, amp: .6 });
    }
  }
  if (ch.badge && logos[ch.badge] && !o.noBadge) {
    const img = logos[ch.badge], bw = 46, bh = bw * img.height / img.width;
    ctx.save(); ctx.translate(-26, neck[1] + 44);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-4, -4, bw + 8, Math.max(bh, 14) + 8, 5) : ctx.rect(-4, -4, bw + 8, bh + 8); ctx.fill(); ctx.stroke();
    ctx.drawImage(img, 0, (Math.max(bh, 14) - bh) / 2, bw, bh); ctx.restore();
  }
  // head
  ctx.save(); ctx.translate(head[0], head[1]); ctx.rotate(((o.headRot || 0) + Math.sin(t * 1.7 + seed) * 2) * Math.PI / 180);
  drawHead(ctx, t, ch, o, seed);
  ctx.restore();
  // held item callback (in character space)
  if (o.hold) o.hold(ctx, hands, t);
  ctx.restore();
  if (o.label) {
    handText(ctx, o.label, o.x, o.y + 34 * s + 18, { size: o.labelSize || 40, fam: FONTS.hand, color: o.labelColor || INK });
  }
}

function drawTorso(ctx, tor, neck, hip, seed, W) {
  const top = neck[1] + 6, bot = hip[1] + 8;
  const ty = tor.type;
  if (ty === 'stick') { stroke(ctx, [neck, hip], { w: W, seed, amp: 1 }); return; }
  const wTop = ty === 'tank' ? 30 : 34, wBot = ty === 'dress' ? 70 : ty === 'tunic' ? 38 : 40;
  const shape = [[-wTop, top + 10], [wTop, top + 10], [wBot, bot], [-wBot, bot]];
  if (ty === 'dress') shape[2][1] = shape[3][1] = bot + 30;
  stroke(ctx, [[0, bot - 4], hip], { w: W, seed: seed + 2 });
  blob(ctx, shape, { fill: tor.color, w: 5, seed: seed + 11, amp: 1.2 });
  if (ty === 'suit' || ty === 'blazer' || ty === 'leather') {
    // shirt V + lapels
    blob(ctx, [[-12, top + 8], [12, top + 8], [0, top + 52]], { fill: '#fff', w: 3.5, seed: seed + 12, amp: .5 });
    if (tor.tie) blob(ctx, [[-6, top + 14], [6, top + 14], [8, top + 70], [0, top + 82], [-8, top + 70]], { fill: tor.tie, w: 3, seed: seed + 13, amp: .4 });
    stroke(ctx, [[-wTop + 6, top + 12], [-6, top + 60]], { w: 3, seed: seed + 14, amp: .5 });
    stroke(ctx, [[wTop - 6, top + 12], [6, top + 60]], { w: 3, seed: seed + 15, amp: .5 });
    if (ty === 'leather') { stroke(ctx, [[0, top + 52], [0, bot - 6]], { w: 3, color: '#666', seed }); }
  } else if (ty === 'hoodie') {
    blob(ctx, [[-22, top + 6], [22, top + 6], [14, top + 26], [-14, top + 26]], { fill: shade(tor.color), w: 3.5, seed: seed + 16 });
    stroke(ctx, [[-6, top + 26], [-8, top + 56]], { w: 3, seed: seed + 17 }); stroke(ctx, [[6, top + 26], [8, top + 56]], { w: 3, seed: seed + 18 });
    blob(ctx, [[-24, bot - 46], [24, bot - 46], [28, bot - 18], [-28, bot - 18]], { fill: shade(tor.color), w: 3, seed: seed + 19 });
  } else if (ty === 'sweater') {
    blob(ctx, [[-14, top + 8], [14, top + 8], [0, top + 30]], { fill: '#fff', w: 3, seed: seed + 20 });
    for (let i = 1; i < 4; i++) stroke(ctx, [[-wBot + 4, bot - i * 4], [wBot - 4, bot - i * 4]], { w: 2, color: shade(tor.color), seed: seed + 20 + i, amp: .4 });
  } else if (ty === 'shirt') {
    if (tor.tie) blob(ctx, [[-6, top + 12], [6, top + 12], [8, top + 66], [0, top + 78], [-8, top + 66]], { fill: tor.tie, w: 3, seed: seed + 13, amp: .4 });
    else stroke(ctx, [[-12, top + 10], [0, top + 24], [12, top + 10]], { w: 3, seed: seed + 21 });
  }
}
const shade = (hex, k = .78) => { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * k, g = (n >> 8 & 255) * k, b = (n & 255) * k; return `rgb(${r | 0},${g | 0},${b | 0})`; };

const SEXPR = {
  smile: { m: 'smile' }, happy: { m: 'grin', b: [-4, 0] }, laugh: { m: 'grin', e: 'squint' }, talk: { m: 'talk' }, neutral: { m: 'flat' },
  surprised: { m: 'o', b: [-8, 0] }, shock: { m: 'gasp', b: [-12, 0], e: 'wide' }, sad: { m: 'frown', b: [0, -14] }, worried: { m: 'wavy', b: [-3, -16] },
  angry: { m: 'frown', b: [4, 18] }, skeptical: { m: 'flat', b: [-8, -8], asym: true }, confused: { m: 'wavy', b: [-6, -6], asym: true },
  determined: { m: 'flat', b: [3, 12] }, awe: { m: 'o', b: [-10, 0] }, smug: { m: 'smirk', e: 'half' }, fear: { m: 'gasp', b: [-6, -16], e: 'wide' },
  meh: { m: 'flat', e: 'half' }, sly: { m: 'smirk', b: [-4, 8] }, grin: { m: 'grin' }, cry: { m: 'frown', b: [0, -16], tears: true },
  dizzy: { m: 'wavy', e: 'x' }, money: { m: 'grin', e: 'dollar' },
};
function drawHead(ctx, t, ch, o, seed) {
  const R = HEAD_R;
  const hair = ch.hair || { style: 'bald' };
  if (hair.style === 'long' || hair.style === 'bob') { // back hair
    const len = hair.style === 'long' ? 95 : 55;
    blob(ctx, [[-R - 8, -10], [-R + 4, -R + 10], [0, -R - 12], [R - 4, -R + 10], [R + 8, -10], [R + 12, len], [-R - 12, len]], { fill: hair.color, w: 5, seed: seed + 30, amp: 2 });
  }
  if (hair.style === 'curly' || hair.style === 'afro') {
    const big = hair.style === 'afro' ? 1.3 : 1, n = 12;
    for (let i = 0; i < n; i++) { const a = Math.PI * .92 + i / (n - 1) * Math.PI * 1.16; wcircle(ctx, Math.cos(a) * (R + 6) * big, Math.sin(a) * (R + 6) * big - (big > 1 ? 10 : 0), 22 * big, { fill: hair.color, w: 4, seed: seed + 50 + i }); }
  }
  if (hair.style === 'ponytail') blob(ctx, [[R - 10, -30], [R + 40, -10], [R + 46, 40], [R + 20, 30]], { fill: hair.color, w: 5, seed: seed + 31 });
  if (hair.style === 'bun') wcircle(ctx, 0, -R - 18, 24, { fill: hair.color, w: 5, seed: seed + 32 });
  if (ch.veil) blob(ctx, [[-R - 6, -R + 10], [R + 6, -R + 10], [R + 40, 120], [-R - 40, 120]], { fill: 'rgba(240,240,255,.85)', w: 3, line: '#999', seed: seed + 33 });
  wcircle(ctx, 0, 0, R, { fill: ch.skin || C.skin, w: 5.5, seed: seed + 1, irr: .035 });
  // hair on top
  const hc = hair.color || '#222';
  switch (hair.style) {
    case 'spiky': blob(ctx, [[-R + 2, -18], [-R + 8, -R + 14], [-40, -R - 14], [-26, -R + 2], [-12, -R - 22], [2, -R + 2], [18, -R - 20], [30, -R + 4], [48, -R - 8], [R - 6, -R + 22], [R - 2, -12], [36, -R + 22], [-30, -R + 26]], { fill: hc, w: 4, seed: seed + 40, amp: 1.5 }); break;
    case 'short': blob(ctx, [[-R + 1, -14], [-R + 6, -R + 16], [-30, -R - 6], [10, -R - 10], [44, -R + 2], [R - 2, -16], [40, -R + 28], [0, -R + 20], [-36, -R + 30]], { fill: hc, w: 4, seed: seed + 41, amp: 1.5 }); break;
    case 'buzz': blob(ctx, [[-R + 2, -16], [-R + 10, -R + 14], [0, -R - 3], [R - 10, -R + 14], [R - 2, -16], [30, -R + 22], [-30, -R + 22]], { fill: hc, w: 3.5, seed: seed + 42, amp: 1 }); break;
    case 'swept': blob(ctx, [[-R + 2, -10], [-R + 4, -R + 12], [-20, -R - 14], [30, -R - 16], [R + 6, -R + 10], [R - 2, -6], [34, -R + 22], [-20, -R + 24]], { fill: hc, w: 4, seed: seed + 43, amp: 1.5 });
      stroke(ctx, [[-20, -R - 4], [30, -R - 2]], { w: 2.5, color: '#888', seed }); break;
    case 'slick': blob(ctx, [[-R + 1, -12], [-R + 6, -R + 14], [0, -R - 8], [R - 6, -R + 14], [R - 1, -12], [20, -R + 24], [-26, -R + 18]], { fill: hc, w: 4, seed: seed + 44, amp: 1 }); break;
    case 'side': blob(ctx, [[-R, -2], [-R + 4, -36], [-R + 16, -36], [-R + 12, 4]], { fill: hc, w: 3.5, seed: seed + 45 });
      blob(ctx, [[R, -2], [R - 4, -36], [R - 16, -36], [R - 12, 4]], { fill: hc, w: 3.5, seed: seed + 46 }); break;
    case 'balding': blob(ctx, [[-R, 0], [-R + 4, -34], [-R + 18, -40], [-R + 14, 6]], { fill: hc, w: 3.5, seed: seed + 47 });
      blob(ctx, [[R, 0], [R - 4, -34], [R - 18, -40], [R - 14, 6]], { fill: hc, w: 3.5, seed: seed + 48 });
      stroke(ctx, [[-14, -R + 10], [-4, -R + 4], [6, -R + 10]], { w: 3, color: hc, seed }); break;
    case 'curly': case 'afro': blob(ctx, [[-R + 4, -R + 26], [-R + 16, -R + 4], [-20, -R - 4], [20, -R - 4], [R - 16, -R + 4], [R - 4, -R + 26], [24, -R + 30], [-24, -R + 30]], { fill: hc, w: 3.5, seed: seed + 51, amp: 2 }); break;
    case 'long': case 'bob': blob(ctx, [[-R - 2, -6], [-R + 4, -R + 8], [-10, -R - 10], [R - 4, -R + 8], [R + 2, -6], [20, -R + 26], [-34, -R + 30]], { fill: hc, w: 4, seed: seed + 60, amp: 1.4 }); break;
    case 'ponytail': case 'bun': blob(ctx, [[-R + 1, -12], [-R + 6, -R + 14], [0, -R - 6], [R - 6, -R + 14], [R - 1, -12], [24, -R + 22], [-24, -R + 22]], { fill: hc, w: 4, seed: seed + 61 }); break;
    case 'shaggy': blob(ctx, [[-R - 6, 4], [-R, -R + 10], [-20, -R - 14], [24, -R - 12], [R + 4, -R + 10], [R + 8, 6], [R - 8, -24], [30, -R + 20], [-10, -R + 26], [-R + 10, -20]], { fill: hc, w: 4, seed: seed + 62, amp: 2 }); break;
    case 'cap': blob(ctx, [[-R + 2, -16], [-R + 10, -R + 10], [0, -R - 6], [R - 10, -R + 10], [R - 2, -16]], { fill: hc, w: 4.5, seed: seed + 63 });
      blob(ctx, [[R - 6, -18], [R + 46, -14], [R + 40, -4], [R - 6, -6]], { fill: hc, w: 4, seed: seed + 64 }); break;
  }
  if (ch.headband) blob(ctx, [[-R + 2, -36], [R - 2, -36], [R - 1, -24], [-R + 1, -24]], { fill: ch.headband, w: 3.5, seed: seed + 70 });
  // face
  const fk = o.faceKeys ? keyAt(t, o.faceKeys) : { expr: o.expr || 'smile' };
  let ex = SEXPR[fk.expr] || SEXPR.smile;
  const look = o.look || 0;
  const ey = -4, ex1 = -20 + look * 6, ex2 = 18 + look * 6;
  const blink = blinkS(t, seed);
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  for (const xx of [ex1, ex2]) {
    if (ex.e === 'x') { ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(xx - 6, ey - 6); ctx.lineTo(xx + 6, ey + 6); ctx.moveTo(xx + 6, ey - 6); ctx.lineTo(xx - 6, ey + 6); ctx.stroke(); continue; }
    if (ex.e === 'dollar') { handText(ctx, '$', xx, ey, { size: 26, fam: FONTS.marker, color: C.green }); continue; }
    if (blink > .5 || ex.e === 'squint') { ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(xx - 6, ey + 1); ctx.quadraticCurveTo(xx, ey - 5, xx + 6, ey + 1); ctx.stroke(); continue; }
    const r = ex.e === 'wide' ? 7 : 5;
    if (ex.e === 'wide') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(xx, ey, 10, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = INK; }
    ctx.beginPath(); ctx.ellipse(xx, ey, r * .85, r * 1.2, 0, 0, Math.PI * 2); ctx.fill();
    if (ex.e === 'half') { ctx.fillStyle = ch.skin; ctx.fillRect(xx - 9, ey - 9, 18, 9); ctx.fillStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xx - 8, ey); ctx.lineTo(xx + 8, ey); ctx.stroke(); }
  }
  if (ch.glasses === 'round') { ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex1, ey, 14, 0, 7); ctx.moveTo(ex2 + 14, ey); ctx.arc(ex2, ey, 14, 0, 7); ctx.moveTo(ex1 + 14, ey); ctx.lineTo(ex2 - 14, ey); ctx.stroke(); }
  if (ch.glasses === 'sun') { blob(ctx, [[ex1 - 16, ey - 9], [ex2 + 16, ey - 9], [ex2 + 12, ey + 9], [ex1 - 12, ey + 9]], { fill: '#111', w: 3, seed }); }
  if (ex.b) {
    const [dy, rot] = ex.b; ctx.lineWidth = 4;
    for (const [xx, sg] of [[ex1, -1], [ex2, 1]]) {
      const r2 = ex.asym && sg > 0 ? 0 : rot * sg * -1; const dd = ex.asym && sg > 0 ? 4 : dy;
      ctx.save(); ctx.translate(xx, ey - 17 + dd); ctx.rotate(r2 * Math.PI / 180); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.stroke(); ctx.restore();
    }
  }
  if (ch.beard) { const pts = []; for (let i = 0; i <= 10; i++) { const a = .12 * Math.PI + i / 10 * .76 * Math.PI; pts.push([Math.cos(a) * (R + 3), Math.sin(a) * (R + 3)]); } for (let i = 10; i >= 0; i--) { const a = .16 * Math.PI + i / 10 * .68 * Math.PI; pts.push([Math.cos(a) * (R - 16), Math.sin(a) * (R - 22) + 8]); } blob(ctx, pts, { fill: ch.beard, w: 3.5, seed: seed + 80, amp: 1.2 }); }
  if (ch.mustache) blob(ctx, [[-20, 20], [0, 14], [20, 20], [14, 28], [-14, 28]], { fill: ch.mustache, w: 3, seed: seed + 81 });
  // mouth
  const my = 24; ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
  let m = ex.m; let open = 0;
  if (m === 'talk') { open = talkOpenS(t, o.words); if (open < .1) m = 'smile'; }
  ctx.beginPath();
  switch (m) {
    case 'smile': ctx.moveTo(-17, my - 4); ctx.quadraticCurveTo(0, my + 12, 17, my - 4); ctx.stroke(); break;
    case 'flat': ctx.moveTo(-14, my + 2); ctx.lineTo(14, my + 2); ctx.stroke(); break;
    case 'frown': ctx.moveTo(-16, my + 8); ctx.quadraticCurveTo(0, my - 8, 16, my + 8); ctx.stroke(); break;
    case 'smirk': ctx.moveTo(-14, my + 4); ctx.quadraticCurveTo(4, my + 8, 18, my - 6); ctx.stroke(); break;
    case 'wavy': ctx.moveTo(-16, my + 3); ctx.bezierCurveTo(-8, my - 5, -4, my + 10, 2, my + 3); ctx.bezierCurveTo(8, my - 5, 12, my + 9, 16, my + 2); ctx.stroke(); break;
    case 'o': case 'gasp': { const rr = m === 'o' ? 8 : 13; ctx.ellipse(0, my + 4, rr * .85, rr * 1.15, 0, 0, Math.PI * 2); ctx.fillStyle = '#5b1f1c'; ctx.fill(); ctx.stroke(); break; }
    case 'grin': case 'talk': { const w = m === 'grin' ? 22 : 15, h = m === 'grin' ? 22 : 6 + open * 16;
      ctx.moveTo(-w, my - 4); ctx.lineTo(w, my - 4); ctx.quadraticCurveTo(w * .8, my - 4 + h, 0, my - 4 + h); ctx.quadraticCurveTo(-w * .8, my - 4 + h, -w, my - 4); ctx.closePath();
      ctx.fillStyle = '#5b1f1c'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#e57f74'; ctx.beginPath(); ctx.ellipse(0, my - 4 + h, w * .6, h * .45, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-w, my - 6, 2 * w, 6); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-w, my - 4); ctx.lineTo(w, my - 4); ctx.quadraticCurveTo(w * .8, my - 4 + h, 0, my - 4 + h); ctx.quadraticCurveTo(-w * .8, my - 4 + h, -w, my - 4); ctx.closePath(); ctx.stroke(); break; }
  }
  if (ex.tears) { ctx.fillStyle = '#5aa9e6'; for (const xx of [ex1, ex2]) { const k = ((t * 1.5 + xx) % 1); ctx.beginPath(); ctx.ellipse(xx, ey + 12 + k * 30, 4, 6, 0, 0, 7); ctx.fill(); } }
  if (ch.headset) { ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(0, -4, R + 4, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); blob(ctx, rectPts(-R - 10, -16, 14, 28), { fill: '#333', w: 3, seed }); stroke(ctx, [[-R - 2, 10], [-30, 34]], { w: 3, seed }); }
  if (ch.hat === 'tophat') { blob(ctx, rectPts(-36, -R - 64, 72, 62), { fill: '#1b1b1b', w: 4, seed: seed + 90 }); blob(ctx, rectPts(-54, -R - 6, 108, 12), { fill: '#1b1b1b', w: 4, seed: seed + 91 }); blob(ctx, rectPts(-36, -R - 22, 72, 10), { fill: '#b22', w: 2, seed: seed + 92 }); }
  if (ch.hat === 'crown') { blob(ctx, [[-36, -R + 6], [-40, -R - 34], [-20, -R - 14], [0, -R - 40], [20, -R - 14], [40, -R - 34], [36, -R + 6]], { fill: C.gold, w: 4, seed: seed + 93 }); }
}
function blinkS(t, seed) { const p = 3.3 + (seed % 5) * .5, ph = (t + seed * .77) % p; return ph < .12 ? 1 : 0; }
function talkOpenS(t, words) {
  if (!words) return .5 + .5 * Math.sin(t * 16);
  let lo = 0, hi = words.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (words[m].e < t) lo = m + 1; else if (words[m].s > t) hi = m - 1; else { const w = words[m]; const d = Math.max(w.e - w.s, .08); return clamp(.3 + .7 * Math.abs(Math.sin((t - w.s) / d * Math.PI * Math.max(1, Math.round(d / .17))))); } }
  return 0;
}
