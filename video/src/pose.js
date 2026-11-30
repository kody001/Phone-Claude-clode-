// Shared pose library. Hand targets are relative to the shoulder, in units of full arm length.
// x>0 = screen right. bend = which side the elbow bulges (+1 left of shoulder->hand direction).
import { clamp, ease, lerp } from './core.js';

const R = (x, y, bend) => ({ x, y, bend });
export const POSES = {
  idle:      { L: R(-.17, .95, 1),  R: R(.17, .95, -1) },
  pointR:    { L: R(-.17, .95, 1),  R: R(.97, -.18, 1) },
  pointL:    { L: R(-.97, -.18, -1), R: R(.17, .95, -1) },
  pointUpR:  { L: R(-.17, .95, 1),  R: R(.5, -.85, 1) },
  pointUpL:  { L: R(-.5, -.85, -1), R: R(.17, .95, -1) },
  pointDownR:{ L: R(-.17, .95, 1),  R: R(.8, .5, 1) },
  pointDownL:{ L: R(-.8, .5, -1),   R: R(.17, .95, -1) },
  stickR:    { L: R(-.17, .95, 1),  R: R(.62, .32, 1) },
  stickL:    { L: R(-.62, .32, -1), R: R(.17, .95, -1) },
  shrug:     { L: R(-.62, -.22, -1), R: R(.62, -.22, 1) },
  hips:      { L: R(.08, .5, 1),    R: R(-.08, .5, -1) },
  think:     { L: R(.25, .55, -1),  R: R(-.32, -.38, -1) },
  thinkL:    { L: R(.32, -.38, 1),  R: R(-.25, .55, 1) },
  cheer:     { L: R(-.45, -.85, -1), R: R(.45, -.85, 1) },
  waveR:     { L: R(-.17, .95, 1),  R: R(.55, -.7, 1) },
  presentR:  { L: R(-.17, .95, 1),  R: R(.8, .35, 1) },
  presentL:  { L: R(-.8, .35, -1),  R: R(.17, .95, -1) },
  present2:  { L: R(-.75, .3, -1),  R: R(.75, .3, 1) },
  hold:      { L: R(.32, .55, 1),   R: R(-.32, .55, -1) },
  holdUp:    { L: R(.2, -.35, 1),   R: R(-.2, -.35, -1) },
  holdR:     { L: R(-.17, .95, 1),  R: R(.55, -.35, 1) },
  holdL:     { L: R(-.55, -.35, -1), R: R(.17, .95, -1) },
  cross:     { L: R(.62, .38, 1),   R: R(-.62, .38, -1) },
  scared:    { L: R(.12, -.42, 1),  R: R(-.12, -.42, -1) },
  facepalm:  { L: R(-.17, .95, 1),  R: R(-.36, -.62, -1) },
  headScratch:{ L: R(-.17, .95, 1), R: R(-.15, -.9, 1) },
  stop:      { L: R(-.17, .95, 1),  R: R(.7, -.45, 1) },
  count:     { L: R(-.17, .95, 1),  R: R(.35, -.62, 1) },
  give:      { L: R(-.17, .95, 1),  R: R(.85, .05, 1) },
  giveL:     { L: R(-.85, .05, -1), R: R(.17, .95, -1) },
  beg:       { L: R(.35, .2, 1),    R: R(-.35, .2, -1) },
  run:       { L: R(.45, .2, 1),    R: R(-.45, .45, 1) },
  dead:      { L: R(-.85, .3, -1),  R: R(.85, .3, 1) },
};
export const LEGS = {
  stand: { L: { x: -.06, y: 1 }, R: { x: .06, y: 1 } },
  wide:  { L: { x: -.3, y: .95 }, R: { x: .3, y: .95 } },
  step:  { L: { x: -.25, y: .97 }, R: { x: .2, y: .97 } },
  sit:   { L: { x: .55, y: .45 }, R: { x: .6, y: .45 } },
  jump:  { L: { x: -.25, y: .75 }, R: { x: .25, y: .75 } },
};

// keys: [{t, pose, legs}] sorted. Blend over `blend` seconds.
export function poseAt(t, keys, blend = .28) {
  let cur = keys[0], prev = null;
  for (const k of keys) { if (t >= k.t) { prev = cur; cur = k; } }
  const target = POSES[cur.pose] || POSES.idle;
  const from = POSES[(prev && prev !== cur ? prev.pose : cur.pose)] || POSES.idle;
  const p = ease.inOut(clamp((t - cur.t) / blend));
  const mix = (a, b) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), bend: p < .5 ? a.bend : b.bend });
  const lt = LEGS[cur.legs || 'stand'] || LEGS.stand, lf = LEGS[(prev && prev.legs) || cur.legs || 'stand'] || LEGS.stand;
  const lm = (a, b) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) });
  return { L: mix(from.L, target.L), R: mix(from.R, target.R), legL: lm(lf.L, lt.L), legR: lm(lf.R, lt.R), name: cur.pose };
}
// value keyframes for faces etc: returns the active key and seconds since it started
export function keyAt(t, keys) { let cur = keys[0]; for (const k of keys) if (t >= k.t) cur = k; return cur; }

// two-bone solve with equal segments: returns elbow point
export function elbow(S, Hd, L1, bend) {
  const dx = Hd[0] - S[0], dy = Hd[1] - S[1]; let d = Math.hypot(dx, dy) || 1;
  const reach = Math.min(d, L1 * 2 * .999);
  const h = Math.sqrt(Math.max(0, L1 * L1 - (reach / 2) ** 2));
  const ux = dx / d, uy = dy / d;
  const mx = S[0] + ux * reach / 2, my = S[1] + uy * reach / 2;
  return [mx + (-uy) * h * bend, my + ux * h * bend, S[0] + ux * reach, S[1] + uy * reach];
}
// Wave / idle overlays
export function addWave(p, t, arm = 'R', amp = .12, speed = 7) { p[arm] = { ...p[arm], x: p[arm].x + Math.sin(t * speed) * amp }; return p; }
