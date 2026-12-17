// Character rig in the reference style: big round white heads, dark-indigo outlines,
// minimal faces (thick brows, half-lidded eyes), white cartoon gloves, flat cel-shaded clothes.
import { C, circle, ell, fillStroke, limb, poly, rr, lerp, clamp, rgb, shade, hex, mix, wob } from './engine.js';

const D2R = Math.PI / 180;

// ---------------- outfits / cast ----------------
export const CAST = {
  cody: { top: 'sweater', col: C.lilac, sh: C.lilacShade, trim: C.lilacDeep, pants: C.jeans, pantsSh: C.jeansShade, shoes: '#ffffff', hair: null, leg: 1.45, torso: 1.45 },
  maya: { top: 'tee', col: '#f49ab8', sh: '#da7a9c', trim: '#e0819f', overalls: '#5b86d8', overallsSh: '#476ec0', pants: '#5b86d8', pantsSh: '#476ec0', shoes: '#ff6f7d', hair: 'bob', hairCol: '#8b4a2b', hairSh: '#6e3620', clip: '#ffd23f', leg: 1.05, torso: 1.2 },
  mom: { top: 'cardigan', col: '#3aa39b', sh: '#2c8580', trim: '#f6efe2', pants: '#3b3f5c', pantsSh: '#2c2f47', shoes: '#7a4b3a', hair: 'bun', hairCol: '#7b3f26', hairSh: '#5c2c19', earrings: '#ffd23f', leg: 1.85, torso: 1.6, lashes: true },
  grandpa: { top: 'cardigan', col: '#3f7a55', sh: '#2f6143', trim: '#f2e8d3', pants: '#6b4a33', pantsSh: '#523725', shoes: '#4a3326', hair: 'sidewhite', hairCol: '#f1f0f6', hairSh: '#cfcbe0', glasses: 'round', stache: '#f1f0f6', leg: 1.6, torso: 1.55, buttons: true },
  leo: { top: 'stripes', col: '#e2483c', sh: '#c03a30', trim: '#ffffff', pants: '#3d4566', pantsSh: '#2d334f', shoes: '#ffffff', hair: 'curly', hairCol: '#2a1a14', hairSh: '#1a100c', leg: 1.45, torso: 1.45 },
  grant: { top: 'vest', col: '#c99c3a', sh: '#a88128', trim: '#f4f1e8', tie: '#c8323a', pants: '#585d70', pantsSh: '#454a5b', shoes: '#3b2b22', hair: 'combover', hairCol: '#6a4630', hairSh: '#523523', stache: '#6a4630', bigStache: true, leg: 1.85, torso: 1.65 },
  priya: { top: 'cardigan', col: '#f2bf45', sh: '#d6a22e', trim: '#ffffff', pants: '#2f3a5e', pantsSh: '#232c49', shoes: '#ffffff', hair: 'ponytail', hairCol: '#1e1430', hairSh: '#120b1f', leg: 1.5, torso: 1.45, lashes: true },
  host: { top: 'suit', col: '#6c4cc0', sh: '#5639a0', trim: '#ffffff', bow: '#e23b4a', pants: '#4b358a', pantsSh: '#3a2870', shoes: '#1f1a30', hair: 'slick', hairCol: '#1d1630', hairSh: '#0f0b1c', leg: 1.9, torso: 1.65 },
  west: { top: 'blazer', col: '#22356f', sh: '#1a2858', trim: '#ffffff', tie: '#c8a23a', pants: '#2a2f45', pantsSh: '#1f2335', shoes: '#1f1a30', hair: 'part', hairCol: '#e3b85c', hairSh: '#c69a40', glasses: 'square', leg: 1.5, torso: 1.45 },
  lunch: { top: 'apron', col: '#f07fa0', sh: '#d26585', trim: '#ffffff', pants: '#4a4a66', pantsSh: '#383850', shoes: '#ffffff', hair: 'hairnet', hairCol: '#a8a0b8', hairSh: '#8a8198', leg: 1.7, torso: 1.6 },
  driver: { top: 'shirt', col: '#5c88c8', sh: '#4a70aa', trim: '#ffffff', pants: '#2a3350', pantsSh: '#1f263c', shoes: '#1f1a30', hair: 'cap', hairCol: '#2c4f8f', stache: '#5a3b2a', leg: 1.8, torso: 1.6 },
  oldlady: { top: 'cardigan', col: '#9a6fb5', sh: '#7e5698', trim: '#f5efe2', pants: '#5a4a6a', pantsSh: '#463a54', shoes: '#4a3326', hair: 'oldbun', hairCol: '#d9d6e6', hairSh: '#b7b2c9', glasses: 'round', leg: 1.6, torso: 1.55, lashes: true },
  suit: { top: 'suit', col: '#5b6278', sh: '#474d61', trim: '#ffffff', tie: '#3f6fd8', pants: '#4a5064', pantsSh: '#3a3f50', shoes: '#2a1d16', hair: 'short', hairCol: '#4a2f22', hairSh: '#36211a', leg: 1.9, torso: 1.65 },
  chem: { top: 'labcoat', col: '#f4f3fa', sh: '#d8d5e8', trim: '#6fb7ff', pants: '#3a3f5c', pantsSh: '#2c2f47', shoes: '#3a2b22', hair: 'bun', hairCol: '#d0552e', hairSh: '#a83f1f', goggles: true, leg: 1.8, torso: 1.6, lashes: true },
  coach: { top: 'track', col: '#2f9b5b', sh: '#247c48', trim: '#ffffff', pants: '#2f9b5b', pantsSh: '#247c48', shoes: '#ffffff', hair: 'cap', hairCol: '#e0483c', whistle: true, leg: 1.8, torso: 1.6 },
};
// generic crowd members
const CROWD_TOPS = ['#e2483c', '#3aa39b', '#f2bf45', '#5c88c8', '#9a6fb5', '#f07fa0', '#3f7a55', '#ef8a3c', '#4b5fd1', '#d64d7a'];
const CROWD_HAIR = [null, 'short', 'bob', 'curly', 'ponytail', 'part', 'bun', 'cap', 'spiky'];
const HAIRC = ['#2a1a14', '#6a4630', '#e3b85c', '#1e1430', '#8b4a2b', '#c9c4d8', '#d0552e'];
export function crowdSpec(i) {
  const h = n => { const s = Math.sin((i + 1) * 9301 + n * 49297) * 233280; return s - Math.floor(s); };
  const col = CROWD_TOPS[Math.floor(h(1) * CROWD_TOPS.length)];
  return { top: h(5) < 0.5 ? 'tee' : 'sweater', col, sh: rgb(shade(col, -0.18)), trim: rgb(shade(col, -0.3)), pants: ['#2c3a78', '#3b3f5c', '#4a3a2a', '#2a2f45'][Math.floor(h(2) * 4)], pantsSh: '#222a48', shoes: '#ffffff', hair: CROWD_HAIR[Math.floor(h(3) * CROWD_HAIR.length)], hairCol: HAIRC[Math.floor(h(4) * HAIRC.length)], hairSh: '#1a100c', leg: 1.4 + h(6) * 0.4, torso: 1.4 + h(7) * 0.2, lashes: h(8) < 0.4 };
}

// ---------------- pose defaults ----------------
export const POSE = {
  idle: { aL: [12, 8], aR: [12, 8], lL: [3, 0], lR: [3, 0] },
};
export function blinkAt(t, seed = 0) { const p = 3.3 + (seed % 3) * 0.7; const ph = (t + seed * 1.37) % p; return ph < 0.12; }

// ---------------- the rig ----------------
// x,y: feet centre on the ground (screen px). R: head radius px. p: pose/expression object.
export function drawChar(ctx, spec, x, y, R, p = {}) {
  if (typeof spec === 'string') spec = CAST[spec];
  const s = R, ow = Math.max(1.5, R * 0.055);
  const leg = (spec.leg || 1.45) * s, torso = (spec.torso || 1.45) * s;
  const bob = ((p.bob || 0) + (p.gait ? (p.gait.amt ?? 1) * 0.022 * (1 - Math.abs(Math.sin(p.gait.ph))) : 0)) * s;
  const hipY = y - leg - 0.1 * s + bob + (p.sit ? leg * 0.55 : 0) + (p.kneel ? leg * 0.45 : 0);
  const shY = hipY - torso;
  const lean = (p.lean || 0) * s; // shift upper body
  const sx = x + lean;
  const headX = sx + (p.headX || 0) * s, headY = shY - 0.78 * s + (p.headY || 0) * s;
  const back = p.view === 'back';
  // head turn: explicit yaw, else derived from the gaze hint, plus a slow natural drift so nobody freezes
  const drift = p.still ? 0 : (wob((p.t || 0) * 0.32, (p.seed || 0) + 3) * 0.07);
  const yaw = clamp((p.yaw !== undefined ? p.yaw : (p.look || 0) * 1.0) + drift, -1, 1);
  const body = clamp(p.body !== undefined ? p.body : (p.gait && p.gait.dir ? p.gait.dir * 0.6 : yaw * 0.35), -1, 1);
  p = { ...p, yaw };
  const anchors = { head: [headX, headY, R], top: [headX, headY - R], feet: [x, y] };
  ctx.save();
  // ground shadow
  if (p.shadow !== false && !p.noShadow) { ctx.save(); ctx.globalAlpha = 0.22 * (p.shadowA ?? 1); ell(ctx, x, y, 1.05 * s, 0.2 * s); ctx.fillStyle = '#1a0f30'; ctx.fill(); ctx.restore(); }

  // ---- legs ----
  const legW = 0.48 * s, hipDX = 0.3 * s;
  const G = p.gait; // natural human gait: {ph, dir (-1 left, 1 right, 0 toward/away), amt}
  const legDraw = (side, ang) => {
    const [a1, a2] = ang || [3, 0];
    let hx = x + side * hipDX + lean * 0.3, hy = hipY;
    let L1 = leg * 0.5, L2 = leg * 0.5;
    if (p.sit) { L1 = leg * 0.18; }
    let kx = hx + side * Math.sin(a1 * D2R) * L1, ky = hy + Math.cos(a1 * D2R) * L1;
    let b = (a1 + a2) * D2R;
    let fx = kx + side * Math.sin(b) * L2, fy = ky + Math.cos(b) * L2;
    if (G) {
      const lp = G.ph + (side < 0 ? 0 : Math.PI), amt = G.amt ?? 1, sw = Math.sin(lp), fwd = Math.cos(lp);
      if (G.dir) {
        hx = x + side * hipDX * 0.45;
        const th = G.dir * amt * 19 * sw * D2R; // thigh swing toward travel direction
        const bend = amt * (4 + 32 * Math.max(0, fwd) * Math.max(0, -sw + 0.6) / 1.6) * D2R; // knee flexes in swing
        kx = hx + Math.sin(th) * L1; ky = hy + Math.cos(th) * L1;
        const sh = th - G.dir * bend; fx = kx + Math.sin(sh) * L2; fy = ky + Math.cos(sh) * L2;
        b = side * sh;
      } else {
        const lift = amt * 0.09 * leg * Math.max(0, sw);
        kx = hx + side * 0.03 * s + side * lift * 0.35; ky = hy + L1 - lift * 0.5; fx = hx + side * 0.02 * s; fy = hy + L1 + L2 - lift;
      }
    }
    limb(ctx, [[hx, hy - 0.1 * s], [kx, ky], [fx, fy - 0.12 * s]], legW, spec.pants, ow);
    // shade stripe
    ctx.save(); ctx.globalAlpha = 0.5; limb(ctx, [[hx - side * 0.12 * s, hy], [kx - side * 0.12 * s, ky], [fx - side * 0.12 * s, fy - 0.2 * s]], legW * 0.25, spec.pantsSh, 0, spec.pantsSh); ctx.restore();
    // shoe
    const shoeL = 0.36 * s;
    ctx.save(); ctx.translate(fx + side * 0.06 * s, fy);
    ell(ctx, side * 0.05 * s, -0.08 * s, shoeL, 0.19 * s); fillStroke(ctx, spec.shoes || '#fff', C.ink, ow);
    ctx.beginPath(); ctx.moveTo(-shoeL * 0.85 + side * 0.05 * s, -0.02 * s); ctx.lineTo(shoeL * 0.85 + side * 0.05 * s, -0.02 * s); ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.6; ctx.stroke();
    ctx.restore();
  };
  if (!p.noLegs) { if (G && G.dir < 0) { legDraw(1, p.lR); legDraw(-1, p.lL); } else { legDraw(-1, p.lL); legDraw(1, p.lR); } }

  // ---- arms (behind torso when p.armsBehind) ----
  const armW = 0.4 * s, shDX = 0.66 * s;
  const handPos = {};
  const armDraw = (side, ang, hand) => {
    const [a1, a2] = ang || [12, 8];
    const ax = sx + side * shDX * (G && G.dir ? (side === -G.dir ? 0.6 : 0.85) : 1 - 0.18 * Math.abs(body)), ay = shY + 0.26 * s;
    const L1 = 0.7 * s, L2 = 0.66 * s;
    let ex = ax + side * Math.sin(a1 * D2R) * L1, ey = ay + Math.cos(a1 * D2R) * L1;
    let b = (a1 + a2) * D2R;
    let hx = ex + side * Math.sin(b) * L2, hy = ey + Math.cos(b) * L2;
    if (G && !p.keepArms?.[side < 0 ? 'L' : 'R']) {
      const lp = G.ph + (side < 0 ? 0 : Math.PI), amt = G.amt ?? 1, sw = Math.sin(lp);
      const al = side * 6 * D2R + (G.dir ? -G.dir * amt * 15 * sw : -side * amt * 3 * sw) * D2R; // opposite to the same-side leg
      const be = al + (G.dir ? G.dir * (12 + 8 * Math.max(0, -sw)) : side * 6) * D2R;
      ex = ax + Math.sin(al) * L1; ey = ay + Math.cos(al) * L1; hx = ex + Math.sin(be) * L2; hy = ey + Math.cos(be) * L2; b = side * be;
    }
    const sleeve = spec.top === 'tee' ? spec.col : (spec.top === 'labcoat' ? spec.col : spec.col);
    if (spec.top === 'tee' || spec.top === 'apron') {
      limb(ctx, [[ax, ay], [ex, ey], [hx, hy]], armW * 0.62, C.white, ow);
      limb(ctx, [[ax, ay], [lerp(ax, ex, 0.55), lerp(ay, ey, 0.55)]], armW, sleeve, ow);
    } else {
      limb(ctx, [[ax, ay], [ex, ey], [hx, hy]], armW, sleeve, ow);
      // shade
      ctx.save(); ctx.globalAlpha = 0.55; limb(ctx, [[ax - side * 0.1 * s, ay + 0.1 * s], [ex - side * 0.12 * s, ey], [lerp(ex, hx, 0.7) - side * 0.1 * s, lerp(ey, hy, 0.7)]], armW * 0.28, spec.sh, 0, spec.sh); ctx.restore();
      if (false) { ctx.save(); const mx = lerp(ax, ex, 0.5), my = lerp(ay, ey, 0.5); limb(ctx, [[lerp(ax, ex, 0.35), lerp(ay, ey, 0.35)], [lerp(ax, ex, 0.6), lerp(ay, ey, 0.6)]], armW * 0.98, spec.trim, 0, spec.trim); limb(ctx, [[lerp(ex, hx, 0.3), lerp(ey, hy, 0.3)], [lerp(ex, hx, 0.55), lerp(ey, hy, 0.55)]], armW * 0.98, spec.trim, 0, spec.trim); ctx.restore(); }
      if (spec.top === 'track') { ctx.save(); limb(ctx, [[ax + side * 0.12 * s, ay], [ex + side * 0.13 * s, ey], [lerp(ex, hx, 0.8) + side * 0.1 * s, lerp(ey, hy, 0.8)]], armW * 0.14, spec.trim, 0, spec.trim); ctx.restore(); }
      // cuff (ribbed)
      const cx1 = lerp(ex, hx, 0.78), cy1 = lerp(ey, hy, 0.78), cx2 = lerp(ex, hx, 0.94), cy2 = lerp(ey, hy, 0.94);
      if (spec.top === 'sweater' || spec.top === 'cardigan' || spec.top === 'track' || spec.top === 'stripes') limb(ctx, [[cx1, cy1], [cx2, cy2]], armW * 1.04, spec.trim, ow);
      else if (spec.top === 'suit' || spec.top === 'blazer' || spec.top === 'vest' || spec.top === 'shirt' || spec.top === 'labcoat') limb(ctx, [[cx2, cy2], [lerp(ex, hx, 0.99), lerp(ey, hy, 0.99)]], armW * 0.8, spec.top === 'vest' ? spec.trim : '#ffffff', ow);
    }
    drawHand(ctx, hx, hy, s * 0.27, b, side, hand || 'open', ow);
    handPos[side < 0 ? 'L' : 'R'] = [hx, hy, b];
  };

  // ---- torso ----
  const tw = 0.8 * s, ww = 0.7 * s;
  const torsoPath = () => {
    ctx.beginPath();
    ctx.moveTo(sx - 0.3 * s, shY - 0.02 * s);
    ctx.quadraticCurveTo(sx - tw, shY + 0.02 * s, sx - tw, shY + 0.4 * s);
    ctx.lineTo(sx - ww - 0.02 * s, hipY + 0.05 * s);
    ctx.quadraticCurveTo(sx, hipY + 0.14 * s, sx + ww + 0.02 * s, hipY + 0.05 * s);
    ctx.lineTo(sx + tw, shY + 0.4 * s);
    ctx.quadraticCurveTo(sx + tw, shY + 0.02 * s, sx + 0.3 * s, shY - 0.02 * s);
    ctx.closePath();
  };
  const farSide = G && G.dir ? -G.dir : 0; // in a 3/4 walk the far arm passes behind the body
  if (p.armsBack) { armDraw(-1, p.aL, p.hL); armDraw(1, p.aR, p.hR); }
  else if (farSide) armDraw(farSide, farSide < 0 ? p.aL : p.aR, farSide < 0 ? p.hL : p.hR);
  const bk = 1 - 0.2 * Math.abs(body);
  ctx.save(); ctx.translate(sx, 0); ctx.scale(bk, 1); ctx.translate(-sx, 0);
  if (!p.noTorso) {
    torsoPath(); ctx.fillStyle = spec.col; ctx.fill();
    ctx.save(); torsoPath(); ctx.clip();
    if (spec.top === 'stripes') { ctx.fillStyle = spec.trim; for (let k = 0; k < 4; k++) ctx.fillRect(sx - tw * 1.2, shY + (0.32 + k * 0.32) * s, tw * 2.4, 0.15 * s); }
    if (spec.top === 'tee' && spec.overalls) { // overalls bib
      ctx.fillStyle = spec.overalls; rr(ctx, sx - 0.48 * s, shY + 0.55 * s, 0.96 * s, torso, 0.12 * s); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.8; ctx.stroke();
      line2(ctx, sx - 0.42 * s, shY + 0.58 * s, sx - 0.55 * s, shY + 0.02 * s, spec.overalls, 0.16 * s, ow);
      line2(ctx, sx + 0.42 * s, shY + 0.58 * s, sx + 0.55 * s, shY + 0.02 * s, spec.overalls, 0.16 * s, ow);
      circle(ctx, sx - 0.36 * s, shY + 0.68 * s, 0.06 * s); fillStroke(ctx, '#ffd23f', C.ink, ow * 0.6);
      circle(ctx, sx + 0.36 * s, shY + 0.68 * s, 0.06 * s); fillStroke(ctx, '#ffd23f', C.ink, ow * 0.6);
    }
    // cel shade on the left (light comes from upper right)
    ctx.fillStyle = spec.sh; ctx.globalAlpha = 0.9;
    ell(ctx, sx - tw * 1.05, shY + torso * 0.6, tw * 0.5, torso * 0.8); ctx.fill();
    ctx.globalAlpha = 1;
    if (spec.top === 'sweater') { // ribbed waistband + subtle folds
      ctx.fillStyle = spec.trim; ctx.fillRect(sx - tw, hipY - 0.2 * s, tw * 2, 0.4 * s);
      ctx.strokeStyle = rgb(shade(spec.trim, -0.25)); ctx.lineWidth = ow * 0.45;
      for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(sx + k * 0.11 * s, hipY - 0.17 * s); ctx.lineTo(sx + k * 0.11 * s, hipY + 0.06 * s); ctx.stroke(); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.7; ctx.beginPath(); ctx.moveTo(sx - tw, hipY - 0.2 * s); ctx.quadraticCurveTo(sx, hipY - 0.14 * s, sx + tw, hipY - 0.2 * s); ctx.stroke();
      ctx.globalAlpha = 0.6; ctx.lineWidth = ow * 0.55; ctx.beginPath(); ctx.moveTo(sx + 0.18 * s, hipY - 0.45 * s); ctx.quadraticCurveTo(sx + 0.3 * s, hipY - 0.36 * s, sx + 0.42 * s, hipY - 0.42 * s); ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (spec.top === 'cardigan' || spec.top === 'labcoat') {
      ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.8; ctx.beginPath(); ctx.moveTo(sx, shY + 0.25 * s); ctx.lineTo(sx, hipY + 0.2 * s); ctx.stroke();
      ctx.fillStyle = spec.trim; poly(ctx, [[sx - 0.3 * s, shY], [sx, shY + 0.5 * s], [sx + 0.3 * s, shY]]); ctx.fill();
      if (spec.buttons || spec.top === 'cardigan') for (let k = 0; k < 3; k++) { circle(ctx, sx + 0.08 * s, shY + (0.62 + k * 0.3) * s, 0.05 * s); fillStroke(ctx, spec.trim, C.ink, ow * 0.5); }
      if (spec.top === 'labcoat') { ctx.fillStyle = spec.trim; rr(ctx, sx + 0.3 * s, shY + 0.5 * s, 0.25 * s, 0.06 * s, 0.03 * s); ctx.fill(); }
    }
    if (spec.top === 'vest' || spec.top === 'suit' || spec.top === 'blazer' || spec.top === 'shirt') {
      ctx.fillStyle = spec.trim; poly(ctx, [[sx - 0.34 * s, shY - 0.05 * s], [sx, shY + 0.7 * s], [sx + 0.34 * s, shY - 0.05 * s]]); ctx.fill();
      if (spec.tie) { ctx.fillStyle = spec.tie; poly(ctx, [[sx - 0.07 * s, shY + 0.08 * s], [sx + 0.07 * s, shY + 0.08 * s], [sx + 0.1 * s, shY + 0.75 * s], [sx, shY + 0.88 * s], [sx - 0.1 * s, shY + 0.75 * s]]); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.6; ctx.stroke(); }
      if (spec.top !== 'shirt') { ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.7; ctx.beginPath(); ctx.moveTo(sx - 0.34 * s, shY - 0.05 * s); ctx.lineTo(sx - 0.05 * s, shY + 0.9 * s); ctx.moveTo(sx + 0.34 * s, shY - 0.05 * s); ctx.lineTo(sx + 0.05 * s, shY + 0.9 * s); ctx.stroke(); }
      if (spec.top === 'blazer') { circle(ctx, sx - 0.42 * s, shY + 0.55 * s, 0.11 * s); fillStroke(ctx, '#c8a23a', C.ink, ow * 0.5); }
      if (spec.top === 'shirt') { ctx.fillStyle = '#ffffff'; circle(ctx, sx + 0.45 * s, shY + 0.55 * s, 0.1 * s); ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1; }
    }
    if (spec.top === 'apron') { ctx.fillStyle = spec.trim; rr(ctx, sx - 0.5 * s, shY + 0.25 * s, 1.0 * s, torso + 0.4 * s, 0.15 * s); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.7; ctx.stroke(); }
    if (spec.top === 'track') { ctx.strokeStyle = spec.trim; ctx.lineWidth = 0.08 * s; ctx.beginPath(); ctx.moveTo(sx - 0.5 * s, shY + 0.1 * s); ctx.lineTo(sx - 0.55 * s, hipY); ctx.moveTo(sx + 0.5 * s, shY + 0.1 * s); ctx.lineTo(sx + 0.55 * s, hipY); ctx.stroke(); ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 0.7; ctx.beginPath(); ctx.moveTo(sx, shY + 0.15 * s); ctx.lineTo(sx, hipY); ctx.stroke(); }
    ctx.restore();
    torsoPath(); ctx.strokeStyle = C.ink; ctx.lineWidth = ow; ctx.lineJoin = 'round'; ctx.stroke();
    if (spec.whistle) { ctx.strokeStyle = '#e0483c'; ctx.lineWidth = ow * 0.6; ctx.beginPath(); ctx.moveTo(sx - 0.25 * s, shY); ctx.quadraticCurveTo(sx, shY + 0.7 * s, sx + 0.25 * s, shY); ctx.stroke(); rr(ctx, sx - 0.12 * s, shY + 0.5 * s, 0.24 * s, 0.14 * s, 0.05 * s); fillStroke(ctx, '#d8d8e4', C.ink, ow * 0.6); }
  }

  // ---- collar (crew neck) ----
  if (!back) {
    const ct = spec.top === 'sweater' ? spec.trim : (spec.top === 'tee' ? spec.sh : (spec.top === 'track' ? spec.col : null));
    if (ct) { const cx0 = sx + (p.headX || 0) * s * 0.3 + body * 0.2 * s; ell(ctx, cx0, shY + 0.1 * s, 0.5 * s, 0.22 * s); fillStroke(ctx, ct, C.ink, ow); ctx.save(); ctx.strokeStyle = rgb(shade(ct, -0.22)); ctx.lineWidth = ow * 0.4; ctx.beginPath(); ctx.ellipse(cx0, shY + 0.1 * s, 0.38 * s, 0.13 * s, 0, 0, Math.PI); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
  if (!p.armsBack) { if (farSide !== -1) armDraw(-1, p.aL, p.hL); if (farSide !== 1) armDraw(1, p.aR, p.hR); }
  anchors.hands = handPos;

  // ---- head ----
  ctx.save();
  if (p.headRot) { ctx.translate(headX, headY + R * 0.9); ctx.rotate(p.headRot * D2R); ctx.translate(-headX, -(headY + R * 0.9)); }
  const hsh = back ? 0 : Math.sin(yaw * 1.25) * R;
  ctx.save(); ctx.translate(-hsh * 0.12, 0); drawHairBack(ctx, spec, headX, headY, R, ow, back, yaw); ctx.restore();
  circle(ctx, headX, headY, R);
  const g = ctx.createRadialGradient(headX + R * 0.35, headY - R * 0.4, R * 0.1, headX, headY, R * 1.02);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.62, C.white); g.addColorStop(1, C.skinShade);
  ctx.fillStyle = g; ctx.fill();
  { const g2 = ctx.createRadialGradient(headX + R * 0.45, headY - R * 0.45, R * 0.9, headX + R * 0.2, headY - R * 0.2, R * 1.75); g2.addColorStop(0, 'rgba(214,206,238,0)'); g2.addColorStop(1, 'rgba(200,190,230,0.75)'); circle(ctx, headX, headY, R); ctx.fillStyle = g2; ctx.fill(); }
  circle(ctx, headX, headY, R); ctx.strokeStyle = C.ink; ctx.lineWidth = ow * 1.05; ctx.stroke();
  if (!back) drawFace(ctx, spec, headX, headY, R, ow, p);
  ctx.save(); ctx.translate(hsh * 0.24, 0); drawHairFront(ctx, spec, headX, headY, R, ow, back, p); ctx.restore();
  ctx.restore();
  if (p.crown) drawCrown(ctx, headX, headY - R * 0.95, R * 0.75, ow, p.crownTilt || -0.12);
  ctx.restore();
  return anchors;
}
function line2(ctx, x1, y1, x2, y2, col, w, ow) { limb(ctx, [[x1, y1], [x2, y2]], w, col, ow * 0.6); }

// ---------------- hands (white gloves) ----------------
export function drawHand(ctx, x, y, r, ang, side, kind, ow) {
  ctx.save(); ctx.translate(x, y);
  // ang = direction of forearm (0 = down). rotate so +y points along forearm
  const dir = side * Math.sin(ang), dirY = Math.cos(ang);
  ctx.rotate(Math.atan2(-dir, dirY));
  ctx.scale(side < 0 ? -1 : 1, 1);
  const lw = ow * 0.9;
  if (kind === 'fist') {
    circle(ctx, 0, r * 0.35, r * 0.95); fillStroke(ctx, '#ffffff', C.ink, lw);
    ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.6; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(r * (-0.45 + k * 0.45), r * 0.95, r * 0.25, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  } else if (kind === 'point') {
    ell(ctx, 0, r * 0.3, r * 0.85, r * 0.8); fillStroke(ctx, '#ffffff', C.ink, lw);
    rr(ctx, -r * 0.24, r * 0.6, r * 0.48, r * 1.25, r * 0.24); fillStroke(ctx, '#ffffff', C.ink, lw);
    ell(ctx, r * 0.7, r * 0.15, r * 0.3, r * 0.42, -0.5); fillStroke(ctx, '#ffffff', C.ink, lw);
  } else if (kind === 'thumb') {
    circle(ctx, 0, r * 0.35, r * 0.9); fillStroke(ctx, '#ffffff', C.ink, lw);
    rr(ctx, -r * 0.2, -r * 0.9, r * 0.42, r * 1.05, r * 0.21); fillStroke(ctx, '#ffffff', C.ink, lw);
  } else if (kind === 'hold') { // cupped, holding something
    ell(ctx, 0, r * 0.4, r * 0.95, r * 0.75); fillStroke(ctx, '#ffffff', C.ink, lw);
    ctx.strokeStyle = C.ink; ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.65); ctx.lineTo(r * 0.5, r * 0.65); ctx.stroke();
  } else { // open glove: palm + 4 fingers fanned
    const fingers = kind === 'wave' ? [-0.55, -0.18, 0.18, 0.55] : [-0.45, -0.15, 0.15, 0.45];
    fingers.forEach((a, i) => { ctx.save(); ctx.rotate(a * 0.7); rr(ctx, -r * 0.2, r * 0.45, r * 0.4, r * (i === 0 ? 0.85 : 1.05), r * 0.2); fillStroke(ctx, '#ffffff', C.ink, lw); ctx.restore(); });
    circle(ctx, 0, r * 0.35, r * 0.82); fillStroke(ctx, '#ffffff', C.ink, lw);
    ell(ctx, r * 0.78, r * 0.1, r * 0.25, r * 0.4, -0.6); fillStroke(ctx, '#ffffff', C.ink, lw);
    ctx.fillStyle = '#ffffff'; circle(ctx, 0, r * 0.36, r * 0.74); ctx.fill();
  }
  ctx.restore();
}

// ---------------- face ----------------
export function drawFace(ctx, spec, hx, hy, R, ow, p) {
  // Features sit on a sphere: yaw (-1..1, about +-72 deg) slides them across the head and foreshortens them.
  const PHI = (p.yaw || 0) * 1.25;
  const onS = a => hx + Math.sin(a) * R * 0.94, kS = a => Math.max(0.14, Math.cos(a));
  const ly = (p.lookY || 0) * 0.16 * R;
  const ey = hy + 0.06 * R + ly;
  const eyes = p.blink ? 'closed' : (p.eyes || 'open');
  const ink = C.ink;
  const squash = (x, k, fn) => { ctx.save(); ctx.translate(x, 0); ctx.scale(k, 1); ctx.translate(-x, 0); fn(); ctx.restore(); };
  const EA = side => side * 0.36 + PHI; // eye angle on the sphere
  const eyeX = side => onS(EA(side)), eyeK = side => kS(EA(side)), eyeVis = side => Math.cos(EA(side)) > 0.1;
  ctx.save(); circle(ctx, hx, hy, R * 0.99); ctx.clip();
  // blush
  if (p.blush) { ctx.save(); ctx.globalAlpha = 0.45 * p.blush; ctx.fillStyle = '#ff8fb0'; for (const sd of [-1, 1]) { const a = sd * 0.62 + PHI; if (Math.cos(a) > 0.1) { ell(ctx, onS(a), ey + 0.3 * R, 0.17 * R * kS(a), 0.09 * R); ctx.fill(); } } ctx.restore(); }
  const gaze = p.pupil !== undefined ? p.pupil : (p.yaw || 0) * 0.6;
  for (const side of [-1, 1]) {
    if (!eyeVis(side)) continue;
    const x = eyeX(side);
    const pupilDX = gaze * 0.06 * R;
    squash(x, eyeK(side), () => {
    ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'round';
    if (eyes === 'open' || eyes === 'wide' || eyes === 'sad') {
      const rx = (eyes === 'wide' ? 0.16 : 0.12) * R, ry = (eyes === 'wide' ? 0.2 : 0.16) * R;
      ell(ctx, x + pupilDX, ey, rx, ry); ctx.fill();
      ctx.fillStyle = '#ffffff'; circle(ctx, x + pupilDX + rx * 0.35, ey - ry * 0.4, rx * 0.32); ctx.fill();
      if (eyes === 'sad') { ctx.lineWidth = ow * 0.8; ctx.beginPath(); ctx.moveTo(x - side * 0.02 * R - 0.15 * R, ey - 0.13 * R + side * 0.04 * R); ctx.lineTo(x + 0.15 * R, ey - 0.13 * R - side * 0.04 * R); ctx.stroke(); }
    } else if (eyes === 'smug' || eyes === 'tired') {
      const lid = eyes === 'tired' ? 0.0 : -0.03;
      ctx.lineWidth = 0.075 * R;
      ctx.beginPath(); ctx.moveTo(x - 0.17 * R, ey + lid * R); ctx.lineTo(x + 0.17 * R, ey + lid * R); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x + pupilDX + 0.01 * R, ey + lid * R, 0.13 * R, eyes === 'tired' ? 0.07 * R : 0.11 * R, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#ffffff'; circle(ctx, x + pupilDX + 0.06 * R, ey + 0.035 * R, 0.022 * R); ctx.fill();
      if (eyes === 'tired') { ctx.globalAlpha = 0.5; ctx.lineWidth = ow * 0.6; ctx.beginPath(); ctx.arc(x, ey + 0.06 * R, 0.13 * R, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.globalAlpha = 1; }
    } else if (eyes === 'happy') {
      ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.arc(x, ey + 0.06 * R, 0.13 * R, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (eyes === 'closed') {
      ctx.lineWidth = 0.065 * R; ctx.beginPath(); ctx.arc(x, ey - 0.04 * R, 0.13 * R, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    } else if (eyes === 'squint') {
      ctx.lineWidth = 0.07 * R; ctx.beginPath(); ctx.moveTo(x - 0.15 * R, ey); ctx.lineTo(x + 0.15 * R, ey); ctx.stroke();
    } else if (eyes === 'dizzy') {
      ctx.lineWidth = 0.05 * R; ctx.beginPath(); for (let a = 0; a < 12; a += 0.3) { const rr2 = a * 0.012 * R; ctx.lineTo(x + Math.cos(a) * rr2, ey + Math.sin(a) * rr2); } ctx.stroke();
    } else if (eyes === 'star') {
      ctx.fillStyle = '#ffd23f'; star(ctx, x, ey, 0.17 * R, 0.07 * R, 5); ctx.fill(); ctx.lineWidth = ow * 0.6; ctx.stroke();
    } else if (eyes === 'dots') {
      circle(ctx, x, ey, 0.06 * R); ctx.fill();
    }
    if (spec.lashes && (eyes === 'open' || eyes === 'smug' || eyes === 'wide')) { ctx.lineWidth = ow * 0.6; ctx.beginPath(); ctx.moveTo(x + side * 0.15 * R, ey - 0.08 * R); ctx.lineTo(x + side * 0.24 * R, ey - 0.15 * R); ctx.stroke(); }
    });
  }
  // brows
  const by = hy - 0.3 * R + ly - (p.browUp || 0) * 0.08 * R;
  const bt = p.brows || 'neutral';
  ctx.strokeStyle = spec.hair === 'sidewhite' ? '#b9b3cf' : ink; ctx.lineWidth = 0.1 * R; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    if (!eyeVis(side)) continue;
    const x = eyeX(side);
    let inY = 0, outY = 0, arch = -0.05;
    if (bt === 'raised') { inY = -0.08; outY = -0.06; arch = -0.08; }
    if (bt === 'angry' || bt === 'focus') { inY = 0.07; outY = -0.04; arch = 0; }
    if (bt === 'sad' || bt === 'worried') { inY = -0.08; outY = 0.05; arch = -0.02; }
    if (bt === 'skeptic') { if (side > 0) { inY = -0.1; outY = -0.12; arch = -0.06; } else { inY = 0.04; outY = 0.03; arch = 0; } }
    if (bt === 'flat') { arch = 0; }
    squash(x, eyeK(side), () => {
      const xi = x - side * 0.17 * R, xo = x + side * 0.19 * R;
      ctx.beginPath(); ctx.moveTo(xi, by + inY * R); ctx.quadraticCurveTo(x, by + (arch + (inY + outY) / 2) * R - 0.04 * R, xo, by + outY * R); ctx.stroke();
    });
  }
  // mouth
  const MA = PHI + (p.mouthX || 0);
  const mx = onS(MA), my = hy + 0.44 * R + ly, mk = kS(MA) * 0.85 + 0.15;
  const m = p.mouth || 'smile', talk = p.talk || 0;
  ctx.lineWidth = 0.065 * R; ctx.strokeStyle = ink; ctx.fillStyle = ink;
  squash(mx, mk, () => {
  if (m === 'smile') { ctx.beginPath(); ctx.arc(mx, my - 0.12 * R, 0.16 * R, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke(); }
  else if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - 0.14 * R, my - 0.02 * R); ctx.quadraticCurveTo(mx + 0.02 * R, my + 0.08 * R, mx + 0.17 * R, my - 0.06 * R); ctx.stroke(); }
  else if (m === 'flat') { ctx.beginPath(); ctx.moveTo(mx - 0.1 * R, my); ctx.lineTo(mx + 0.1 * R, my); ctx.stroke(); }
  else if (m === 'frown') { ctx.beginPath(); ctx.arc(mx, my + 0.12 * R, 0.13 * R, Math.PI * 1.25, Math.PI * 1.75); ctx.stroke(); }
  else if (m === 'wobble') { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12; ctx.lineTo(mx - 0.16 * R + u * 0.32 * R, my + 0.02 * R + Math.sin(u * Math.PI * 4 + (p.t || 0) * 30) * 0.025 * R); } ctx.stroke(); }
  else if (m === 'o') { ell(ctx, mx, my, 0.06 * R, 0.08 * R + talk * 0.03 * R); ctx.fill(); }
  else if (m === 'open' || m === 'talk' || m === 'grin' || m === 'shout' || m === 'laugh') {
    const op = m === 'talk' ? 0.25 + 0.75 * talk : (m === 'shout' ? 1.3 : m === 'laugh' ? 0.75 + 0.55 * talk : 1);
    const w = (m === 'grin' || m === 'laugh' ? 0.26 : 0.17) * R, h = (m === 'grin' || m === 'laugh' ? 0.2 : 0.17) * R * op;
    ctx.beginPath(); ctx.moveTo(mx - w, my - 0.04 * R); ctx.lineTo(mx + w, my - 0.04 * R); ctx.quadraticCurveTo(mx + w, my - 0.04 * R + h * 1.6, mx, my - 0.04 * R + h * 1.6); ctx.quadraticCurveTo(mx - w, my - 0.04 * R + h * 1.6, mx - w, my - 0.04 * R); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#9f7ee8'; ell(ctx, mx + 0.02 * R, my - 0.04 * R + h * 1.6, w * 0.6, h * 0.7); ctx.fill();
    if (m === 'grin' || m === 'laugh') { ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - w, my - 0.05 * R, w * 2, h * 0.45); }
    ctx.restore();
  } else if (m === 'chew') { const k = Math.abs(Math.sin((p.t || 0) * 14)); ell(ctx, mx, my, 0.12 * R, 0.03 * R + 0.05 * R * k); ctx.fill(); }
  else if (m === 'tiny') { ctx.beginPath(); ctx.arc(mx, my - 0.05 * R, 0.07 * R, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  // mustache
  if (spec.stache) {
    const big = spec.bigStache ? 1.35 : 1; const tw = Math.sin((p.t || 0) * 40) * (p.twitch || 0) * 0.05 * R;
    ctx.fillStyle = spec.stache; ctx.strokeStyle = ink; ctx.lineWidth = ow * 0.8;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(mx + sd * 0.16 * R * big, my - 0.1 * R + (sd > 0 ? tw : -tw), 0.2 * R * big, 0.09 * R * big, sd * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  }
  });
  ctx.restore();
  // glasses (outside clip so frames can touch the outline)
  if (spec.glasses) {
    ctx.strokeStyle = spec.glasses === 'square' ? '#3a2a80' : '#5a3b2a'; ctx.lineWidth = ow * 1.0;
    for (const side of [-1, 1]) { if (!eyeVis(side)) continue; const x = eyeX(side); squash(x, eyeK(side), () => { if (spec.glasses === 'square') rr(ctx, x - 0.2 * R, ey - 0.17 * R, 0.4 * R, 0.32 * R, 0.08 * R); else circle(ctx, x, ey, 0.21 * R); ctx.stroke(); ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); }); }
    if (eyeVis(-1) && eyeVis(1)) { ctx.beginPath(); ctx.moveTo(eyeX(-1) + 0.2 * R * eyeK(-1), ey - 0.02 * R); ctx.lineTo(eyeX(1) - 0.2 * R * eyeK(1), ey - 0.02 * R); ctx.stroke(); }
  }
  if (spec.goggles) { ctx.save(); ctx.globalAlpha = 0.9; const gx = onS(PHI), gk = kS(PHI) * 0.7 + 0.3; squash(gx, gk, () => { rr(ctx, gx - 0.62 * R, ey - 0.22 * R, 1.24 * R, 0.42 * R, 0.18 * R); ctx.fillStyle = 'rgba(160,220,255,0.35)'; ctx.fill(); ctx.strokeStyle = '#3b7fd6'; ctx.lineWidth = ow * 1.2; ctx.stroke(); }); ctx.restore(); }
  if (spec.earrings) { for (const sd of [-1, 1]) { const a = sd * 1.45 + PHI; if (Math.cos(a) < -0.05) continue; circle(ctx, hx + Math.sin(a) * R * 0.98, hy + 0.3 * R, 0.07 * R); fillStroke(ctx, spec.earrings, C.ink, ow * 0.5); } }
  if (p.sweat) { ctx.save(); ctx.translate(onS(0.62 + PHI * 0.6), hy - 0.35 * R + (p.sweatY || 0) * R); ctx.beginPath(); ctx.moveTo(0, -0.14 * R); ctx.quadraticCurveTo(0.1 * R, 0.02 * R, 0, 0.06 * R); ctx.quadraticCurveTo(-0.1 * R, 0.02 * R, 0, -0.14 * R); fillStroke(ctx, '#8fd3ff', C.ink, ow * 0.6); ctx.restore(); }
  if (p.tears) { ctx.save(); ctx.globalAlpha = 0.9; for (const side of [-1, 1]) { if (!eyeVis(side)) continue; const x = eyeX(side); ctx.fillStyle = '#7fc8ff'; ctx.beginPath(); ctx.moveTo(x - 0.05 * R, ey + 0.1 * R); ctx.lineTo(x + 0.05 * R, ey + 0.1 * R); ctx.lineTo(x + 0.06 * R, ey + (0.25 + p.tears * 0.4) * R); ctx.lineTo(x - 0.06 * R, ey + (0.25 + p.tears * 0.4) * R); ctx.fill(); } ctx.restore(); }
}
export function star(ctx, x, y, r1, r2, n = 5, rot = -Math.PI / 2) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); }

// ---------------- hair ----------------
function drawHairBack(ctx, spec, hx, hy, R, ow, back, yaw = 0) {
  const h = spec.hair; if (!h) return;
  ctx.fillStyle = spec.hairCol; ctx.strokeStyle = C.ink; ctx.lineWidth = ow;
  if (h === 'bob') { ctx.beginPath(); ctx.moveTo(hx - R * 1.12, hy + R * 0.55); ctx.quadraticCurveTo(hx - R * 1.25, hy - R * 1.2, hx, hy - R * 1.12); ctx.quadraticCurveTo(hx + R * 1.25, hy - R * 1.2, hx + R * 1.12, hy + R * 0.55); ctx.quadraticCurveTo(hx, hy + R * 0.7, hx - R * 1.12, hy + R * 0.55); ctx.fill(); ctx.stroke(); }
  if (h === 'ponytail') { ctx.beginPath(); ctx.ellipse(hx + R * 0.95 * (yaw > 0.25 ? -1 : 1), hy - R * 0.2, R * 0.35, R * 0.75, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  if (h === 'bun' || h === 'oldbun' || h === 'hairnet') { circle(ctx, hx, hy - R * 1.08, R * 0.38); ctx.fill(); ctx.stroke(); }
}
function drawHairFront(ctx, spec, hx, hy, R, ow, back, p) {
  const h = spec.hair; if (!h) return;
  ctx.fillStyle = spec.hairCol; ctx.strokeStyle = C.ink; ctx.lineWidth = ow; ctx.lineJoin = 'round';
  const cap = (top, side, fr = 0.15) => { ctx.beginPath(); ctx.arc(hx, hy, R * 1.02, Math.PI * (1 + fr), Math.PI * (2 - fr)); ctx.quadraticCurveTo(hx + R * 0.4, hy - R * top, hx, hy - R * top); ctx.quadraticCurveTo(hx - R * 0.4, hy - R * top, hx - R * Math.cos(Math.PI * fr) * 1.02, hy - R * Math.sin(Math.PI * fr) * 1.02); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  if (h === 'bob') {
    ctx.beginPath(); ctx.moveTo(hx - R * 1.04, hy - R * 0.05); ctx.quadraticCurveTo(hx - R * 1.05, hy - R * 1.08, hx, hy - R * 1.06); ctx.quadraticCurveTo(hx + R * 1.05, hy - R * 1.08, hx + R * 1.04, hy - R * 0.05);
    if (!back) { ctx.lineTo(hx + R * 0.7, hy - R * 0.32); ctx.quadraticCurveTo(hx, hy - R * 0.5, hx - R * 0.7, hy - R * 0.32); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (spec.clip && !back) { ctx.save(); ctx.translate(hx + R * 0.62, hy - R * 0.62); ctx.fillStyle = spec.clip; star(ctx, 0, 0, R * 0.17, R * 0.08); ctx.fill(); ctx.lineWidth = ow * 0.7; ctx.stroke(); ctx.restore(); }
  } else if (h === 'bun' || h === 'oldbun' || h === 'hairnet') {
    ctx.beginPath(); ctx.arc(hx, hy, R * 1.03, Math.PI * 1.08, Math.PI * 1.92); ctx.quadraticCurveTo(hx + R * 0.3, hy - R * 0.55, hx, hy - R * 0.62); ctx.quadraticCurveTo(hx - R * 0.5, hy - R * 0.5, hx - R * 1.0, hy - R * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (h === 'hairnet') { ctx.save(); circle(ctx, hx, hy - R * 1.08, R * 0.38); ctx.clip(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = ow * 0.4; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(hx + k * 0.2 * R, hy - R * 1.4); ctx.lineTo(hx + k * 0.2 * R + 0.4 * R, hy - R * 0.4); ctx.stroke(); } ctx.restore(); }
  } else if (h === 'sidewhite') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + sd * R * 0.78, hy - R * 0.62); ctx.quadraticCurveTo(hx + sd * R * 1.28, hy - R * 0.55, hx + sd * R * 1.12, hy - R * 0.2); ctx.quadraticCurveTo(hx + sd * R * 1.3, hy + R * 0.05, hx + sd * R * 0.98, hy + R * 0.2); ctx.quadraticCurveTo(hx + sd * R * 0.9, hy - R * 0.2, hx + sd * R * 0.78, hy - R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  } else if (h === 'curly') {
    const pts = [[-0.8, -0.55], [-0.55, -0.85], [-0.2, -1.0], [0.2, -1.0], [0.55, -0.85], [0.82, -0.55], [-0.35, -0.65], [0.35, -0.65], [0, -0.75]];
    pts.forEach(([a, b]) => { circle(ctx, hx + a * R, hy + b * R, R * 0.3); ctx.fill(); ctx.stroke(); });
    pts.forEach(([a, b]) => { circle(ctx, hx + a * R, hy + b * R, R * 0.27); ctx.fill(); });
  } else if (h === 'combover') {
    cap(0.9, 1, 0.12); ctx.save(); ctx.strokeStyle = spec.hairSh; ctx.lineWidth = ow * 0.6; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(hx - R * 0.7 + k * 0.3 * R, hy - R * 0.75); ctx.quadraticCurveTo(hx - R * 0.4 + k * 0.3 * R, hy - R * 1.0, hx - R * 0.1 + k * 0.3 * R, hy - R * 0.85); ctx.stroke(); } ctx.restore();
  } else if (h === 'ponytail') {
    cap(1.0, 1, 0.1); ctx.save(); ctx.fillStyle = '#e25a8a'; circle(ctx, hx + R * 0.8, hy - R * 0.62, R * 0.1); ctx.fill(); ctx.restore();
  } else if (h === 'slick') {
    ctx.beginPath(); ctx.arc(hx, hy, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(hx + R * 0.7, hy - R * 0.35, hx - R * 0.1, hy - R * 0.62); ctx.quadraticCurveTo(hx - R * 0.6, hy - R * 0.55, hx - R * 1.0, hy - R * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = 0.5; ctx.lineWidth = ow * 0.8; ctx.beginPath(); ctx.arc(hx + R * 0.1, hy - R * 0.2, R * 0.75, Math.PI * 1.3, Math.PI * 1.55); ctx.stroke(); ctx.restore();
  } else if (h === 'part') {
    ctx.beginPath(); ctx.arc(hx, hy, R * 1.03, Math.PI * 1.06, Math.PI * 1.94); ctx.lineTo(hx + R * 0.2, hy - R * 0.5); ctx.quadraticCurveTo(hx - R * 0.5, hy - R * 0.55, hx - R * 1.0, hy - R * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (h === 'short') {
    cap(0.75, 1, 0.08);
  } else if (h === 'spiky') {
    ctx.beginPath(); ctx.moveTo(hx - R * 0.95, hy - R * 0.35); for (let k = 0; k <= 8; k++) { const u = k / 8; ctx.lineTo(hx - R * 0.95 + u * R * 1.9, hy - R * (k % 2 ? 1.25 : 0.95) - Math.sin(u * Math.PI) * R * 0.1); } ctx.lineTo(hx + R * 0.95, hy - R * 0.35); ctx.quadraticCurveTo(hx, hy - R * 0.65, hx - R * 0.95, hy - R * 0.35); ctx.fill(); ctx.stroke();
  } else if (h === 'cap') {
    ctx.fillStyle = spec.hairCol; ctx.beginPath(); ctx.arc(hx, hy - R * 0.08, R * 1.02, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(hx + R * 0.15, hy - R * 0.1, R * 1.15, R * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    circle(ctx, hx, hy - R * 1.08, R * 0.08); ctx.fill(); ctx.stroke();
  }
}
export function drawCrown(ctx, x, y, w, ow, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(-w * 0.6, w * 0.25); ctx.lineTo(-w * 0.62, -w * 0.25); ctx.lineTo(-w * 0.32, 0); ctx.lineTo(0, -w * 0.38); ctx.lineTo(w * 0.32, 0); ctx.lineTo(w * 0.62, -w * 0.25); ctx.lineTo(w * 0.6, w * 0.25); ctx.closePath();
  fillStroke(ctx, '#ffd23f', C.ink, ow);
  ctx.fillStyle = '#ff6f9d'; circle(ctx, 0, w * 0.08, w * 0.07); ctx.fill(); ctx.fillStyle = '#5bc0ff'; circle(ctx, -w * 0.33, w * 0.12, w * 0.05); ctx.fill(); circle(ctx, w * 0.33, w * 0.12, w * 0.05); ctx.fill();
  ctx.restore();
}

// ---------------- dog (Pickles) ----------------
export function drawDog(ctx, x, y, R, p = {}) {
  const ow = Math.max(1.5, R * 0.06), t = p.t || 0;
  ctx.save(); ctx.translate(x, y);
  ctx.globalAlpha = 0.22; ell(ctx, 0, 0, R * 1.2, R * 0.22); ctx.fillStyle = '#1a0f30'; ctx.fill(); ctx.globalAlpha = 1;
  const fur = '#d9a066', furSh = '#b97f4a', ear = '#8a5a34';
  // tail
  const wag = Math.sin(t * (p.wag || 8)) * 0.5;
  ctx.save(); ctx.translate(R * 0.7, -R * 0.5); ctx.rotate(-0.8 + wag); ell(ctx, 0, -R * 0.35, R * 0.13, R * 0.4); fillStroke(ctx, fur, C.ink, ow); ctx.restore();
  // body (sitting)
  ctx.beginPath(); ctx.ellipse(0, -R * 0.65, R * 0.75, R * 0.72, 0, 0, Math.PI * 2); fillStroke(ctx, fur, C.ink, ow);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -R * 0.65, R * 0.75, R * 0.72, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#f3dcc0'; ell(ctx, 0, -R * 0.55, R * 0.35, R * 0.55); ctx.fill(); ctx.fillStyle = furSh; ell(ctx, -R * 0.8, -R * 0.5, R * 0.35, R * 0.8); ctx.fill(); ctx.restore();
  // front paws
  for (const sd of [-1, 1]) { ell(ctx, sd * R * 0.3, -R * 0.08, R * 0.2, R * 0.13); fillStroke(ctx, '#f3dcc0', C.ink, ow); }
  // head
  const hy = -R * 1.5 + Math.sin(t * 3) * R * 0.02, hx = (p.look || 0) * R * 0.1;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(hx + sd * R * 0.62, hy - R * 0.2); ctx.rotate(sd * (0.25 + Math.sin(t * 2 + sd) * 0.05)); ell(ctx, 0, R * 0.3, R * 0.22, R * 0.48); fillStroke(ctx, ear, C.ink, ow); ctx.restore(); }
  ell(ctx, hx, hy, R * 0.68, R * 0.6); fillStroke(ctx, fur, C.ink, ow);
  ell(ctx, hx, hy + R * 0.22, R * 0.36, R * 0.27); fillStroke(ctx, '#f3dcc0', C.ink, ow * 0.8);
  ell(ctx, hx, hy + R * 0.08, R * 0.12, R * 0.08); ctx.fillStyle = C.ink; ctx.fill();
  if (p.tongue) { ctx.save(); ctx.beginPath(); ctx.ellipse(hx + R * 0.05, hy + R * 0.48, R * 0.1, R * 0.15, 0, 0, Math.PI * 2); fillStroke(ctx, '#ff7f9c', C.ink, ow * 0.7); ctx.restore(); }
  if (p.bark) { ell(ctx, hx, hy + R * 0.36, R * 0.13, R * 0.1 + Math.abs(Math.sin(t * 18)) * R * 0.08); ctx.fillStyle = C.ink; ctx.fill(); }
  for (const sd of [-1, 1]) { ell(ctx, hx + sd * R * 0.25, hy - R * 0.1, R * 0.08, R * 0.11); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = '#fff'; circle(ctx, hx + sd * R * 0.25 + R * 0.03, hy - R * 0.14, R * 0.03); ctx.fill(); }
  // collar
  ctx.strokeStyle = '#e2483c'; ctx.lineWidth = R * 0.1; ctx.beginPath(); ctx.arc(hx, hy + R * 0.25, R * 0.5, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
  circle(ctx, hx, hy + R * 0.75, R * 0.08); fillStroke(ctx, '#ffd23f', C.ink, ow * 0.6);
  ctx.restore();
  return { top: [x + hx, y + hy - R * 0.6] };
}
