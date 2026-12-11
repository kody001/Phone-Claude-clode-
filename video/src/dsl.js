// Small helpers for writing the shot list.
import { CAST } from './cast.js';

// face centre / head top heights above the feet, per unit of actor scale
const HC = { cody: [700, 927], longface: [726, 1026], girl: [715, 948], kid: [478, 657] };
const AH = { dog: 230, cat: 225, bird: 120, squirrel: 150, rodent: 60, elephant: 420, dolphin: 160, monkey: 260, horse: 420 };
export function faceOf(a) {
  if (CAST[a.k]) { const ch = CAST[a.k], key = ch.kid ? 'kid' : ch.head; return [a.x, a.y - HC[key][0] * (a.s ?? 0.6)]; }
  const type = a.k.slice(2).split(':')[0]; return [a.x, a.y - (AH[type] ?? 120) * (a.s ?? 1)];
}
export const A = (k, x, y, s, o = {}) => ({ k, x, y, s, ...o });
export const P = (name, x, y, s = 1, o = {}) => ({ k: 'p:' + name, x, y, s, ...o });
export const N = (type, x, y, s = 1, o = {}) => ({ k: 'a:' + type, x, y, s, ...o });
// camera: centre x, y and zoom; slow drift from a to b
export const cam = (x, y, z = 1, x2, y2, z2, e) => ({ a: [x, y, z], b: [x2 ?? x, y2 ?? y, z2 ?? z], e });
export const wide = (z = 1, z2 = 1.06) => cam(960, 540, z, 960, 540, z2);
// close-up / medium framing on an actor (dx, dy shift the frame; push = end zoom factor)
export function CU(a, z = 2.3, o = {}) { const [fx, fy] = faceOf(a); const x = fx + (o.dx ?? 0), y = fy + (o.dy ?? 0); const p = o.push ?? 1.07; return { a: [x + (o.sx ?? 0), y + (o.sy ?? 0), z], b: [x, y, z * p], e: o.e, shake: o.shake, shakeAt: o.shakeAt, keys: o.keys, hand: o.hand }; }
export function MS(a, z = 1.6, o = {}) { const [fx, fy] = faceOf(a); return CU(a, z, { ...o, dy: (o.dy ?? 0) + (a.y - fy) * 0.38 }); }
export function TWO(a, b, z = 1.45, o = {}) { const [ax, ay] = faceOf(a), [bx, by] = faceOf(b); const x = (ax + bx) / 2 + (o.dx ?? 0), y = (ay + by) / 2 + (o.dy ?? 120); const p = o.push ?? 1.05; return { a: [x + (o.sx ?? 0), y, z], b: [x, y, z * p], e: o.e, shake: o.shake, shakeAt: o.shakeAt, keys: o.keys }; }
