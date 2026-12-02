// Part 1 — script lines 0-19 (cold open → the Apple Notes trick). Shots run until the next shot's anchor word.
'use strict';
(() => {
const { shot, M, C, PR, TX, FN, ARW, LOOP, COUNT, DOC, IMGE } = Scene;
const { MS, MP, DOCM, CAL, STRING } = TLH;
const RED = '#d62828', GREEN = '#2e7d32', BLUE = '#1565c0';

// ---- L0: cold open
shot(0, [
  CAL('JAN', '29', '2026', { x: 620, y: 450, s: 2.1 }),
  M({ x: 1450, s: 1.0, expr: 'serious', enter: 'right', seq: [['January', { pose: 'explainL' }]] }),
]);
shot('a jury', [
  ...['juror1', 'juror2', 'juror3', 'juror4', 'juror5', 'juror6'].map((j, i) => C(j, { x: 360 + i * 240, y: 860, s: 0.78, at: 0.07 * i, face: 'flat' })),
  PR('table', { x: 960, y: 900, s: 2.6, enter: 'none' }),
  TX('San Francisco', { x: 960, y: 140, size: 96, col: BLUE, at: 'San' }),
]);
shot('took about', [
  PR('clock', { x: 680, y: 480, s: 2.4, opts: { speed: 16 } }),
  TX('3 HOURS', { x: 1250, y: 470, size: 150, col: RED, at: 'THREE', rot: -0.06 }),
  M({ x: 1720, s: 0.9, expr: 'surprise', enter: 'right', at: 'THREE', pose: 'armsUp' }),
]);
shot('to decide', DOCM('doj_verdict_2026__head', [{ i: 0, at: 'a former', to: 'had stolen' }], { cam: { z0: 1.0, z1: 1.45, f1: [0.58, 0.53] }, tgt: [1180, 540], expr: 'serious' }));
shot('some of the most', [
  PR('vault', { x: 720, y: 500, s: 1.9 }),
  TX('AI', { x: 720, y: 500, size: 140, col: BLUE, at: 'AI', outline: 10, ocol: '#fff' }),
  PR('moneyBag', { x: 1140, y: 680, s: 1.1, at: 'valuable', bob: 6 }),
  PR('moneyBag', { x: 1330, y: 720, s: 0.85, at: 'valuable+0.15', bob: 5 }),
  M({ x: 1690, s: 0.95, expr: 'awe', enter: 'right', pose: 'explainL' }),
]);

// ---- L1
shot('Fourteen counts', [
  TX('14 COUNTS', { x: 560, y: 170, size: 130 }),
  ...Array.from({ length: 14 }, (_, i) => PR('stamp', { x: 220 + (i % 7) * 230, y: 450 + Math.floor(i / 7) * 220, s: 0.68, at: 'Guilty+' + (i * 0.07).toFixed(2), enter: 'drop', opts: { text: 'GUILTY', size: 50, rot: (rnd(i) - 0.5) * 0.4 } })),
  C('judge', { x: 1720, y: 1060, s: 1.0, pose: 'gavel', held: 'gavel', heldScale: 0.95, heldOpts: { rot: -1.2 }, enter: 'right', face: 'flat', seq: [['Guilty', { pose: 'gavelDown' }]] }),
]);

// ---- L2
shot('The FBI called', [
  PR('seal', { x: 600, y: 460, s: 1.0, opts: { key: 'fbiSeal', w: 520 } }),
  C('fbi', { x: 1200, y: 1040, s: 1.2, pose: 'hips', face: 'flat', enter: 'right' }),
  C('fbi2', { x: 1520, y: 1040, s: 1.15, pose: 'cross', face: 'flat', enter: 'right', at: 0.15 }),
]);
shot('the first conviction', DOCM('doj_verdict_2026__firstever', [{ i: 0, at: 'first conviction', to: 'charges' }], { cam: { z0: 1.1, z1: 1.7 }, tgt: [1150, 430], expr: 'serious' }));
shot('On paper', [
  PR('bars', { x: 600, y: 520, s: 1.9 }),
  C('ding', { x: 600, y: 860, s: 0.95, face: 'scared', pose: 'hold', enter: 'none' }),
  FN((c, t) => { c.save(); c.translate(600, 520); c.scale(1.9, 1.9); for (let i = 0; i < 6; i++) hLine(c, [[-125 + i * 50, -170], [-125 + i * 50, 170]], { line: 11, col: '#455a64', seed: 322 + i }); c.restore(); }),
  COUNT(0, 175, v => Math.round(v) + ' YEARS', { x: 1360, y: 450, size: 170, col: RED, at: '175', dur: 1.3 }),
  TX('(on paper)', { x: 1360, y: 610, size: 64, col: '#555', at: 'paper' }),
]);

// ---- L3 [surprise]
shot('He got twelve months', [
  M({ x: 640, y: H + 230, s: 1.5, expr: 'shock', enter: 'none', pose: 'headGrab' }),
  TX('12 MONTHS', { x: 1360, y: 360, size: 160, col: INK, at: 'twelve' }),
  TX('- 1 DAY', { x: 1360, y: 570, size: 150, col: RED, at: 'ONE', rot: -0.05 }),
], { shake: 7 });

// ---- L4
shot('And somewhere between', [
  C('judge', { x: 960, y: 760, s: 1.0, face: 'think', pose: 'think', enter: 'none' }),
  PR('bench', { x: 960, y: 820, s: 1.25, enter: 'none' }),
  PR('page', { x: 360, y: 400, s: 1.4, at: 'verdict', opts: { title: 'VERDICT', stamp: 'GUILTY' } }),
  PR('page', { x: 1560, y: 400, s: 1.4, at: 'sentence', opts: { title: 'SENTENCE' } }),
  ARW([520, 300], [1400, 300], { at: 'sentence', col: INK, line: 7, bend: -0.12 }),
]);
shot('the judge looked', [
  C('judge', { x: 1260, y: 1040, s: 1.3, face: 'think', pose: 'holdOut', held: 'magnifier', heldScale: 0.9, enter: 'none' }),
  PR('stack', { x: 600, y: 560, s: 1.6, opts: { n: 5, title: 'CASE' } }),
]);
shot('and threw out', [
  PR('page', { x: 700, y: 480, s: 2.0, opts: { title: 'ESPIONAGE\nx7', tcol: RED }, wiggle: 0.05 }),
  PR('cross', { x: 700, y: 480, s: 2.6, at: 'threw+0.2' }),
  M({ x: 1520, s: 1.0, expr: 'surprise', enter: 'right', pose: 'shrug' }),
  TX('ALL OF IT', { x: 700, y: 900, size: 110, col: RED, at: 'All of' }),
]);

// ---- L5
shot("So you'd think", [
  C('judge', { x: 760, y: 700, s: 0.85, face: 'flat', pose: 'gavel', held: 'gavel', heldScale: 0.95, heldOpts: { rot: -1.2 }, enter: 'none' }),
  PR('bench', { x: 760, y: 760, s: 1.05, enter: 'none' }),
  TX('the craziest part?', { x: 760, y: 190, size: 96, col: RED, at: 'craziest' }),
  M({ x: 1600, s: 1.0, expr: 'skeptic', pose: 'think', enter: 'right' }),
]);
shot("It wasn't", [
  M({ x: 960, s: 1.15, expr: 'serious', pose: 'stop', enter: 'none' }),
  PR('cross', { x: 420, y: 420, s: 1.6 }),
]);
shot('While I was making', [
  M({ x: 1250, s: 1.05, pose: 'hold', expr: 'neutral', enter: 'right', seq: [['shocked', { expr: 'shock', pose: 'headGrab' }]] }),
  PR('laptop', { x: 1250, y: 760, s: 1.15, enter: 'none', opts: { screen: 'code' }, until: 'shocked' }),
  PR('stack', { x: 520, y: 520, s: 1.4, opts: { n: 6, title: 'RESEARCH', tcol: BLUE } }),
  PR('exclam', { x: 1560, y: 300, s: 1.2, at: 'shocked' }),
]);
shot('is how this man', [
  PR('building', { x: 620, y: 520, s: 2.1, opts: { google: true } }),
  C('ding', { x: 1250, y: 1040, s: 1.25, pose: 'wave', face: 'happy', enter: 'right' }),
  TX('almost 2 years', { x: 1500, y: 200, size: 90, col: BLUE, at: 'almost two' }),
]);
shot('while living a secret', [
  FN((c, t) => { hLine(c, [[960, 120], [960, 960]], { line: 6, seed: 4 }); }),
  TX('CALIFORNIA', { x: 480, y: 150, size: 80, col: BLUE }),
  TX('CHINA', { x: 1440, y: 150, size: 80, col: RED, at: 'China' }),
  PR('building', { x: 330, y: 560, s: 1.4, opts: { google: true } }),
  C('ding', { x: 640, y: 960, s: 0.95, pose: 'type', face: 'flat' }),
  PR('building', { x: 1290, y: 560, s: 1.4, at: 'China', opts: { label: 'STARTUP' } }),
  C('ding', { x: 1620, y: 960, s: 0.95, pose: 'present', face: 'sneaky', at: 'China' }),
  TX('DOUBLE LIFE', { x: 960, y: 520, size: 100, col: RED, at: 'double', rot: -0.08, outline: 12, ocol: '#fff' }),
]);
shot('and for most of that time', [
  PR('building', { x: 760, y: 520, s: 2.0, opts: { google: true } }),
  TX('Z z z', { x: 1060, y: 220, size: 110, col: BLUE, float: 8, at: 'notice' }),
  M({ x: 1600, s: 1.0, pose: 'facepalm', expr: 'neutral', enter: 'right', at: 'notice' }),
]);

// ---- L6
shot('He took thousands', [
  PR('googleLogo', { x: 520, y: 330, opts: { w: 560 } }),
  ...Array.from({ length: 7 }, (_, i) => PR('page', { x: 560 + i * 160, y: 620 + Math.sin(i) * 40, s: 0.85, at: 'pages+' + (i * 0.12).toFixed(2), enter: 'left', dist: 500, rot: (rnd(i) - 0.5) * 0.5 })),
  C('ding', { x: 1680, y: 1040, s: 1.15, pose: 'hold', face: 'sneaky' }),
  TX('1000s of pages', { x: 1120, y: 900, size: 84, col: RED, at: 'secrets' }),
]);
shot('using an app', [
  PR('laptop', { x: 760, y: 560, s: 2.6, opts: { screen: 'notes' } }),
  TX('FREE', { x: 1320, y: 300, size: 150, col: GREEN, at: 'FREE', rot: 0.12 }),
  M({ x: 1650, s: 0.95, expr: 'amused', pose: 'explainL', enter: 'right' }),
]);
shot('He spent almost FIVE', [
  PR('mapArc', { x: 960, y: 500, s: 2.2, opts: t => ({ p: ease.inOut(prog(t, Scene.WORDS[Scene.find('He spent almost')].start, 2.2)), labels: ['California', 'China'] }) }),
  TX('~5 MONTHS', { x: 960, y: 920, size: 110, col: RED, at: 'FIVE' }),
]);
shot('while he was supposed', [
  PR('desk', { x: 760, y: 720, s: 1.5 }),
  PR('laptop', { x: 700, y: 630, s: 0.8, enter: 'none', opts: { screen: 'notes' } }),
  TX('EMPTY DESK', { x: 760, y: 280, size: 90, col: '#777' }),
  PR('clock', { x: 1230, y: 330, s: 1.1, opts: { speed: 3 } }),
  TX('California', { x: 760, y: 990, size: 70, col: BLUE, at: 'California' }),
  M({ x: 1650, s: 0.95, expr: 'skeptic', pose: 'hips', enter: 'right' }),
]);
shot('He even had a coworker', [
  PR('scanner', { x: 900, y: 760, s: 1.6, opts: { beep: true } }),
  C('coworker', { x: 560, y: 1040, s: 1.2, pose: 'holdOut', held: 'badge', heldOpts: {}, face: 'nervous' }),
  TX('BEEP!', { x: 1150, y: 380, size: 100, col: GREEN, at: 'badge', rot: 0.1 }),
  M({ x: 1650, s: 0.95, expr: 'surprise', pose: 'explainL', enter: 'right' }),
]);
shot('so it looked like', [
  PR('monitor', { x: 840, y: 500, s: 2.4, opts: { bg: '#123', draw: (c, t) => { hText(c, 'DING: IN OFFICE ✓', 0, -10, { size: 21, col: '#4cff7a', font: 'monospace' }); } } }),
  C('guard3', { x: 1480, y: 1040, s: 1.1, pose: 'think', face: 'neutral' }),
]);

// ---- L7
shot('And when Google finally', [
  PR('gLogo', { x: 600, y: 450, opts: { w: 380 } }),
  PR('magnifier', { x: 860, y: 520, s: 1.4, at: 'caught', bob: 10 }),
  C('ding', { x: 1300, y: 1040, s: 1.2, face: 'scared', pose: 'cover' }),
]);
shot("it wasn't because", [
  PR('robot', { x: 700, y: 560, s: 1.8, opts: { text: 'GENIUS AI' } }),
  PR('cross', { x: 700, y: 520, s: 2.4, at: 'genius+0.3' }),
  M({ x: 1550, s: 1.0, pose: 'stop', expr: 'serious', enter: 'right' }),
]);
shot('It came together', [
  PR('puzzle', { x: 640, y: 500, s: 1.9, opts: t => ({ p: ease.out(prog(t, Scene.WORDS[Scene.find('It came together')].start, 1.5)) }) }),
  TX('...almost by ACCIDENT', { x: 760, y: 900, size: 96, col: RED, at: 'accident' }),
  M({ x: 1560, s: 1.0, pose: 'shrug', expr: 'smirk', enter: 'right' }),
]);

// ---- L8
shot('But to understand', [
  PR('chalkboard', { x: 740, y: 460, s: 1.5, opts: { text: 'What did he take?', size: 76 } }),
  MS(1650, 1.0, [1150, 470], { expr: 'neutral' }),
]);

// ---- L9
shot('His name is Linwei', [
  C('ding', { x: 760, y: 1000, s: 1.6, pose: 'wave', face: 'happy', enter: 'pop' }),
  TX('LINWEI DING', { x: 1380, y: 380, size: 120, col: RED, at: 'Linwei', write: true }),
  TX('a.k.a. "Leon"', { x: 1380, y: 560, size: 90, col: BLUE, at: 'Leon' }),
]);
shot('Google hired him', [
  PR('building', { x: 560, y: 520, s: 1.9, opts: { google: true } }),
  CAL('HIRED', '2019', '', { x: 1080, y: 360, s: 1.2, at: '2019', opts: { month: 'HIRED', day: '2019', dsize: 64 } }),
  C('ding', { x: 1520, y: 1040, s: 1.2, pose: 'type', face: 'happy', held: null }),
  PR('laptop', { x: 1630, y: 830, s: 0.7, enter: 'none', opts: { screen: 'code' } }),
  TX('software engineer', { x: 1100, y: 640, size: 70, col: BLUE, at: 'software' }),
]);
shot("and he wasn't working on", [
  PR('envelope', { x: 640, y: 450, s: 1.5, opts: {} }),
  TX('Gmail', { x: 640, y: 640, size: 70 }),
  PR('play', { x: 1220, y: 450, s: 1.5, at: 'YouTube' }),
  TX('YouTube', { x: 1220, y: 640, size: 70, at: 'YouTube' }),
  PR('cross', { x: 640, y: 450, s: 1.5, at: 'YouTube+0.3' }), PR('cross', { x: 1220, y: 450, s: 1.5, at: 'YouTube+0.45' }),
]);
shot('He was working on the software behind', [
  PR('datacenter', { x: 820, y: 560, s: 1.7 }),
  PR('googleLogo', { x: 820, y: 220, opts: { w: 380 } }),
  TX('AI supercomputing\ndata centers', { x: 820, y: 900, size: 70, col: BLUE, at: 'supercomputing' }),
  C('ding', { x: 1640, y: 1040, s: 1.1, pose: 'point', face: 'happy', flip: true }),
]);

// ---- L10 [more expressive]
shot('Basically', [
  PR('datacenter', { x: 700, y: 560, s: 1.4 }),
  PR('robot', { x: 1150, y: 640, s: 1.2, at: 'TRAIN', opts: { text: 'AI' } }),
  TX('TRAIN', { x: 1150, y: 230, size: 130, col: GREEN, at: 'TRAIN', rot: -0.08 }),
  M({ x: 1650, s: 1.0, expr: 'happy', pose: 'armsUp', enter: 'right' }),
]);

// ---- L11
shot("Here's what the jury", [
  PR('chalkboard', { x: 800, y: 460, s: 1.55, opts: { text: 'WHAT HE TOOK:', size: 80 } }),
  MS(1680, 1.0, [1200, 450], { expr: 'serious' }),
]);
shot('Details of', [
  PR('chip', { x: 760, y: 500, s: 2.4, opts: { label: 'TPU' } }),
  TX('custom TPU chips', { x: 1400, y: 500, size: 90, col: GREEN, at: 'TPU' }),
]);
shot('its GPU systems', [
  PR('gpu', { x: 820, y: 520, s: 2.4, opts: {} }),
  TX('GPU systems', { x: 820, y: 870, size: 90, col: '#37474f' }),
]);
shot('the software that lets', [
  FN((c, t, p, e) => {
    const n = 5, k = 6; const t0 = e.t0;
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
      const x = 560 + j * 160, y = 260 + i * 130; const a = prog(t, t0 + (i * k + j) * 0.03, 0.3);
      if (a <= 0) continue;
      if (j < k - 1) hLine(c, [[x + 40, y], [x + 120, y]], { line: 4, col: Math.sin(t * 6 + i + j) > 0 ? '#43a047' : '#90a4ae', seed: i * 9 + j });
      if (i < n - 1) hLine(c, [[x, y + 40], [x, y + 90]], { line: 4, col: Math.cos(t * 5 + i * j) > 0 ? '#43a047' : '#90a4ae', seed: i * 7 + j + 50 });
      c.save(); c.translate(x, y); c.scale(0.26 * ease.back(a), 0.26 * ease.back(a)); Props.draw(c, 'chip', t, { label: '' }); c.restore();
    }
  }),
  FN((c, t, p, e) => { const q = prog(t, e.t0, 0.4); if (q <= 0) return; c.globalAlpha = q; hRound(c, 470, 180, 980, 680, 30, { fillc: null, line: 10, col: RED, seed: 3 }); }, { at: 'ONE' }),
  TX('ONE giant supercomputer', { x: 960, y: 960, size: 90, col: RED, at: 'ONE' }),
]);
shot("and Google's custom SmartNIC", [
  PR('rack', { x: 360, y: 560, s: 1.6 }), PR('rack', { x: 1560, y: 560, s: 1.6 }),
  PR('nic', { x: 960, y: 420, s: 1.8, at: 'SmartNIC' }),
  FN((c, t, p, e) => { for (let i = 0; i < 6; i++) { const q = ((t - e.t0) * 0.6 + i / 6) % 1; c.fillStyle = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'][i % 4]; c.beginPath(); c.roundRect(470 + q * 950, 700, 34, 26, 5); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } hLine(c, [[460, 713], [1460, 713]], { line: 3, col: '#999', seed: 2 }); }, { at: 'moves' }),
  TX('moves data between machines', { x: 960, y: 900, size: 72, col: BLUE, at: 'moves' }),
]);

// ---- L12
shot('If that sounds like', [
  M({ x: 960, s: 1.1, expr: 'confused', pose: 'shrug', enter: 'bottom' }),
  TX('TPU?', { x: 420, y: 260, size: 90, col: GREEN, float: 6 }), TX('GPU??', { x: 1480, y: 300, size: 90, col: '#37474f', float: 6, at: 0.3 }),
  TX('SmartNIC???', { x: 430, y: 640, size: 80, col: BLUE, float: 6, at: 0.6 }),
]);
shot("here's the simple version", [
  PR('chalkboard', { x: 760, y: 460, s: 1.5, opts: { text: 'The simple version', size: 80 } }),
  MS(1650, 1.0, [1150, 470], { expr: 'happy' }),
]);
shot('Everybody in AI', [
  PR('chip', { x: 960, y: 470, s: 1.5, opts: { label: 'AI' }, wiggle: 0.08 }),
  C('engineer', { x: 520, y: 1000, s: 1.05, pose: 'point', face: 'angry' }),
  C('engineer2', { x: 780, y: 1040, s: 0.95, pose: 'armsUp', face: 'shout', at: 0.2 }),
  C('engineer3', { x: 1180, y: 1040, s: 1.0, pose: 'pointL', face: 'angry', at: 0.35 }),
  C('investor', { x: 1440, y: 1000, s: 1.05, pose: 'pointL', face: 'shout', held: null, at: 0.5 }),
  TX('COMPUTING POWER', { x: 960, y: 160, size: 110, col: RED, at: 'computing' }),
]);
shot('Most companies buy', [
  PR('nvidia', { x: 600, y: 330, opts: { w: 520 } }),
  PR('chip', { x: 600, y: 650, s: 1.2, opts: { label: 'GPU', col: '#558b2f' } }),
  ...['investor', 'engineer', 'investor2', 'engineer3'].map((w, i) => C(w, { x: 1050 + i * 210, y: 1040, s: 0.85, pose: 'hold', held: 'moneyBag', heldOpts: {}, face: 'happy', at: 0.12 * i, flip: true })),
]);
shot('But Google is one', [
  PR('googleLogo', { x: 560, y: 260, opts: { w: 480 } }),
  PR('page', { x: 560, y: 650, s: 1.5, col: '#bbdefb', opts: { title: 'OWN CHIP', col: '#e3f2fd', tcol: BLUE } }),
  PR('chip', { x: 1180, y: 560, s: 1.8, at: 'OWN', opts: { label: 'TPU' } }),
  M({ x: 1700, s: 0.95, expr: 'happy', pose: 'explainL', enter: 'right' }),
]);
shot('and builds its own', [
  PR('datacenter', { x: 900, y: 560, s: 1.6 }),
  ...Array.from({ length: 5 }, (_, i) => PR('chip', { x: 650 + i * 125, y: 220, s: 0.42, at: 'supercomputers+' + (i * 0.1).toFixed(1), opts: { label: 'TPU', lsize: 40 } })),
]);
shot("That's the TPU", [
  PR('chip', { x: 760, y: 520, s: 2.6, opts: { label: 'TPU' }, pulse: 0.03 }),
  LOOP(760, 520, 300, 300, { at: 0.2 }),
  M({ x: 1550, s: 1.0, expr: 'happy', pose: { pointAt: [900, 500], side: 'L' }, enter: 'right' }),
]);
shot("And that's the world", [
  PR('datacenter', { x: 960, y: 520, s: 1.9 }),
  C('ding', { x: 960, y: 1040, s: 1.15, pose: 'type', face: 'happy' }),
  PR('laptop', { x: 1080, y: 830, s: 0.75, enter: 'none', opts: { screen: 'code' } }),
]);

// ---- L13
shot('When NBC News', [DOC('nbc_double_life__head', { x: 960, y: 470, box: [1700, 880], cam: { z0: 1.12, z1: 1.3, f0: [0.5, 0.72], f1: [0.55, 0.76] } })]);
shot('Cornell professor', [
  PR('chalkboard', { x: 720, y: 440, s: 1.4, opts: { text: 'AI', size: 120 } }),
  C('selman', { x: 1350, y: 1040, s: 1.3, pose: 'present', face: 'neutral', flip: true }),
  TX('Prof. Bart Selman, Cornell', { x: 720, y: 870, size: 70, col: BLUE, at: 'Bart' }),
]);
shot('this technology represented', DOCM('nbc_double_life__selman', [{ i: 0, at: 'represented', to: 'work' }], { cam: { z0: 1.5, z1: 2.1 }, box: [1300, 880], dx: 760, tgt: [1100, 500] }));

// ---- L14 [awe]
shot(Scene.find('ten to fifteen years', Scene.find('ten to fifteen years', Scene.find('this technology represented')) + 1), [
  PR('hourglass', { x: 600, y: 500, s: 2.2, opts: { speed: 0.25 } }),
  TX('10-15 YEARS', { x: 1150, y: 300, size: 130, col: BLUE }),
  TX('of Google\'s work', { x: 1150, y: 450, size: 80, col: '#555' }),
  M({ x: 1650, s: 0.95, expr: 'awe', pose: 'holdUp', enter: 'right' }),
]);

// ---- L15 [amusement]
shot('And according to prosecutors', [
  C('prosecutor', { x: 700, y: 1040, s: 1.3, pose: 'holdOut', held: 'page', heldOpts: { title: 'CASE' }, face: 'flat' }),
  M({ x: 1550, s: 1.0, expr: 'amused', pose: 'think', enter: 'right' }),
]);
shot('it walked out the door', [
  PR('door', { x: 1400, y: 640, s: 1.5, opts: { exit: true } }),
  FN((c, t, p, e) => { const q = (t - e.t0) * 260; c.save(); c.translate(380 + q, 610 + Math.abs(Math.sin((t - e.t0) * 9)) * -16); c.scale(1.2, 1.2); Props.draw(c, 'notes', t, {}); hLine(c, [[-30, 95], [-40, 150]], { line: 7, seed: 1 }); hLine(c, [[30, 95], [40 + Math.sin(t * 9) * 10, 150]], { line: 7, seed: 2 }); c.restore(); }),
  TX('via APPLE NOTES', { x: 600, y: 200, size: 96, col: '#c49000', at: 'Apple' }),
]);
shot('And no', [
  M({ x: 960, s: 1.15, expr: 'laugh', pose: 'stop', enter: 'none' }),
  TX("I'm not making this up!", { x: 960, y: 150, size: 90, col: RED, at: 'making' }),
]);

// ---- L16
shot("Here's how it worked", [
  PR('chalkboard', { x: 760, y: 460, s: 1.5, opts: { text: 'How it worked', size: 84 } }),
  MS(1660, 1.0, [1150, 480], { expr: 'determined' }),
]);
shot('According to the indictment', [
  ...DOCM('doj_opa_2024__applenotes', [{ i: 0, at: 'Ding copied', to: 'laptop' }], { cam: { z0: 1.0, z1: 1.65 }, tgt: [1150, 470] }),
  CAL('MAY', '2022', '', { x: 330, y: 230, s: 0.9, at: 'May', opts: { month: 'MAY', day: '2022', dsize: 60 } }),
]);
shot('Then he turned those', [
  PR('notes', { x: 360, y: 500, s: 1.3 }),
  ARW([520, 500], [700, 500], { at: 'PDF', col: INK }),
  PR('pdf', { x: 860, y: 500, s: 1.5, at: 'PDF' }),
  ARW([1010, 500], [1190, 500], { at: 'uploaded', col: INK }),
  PR('cloud', { x: 1440, y: 500, s: 1.6, at: 'uploaded', opts: { google: true } }),
  TX('his PERSONAL Google Cloud', { x: 1400, y: 760, size: 64, col: RED, at: 'personal' }),
]);

// ---- L17
shot('Why all the extra steps', [
  M({ x: 960, s: 1.15, expr: 'confused', pose: 'shrug', enter: 'none' }),
  PR('qmark', { x: 500, y: 330, s: 1.3, wiggle: 0.1 }), PR('qmark', { x: 1420, y: 300, s: 1.0, at: 0.25, wiggle: 0.1 }),
]);
shot('Because Google watches', [
  PR('building', { x: 620, y: 560, s: 1.8, opts: { google: true } }),
  PR('secCam', { x: 1060, y: 300, s: 1.4 }),
  PR('shield', { x: 1380, y: 600, s: 1.4, at: 'data loss', opts: { text: 'DLP', size: 60 } }),
  TX('data loss prevention', { x: 1380, y: 860, size: 64, col: BLUE, at: 'data loss' }),
  PR('siren', { x: 1700, y: 360, s: 1.2, at: 'EXACTLY' }),
]);
shot('But copying text', DOCM('doj_opa_2024__applenotes', [{ i: 1, at: 'But copying', to: 'past them' }], { cam: { z0: 1.2, z1: 1.7 }, tgt: [1150, 520], expr: 'amused' }));

// ---- L18 [amusement]
shot("It's like copying your friend's", [
  PR('desk', { x: 560, y: 820, s: 1.0 }), PR('desk', { x: 1240, y: 820, s: 1.0 }),
  C('student', { x: 560, y: 980, s: 0.95, pose: 'type', face: 'sneaky' }),
  C('kid', { x: 1240, y: 980, s: 1.2, pose: 'type', face: 'neutral' }),
  PR('homework', { x: 640, y: 740, s: 0.6, enter: 'none', opts: {} }), PR('homework', { x: 1320, y: 740, s: 0.6, enter: 'none', opts: { grade: 'A+' } }),
  TX('in your own handwriting', { x: 900, y: 220, size: 84, col: BLUE, at: 'handwriting' }),
]);
shot('so the plagiarism checker', [
  PR('robot', { x: 760, y: 600, s: 2.0, opts: { text: 'CHECKER' } }),
  PR('check', { x: 1300, y: 480, s: 1.8, at: 'never' }),
  TX('"Looks original!"', { x: 1300, y: 760, size: 80, col: GREEN, at: 'flags' }),
]);
shot('Except the homework', [
  PR('page', { x: 700, y: 480, s: 2.2, opts: { title: 'HOMEWORK', tcol: BLUE } }),
  PR('datacenter', { x: 700, y: 560, s: 0.55, at: 'supercomputer', enter: 'pop' }),
  M({ x: 1550, s: 1.0, expr: 'laugh', pose: { pointAt: [800, 520], side: 'L' }, enter: 'right', at: 'supercomputer' }),
]);

// ---- L19
shot('He kept this up', [
  FN((c, t, p, e) => {
    hLine(c, [[300, 520], [1620, 520]], { line: 8, seed: 3 });
    const q = ease.inOut(prog(t, e.t0 + 0.6, 2.5));
    c.fillStyle = '#43a047'; c.fillRect(300, 508, 1320 * q, 24);
    hText(c, 'MAY 2022', 300, 440, { size: 64, col: BLUE }); if (q > 0.98) hText(c, 'APR 2023', 1620, 440, { size: 64, col: BLUE });
    for (let i = 0; i < 12; i++) if (q * 12 > i) { c.save(); c.translate(360 + i * 108, 640); c.scale(0.4, 0.4); Props.draw(c, 'pdf', t, {}); c.restore(); }
  }),
]);
shot('By the end', [
  PR('cloud', { x: 600, y: 300, s: 1.6, opts: { google: true } }),
  PR('stack', { x: 600, y: 680, s: 1.6, opts: { n: 9 } }),
  COUNT(0, 2000, v => Math.round(v).toLocaleString() + '+', { x: 1250, y: 420, size: 170, col: RED, at: 'THOUSAND-0.4', dur: 1.0 }),
  TX('pages of confidential files', { x: 1250, y: 590, size: 70, at: 'confidential' }),
  C('ding', { x: 1650, y: 1040, s: 0.95, face: 'sneaky', pose: 'hips' }),
]);
})();
