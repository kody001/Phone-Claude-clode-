// Part 2 — script lines 20-46 (the double life → Google finally connects the dots).
'use strict';
(() => {
const { shot, M, C, PR, TX, FN, ARW, LOOP, COUNT, DOC, IMGE } = Scene;
const { MS, MP, DOCM, CAL, STRING } = TLH;
const RED = '#d62828', GREEN = '#2e7d32', BLUE = '#1565c0';
const T = (p) => Scene.WORDS[Scene.find(p)].start;

// ---- L20
shot('And while all of this', [
  C('ding', { x: 640, y: 1040, s: 1.25, pose: 'holdUp', face: 'sneaky' }),
  PR('building', { x: 1250, y: 560, s: 1.2, at: 'building', growTo: 1.5, growAt: 0.1, opts: { label: 'PLAN B' } }),
  TX('a whole other career', { x: 1100, y: 160, size: 84, col: RED, at: 'career' }),
]);

// ---- L21
shot('In June 2022', [
  CAL('JUN', '2022', '', { x: 520, y: 380, s: 1.4, opts: { month: 'JUN', day: '2022', dsize: 62 } }),
  C('ceo', { x: 1050, y: 1040, s: 1.1, pose: 'phone', held: 'phone', heldOpts: { mail: true }, face: 'happy', at: 'Ding got' }),
  ...Array.from({ length: 4 }, (_, i) => PR('envelope', { x: 1280 + i * 120, y: 380 - i * 50, s: 0.55, at: 'emails+' + (i * 0.15).toFixed(2), enter: 'left', dist: 300 })),
  C('ding', { x: 1720, y: 1040, s: 1.05, pose: 'phone', held: 'phone', heldOpts: { mail: true }, face: 'surprise', flip: true, at: 'emails' }),
]);
shot('Chinese tech startup', [
  PR('building', { x: 760, y: 560, s: 1.9, opts: { label: 'STARTUP' } }),
  TX('Beijing Rongshu Lianzhi\nTechnology', { x: 760, y: 150, size: 76, col: RED, at: 'Beijing' }),
  C('ceo', { x: 1450, y: 1040, s: 1.15, pose: 'present', face: 'happy', flip: true }),
]);
shot('offering him the job', [
  PR('page', { x: 700, y: 480, s: 2.2, opts: { title: 'JOB OFFER:\nCTO', tcol: GREEN, sign: true } }),
  C('ding', { x: 1400, y: 1040, s: 1.25, pose: 'armsUp', face: 'happy' }),
]);
shot('According to the Justice Department, he later', DOCM('doj_ndca_2024__cto_trip', [{ i: 0, at: 'According', to: 'Department' }, { i: 2, at: 'told investors', to: 'CTO', col: 'pink' }], { cam: { z0: 1.0, z1: 1.55 }, tgt: [1150, 460] }));
shot('and that he owned', [
  PR('pie', { x: 720, y: 470, s: 2.0, opts: t => ({ pct: 20, p: ease.out(prog(t, T('and that he owned') + 0.4, 0.8)) }) }),
  TX('20%', { x: 1180, y: 420, size: 170, col: '#e67e22', at: '20' }),
  TX("of the company's stock", { x: 1180, y: 590, size: 64, at: 'stock' }),
  C('ding', { x: 1650, y: 1040, s: 1.0, pose: 'hips', face: 'smug' }),
]);

// ---- L22
shot('Then, on October 29th', [
  CAL('OCT', '29', '2022', { x: 340, y: 300, s: 1.1 }),
  PR('mapArc', { x: 1100, y: 560, s: 1.9, opts: t => ({ p: ease.inOut(prog(t, T('he flew to China'), 1.6)), labels: ['California', 'China'] }) }),
]);
shot('And he stayed there until', [
  ...DOCM('doj_ndca_2024__cto_trip', [{ i: 1, at: 'stayed', to: '2023' }], { cam: { z0: 1.15, z1: 1.75 }, tgt: [1150, 470] }),
]);

// ---- L23 [surprise]
shot("That's almost FIVE months", [
  ...['NOV', 'DEC', 'JAN', 'FEB', 'MAR'].map((m, i) => CAL(m, '', '', { x: 330 + i * 300, y: 330, s: 0.95, at: 'FIVE+' + (i * 0.14).toFixed(2), enter: 'drop', opts: { month: m, day: '✓', dsize: 70 } })),
  M({ x: 960, y: H + 160, s: 1.15, expr: 'shock', pose: 'headGrab', enter: 'bottom' }),
], { shake: 4 });
shot('while he was still a full-time', [
  PR('building', { x: 560, y: 520, s: 1.7, opts: { google: true } }),
  TX('FULL-TIME\nGoogle engineer', { x: 1180, y: 330, size: 84, col: BLUE }),
  TX('"working" in California', { x: 1180, y: 640, size: 74, col: RED, at: 'supposedly' }),
  C('ding', { x: 1680, y: 1040, s: 0.95, face: 'sneaky', pose: 'wave' }),
]);

// ---- L24
shot('And I know what some', [
  ...['juror1', 'student', 'juror5'].map((w, i) => C(w, { x: 460 + i * 330, y: 1040, s: 1.0, face: 'think', pose: 'think', at: 0.15 * i })),
  PR('thought', { x: 800, y: 240, s: 1.2, at: 'thinking', opts: { text: 'How did nobody notice?!', size: 46, w: 560 } }),
  M({ x: 1650, s: 0.95, expr: 'smirk', pose: 'explainL', enter: 'right' }),
]);
shot('How does Google not notice', [
  PR('globe', { x: 760, y: 500, s: 1.9, spin: 0.15 }),
  PR('qmark', { x: 1250, y: 380, s: 1.6, wiggle: 0.1 }),
  C('ding', { x: 1540, y: 1040, s: 0.95, face: 'sneaky', pose: 'hips' }),
  TX('5 months on another continent', { x: 960, y: 930, size: 72, col: RED, at: 'continent' }),
]);
shot('Well', DOCM('nbc_double_life__travel', [{ i: 0, at: 'Google had no', to: 'technology' }], { cam: { z0: 1.0, z1: 1.7 }, box: [1300, 880], dx: 760, tgt: [1100, 520] }));

// ---- L25 [confusion]
shot('None', [
  M({ x: 960, y: H + 180, s: 1.3, expr: 'confused', pose: 'shrug', enter: 'none' }),
  TX('NONE.', { x: 960, y: 200, size: 170, col: RED }),
], { zoom: [1.0, 1.08] });

// ---- L26
shot('Imagine that for a second', [M({ x: 960, s: 1.15, expr: 'skeptic', pose: 'think', enter: 'none' }), PR('thought', { x: 1420, y: 250, s: 1.0, at: 0.3, opts: { text: '...', size: 80, w: 300 } })]);
shot('Most of us', [
  C('student', { x: 600, y: 1040, s: 1.2, pose: 'hold', face: 'happy', held: 'coins', heldOpts: { n: 1 } }),
  PR('clock', { x: 960, y: 300, s: 1.0, opts: { speed: 10 } }),
  C('manager', { x: 1350, y: 1040, s: 1.25, pose: 'hips', face: 'angry', at: 'manager' }),
  TX('LONG LUNCH?', { x: 600, y: 220, size: 80, col: RED, at: 'lunch' }),
]);
shot('This guy disappeared', [
  PR('mapArc', { x: 960, y: 450, s: 2.0, opts: t => ({ p: ease.inOut(prog(t, T('This guy disappeared'), 1.6)) }) }),
  TX('~half a year', { x: 960, y: 900, size: 100, col: RED, at: 'half' }),
]);
shot('and the badge system', [
  PR('badge', { x: 380, y: 480, s: 1.3 }),
  PR('scanner', { x: 620, y: 560, s: 1.0, opts: { beep: true } }),
  TX('✓', { x: 520, y: 220, size: 120, col: GREEN }),
  PR('cash', { x: 1000, y: 500, s: 1.2, at: 'payroll' }), TX('PAYROLL ✓', { x: 1000, y: 260, size: 70, col: GREEN, at: 'payroll' }),
  PR('gear', { x: 1480, y: 470, s: 1.3, at: 'machine', opts: { speed: 2 } }), PR('gear', { x: 1640, y: 610, s: 0.8, at: 'machine', opts: { speed: -3, col: '#ffcc80' } }),
  TX('just kept going', { x: 960, y: 880, size: 90, col: BLUE, at: 'kept' }),
]);

// ---- L27
shot('While he was over there', [
  PR('easel', { x: 560, y: 520, s: 1.6, opts: { text: 'NEW STARTUP', chart: true } }),
  C('ding', { x: 930, y: 1040, s: 1.1, pose: 'present', face: 'happy', flip: true }),
  C('investor', { x: 1350, y: 1040, s: 1.05, pose: 'cross', face: 'flat' }),
  C('investor2', { x: 1650, y: 1040, s: 1.0, pose: 'hold', held: 'moneyBag', heldScale: 0.45, face: 'happy', at: 'money' }),
]);
shot('And by early 2023', [
  CAL('EARLY', '2023', '', { x: 420, y: 330, s: 1.1, opts: { month: 'EARLY', day: '2023', dsize: 60 } }),
  C('ceo', { x: 840, y: 1040, s: 0.9, face: 'happy' }), TX('working FOR them', { x: 840, y: 520, size: 60, at: 'FOR' }),
  PR('building', { x: 1380, y: 560, s: 1.5, at: 'starting', opts: { label: 'HIS OWN' } }),
]);
shot('It was called Shanghai', [
  PR('building', { x: 720, y: 560, s: 2.0, opts: { label: 'ZHISUAN' } }),
  TX('Shanghai Zhisuan Technology', { x: 720, y: 160, size: 80, col: RED, write: true }),
  C('ding', { x: 1350, y: 1040, s: 1.25, pose: 'hips', face: 'smug', at: 'CEO' }),
  TX('CEO', { x: 1350, y: 380, size: 120, col: '#e0a000', at: 'CEO', rot: -0.1, outline: 10, ocol: INK }),
]);

// ---- L28
shot('Now this is where', [
  TX('BAD', { x: 480, y: 420, size: 140, col: '#555' }),
  ARW([640, 420], [880, 420], { at: 'unbelievable', col: INK }),
  TX('UNBELIEVABLE', { x: 1250, y: 420, size: 120, col: RED, at: 'unbelievable', rot: -0.05 }),
  M({ x: 960, y: H + 300, s: 1.1, expr: 'surprise', enter: 'bottom', at: 'unbelievable' }),
]);
shot('In November 2023', [
  PR('easel', { x: 1250, y: 470, s: 1.5, opts: { text: 'ZHISUAN', size: 56, chart: true } }),
  C('ding', { x: 1630, y: 1040, s: 1.05, pose: 'pointL', face: 'happy' }),
  ...['investor', 'investor2', 'juror4', 'juror6'].map((w, i) => C(w, { x: 200 + i * 220, y: 1100, s: 0.85, face: 'think', pose: 'cross', at: 0.12 * i })),
  TX('Investor conference — Beijing', { x: 760, y: 170, size: 70, col: BLUE, at: 'Beijing' }),
]);
shot('And a document about', DOCM('doj_ndca_2024__tenk', [{ i: 0, at: 'we have', to: 'platform' }], { cam: { z0: 1.0, z1: 1.7 }, tgt: [1150, 470], seq: [['ten-thousand-card', { expr: 'shock' }]] }));

// ---- L29
shot('And the plan, basically', [
  PR('easel', { x: 720, y: 500, s: 1.8, opts: {} }),
  TX('PLAN:', { x: 720, y: 330, size: 64 }),
  TX('1. COPY IT', { x: 720, y: 420, size: 64, col: RED, at: 'copy' }),
  TX('2. MAKE IT BETTER', { x: 720, y: 510, size: 58, col: GREEN, at: 'better' }),
  C('ding', { x: 1400, y: 1040, s: 1.2, pose: 'pointL', face: 'smug' }),
]);

// ---- L30 [amusement]
shot('In my opinion', [
  PR('easel', { x: 620, y: 470, s: 1.5, opts: { text: 'PITCH DECK', size: 50 } }),
  PR('cross', { x: 620, y: 420, s: 1.6, at: 'pitch+0.3' }),
  PR('page', { x: 1120, y: 470, s: 1.7, at: 'confession', opts: { title: 'CONFESSION', tcol: RED, stamp: 'ZHISUAN' } }),
  M({ x: 1650, s: 0.95, expr: 'amused', pose: 'explainL', enter: 'right', seq: [['logo', { expr: 'laugh' }]] }),
]);

// ---- L31
shot("And it didn't stop", [
  C('investor', { x: 440, y: 1040, s: 0.95, face: 'happy' }), C('investor2', { x: 690, y: 1040, s: 0.9, face: 'happy' }),
  ARW([860, 600], [1080, 600], { at: 'stop', col: INK }),
  PR('page', { x: 1350, y: 470, s: 1.8, at: 'stop+0.2', opts: { title: 'TALENT\nPROGRAM', tcol: RED, sign: true } }),
]);
shot('In late 2023', DOCM('doj_verdict_2026__talent', [{ i: 0, at: 'applied', to: 'Shanghai' }], { cam: { z0: 1.0, z1: 1.55 }, tgt: [1150, 470] }));
shot('In his application', [
  DOC('doj_verdict_2026__talent', { x: 760, y: 470, box: [1300, 880], hl: [{ i: 1, at: 'have computing', to: 'level', col: 'green' }], cam: { z0: 1.25, z1: 1.8 } }),
  C('ding', { x: 1650, y: 1040, s: 1.0, pose: 'holdOut', held: 'page', heldOpts: { title: 'APPLY' }, face: 'happy', flip: true }),
]);

// ---- L32 [less expressive]
shot('The translation', [
  PR('datacenter', { x: 470, y: 520, s: 1.05 }), PR('googleLogo', { x: 470, y: 230, opts: { w: 300 } }),
  ARW([800, 520], [1080, 520], { at: 'build', col: RED, line: 9 }),
  PR('datacenter', { x: 1420, y: 520, s: 1.05, at: 'build' }), TX('COPY', { x: 1420, y: 230, size: 80, col: RED, at: 'build' }),
  TX('what Google had ALREADY built', { x: 960, y: 880, size: 76, at: 'ALREADY' }),
]);

// ---- L33
shot('Which brings us to the badge', [
  PR('badge', { x: 760, y: 560, s: 2.8, opts: { name: 'L. DING' }, wiggle: 0.04 }),
  M({ x: 1550, s: 1.0, expr: 'serious', pose: { pointAt: [900, 560], side: 'L' }, enter: 'right' }),
]);

// ---- L34
shot('In December 2023, Ding was back', [
  PR('mapArc', { x: 960, y: 450, s: 2.0, opts: { p: 0 } }),
  C('ding', { x: 1360, y: 560, s: 0.7, face: 'smug', pose: 'wave' }),
  CAL('DEC', '2023', '', { x: 300, y: 820, s: 0.9, opts: { month: 'DEC', day: '2023', dsize: 58 } }),
]);
shot('But in California', [
  PR('scanner', { x: 820, y: 700, s: 1.8, opts: { beep: true } }),
  FN((c, t, p, e) => { const q = Math.sin((t - e.t0) * 3); c.save(); c.translate(1100 - Math.max(0, q) * 80, 470); c.scale(1.1, 1.1); Props.draw(c, 'badge', t, {}); c.restore(); }),
  TX('*BEEP*', { x: 1350, y: 250, size: 96, col: GREEN, at: 'scanned' }),
]);
shot('On December 4th', [
  DOC('law360__badge', { x: 760, y: 470, box: [1300, 880], hl: [{ i: 0, at: 'December 4th', to: '8th' }], cam: { z0: 1.05, z1: 1.7 } }),
  ...[['4', 'December 4th'], ['6', '6th'], ['8', '8th']].map(([d, at], i) => CAL('DEC', d, '', { x: 1640, y: 230 + i * 270, s: 0.8, at, enter: 'right', opts: { month: 'DEC', day: d } })),
]);

// ---- L35
shot("It wasn't him", [
  PR('monitor', { x: 760, y: 470, s: 2.4, opts: { rec: true, stamp: 'CAM 03', draw: (c, t) => { c.save(); c.translate(-10, 74); c.scale(0.34, 0.34); Stick.draw(c, t, { who: 'coworker', x: 0, y: 0, s: 1, pose: 'holdOut', face: 'nervous' }); c.restore(); c.save(); c.translate(70, 40); c.scale(0.3, 0.3); Props.draw(c, 'scanner', t, {}); c.restore(); } } }),
  TX('NOT DING', { x: 1450, y: 320, size: 110, col: RED, at: 'another', rot: 0.08 }),
  C('guard3', { x: 1500, y: 1040, s: 1.0, face: 'surprise', pose: 'point', flip: true, at: 'another' }),
]);
shot('who later told the company', [
  C('coworker', { x: 620, y: 1040, s: 1.25, pose: 'shrug', face: 'nervous' }),
  PR('speech', { x: 760, y: 260, s: 1.0, at: 'asked', opts: { text: 'He asked me to scan it!', size: 44, w: 520, tail: -1 } }),
  C('guard3', { x: 1350, y: 1040, s: 1.2, pose: 'cross', face: 'angry', flip: true }),
]);
shot('so it would look like', [
  C('ding', { x: 640, y: 1040, s: 1.2, pose: 'wave', face: 'smug' }),
  PR('speech', { x: 900, y: 300, s: 1.0, opts: { text: '"Working from the US office!"', size: 40, w: 600, tail: -1 } }),
  PR('mapArc', { x: 1430, y: 760, s: 0.8, enter: 'pop', opts: { p: 0 } }),
]);

// ---- L36 [amusement]
shot("It's the grown-up version", [
  C('teacher', { x: 420, y: 1040, s: 1.2, pose: 'holdOut', held: 'page', heldOpts: { title: 'ROLL CALL', tsize: 24 }, face: 'neutral' }),
  PR('desk', { x: 1000, y: 850, s: 0.7 }), TX('(empty)', { x: 1000, y: 700, size: 54, col: '#888' }),
  C('student', { x: 1450, y: 1040, s: 1.1, pose: 'pointUp', face: 'happy' }),
  PR('speech', { x: 1500, y: 300, s: 1.0, at: 'present', opts: { text: 'PRESENT!', size: 64, w: 360, tail: -1 } }),
]);
shot("Except your friend isn't covering", [
  C('teacher', { x: 380, y: 1040, s: 0.9, face: 'neutral' }),
  PR('cross', { x: 380, y: 600, s: 1.2, at: 'powerful' }),
  PR('googleLogo', { x: 1050, y: 300, at: 'powerful', opts: { w: 640 } }),
  PR('building', { x: 1050, y: 640, s: 1.3, at: 'powerful', opts: { google: true } }),
  M({ x: 1700, s: 0.9, expr: 'laugh', pose: 'explainL', enter: 'right', at: 'powerful' }),
]);

// ---- L37
shot('So how did Google FINALLY', [
  M({ x: 760, s: 1.15, expr: 'skeptic', pose: 'think', enter: 'none' }),
  PR('qmark', { x: 1300, y: 420, s: 2.0, wiggle: 0.08 }),
]);

// ---- L38
shot('It started that same month', [
  CAL('DEC', '2023', '', { x: 760, y: 480, s: 1.6, opts: { month: 'DEC', day: '2023', dsize: 72 } }),
  M({ x: 1500, s: 1.0, expr: 'serious', pose: 'explainL', enter: 'right' }),
]);
shot('Google spotted Ding', [
  PR('laptop', { x: 560, y: 560, s: 1.7, opts: { screen: 'code' } }),
  ...Array.from({ length: 4 }, (_, i) => FN((c, t, p, e) => { const q = ((t - e.t0) * 0.7 + i * 0.25) % 1; c.save(); c.translate(lerp(640, 1100, q), lerp(440, 300, q)); c.scale(0.35, 0.35); Props.draw(c, 'pdf', t, {}); c.restore(); })),
  PR('cloud', { x: 1250, y: 300, s: 1.1, opts: { label: 'PERSONAL' } }),
  PR('shield', { x: 1500, y: 650, s: 1.3, at: 'spotted' }), PR('siren', { x: 1700, y: 400, s: 1.0, at: 'spotted+0.3' }),
]);
shot('So they asked him', [
  PR('table', { x: 960, y: 830, s: 1.4, enter: 'none' }),
  C('guard3', { x: 640, y: 960, s: 1.1, pose: 'point', face: 'angry' }),
  C('ding', { x: 1300, y: 960, s: 1.1, pose: 'hold', face: 'nervous', flip: true }),
  PR('speech', { x: 640, y: 260, s: 1.0, opts: { text: "What's this upload?", size: 46, w: 460, tail: -1 } }),
]);

// ---- L39
shot('And he had an answer ready', [
  C('ding', { x: 760, y: 1040, s: 1.35, pose: 'shrug', face: 'smug' }),
  PR('speech', { x: 1250, y: 300, s: 1.0, at: 'records', opts: { text: 'Just records of my own work!', size: 42, w: 560, tail: -1 } }),
  PR('speech', { x: 1250, y: 620, s: 0.9, at: 'no plans', opts: { text: 'Not leaving Google!', size: 46, w: 480, tail: -1 } }),
]);
shot('He agreed to delete', [
  ...DOCM('register_2026__timeline', [{ i: 0, at: 'signed', to: 'had' }], { cam: { z0: 1.0, z1: 1.6 }, box: [1400, 880], tgt: [1150, 470], seq: [['signed', { expr: 'skeptic' }]] }),
  PR('trash', { x: 250, y: 780, s: 0.9, at: 'delete' }),
]);

// ---- L40 [disgust]
shot("What he didn't mention", [
  M({ x: 960, y: H + 120, s: 1.2, expr: 'disgust', pose: 'cross', enter: 'none' }),
  PR('building', { x: 360, y: 420, s: 1.0, at: 'startup', opts: { label: 'ZHISUAN' } }),
  TX('CEO', { x: 1550, y: 300, size: 120, col: '#e0a000', at: 'CEO', outline: 10, ocol: INK }),
  TX('ANY OF IT', { x: 1520, y: 640, size: 100, col: RED, at: 'ANY', rot: -0.07 }),
]);

// ---- L41
shot('Then', [
  PR('laptop', { x: 700, y: 560, s: 1.6, opts: { screen: 'code' } }),
  PR('progress', { x: 700, y: 870, s: 1.2, opts: t => ({ p: clamp((t - T('less than two weeks')) / 2.5), label: 'downloading to personal PC' }) }),
  TX('< 2 weeks later', { x: 1450, y: 330, size: 90, col: RED, at: 'two weeks' }),
  C('ding', { x: 1500, y: 1040, s: 1.0, pose: 'type', face: 'sneaky' }),
]);
shot('on December 26th', DOCM('register_2026__timeline', [{ i: 1, at: 'December 26th', to: 'quit' }], { cam: { z0: 1.2, z1: 1.75 }, box: [1400, 880], tgt: [1150, 470] }));

// ---- L42
shot('And he had a one-way ticket', [
  PR('ticket', { x: 760, y: 470, s: 2.2, wiggle: 0.04 }),
  C('ding', { x: 1500, y: 1040, s: 1.2, pose: 'wave', face: 'happy' }),
]);

// ---- L43
shot("Now here's the part that gets me", [M({ x: 960, s: 1.2, expr: 'mad', pose: 'facepalm', enter: 'none' })]);
shot('Google had already questioned', [
  C('guard3', { x: 620, y: 1040, s: 1.2, pose: 'wave', face: 'happy' }),
  PR('speech', { x: 700, y: 270, s: 1.0, at: 'let it go', opts: { text: 'OK, all good!', size: 54, w: 420, tail: -1 } }),
  C('ding', { x: 1350, y: 1040, s: 1.15, pose: 'hold', face: 'smug', flip: true }),
]);
shot('The full picture', [
  PR('door', { x: 1450, y: 640, s: 1.6, opts: { exit: true } }),
  C('ding', { x: 1250, y: 1040, s: 1.0, legs: 'walk', walk: 90, pose: 'hold', held: 'briefcase', heldScale: 0.4, face: 'smug' }),
  PR('puzzle', { x: 560, y: 450, s: 1.5, opts: t => ({ p: ease.out(prog(t, T('only came together'), 1.2)) }) }),
  TX('AFTER', { x: 560, y: 850, size: 140, col: RED, at: 'AFTER', rot: -0.06 }),
]);

// ---- L44
shot('Three days after he resigned', [
  CAL('DEC', '29', '2023', { x: 760, y: 470, s: 1.6 }),
  TX('3 days later', { x: 1350, y: 470, size: 100, col: RED }),
]);
shot("Google's security team went back", [
  PR('monitor', { x: 760, y: 450, s: 2.3, opts: { rec: true, stamp: 'DEC 2023', bg: '#3d4a3d' } }),
  C('guard3', { x: 1350, y: 1040, s: 1.1, pose: 'think', face: 'think' }), C('security', { x: 1650, y: 1040, s: 1.05, pose: 'cross', face: 'flat' }),
]);
shot('and there it was', [
  PR('monitor', { x: 760, y: 450, s: 2.3, opts: { rec: true, stamp: 'CAM 03', draw: (c, t) => { c.save(); c.translate(-10, 74); c.scale(0.34, 0.34); Stick.draw(c, t, { who: 'coworker', x: 0, y: 0, s: 1, pose: 'holdOut', face: 'nervous' }); c.restore(); c.save(); c.translate(70, 40); c.scale(0.3, 0.3); Props.draw(c, 'scanner', t, { beep: true }); c.restore(); } } }),
  LOOP(740, 520, 170, 210, { at: 'Another' }),
  C('guard3', { x: 1350, y: 1040, s: 1.1, pose: 'point', face: 'surprise', flip: true }),
  TX("using Ding's badge", { x: 1450, y: 260, size: 76, col: RED, at: 'using' }),
]);
shot('And around the same time', [
  PR('easel', { x: 640, y: 470, s: 1.6, opts: { text: 'ZHISUAN\nCEO: L. DING', size: 46 } }),
  C('guard3', { x: 1280, y: 1040, s: 1.15, face: 'surprise', pose: 'armsUp' }),
  PR('exclam', { x: 1500, y: 300, s: 1.2, at: 'pitches' }),
]);

// ---- L45 [determination]
shot('And suddenly', [
  FN((c, t) => { hRect(c, 230, 130, 1460, 780, { fillc: '#d7b98e', line: 8, seed: 5 }); }),
  PR('cloud', { x: 520, y: 320, s: 0.9, at: 'uploads', opts: { label: 'UPLOADS' } }),
  PR('plane', { x: 1380, y: 320, s: 0.9, at: 'trips' }),
  PR('badge', { x: 520, y: 700, s: 0.85, at: 'badge' }),
  PR('building', { x: 1380, y: 700, s: 0.7, at: 'startup', opts: { label: 'ZHISUAN', lsize: 30 } }),
  STRING([520, 320], [1380, 320], { at: 'trips' }), STRING([520, 320], [520, 700], { at: 'badge' }), STRING([1380, 320], [1380, 700], { at: 'startup' }), STRING([520, 700], [1380, 700], { at: 'startup+0.2' }),
  STRING([520, 320], [1380, 700], { at: 'startup+0.4' }),
  M({ x: 960, y: H + 300, s: 1.05, expr: 'determined', enter: 'bottom', pose: 'fistUp' }),
]);

// ---- L46
shot('On January 4th, 2024', [
  CAL('JAN', '4', '2024', { x: 360, y: 330, s: 1.1 }),
  PR('laptop', { x: 960, y: 560, s: 2.0, opts: { screen: 'lockScreen' } }),
  PR('ice', { x: 960, y: 520, s: 1.6, at: 'froze', enter: 'grow' }),
  TX('FROZEN', { x: 960, y: 900, size: 100, col: '#0277bd', at: 'froze' }),
]);
shot('and cut off his network', DOCM('register_2026__timeline', [{ i: 2, at: 'cut off', to: 'access' }], { cam: { z0: 1.2, z1: 1.75 }, box: [1400, 880], tgt: [1150, 470] }));
shot('Then it handed everything', [
  C('security', { x: 560, y: 1040, s: 1.2, pose: 'holdOut', held: 'stack', heldScale: 0.45, heldOpts: { n: 4, title: 'DING' }, face: 'flat' }),
  C('fbi', { x: 1350, y: 1040, s: 1.2, pose: 'shake', face: 'flat', flip: true }),
  PR('seal', { x: 960, y: 260, s: 1.0, at: 'law', opts: { key: 'fbiSeal', w: 240 } }),
]);
shot('Google later said', [
  PR('googleLogo', { x: 600, y: 330, opts: { w: 540 } }),
  PR('speech', { x: 1250, y: 330, s: 1.0, at: 'found', opts: { text: 'stole numerous documents', size: 44, w: 560, tail: -1 } }),
  PR('stack', { x: 600, y: 700, s: 1.2, at: 'numerous', opts: { n: 7 } }),
  ARW([800, 700], [1220, 700], { at: 'referred', col: INK }),
  PR('seal', { x: 1400, y: 700, s: 1.0, at: 'referred', opts: { key: 'dojSeal', w: 260 } }),
]);
})();
