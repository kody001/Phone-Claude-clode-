// shots2.js — Chapter 2 "The Basement" + Chapter 3 "Nine Million Views" (script lines 54–167).
'use strict';
const BSM = { amb: 'basement' };
const LIE = [1.0, 0.36, 3.05];
const lie = (S, o = {}) => OW(S, o.p || LIE, Object.assign({ rot: -PI / 2, pose: 'slump', yaw: 0, shadow: false }, o));
const sitM = (S, o = {}) => OW(S, o.p || [1.0, 0.22, 3.0], Object.assign({ pose: 'sitFloor', face: 0.2 }, o));
const camOwenM = (o = {}) => cv([1.0, 0.55, 3.0], Object.assign({ d: 2.6, h: 0.6, yaw: -0.35, push: 0.1 }, o));
const B0 = (extra = {}) => (S) => Object.assign({ day0: 0 }, extra);
const BROOM = { mattress: 1, lamp: 1 }; // the basement as Owen's room
const ledTop = (x, S, label, v, o = {}) => ledCounter(x, 960, 140, label, v, Object.assign({ size: 90 }, o));
const OYm = (calf, arm, extra = {}) => Object.assign({}, OY.y0, { calf, arm }, extra);

// ===================== THE BASEMENT =====================
beat(54, [SET('basement', { day0: 1 }, cv([0.9, 0.35, 3.1], { d: 2.2, h: 1.6, yaw: -0.15, push: 0.12 }), (S) => [lie(S, { p: [0.9, 0.12, 3.1], expr: S.t > S.d * 0.5 ? 'tired' : 'sleep' })],
  { in: 'blink', amb: 'basement', sfx: [['tinnitus', 0, { dur: 2.2 }], ['dustFall', 0.2]] })]);
beat(55, [SET('basement', { day0: 1 }, cab([-1.8, 0.4, 1.6], [0.4, 1.4, 3.6], [-1.6, 0.5, 1.8], [0.4, 1.6, 3.6], 46), null, Object.assign({ sfx: [['dustFall', 0]] }, BSM))]);
beat(56, [
  SET('basement', { day0: 1 }, cab([0.6, 0.35, 2.9], [-2.5, 2.2, 3.7], [0.6, 0.35, 2.9], [-2.5, 2.3, 3.7], 38), (S) => [PP(S, 'mom', [-2.5, 1.3, 3.7], { face: 0.9, expr: 'worried', tintA: 0.45, tint: '#2a1a30' })], Object.assign({ sfx: [['stairCreak', 0.3]] }, BSM)),
  SET('basement', { day0: 1 }, cv([-2.5, 1.3 + PFACE(), 3.7], { d: 1.3, h: -0.55, yaw: 0.9, push: 0.1 }), (S) => [PP(S, 'mom', [-2.5, 1.3, 3.7], { face: 0.9, expr: 'worried', talk: 0.4 })], Object.assign({ at: 9 }, BSM)),
]);
beat(57, [SET('basement', { day0: 1 }, cv([-2.5, 1.3 + PFACE(), 3.7], { d: 1.05, h: -0.45, yaw: 0.7, push: 0.12 }), (S) => [PP(S, 'mom', [-2.5, 1.3, 3.7], { face: 0.7, expr: 'worried', talk: 1 })], BSM)]);
beat(58, [SET('basement', { day0: 1 }, cv([-1.3, 1.05, 2.6], { d: 1.3, h: 0, yaw: 0.4, push: 0.12 }), (S) => [PP(S, 'mom', [-1.3, 0, 2.6], { pose: 'kneel', face: 0.9, expr: 'worried', talk: 1 })], Object.assign({ sfx: [['footstepsStairs', 0, { n: 3 }]] }, BSM))]);
beat(59, [SET('basement', { day0: 1 }, cv([0.9, 0.2, 3.1], { d: 1.4, h: 0.5, yaw: 0.3, push: 0.1 }), (S) => [lie(S, { p: [0.9, 0.12, 3.1], expr: 'pain' })], BSM)]);
beat(60, [INS(insToes, {}, Object.assign({ cam: CAMS.push(0.05) }, BSM))]);
beat(61, [INS(insToes, { wiggle: 0.4 }, Object.assign({ cam: CAMS.crash(1.05, 1.18), over: null, sfx: [['pop', 0.1]] }, BSM))]);
// ---------- nothing cuts them ----------
const FIRECREW = (S) => [lie(S, { p: [0.9, 0.12, 3.1], expr: 'worried' }), PP(S, 'fire', [0.1, 0, 2.6], { pose: 'kneel', face: 2.0, expr: 'determined' }), PP(S, 'fire2', [1.9, 0, 2.4], { pose: 'hold', face: -0.6, expr: 'neutral', prop: { name: 'toolbox', hand: 'R' } }), PP(S, 'fire3', [-0.8, 0, 3.5], { pose: 'armsX', face: 0.8 })];
beat(62, [
  SET('basement', { day0: 1 }, cv([0.9, 0.9, 3.0], { d: 4.2, h: 0.8, yaw: -0.4, push: 0.1 }), FIRECREW, Object.assign({ sfx: [['boots', 0.2], ['radio', 0.8]] }, BSM)),
  INS(insCutter, {}, Object.assign({ at: 4, sfx: [['hydraulic', 0], ['metalGrind', 0.3]] }, BSM)),
]);
beat(63, [INS(insCutter, { bite: 1, chip: 1, chipAt: 0.15 }, Object.assign({ cam: CAMS.crash(1.0, 1.12), shake: [[0.15, 0.8, 6]], sfx: [['metalSnap', 0.15], ['sparks', 0.15]] }, BSM))]);
beat(64, [SET('basement', { day0: 1 }, cv([1.6, PFACE(1.03), 2.4], { d: 1.4, h: 0, yaw: -0.3, push: 0.1 }), (S) => [PP(S, 'locksmith', [1.6, 0, 2.4], { face: -0.3, expr: 'laugh', talk: 0.6, prop: { name: 'drill', hand: 'R' }, pose: 'present' })], Object.assign({ sfx: [['laughMan', 0.05]] }, BSM))]);
beat(65, [SET('basement', { day0: 1 }, cv([1.6, PFACE(1.03), 2.4], { d: 1.15, h: 0, yaw: 0.2, push: 0.14 }), (S) => [PP(S, 'locksmith', [1.6, 0, 2.4], { face: 0.2, expr: 'shock', look: 0.3, prop: { name: 'drill', hand: 'R' }, pose: 'present' })], Object.assign({ sfx: [['stinger', 0.3, { v: 0.4 }]] }, BSM))]);
beat(66, [SET('basement', { day0: 1 }, cv([0.6, 1.0, 3.0], { d: 3.4, h: 0.5, yaw: 0.5, push: 0.1 }), (S) => [lie(S, { p: [0.9, 0.12, 3.1], expr: 'neutral' }), PP(S, 'doctor', [-0.1, 0, 2.5], { face: 1.4, pose: 'hold', prop: { name: 'tablet' }, expr: 'neutral' })], Object.assign({ sfx: [['xrayHum', 0]] }, BSM))]);
beat(67, [INS(insXray, {}, { cam: CAMS.tilt(-140, 1.08), sfx: [['xrayClick', 0]] })]);
beat(68, [INS(insXray, (S) => ({ bruise: E.inOut(clamp(S.t / 1.5)) }), { cam: CAMS.push(0.08), sfx: [['xrayHum', 0]] })]);
beat(69, [SET('basement', { day0: 1 }, cv([1.25, 0.25, 3.1], { d: 1.8, h: 0.3, yaw: -0.8, push: 0.1 }), (S) => [lie(S, { p: [0.9, 0.12, 3.1], expr: 'neutral' }), PP(S, 'fire2', [2.1, 0, 2.7], { pose: 'kneel', face: -1.4 }),
  meshItem(mesh(mBox([-0.3, 0, -0.25], [0.3, 0.08, 0.25], { top: '#4a6a8a', front: '#3a5a7a', side: '#3a5a7a' }), { pos: [1.5 - E.out(clamp(S.t / 1.5)) * 0.15, 0, 3.1] }), basementLight({ day0: 1 }))], Object.assign({ sfx: [['metalSlide', 0.3]] }, BSM))]);
beat(70, [INS(insScale, (S) => ({ v: S.t < S.wt(5) ? 0.03 : (1000 / 1200) * (1 + Math.exp(-(S.t - S.wt(5)) * 5) * Math.sin((S.t - S.wt(5)) * 18) * 0.12) - (1000 / 1200) * Math.exp(-(S.t - S.wt(5)) * 9) }), Object.assign({ cam: CAMS.push(0.06), sfx: [['needleSwing', { w: 4 }]] }, BSM))]);
beat(71, [INS((x, S) => { insScale(x, S, { v: 1000 / 1200 }); bigNum(x, S, 'EXACTLY 1,000', 960, 960, 0.1, { size: 110, col: '#ffd060' }); }, {}, Object.assign({ cam: CAMS.crash(1.0, 1.08), sfx: [['pop', 0.1]] }, BSM))]);
beat(72, [INS((x, S) => { insScale(x, S, { v: 1000 / 1200 }); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); chalkLabel(x, S, '+0', 380, 300, 0.1, { size: 110 }); chalkLabel(x, S, '−0', 1540, 300, S.wt(5) - 0.1, { size: 110 }); x.restore(); }, {}, Object.assign({ cam: CAMS.push(0.12, 960, 500), sfx: [['chalk', 0.1], ['chalk', { w: 5 }]] }, BSM))]);
beat(73, [
  INS((x, S) => { plate(x, '#2a2430', '#060408', { seed: 48 }); S.L(1, (x) => drawIronBand(x, 960, 420, 520, 230, 0.4, { seed: 9, glow: 0.3 + Math.sin(S.T * 2) * 0.1 })); }, {}, Object.assign({ cam: CAMS.push(0.1), sfx: [['hum', 0, { dur: 3 }]] }, BSM)),
  INS((x, S) => { plate(x, '#2a2430', '#060408', { seed: 48 }); S.L(1, (x) => drawIronBand(x, 960, 420, 620, 260, 0.36, { seed: 9, glow: 0.5 })); bigNum(x, S, 'PRECISE', 960, 900, 0.05, { size: 150, col: '#ffd060' }); }, {}, Object.assign({ at: -1, cam: CAMS.crash(1, 1.12), sfx: [['impact', 0, { v: 0.5 }]] }, BSM)),
]);
// ---------- the basement becomes his room ----------
beat(74, [SET('basement', {}, cv([0.4, 1.0, 2.8], { d: 5.2, h: 1.2, yaw: -0.25, push: 0.08 }), (S) => [sitM(S, { p: [0.9, 0, 3.1], expr: 'tired', st: OY.y0 })], Object.assign({ grade: GR.warm }, BSM))]);
beat(75, [
  SET('basement', { mattress: 1 }, cv([1.0, 0.5, 3.0], { d: 3.2, h: 0.7, yaw: -0.5, push: 0.08 }), (S) => [PP(S, 'mom', [lerp(-0.6, 0.0, S.p), 0, 2.7], { pose: 'pull', face: -PI / 2, expr: 'determined' }), sitM(S, { p: [1.3, 0.22, 3.1], expr: 'sad' })], Object.assign({ sfx: [['drag', 0.2, { dur: 1.2 }]] }, BSM)),
  SET('basement', { mattress: 1, lamp: 1 }, cv([2.1, 0.5, 2.6], { d: 1.6, h: 0.3, yaw: -0.4, push: 0.1 }), (S) => [sitM(S, { p: [1.3, 0.22, 3.1], expr: 'neutral' })], Object.assign({ at: 6, sfx: [['lampClick', 0.3]] }, BSM)),
  SET('basement', { mattress: 1, lamp: 1 }, cv([0.9, 0.6, 3.0], { d: 3.6, h: 1.4, yaw: 0.35, push: 0.08 }), (S) => [sitM(S, { p: [1.3, 0.22, 3.1], expr: 'smile' }), PP(S, 'mom', [0.2, 0, 2.5], { pose: 'carry', face: 0.6, expr: 'smile' })], Object.assign({ at: 11, sfx: [['cloth', 0.2]] }, BSM)),
]);
const NIGHTB = { mattress: 1, lamp: 1, night: 1 };
beat(76, [SET('basement', NIGHTB, cv([-0.6, 0.8, 2.4], { d: 4.6, h: 0.4, yaw: -0.6, push: 0.06 }), (S) => [lie(S, { p: [1.0, 0.3, 3.05], expr: 'sleep' }), PP(S, 'mom', [-2.55, 0.25, 1.35], { pose: 'sitStep', face: 0.9, expr: 'sad', light: 1 })],
  Object.assign({ grade: GR.night, sfx: [['clockTick', 0, { n: 6, gap: 0.6 }]] }, BSM))]);
beat(77, [SET('basement', NIGHTB, cv([-2.55, 0.25 + 1.2, 1.35], { d: 1.2, h: 0, yaw: 0.6, push: 0.1 }), (S) => [PP(S, 'mom', [-2.55, 0.25, 1.35], { pose: 'sitStep', face: 0.7, expr: 'sad', light: 1 })], Object.assign({ grade: GR.night }, BSM))]);
const KIT = { amb: 'kitchen', grade: GR.night };
beat(78, [SET('kitchen', { candles: 14 }, cv([0, 0.85, 1.62], { d: 3.2, h: 0.6, yaw: 0.2, push: 0.1 }), null, Object.assign({ sfx: [['fridgeHum', 0, { dur: 4 }]] }, KIT))]);
beat(79, [SET('kitchen', { candles: 14 }, cv([0, 0.92, 1.62], { d: 0.7, h: 0.18, yaw: -0.3, push: 0.12 }), null, KIT)]);
beat(80, [SET('kitchen', { candles: 14 }, cv([0, 0.88, 1.62], { d: 1.1, h: 0.05, yaw: 0.5, push: 0.05 }), null, Object.assign({ sfx: [['swellSad', 0, { v: 0.5 }]] }, KIT))]);
// ---------- the first weeks ----------
beat(81, [SET('basement', NIGHTB, cv([1.0, 0.36, 3.05], { d: 1.6, h: 1.3, yaw: 0.1, push: 0.1 }), (S) => [lie(S, { expr: 'tired' })], Object.assign({ grade: GR.night }, BSM))]);
const lieV = (x, S, o = {}) => owen2(x, S, Object.assign({ x: 1060, y: 760, s: 90, rot: -PI / 2, pose: 'slump', st: OY.y0, expr: 'tired', shadow: false }, o));
beat(82, [VOID((x, S) => { lieV(x, S); chalkShape(x, S, [[[960, 220], [1080, 420], [840, 420], [960, 220]]], 0.1, { dur: 0.5, col: '#ffd060' }); chalkLabel(x, S, '!', 960, 360, 0.5, { size: 110, col: '#ffd060' }); }, { sfx: [['chalk', 0.1]] })]);
beat(83, [VOID((x, S) => { // a vein with cells slowing and clumping
  chalkShape(x, S, [[[200, 430], [1720, 430]], [[200, 650], [1720, 650]]], 0, { dur: 0.4 });
  const R = rng(5); for (let i = 0; i < 26; i++) { const base = R() * 1500, v = 120 * (1 - clamp(S.t / 1.2)); const px = 220 + ((base + S.t * v) % 1480); const clump = clamp((S.t - 0.6) / 1); const cx2 = lerp(px, 960 + (R() - 0.5) * 160, clump), cy2 = lerp(470 + R() * 140, 540 + (R() - 0.5) * 80, clump);
    circle(x, cx2, cy2, 22); x.fillStyle = '#c8384a'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#3a0a14'; x.stroke(); }
  chalkLabel(x, S, 'clot', 960, 800, 1.0, { size: 90, col: '#ff8a7a' }); }, { sfx: [['heartbeatSlow', 0, { n: 2 }]] })]);
beat(84, [VOID((x, S) => { lieV(x, S, { y: 700 });
  for (const [px, py, at] of [[760, 700, 0.6], [1060, 720, 0.9], [1320, 700, 1.2]]) { const k = clamp((S.t - at) / 0.4); if (k > 0) glowSpot(x, px, py, 90 * k, '#ff3a2a', 0.6 * k); }
  bigNum(x, S, 'a few hours', 960, 200, S.wt(9) - 0.1, { size: 110 }); }, { sfx: [['pop', { w: 9 }]] })]);
beat(85, [
  INS(insPhone, { mode: 'alarm', time: '2:00' }, { cam: CAMS.push(0.06), sfx: [['alarm', 0.1, { dur: 2.2 }]] }),
  SET('basement', NIGHTB, cv([1.0, 0.4, 3.05], { d: 2.4, h: 0.9, yaw: -0.2, push: 0.08 }), (S) => [lie(S, { expr: 'tired' }), PP(S, 'mom', [0.3, 0, 2.6], { pose: 'kneel', face: 2.4, expr: 'determined', light: 1 })], Object.assign({ at: 10, grade: GR.night }, BSM)),
]);
beat(86, [SET('basement', NIGHTB, cab([1.0, 2.15, 2.4], [1.0, 0.3, 3.05], [1.0, 2.1, 2.5], [1.0, 0.3, 3.05], 55), (S) => [lie(S, { expr: 'strain', flip: S.t > S.d * 0.45, rot: S.t > S.d * 0.45 ? PI / 2 : -PI / 2 })], Object.assign({ grade: GR.night, sfx: [['cloth', 0.3], ['thud', { w: 2 }]] }, BSM))]);
beat(87, [INS((x, S) => { insPencil(x, S, { marks: 0, slide: E.inOut(clamp(S.t / (S.d * 0.8))) * 9 }); burst(x, 1170 - E.inOut(clamp(S.t / (S.d * 0.8))) * 234, 700, (S.t % 0.4), { type: 'sparks', n: 14, speed: 500, life: 0.35, seed: Math.floor(S.t / 0.4) + 1, a0: 2.4, a1: 4.0, g: 400 }); }, {}, Object.assign({ cam: CAMS.pan(-140, 1.08), grade: GR.night, sfx: [['ironScrape', 0.1, { dur: 3 }]] }, BSM))]);
beat(88, [
  SET('street', { sky: 'night', basementLit: 1, lampsOn: true }, cv([0, 1.5, 12], { d: 16, h: 1.5, yaw: 0.15, push: 0.08 }), null, { amb: 'night', grade: GR.night, sfx: [['ironScrapeFar', 0.3], ['dogBark', 1.4]] }),
  SET('street', { sky: 'night', lampsOn: true }, cv([-14, PFACE(0.95), 5], { d: 1.4, h: 0, yaw: 0.4, push: 0.12 }), (S) => [PP(S, 'townB', [-14, 0, 5], { face: 0.4, expr: 'shock', pose: 'mouth', light: 1, tintA: 0.2 })],
    { at: 9, amb: 'night', grade: GR.night, over: (x, S) => bigNum(x, S, 'HAUNTED?', 1400, 260, S.wt(-1) - S.wt(9) + 0.05, { size: 130, col: '#c8d8ff' }), sfx: [['stinger', { w: -1 }, { v: 0.6 }]] }),
]);
// ---------- Wolff's law ----------
beat(89, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'thinker', expr: 'calm', x: 760 })); spot(x, 760, 500, 600); }, { cam: CAMS.push(0.06) })]);
beat(90, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'stand', expr: 'neutral', x: 640 })); chalkLabel(x, S, 'WANTS', 1300, 480, 0.1, { size: 140 }); crossOut(x, S, 1300, 480, 460, S.wt(-1) - 0.1); }, { sfx: [['chalk', 0.1], ['scratch', { w: -1 }]] })]);
beat(91, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'fistChest', expr: 'determined', x: 640 })); chalkLabel(x, S, 'NEEDS', 1300, 480, 0.05, { size: 160, col: '#ffd060' }); chalkShape(x, S, SHAPE.circle(1300, 480, 260), S.wt(-1) - 0.1, { dur: 0.4, col: '#ffd060' }); }, { sfx: [['chalk', 0.05], ['impact', { w: -1 }, { v: 0.5 }]] })]);
const boneV = (x, S, at = 0, o = {}) => chalkShape(x, S, SHAPE.bone(560, 540, 1360, 540, o.w || 90), at, { dur: 0.7, lw: 7 });
beat(92, [VOID((x, S) => { boneV(x, S, 0); const k = 0.5 + 0.5 * Math.sin(S.t * 5); glowSpot(x, 960, 540, 420, '#ff9a6a', 0.15 + k * 0.1); }, { sfx: [['chalk', 0], ['heartbeat', 0.6, { n: 2, v: 0.5 }]] })]);
beat(93, [
  VOID((x, S) => { boneV(x, S, -1); chalkArrow(x, S, 960, 120, 960, 400, 0.1, { lw: 8, col: '#ffd060', hd: 40 }); chalkLabel(x, S, 'weight', 1130, 200, 0.3, { size: 70, col: '#ffd060' }); }, { sfx: [['chalk', 0.1]] }),
  VOID((x, S) => { boneV(x, S, -1); const R = rng(8); for (let i = 0; i < 40; i++) { const k = clamp((S.t - i * 0.05) / 0.6); const px = 760 + R() * 400, py = 470 + R() * 140; if (k <= 0) continue; circle(x, lerp(px, 960 + (px - 960) * 0.4, k), lerp(py, 540 + (py - 540) * 0.3, k), 10); x.fillStyle = rgba('#ffe0a0', 0.85); x.fill(); }
    chalkShape(x, S, [[[960, 380], [960, 700]]], 1.2, { dur: 0.6, lw: 26, col: '#fff4d8' }); chalkLabel(x, S, 'new bone', 960, 820, 1.4, { size: 80 }); }, { at: 7, cam: CAMS.push(0.12), sfx: [['sparkle', 0.2, { dur: 1.2 }], ['chalk', 1.2]] }),
]);
beat(94, [VOID((x, S) => { boneV(x, S, -1); bigNum(x, S, "WOLFF'S LAW", 960, 200, 0.05, { size: 150, col: '#ffd060' }); }, { sfx: [['pop', 0.05]] })]);
beat(95, [VOID((x, S) => { // astronaut floating, hip bones thinning
  chalkShape(x, S, SHAPE.circle(960, 1500, 1000, 140), 0, { dur: 0.6, col: '#8ab0ff' });
  x.save(); x.translate(760, 380 + Math.sin(S.t * 1.5) * 12); x.rotate(Math.sin(S.t) * 0.1); chalkShape(x, S, SHAPE.figure(0, 200, 380, { wide: 1.4 }), 0.2, { dur: 0.6 }); chalkShape(x, S, SHAPE.circle(0, -80, 64), 0.4, { dur: 0.3 }); x.restore();
  bigNum(x, S, '6 MONTHS', 1380, 230, S.wt(6) - 0.1, { size: 100 }); const thin = clamp((S.t - S.wt(-2)) / 0.8);
  chalk(x, [[1260, 500], [1260, 760]], 1, { lw: lerp(40, 16, thin), col: '#fff4d8', seed: 3 }); chalkLabel(x, S, 'hip', 1400, 640, S.wt(-2), { size: 70 }); }, { sfx: [['spaceHum', 0, { dur: 4 }], ['pop', { w: 6 }]] })]);
beat(96, [VOID((x, S) => {
  chalkShape(x, S, SHAPE.figure(700, 920, 560, { wide: 1.1 }), 0, { dur: 0.6 }); chalkShape(x, S, [[[820, 520], [1000, 330]], ...SHAPE.circle(1040, 270, 70)], 0.4, { dur: 0.5 });
  chalk(x, [[1280, 380], [1280, 780]], clamp((S.t - 1.2) / 0.4), { lw: 58, col: '#fff4d8', seed: 4 }); chalk(x, [[1520, 380], [1520, 780]], clamp((S.t - 1.5) / 0.4), { lw: 30, col: '#fff4d8', seed: 6 });
  chalkLabel(x, S, 'racket arm', 1280, 860, 1.6, { size: 56 }); chalkLabel(x, S, 'other arm', 1520, 920, 1.9, { size: 56 }); }, { sfx: [['tennis', 0.5], ['chalk', 1.2], ['chalk', 1.5]] })]);
beat(97, [VOID((x, S) => { const k = clamp(S.t / 1.5); x.save(); x.globalAlpha = 0.35 * k; drawBovine(x, 960, 640 - 1300 * BOV_FOOT(1) + 300, 1300, { age: 1, t: S.T }); x.restore();
  owen2(x, S, V({ st: OY.y0, pose: 'sitFloor', expr: 'determined', x: 960, y: 960, s: 100 })); glowSpot(x, 900, 900, 300, '#ffb050', 0.3 * k); }, { cam: CAMS.push(0.08), sfx: [['swell', 0.3, { v: 0.6 }]] })]);
// ---------- the rope ----------
beat(98, [SET('basement', BROOM, camOwenM({ d: 3, h: 0.5, yaw: 0.3 }), (S) => [sitM(S, { expr: 'determined', st: OYm(0.05, 0.55) })], BSM)]);
beat(99, [
  SET('basement', BROOM, cv([1.25, 1.6, 3.0], { d: 2.6, h: -0.2, yaw: -0.5, push: 0.1 }), (S) => [PP(S, 'mom', [1.55, 0, 3.4], { pose: 'reach', face: -0.8, expr: 'determined' }), { p: [1.25, 2.1, 3.0], draw: (x, c) => { const P = proj(c, [1.25, 2.1, 3.0]); if (!P) return; const s = c.f / P[2]; x.strokeStyle = '#c9a870'; x.lineWidth = s * 0.03; x.beginPath(); x.moveTo(P[0], P[1]); x.lineTo(P[0] + s * 0.05, P[1] + s * 0.9 * E.out(clamp(S.t / 1.2))); x.stroke(); } }], Object.assign({ sfx: [['rope', 0.3]] }, BSM)),
]);
const ROPE = Object.assign({ rope: 1, ropeEnd: 0.55 }, BROOM);
beat(100, [SET('basement', ROPE, cv([1.2, 1.1, 3.0], { d: 2.4, h: -0.4, yaw: 0.25, push: 0.1 }), (S) => [OW(S, [1.1, lerp(-0.25, 0, E.inOut(clamp(S.t / S.d))), 3.0], { st: OYm(0.05, 0.6), pose: 'pull', expr: 'strain', face: 0 })], Object.assign({ sfx: [['ropeCreak', 0.2], ['strain', 0.3]] }, BSM))]);
beat(101, [SET('basement', ROPE, cv([1.2, 0.8, 3.0], { d: 2.2, h: 0.6, yaw: -0.4, push: 0.06 }), (S) => [OW(S, [1.1, -0.25 * E.inOut(clamp(S.t / S.d)), 3.0], { st: OYm(0.05, 0.6), pose: 'pull', expr: 'tired', face: 0 })], Object.assign({ sfx: [['ropeCreak', 0.1]] }, BSM))]);
beat(102, [SET('basement', ROPE, cv([1.2, 1.1, 3.0], { d: 2.0, h: -0.5, yaw: 0.6, push: 0.06 }), (S) => [OW(S, [1.1, -0.25 * (1 - E.inOut(clamp(S.t / S.d))), 3.0], { st: OYm(0.05, 0.65), pose: 'pull', expr: 'grit', face: 0 })], Object.assign({ sfx: [['strain', 0]] }, BSM))]);
beat(103, [VOID((x, S) => { const ph = (S.t * 2.5) % 1, up = ph < 0.5 ? E.inOut(ph * 2) : 1 - E.inOut((ph - 0.5) * 2);
  chalk(x, [[960, -20], [960, 400]], 1, { lw: 10, col: '#d8c08a', glow: false }); owen2(x, S, V({ st: OYm(0.05, 0.7), pose: 'pull', expr: 'grit', y: 960 - up * 90, s: 85 }));
  ledTop(x, S, '×', String(Math.min(100, Math.floor(S.t / Math.max(0.1, S.d * 0.9) * 100))).padStart(3, '0'), { col: '#ffb040' }); }, { sfx: [['counter', 0, { dur: 2 }]] })]);
beat(104, [
  SET('basement', Object.assign({ beam: true }, ROPE), cv([1.1, 1.2, 3.0], { d: 2.6, h: -0.6, yaw: -0.3, push: 0.1 }), (S) => [OW(S, [1.1, 0, 3.0], { st: OYm(0.15, 1.0), pose: 'pull', expr: 'determined', face: 0 })], Object.assign({ grade: GR.warm, sfx: [['birdsSpring', 0]] }, BSM)),
  VOID((x, S) => { owen2(x, S, V({ st: OYm(0.15, 1.15), pose: 'armsUp', expr: 'surprised', s: 105 })); chalkArrow(x, S, 520, 300, 700, 420, 0.1); chalkArrow(x, S, 1400, 300, 1220, 420, 0.25); bigNum(x, S, '?!', 960, 140, 0.4, { size: 120 }); }, { at: 8, sfx: [['pop', 0.4]] }),
]);
// ---------- day nine, the pencil ----------
const dayCard = (n, o = {}) => SET('basement', BROOM, cv([1.0, 0.4, 3.0], { d: 2.8, h: 0.9, yaw: 0.2, push: 0.06 }), (S) => [sitM(S, { expr: 'focus', st: OYm(0.05, 0.75) })], Object.assign({ over: (x, S) => ledTop(x, S, 'DAY', n), sfx: [['led', 0.05]] }, BSM, o));
beat(105, [dayCard('9')]);
beat(106, [INS(insPencil, (S) => ({ marks: 1, slide: E.inOut(clamp((S.t - 0.4) / (S.d - 0.8))) }), Object.assign({ cam: CAMS.push(0.08, 1100, 600), sfx: [['ironScrape', 0.4, { dur: 2, v: 0.6 }], ['strain', 0.4]] }, BSM))]);
beat(107, [INS((x, S) => { insPencil(x, S, { marks: 1, slide: 1 }); ledCounter(x, 960, 160, '', '0' + Math.min(4, Math.floor(S.t / S.d * 4.4)) + ':' + String(Math.floor((S.t / S.d * 264) % 60)).padStart(2, '0'), { size: 90 }); }, {}, Object.assign({ sfx: [['clockFast', 0, { dur: 1 }]] }, BSM))]);
beat(108, [INS(insPencil, (S) => ({ marks: 2, slide: 1, fresh: 1, pencil: E.out(clamp(S.t / 0.6)) }), Object.assign({ cam: CAMS.push(0.06), sfx: [['pencil', 0.5]] }, BSM))]);
beat(109, [dayCard('40')]);
beat(110, [INS(insPencil, (S) => ({ marks: 3, gap: 26, slide: 2 }), Object.assign({ cam: CAMS.push(0.06), sfx: [['pencil', 0.2]] }, BSM))]);
beat(111, [
  dayCard('90', { cam: { a: [960, 540, 1], hand: 0 } }),
  INS(insPencil, (S) => ({ marks: 34, gap: 26, slide: 33, ruler: 1 }), Object.assign({ at: 6, cam: CAMS.pan(-260, 1.1), sfx: [['pencilMany', 0.1]] }, BSM)),
]);
beat(112, [SET('basement', BROOM, camOwenM({ d: 1.5, h: 0.6, yaw: 0.4 }), (S) => [sitM(S, { expr: 'smile', st: OYm(0.15, 0.95), pitch: 0.3, talk: 1 })], BSM)]);
beat(113, [INS(insToes, { wiggle: 0.2 }, Object.assign({ cam: CAMS.push(0.06) }, BSM))]);
beat(114, [INS((x, S) => { insToes(x, S, { wiggle: 0 }); bigNum(x, S, 'GRANDPA', 660, 600, 0.1, { size: 100, col: '#ffd060' }); }, {}, Object.assign({ sfx: [['chalk', 0.1]] }, BSM))]);
beat(115, [INS((x, S) => { insToes(x, S, { wiggle: 0 }); bigNum(x, S, 'GRANDPA', 660, 600, -1, { size: 100, col: '#ffd060' }); bigNum(x, S, 'THE BULL', 1260, 600, 0.1, { size: 100, col: '#ffd060' }); }, {}, Object.assign({ cam: CAMS.push(0.05), sfx: [['chalk', 0.1], ['bull', 1.0, { v: 0.4 }]] }, BSM))]);

// ===================== NINE MILLION VIEWS =====================
const MAYA_STAIRS = (S, k) => PP(S, 'maya', [-2.5, lerp(1.6, 0.4, k), lerp(3.6, 1.6, k)], { face: 0.7, pose: Math.floor(S.T * 3) % 2 ? 'walkA' : 'walkB', expr: 'smile' });
const Ym = (calf, arm = 0.95) => OYm(calf, arm);
beat(116, [SET('basement', BROOM, cv([-1.6, 1.4, 2.8], { d: 4.2, h: 0.2, yaw: 0.9, push: 0.08 }), (S) => [MAYA_STAIRS(S, E.inOut(clamp(S.t / S.d))), sitM(S, { expr: 'surprised', st: Ym(0.15) })],
  Object.assign({ over: (x, S) => chalkLabel(x, S, 'Maya', 820, 260, 0.6, { size: 90 }), sfx: [['footstepsStairs', 0.2, { n: 4 }], ['chalk', 0.6]] }, BSM))]);
beat(117, [SET('basement', BROOM, cv([-1.8, 0.4 + PFACE(0.95), 1.6], { d: 1.4, h: 0, yaw: 0.6, push: 0.1 }), (S) => [PP(S, 'maya', [-1.8, 0.4, 1.6], { face: 0.9, expr: 'smile', pose: 'wave' })], BSM)]);
beat(118, [
  SET('basement', BROOM, cv([0.2, 1.3, 2.4], { d: 2.2, h: 0, yaw: 0.2, push: 0.1 }), (S) => [PP(S, 'maya', [0.2, 0, 2.4], { face: 0.7, pose: 'present', prop: { name: 'letter', hand: 'R' }, expr: 'smile', talk: 0.5 })], BSM),
  SET('basement', BROOM, cv([0.2, 1.3, 2.4], { d: 1.8, h: 0, yaw: -0.2, push: 0.1 }), (S) => [PP(S, 'maya', [0.2, 0, 2.4], { face: 0.5, pose: 'present', prop: { name: 'pretzels', hand: 'R' }, expr: 'grin' })], Object.assign({ at: 4, sfx: [['bagCrinkle', 0.1]] }, BSM)),
  SET('basement', BROOM, cv([0.2, 1.3, 2.4], { d: 1.5, h: 0, yaw: 0.3, push: 0.12 }), (S) => [PP(S, 'maya', [0.2, 0, 2.4], { face: 0.8, pose: 'present', prop: { name: 'tape', hand: 'R' }, expr: 'smug' })], Object.assign({ at: 10, sfx: [['tapeZip', 0.2]] }, BSM)),
]);
beat(119, [SET('basement', BROOM, cv([0.9, 0.5, 3.0], { d: 2.6, h: 0.3, yaw: -0.6, push: 0.1 }), (S) => [sitM(S, { expr: 'neutral', st: Ym(0.3) }), PP(S, 'maya', [0.1, 0, 2.6], { face: 1.3, pose: 'kneel', expr: 'surprised', pitch: 0.3 })], BSM)]);
beat(120, [SET('basement', BROOM, cv([0.1, 0.9, 2.6], { d: 1.2, h: 0.05, yaw: -0.3, push: 0.12 }), (S) => [PP(S, 'maya', [0.1, 0, 2.6], { face: 0.2, pose: 'kneel', expr: 'grin', talk: 1 })], BSM)]);
beat(121, [VOID((x, S) => { owen2(x, S, V({ st: Ym(0.45), pose: 'stand', expr: 'smirk', s: 150, y: 1230 })); chalkShape(x, S, SHAPE.circle(860, 980, 110), 0.1, { dur: 0.3 }); chalkShape(x, S, SHAPE.circle(1060, 980, 110), 0.25, { dur: 0.3 }); }, { cam: CAMS.push(0.05, 960, 800), sfx: [['chalk', 0.1]] })]);
beat(122, [
  SET('basement', Object.assign({ wall: ['12"'] }, BROOM), cv([0.8, 1.2, 4.6], { d: 2.6, h: 0.1, yaw: -0.2, push: 0.08 }), (S) => [PP(S, 'maya', [0.5, 0, 4.5], { face: PI, pose: 'reach', view: 'back', prop: { name: 'pencil', hand: 'R' } })], Object.assign({ sfx: [['marker', 0.4]] }, BSM)),
]);
beat(123, [INS(insTape, { calf: 0.25, label: '12"' }, Object.assign({ sfx: [['tapeZip', 0], ['pop', 0.2]] }, BSM))]);
beat(124, [INS(insTape, { calf: 0.5, label: '14"' }, Object.assign({ cam: CAMS.push(0.05), sfx: [['tapeZip', 0], ['pop', 0.2]] }, BSM))]);
beat(125, [
  INS(insTape, { calf: 0.85, label: '17"' }, Object.assign({ cam: CAMS.crash(1, 1.08), sfx: [['tapeZip', 0], ['impact', 0.2, { v: 0.5 }]] }, BSM)),
  VOID((x, S) => { chalkBars(x, 520, 900, [12, 14, 17], ['12"', '14"', '17"'], clamp(S.t / 1.0), { bw: 160, gap: 120, hk: 32, size: 64 }); chalkShape(x, S, [[[440, 900 - 15.5 * 32], [1440, 900 - 15.5 * 32]]], 1.0, { dur: 0.4, col: '#8ab0ff' }); chalkLabel(x, S, 'bodybuilder', 1580, 900 - 15.5 * 32, 1.2, { size: 56, col: '#8ab0ff' }); }, { at: 7, sfx: [['chalk', 0], ['chalk', 1.0]] }),
]);
// ---------- muscle vs tendon ----------
const muscleV = (x, S, at, big = 1) => { chalkShape(x, S, [[[520, 540], [640, 470 - 60 * big], [960, 440 - 80 * big], [1240, 470 - 60 * big], [1360, 540], [1240, 610 + 60 * big], [960, 640 + 80 * big], [640, 610 + 60 * big], [520, 540]]], at, { dur: 0.6, lw: 6 }); };
beat(126, [VOID((x, S) => { muscleV(x, S, 0, 0.6 + clamp(S.t / 2) * 0.4); bigNum(x, S, 'WEEKS', 960, 180, S.wt(-1) - 0.1, { size: 130, col: '#8affb0' }); }, { sfx: [['chalk', 0], ['pop', { w: -1 }]] })]);
beat(127, [VOID((x, S) => { muscleV(x, S, -1, 1); chalk(x, [[1360, 540], [1700, 540]], clamp(S.t / 0.4), { lw: 9, col: '#ffd060', seed: 8 }); chalk(x, [[160, 540], [520, 540]], clamp(S.t / 0.4), { lw: 9, col: '#ffd060', seed: 9 }); bigNum(x, S, 'MONTHS', 960, 180, S.wt(-1) - 0.1, { size: 130, col: '#ffd060' }); }, { sfx: [['chalk', 0], ['impact', { w: -1 }, { v: 0.4 }]] })]);
beat(128, [VOID((x, S) => { muscleV(x, S, -1, 1); chalk(x, [[1360, 540], [1700, 540]], 1, { lw: 9, col: '#ffd060', seed: 8 }); chalk(x, [[160, 540], [520, 540]], 1, { lw: 9, col: '#ffd060', seed: 9 }); chalkLabel(x, S, 'not here', 960, 840, 0.3, { size: 70 }); crossOut(x, S, 960, 540, 600, S.wt(-2) - 0.1); }, { sfx: [['scratch', { w: -2 }]] })]);
beat(129, [VOID((x, S) => { const k = clamp(S.t / S.d); muscleV(x, S, -1, 1 + k * 0.5); const st = k * 60; chalk(x, [[1360 + st * 0.2, 540], [1530, 540 - Math.sin(S.T * 30) * 3 * k], [1700 + st, 540]], 1, { lw: lerp(9, 4, k), col: '#ffd060', seed: 8 }); chalk(x, [[160 - st, 540], [520 - st * 0.2, 540]], 1, { lw: lerp(9, 4, k), col: '#ffd060', seed: 9 });
  chalkShape(x, S, SHAPE.circle(1600, 540, 120), S.wt(-6) - 0.1, { dur: 0.4, col: '#ff6a5a' }); chalkLabel(x, S, 'tendon', 1600, 700, S.wt(-6), { size: 64, col: '#ff8a7a' }); }, { sfx: [['ropeStretch', 0.5, { dur: 2 }], ['chalk', { w: -6 }]] })]);
beat(130, [SET('basement', Object.assign({ bench: 1 }, BROOM), cv([0.6, 1.0, 4.2], { d: 2.2, h: -0.2, yaw: -0.3, push: 0.12 }), (S) => [OW(S, [0.6, 0, 4.0], { st: Ym(0.5), pose: 'strainUp', expr: 'grit', face: 0 })],
  Object.assign({ over: (x, S) => ledTop(x, S, 'MONTH', '5'), sfx: [['strain', 0.2], ['led', 0]] }, BSM))]);
beat(131, [
  VOID((x, S) => { const k = clamp((S.t - 0.4) / 1.6); chalkShape(x, S, [[[700, 100], [760, 600], [740, 820], [900, 900], [1300, 900], [1320, 820], [1100, 780], [980, 600], [940, 100]]], 0, { dur: 0.6 });
    chalk(x, [[930, 200], [lerp(960, 975, k), 600], [990, 830]], 1, { lw: lerp(26, 12, k), col: '#ff6a5a', seed: 3 }); glowSpot(x, 980, 700, 200, '#ff3a2a', 0.4 * k); }, { sfx: [['chalk', 0], ['wetRope', 0.5, { dur: 1.8 }]] }),
  VOID((x, S) => { owen2(x, S, V({ st: Ym(0.5), pose: 'sitFloor', expr: 'pain', s: 120, y: 1030 })); }, { at: -4, cam: CAMS.crash(1, 1.1), shake: [[0, 0.5, 6]], sfx: [['hitSoft', 0]] }),
]);
beat(132, [SET('basement', BROOM, cv([1.0, 0.36, 3.05], { d: 1.8, h: 1.1, yaw: -0.1, push: 0.08 }), (S) => [lie(S, { expr: 'sad', st: Ym(0.5) })],
  Object.assign({ over: (x, S) => { for (let i = 0; i < 21; i++) { const k = clamp((S.t - 0.3 - i * 0.1) / 0.15); if (k <= 0) continue; const cx = 1300 + (i % 7) * 70, cy = 160 + Math.floor(i / 7) * 70; chalk(x, [[cx - 22, cy - 22], [cx + 22, cy + 22]], k, { lw: 5, seed: i }); chalk(x, [[cx + 22, cy - 22], [cx - 22, cy + 22]], k, { lw: 5, seed: i + 50 }); } }, sfx: [['chalkTicks', 0.3, { n: 21, gap: 0.1 }]] }, BSM))]);
beat(133, [VOID((x, S) => { owen2(x, S, V({ st: Ym(0.5), pose: 'stand', expr: 'calm', x: 700 })); chalkLabel(x, S, 'slow.', 1320, 480, 0.4, { size: 150 }); }, { cam: CAMS.push(0.05), sfx: [['chalk', 0.4]] })]);
// ---------- month eleven: six feet ----------
beat(134, [SET('basement', BROOM, cv([0.2, 1.0, 3.2], { d: 4.2, h: 0.6, yaw: -0.3, push: 0.06 }), (S) => [sitM(S, { expr: 'determined', st: Ym(0.6) })], Object.assign({ over: (x, S) => ledTop(x, S, 'MONTH', '11'), sfx: [['led', 0]] }, BSM))]);
const slideTo = (S, k) => OW(S, [lerp(1.0, 2.6, k), 0, 3.1], { st: Ym(0.62, 1), pose: Math.floor(S.T * 1.2) % 2 ? 'walkA' : 'walkB', expr: 'grit', face: -PI / 2 });
beat(135, [
  SET('basement', BROOM, cv([1.8, 1.0, 3.1], { d: 4.4, h: 0.3, yaw: 0.1, push: 0.06 }), (S) => [slideTo(S, S.p * 0.3)], Object.assign({ sfx: [['ironScrape', 0.3, { dur: 2, v: 0.5 }]] }, BSM)),
  SET('basement', BROOM, cab([2.0, 0.1, 2.4], [2.5, 0.1, 3.2], [2.1, 0.1, 2.4], [2.6, 0.1, 3.2], 50), (S) => [slideTo(S, 0.3 + S.p * 0.2)], Object.assign({ at: 6, sfx: [['ironScrape', 0, { dur: 2, v: 0.7 }]] }, BSM)),
]);
beat(136, [VOID((x, S) => { owen2(x, S, V({ st: Ym(0.62), pose: 'walkA', expr: 'grit', x: 1350 })); chalkArrow(x, S, 380, 980, 1200, 980, 0, { lw: 7 }); bigNum(x, S, '6 FT', 780, 860, 0.2, { size: 120 }); }, { sfx: [['chalk', 0], ['pop', 0.2]] })]);
beat(137, [SET('basement', (S) => Object.assign({}, BROOM, { L: Object.assign(basementLight({}), { amb: mix('#6c6694', '#e89a6a', S.p) }) }), cv([1.8, 1.0, 3.1], { d: 4.0, h: 0.8, yaw: -0.2, push: 0.04 }), (S) => [slideTo(S, 0.5 + S.p * 0.5)],
  Object.assign({ grade: (S) => ({ leak: 0.15 + S.p * 0.3, leakCol: '#ffa060' }), sfx: [['clockFast', 0, { dur: 2 }]] }, BSM))]);
beat(138, [SET('basement', BROOM, cv([2.6, OWEN_FACE, 3.1], { d: 1.3, h: 0, yaw: -0.4, push: 0.1 }), (S) => [OW(S, [2.6, 0, 3.1], { st: Ym(0.62, 1), outfit: 'wet', expr: 'tired', face: -0.3, sweat: 1 })], Object.assign({ sfx: [['breathHeavy', 0]] }, BSM))]);
beat(139, [
  INS(insPhone, { mode: 'video' }, Object.assign({ cam: CAMS.push(0.06), sfx: [['phoneRec', 0]] }, BSM)),
  INS((x, S) => insPhone(x, S, { mode: 'video', replays: Math.min(11, 1 + Math.floor(S.t / Math.max(0.1, S.d * 0.8) * 10)) }), {}, Object.assign({ at: 9, sfx: [['tapTap', 0.1, { n: 6, gap: 0.25 }]] }, BSM)),
]);
beat(140, [INS(insLaptop, { owen: 1 }, Object.assign({ cam: CAMS.push(0.06), sfx: [['typing', 0.2]] }, BSM))]);
beat(141, [INS(insPhone, (S) => ({ mode: 'msgs', fade: 0.2 + S.p * 0.3, skin: OWEN_COL.skin, skinSh: OWEN_COL.skinSh }), Object.assign({ sfx: [['phoneBuzz', 0.2]] }, BSM))]);
beat(142, [INS(insPhone, (S) => ({ mode: 'msgs', fade: 0.5 + S.p * 0.5, skin: OWEN_COL.skin, skinSh: OWEN_COL.skinSh }), Object.assign({ cam: CAMS.pull(0.06), grade: { tint: '#3a4a7a', tintA: 0.25 } }, BSM))]);
beat(143, [SET('basement', BROOM, cv([-2.4, 1.6, 2.6], { d: 2.4, h: 0.1, yaw: 0.8, push: 0.08 }), (S) => [PP(S, 'mom', [-2.5, lerp(1.4, 0.6, S.p), lerp(3.1, 2.0, S.p)], { face: 0.6, pose: 'carry', prop: { name: 'cake', lit: 1 }, expr: 'smile' })], Object.assign({ sfx: [['footstepsStairs', 0, { n: 3 }]] }, BSM))]);
const cakeCU = (n) => SET('kitchen', { candles: n, lit: 1 }, cv([0, 0.95, 1.62], { d: 0.75, h: 0.12, yaw: 0.25, push: 0.1 }), null, { amb: 'basement', grade: GR.warm, over: (x, S) => bigNum(x, S, String(n), 1500, 260, 0.1, { size: 140 }), sfx: [['candle', 0], ['pop', 0.1]] });
beat(144, [cakeCU(15)]);
beat(145, [cakeCU(16)]);
beat(146, [SET('basement', BROOM, cv([1.0, 0.6, 3.0], { d: 4.8, h: 2.0, yaw: 0.0, push: 0.08 }), (S) => [sitM(S, { expr: 'sad', st: Ym(0.7, 1) }), bill([1.5, 0.2, 2.6], (x) => { x.save(); x.scale(0.9, 0.9); drawCake(x, 16, 1, S.T); x.restore(); })], Object.assign({ grade: { tint: '#5a4a8a', tintA: 0.2 }, sfx: [['swellSad', 0, { v: 0.4 }]] }, BSM))]);
// ---------- the internet finds him ----------
const STD = { sky: 'day', fence: true };
beat(147, [SET('street', STD, cv([0, 2, 12], { d: 18, h: 2.5, yaw: -0.2, push: 0.06 }), (S) => [PP(S, 'townA', [-6, 0, -5], { face: 2.6, pose: 'point' }), PP(S, 'townB', [-5, 0, -5.3], { face: 2.8, pose: 'phone', prop: { name: 'phone' } })], { amb: 'street', sfx: [['birds', 0], ['murmur', 0.4]] })]);
beat(148, [INS(insPhone, { mode: 'views' }, { cam: CAMS.push(0.08), sfx: [['notify', 0.1], ['counter', 0.2, { dur: 2 }], ['notifyMany', 1.2, { n: 8 }]] })]);
beat(149, [INS((x, S) => { insPhone(x, S, { mode: 'alarm' }); }, {}, { draw: (x, S) => { plate(x, '#3a3050', '#0a0812', { seed: 49, bokeh: 8 }); S.L(1, (x) => phoneFrame(x, 960, 560, 400, (x, w, h) => {
  x.fillStyle = '#e8e4da'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8c0b0'; x.lineWidth = 18; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, i * 150 + 40); x.lineTo(w, i * 150 + 90); x.stroke(); x.beginPath(); x.moveTo(i * 90 + 20, 0); x.lineTo(i * 90 - 30, h); x.stroke(); }
  const k = E.back(clamp((S.t - 0.3) / 0.4)); x.save(); x.translate(w / 2, h * 0.45 - 30 * k); x.scale(k, k); x.beginPath(); x.arc(0, -40, 40, PI, 0); x.lineTo(0, 30); x.closePath(); x.fillStyle = '#e83a3a'; x.fill(); circle(x, 0, -40, 14); x.fillStyle = '#fff'; x.fill(); x.restore(); }, { rot: -0.04 })); }, sfx: [['pinDrop', 0.3]] })]);
beat(150, [SET('street', (S) => Object.assign({ cars: [{ col: '#c8ccd4', p: [lerp(-30, 10, S.p), 0, -1.8], yaw: PI / 2 }, { col: '#4a5a8a', p: [lerp(-60, -22, S.p), 0, -1.8], yaw: PI / 2 }] }, STD), cv([-2, 1.2, 4], { d: 10, h: 0.5, yaw: -0.4, push: 0.04 }), null, { amb: 'street', sfx: [['carSlow', 0, { dur: 2 }]] })]);
beat(151, [
  SET('street', Object.assign({ van: 1, vanPos: [-4, 0, -2.2] }, STD), cv([-3, 1.6, 2], { d: 12, h: 1.5, yaw: 0.6, push: 0.06 }), (S) => [PP(S, 'reporter', [-1.2, 0, -0.2], { face: PI - 0.2, pose: 'mic', prop: { name: 'mic' } }), PP(S, 'townC', [-2.2, 0, 0.0], { face: PI, pose: 'hold', prop: { name: 'camera' } })], { amb: 'street', sfx: [['vanDoor', 0.3]] }),
  SET('street', Object.assign({ van: 1, vanPos: [-4, 0, -2.2] }, STD), cv([0, 0.4, 13], { d: 4, h: 0.2, yaw: PI, push: 0.12, fov: 30 }), null, { at: 9, amb: 'street', over: (x, S) => { x.save(); x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 4; const c = 60; [[120, 90], [1800, 90], [120, 990], [1800, 990]].forEach(([px, py], i) => { x.beginPath(); x.moveTo(px + (i % 2 ? -c : c), py); x.lineTo(px, py); x.lineTo(px, py + (i < 2 ? c : -c)); x.stroke(); }); txt(x, '● REC', 230, 140, { size: 40, font: FONTS.mono, col: '#ff4a3a' }); x.restore(); }, sfx: [['cameraZoom', 0.2]] }),
]);
// ---------- the man in the gray suit ----------
const DOOR = [0, 0, 12.3];
beat(152, [
  SET('street', STD, cv([0, 1.5, 12.5], { d: 5, h: 0.2, yaw: 0.4, push: 0.08 }), (S) => [PP(S, 'suit', [0.2, 0, 11.6], { face: PI, view: 'back', pose: step2(S, 3) && S.t > 1 ? 'reach' : 'stand' })], { amb: 'street', over: (x, S) => bigNum(x, S, 'YEAR 2', 1500, 230, 0.2, { size: 120 }), sfx: [['knock', { w: 7 }, { n: 3 }], ['pop', 0.2]] }),
]);
beat(153, [
  SET('street', STD, cv([0.2, 1.4, 11.4], { d: 3.6, h: 0.1, yaw: PI - 0.2, push: 0.08 }), (S) => [PP(S, 'suit', [0.2, 0, 11.4], { face: 0.1, expr: 'smug', prop: { name: 'briefcase', hand: 'R' } }), PP(S, 'townA', [-0.8, 0, 10.9], { face: 0.2, expr: 'neutral', prop: { name: 'briefcase', hand: 'L' } }), PP(S, 'doctor', [1.2, 0, 10.9], { face: -0.2, expr: 'neutral', pose: 'hold', prop: { name: 'clipboard', hand: 'R' } })].map(a => { a.bias = 0; return a; }),
    { amb: 'street', sfx: [['doorOpen', 0]] }),
  INS(insContract, { money: 0 }, { at: 7, cam: CAMS.pan(-120, 1.06), sfx: [['paperThud', 0.1]] }),
]);
beat(154, [VOID((x, S) => { chalkShape(x, S, [[[600, 700], [1320, 700], [1260, 600], [1060, 600], [1020, 520], [880, 520], [840, 600], [660, 600], [600, 700]], [[1060, 560], [1460, 480]]], 0, { dur: 0.8 }); chalkShape(x, S, SHAPE.circle(700, 740, 50), 0.6, { dur: 0.2 }); chalkShape(x, S, SHAPE.circle(1220, 740, 50), 0.7, { dur: 0.2 }); chalkLabel(x, S, 'military contracts', 960, 880, 0.9, { size: 70 }); }, { sfx: [['chalk', 0]] })]);
beat(155, [INS(insXray, {}, { cam: CAMS.push(0.06), grade: { tint: '#3a5a8a', tintA: 0.2 } })]);
beat(156, [INS(insCutter, { bite: 1, chip: 1, chipAt: -5 }, { cam: CAMS.push(0.08) })]);
beat(157, [SET('basement', BROOM, cv([-0.6, PFACE(1.07), 2.0], { d: 1.4, h: -0.05, yaw: -0.3, push: 0.1 }), (S) => [PP(S, 'suit', [-0.6, 0, 2.0], { face: -0.2, expr: 'neutral', look: 0.5 })], Object.assign({ grade: GR.cold }, BSM))]);
beat(158, [INS((x, S) => { plate(x, '#2a2430', '#060408', { seed: 50 }); S.L(1, (x) => { drawIronBand(x, 960, 420, 520, 230, 0.42, { seed: 10, glow: 0.25 }); bigNum(x, S, '?', 960, 420 + 40, S.wt(4) - 0.1, { size: 220, col: '#ffd060' }); }); }, {}, Object.assign({ cam: CAMS.push(0.1), sfx: [['hum', 0, { dur: 3 }], ['impact', { w: 4 }, { v: 0.4 }]] }, BSM))]);
beat(159, [INS(insContract, {}, Object.assign({ cam: CAMS.push(0.07), sfx: [['counter', 0.2, { dur: 1.4 }], ['cashRegister', 1.4]] }, BSM))]);
beat(160, [SET('basement', BROOM, cv([-0.6, PFACE(1.07), 2.0], { d: 1.2, h: -0.05, yaw: 0.2, push: 0.08 }), (S) => [PP(S, 'suit', [-0.6, 0, 2.0], { face: 0.3, expr: 'smug', talk: 1 })], Object.assign({ grade: GR.cold }, BSM))]);
beat(161, [SET('basement', BROOM, cv([-1.6, PFACE(), 2.4], { d: 1.3, h: 0, yaw: 0.4, push: 0.1 }), (S) => [PP(S, 'mom', [-1.6, 0, 2.4], { face: 0.8, expr: 'neutral', look: 0.6, pose: 'armsX' })], BSM)]);
beat(162, [SET('basement', Object.assign({ dent: 1 }, BROOM), cv([0.9, 0.05, 3.1], { d: 1.4, h: 0.5, yaw: 0.3, push: 0.1 }), (S) => [lie(S, { p: [1.0, 0.3, 3.05], expr: 'neutral', st: Ym(0.75, 1) })], Object.assign({ sfx: [['concreteCreak', 0.3]] }, BSM))]);
beat(163, [
  SET('basement', BROOM, cv([-1.6, PFACE(), 2.4], { d: 1.2, h: 0, yaw: 0.2, push: 0.08 }), (S) => [PP(S, 'mom', [-1.6, 0, 2.4], { face: 0.5, expr: 'smug', talk: 1, pose: 'armsX' })], BSM),
  SET('basement', BROOM, cv([-0.6, PFACE(1.07), 2.0], { d: 1.15, h: 0, yaw: -0.2, push: 0.1 }), (S) => [PP(S, 'suit', [-0.6, 0, 2.0], { face: -0.4, expr: 'worried', look: -0.4 })], Object.assign({ at: 8, sfx: [['gulp', 0.3]] }, BSM)),
]);
beat(164, [SET('basement', BROOM, cv([0.2, 1.3, 2.4], { d: 3.4, h: 0.2, yaw: -0.4, push: 0.08 }), (S) => [PP(S, 'suit', [0.2, 0, 2.4], { face: 0.4, expr: 'determined', pose: 'present', prop: { name: 'saw', hand: 'R' } }), lie(S, { p: [1.0, 0.3, 3.05], expr: 'unimpressed', st: Ym(0.75, 1) })],
  Object.assign({ over: (x, S) => chalkLabel(x, S, 'next week', 1500, 200, 0.2, { size: 70 }), sfx: [['sawRev', 1.2]] }, BSM))]);
beat(165, [INS((x, S) => { insSaw(x, S, {}); ledCounter(x, 1600, 140, '', '0:' + String(Math.min(40, Math.floor(S.t / Math.max(0.1, S.d) * 40))).padStart(2, '0'), { size: 80 }); }, {}, Object.assign({ shake: [[0, 0.2, 0.5]], sfx: [['sawGrind', 0, { dur: 2.4 }]] }, BSM))]);
beat(166, [INS(insSaw, { shatter: 1, at: 0.05 }, Object.assign({ cam: CAMS.crash(1, 1.15), shake: [[0.05, 1.2, 5]], grade: (S) => ({ flash: clamp(1 - S.t / 0.2) * 0.8 }), sfx: [['glassShatter', 0.05], ['impact', 0.05, { v: 0.9 }]] }, BSM))]);
beat(167, [SET('street', STD, cv([0, 1.4, 8], { d: 9, h: 0.6, yaw: 0.3, push: 0.04 }), (S) => [PP(S, 'suit', [lerp(1, 7, S.p), 0, lerp(9, 6, S.p)], { face: 2.2, view: 'back', pose: step2(S, 3) ? 'walkA' : 'walkB', prop: { name: 'briefcase', hand: 'R' } })],
  { amb: 'street', out: 'fadeL', sfx: [['footsteps', 0, { n: 5 }], ['swell', 1.0, { v: 0.5 }]] })]);
