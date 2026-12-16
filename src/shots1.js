// shots1.js — Chapter 1 "The Bull" (script lines 0–53). Shots cut on the real VO words (at: word index).
'use strict';
// bovine standing in a 3D set
function bov(S, p, age, o = {}) { return { p, bias: o.bias || 0, draw: (x, c) => { const P = proj(c, p); if (!P) return; const s = c.f / P[2], len = s * (0.95 + age * 1.6);
  const sh = circ3([p[0], p[1] + 0.003, p[2]], len / s * 0.45, [1, 0, 0], [0, 0, 1], 16); if (polyPath(x, c, sh)) { x.fillStyle = 'rgba(12,8,20,0.3)'; x.fill(); }
  drawBovine(x, P[0], P[1] - len * BOV_FOOT(age), len, { age, t: S.T, flip: o.flip, walk: o.walk }); } }; }
const V = (o) => Object.assign({ x: 960, y: 935, s: 92 }, o); // void Owen default framing
const PAST = { amb: 'pasture', grade: GR.dawn };
const MEM = { grade: GR.memory, amb: 'memory' };

// ===================== THE BULL =====================
beat(0, [
  SET('pasture', {}, cv([0, 1.2, 0], { d: 14, h: 2.2, yaw: -0.25, push: 0.12, drift: 0.06 }), (S) => [
    PP(S, 'wrestler', [-0.4, 0, 0], { pose: 'kneel', face: 0.6, expr: 'neutral' }), bov(S, [0.9, 0, 0.3], 0, { flip: true })],
    Object.assign({ in: 'fadeL', over: (x, S) => chalkLabel(x, S, 'Greece · 6th century BC', 360, 980, 0.8, { size: 56, align: 'left' }), sfx: [['wind', 0, { v: 0.6 }], ['chalk', 0.8]] }, PAST)),
  SET('pasture', {}, cv([0, 1.5, 0], { d: 4.2, h: -0.7, yaw: 0.35, push: 0.14 }), (S) => [carrier(S, [0, 0, 0], 0, { expr: 'determined' })],
    Object.assign({ at: 8, sfx: [['whoosh', -0.1, { v: 0.5 }], ['calf', 0.3]] }, PAST)),
  SET('pasture', {}, (S) => cab([-6 + S.p * 3, 1.3, -4.5], [-3 + S.p * 3, 1.2, 0], [-5 + S.p * 3, 1.3, -4.5], [-2 + S.p * 3, 1.2, 0], 40), (S) => [carrier(S, [-3.5 + S.p * 3.6, 0, 0], 0, { walk: 1 })],
    Object.assign({ at: 14, sfx: [['footsteps', 0, { v: 0.4, n: 4 }]] }, PAST)),
]);
beat(1, [SET('pasture', { sunYaw: 0.1 }, cv([0, 1.6, 0], { d: 5.5, h: 0.4, yaw: -0.6, push: 0.1 }), (S) => [carrier(S, [0, 0, 0], 0.12, {})],
  Object.assign({ over: (x, S) => bigNum(x, S, 'DAY 2', 1500, 260, 0.3, { size: 120 }), sfx: [['pop', 0.3]] }, PAST))]);
beat(2, [SET('pasture', { sunYaw: 0.4 }, cv([0, 1.4, 0], { d: 6, h: 3.2, yaw: 0.8, push: 0.1 }), (S) => [carrier(S, [0, 0, 0], 0.2, { walk: 1 })],
  Object.assign({ over: (x, S) => bigNum(x, S, 'DAY 3', 420, 260, 0.2, { size: 120 }), sfx: [['pop', 0.2]] }, PAST))]);
beat(3, [VOID((x, S) => {
  const g = E.inOut(clamp(S.t / (S.d * 0.85)));
  spot(x, 960, 640, 700, '#b08a6a', 0.22); x.fillStyle = 'rgba(0,0,0,0.3)'; ell(x, 960, 905, lerp(220, 460, g), 30); x.fill();
  const len = lerp(420, 1000, g); drawBovine(x, 960, 900 - len * BOV_FOOT(g), len, { age: g, t: S.T });
  ledCounter(x, 960, 160, 'LB', Math.round(lerp(90, 1100, g)), { size: 80, col: '#ffb040' });
}, { sfx: [['chalk', 0], ['tick', 0.2, { n: 8, gap: 0.3 }]] })]);
beat(4, [SET('pasture', {}, cv([0, 1.75, 0], { d: 1.7, h: 0.05, yaw: 0.2, push: 0.15 }), (S) => [carrier(S, [0, 0, 0], 0.55, { expr: 'determined' })],
  Object.assign({ sfx: [['grunt', 0.3]] }, PAST))]);
beat(5, [
  SET('stadium', {}, cv([0, 1.5, 20], { d: 26, h: 7, yaw: 0, push: 0.1 }), (S) => [carrier(S, [0, 0, 26 - S.p * 2], 1, { walk: 1 })], { amb: 'stadium', grade: GR.dawn, sfx: [['crowd', 0, { v: 0.8 }]] }),
  SET('stadium', {}, cv([0, 1.9, 0], { d: 4.6, h: -1.2, yaw: -0.3, push: 0.12 }), (S) => [carrier(S, [0, 0, 0], 1, { walk: 1, expr: 'determined' })],
    { at: 11, amb: 'stadium', grade: GR.dawn, sfx: [['crowdCheer', 0.1], ['bull', 0.4]] }),
]);
beat(6, [VOID((x, S) => { spot(x, 900, 600, 800, '#b08a6a', 0.22); x.fillStyle = 'rgba(0,0,0,0.3)'; ell(x, 880, 935, 480, 34); x.fill(); drawBovine(x, 880, 935 - 1100 * BOV_FOOT(1), 1100, { age: 1, t: S.T }); bigNum(x, S, '2,000 LB', 1480, 300, S.wt(5) - 0.1, { size: 170, col: '#ffd060' }); },
  { sfx: [['chalk', 0], ['impact', { w: 5, o: -0.05 }, { v: 0.7 }]] })]);
beat(7, [VOID((x, S) => { spot(x, 960, 600, 700); owen2(x, S, V({ st: OY.pre, expr: 'neutral', x: 760 })); chalkShape(x, S, SHAPE.calf(1340, 900, 360), 0, { dur: 0.5 }); crossOut(x, S, 1340, 780, 420, 0.6); },
  { sfx: [['chalk', 0], ['scratch', 0.6]] })]);
beat(8, [
  VOID((x, S) => { spot(x, 960, 600, 700); owen2(x, S, V({ st: OY.pre, expr: 'surprised', pitch: -0.3, x: 760 })); }, { cam: CAMS.push(0.04) }),
  VOID((x, S) => { const k = E.out5(clamp(S.t / 0.18)); spot(x, 960, 600, 800, '#ff7a5a', 0.3); drawBovine(x, 960, lerp(-1400, 40, k), 1300, { age: 1, t: S.T });
    owen2(x, S, V({ st: OY.pre, expr: 'shock', pose: 'armsUp', x: 960, s: 80 })); impactFrame(x, clamp(1 - S.t / 0.25), { t: S.t }); speedLines(x, 960, 520, clamp(1 - S.t / 0.9), S.t); },
    { at: 3, shake: [[0, 1, 4]], cam: CAMS.crash(1.02, 1.12), sfx: [['impact', 0, { v: 1 }], ['bull', 0.05]] }),
]);
beat(9, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, expr: 'squeeze', pose: 'crouch', s: 120, y: 1000 })); ledCounter(x, 960, 170, 'DAY', '1', { size: 110 }); }, { cam: CAMS.push(0.08), sfx: [['led', 0.05]] })]);
beat(10, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, expr: 'grit', pose: 'strainUp', s: 105 })); const g = E.in(clamp((S.t - 0.4) / (S.d - 0.6)));
  ledCounter(x, 960, 170, 'DAY', String(Math.max(1, Math.round(3652 * g))).padStart(4, '0'), { size: 110 }); }, { cam: CAMS.pull(0.08), sfx: [['counter', 0.4, { dur: 1.6 }]] })]);
// ---------- the crate ----------
const STR_DUSK = { sky: 'dusk', truck: 1, truckPos: [3, 0, 1.5], fence: true };
beat(11, [
  SET('street', Object.assign({ crate: 1, cratePos: [3, 1.2, 1.5] }, STR_DUSK), cv([3, 1.5, 4], { d: 15, h: 3, yaw: -0.35, push: 0.1, drift: 0.05 }), (S) => [OW(S, [5.5, 0, 9], { st: OY.pre, face: PI, expr: 'neutral' }), PP(S, 'mom', [6.4, 0, 9.4], { face: PI + 0.3 })],
    { amb: 'street', sfx: [['truck', 0, { v: 0.6 }], ['brakes', 0.4]] }),
  SET('street', Object.assign({ crate: 1, cratePos: [3, 1.2, 1.5] }, STR_DUSK), cv([5.5, OWEN_FACE, 9], { d: 2.4, h: -0.2, yaw: 2.9, push: 0.12 }), (S) => [OW(S, [5.5, 0, 9], { st: OY.pre, face: PI + 0.2, expr: 'surprised' })],
    { at: 6, amb: 'street', grade: GR.warm }),
]);
beat(12, [SET('street', (S) => Object.assign({ crate: 1, cratePos: [4.6, lerp(1.2, 0.2, E.inOut(clamp(S.t / S.d))), 1.5 + S.p * 2.2] }, STR_DUSK), cv([4.4, 1.1, 1.2], { d: 9, h: 0.8, yaw: -1.35, push: 0.08 }),
  (S) => [meshItem(mesh(meshForklift(), { pos: [4.6, 0, -0.6 + S.p * 2.2], yaw: 0 }), skyLight('dusk'), { sortP: [0, 1, 0] })], { amb: 'street', sfx: [['hydraulic', 0.1], ['beepReverse', 0.2]] })]);
beat(13, [SET('street', STR_DUSK, cv([2, PFACE(1.02), 6], { d: 2.3, h: 0, yaw: 0.4, push: 0.1 }), (S) => [PP(S, 'driver', [2, 0, 6], { face: 0.6, pose: 'present', prop: { name: 'clipboard', hand: 'R' }, expr: 'neutral', look: -0.6 })], { amb: 'street' })]);
beat(14, [
  SET('street', STR_DUSK, cv([2, PFACE(1.02), 6], { d: 2.0, h: -0.1, yaw: -0.3, push: 0.08 }), (S) => [PP(S, 'driver', [2, 0, 6], { face: -0.2, expr: 'neutral', talk: S.t < S.wt(3, 1) ? 1 : 0, prop: { name: 'clipboard', hand: 'R' }, pose: 'present' })], { amb: 'street' }),
  INS((x, S) => { plate(x, '#6a5a6a', '#1a1420', { seed: 40, bokeh: 8 }); S.L(1, (x) => { x.save(); x.translate(960, 540); x.rotate(-0.05);
    x.fillStyle = '#f2ecd8'; x.fillRect(-460, -400, 920, 800); x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(-460, -400, 920, 800);
    txt(x, 'DELIVERY ORDER', 0, -320, { size: 60, font: FONTS.bold, col: '#2a2430' }); for (let i = 0; i < 5; i++) line(x, -380, -220 + i * 60, 300, -220 + i * 60, 5, 'rgba(40,36,48,0.35)');
    txt(x, 'Deliver: Oct 9, 2025', -380, -30, { size: 46, font: FONTS.script, col: '#2a2440', align: 'left' }); txt(x, 'Ordered: June 1971', -380, 40, { size: 46, font: FONTS.script, col: '#2a2440', align: 'left' });
    const k = E.back(clamp((S.t - 0.5) / 0.3)); x.save(); x.translate(160, 220); x.rotate(-0.2); x.scale(k * 1.0 + 0.0001, k + 0.0001); rrect(x, -230, -80, 460, 160, 14); x.lineWidth = 12; x.strokeStyle = 'rgba(200,40,40,0.85)'; x.stroke(); txt(x, 'PAID IN FULL', 0, 0, { size: 80, font: FONTS.bold, col: 'rgba(200,40,40,0.85)' }); x.restore();
    x.restore(); }); }, {}, { at: 4, sfx: [['stamp', 0.5]] }),
]);
beat(15, [INS(insCrate, (S) => ({ glow: 0 }), { cam: CAMS.push(0.1), sfx: [['creakLid', 0], ['swell', 0.2, { v: 0.6 }]], amb: 'street' })]);
beat(16, [
  INS((x, S) => { plate(x, '#3a3040', '#0a0810', { seed: 41 }); S.L(1, (x) => { drawIronBand(x, 960, 470, 420, 190, 0.42, { seed: 2 }); chalkShape(x, S, SHAPE.circle(600, 700, 90), 0.1, { dur: 0.3, col: '#ff8a7a' }); crossOut(x, S, 600, 700, 200, 0.4); }); }, {}, { sfx: [['chalk', 0.1], ['scratch', 0.4]] }),
  INS((x, S) => { plate(x, '#3a3040', '#0a0810', { seed: 42 }); S.L(1, (x) => { drawIronBand(x, 960, 420, 520, 220, 0.3, { seed: 3 }); chalkShape(x, S, SHAPE.circle(1350, 560, 90), 0.05, { dur: 0.3, col: '#ff8a7a' }); crossOut(x, S, 1350, 560, 200, 0.3); }); }, {}, { at: 2, sfx: [['scratch', 0.3]] }),
]);
beat(17, [
  INS(insEngrave, {}, { cam: CAMS.pan(-160, 1.06), sfx: [['engrave', 0.1], ['shimmer', 0.2]] }),
  INS((x, S) => { insEngrave(x, S, { prog: 1 }); bigNum(x, S, '+10 YEARS', 960, 860, 0.15, { size: 130, col: '#ffd060' }); }, {}, { at: 7, cam: CAMS.push(0.06), sfx: [['pop', 0.15]] }),
]);
beat(18, [
  INS(insCrate, (S) => ({ letter: E.out(clamp(S.t / 0.6)) }), { cam: CAMS.push(0.08), sfx: [['paper', 0.1]] }),
  INS((x, S) => { plate(x, '#4a3a44', '#120c10', { seed: 43, bokeh: 6 }); S.L(1, (x) => drawLetter(x, 960, 560, 620, ['Owen.', 'Put them on.'], 0.06, {})); }, {}, { at: 4, cam: CAMS.push(0.07), sfx: [['paperUnfold', 0]] }),
]);
// grandpa's photo on the wall
function grandpaPhoto(x, S) {
  plate(x, '#5a4a52', '#160e12', { seed: 44, bokeh: 5 });
  S.L(1, (x) => { x.save(); x.translate(960, 540); x.rotate(0.02);
    rrect(x, -380, -460, 760, 920, 10); x.fillStyle = '#6a4a2e'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#e4d2b0'; x.fillRect(-310, -390, 620, 780);
    x.save(); x.beginPath(); x.rect(-300, -380, 600, 760); x.clip(); x.fillStyle = vgrad(x, -380, 380, [[0, '#c8b498'], [1, '#8a7458']]); x.fillRect(-300, -380, 600, 760);
    drawPerson(x, { who: 'grandpa', x: 0, y: 820, s: 105, pose: 'stand', expr: 'smile', t: 0.5, light: -1 }); x.restore();
    x.restore(); });
}
beat(19, [INS((x, S) => { grandpaPhoto(x, S); bigNum(x, S, '6 YEARS', 1500, 860, S.wt(6) - 0.1, { size: 120 }); }, {}, Object.assign({ cam: CAMS.push(0.08), sfx: [['pop', { w: 6 }]] }, { grade: { tint: '#c8a070', tintA: 0.3, tintMode: 'color' } }))]);
const BEDEVE = { night: false };
beat(20, [SET('bedroom', BEDEVE, cv([-0.8, 0.56 + 0.9, 1.7], { d: 1.6, h: 0.05, yaw: 0.5, push: 0.12 }), (S) => [OW(S, [-0.8, 0.56, 1.7], { st: OY.pre, pose: 'sitEdge', ground: false, flip: true, expr: 'sad', yaw: 0.2 }), bandItem([-0.3, 0.57, 1.5], {})], { amb: 'bedroom' })]);
// memory: grandpa in the snow (desaturated warm, film grain)
const SNOW = { sky: 'day', grass: '#e4e8ee', road: '#9a9aa4', fence: true, lampsOn: false };
function snowfall(x, S) { const R = rng(5); x.save(); x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 140; i++) { const px = (R() * W + Math.sin(S.T * 0.7 + i) * 30) % W, py = (R() * H + S.T * (40 + R() * 60)) % H, r = 1.5 + R() * 3; circle(x, px, py, r); x.fill(); } x.restore(); }
beat(21, [SET('street', SNOW, cv([1, 1.05, 9], { d: 2.2, h: 0.1, yaw: 0.2, push: 0.12 }), (S) => [PP(S, 'grandpa', [1, 0, 9], { face: 0.1, pose: 'present', expr: 'smile' })],
  Object.assign({ over: (x, S) => { snowfall(x, S); chalkShape(x, S, SHAPE.circle(1130, 640, 160), 0.2, { dur: 0.35 }); } , sfx: [['chalk', 0.2]] }, MEM))]);
beat(22, [SET('street', SNOW, cv([1, 0.2, 9], { d: 1.6, h: 0.15, yaw: -0.4, push: 0.1, fov: 50 }), (S) => [PP(S, 'grandpa', [1, 0, 9], { face: -1.2, pose: step2(S, 1.2) ? 'walkA' : 'walkB', expr: 'neutral' })],
  Object.assign({ over: (x, S) => snowfall(x, S), sfx: [['snowStep', 0.3], ['snowStep', 1.2], ['windCold', 0, { v: 0.7 }]] }, MEM))]);
beat(23, [
  SET('street', SNOW, cv([1, 1.1, 9], { d: 9, h: 1.2, yaw: 0.1, push: 0.06 }), (S) => [PP(S, 'grandpa', [lerp(-2, 1.5, S.p), 0, 9], { face: -PI / 2, pose: Math.floor(S.T * 0.8) % 2 ? 'walkA' : 'stand', expr: 'neutral' })], Object.assign({ over: (x, S) => snowfall(x, S) }, MEM)),
  SET('street', SNOW, cv([1, 0.15, 9], { d: 1.6, h: 0.02, yaw: -1.4, push: 0.1 }), (S) => [PP(S, 'grandpa', [1, 0, 9], { face: -PI / 2, pose: Math.floor(S.T * 0.8) % 2 ? 'walkA' : 'stand' })], Object.assign({ at: 6, over: (x, S) => snowfall(x, S), sfx: [['snowStep', 0.4]] }, MEM)),
  SET('street', SNOW, cv([1, 1.55, 9], { d: 1.4, h: 0.1, yaw: 0.3, push: 0.12 }), (S) => [PP(S, 'grandpa', [1, 0, 9], { face: 0.3, pitch: 0.35, expr: 'worried', look: 0.2 })], Object.assign({ at: 11, over: (x, S) => snowfall(x, S) }, MEM)),
]);
// the letter (grandpa's voice)
const LETTER = ['Owen.', 'Put them on.', "Don't let your mother", 'talk you out of it.', 'It will hurt,', 'and it will be slow.', 'Ten years...', 'then they open.', '         — Grandpa'];
function letterShot(n0, n1, o = {}) { return INS((x, S) => { plate(x, '#4a3a44', '#120c10', { seed: 45, bokeh: 6, bokehCol: '#ffd8a0' });
  S.L(1, (x) => drawLetter(x, 960, 560, 760, LETTER, lerp(n0, n1, E.inOut(clamp(S.t / (S.d * 0.9)))) / LETTER.length, { size: 70 })); glowSpot(x, 500, 200, 800, '#ffc890', 0.14); }, {}, Object.assign({ cam: CAMS.push(0.05), amb: 'bedroom', sfx: [['pen', 0.1, { dur: 1 }]] }, o)); }
beat(24, [letterShot(0, 2)]);
beat(25, [letterShot(2, 4, { cam: CAMS.pan(80, 1.12, 500) })]);
beat(26, [SET('bedroom', BEDEVE, cv([1.6, 1.62, 0.3], { d: 1.4, h: 0.05, yaw: -0.5, push: 0.1 }), (S) => [PP(S, 'mom', [1.6, 0, 0.3], { face: -0.6, expr: 'worried', look: -0.5 })], { amb: 'bedroom' })]);
beat(27, [letterShot(6, 9, { cam: CAMS.push(0.08), sfx: [['pen', 0.1, { dur: 1 }], ['swell', 1.2, { v: 0.5 }]] })]);
// cold, light, two fingers
beat(28, [INS((x, S) => { plate(x, '#2a3a5a', '#060a14', { seed: 46 }); S.L(1, (x) => { drawIronBand(x, 960, 470, 430, 190, 0.4, { seed: 6 }); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgba(140,190,255,0.18)'; x.fillRect(0, 0, W, H); x.restore();
  const R = rng(9); for (let i = 0; i < 40; i++) { const px = 560 + R() * 800, py = 380 + R() * 300; const tw = 0.5 + 0.5 * Math.sin(S.T * 5 + i); x.fillStyle = rgba('#e8f4ff', tw * 0.8); x.beginPath(); x.arc(px, py, 2 + R() * 3, 0, TAU); x.fill(); } }); }, {}, { cam: CAMS.push(0.06), grade: GR.cold, sfx: [['frost', 0]] })]);
beat(29, [SET('bedroom', BEDEVE, cv([-0.8, 1.45, 1.7], { d: 1.6, h: 0.05, yaw: -0.3, push: 0.1 }), (S) => [OW(S, [-0.8, 0.56, 1.7], { st: OY.pre, pose: 'sitEdge', ground: false, flip: true, expr: S.t > S.wt(3) ? 'surprised' : 'neutral', yaw: -0.2 })],
  { amb: 'bedroom', over: (x, S) => bigNum(x, S, '?', 1260, 330, S.wt(3), { size: 160 }), sfx: [['pop', { w: 3 }]] })]);
// two fingers: Owen holds the band up with two fingers, surprised
function twoFingers(x, S) {
  plate(x, '#5a4a6a', '#160e1e', { seed: 47, bokeh: 8 });
  S.L(1, (x) => { const s = 150, X = 640, Y = 1330, lift = E.out(clamp(S.t / 0.7)) * 40;
    owen2(x, S, { x: X, y: Y - lift, s, st: OY.pre, pose: { armR: [1.45, -0.35], handR: 'point' }, expr: S.t > 0.5 ? 'surprised' : 'neutral', shadow: false });
    const wx = X + 2.7 * s, wy = Y - lift - 2.18 * s - 1.95 * s, sw = Math.sin(S.T * 3) * 6;
    x.save(); x.translate(wx + 0.35 * s, wy + 0.2 * s); x.rotate(sw * 0.01); drawIronBand(x, 0, 120, 150, 70, 0.5, { seed: 8 }); x.restore();
    bigNum(x, S, 'two fingers', 1460, 260, 0.6, { size: 100 }); });
}
beat(30, [INS(twoFingers, {}, { cam: CAMS.push(0.05), sfx: [['metalLight', 0.1]], amb: 'bedroom' })]);
beat(31, [
  SET('bedroom', BEDEVE, cv([-0.2, 1.1, 1.5], { d: 3.6, h: 0.3, yaw: -0.1, push: 0.08 }), (S) => [OW(S, [-0.8, 0.56, 1.7], { st: OY.pre, pose: 'sitEdge', ground: false, flip: true, expr: 'focus' }), bandItem([-0.25, 0.005, 1.4], {}), bandItem([-0.05, 0.005, 1.6], {})], { amb: 'bedroom' }),
  INS(insAnkle, (S) => ({ close: 0, bare: false, calf: 0 }), { at: 9, cam: CAMS.tilt(-80, 1.06), sfx: [['cloth', 0.1]], amb: 'bedroom' }),
  INS(insAnkle, (S) => ({ close: E.inOut(clamp(S.t / (S.d * 0.8))), hand: true }), { at: 14, cam: CAMS.push(0.06), sfx: [['metalSlide', 0.1], ['clank', { w: -1, o: 0.55 }]], amb: 'bedroom' }),
]);
beat(32, [SET('bedroom', BEDEVE, cv([-0.8, 1.42, 1.7], { d: 1.3, h: 0.15, yaw: 0.6, push: 0.08 }), (S) => [OW(S, [-0.8, 0.56, 1.7], { st: OY.y0, pose: 'sitEdge', ground: false, flip: true, expr: 'neutral', pitch: 0.35 })], { amb: 'bedroom', sfx: [['tick', 0.2, { n: 4, gap: 0.6 }]] })]);
beat(33, [
  INS(insAnkle, (S) => ({ close: 1, glow: E.in(clamp(S.t / S.d)) }), { cam: CAMS.push(0.12), sfx: [['rumbleLow', 0, { dur: 3 }], ['riser', 0, { dur: 2.6 }]], amb: 'bedroom' }),
  VOID((x, S) => { // Earth cross-section: the pull points at the core
    const R0 = 1300; chalkShape(x, S, SHAPE.circle(960, 540 + R0 + 260, R0, 120), 0, { dur: 0.5 }); chalkShape(x, S, SHAPE.circle(960, 540 + R0 + 260, R0 * 0.35, 60), 0.2, { dur: 0.4, col: '#ff9a5a' });
    owen2(x, S, { x: 960, y: 800, s: 36, st: OY.y0, pose: 'sitFloor', expr: 'scared', shadow: false });
    chalkArrow(x, S, 960, 820, 960, 1060, 0.4, { col: '#ff9a5a', lw: 8 }); chalkLabel(x, S, 'center of the Earth', 1300, 1000, 0.6, { size: 54 }); },
    { at: 8, cam: CAMS.crash(1, 1.18, 960, 760), sfx: [['chalk', 0], ['whooshDown', 0.4]] }),
]);
beat(34, [INS(insAnkle, (S) => ({ close: 1, glow: 1, drop: E.out5(clamp(S.t / 0.12)) * 60, split: clamp(S.t / 0.35) }), { shake: [[0, 1.2, 5]], cam: CAMS.crash(1.0, 1.1), over: null, sfx: [['impact', 0, { v: 1 }], ['woodCrack', 0.02]],
  grade: (S) => ({ flash: clamp(1 - S.t / 0.2) * 0.8 }) })]);
beat(35, [
  SET('bedroom', (S) => ({ crack: 0.3 }), cv([-0.6, 0.6, 1.7], { d: 2.8, h: -0.45, yaw: 0.25, push: 0.06 }), (S) => [OW(S, [-0.8, 0.56, 1.7], { st: OY.y0, pose: 'sitEdge', ground: false, flip: true, expr: 'shock' })], { amb: 'bedroom', shake: [[0, 0.4, 6]], sfx: [['woodStress', 0.2]] }),
  INS(insAnkle, (S) => ({ close: 1, glow: 0.4, drop: 60, split: 0.35 + clamp(S.t / 1.2) * 0.65 }), { at: 7, shake: [[0, 0.7, 6]], sfx: [['woodCrack', 0], ['debris', 0.1]] }),
]);
beat(36, [
  SET('bedroom', (S) => ({ crack: 0.45 }), cv([-0.8, 1.42, 1.7], { d: 1.1, h: 0.05, yaw: -0.2, push: 0.14 }), (S) => [OW(S, [-0.8, 0.56, 1.7], { st: OY.y0, pose: 'sitEdge', ground: false, flip: true, expr: 'dread' })], { amb: 'bedroom', sfx: [['heartbeat', 0.2, { n: 3 }]] }),
  INS(insAnkle, (S) => ({ x: 900, close: E.out5(clamp(S.t / 0.35)), glow: S.t > 0.35 ? 1 : 0, hand: true, drop: S.t > 0.5 ? 60 : 0, split: S.t > 0.5 ? 0.6 + clamp((S.t - 0.5) / 0.6) * 0.4 : 0.6 }), { at: 10, shake: [[0.5, 1, 5]], sfx: [['clank', 0.33], ['impact', 0.5, { v: 0.9 }], ['woodCrack', 0.52]] }),
]);
// ---------- the physics ----------
beat(37, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'sitFloor', expr: 'pain', x: 900 })); bigNum(x, S, '2,000 LB', 960, 230, 0.05, { size: 170, col: '#ffd060' }); }, { sfx: [['impact', 0.05, { v: 0.6 }]] })]);
beat(38, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'stand', expr: 'strain', s: 150, y: 1220 })); chalkArrow(x, S, 560, 600, 790, 900, 0.1); chalkArrow(x, S, 1360, 600, 1130, 900, 0.3);
  chalkLabel(x, S, '1,000 LB', 470, 540, 0.15, { size: 76 }); chalkLabel(x, S, '1,000 LB', 1450, 540, 0.35, { size: 76 }); }, { cam: CAMS.push(0.05, 960, 700), sfx: [['chalk', 0.1], ['chalk', 0.3]] })]);
beat(39, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'stand', expr: 'unimpressed', s: 70 }));
  chalkShape(x, S, SHAPE.piano(400, 930, 520), 0.1, { dur: 0.7 }); chalkShape(x, S, SHAPE.piano(1520, 930, 520), 0.5, { dur: 0.7 });
  chalkShape(x, S, SHAPE.zig(660, 900, 930, 905, 10, 8), 0.9, { dur: 0.4, col: '#c8c8d8' }); chalkShape(x, S, SHAPE.zig(990, 905, 1260, 900, 10, 8), 1.1, { dur: 0.4, col: '#c8c8d8' }); }, { sfx: [['chalk', 0.1], ['chalk', 0.5], ['chain', 0.9], ['chain', 1.1], ['pianoThud', 1.5]] })]);
beat(40, [VOID((x, S) => { // strongest squat
  const k = 0.5 + 0.5 * Math.sin(clamp(S.t / 2) * PI - PI / 2); const by = 920, sq = 80 * k;
  chalkShape(x, S, SHAPE.figure(960, by, 520 - sq, { wide: 1.2 }), 0, { dur: 0.6 });
  chalkShape(x, S, [[[560, by - 420 + sq], [1360, by - 420 + sq]]], 0.4, { dur: 0.3, lw: 9 }); for (const px of [600, 1320]) chalkShape(x, S, SHAPE.circle(px, by - 420 + sq, 110), 0.6, { dur: 0.3, lw: 7 });
  bigNum(x, S, '1,100 LB', 960, 170, S.wt(7) - 0.1, { size: 150, col: '#ffd060' }); }, { sfx: [['chalk', 0], ['plates', 0.6], ['pop', { w: 7 }]] })]);
beat(41, [
  VOID((x, S) => { chalkShape(x, S, SHAPE.figure(960, 920, 520, { wide: 1.2 }), -1); chalkShape(x, S, SHAPE.circle(900, 760, 150), 0, { dur: 0.3, col: '#ff8a7a' }); chalkShape(x, S, SHAPE.circle(1020, 760, 150), 0.15, { dur: 0.3, col: '#ff8a7a' }); bigNum(x, S, 'BOTH LEGS', 960, 200, 0.1, { size: 120 }); }, { sfx: [['chalk', 0], ['pop', 0.1]] }),
  VOID((x, S) => { chalkShape(x, S, SHAPE.figure(960, 920, 520, { wide: 1.2 }), -1); ledCounter(x, 960, 200, '', '0:0' + Math.min(3, Math.floor(S.t * 1.5)), { size: 120 }); }, { at: 3, sfx: [['tick', 0, { n: 3, gap: 0.5 }]] }),
]);
beat(42, [
  VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: S.tc % 0.5 < 0.25 ? 'strainUp' : 'stand', expr: 'strain', x: 760 })); chalkLabel(x, S, 'one normal step', 1380, 300, 0.3, { size: 70 }); }, { sfx: [['strain', 0.2]] }),
  VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'stand', expr: 'strain', s: 130, y: 1100, x: 700 })); chalkArrow(x, S, 1200, 1000, 1200, 500, 0, { col: '#ffd060' }); bigNum(x, S, '1,000 LB', 1500, 640, 0.1, { size: 130, col: '#ffd060' }); bigNum(x, S, 'ONE leg', 1480, 820, 0.5, { size: 90 }); }, { at: 8, sfx: [['pop', 0.1], ['pop', 0.5]] }),
  VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'stand', expr: 'strain', s: 112, y: 1160, x: 960 })); chalkShape(x, S, SHAPE.circle(925, 915, 90), 0, { dur: 0.4, col: '#ff8a7a' }); chalkLabel(x, S, 'hip', 700, 860, 0.3, { size: 80 }); }, { at: 15, cam: CAMS.push(0.06, 960, 640), sfx: [['chalk', 0]] }),
]);
beat(43, [VOID((x, S) => { chalkBars(x, 620, 880, [44, 1], ['1,000', '20'], clamp(S.t / 1.2), { bw: 200, gap: 260, hk: 14, size: 70 }); bigNum(x, S, 'HIP: 20 LB', 960, 150, S.wt(4) - 0.1, { size: 110 }); }, { sfx: [['chalk', 0], ['pop', { w: 4 }]] })]);
const noGo = (word, pose, expr) => VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose, expr, x: 700 })); chalkLabel(x, S, word, 1350, 520, 0.05, { size: 130 }); crossOut(x, S, 1350, 520, 420, S.wt(-1) - 0.1); }, { sfx: [['chalk', 0.05], ['scratch', { w: -1, o: -0.1 }]] });
beat(44, [noGo('WALK', 'sitFloor', 'tired')]);
beat(45, [noGo('STAND', 'sitFloor', 'sad')]);
beat(46, [VOID((x, S) => { owen2(x, S, V({ st: OY.y0, pose: 'crawl', expr: 'strain', x: 700 + Math.floor(S.t * 3) * 6 })); chalkLabel(x, S, 'crawl?', 1400, 520, S.wt(3) - 0.1, { size: 130 }); }, { sfx: [['scrape', 0.4], ['chalk', { w: 3 }]] })]);
// ---------- the floor ----------
beat(47, [SET('bedroom', { crack: 0.45 }, cab([0.6, 0.12, 0.4], [-0.6, 0.3, 1.8], [0.4, 0.12, 0.6], [-0.6, 0.3, 1.8], 50), (S) => [OW(S, [-0.75, 0, 1.75], { st: OY.y0, pose: 'sitFloor', expr: 'worried', face: 0.6 })], { amb: 'bedroom', sfx: [['creak', 0.4]] })]);
beat(48, [VOID((x, S) => { // a square foot of floor
  chalkShape(x, S, [[[620, 860], [1300, 860], [1420, 640], [740, 640], [620, 860]]], 0, { dur: 0.6 }); chalkLabel(x, S, '1 sq ft', 1020, 940, 0.4, { size: 60 });
  for (let i = 0; i < 4; i++) chalkArrow(x, S, 780 + i * 150, 380, 780 + i * 150, 620, 0.6 + i * 0.08, { hd: 22 });
  bigNum(x, S, '40 LB', 1020, 260, S.wt(5) - 0.1, { size: 140 }); }, { sfx: [['chalk', 0], ['pop', { w: 5 }]] })]);
beat(49, [VOID((x, S) => { chalkShape(x, S, [[[620, 860], [1300, 860], [1420, 640], [740, 640], [620, 860]]], -1);
  chalkShape(x, S, SHAPE.arrow(1020, 120, 1020, 640, 60), 0, { dur: 0.25, lw: 18, col: '#ff6a5a' }); bigNum(x, S, '1,000+', 1480, 360, S.wt(-1) - 0.08, { size: 170, col: '#ff6a5a' }); },
  { shake: [[0.3, 0.5, 6]], sfx: [['whooshDown', 0], ['impact', { w: -1, o: -0.05 }, { v: 0.8 }]] })]);
beat(50, [SET('bedroom', { crack: 0.5 }, cab([-0.2, 0.06, 0.6], [-0.6, 0.0, 1.6], [-0.25, 0.06, 0.75], [-0.6, 0.0, 1.6], 55), null, { amb: 'bedroom', sfx: [['creak', 0.3]] })]);
beat(51, [SET('bedroom', (S) => ({ crack: 0.5 + S.p * 0.2 }), cv([-0.75, 0.9, 1.75], { d: 2.2, h: 0.4, yaw: 0.4, push: 0.1 }), (S) => [OW(S, [-0.75, 0, 1.75], { st: OY.y0, pose: 'sitFloor', expr: 'scared', face: 0.4 })], { amb: 'bedroom', shake: [[0.2, 0.25, 2]], sfx: [['woodGroan', 0]] })]);
beat(52, [SET('bedroom', (S) => ({ crack: 0.75 + E.out(clamp(S.t / 0.2)) * 0.25 }), cv([-0.75, 0.9, 1.75], { d: 2.0, h: 1.2, yaw: -0.3, push: 0.05 }), (S) => [OW(S, [-0.75, 0, 1.75], { st: OY.y0, pose: 'sitFloor', expr: 'shock', face: 0.3 })],
  { amb: 'bedroom', shake: [[0, 0.8, 5]], over: (x, S) => impactFrame(x, clamp(1 - S.t / 0.15), { t: S.t, lines: false }), sfx: [['woodCrack', 0, { v: 1 }]] })]);
beat(53, [
  INS(insClock, { time: '7:14', pm: false }, { cam: CAMS.push(0.08), sfx: [['clockFlip', 0.1], ['woodGroan', 1.2]], amb: 'bedroom' }),
  SET('bedroom', (S) => ({ crack: 1, hole: E.in(clamp(S.t / (S.d * 0.6))) }), cv([-0.6, 0.6, 1.6], { d: 3.2, h: 1.9, yaw: -0.2, push: 0.04 }), (S) => [OW(S, [-0.75, -E.in(clamp((S.t - S.d * 0.5) / (S.d * 0.5))) * 2.5, 1.75], { st: OY.y0, pose: 'sitFloor', expr: 'shock', face: 0.3 })],
    { at: 6, shake: [[0, 0.5, 1.5]], amb: 'bedroom', sfx: [['woodCrack', 0.2], ['rumble', 0, { dur: 3 }]] }),
  VOID((x, S) => { // the fall: debris, speed lines, darkness
    x.fillStyle = '#0a0608'; x.fillRect(-200, -200, W + 400, H + 400);
    const R = rng(77); for (let i = 0; i < 26; i++) { const px = R() * W, py = ((R() * H * 2 - S.t * (900 + R() * 700)) % (H + 300) + H + 300) % (H + 300) - 150; x.save(); x.translate(px, py); x.rotate(R() * 6 + S.t * (R() - 0.5) * 6); x.fillStyle = '#8a6440'; x.fillRect(-60, -12, 120, 24); x.lineWidth = 4; x.strokeStyle = INK; x.strokeRect(-60, -12, 120, 24); x.restore(); }
    owen2(x, S, { x: 960, y: 760, s: 110, st: OY.y0, pose: 'flail', expr: 'shock', rot: Math.sin(S.t * 3) * 0.3, shadow: false });
    motionLines(x, 1, S.t, { col: 'rgba(255,255,255,0.4)' });
  }, { at: 16, out: 'fade', cam: CAMS.crash(1, 1.25), sfx: [['fallWhoosh', 0], ['crashBig', { w: -1, o: 0.5 }]] }),
]);
