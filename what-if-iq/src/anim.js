// Animation helpers: poses, walk cycles, talking, camera moves.
import { lerp, clamp, ease, wob, kf } from './engine.js';
import { blinkAt } from './characters.js';

export function idle(t, seed = 0, extra = {}) {
  return { bob: Math.sin(t * 2.2 + seed) * 0.012, blink: blinkAt(t, seed), aL: [12 + Math.sin(t * 1.7 + seed) * 2, 8], aR: [12 + Math.sin(t * 1.9 + seed + 1) * 2, 8], t, ...extra };
}
export function talk(t, amt = 1) { return { mouth: 'talk', talk: clamp(Math.abs(Math.sin(t * 11)) * 0.8 + Math.abs(Math.sin(t * 7.3)) * 0.3) * amt }; }
// Natural human walk: ~1.8 steps/s, small vertical motion, legs swing in the travel direction,
// arms swing opposite to the legs. dir: 1 walking right, -1 left, 0 toward/away from camera.
export const STEP_HZ = 0.95;            // gait cycles per second (two steps per cycle)
export const STRIDE_M = 0.62;            // metres travelled per gait cycle (matches the leg swing, so feet do not slide)
export function walk(t, dir = 1, extra = {}) {
  const ph = t * Math.PI * 2 * STEP_HZ * (extra.rate || 1);
  const yaw = extra.yaw ?? (extra.look !== undefined ? extra.look : dir * 0.78);
  return { gait: { ph, dir, amt: extra.amt ?? 1 }, t, ...extra, yaw };
}
export const walkSpeed = (rate = 1) => STEP_HZ * STRIDE_M * rate; // m/s that matches the leg motion (no foot sliding)
export function run(t, dir = 1, extra = {}) { // a brisk human jog, still no cartoon flailing
  const ph = t * Math.PI * 2 * 1.45;
  const yaw = extra.yaw ?? (extra.look !== undefined ? extra.look : dir * 0.8);
  return { gait: { ph, dir, amt: 1.35 }, lean: dir * 0.04, t, ...extra, yaw };
}
// arm presets
export const ARMS = {
  down: { aL: [12, 8], aR: [12, 8] },
  hips: { aL: [40, -110], aR: [40, -110], hL: 'fist', hR: 'fist' },
  cross: { aL: [18, -125], aR: [18, -130], hL: 'fist', hR: 'fist' },
  shrug: { aL: [65, -100], aR: [65, -100], hL: 'open', hR: 'open' },
  up: { aL: [160, 10], aR: [160, 10], hL: 'open', hR: 'open' },
  cheer: { aL: [150, 15], aR: [150, 15], hL: 'fist', hR: 'fist' },
  chin: { aL: [12, 8], aR: [25, -150], hR: 'fist' },
  think: { aL: [18, -125], aR: [22, -150], hL: 'fist', hR: 'point' },
  point: { aL: [12, 8], aR: [95, 0], hR: 'point' },
  pointUp: { aL: [12, 8], aR: [150, 0], hR: 'point' },
  wave: t => ({ aL: [12, 8], aR: [140 + Math.sin(t * 9) * 12, 25], hR: 'wave' }),
  hold: { aL: [20, -70], aR: [20, -70], hL: 'hold', hR: 'hold' },
  holdOne: { aL: [12, 8], aR: [25, -80], hR: 'hold' },
  thumb: { aL: [12, 8], aR: [30, -110], hR: 'thumb' },
  present: { aL: [12, 8], aR: [70, -20], hR: 'open' },
  facepalm: { aL: [12, 8], aR: [20, -160], hR: 'open' },
  eat: t => ({ aL: [12, 8], aR: [22, -135 - Math.abs(Math.sin(t * 6)) * 15], hR: 'hold' }),
  type: t => ({ aL: [25, -95 + Math.sin(t * 20) * 6], aR: [25, -95 + Math.sin(t * 22 + 1) * 6], hL: 'point', hR: 'point' }),
  clap: t => { const k = Math.abs(Math.sin(t * 9)); return { aL: [35, -100 + k * 25], aR: [35, -100 + k * 25], hL: 'open', hR: 'open' }; },
};
// a real belly laugh: head tipped back, shoulders bouncing, one hand on the stomach
export function laughPose(t, amt = 1) {
  const b = Math.abs(Math.sin(t * 15));
  return { eyes: 'happy', mouth: 'laugh', talk: b * amt, bob: (b * 0.035 - 0.01) * amt, headRot: (-7 + Math.sin(t * 15) * 2.5) * amt, headY: -0.03 * b * amt,
    aL: [18, -105], hL: 'open', aR: [28 + b * 6, -55 - b * 10], hR: 'open', browUp: 0.6 };
}
export const arms = (name, t) => (typeof ARMS[name] === 'function' ? ARMS[name](t) : ARMS[name]);
export const pose = (...parts) => Object.assign({}, ...parts);

// camera drift presets (2D zoom/pan applied to the whole scene layer)
export function drift(kind, p, d) {
  const e = ease.io(clamp(p));
  switch (kind) {
    case 'in': return { z: lerp(1.0, 1.07, e), x: 0, y: 0 };
    case 'inFast': return { z: lerp(1.0, 1.18, ease.outC(clamp(p))), x: 0, y: 0 };
    case 'out': return { z: lerp(1.08, 1.0, e), x: 0, y: 0 };
    case 'left': return { z: 1.08, x: lerp(40, -40, e), y: 0 };
    case 'right': return { z: 1.08, x: lerp(-40, 40, e), y: 0 };
    case 'up': return { z: 1.08, x: 0, y: lerp(30, -30, e) };
    case 'down': return { z: 1.08, x: 0, y: lerp(-30, 30, e) };
    case 'still': return { z: 1.0, x: 0, y: 0 };
    default: return { z: lerp(1.0, 1.04, e), x: 0, y: 0 };
  }
}
export function shake(t, amt = 1, freq = 30) { return [wob(t, freq, 1) * 12 * amt, wob(t, freq, 2) * 12 * amt]; }
export { kf, ease, clamp, lerp };
