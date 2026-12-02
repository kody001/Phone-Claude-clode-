// Part 3 — script lines 47-66 (FBI search → trial → the espionage acquittal).
'use strict';
(() => {
const { shot, M, C, PR, TX, FN, ARW, LOOP, COUNT, DOC, IMGE } = Scene;
const { MS, MP, DOCM, CAL, STRING } = TLH;
const RED = '#d62828', GREEN = '#2e7d32', BLUE = '#1565c0';
const T = (p) => Scene.WORDS[Scene.find(p)].start;

// ---- L47
shot('The FBI got a warrant', [
  PR('warrant', { x: 700, y: 480, s: 2.2 }),
  C('fbi', { x: 1350, y: 1040, s: 1.2, pose: 'holdUp', face: 'flat' }),
]);
shot('and found the 500 files', [
  PR('cloud', { x: 620, y: 360, s: 1.8, opts: { google: true } }),
  PR('stack', { x: 620, y: 720, s: 1.3, opts: { n: 8 } }),
  COUNT(0, 500, v => Math.round(v) + ' FILES', { x: 1280, y: 430, size: 150, col: RED, at: '500', dur: 1.0 }),
  C('fbi2', { x: 1650, y: 1040, s: 1.0, held: 'magnifier', heldScale: 0.8, pose: 'holdOut', face: 'flat', flip: true }),
]);
shot('And just days before', [
  PR('ticket', { x: 600, y: 330, s: 1.4 }),
  CAL('JAN', '7', '2024', { x: 600, y: 760, s: 1.0, at: 'days' }),
  PR('house', { x: 1300, y: 600, s: 1.7, at: 'searched' }),
  C('fbi', { x: 1050, y: 1040, s: 0.95, held: 'magnifier', heldScale: 0.8, pose: 'holdOut', face: 'flat', at: 'agents' }),
  C('fbi2', { x: 1620, y: 1040, s: 0.95, pose: 'point', face: 'flat', flip: true, at: 'agents' }),
]);

// ---- L48 [low pitch]
shot('He never made it to Beijing', [
  PR('plane', { x: 760, y: 470, s: 2.2 }),
  PR('cross', { x: 760, y: 470, s: 2.4, at: 'never+0.2' }),
  C('ding', { x: 1450, y: 1040, s: 1.2, face: 'sad', pose: 'idle' }),
], { zoom: [1.0, 1.06] });

// ---- L49
shot('And think about how close', [
  M({ x: 960, s: 1.15, expr: 'serious', pose: 'think', enter: 'none' }),
  PR('clock', { x: 450, y: 380, s: 1.2, opts: { speed: 5 } }),
]);
shot('If that flight had left', [
  PR('mapArc', { x: 960, y: 450, s: 2.0, opts: t => ({ p: ease.inOut(prog(t, T('If that flight') + 0.3, 3)), labels: ['California', 'Beijing'] }) }),
  PR('stack', { x: 560, y: 860, s: 0.6, at: 'files', opts: { n: 4 } }),
  PR('building', { x: 900, y: 860, s: 0.45, at: 'startup', opts: { label: 'ZHISUAN', lsize: 34 } }),
  C('ding', { x: 1250, y: 1040, s: 0.55, at: 'himself', face: 'smug', pose: 'wave' }),
  TX('the other side of the world', { x: 1450, y: 960, size: 60, col: RED, at: 'other side' }),
]);
shot('And honestly', [
  PR('bench', { x: 760, y: 640, s: 1.3 }),
  TX('NO TRIAL?', { x: 760, y: 300, size: 120, col: RED, at: 'trial' }),
  M({ x: 1600, s: 1.0, expr: 'skeptic', pose: 'shrug', enter: 'right' }),
]);

// ---- L50
shot('On March 6th, 2024', DOCM('doj_opa_2024__head', [{ i: 0, at: 'March', to: 'arrested' }], { cam: { z0: 1.0, z1: 1.22, f1: [0.42, 0.6] }, tgt: [1100, 560] }));
shot('the FBI arrested Linwei Ding', [
  PR('house', { x: 420, y: 600, s: 1.5 }), TX('Newark, California', { x: 420, y: 850, size: 64, col: BLUE, at: 'Newark' }),
  C('fbi', { x: 880, y: 1040, s: 1.1, pose: 'point', face: 'angry' }),
  C('ding', { x: 1200, y: 1040, s: 1.1, pose: 'hold', face: 'scared', flip: true }),
  PR('handcuffs', { x: 1200, y: 720, s: 0.8, at: 'arrested+0.3' }),
  C('fbi2', { x: 1520, y: 1040, s: 1.05, pose: 'cross', face: 'flat', flip: true }),
]);
shot('And the Attorney General', [
  C('garland', { x: 760, y: 820, s: 1.1, pose: 'present', face: 'flat' }),
  PR('podium', { x: 760, y: 860, s: 1.4, opts: { seal: 'dojSeal', mic: true }, enter: 'none' }),
  TX('Merrick Garland\nAttorney General', { x: 1400, y: 360, size: 74, col: BLUE, at: 'Merrick' }),
  TX('San Francisco', { x: 1400, y: 600, size: 64, at: 'San Francisco' }),
]);
shot('saying the Justice Department', DOCM('techtarget__garland', [{ i: 0, at: 'will not', to: 'intelligence' }], { cam: { z0: 1.05, z1: 1.8 }, box: [1300, 880], dx: 760, tgt: [1080, 470] }));

// ---- L51
shot('But not everybody', [
  PR('googleLogo', { x: 700, y: 400, opts: { w: 560 } }),
  TX('a WIN?', { x: 700, y: 650, size: 120, col: GREEN }),
  PR('qmark', { x: 1150, y: 450, s: 1.2, at: 'win' }),
  M({ x: 1620, s: 1.0, expr: 'skeptic', pose: 'think', enter: 'right' }),
]);
shot('Frank Figliuzzi', [
  C('figliuzzi', { x: 760, y: 1040, s: 1.4, pose: 'present', face: 'flat' }),
  TX('Frank Figliuzzi', { x: 1350, y: 380, size: 90, col: BLUE }),
  TX('former FBI counterintelligence', { x: 1350, y: 520, size: 60, at: 'former' }),
  PR('seal', { x: 1350, y: 760, s: 1.0, at: 'FBI', opts: { key: 'fbiSeal', w: 220 } }),
]);
shot('No question there', [
  DOC('nbc_double_life__figliuzzi', { x: 700, y: 470, box: [1250, 880], hl: [{ i: 0, at: 'No question', to: 'here' }], cam: { z0: 1.1, z1: 1.8 } }),
  FN((c, t, p, e) => { const q = prog(t, e.t0, 1.2); const y = 200 + ease.in(q) * 650; const bounce = q >= 1 ? Math.abs(Math.sin((t - e.t0 - 1.2) * 8)) * 60 * Math.exp(-(t - e.t0 - 1.2) * 3) : 0; hEllipse(c, 1600, y - bounce, 60, 60, { fillc: '#ff7043', line: 6, seed: 3 }); hLine(c, [[1545, y - bounce], [1655, y - bounce]], { line: 4, seed: 4 }); }, { at: 'dropped' }),
  C('figliuzzi', { x: 1600, y: 1080 + 200, s: 1.2, enter: 'none', face: 'flat' }),
]);

// ---- L52 [amusement]
shot('And honestly', [
  M({ x: 760, s: 1.1, expr: 'amused', pose: 'stop', enter: 'none' }),
  TX("he's right.", { x: 1350, y: 400, size: 120, col: RED, at: 'right' }),
]);
shot("Google didn't catch a master spy", [
  C('ding', { x: 700, y: 1040, s: 1.3, face: 'smug', pose: 'hips' }),
  PR('spyHat', { x: 700, y: 400, s: 1.0, enter: 'drop' }),
  TX('master spy?', { x: 1300, y: 330, size: 110, col: '#555' }),
  PR('cross', { x: 1300, y: 330, s: 1.6, at: 'genius' }),
]);
shot('One of the most advanced', [
  PR('datacenter', { x: 960, y: 380, s: 1.2 }), PR('googleLogo', { x: 960, y: 120, opts: { w: 300 } }),
  PR('key', { x: 640, y: 820, s: 1.3, at: 'copy', opts: { text: 'COPY', size: 46, press: true } }),
  TX('+', { x: 960, y: 820, size: 120, at: 'paste' }),
  PR('key', { x: 1280, y: 820, s: 1.3, at: 'paste', opts: { text: 'PASTE', size: 44, press: true } }),
]);
shot('And it only caught him', [
  PR('door', { x: 1500, y: 640, s: 1.6, opts: { exit: true } }),
  C('ding', { x: 1560, y: 1040, s: 0.85, face: 'happy', pose: 'wave' }),
  C('guard3', { x: 500, y: 1040, s: 1.1, legs: 'run', walk: 160, pose: 'run', face: 'scared' }),
  TX('...after he quit', { x: 760, y: 220, size: 96, col: RED, at: 'after' }),
]);

// ---- L53
shot('In February 2025', [
  CAL('FEB', '2025', '', { x: 420, y: 330, s: 1.1, opts: { month: 'FEB', day: '2025', dsize: 60 } }),
  C('prosecutor', { x: 1000, y: 1040, s: 1.2, pose: 'armsUp', face: 'angry' }),
  C('prosecutor2', { x: 1400, y: 1040, s: 1.15, pose: 'hips', face: 'flat' }),
  TX('NEXT LEVEL', { x: 1250, y: 300, size: 110, col: RED, at: 'level' }),
]);
shot('They added seven counts', [
  ...Array.from({ length: 7 }, (_, i) => PR('page', { x: 300 + i * 95, y: 420 - i * 10, s: 0.8, at: 'espionage+' + (i * 0.08).toFixed(2), enter: 'drop', opts: { title: 'ESPIONAGE', tsize: 22, tcol: RED, seed: 900 + i } })),
  ...Array.from({ length: 7 }, (_, i) => PR('page', { x: 1080 + i * 95, y: 420 - i * 10, s: 0.8, at: 'theft+' + (i * 0.08).toFixed(2), enter: 'drop', opts: { title: 'THEFT', tsize: 26, tcol: BLUE, seed: 950 + i } })),
  TX('7 x ESPIONAGE', { x: 580, y: 760, size: 80, col: RED, at: 'espionage' }),
  TX('7 x THEFT', { x: 1360, y: 760, size: 80, col: BLUE, at: 'theft' }),
]);
shot('Economic espionage is the BIG one', [
  PR('stamp', { x: 760, y: 470, s: 1.8, opts: { text: 'ESPIONAGE', w: 460, size: 72 }, pulse: 0.03 }),
  M({ x: 1550, s: 1.0, expr: 'serious', pose: 'count', enter: 'right' }),
]);
shot('It means you stole', [
  C('ding', { x: 340, y: 1040, s: 1.0, pose: 'holdOut', held: 'stack', heldScale: 0.4, heldOpts: { n: 3 }, face: 'sneaky' }),
  ARW([560, 560], [880, 560], { at: 'intending', col: INK }),
  PR('govBuilding', { x: 1200, y: 520, s: 1.4, at: 'foreign', opts: { label: 'FOREIGN GOV' } }),
  TX('intent matters', { x: 1200, y: 900, size: 70, col: RED, at: 'intending' }),
]);
shot('And it carries up to 15', [
  PR('bars', { x: 640, y: 520, s: 1.6 }),
  TX('15 YEARS', { x: 1300, y: 400, size: 150, col: RED, at: '15' }),
  TX('PER COUNT', { x: 1300, y: 580, size: 100, at: 'PER', rot: -0.05 }),
]);

// ---- L54
shot('After an eleven-day trial', [
  CAL('11', 'DAYS', '', { x: 360, y: 300, s: 1.0, opts: { month: 'TRIAL', day: '11d', dsize: 72 } }),
  C('judge', { x: 960, y: 700, s: 0.9, face: 'flat', pose: 'gavel', held: 'gavel', heldScale: 0.95, heldOpts: { rot: -1.2 }, enter: 'none', seq: [['Guilty', { pose: 'gavelDown' }]] }),
  PR('bench', { x: 960, y: 760, s: 1.1, enter: 'none' }),
  CAL('JAN', '29', '2026', { x: 1560, y: 300, s: 1.0, at: 'January' }),
  PR('clock', { x: 1560, y: 760, s: 0.9, at: 'three', opts: { speed: 14 } }),
  PR('stamp', { x: 960, y: 960, s: 1.0, at: 'Guilty', opts: { text: 'GUILTY x14', w: 360 } }),
]);

// ---- L55
shot('And the headlines that week', [
  M({ x: 1450, s: 1.0, expr: 'neutral', pose: 'hold', enter: 'right' }),
  PR('stack', { x: 600, y: 520, s: 1.6, opts: { n: 7, title: 'NEWS', tcol: INK } }),
]);
shot('Bloomberg Government', [DOC('bgov__head', { x: 960, y: 470, box: [1640, 860], hl: [{ i: 0, at: 'ExGoogle', to: 'Firm' }], cam: { z0: 1.0, z1: 1.35 } })]);
shot('The Register', [DOC('register_2026__head', { x: 960, y: 470, box: [1700, 880], hl: [{ i: 0, at: 'ExGoogler', to: 'startups' }], cam: { z0: 1.0, z1: 1.18, f1: [0.4, 0.6] } })]);
shot('The Tampa Free Press', [DOC('tampafp__head', { x: 960, y: 470, box: [1640, 860], hl: [{ i: 0, at: 'Silicon', to: 'Agent' }], cam: { z0: 1.0, z1: 1.5 } })]);

// ---- L56
shot("The FBI's Roman Rozhavsky", [
  ...DOCM('doj_verdict_2026__quotes', [{ i: 1, at: 'betrayed', to: 'employer' }], { cam: { z0: 1.1, z1: 1.7 }, tgt: [1150, 470] }),
]);
shot('And John Eisenberg', [
  DOC('doj_verdict_2026__quotes', { x: 760, y: 470, box: [1300, 880], hl: [{ i: 0, at: 'a calculated', to: 'trust' }], cam: { z0: 1.15, z1: 1.75 } }),
  C('eisenberg', { x: 1640, y: 1040, s: 1.05, pose: 'present', face: 'flat', flip: true }),
]);

// ---- L57
shot("Ding's lawyer, Grant Fondo", [
  C('lawyer', { x: 640, y: 1040, s: 1.35, pose: 'shrug', face: 'sad' }),
  TX('Grant Fondo (Ding\'s lawyer)', { x: 640, y: 160, size: 64, col: BLUE }),
  PR('speech', { x: 1250, y: 420, s: 1.1, at: 'We respect', opts: { text: '"We respect the jury\'s verdict,\nbut are disappointed by it."', size: 42, w: 640, h: 220, tail: -1 } }),
  TX('— to The Washington Times', { x: 1250, y: 680, size: 50, col: '#555', at: 'We respect' }),
]);
shot("And here's a detail", [
  M({ x: 760, s: 1.1, expr: 'smirk', pose: 'holdOut', enter: 'none' }),
  PR('magnifier', { x: 1350, y: 450, s: 1.5, bob: 8 }),
]);
shot('right after the verdict', [
  C('judge', { x: 760, y: 1040, s: 1.25, pose: 'stop', face: 'flat' }),
  TX('NOT a flight risk', { x: 1350, y: 420, size: 100, col: GREEN, at: 'flight' }),
  PR('plane', { x: 1350, y: 680, s: 0.8, at: 'flight' }),
]);
shot('So the man who once', [
  PR('ticket', { x: 600, y: 330, s: 1.3 }),
  C('ding', { x: 1100, y: 1040, s: 1.2, legs: 'walk', walk: 60, pose: 'wave', face: 'happy', at: 'allowed' }),
  TX('FREE (for now)', { x: 1400, y: 300, size: 90, col: GREEN, at: 'free' }),
  M({ x: 380, y: H + 230, s: 1.0, expr: 'skeptic', enter: 'bottom', at: 'allowed' }),
]);

// ---- L58
shot('According to the Washington Times', [
  DOC('doj_verdict_2026__maxsentence', { x: 700, y: 470, box: [1250, 880], hl: [{ i: 0, at: '70', to: 'charges' }, { i: 1, at: '105', to: 'espionage charges', col: 'pink' }], cam: { z0: 1.1, z1: 1.7 } }),
  TX('7 x 10 = 70 yrs', { x: 1600, y: 360, size: 70, col: BLUE, at: '70' }),
  TX('7 x 15 = 105 yrs', { x: 1600, y: 560, size: 70, col: RED, at: '105' }),
]);

// ---- L59 [awe]
shot("That's 175 years", [
  TX('175 YEARS', { x: 960, y: 330, size: 220, col: RED, enter: 'grow', edur: 0.8 }),
  M({ x: 960, y: H + 260, s: 1.15, expr: 'awe', pose: 'holdUp', enter: 'bottom' }),
], { zoom: [1.0, 1.08] });

// ---- L60 [surprise]
shot('And then', [
  PR('turn', { x: 640, y: 520, s: 2.0, wiggle: 0.05 }),
  TX('NOBODY saw this coming', { x: 1250, y: 230, size: 80, col: RED, at: 'NOBODY' }),
  M({ x: 1450, s: 1.0, expr: 'shock', pose: 'headGrab', enter: 'right', at: 'NOBODY' }),
], { shake: 5 });

// ---- L61
shot('In August 2026', [
  CAL('AUG', '2026', '', { x: 380, y: 320, s: 1.1, opts: { month: 'AUG', day: '2026', dsize: 60 } }),
  C('judge', { x: 960, y: 1040, s: 1.25, pose: 'holdOut', face: 'flat' }),
  TX('Judge Vince Chhabria', { x: 1450, y: 250, size: 76, col: BLUE, at: 'Vince' }),
  ...Array.from({ length: 7 }, (_, i) => FN((c, t, p, e) => { const q = prog(t, e.t0, 0.9); c.save(); c.translate(lerp(1080, 1600, q), 560 - Math.sin(q * Math.PI) * 220 + q * 240); c.rotate(q * 6); c.scale(0.45, 0.45); Props.draw(c, 'page', t, { title: 'ESP.', tcol: RED }); c.restore(); }, { at: 'threw+' + (i * 0.12).toFixed(2) })),
  PR('trash', { x: 1620, y: 880, s: 1.0, at: 'threw' }),
]);

// ---- L62
shot('Android Headlines put it', [DOC('androidh__head', { x: 960, y: 470, box: [1700, 880], hl: [{ i: 0, at: 'Federal', to: 'Conviction' }], cam: { z0: 1.0, z1: 1.5, f1: [0.38, 0.33] } })]);

// ---- L63
shot('His reasoning', [
  C('judge', { x: 700, y: 1040, s: 1.3, pose: 'think', face: 'think' }),
  PR('qmark', { x: 1200, y: 380, s: 1.4 }),
]);
shot('The evidence showed', [
  PR('scales', { x: 960, y: 520, s: 2.0, opts: { tilt: -0.28, left: 'building', right: 'govBuilding' } }),
  TX('his OWN startup', { x: 520, y: 900, size: 80, col: GREEN, at: 'OWN' }),
  TX('Chinese government', { x: 1400, y: 900, size: 72, col: '#777', at: 'government' }),
]);
shot('The talent program applications', [
  FN((c, t, p, e) => {
    hLine(c, [[200, 540], [1720, 540]], { line: 8, seed: 3 });
    hText(c, 'UPLOADS', 420, 440, { size: 70, col: BLUE }); hText(c, '2022-23', 420, 640, { size: 52 });
    c.save(); c.translate(420, 300); c.scale(0.45, 0.45); Props.draw(c, 'cloud', t, { google: true }); c.restore();
    const q = prog(t, Scene.WORDS[Scene.find('MONTHS after the uploads')].start, 0.6);
    if (q > 0) { hText(c, 'TALENT PROGRAM', 1450, 440, { size: 64, col: RED }); hText(c, 'late 2023', 1450, 640, { size: 52 }); hArrowP(c, [620, 760], [1300, 760], ease.out(q), { col: RED }); hText(c, 'MONTHS later', 960, 850, { size: 70, col: RED }); }
  }),
]);
shot("So there just wasn't enough", [
  PR('page', { x: 700, y: 480, s: 2.0, opts: { title: 'PROOF\nOF INTENT?', tcol: RED } }),
  PR('magnifier', { x: 820, y: 560, s: 1.2, float: 10 }),
  M({ x: 1550, s: 1.0, expr: 'skeptic', pose: 'shrug', enter: 'right' }),
]);

// ---- L64
shot('And then the judge described', DOCM('cn_acquit__feeble', [{ i: 0, at: 'ad', to: 'feeble' }], { cam: { z0: 1.1, z1: 1.8 }, box: [1300, 880], dx: 760, tgt: [1100, 480], expr: 'amused' }));

// ---- L65 [amusement]
shot('Imagine being so bad', [
  C('ding', { x: 700, y: 1040, s: 1.3, face: 'nervous', pose: 'shrug', rot: 0.05 }),
  PR('spyHat', { x: 760, y: 360, s: 0.9, rot: 0.5 }),
  M({ x: 1500, s: 1.0, expr: 'laugh', pose: 'explainL', enter: 'right' }),
  TX("can't POSSIBLY be a spy", { x: 1100, y: 170, size: 80, col: RED, at: 'POSSIBLY' }),
]);

// ---- L66
shot('And because of double jeopardy', [
  DOC('cn_acquit__jeopardy', { x: 760, y: 470, box: [1300, 880], hl: [{ i: 0, at: 'double', to: 'counts' }], cam: { z0: 1.1, z1: 1.7 } }),
  TX('NO DO-OVER', { x: 1640, y: 300, size: 80, col: RED, at: 'doover', rot: 0.08 }),
]);
shot('The Justice Department is now appealing', [
  PR('seal', { x: 600, y: 450, s: 1.0, opts: { key: 'dojSeal', w: 420 } }),
  PR('page', { x: 1200, y: 450, s: 1.6, opts: { title: 'APPEAL', tcol: BLUE } }),
  ARW([1200, 760], [1200, 640], { col: GREEN, line: 10 }),
]);
shot('But the seven theft convictions', [
  ...Array.from({ length: 7 }, (_, i) => PR('page', { x: 300 + i * 220, y: 450, s: 0.85, at: 0.06 * i, opts: { title: 'THEFT', tsize: 26, tcol: BLUE, stamp: 'GUILTY', seed: 970 + i } })),
  TX('those STAYED', { x: 960, y: 820, size: 110, col: RED, at: 'stayed' }),
]);
})();
