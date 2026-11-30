// The channel mascot. Head + suit pixels are the user's original artwork (cut, never redrawn).
// Only the thin black limbs are drawn live, matched to the original stroke width/colour.
import { clamp, lerp, noise, ease } from './core.js';
import { poseAt, elbow, keyAt } from './pose.js';

const ORIGIN = [1392, 1528];           // ground point between the feet, rig px
const LIMB = '#141414';
const MOUTH_LINE = '#3a2420';
export const EXPR = {
  smile: { mouth: 'orig' }, neutral: { mouth: 'flat' }, happy: { mouth: 'grin', brow: [-6, 0, -6, 0] },
  laugh: { mouth: 'grin', lid: .45, brow: [-8, 0, -8, 0] }, talk: { mouth: 'talk' },
  surprised: { mouth: 'o', brow: [-14, 0, -14, 0] }, shock: { mouth: 'gasp', brow: [-22, -4, -22, 4] },
  sad: { mouth: 'frown', brow: [0, -12, 0, 12] }, worried: { mouth: 'wavy', brow: [-4, -14, -4, 14] },
  angry: { mouth: 'frown', brow: [8, 16, 8, -16] }, skeptical: { mouth: 'smirkL', brow: [-14, -6, 6, 0] },
  confused: { mouth: 'wavy', brow: [-14, -8, 2, 0] }, determined: { mouth: 'flat', brow: [6, 10, 6, -10] },
  awe: { mouth: 'o', brow: [-16, 0, -16, 0] }, smug: { mouth: 'smirk', lid: .3, brow: [4, 0, 4, 0] },
  fear: { mouth: 'gaspWide', brow: [-10, -14, -10, 14] }, meh: { mouth: 'flat', lid: .38 },
  sly: { mouth: 'smirk', brow: [-10, -6, 4, 4] }, grin: { mouth: 'grin' }, talkSmile: { mouth: 'talk', brow: [-4, 0, -4, 0] },
  talkSerious: { mouth: 'talk', brow: [5, 8, 5, -8] }, talkWorried: { mouth: 'talk', brow: [-3, -12, -3, 12] },
};

export class Mascot {
  constructor(A) { this.A = A; this.rig = A.rig; }
  // st: {x,y,s,flip, poseKeys, faceKeys:[{t,expr}], words(for talk), stick, headRot, lean, walk}
  draw(ctx, t, st) {
    const rig = this.rig, P = rig.pts, A = this.A;
    const s = st.s ?? .42, flip = st.flip ? -1 : 1;
    const pose = st.pose || poseAt(t, st.poseKeys || [{ t: -99, pose: 'idle' }]);
    const L = 195, LL = 112; // arm segment, leg segment
    ctx.save();
    ctx.translate(st.x, st.y);
    ctx.rotate((st.lean || 0) * Math.PI / 180);
    ctx.scale(s * flip, s);
    ctx.translate(-ORIGIN[0], -ORIGIN[1]);
    const breathe = Math.sin(t * 2.1 + (st.seed || 0)) * .006;
    let walkPh = st.walk ? t * 9 : null;
    // --- legs
    const legs = [['L', P.hipL, P.footL, P.toeL, -1], ['R', P.hipR, P.footR, P.toeR, 1]];
    for (const [k, hip, foot, toe, side] of legs) {
      const lp = k === 'L' ? pose.legL : pose.legR;
      const rest = k === 'L' ? -.06 : .06;
      let fx = foot[0] + (lp.x - rest) * 224, fy = hip[1] + (foot[1] - hip[1]) * lp.y;
      if (walkPh != null) { const ph = walkPh + (k === 'L' ? 0 : Math.PI); fx += Math.sin(ph) * 46 * side * -1; fy -= Math.max(0, Math.cos(ph)) * 26; }
      const [ex, ey] = elbow(hip, [fx, fy], 113, side > 0 ? 1 : -1);
      ctx.beginPath(); ctx.moveTo(hip[0], hip[1] - 20);
      ctx.quadraticCurveTo(2 * ex - (hip[0] + fx) / 2, 2 * ey - (hip[1] - 20 + fy) / 2, fx, fy);
      ctx.lineTo(fx + (toe[0] - foot[0]), fy + (toe[1] - foot[1]));
      ctx.strokeStyle = LIMB; ctx.lineWidth = rig.limbWidth; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    }
    // --- torso (original pixels)
    const T = rig.torso;
    ctx.save(); ctx.translate(T.x + T.w / 2, T.y + T.h); ctx.scale(1 - breathe * .5, 1 + breathe);
    ctx.drawImage(A.torso, -T.w / 2, -T.h, T.w, T.h); ctx.restore();
    // --- head (original pixels) with expression layers
    const hr = (st.headRot || 0) + Math.sin(t * 1.3 + (st.seed || 0)) * .9 + (walkPh != null ? Math.sin(walkPh * 2) * 1.2 : 0);
    ctx.save(); ctx.translate(P.neck[0], P.neck[1] - breathe * 300); ctx.rotate(hr * Math.PI / 180); ctx.translate(-P.neck[0], -P.neck[1]);
    this.drawHead(ctx, t, st);
    ctx.restore();
    // --- arms (drawn over torso)
    for (const k of ['L', 'R']) {
      const S = k === 'L' ? P.shoulderL : P.shoulderR;
      const hp = pose[k];
      const target = [S[0] + hp.x * 2 * L, S[1] + hp.y * 2 * L];
      const [ex, ey, hx, hy] = elbow(S, target, L, hp.bend);
      ctx.beginPath(); ctx.moveTo(S[0], S[1]);
      ctx.quadraticCurveTo(2 * ex - (S[0] + hx) / 2, 2 * ey - (S[1] + hy) / 2, hx, hy);
      ctx.strokeStyle = LIMB; ctx.lineWidth = rig.limbWidth; ctx.lineCap = 'round'; ctx.stroke();
      // hand: little fork (thumb branch) like the original drawing
      let ux = hx - ex, uy = hy - ey; const ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul;
      const a = (k === 'L' ? -1 : 1) * 38 * Math.PI / 180 * (hp.bend === (k === 'L' ? 1 : -1) ? 1 : -1);
      const tx = ux * Math.cos(a) - uy * Math.sin(a), ty = ux * Math.sin(a) + uy * Math.cos(a);
      const bx = hx - ux * 40, by = hy - uy * 40;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + tx * 38, by + ty * 38);
      ctx.lineWidth = rig.limbWidth * .92; ctx.stroke();
      if (st.stick && st.stick.arm === k) {
        let sx = ux, sy = uy;
        if (st.stick.angle != null) { const an = st.stick.angle * Math.PI / 180; sx = Math.cos(an) * flip; sy = Math.sin(an); }
        const len = st.stick.len || 520;
        ctx.beginPath(); ctx.moveTo(hx - sx * 30, hy - sy * 30); ctx.lineTo(hx + sx * len, hy + sy * len);
        ctx.strokeStyle = '#6a3d1e'; ctx.lineWidth = 11; ctx.stroke();
      }
      if (st.holding && st.holding.arm === k) { st._handPos = st._handPos || {}; st._handPos[k] = [hx, hy]; }
    }
    if (st.holdDraw) {
      for (const k of Object.keys(st._handPos || {})) {
        const [hx, hy] = st._handPos[k]; ctx.save(); ctx.translate(hx, hy); ctx.scale(1 / s, 1 / s); st.holdDraw(ctx); ctx.restore();
      }
    }
    ctx.restore();
  }
  drawHead(ctx, t, st) {
    const A = this.A, rig = this.rig, F = rig.features;
    const fk = st.faceKeys ? keyAt(t, st.faceKeys) : { expr: st.expr || 'smile' };
    let ex = EXPR[fk.expr] || EXPR.smile;
    const talking = ex.mouth === 'talk';
    let open = 0;
    if (talking) {
      open = talkOpen(t, st.words);
      if (open < .05) ex = { ...ex, mouth: fk.expr === 'talkSerious' ? 'flat' : fk.expr === 'talkWorried' ? 'flat' : 'orig' };
    }
    // ease brows between expressions
    const bp = ease.out(clamp((t - (fk.t ?? -99)) / .18));
    const br = (ex.brow || [0, 0, 0, 0]).map(v => v * bp);
    const plain = ex.mouth === 'orig' && !ex.brow && !ex.lid;
    const HB = rig.head_base;
    if (plain) ctx.drawImage(A.head_full, HB.x, HB.y, HB.w, HB.h);
    else {
      ctx.drawImage(A.head_base, HB.x, HB.y, HB.w, HB.h);
      for (const [k, i] of [['brow_l', 0], ['brow_r', 2]]) {
        const f = F[k]; ctx.save(); ctx.translate(f.x + f.w / 2, f.y + f.h / 2 + br[i]); ctx.rotate(br[i + 1] * Math.PI / 180);
        ctx.drawImage(A[k], -f.w / 2, -f.h / 2, f.w, f.h); ctx.restore();
      }
      if (ex.mouth === 'orig') { const f = F.mouth; ctx.drawImage(A.mouth, f.x, f.y, f.w, f.h); }
      else drawMouth(ctx, ex.mouth, open, F.mouth);
    }
    // blink + lids
    const lid = Math.max(ex.lid || 0, blinkAt(t, st.seed || 0));
    if (lid > .02) for (const e of rig.eyes) drawLid(ctx, e, lid, rig.skin);
  }
}

function talkOpen(t, words) {
  if (!words) return .5 + .5 * Math.sin(t * 18);
  // binary search the active word
  let lo = 0, hi = words.length - 1, w = null;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (words[m].e < t) lo = m + 1; else if (words[m].s > t) hi = m - 1; else { w = words[m]; break; } }
  if (!w) return 0;
  const d = w.e - w.s, ph = (t - w.s) / Math.max(d, .08);
  const syl = Math.max(1, Math.round(d / .17));
  return clamp(.25 + .75 * Math.abs(Math.sin(ph * Math.PI * syl)));
}
function blinkAt(t, seed) {
  const period = 3.7 + (seed % 3) * .6, ph = (t + seed * 1.37) % period;
  if (ph < .07) return ph / .07; if (ph < .14) return 1 - (ph - .07) / .07; return 0;
}
function drawLid(ctx, e, f, skin) {
  ctx.save();
  ctx.beginPath(); ctx.ellipse(e.cx, e.cy, e.rx + 5, e.ry + 7, 0, 0, Math.PI * 2); ctx.clip();
  const top = e.cy - e.ry - 8, h = (2 * e.ry + 14) * f;
  ctx.fillStyle = `rgb(${skin[0]},${skin[1]},${skin[2]})`; ctx.fillRect(e.cx - e.rx - 8, top, 2 * e.rx + 16, h);
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(e.cx, top + h - 3, e.rx + 2, 7, 0, 0.15, Math.PI - .15);
  ctx.strokeStyle = '#2a1a14'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
}
function drawMouth(ctx, kind, open, f) {
  const mx = f.x + f.w / 2, my = f.y + 30;
  ctx.save(); ctx.translate(mx, my);
  ctx.strokeStyle = MOUTH_LINE; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const dark = '#5b1f1c', tongue = '#d9746b';
  const path = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]); };
  switch (kind) {
    case 'flat': path([[-62, 2], [0, 5], [62, 1]]); ctx.stroke(); break;
    case 'frown': path([[-62, 18], [-30, -2], [30, -2], [62, 18]]); ctx.stroke(); break;
    case 'smirk': path([[-54, 6], [0, 8], [40, 0], [62, -14]]); ctx.stroke(); break;
    case 'smirkL': path([[-62, -14], [-40, 0], [0, 8], [54, 6]]); ctx.stroke(); break;
    case 'wavy': { const pts = []; for (let i = 0; i <= 12; i++) { const x = -62 + i * 124 / 12; pts.push([x, Math.sin(i / 12 * Math.PI * 3) * 7 + 4]); } path(pts); ctx.stroke(); break; }
    case 'o': case 'gasp': case 'gaspWide': {
      const [rx, ry] = kind === 'o' ? [22, 27] : kind === 'gasp' ? [30, 42] : [46, 30];
      ctx.beginPath(); ctx.ellipse(0, 10, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
      ctx.save(); ctx.clip(); ctx.beginPath(); ctx.ellipse(0, 10 + ry * .8, rx * .8, ry * .5, 0, 0, Math.PI * 2); ctx.fillStyle = tongue; ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 10, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); break;
    }
    case 'grin': case 'talk': {
      const w = kind === 'grin' ? 78 : 50 + open * 10, h = kind === 'grin' ? 56 : 8 + open * 40, up = kind === 'grin' ? -10 : -2;
      ctx.beginPath(); ctx.moveTo(-w, up); ctx.quadraticCurveTo(0, up + 10, w, up);
      ctx.quadraticCurveTo(w * .7, h, 0, h); ctx.quadraticCurveTo(-w * .7, h, -w, up); ctx.closePath();
      ctx.fillStyle = dark; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = '#fff'; ctx.fillRect(-w, up - 4, 2 * w, Math.min(16, h * .35) + 6);
      ctx.beginPath(); ctx.ellipse(0, h, w * .55, h * .45, 0, 0, Math.PI * 2); ctx.fillStyle = tongue; ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.moveTo(-w, up); ctx.quadraticCurveTo(0, up + 10, w, up);
      ctx.quadraticCurveTo(w * .7, h, 0, h); ctx.quadraticCurveTo(-w * .7, h, -w, up); ctx.closePath(); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}
