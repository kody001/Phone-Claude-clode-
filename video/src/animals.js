// Animals in the same clay look as the characters (soft shading, glossy dot eyes). Origin = ground under the animal.
import { clamp, lerp, TAU, shade, mix, rgba, ell, rr, poly, smooth, clay, clayCap, dotEye, capsulePath } from './lib.js';

const C = (x, path, c, bx, by, bw, bh, o) => clay(x, path, c, bx, by, bw, bh, o);
const E = (x, cx, cy, rx, ry, c, o) => C(x, () => ell(x, cx, cy, rx, ry, o?.rot || 0), c, cx - rx, cy - ry, rx * 2, ry * 2, o);
const DOG = {
  biscuit: { c: '#d99c52', ear: '#8e5426', chest: '#f6dcae', collar: '#d83a3a' },
  milo: { c: '#f4eee4', ear: '#8a5a3a', chest: '#ffffff', collar: '#3a8ad8', spots: '#9a6a44' },
  rocket: { c: '#3a3236', ear: '#221c20', chest: '#c8823a', collar: '#f2c12e' },
  puppy: { c: '#9a6838', ear: '#6a4020', chest: '#e0b888', collar: null },
  stray: { c: '#8a8a94', ear: '#5a5a64', chest: '#c8c8d2', collar: null },
  wolf: { c: '#7e7e8c', ear: '#5a5a6a', chest: '#e2e2ea', collar: null, pointy: true },
  grey: { c: '#a89a8a', ear: '#6a5a4a', chest: '#e8dccc', collar: '#4aa86a' },
};
function mouthShape(x, cx, cy, w, m, tongue = '#e86a7a') {
  if (m > 0.04) { ell(x, cx, cy + m * 10, w, 3 + m * 20); x.fillStyle = '#3a1210'; x.fill(); x.save(); x.clip(); ell(x, cx, cy + m * 24, w * 0.7, m * 14); x.fillStyle = tongue; x.fill(); x.restore(); }
  else { x.save(); x.strokeStyle = '#3a1a14'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - w, cy - 2); x.quadraticCurveTo(cx - w * 0.5, cy + 6, cx, cy); x.quadraticCurveTo(cx + w * 0.5, cy + 6, cx + w, cy - 2); x.stroke(); x.restore(); }
}
function brows(x, cx, cy, gap, F) {
  const b = F.brow ?? 0, a = (F.ang ?? 0) * 0.5; if (Math.abs(b) < 0.05 && Math.abs(a) < 0.05) return;
  x.save(); x.strokeStyle = 'rgba(40,20,15,0.85)'; x.lineWidth = 4; x.lineCap = 'round';
  for (const s of [-1, 1]) { x.save(); x.translate(cx + s * gap, cy - b * 8); x.rotate(s * -a); x.beginPath(); x.moveTo(-10, 0); x.lineTo(10, 0); x.stroke(); x.restore(); }
  x.restore();
}
// a front-facing head turns toward whoever it listens to: the face slides across the head, the eyes follow
function faceTurn(x, S, amt) { const tn = clamp(S.turn ?? 0, -1, 1), pt = clamp(S.pitch ?? 0, -1, 1); x.save(); x.translate(tn * amt, pt * amt * 0.6); x.scale(1 - Math.abs(tn) * 0.1, 1 - Math.abs(pt) * 0.06); }
const eyeOff = (F) => [clamp(F.look?.[0] ?? 0, -1, 1) * 3.5, clamp(F.look?.[1] ?? 0, -1, 1) * 3];
// ---------- dog ----------
function dog(x, S, v) {
  const P = DOG[v] || DOG.biscuit, t = S.t, m = S.face?.mouth ?? 0, F = S.face || {};
  if (S.pose === 'side' || S.pose === 'walk' || S.pose === 'run') return dogSide(x, S, P);
  if (S.pose === 'lie') return dogLie(x, S, P);
  const wag = Math.sin(t * (S.happy ? 16 : 7)) * (S.happy ? 0.6 : 0.3);
  x.save(); x.translate(70, -60); x.rotate(-0.9 + wag); clayCap(x, 0, 0, 0, -90, 16, 10, P.c); x.restore();
  E(x, -58, -42, 52, 42, P.c); E(x, 58, -42, 52, 42, P.c);
  E(x, 0, -125, 74, 98, P.c);
  if (P.spots) { E(x, -38, -150, 22, 18, P.spots, { grain: false }); E(x, 44, -95, 18, 14, P.spots, { grain: false }); }
  E(x, 0, -112, 44, 62, P.chest, { lo: 0.2 });
  clayCap(x, -28, -112, -32, -14, 19, 16, P.c); clayCap(x, 28, -112, 32, -14, 19, 16, P.c);
  E(x, -34, -10, 26, 14, shade(P.c, 0.1)); E(x, 34, -10, 26, 14, shade(P.c, 0.1));
  if (P.collar) { x.save(); x.lineWidth = 14; x.strokeStyle = P.collar; x.beginPath(); x.ellipse(0, -178, 52, 16, 0, 0.1, Math.PI - 0.1); x.stroke(); E(x, 0, -158, 11, 11, '#f2c84a'); x.restore(); }
  x.save(); x.translate(0, -230); x.rotate(S.tilt ?? 0);
  const ef = Math.sin(t * 3) * 0.05;
  if (P.pointy) { for (const s of [-1, 1]) C(x, () => poly(x, [[s * 30, -50], [s * 70, -112], [s * 82, -30]]), P.ear, s < 0 ? -82 : 30, -112, 52, 82); }
  else for (const s of [-1, 1]) E(x, s * 72, 4, 26, 56, P.ear, { rot: s * (0.35 + ef) });
  E(x, 0, 0, 82, 72, P.c);
  faceTurn(x, S, 28);
  E(x, 0, 32, 48, 34, P.chest, { lo: 0.15 });
  E(x, 0, 12, 17, 12, '#1e1414', { hi: 0.4 });
  mouthShape(x, 0, 44, 20, m);
  const bl = S.blink ? 1 : 0, [ex, ey] = eyeOff(F); dotEye(x, -31 + ex, -14 + ey, 9 * (F.eye ?? 1), bl); dotEye(x, 31 + ex, -14 + ey, 9 * (F.eye ?? 1), bl);
  // heavy lids (a sly or sleepy look): fur slides down over the top of each eye
  const ld = F.lid ?? 0; if (ld > 0.05 && !bl) for (const s of [-1, 1]) { const r = 9 * (F.eye ?? 1) + 2, cx = s * 31 + ex, cy = -14 + ey, ly = cy - r + 2 * r * ld;
    x.save(); ell(x, cx, cy, r, r); x.clip(); x.fillStyle = P.c; x.fillRect(cx - r, cy - r - 1, 2 * r, ly - cy + r + 1); x.strokeStyle = '#3a2418'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - r, ly); x.lineTo(cx + r, ly); x.stroke(); x.restore(); }
  brows(x, 0, -34, 31, F);
  x.restore(); x.restore();
}
function dogSide(x, S, P) {
  const t = S.t, run = S.pose === 'run', ph = t * (run ? 14 : 9) * (S.pose === 'side' ? 0 : 1), m = S.face?.mouth ?? 0;
  const lg = (lx, o) => { const a = Math.sin(ph + o) * (run ? 0.7 : 0.4); clayCap(x, lx, -95, lx + Math.sin(a) * 70, -10 + Math.max(0, Math.cos(a + 0.6) - 0.6) * -20, 17, 14, P.c); };
  lg(-70, Math.PI); lg(60, 0);
  x.save(); x.translate(-110, -130); x.rotate(-1.0 + Math.sin(t * 12) * 0.4); clayCap(x, 0, 0, 0, -80, 15, 9, P.c); x.restore();
  E(x, 0, -115, 118, 58, P.c); E(x, 50, -95, 60, 34, P.chest, { lo: 0.15 });
  lg(-50, 0); lg(80, Math.PI);
  if (P.collar) { x.save(); x.lineWidth = 12; x.strokeStyle = P.collar; x.beginPath(); x.ellipse(110, -150, 18, 36, 0.4, 0, TAU); x.stroke(); x.restore(); }
  x.save(); x.translate(130, -185 + Math.abs(Math.sin(ph)) * -6); x.rotate(S.tilt ?? 0);
  E(x, -10, 22, 24, 50, P.ear, { rot: 0.4 });
  E(x, 0, 0, 62, 54, P.c); E(x, 52, 16, 42, 28, P.chest); E(x, 88, 8, 14, 11, '#1e1414');
  mouthShape(x, 60, 36, 18, m); dotEye(x, 28, -14, 8, S.blink ? 1 : 0);
  x.restore();
}
function dogLie(x, S, P) {
  const t = S.t, br = Math.sin(t * 2) * 3;
  x.save(); x.lineWidth = 20; x.strokeStyle = shade(P.c, -0.08); x.lineCap = 'round'; x.beginPath(); x.moveTo(-150, -30); x.quadraticCurveTo(-200, -20, -190, 8 + Math.sin(t * 1.5) * 4); x.stroke(); x.restore();
  E(x, -100, -8, 38, 14, shade(P.c, -0.12)); E(x, -60, -4, 30, 12, shade(P.c, -0.12));
  E(x, -20, -46 - br, 140, 46 + br, P.c); E(x, -40, -72 - br, 70, 16, shade(P.c, 0.12)); E(x, 30, -40, 46, 30, P.chest);
  E(x, 96, -8, 46, 13, shade(P.c, 0.05)); E(x, 150, -6, 18, 11, P.chest); E(x, 120, 4, 44, 12, P.c); E(x, 172, 4, 18, 11, P.chest);
  x.save(); x.translate(110, -60); x.rotate(S.tilt ?? 0.1);
  E(x, 0, 0, 64, 50, P.c); E(x, 40, 16, 38, 26, P.chest); E(x, 70, 8, 12, 9, '#1e1414');
  E(x, -26, 14, 22, 44, P.ear, { rot: 0.5 }); E(x, 14, -38, 16, 14, shade(P.c, -0.1));
  dotEye(x, 16, -10, 7, S.closed ? 1 : S.blink ? 1 : 0); mouthShape(x, 46, 32, 14, S.face?.mouth ?? 0);
  x.restore();
}
// ---------- cat ----------
const CAT = { princess: { c: '#f6f2ec', ear: '#ffb6c8', stripe: null, bow: '#ff5a9a' }, stray: { c: '#8e8a92', ear: '#d89aa8', stripe: '#5a5660' }, orange: { c: '#e89a4a', ear: '#ffb6a0', stripe: '#b86a2a' }, black: { c: '#2e2a32', ear: '#8a6a7a', stripe: null } };
function cat(x, S, v) {
  const P = CAT[v] || CAT.princess, t = S.t, m = S.face?.mouth ?? 0, F = S.face || {};
  if (S.pose === 'lie') { E(x, 0, -40, 120, 40, P.c); x.save(); x.lineWidth = 22; x.strokeStyle = P.c; x.lineCap = 'round'; x.beginPath(); x.moveTo(-110, -30); x.quadraticCurveTo(-60, 10, 40, -6); x.stroke(); x.restore(); x.save(); x.translate(90, -60); catHead(x, P, S, 0.85); x.restore(); return; }
  x.save(); x.lineWidth = 22; x.strokeStyle = P.c; x.lineCap = 'round'; x.beginPath(); x.moveTo(40, -30); x.quadraticCurveTo(120, -20 + Math.sin(t * 2) * 10, 100, -140 + Math.sin(t * 3) * 20); x.stroke(); x.restore();
  E(x, 0, -120, 62, 98, P.c);
  if (P.stripe) for (let i = 0; i < 4; i++) { x.save(); x.strokeStyle = rgba(P.stripe, 0.7); x.lineWidth = 9; x.beginPath(); x.arc(0, -150 + i * 30, 50, 0.2, 0.8); x.stroke(); x.beginPath(); x.arc(0, -150 + i * 30, 50, Math.PI - 0.8, Math.PI - 0.2); x.stroke(); x.restore(); }
  E(x, 0, -110, 36, 56, shade(P.c, 0.12), { lo: 0.15 });
  clayCap(x, -24, -100, -26, -12, 15, 13, P.c); clayCap(x, 24, -100, 26, -12, 15, 13, P.c);
  E(x, -28, -8, 20, 11, P.c); E(x, 28, -8, 20, 11, P.c);
  x.save(); x.translate(0, -225); x.rotate(S.tilt ?? 0); catHead(x, P, S, 1); x.restore();
}
function catHead(x, P, S, k) {
  const m = S.face?.mouth ?? 0, F = S.face || {};
  x.scale(k, k);
  for (const s of [-1, 1]) { C(x, () => poly(x, [[s * 22, -40], [s * 58, -104], [s * 76, -20]]), P.c, s < 0 ? -76 : 22, -104, 54, 84); C(x, () => poly(x, [[s * 34, -42], [s * 56, -86], [s * 66, -32]]), P.ear, s < 0 ? -66 : 34, -86, 32, 54, { grain: false }); }
  E(x, 0, 0, 76, 62, P.c);
  faceTurn(x, S, 24);
  if (P.stripe) for (let i = 0; i < 3; i++) { x.save(); x.strokeStyle = rgba(P.stripe, 0.75); x.lineWidth = 7; x.beginPath(); x.moveTo(-14 + i * 14, -58); x.lineTo(-10 + i * 10, -30); x.stroke(); x.restore(); }
  E(x, 0, 24, 36, 22, shade(P.c, 0.15), { grain: false });
  C(x, () => poly(x, [[-9, 10], [9, 10], [0, 20]]), '#ff8aa0', -9, 10, 18, 10, { grain: false });
  mouthShape(x, 0, 30, 14, m, '#ff8a9a');
  x.save(); x.strokeStyle = 'rgba(60,40,40,0.7)'; x.lineWidth = 2.5; for (const s of [-1, 1]) for (let k2 = -1; k2 <= 1; k2++) { x.beginPath(); x.moveTo(s * 26, 22 + k2 * 6); x.lineTo(s * 76, 14 + k2 * 12); x.stroke(); } x.restore();
  const bl = S.blink || S.closed ? 1 : 0, [ex, ey] = eyeOff(F); dotEye(x, -30 + ex, -10 + ey, 10 * (F.eye ?? 1), bl); dotEye(x, 30 + ex, -10 + ey, 10 * (F.eye ?? 1), bl);
  if ((F.lid ?? 0) > 0.1 && !bl) { x.save(); x.fillStyle = P.c; x.fillRect(-46, -26, 32, 14 * F.lid + 2); x.fillRect(14, -26, 32, 14 * F.lid + 2); x.restore(); }
  brows(x, 0, -32, 30, F);
  if (P.bow) { E(x, -50, -58, 22, 14, P.bow, { rot: -0.5 }); E(x, -26, -70, 22, 14, P.bow, { rot: 0.5 }); E(x, -38, -64, 10, 10, shade(P.bow, -0.2)); }
  x.restore();
}
// ---------- birds (side view, facing right) ----------
const BIRD = {
  pigeon: { c: '#9aa0b4', wing: '#7e86a0', head: '#8a90a8', neck: '#6aa08e', beak: '#4a4048', belly: '#b4b8c8' },
  crow: { c: '#2c2c38', wing: '#22222c', head: '#2c2c38', beak: '#3e3e48', belly: '#3a3a48' },
  parrot: { c: '#3fb04a', wing: '#2a8ad0', head: '#3fb04a', beak: '#4a4a52', belly: '#7ad060', crown: '#e8433a', cheek: '#ffd24a', tail: '#2a6ad0', hook: true },
  grey: { c: '#9aa0a8', wing: '#7e848e', head: '#a8aeb6', beak: '#222226', belly: '#b8bec6', tail: '#d8382a', face: '#e2e6ea', hook: true },
  bluebird: { c: '#5aa0e0', wing: '#3a78c0', head: '#5aa0e0', beak: '#3a3030', belly: '#f2a050' },
  sparrow: { c: '#a87a50', wing: '#7a5434', head: '#8a6040', beak: '#4a3a30', belly: '#e8d4b8' },
  duck: { c: '#c8b49a', wing: '#9a8a74', head: '#2a8a5a', beak: '#f2a83a', belly: '#d8c8b0', flat: true, ring: '#ffffff' },
  duckling: { c: '#ffd84a', wing: '#f2c22a', head: '#ffd84a', beak: '#f29a3a', belly: '#ffe88a', flat: true },
  chicken: { c: '#f6f2ea', wing: '#e6dfd2', head: '#f6f2ea', beak: '#f2b23a', belly: '#ffffff', comb: '#e83a3a' },
};
function bird(x, S, v) {
  const P = BIRD[v] || BIRD.pigeon, t = S.t, m = S.face?.mouth ?? 0, fly = S.pose === 'fly', k = P === BIRD.chicken ? 1.5 : 1;
  x.save(); x.scale(k, k);
  const hop = S.pose === 'hop' ? Math.abs(Math.sin(t * 8)) * 18 : 0; x.translate(0, -hop);
  if (!fly) { x.save(); x.strokeStyle = '#e88a3a'; x.lineWidth = 5; x.lineCap = 'round'; for (const lx of [-8, 12]) { x.beginPath(); x.moveTo(lx, -34); x.lineTo(lx - 4, 0); x.lineTo(lx + 10, 0); x.moveTo(lx - 4, 0); x.lineTo(lx - 14, 2); x.stroke(); } x.restore(); }
  x.save(); x.translate(-48, -62); x.rotate(fly ? 0 : 0.35); C(x, () => poly(x, [[0, -16], [-58, -6 + (P.tail && P === BIRD.parrot ? 30 : 0)], [-56, 16], [0, 14]]), P.tail || shade(P.c, -0.15), -58, -16, 58, 32); x.restore();
  E(x, 0, -66, 54, 40, P.c, { rot: fly ? 0 : -0.25 });
  E(x, 14, -52, 34, 24, P.belly, { rot: -0.3, grain: false });
  if (P.neck) { x.save(); x.globalAlpha = 0.7; E(x, 34, -86, 22, 18, P.neck, { grain: false }); x.restore(); }
  x.save(); x.translate(-6, -70);
  const fl = fly ? Math.sin(t * 18) : 0; x.rotate(fly ? -0.4 + fl * 0.9 : -0.2 + (S.wingUp ? -1.2 : 0)); E(x, -10, 0, 44, 22, P.wing); x.restore();
  x.save(); x.translate(44, -104); x.rotate(S.tilt ?? 0);
  E(x, 0, 0, 30, 28, P.head);
  if (P.face) E(x, 8, -4, 18, 16, P.face, { grain: false });
  if (P.ring) { x.save(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(-4, 6, 24, 0.9, 2.2); x.stroke(); x.restore(); }
  if (P.crown) E(x, 4, -22, 16, 9, P.crown, { grain: false });
  if (P.cheek) E(x, 16, 8, 9, 7, P.cheek, { grain: false });
  if (P.comb) { for (let i = 0; i < 3; i++) E(x, -10 + i * 10, -28 - (i === 1 ? 6 : 0), 9, 12, P.comb, { grain: false }); E(x, 26, 22, 7, 11, P.comb, { grain: false }); }
  const bm = m * 0.55;
  if (P.flat) { x.save(); x.translate(24, 4); C(x, () => rr(x, 0, -8, 34, 12, 6), P.beak, 0, -8, 34, 12, { grain: false }); x.rotate(bm); C(x, () => rr(x, 0, 2, 32, 9, 5), shade(P.beak, -0.1), 0, 2, 32, 9, { grain: false }); x.restore(); }
  else { x.save(); x.translate(24, 0); if (bm > 0.02) { x.save(); x.rotate(bm); C(x, () => poly(x, [[0, 2], [P.hook ? 18 : 24, 4], [0, 12]]), shade(P.beak, -0.15), 0, 2, 24, 10, { grain: false }); x.restore(); } C(x, () => { if (P.hook) { x.beginPath(); x.moveTo(0, -10); x.quadraticCurveTo(26, -12, 22, 12); x.quadraticCurveTo(14, 2, 0, 6); x.closePath(); } else poly(x, [[0, -7], [26, 1 - bm * 6], [0, 7]]); }, P.beak, 0, -10, 26, 20, { grain: false }); x.restore(); }
  dotEye(x, 10, -6, 6 * (S.face?.eye ?? 1), S.blink ? 1 : 0);
  brows(x, 10, -20, 0.01, S.face || {});
  x.restore();
  x.restore();
}
// ---------- squirrel ----------
function squirrel(x, S) {
  const t = S.t, c = '#b8662c', m = S.face?.mouth ?? 0;
  x.save(); x.lineCap = 'round'; const tw = Math.sin(t * 3) * 8;
  C(x, () => { x.beginPath(); x.moveTo(-20, -20); x.bezierCurveTo(-140, -20, -150 + tw, -180, -80, -230); x.bezierCurveTo(-30, -270, 10, -220, -30, -190); x.bezierCurveTo(-90, -160, -60, -60, 10, -40); x.closePath(); }, '#c87a3a', -150, -270, 160, 250);
  x.restore();
  E(x, 0, -80, 46, 66, c); E(x, 14, -76, 24, 44, '#f2d2a2', { grain: false });
  E(x, 30, -14, 30, 12, c); E(x, -14, -12, 24, 11, c);
  x.save(); x.translate(18, -160); x.rotate(S.tilt ?? 0);
  E(x, -14, -40, 12, 20, c, { rot: -0.2 }); E(x, 0, 0, 44, 38, c); E(x, 32, 10, 24, 18, '#f2d2a2', { grain: false }); E(x, 52, 6, 8, 7, '#2a1a14');
  mouthShape(x, 38, 22, 10, m); dotEye(x, 14, -8, 8 * (S.face?.eye ?? 1), S.blink ? 1 : 0); brows(x, 14, -24, 0.01, S.face || {});
  x.restore();
  clayCap(x, 22, -110, 40, -84, 10, 9, c); clayCap(x, 4, -108, 30, -80, 10, 9, c);
  if (S.nut) E(x, 40, -78, 14, 11, '#8a5a2a');
}
// ---------- rodents ----------
function rodent(x, S, v) {
  const t = S.t, m = S.face?.mouth ?? 0, P = { rat: { c: '#7e7882', ear: '#e8a8b0', tail: '#e8a0a8', s: 1 }, mouse: { c: '#b8b4bc', ear: '#ffb6c0', tail: '#f0b0b8', s: 0.7 }, hamster: { c: '#e89a4a', ear: '#ffc0a8', tail: null, s: 0.9, belly: '#fff4e0' } }[v];
  x.save(); x.scale(P.s, P.s);
  if (P.tail) { x.save(); x.strokeStyle = P.tail; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-50, -20); x.bezierCurveTo(-110, -10, -120, -60 + Math.sin(t * 4) * 10, -160, -30); x.stroke(); x.restore(); }
  const up = S.pose === 'up';
  if (up) { E(x, 0, -70, 42, 62, P.c); if (P.belly) E(x, 10, -64, 26, 42, P.belly, { grain: false }); }
  else { E(x, 0, -36, v === 'hamster' ? 58 : 66, v === 'hamster' ? 44 : 34, P.c); if (P.belly) E(x, 12, -24, 40, 20, P.belly, { grain: false }); }
  const run = S.pose === 'run' ? Math.sin(t * 22) * 10 : 0;
  for (const lx of [-34, 30]) E(x, lx + run * (lx > 0 ? 1 : -1), -4, 14, 8, shade(P.c, 0.2), { grain: false });
  x.save(); x.translate(up ? 14 : 56, up ? -140 : -52); x.rotate(S.tilt ?? 0);
  E(x, -18, -30, 18, 18, P.ear, { grain: false }); E(x, 0, 0, 36, 30, P.c);
  C(x, () => poly(x, [[10, -16], [56, 4], [10, 20]]), P.c, 10, -16, 46, 36);
  E(x, 54, 4, 7, 6, '#ff8aa0', { grain: false });
  if (m > 0.05) { ell(x, 34, 18, 10, 2 + m * 10); x.fillStyle = '#3a1210'; x.fill(); }
  x.save(); x.strokeStyle = 'rgba(40,30,30,0.6)'; x.lineWidth = 2; for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(44, 6); x.lineTo(80, 0 + k * 12); x.stroke(); } x.restore();
  dotEye(x, 14, -8, 7 * (S.face?.eye ?? 1), S.blink ? 1 : 0); brows(x, 14, -22, 0.01, S.face || {});
  x.restore();
  x.restore();
}
// ---------- insects ----------
function ant(x, S) {
  const t = S.t, c = '#6a2a1c', m = S.face?.mouth ?? 0, ph = S.pose === 'walk' ? t * 18 : 0;
  x.save(); x.strokeStyle = '#3a1a12'; x.lineWidth = 4; x.lineCap = 'round';
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const lx = -10 + i * 14, sw = Math.sin(ph + i * 2 + (s > 0 ? Math.PI : 0)) * 6; x.beginPath(); x.moveTo(lx, -24); x.lineTo(lx + s * 10 + sw, -12); x.lineTo(lx + s * 16 + sw, 0); x.stroke(); }
  x.restore();
  E(x, -40, -26, 30, 22, c); E(x, 0, -26, 16, 11, c);
  x.save(); x.translate(32, -32); x.rotate(S.tilt ?? 0); E(x, 0, 0, 20, 18, c);
  x.save(); x.strokeStyle = '#3a1a12'; x.lineWidth = 3; x.beginPath(); x.moveTo(6, -14); x.quadraticCurveTo(20, -40, 38, -36); x.moveTo(-4, -16); x.quadraticCurveTo(4, -44, 22, -46); x.stroke(); x.lineWidth = 4; x.beginPath(); x.moveTo(16, 8); x.lineTo(26, 14 + m * 10); x.moveTo(16, 8); x.lineTo(28, 6); x.stroke(); x.restore();
  dotEye(x, 6, -4, 5, S.blink ? 1 : 0); x.restore();
}
function bee(x, S) {
  const t = S.t, fl = Math.sin(t * 60);
  x.save(); x.globalAlpha = 0.6; E(x, -6, -76 - fl * 4, 20, 30 + fl * 8, '#eaf6ff', { grain: false, rot: -0.3 }); E(x, 12, -74 - fl * 4, 16, 26 + fl * 6, '#eaf6ff', { grain: false, rot: 0.3 }); x.restore();
  x.save(); ell(x, 0, -44, 40, 28); x.clip(); C(x, () => ell(x, 0, -44, 40, 28), '#f6c62a', -40, -72, 80, 56); x.fillStyle = '#2a2020'; for (const bx of [-22, -2, 18]) x.fillRect(bx, -80, 10, 80); x.restore();
  C(x, () => poly(x, [[-40, -44], [-56, -40], [-40, -36]]), '#2a2020', -56, -44, 16, 8, { grain: false });
  E(x, 40, -48, 18, 17, '#2a2020'); dotEye(x, 46, -52, 5, S.blink ? 1 : 0);
  x.save(); x.strokeStyle = '#2a2020'; x.lineWidth = 3; x.beginPath(); x.moveTo(44, -62); x.quadraticCurveTo(50, -84, 62, -86); x.stroke(); x.restore();
}
function butterfly(x, S) {
  const t = S.t, f = 0.25 + Math.abs(Math.cos(t * 9)) * 0.75, c = S.color || '#ff8a3a';
  for (const s of [-1, 1]) { x.save(); x.scale(s * f, 1); C(x, () => smooth(x, [[0, -60], [40, -110], [86, -100], [70, -60], [0, -50]]), c, 0, -110, 86, 60); C(x, () => smooth(x, [[0, -46], [60, -40], [56, -6], [10, -24]]), shade(c, 0.15), 0, -46, 60, 40); ell(x, 54, -90, 8, 8); x.fillStyle = '#fff'; x.fill(); x.restore(); }
  clayCap(x, 0, -100, 0, -30, 7, 6, '#3a2a2a');
  x.save(); x.strokeStyle = '#3a2a2a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-2, -100); x.quadraticCurveTo(-14, -124, -22, -128); x.moveTo(2, -100); x.quadraticCurveTo(14, -124, 22, -128); x.stroke(); x.restore();
  dotEye(x, -4, -98, 3, 0); dotEye(x, 4, -98, 3, 0);
}
function fly(x, S) { const t = S.t, fl = Math.sin(t * 70); x.save(); x.globalAlpha = 0.55; E(x, -8, -56 - fl * 3, 14, 24, '#eef6ff', { grain: false, rot: -0.4 }); E(x, 8, -56 - fl * 3, 14, 24, '#eef6ff', { grain: false, rot: 0.4 }); x.restore(); E(x, 0, -32, 30, 18, '#34343e'); E(x, 30, -36, 15, 14, '#34343e'); E(x, 34, -40, 9, 9, '#a83a3a', { grain: false }); dotEye(x, 36, -42, 4, S.blink ? 1 : 0); if ((S.face?.mouth ?? 0) > 0.05) { ell(x, 42, -28, 4, 2 + S.face.mouth * 5); x.fillStyle = '#200'; x.fill(); } }
function spider(x, S) {
  const t = S.t, sw = Math.sin(t * 1.5) * 0.05; x.save(); x.rotate(sw);
  x.save(); x.strokeStyle = 'rgba(240,240,255,0.7)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -60); x.lineTo(0, -900); x.stroke(); x.restore();
  x.save(); x.strokeStyle = '#2a2024'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const a = -0.6 + i * 0.4; x.beginPath(); x.moveTo(0, -30); x.lineTo(s * (40 + i * 4), -30 + Math.sin(a) * 40 - 20); x.lineTo(s * (60 + i * 6), -30 + Math.sin(a) * 50 + 10); x.stroke(); } x.restore();
  E(x, 0, -10, 30, 34, '#3a2a30'); E(x, 0, -48, 20, 18, '#3a2a30'); dotEye(x, -7, -50, 5, S.blink ? 1 : 0); dotEye(x, 7, -50, 5, S.blink ? 1 : 0);
  if ((S.face?.mouth ?? 0) > 0.05) { ell(x, 0, -38, 6, 2 + S.face.mouth * 6); x.fillStyle = '#200'; x.fill(); }
  x.restore();
}
function roach(x, S) {
  const t = S.t, ph = t * 20; x.save(); x.strokeStyle = '#3a2214'; x.lineWidth = 4; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const lx = -20 + i * 20, sw = Math.sin(ph + i + s) * 5; x.beginPath(); x.moveTo(lx, -16); x.lineTo(lx + sw, 0); x.stroke(); } x.beginPath(); x.moveTo(46, -26); x.quadraticCurveTo(80, -60, 110, -50); x.moveTo(46, -22); x.quadraticCurveTo(90, -40, 116, -24); x.stroke(); x.restore();
  E(x, 0, -24, 50, 22, '#7a4424'); x.save(); x.strokeStyle = 'rgba(30,10,5,0.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(-40, -24); x.lineTo(30, -24); x.stroke(); x.restore(); E(x, 46, -24, 14, 12, '#5a3018'); dotEye(x, 50, -28, 4, S.blink ? 1 : 0);
}
function mosquito(x, S) { const t = S.t; x.save(); x.strokeStyle = '#3a3a3a'; x.lineWidth = 2; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(i * 6 - 6, -30); x.lineTo(s * (16 + i * 6), 0); x.stroke(); } x.restore(); x.save(); x.globalAlpha = 0.5; E(x, 0, -50 - Math.sin(t * 80) * 3, 10, 20, '#eef', { grain: false }); x.restore(); E(x, -10, -32, 22, 7, '#5a5a5a'); E(x, 14, -34, 8, 7, '#4a4a4a'); x.save(); x.strokeStyle = '#333'; x.lineWidth = 2; x.beginPath(); x.moveTo(20, -32); x.lineTo(40, -26); x.stroke(); x.restore(); dotEye(x, 16, -36, 3, 0); }
// ---------- big animals ----------
function elephant(x, S) {
  const t = S.t, c = '#8e8e9c', m = S.face?.mouth ?? 0;
  for (const [lx, o] of [[-110, 0], [70, 1]]) clayCap(x, lx, -200, lx, -10, 40, 42, shade(c, -0.1));
  clayCap(x, -200, -230, -230, -140, 7, 5, c);
  E(x, 0, -230, 200, 130, c);
  for (const [lx] of [[-60], [120]]) clayCap(x, lx, -200, lx, -8, 42, 44, c);
  x.save(); x.translate(190, -290); x.rotate(S.tilt ?? 0);
  E(x, -40, 20, 90, 110, shade(c, -0.08), { rot: 0.2 });
  E(x, 30, 0, 96, 88, c);
  const tr = S.trunkUp ? -1 : Math.sin(t * 1.5) * 0.2;
  x.save(); x.lineCap = 'round';
  const pts = [[90, 30]]; for (let i = 1; i <= 6; i++) { const a = 1.3 + tr * i * 0.35; pts.push([pts[i - 1][0] + Math.cos(a) * 26, pts[i - 1][1] + Math.sin(a) * 30]); }
  for (let i = 0; i < 6; i++) clayCap(x, ...pts[i], ...pts[i + 1], 30 - i * 3, 27 - i * 3, c, { grain: false });
  x.restore();
  C(x, () => poly(x, [[70, 50], [110, 90], [84, 50]]), '#f6f0e0', 70, 50, 40, 40, { grain: false });
  if (m > 0.05) { ell(x, 60, 70, 18, m * 18); x.fillStyle = '#3a1210'; x.fill(); }
  dotEye(x, 54, -10, 10, S.blink ? 1 : 0); brows(x, 54, -30, 0.01, S.face || {});
  x.restore();
}
function dolphin(x, S) {
  const t = S.t, c = '#6a90b8', m = S.face?.mouth ?? 0;
  x.save(); x.rotate(S.arch ?? -0.15);
  C(x, () => { x.beginPath(); x.moveTo(-230, -40); x.bezierCurveTo(-120, -170, 120, -190, 220, -90); x.bezierCurveTo(240, -70, 200, -50, 170, -60); x.bezierCurveTo(60, -40, -100, 10, -230, -40); x.closePath(); }, c, -230, -190, 470, 190);
  C(x, () => { x.beginPath(); x.moveTo(-160, -50); x.bezierCurveTo(-40, -40, 80, -80, 180, -70); x.bezierCurveTo(80, -30, -60, -10, -160, -50); x.closePath(); }, '#e6eef6', -160, -80, 340, 70, { grain: false });
  C(x, () => poly(x, [[-10, -150], [20, -230], [60, -150]]), shade(c, -0.1), -10, -230, 70, 80);
  C(x, () => poly(x, [[-230, -40], [-300, -100], [-270, -40], [-300, 10]]), shade(c, -0.1), -300, -100, 70, 110);
  C(x, () => poly(x, [[60, -70], [20, -10], [100, -60]]), shade(c, -0.1), 20, -70, 80, 60);
  x.save(); x.translate(176, -64); x.rotate(m * 0.35); x.strokeStyle = '#2a3a4a'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(50, -4); x.stroke(); x.restore();
  dotEye(x, 140, -100, 9, S.blink ? 1 : 0); brows(x, 140, -118, 0.01, S.face || {});
  x.restore();
}
function monkey(x, S) {
  const t = S.t, c = '#7a4a2a', f = '#f0c8a0', m = S.face?.mouth ?? 0;
  x.save(); x.strokeStyle = c; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(40, -40); x.bezierCurveTo(140, -40, 140, -160, 90, -170 + Math.sin(t * 2) * 10); x.stroke(); x.restore();
  E(x, 0, -100, 60, 76, c); E(x, 0, -90, 34, 46, f, { grain: false });
  clayCap(x, -50, -140, -70, -60, 14, 12, c); clayCap(x, 50, -140, 70, -60, 14, 12, c);
  x.save(); x.translate(0, -200); x.rotate(S.tilt ?? 0); E(x, -58, 0, 22, 22, f); E(x, 58, 0, 22, 22, f); E(x, 0, 0, 60, 56, c); faceTurn(x, S, 18); E(x, 0, 10, 44, 40, f, { grain: false });
  mouthShape(x, 0, 30, 16, m); dotEye(x, -18, -4, 8, S.blink ? 1 : 0); dotEye(x, 18, -4, 8, S.blink ? 1 : 0); x.restore(); x.restore();
}
function horse(x, S) {
  const t = S.t, c = '#8a5632', mane = '#3a2214', rear = S.rear ? Math.abs(Math.sin(t * 3)) * 0.35 : 0;
  x.save(); x.rotate(-rear);
  for (const lx of [-120, 110]) clayCap(x, lx, -240, lx + 6, -10, 22, 16, shade(c, -0.1));
  x.save(); x.strokeStyle = mane; x.lineWidth = 26; x.lineCap = 'round'; x.beginPath(); x.moveTo(-170, -260); x.quadraticCurveTo(-230, -200 + Math.sin(t * 3) * 20, -210, -110); x.stroke(); x.restore();
  E(x, 0, -260, 180, 80, c);
  for (const lx of [-90, 140]) clayCap(x, lx, -240, lx - 4, -10, 22, 16, c);
  clayCap(x, 140, -290, 210, -400, 44, 34, c);
  x.save(); x.strokeStyle = mane; x.lineWidth = 18; x.beginPath(); x.moveTo(130, -320); x.lineTo(190, -430); x.stroke(); x.restore();
  x.save(); x.translate(240, -410); x.rotate(0.5); E(x, 0, 0, 80, 40, c); E(x, 60, 8, 26, 26, shade(c, 0.12)); dotEye(x, -10, -14, 8, S.blink ? 1 : 0); C(x, () => poly(x, [[-50, -30], [-40, -70], [-26, -30]]), c, -50, -70, 24, 40); x.restore();
  x.restore();
}
function rabbitToy(x, S) { const c = '#f4c6d8'; for (const s of [-1, 1]) E(x, s * 26, -200, 18, 50, c, { rot: s * 0.15 }); E(x, 0, -70, 56, 62, c); E(x, 0, -140, 50, 44, c); E(x, 0, -128, 16, 12, '#ffffff', { grain: false }); dotEye(x, -16, -148, 6, 0); dotEye(x, 16, -148, 6, 0); E(x, 0, -134, 6, 5, '#e85a7a', { grain: false }); }

const REG = { dog, cat, bird, squirrel, rodent, ant, bee, butterfly, fly, spider, roach, mosquito, elephant, dolphin, monkey, horse, rabbitToy };
// k = 'dog:biscuit' etc.
export function drawAnimal(ctx, k, S, a) {
  const [type, v] = k.split(':'); const f = REG[type]; if (!f) return;
  ctx.save(); ctx.translate(S.x, S.y); const s = S.s ?? 1; ctx.scale(s * (S.flip ? -1 : 1), s * (1 + (S.squash ?? 0)));
  ctx.translate(0, S.bob ?? 0);
  if (S.shadow !== false) { ctx.save(); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 160); g.addColorStop(0, 'rgba(20,8,30,0.32)'); g.addColorStop(1, 'rgba(20,8,30,0)'); ctx.fillStyle = g; ctx.scale(1, 0.2); ctx.beginPath(); ctx.arc(0, 0, 160, 0, TAU); ctx.fill(); ctx.restore(); }
  f(ctx, S, v);
  ctx.restore();
}
