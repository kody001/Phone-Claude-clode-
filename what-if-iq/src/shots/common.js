// Shared helpers for the shot list.
export { W, H, C, clamp, lerp, ease, rr, circle, ell, poly, fillStroke, text, rng, line, mix, rgb, shade, kf, softLayer } from '../engine.js';
export { idle, talk, walk, walkSpeed, run, ARMS, arms, pose, drift, shake, laughPose } from '../anim.js';
export { look, lookLerp, label, chip, callout, speech, thought, bokeh, dots, burst, voidBg, check, cross, arrow, sparkles, whooshLines, marks, glyphLine, win, pop, inn, io, fadeOut, pulse, blurOverlay } from '../kit.js';
export { badge, bigDial, dialAngle, alarmClock, sticker, bigGlove, phone, paper, sandwich, pizza, trophy, speedLines, sparkle, cloudFrame, rollNum } from '../props.js';
export * as I from '../inserts.js';
export { table, chair, couch, helicopter, car, bus } from '../envs.js';
export { CAST, crowdSpec, drawChar, drawDog } from '../characters.js';
import { idle, talk, ARMS, laughPose } from '../anim.js';
import { look } from '../kit.js';
import { clamp, ease, lerp, rgb, shade } from '../engine.js';
import { inn, fadeOut } from '../kit.js';

// pose builder: P(t, seed, {arms:'cross', talk:1, ...expression})
export function P(t, seed = 0, o = {}) {
  const { arms: an, talking, laughing, ...rest0 } = o;
  const rest = {}; for (const k in rest0) if (rest0[k] !== undefined) rest[k] = rest0[k];
  const base = idle(t, seed);
  const a = an ? (typeof ARMS[an] === 'function' ? ARMS[an](t) : ARMS[an]) : {};
  const tk = talking ? talk(t, talking === true ? 1 : talking) : {};
  // people talk with their hands and heads: a free hand gestures and the head nods on the beat
  const k = talking === true ? 1 : (talking || 0);
  let gest = {};
  if (k > 0.2 && !an && rest.aR === undefined && !rest.sit) {
    const g = (Math.sin(t * 2.1 + seed) * 0.5 + 0.5), g2 = Math.abs(Math.sin(t * 3.3 + seed * 1.7));
    gest = { aR: [24 + g * 30, -30 - g2 * 45], hR: g > 0.55 ? 'open' : 'point' };
    if (rest.aL === undefined && Math.sin(t * 0.9 + seed) > 0.35) gest = { ...gest, aL: [20 + g2 * 22, -25 - g * 40], hL: 'open' };
  }
  const nod = k > 0.2 && rest.headRot === undefined ? { headRot: Math.sin(t * 3.7 + seed) * 2.6 } : {};
  const lg = laughing ? laughPose(t, laughing === true ? 1 : laughing) : {};
  return { ...base, ...a, ...tk, ...gest, ...nod, ...lg, ...rest };
}
// label alpha envelope within a shot
export const lab = (st, d0 = 0.15) => inn(st.t, d0, 0.35) * fadeOut(st.t, st.d - 0.25, 0.25);
// a soft screen-space glow (aura) helper
export function aura(ctx, x, y, r, col = '255,226,150', a = 0.55) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
// handy screen-space easing between keyframe values
export const seg = (t, t0, t1, a, b, e = ease.io) => lerp(a, b, e(clamp((t - t0) / Math.max(1e-4, t1 - t0))));
// framing helpers for a character standing at (x,z): close-up (badge visible), medium, full body
export const CU = (x, z, yaw = 0, o = {}) => look(x + (o.dx || 0), o.ty ?? 1.3, z, o.d ?? 2.9, yaw, o.pitch ?? 2, o.fov ?? 38);
export const MS = (x, z, yaw = 0, o = {}) => look(x + (o.dx || 0), o.ty ?? 1.12, z, o.d ?? 3.4, yaw, o.pitch ?? 4, o.fov ?? 44);
export const FS = (x, z, yaw = 0, o = {}) => look(x + (o.dx || 0), o.ty ?? 0.92, z, o.d ?? 4.0, yaw, o.pitch ?? 5, o.fov ?? 50);
// standard camera presets
export const CAM = {
  kitchenWide: { x: 0.2, y: 1.55, z: -2.2, yaw: 0, pitch: 7, fov: 58 },
  livingWide: { x: 0.2, y: 1.55, z: -2.2, yaw: 0, pitch: 7, fov: 58 },
  bedroomWide: { x: 0.4, y: 1.5, z: -1.4, yaw: -4, pitch: 7, fov: 60 },
  classWide: { x: 0, y: 1.75, z: -2.8, yaw: 0, pitch: 8, fov: 60 },
  cafWide: { x: 0, y: 1.75, z: -2.8, yaw: 0, pitch: 8, fov: 62 },
  hallWide: { x: 0, y: 1.55, z: -2.6, yaw: 0, pitch: 4, fov: 60 },
  yardWide: { x: 0, y: 1.6, z: -3.2, yaw: 0, pitch: 3, fov: 58 },
  streetWide: { x: 1, y: 1.6, z: -6, yaw: 0, pitch: 3, fov: 55 },
  porchWide: { x: 0, y: 1.5, z: -2.5, yaw: 0, pitch: -3, fov: 60 },
  busWide: { x: 0, y: 1.45, z: -0.6, yaw: 0, pitch: 4, fov: 62 },
};

// ---------- recurring day-start sequence ----------
import { label as _label, chip as _chip, bokeh as _bokeh, pop as _pop, win as _win, sparkles as _sparkles } from '../kit.js';
import { bigDial as _bigDial, bigGlove as _bigGlove, badge as _badge } from '../props.js';
import { digitalClock as _dclock } from '../inserts.js';
import { W as _W, H as _H, C as _C, rr as _rr, circle as _circle, text as _text } from '../engine.js';
import { drawChar as _drawChar } from '../characters.js';
// "Monday. Six fifty-nine." card: alarm clock close-up + label
export function dayCard(at, day, extra = {}) {
  return { at, iq: null, cutSfx: 'whoosh_big', bg(ctx, st) { _bokeh(ctx, st.t, { top: '#f6cf98', bot: '#cf8f6a', tint: '#fff3d6' }); }, move: 'in',
    draw(ctx, st) { const blink = Math.floor(st.t * 2) % 2; _dclock(ctx, _W / 2, _H / 2 + 30, 200, blink ? '6:59' : '6 59', { glow: 0.8 }); },
    ui(ctx, st) { _label(ctx, day, '6:59 AM', _win(st.t, 0.05, 0.35)); }, sfx: [[0.05, 'alarm_beep', 0.6]], ...extra };
}
// dial close-up: turn from a to b with a gloved finger, click at the end
export function dialTurn(at, a, b, extra = {}) {
  return { at, bg(ctx, st) { _bokeh(ctx, st.t, { top: '#f2c58a', bot: '#c98a6a' }); }, move: 'in',
    draw(ctx, st) { const k = ease.ioC(clamp((st.t - 0.3) / Math.max(0.5, st.d * 0.6))); const v = Math.round(lerp(a, b, k)); const cl = clamp((st.t - 0.3 - st.d * 0.6) / 0.25);
      _bigDial(ctx, _W / 2, _H / 2 + 10, 300, { val: v, flash: cl > 0 ? (1 - cl) : 0, stickerA: 1, ...(extra.dial || {}) });
      const ang = -Math.PI * 1.25 + (v <= 300 ? (v - 1) / 299 * 0.62 : 0.62 + (v - 300) / 700 * 0.38) * Math.PI * 1.5;
      const gx = _W / 2 + 330, gy = _H / 2 + 300; _bigGlove(ctx, gx, gy, 95, -0.75 + Math.sin(st.t * 9) * 0.02 * (st.t < 0.3 + st.d * 0.6 ? 1 : 0), 'point'); },
    ui(ctx, st) { const cl = st.t - 0.3 - st.d * 0.6; if (cl > 0) _chip(ctx, _W / 2 + 470, 220, 'CLICK!', { size: 60, a: _pop(st.t, 0.3 + st.d * 0.6), rot: 0.1, bg: '#ffd23f' }); },
    sfx: [[0.3, 'ratchet', 0.9, { dur: 'dial' }], [-0.01, 'click_big', 1.0]], cutSfx: 'whoosh', ...extra, sfxAuto: 'dialclick' };
}
// top-down Cody in bed (sleeping / awake), drawn in screen space
export function bedTop(ctx, st, h, { eyes = 'closed', mouth = 'smile', night = true, iq = null, badgeA = 1, brows = 'neutral', blanket = '#7d68c9', bubbleBadge = 0 } = {}) {
  ctx.fillStyle = night ? '#3a2f5a' : '#b97c47'; ctx.fillRect(0, 0, _W, _H); ctx.save(); ctx.translate(0, 150);
  for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)'; ctx.fillRect(k * 200, 0, 196, _H); }
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 50; _rr(ctx, 560, -80, 800, 1240, 40); ctx.fillStyle = '#8a5d38'; ctx.fill(); ctx.restore();
  _rr(ctx, 590, -60, 740, 1200, 30); ctx.fillStyle = '#f4f1ea'; ctx.fill(); ctx.strokeStyle = _C.ink; ctx.lineWidth = 6; ctx.stroke();
  _rr(ctx, 700, 60, 520, 250, 70); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  const a = h.char2('cody', 960, 800, 150, { eyes, mouth, brows, blink: false, aL: [12, 8], aR: [12, 8], bob: Math.sin(st.t * 1.6) * 0.01 }, { iq, badgeA });
  ctx.save(); _rr(ctx, 590, 400, 740, 760, 40); ctx.fillStyle = blanket; ctx.fill(); ctx.strokeStyle = _C.ink; ctx.lineWidth = 6; ctx.stroke();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.05)'; ctx.fillRect(592, 420 + k * 125, 736, 60); } ctx.restore();
  ctx.restore();
  if (night) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(80,90,170,0.45)'; ctx.fillRect(0, 0, _W, _H); ctx.restore(); }
  return { head: [a.head[0], a.head[1] + 150, a.head[2]] };
}

// A pupil seen from behind, sitting on a school chair at the desk at (x, deskZ): the chair back hides the hips so they read as seated.
export function seatedBack(h, spec, x, deskZ, pose, o = {}) {
  const z = deskZ - 0.45, zb = z - 0.2, col = o.col || '#c98b52', leg = '#8a8fa6';
  h.char(spec, x, z, { ...pose, sit: true, view: 'back' }, { y: 0.07 });
  h.S.q([x, 0.4, zb - 0.05], () => {
    for (const dx of [-1, 1]) h.S.box(x + dx * 0.2, 0, zb, 0.035, 0.52, 0.035, leg, { noq: true });
    h.S.box(x, 0.26, zb + 0.06, 0.46, 0.04, 0.14, col, { noq: true });
    h.S.box(x, 0.5, zb, 0.48, 0.3, 0.035, col, { noq: true, top: rgb(shade(col, 0.08)) });
  });
}
