// Part 4 — script lines 67-85 (sentencing → sanctions → the takeaway).
'use strict';
(() => {
const { shot, M, C, PR, TX, FN, ARW, LOOP, COUNT, DOC, IMGE } = Scene;
const { MS, MP, DOCM, CAL, STRING } = TLH;
const RED = '#d62828', GREEN = '#2e7d32', BLUE = '#1565c0';
const T = (p) => Scene.WORDS[Scene.find(p)].start;

// ---- L67
shot('Which brings us to September', [
  CAL('SEP', '1', '2026', { x: 560, y: 450, s: 1.7 }),
  TX('SENTENCING DAY', { x: 1300, y: 450, size: 100, col: RED, at: 'Sentencing' }),
  PR('gavel', { x: 1300, y: 720, s: 1.2, at: 'Sentencing', opts: { rot: -0.7 } }),
]);

// ---- L68
shot('Prosecutors asked for 70 months', DOCM('courthouse__sentence', [{ i: 1, at: 'Prosecutors', to: 'months' }], { cam: { z0: 1.05, z1: 1.7 }, box: [1300, 880], dx: 760, tgt: [1080, 500] }));
shot("that's almost SIX years", [
  C('prosecutor', { x: 640, y: 1040, s: 1.3, pose: 'pointUp', face: 'angry' }),
  TX('70 months', { x: 1300, y: 330, size: 110 }),
  TX('≈ 6 YEARS', { x: 1300, y: 520, size: 130, col: RED, at: 'SIX' }),
]);
shot("Ding's lawyers asked for three months", [
  C('lawyer', { x: 520, y: 1040, s: 1.2, pose: 'present', face: 'neutral' }),
  PR('house', { x: 1050, y: 560, s: 1.6, at: 'home' }),
  TX('3 months\nhome confinement', { x: 1550, y: 420, size: 80, col: BLUE, at: 'three' }),
]);
shot('so he could keep taking care', [
  PR('house', { x: 560, y: 560, s: 1.5 }),
  C('ding', { x: 1050, y: 1040, s: 1.15, pose: 'holdOut', face: 'happy' }),
  C('son', { x: 1330, y: 1040, s: 1.2, pose: 'wave', face: 'happy', flip: true }),
  TX('8-year-old son', { x: 1300, y: 330, size: 80, col: BLUE, at: '8-year-old' }),
]);
shot('They argued the guideline range', [
  FN((c, t, p, e) => { hLine(c, [[260, 620], [1300, 620]], { line: 8, seed: 3 }); const q = ease.out(prog(t, e.t0 + 0.4, 1)); c.fillStyle = '#90caf9'; c.fillRect(260, 580, 1040 * q, 80); hRect(c, 260, 580, 1040 * q, 80, { fillc: null, line: 5, seed: 4 }); hText(c, '0', 260, 720, { size: 70 }); if (q > 0.95) hText(c, '6 months', 1300, 720, { size: 70 }); hText(c, 'Guideline range', 780, 480, { size: 80, col: BLUE }); }),
  PR('googleLogo', { x: 1600, y: 330, at: 'Google', opts: { w: 360 } }),
  PR('moneyBag', { x: 1600, y: 640, s: 1.1, at: 'lose' }), TX('$0 lost', { x: 1600, y: 860, size: 80, col: GREEN, at: 'money' }),
]);
shot('They also argued', [
  C('ding', { x: 1400, y: 1040, s: 1.25, pose: 'cover', face: 'sad' }),
  IMGE('shot_bgov__head', { x: 470, y: 300, w: 560, frame: true, rot: -0.06, at: 'headlines' }),
  IMGE('shot_register_2026__head', { x: 640, y: 560, w: 560, frame: true, rot: 0.05, at: 'headlines+0.15' }),
  IMGE('shot_tampafp__head', { x: 450, y: 800, w: 520, frame: true, rot: -0.03, at: 'headlines+0.3' }),
  TX('punished enough?', { x: 1350, y: 250, size: 80, col: RED, at: 'punished' }),
]);
shot('In their sentencing memo', [
  PR('page', { x: 600, y: 480, s: 2.0, opts: { title: 'SENTENCING\nMEMO', tcol: BLUE } }),
  PR('laptop', { x: 1250, y: 520, s: 1.3, at: 'technology', opts: { screen: 'lockScreen' } }),
  PR('cross', { x: 1250, y: 480, s: 1.5, at: 'technology+0.2' }),
  TX('never trusted in tech again', { x: 1100, y: 880, size: 70, col: RED, at: 'never' }),
]);

// ---- L69
shot("Judge Chhabria didn't fully buy it", [
  C('judge', { x: 760, y: 1040, s: 1.35, pose: 'cross', face: 'smug' }),
  TX("not buying it", { x: 1350, y: 400, size: 100, col: RED, at: 'buy' }),
]);
shot('He called the theft', DOCM('kqed__brazen', [{ i: 0, at: 'systematic', to: 'property' }], { cam: { z0: 1.1, z1: 1.8 }, tgt: [1150, 480] }));
shot('And he said a sentence', [
  C('judge', { x: 640, y: 1040, s: 1.3, pose: 'stop', face: 'angry' }),
  TX('NO prison time?', { x: 1300, y: 380, size: 100 }),
  PR('cross', { x: 1300, y: 380, s: 1.8, at: 'hard' }),
]);

// ---- L70
shot('And then he gave Ding', DOCM('courthouse__sentence', [{ i: 0, at: 'twelve', to: 'day' }], { cam: { z0: 1.1, z1: 1.8 }, box: [1300, 880], dx: 760, tgt: [1080, 470], seq: [['one day', { expr: 'shock' }]] }));

// ---- L71 [confusion]
shot('Not even a full year', [
  M({ x: 700, s: 1.2, expr: 'confused', pose: 'shrug', enter: 'none' }),
  CAL('DAYS', '364', '', { x: 1350, y: 450, s: 1.6, opts: { month: 'DAYS', day: '364', dsize: 80 } }),
]);

// ---- L72
shot('Plus two years of supervised', [
  TX('+ 2 years supervised release', { x: 760, y: 280, size: 76, col: BLUE }),
  DOC('kqed__restitution', { x: 760, y: 640, box: [1300, 600], hl: [{ i: 0, at: 'roughly', to: 'Google' }], cam: { z0: 1.9, z1: 2.4 }, at: 'roughly' }),
  PR('moneyBag', { x: 1650, y: 600, s: 1.2, at: 'restitution', opts: {} }),
]);

// ---- L73 [less expressive]
shot('Now think about that for a second', [M({ x: 960, s: 1.15, expr: 'serious', pose: 'cross', enter: 'none' })]);
shot('Ten to fifteen years of', [
  PR('hourglass', { x: 520, y: 500, s: 1.8, opts: { speed: 0.2 } }),
  PR('datacenter', { x: 1300, y: 520, s: 1.1 }),
  TX('10-15 YEARS of work', { x: 960, y: 900, size: 90, col: BLUE }),
]);
shot('A startup built on', [
  PR('building', { x: 760, y: 560, s: 1.8, opts: { label: 'ZHISUAN' } }),
  PR('stamp', { x: 760, y: 560, s: 1.3, at: 'copying', opts: { text: 'COPY', w: 260 } }),
  C('ding', { x: 1400, y: 1040, s: 1.15, face: 'smug', pose: 'hips' }),
]);
shot('And the bill comes out', [
  PR('receipt', { x: 760, y: 520, s: 2.0, opts: { title: 'THE BILL', total: '~$190K' } }),
  M({ x: 1550, s: 1.0, expr: 'skeptic', pose: 'explainL', enter: 'right' }),
]);

// ---- L74 [amusement]
shot('For a company that brings', [
  PR('moneyPile', { x: 760, y: 560, s: 1.4, opts: { n: 28 } }),
  PR('googleLogo', { x: 760, y: 200, opts: { w: 420 } }),
  TX('$100s of BILLIONS / yr', { x: 760, y: 960, size: 80, col: GREEN, at: 'BILLIONS' }),
  PR('coins', { x: 1500, y: 640, s: 0.6, at: 'rounding', opts: { n: 1 } }), TX('not even a rounding error', { x: 1500, y: 480, size: 56, col: RED, at: 'rounding' }),
]);
shot("That's what falls between", [
  PR('couch', { x: 760, y: 620, s: 2.2, opts: { coins: true } }),
  TX('$190K', { x: 760, y: 330, size: 120, col: GREEN, at: 'cushions' }),
  M({ x: 1620, s: 0.95, expr: 'laugh', pose: 'explainL', enter: 'right' }),
]);
shot('And for Ding', [
  TX('decades (on paper)', { x: 560, y: 380, size: 90, col: RED }),
  ARW([560, 470], [560, 640], { at: 'less', col: INK, line: 9 }),
  TX('< 1 YEAR', { x: 560, y: 740, size: 140, col: GREEN, at: 'less' }),
  C('ding', { x: 1350, y: 1040, s: 1.25, face: 'happy', pose: 'armsUp', at: 'less' }),
]);
shot('In my opinion', [
  M({ x: 960, y: H + 160, s: 1.3, expr: 'shock', pose: 'headGrab', enter: 'none', seq: [['INSANE', { expr: 'laugh' }]] }),
  TX('INSANE', { x: 960, y: 220, size: 220, col: RED, at: 'INSANE', wiggle: 0.04 }),
], { shake: 6 });

// ---- L75
shot('But Washington', [
  PR('govBuilding', { x: 760, y: 520, s: 2.0, opts: { label: 'WASHINGTON' } }),
  PR('flagUS', { x: 1300, y: 300, s: 0.9, wiggle: 0.04 }),
  M({ x: 1650, s: 0.95, expr: 'serious', pose: 'explainL', enter: 'right' }),
]);

// ---- L76
shot('On October 19th', [DOC('scmp__head', { x: 960, y: 470, box: [1640, 880], hl: [{ i: 0, at: 'October', to: 'him' }], cam: { z0: 1.0, z1: 1.4 } })]);
shot('It sanctioned five', [
  ...Array.from({ length: 5 }, (_, i) => PR('factory', { x: 230 + i * 365, y: 500, s: 1.25, at: 0.1 * i })),
  ...Array.from({ length: 5 }, (_, i) => PR('stamp', { x: 230 + i * 365, y: 540, s: 0.8, at: 'entities+' + (i * 0.12).toFixed(2), enter: 'drop', opts: { text: 'SANCTIONED', w: 340, size: 46 } })),
  TX('Protecting American Intellectual Property Act', { x: 960, y: 900, size: 62, col: BLUE, at: 'Protecting' }),
]);

// ---- L77
shot('On that list', [
  PR('page', { x: 600, y: 480, s: 2.0, opts: { title: 'SANCTIONS', tcol: RED } }),
  PR('building', { x: 1250, y: 560, s: 1.3, at: 'Zhisuan', opts: { label: 'ZHISUAN' } }),
  PR('stamp', { x: 1250, y: 560, s: 0.8, at: 'Zhisuan+0.3', opts: { text: 'SANCTIONED', w: 360, size: 46 } }),
]);
shot('And a Beijing venture firm', [
  PR('building', { x: 560, y: 560, s: 1.5, opts: { label: 'MIRACLEPLUS', lsize: 26 } }),
  PR('sprout', { x: 1050, y: 560, s: 1.3, at: 'seed' }), TX('seed money', { x: 1050, y: 300, size: 76, col: GREEN, at: 'seed' }),
  ARW([1180, 560], [1380, 560], { at: 'exchange', col: INK }),
  PR('pie', { x: 1560, y: 520, s: 1.0, at: 'piece', opts: { pct: 25, col: '#66bb6a' } }),
]);
shot('Bloomberg has called', [
  PR('building', { x: 760, y: 520, s: 1.6, opts: { label: 'MIRACLEPLUS', lsize: 26 } }),
  TX("\"China's Y Combinator\"", { x: 760, y: 900, size: 90, col: '#e65100', at: 'Y' }),
  M({ x: 1550, s: 1.0, expr: 'smirk', pose: 'explainL', enter: 'right' }),
]);

// ---- L78
shot('The State Department said', DOCM('ksat__sigtheft', [{ i: 0, at: 'engaged', to: 'persons' }], { cam: { z0: 1.1, z1: 1.75 }, box: [1350, 880], dx: 760, tgt: [1100, 480] }));

// ---- L79 [anger]
shot('And Beijing was NOT happy', [
  C('spokes', { x: 760, y: 820, s: 1.1, pose: 'point', face: 'shout' }),
  PR('podium', { x: 760, y: 860, s: 1.4, enter: 'none', opts: { mic: true, col: '#8d2b2b' } }),
  M({ x: 1550, s: 1.0, expr: 'angry', pose: 'hips', enter: 'right' }),
], { shake: 4 });
shot("China's commerce ministry", [
  PR('govBuilding', { x: 640, y: 520, s: 1.8, opts: { label: 'COMMERCE MINISTRY', lsize: 34 } }),
  TX('"hurts the rights of\nChinese businesses"', { x: 1350, y: 450, size: 66, col: RED, at: 'hurt' }),
]);
shot('told the United States', DOCM('clickorlando__erroneous', [{ i: 0, at: 'correct', to: 'practice' }], { cam: { z0: 1.8, z1: 2.3 }, box: [1350, 880], dx: 760, tgt: [1100, 480], expr: 'angry' }));
shot('and warned that China', [
  C('spokes', { x: 700, y: 1040, s: 1.3, pose: 'pointUp', face: 'angry' }),
  TX('its own measures', { x: 1350, y: 420, size: 100, col: RED, at: 'measures' }),
]);
shot("And this isn't new", [M({ x: 960, s: 1.15, expr: 'serious', pose: 'explain2', enter: 'none' })]);
shot('Back when Ding was first arrested', [
  PR('govBuilding', { x: 560, y: 520, s: 1.5, opts: { label: 'EMBASSY', lsize: 40 } }),
  C('spokes', { x: 1050, y: 1040, s: 1.1, pose: 'stop', face: 'flat' }),
  TX('Denied any role in\nstealing commercial secrets', { x: 1450, y: 380, size: 60, col: BLUE, at: 'never' }),
  PR('cross', { x: 1450, y: 650, s: 1.1, at: 'never' }),
]);

// ---- L80
shot("So let's put the whole thing", [
  PR('chalkboard', { x: 760, y: 460, s: 1.5, opts: { text: 'Putting it together', size: 76 } }),
  MS(1650, 1.0, [1150, 470], { expr: 'determined' }),
]);

// ---- L81
shot("A court says he wasn't a spy", [
  FN((c, t) => { hLine(c, [[960, 60], [960, 1000]], { line: 5, seed: 1 }); hLine(c, [[60, 540], [1860, 540]], { line: 5, seed: 2 }); }),
  C('judge', { x: 300, y: 500, s: 0.6, face: 'flat', pose: 'stop' }), TX('"Not a spy"', { x: 640, y: 280, size: 64, col: BLUE }),
  PR('govBuilding', { x: 1260, y: 280, s: 0.75, at: 'government' }), C('ding', { x: 1640, y: 500, s: 0.55, at: 'government', face: 'nervous' }), TX('SANCTIONS', { x: 1260, y: 470, size: 54, col: RED, at: 'sanctioning' }),
  C('prosecutor', { x: 300, y: 1020, s: 0.6, at: 'prosecutors', pose: 'pointUp', face: 'angry' }), TX('APPEAL', { x: 640, y: 800, size: 70, col: BLUE, at: 'appealing' }),
  PR('googleLogo', { x: 1260, y: 720, at: 'Google', opts: { w: 300 } }), PR('page', { x: 1640, y: 790, s: 0.8, at: 'resignation', opts: { title: 'I QUIT', tcol: RED } }), TX('too late', { x: 1300, y: 900, size: 60, col: RED, at: 'resignation' }),
]);

// ---- L82 [fear]
shot('And the scary part', [M({ x: 960, y: H + 120, s: 1.2, expr: 'fear', pose: 'headGrab', enter: 'none' })], { zoom: [1.0, 1.06] });
shot("It's what this case tells you", [
  ...Array.from({ length: 4 }, (_, i) => PR('building', { x: 330 + i * 420, y: 520, s: 1.0, at: 0.1 * i, opts: { label: 'AI CO.' } })),
  TX('every big AI company', { x: 960, y: 900, size: 84, col: RED, at: 'every' }),
]);
shot('These companies are sitting', [
  PR('moneyPile', { x: 760, y: 560, s: 1.2, opts: { n: 21 } }),
  TX('SECRETS worth $BILLIONS', { x: 760, y: 930, size: 80, col: GREEN, at: 'billions' }),
  PR('vault', { x: 1500, y: 500, s: 1.2, at: 'vault' }), PR('cross', { x: 1500, y: 500, s: 1.6, at: 'vault+0.3' }),
]);
shot('They live on the laptops', [
  ...Array.from({ length: 6 }, (_, i) => C(['engineer', 'engineer2', 'engineer3'][i % 3], { x: 250 + i * 285, y: 1040, s: 0.85, pose: 'type', face: 'neutral', at: 0.08 * i })),
  ...Array.from({ length: 6 }, (_, i) => PR('laptop', { x: 330 + i * 285, y: 840, s: 0.55, at: 0.08 * i, opts: { screen: 'code' } })),
  TX('thousands of engineers', { x: 960, y: 200, size: 90, col: BLUE, at: 'thousands' }),
]);
shot('who can open a notes app', [
  PR('laptop', { x: 700, y: 560, s: 2.4, opts: { screen: 'notes' } }),
  PR('key', { x: 1450, y: 560, s: 1.6, at: 'copy', opts: { text: 'COPY', size: 46, press: true } }),
]);

// ---- L83
shot('And the next Linwei Ding', [
  C('shadow', { x: 760, y: 1040, s: 1.4, face: 'sneaky', pose: 'hips' }),
  PR('qmark', { x: 1250, y: 420, s: 1.6, wiggle: 0.08 }),
  PR('notes', { x: 1550, y: 700, s: 0.8, at: 'Apple' }), PR('cross', { x: 1550, y: 700, s: 1.0, at: 'Apple+0.2' }),
]);
shot('He probably won\'t ask', [
  PR('badge', { x: 760, y: 520, s: 1.8 }), PR('cross', { x: 760, y: 520, s: 2.0, at: 'scan+0.1' }),
  C('coworker', { x: 1400, y: 1040, s: 1.1, face: 'worried', pose: 'shrug' }),
]);
shot("He'll be smarter", [
  C('shadow', { x: 640, y: 1040, s: 1.4, face: 'sneaky', pose: 'cross' }),
  TX('SMARTER', { x: 1350, y: 270, size: 100, col: RED }),
  TX('MORE CAREFUL', { x: 1350, y: 450, size: 90, col: RED, at: 'careful' }),
  TX('MORE PATIENT', { x: 1350, y: 630, size: 90, col: RED, at: 'patient' }),
]);
shot('The real question', [
  PR('building', { x: 560, y: 520, s: 1.5, opts: { google: true } }),
  TX('Will these companies\nget smarter too?', { x: 1150, y: 360, size: 74, col: BLUE, at: 'whether' }),
  M({ x: 1650, s: 0.95, expr: 'skeptic', pose: 'think', enter: 'right' }),
]);

// ---- L84 [less expressive]
shot('Google spent more than a decade', [
  PR('globe', { x: 520, y: 500, s: 1.4, spin: 0.1 }),
  PR('datacenter', { x: 1250, y: 520, s: 1.2 }),
  TX('10+ YEARS', { x: 1250, y: 200, size: 110, col: BLUE, at: 'decade' }),
]);

// ---- L85
shot('And the man who walked out', [
  PR('door', { x: 1450, y: 640, s: 1.6, opts: { exit: true } }),
  C('ding', { x: 1000, y: 1040, s: 1.1, legs: 'walk', walk: 110, pose: 'hold', held: 'chip', heldScale: 0.35, heldOpts: { label: 'TPU' }, face: 'smug' }),
]);
shot('will spend less time in prison', [
  M({ x: 1650, s: 0.95, expr: 'serious', pose: 'explainL', enter: 'right', seq: [['gone', { expr: 'skeptic', pose: 'shrug' }]] }),
  PR('bars2', { x: 800, y: 440, s: 1.45, opts: t => ({ p: ease.out(prog(t, T('will spend less time') + 0.3, 1.2)), values: [0.42, 0.95], labels: ['Prison time', 'Google noticing'], cols: ['#d62828', '#1565c0'] }) }),
]);
})();
window.TOTAL_DURATION = 939.0;
Scene.finalize(window.TOTAL_DURATION);
Scene.buildCaptions();
