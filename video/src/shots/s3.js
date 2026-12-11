// Lines 76-140: Peanut and Helen's wallet, the second week (ants, bees), the routine, Mom's saying, Lily.
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const dust = { k: 'dust', n: 30 }, leaves = { k: 'leaves', n: 10 };
  const lab = (text, icon, c) => ({ k: 'label', text, icon, c, at: 0, dur: 2.6 });
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const PK = { bg: 'park' };
  // 76 On Thursday, you visit the Ifventure Park.
  { const c = cody(1500, 1010, { kf: [[0, { walk: [1000], d: 2.4 }]], face: 'happy' }); S(76, 76, { ...PK, actors: [c], cam: cam(1150, 540, 1.05, 1050, 540, 1.12), over: [lab('THURSDAY', '🌳', '#8ae07a')], cap: { y: 290 }, fx: [leaves], tr: 'dip', sfx: [['birds', 0, 0.35]] }); }
  // 77 You sit beneath a tree.
  const sitC = (o = {}) => cody(470, 930, { sit: 2, pose: 'knees', face: 'calm', ...o });
  { const c = sitC(); S(77, 77, { ...PK, actors: [c], cam: cam(560, 600, 1.4, 540, 600, 1.45), fx: [leaves] }); }
  // 78 A squirrel approaches.
  const pea = (o = {}) => N('squirrel', 760, 960, 0.9, o);
  { const q = pea({ kf: [[0, { x: 1500, d: 0 }], [0.05, { x: 760, d: 1.0, e: 'out' }]], anim: 'bounce' }); S(78, 78, { ...PK, actors: [sitC(), q], cam: cam(700, 640, 1.3, 680, 650, 1.38), sfx: [['patter', 0.05, 0.4]] }); }
  // 79 His name is Peanut.
  { const q = pea({ face: 'happy' }); S(79, 79, { ...PK, actors: [q], cam: CU(q, 2.6, { dy: 30 }), over: [{ k: 'name', text: 'PEANUT', x: 760, y: 760, at: 'w:peanut', c: '#ffcf8a' }], cap: { y: 200 }, sfx: [['pop', 'w:peanut', 0.4]] }); }
  // 80 He looks directly at you.
  { const q = pea({ face: 'stare', flip: 1 }); S(80, 80, { ...PK, actors: [q], cam: CU(q, 3.0, { push: 1.12 }) }); }
  // 81 "There's a wallet under that bench."
  { const q = pea({ talk: true, face: 'focus', flip: 1 }); S(81, 81, { ...PK, actors: [q, sitC({ face: 'surprised' })], cam: TWO(sitC(), q, 1.6, { dy: 140 }), cap: { y: 200 } }); }
  // 82 You look down.
  { const c = sitC({ face: { look: [0.6, 1], lid: 0.3 }, tilt: 0.1 }); S(82, 82, { ...PK, actors: [c], cam: CU(c, 2.6) }); }
  // 83 There it is.
  { S(83, 83, { ...PK, actors: [P('wallet', 1200, 905, 0.7)], cam: cam(1200, 780, 2.2, 1200, 830, 2.6), fx: [{ k: 'sparkle', x: 1200, y: 870, r: 90, n: 6 }], sfx: [['ding', 0.1, 0.45]] }); }
  // 84 You pick it up.
  { const c = cody(1050, 1010, { pose: 'holdR', face: 'surprised', opt: { hold: { R: 'wallet' } } }); S(84, 84, { ...PK, actors: [c], cam: MS(c, 1.8), sfx: [['whoosh', 0, 0.3]] }); }
  // 85 It contains money, cards, and an identification document.
  { S(85, 85, { bg: 'park', blur: 8, actors: [P('wallet', 960, 900, 3.2, { opt: { open: true } }), P('money', 560, 600, 2, { alpha: 0, kf: [['w:money', { alpha: 1, d: 0.2 }]] }), P('idcard', 1380, 600, 1.8, { alpha: 0, kf: [['w:identification', { alpha: 1, d: 0.2 }]] })], cam: cam(960, 620, 1.05, 960, 600, 1.12), sfx: [['pop', 'w:money', 0.4], ['pop', 'w:cards', 0.4], ['pop', 'w:identification', 0.4]], cap: { y: 160 } }); }
  // 86 You find the owner.
  { const c = cody(300, 1010, { pose: 'holdR', opt: { hold: { R: 'wallet' } }, kf: [[0, { walk: [800], d: 1.2 }]], keepArms: true }); S(86, 86, { bg: 'street', actors: [c], cam: cam(700, 560, 1.15, 760, 560, 1.2), sfx: [['steps', 0, 0.4]] }); }
  // 87 A woman named Helen.
  const hel = (o = {}) => A('helen', 1200, 1000, 0.6, { face: 'calm', ...o });
  { const he = hel(); S(87, 87, { bg: 'street', actors: [cody(800, 1010, { pose: 'reachR', opt: { hold: { R: 'wallet' } } }), he], cam: MS(he, 1.5, { dx: -150 }), over: [{ k: 'name', text: 'HELEN', x: 1200, y: 400, at: 'w:helen', c: '#7ae0d0' }], cap: { y: 200, x: 760 } }); }
  // 88 She nearly cries when you return it.
  { const he = hel({ face: 'cry', pose: 'hug', opt: { hold: { R: 'wallet' } } }); S(88, 88, { bg: 'street', actors: [cody(800, 1010, { face: 'happy' }), he], cam: CU(he, 2.1, { dy: 40 }), fx: [{ k: 'hearts', x: 1200, y: 420, r: 280, n: 5 }], sfx: [['aww', 0.2, 0.35]] }); }
  // 89 Peanut watches from the tree.
  const peaT = (o = {}) => N('squirrel', 470, 430, 0.75, { face: 'smug', ...o });
  { const q = peaT(); S(89, 89, { ...PK, actors: [q], cam: CU(q, 2.4, { dy: 20 }), fx: [leaves] }); }
  // 90 "You're welcome."
  { const q = peaT({ talk: true, face: 'proud' }); S(90, 90, { ...PK, actors: [q], cam: CU(q, 3.0), cap: { y: 200 } }); }
  // 91 You look up.
  { const c = cody(760, 1010, { face: { look: [-0.5, -1], brow: 0.4 }, tilt: -0.1 }); S(91, 91, { ...PK, actors: [c], cam: CU(c, 2.5, { dy: -20 }) }); }
  // 92 "Did you steal it?"
  { const c = cody(760, 1010, { talk: true, face: 'annoyed', pose: 'hips' }); S(92, 92, { ...PK, actors: [c], cam: MS(c, 1.9) }); }
  // 93 He looks offended.
  { const q = peaT({ face: 'mad', kf: [[0.1, { squash: 0.08, d: 0.2 }], [0.3, { squash: 0, d: 0.2 }]] }); S(93, 93, { ...PK, actors: [q], cam: CU(q, 3.0), fx: [{ k: 'shock', x: 470, y: 330, s: 0.5, c: '#ff5a4a' }], sfx: [['gasp', 0.05, 0.4]] }); }
  // 94 "I found it."
  { const q = peaT({ talk: true, face: 'angry' }); S(94, 94, { ...PK, actors: [q], cam: CU(q, 3.2), cap: { y: 200 } }); }
  // 95 You decide not to investigate.
  { const c = cody(760, 1010, { pose: 'shrug', face: { lid: 0.5, brow: 0.5 }, kf: [[0.45, { walk: [1500], d: 1.2, flip: 1 }]] }); S(95, 95, { ...PK, actors: [c, peaT()], cam: cam(820, 560, 1.15), sfx: [['whistle', 0.4, 0.35]] }); }

  // 96 By the second week, your grades improve.
  { const c = A('cody', 1150, 1010, 0.62, { pose: 'holdUp', face: 'grin', opt: { hold: { L: ['contract', { amount: 'A+' }], R: ['contract', { amount: 'A+' }] } } }); S(96, 96, { bg: 'classroom', actors: [c], cam: cam(1050, 560, 1.2, 1100, 560, 1.28), over: [lab('SECOND WEEK', '📅', '#ffb0d8'), { k: 'stamp', text: 'A+', x: 520, y: 500, at: 0.35, size: 160 }], cap: { y: 300 }, tr: 'dip', sfx: [['stamp', 0.35, 0.5]] }); }
  // 97 Your classmates start calling you the animal genius.
  { const c = A('cody', 960, 1010, 0.6, { face: 'proud' }); S(97, 97, { bg: 'classroom', focus: [960, 590], actors: [A('mateA', 520, 1010, 0.56, { pose: 'cheer', anim: 'bounce', face: 'happy' }), c, A('mateB', 1400, 1010, 0.56, { pose: 'pointL', face: 'grin' }), A('mateC', 1720, 1010, 0.56, { pose: 'cheer', face: 'happy', anim: 'bounce' }), A('mateD', 220, 1010, 0.56, { face: 'surprised' })], cam: wide(1.05, 1.12), over: [{ k: 'bigtext', text: 'ANIMAL GENIUS!', at: 'w:animal', y: 230, size: 120 }], noCaps: false, cap: { y: 400 }, sfx: [['cheer', 'w:animal', 0.4]] }); }
  // 98 You can ask birds about weather changes.
  { const b = N('bird:bluebird', 1150, 720, 0.8, { talk: true, face: 'focus' }), c = cody(800, 1010, { pose: 'reachR', face: 'focus' }); S(98, 98, { bg: 'park', actors: [c, b], cam: TWO(c, b, 1.45), over: [{ k: 'icons', items: [{ icon: '🌧', x: 1500, y: 300, at: 0.4 }, { icon: '☀', x: 1720, y: 420, at: 0.7 }] }], sfx: [['chirp', 0.2, 0.5]] }); }
  // 99 You can ask dogs where missing things are.
  { const d = N('dog:stray', 1200, 1000, 0.9, { talk: true, face: 'focus' }), c = cody(780, 1010, { face: 'focus', pose: 'thinkR' }); S(99, 99, { bg: 'street', actors: [c, d], cam: TWO(c, d, 1.4), over: [{ k: 'icons', items: [{ icon: '🔑', x: 1600, y: 320, at: 0.3 }, { icon: '🧦', x: 1760, y: 520, at: 0.6 }] }], sfx: [['bark', 0.2, 0.35]] }); }
  // 100 You can even ask ants where people dropped food.
  const antLine = (y, n, x0, sp, o = {}) => Array.from({ length: n }, (_, i) => N('ant', x0 + i * sp, y, o.s ?? 1.4, { kf: [[0, { x: x0 + i * sp + (o.dx ?? 600), d: o.d ?? 6, e: 'lin' }]] }));
  { const c = cody(500, 1010, { face: 'focus', pose: 'reachR', lean: 0.18 }); S(100, 100, { bg: 'park', actors: [c, ...antLine(1010, 12, 700, 45, { s: 0.45, dx: 300 })], cam: cam(900, 760, 1.6, 950, 800, 1.7), over: [{ k: 'icons', items: [{ icon: '🍪', x: 1600, y: 360, at: 0.5 }] }], sfx: [['patter', 0.1, 0.25]] }); }
  // 101 And ants are VERY good at finding food.
  { S(101, 101, { bg: 'park', blur: 6, actors: [...antLine(900, 6, 200, 230, { s: 3.2, dx: 500, d: 3 }), P('sandwich', 1650, 920, 1.6)], cam: cam(960, 700, 1.15, 1000, 720, 1.2), sfx: [['patter', 0, 0.35]] }); }
  // 102 They use chemical trails to guide other ants toward food sources.
  { const pts = [[100, 980], [600, 940], [1100, 990], [1640, 930]]; S(102, 102, { bg: 'park', blur: 6, actors: [...antLine(960, 7, 100, 200, { s: 2.6, dx: 400, d: 4 }), P('sandwich', 1700, 950, 1.5)], fx: [{ k: 'trail', pts }], cam: cam(960, 600, 1.0, 960, 600, 1.05), over: [{ k: 'fact', icon: '🐜', title: 'REAL FACT', lines: ['Ants leave chemical trails', '(pheromones) that guide', 'other ants to food.'], at: 0.2, x: 1100, y: 100, w: 760, h: 300, c: '#2a9a6a' }], cap: { x: 520, y: 200 }, sfx: [['ding', 0.2, 0.4]] }); }
  // 103 You watch a line of them cross your kitchen floor.
  { const c = cody(1500, 1010, { face: 'focus', tilt: 0.12 }); S(103, 103, { bg: 'kitchen', actors: [c, ...antLine(985, 16, 150, 40, { s: 0.4, dx: 700, d: 5 })], cam: cam(900, 700, 1.25, 1000, 720, 1.3) }); }
  // 104 One ant stops.
  { const a = N('ant', 960, 900, 5, { kf: [[0, { x: 760, d: 0 }], [0.05, { x: 960, d: 0.5, e: 'out' }]] }); S(104, 104, { bg: 'kitchen', blur: 6, actors: [a], cam: cam(960, 720, 1.2), sfx: [['record', 0.3, 0.3]] }); }
  // 105 "Your biscuit crumbs are excellent."
  { const a = N('ant', 960, 900, 5, { talk: true, face: 'happy' }); S(105, 105, { bg: 'kitchen', blur: 6, actors: [a, P('bowl', 1300, 930, 1)], cam: cam(960, 700, 1.3, 960, 700, 1.4), cap: { y: 220 } }); }
  // 106 You have never felt so respected.
  { const c = cody(960, 1010, { face: 'proud', arms: [[0.14, 0.08], [0.3, -1.6]] }); S(106, 106, { bg: 'kitchen', actors: [c], cam: CU(c, 2.2), fx: [{ k: 'sparkle', x: 960, y: 520, r: 320 }], sfx: [['sparkle', 0.1, 0.45]] }); }
  // 107 Then you discover something even better.
  { const c = cody(400, 1010, { face: 'surprised', kf: [[0, { walk: [800], d: 1.2 }]] }); S(107, 107, { bg: 'garden', actors: [c, N('bee', 1300, 600, 1.2)], cam: cam(800, 560, 1.1, 900, 560, 1.16), fx: [{ k: 'petals', n: 18 }], tr: 'dip', sfx: [['buzz', 0.3, 0.3]] }); }
  // 108 Bees can communicate food locations through movements called waggle dances.
  { const bee = N('bee', 1300, 560, 2.2, { kf: [[0, { x: 1230, y: 520, d: 0.6 }], [0.25, { x: 1370, y: 600, d: 0.6 }], [0.5, { x: 1230, y: 600, d: 0.6 }], [0.75, { x: 1370, y: 520, d: 0.6 }]] }); S(108, 108, { bg: 'garden', blur: 5, actors: [bee], fx: [{ k: 'dance', x: 1300, y: 560, s: 1.4 }], cam: cam(960, 540, 1.0, 960, 540, 1.05), over: [{ k: 'fact', icon: '🐝', title: 'REAL FACT', lines: ['Honeybees "waggle dance"', 'to show other bees the', 'direction of food.'], at: 0.15, x: 70, y: 120, w: 760, h: 300, c: '#d89a1a' }], cap: { x: 1300, y: 200 }, sfx: [['buzz', 0, 0.35], ['ding', 0.15, 0.4]] }); }
  // 109 You watch one perform its little dance.
  { const bee = N('bee', 1100, 600, 2.8, { kf: Array.from({ length: 8 }, (_, i) => [i / 8, { x: 1100 + Math.sin(i * 1.7) * 140, y: 600 + Math.cos(i * 1.1) * 60, d: 0.3 }]) }), c = cody(560, 1010, { face: 'focus', anim: 'sway' }); S(109, 109, { bg: 'garden', actors: [c, bee], cam: cam(860, 620, 1.3), fx: [{ k: 'notes', x: 1100, y: 480, r: 200, n: 3 }], sfx: [['buzz', 0, 0.35]] }); }
  // 110 You understand exactly where the flowers are.
  { const c = cody(560, 1010, { pose: 'pointR', face: 'grin' }); S(110, 110, { bg: 'garden', actors: [c, P('flowers', 1400, 1000, 1.4)], cam: cam(960, 600, 1.1, 1050, 620, 1.2), fx: [{ k: 'sparkle', x: 1400, y: 840, r: 200 }], sfx: [['ding', 0.3, 0.45]] }); }
  // 111 You tell your mother.
  const gr = (o = {}) => A('grace', 1250, 1000, 0.6, { face: 'calm', ...o });
  { const c = cody(750, 1010, { anim: 'gesture', face: 'grin' }); S(111, 111, { bg: 'kitchen', actors: [c, gr()], cam: TWO(c, gr(), 1.3) }); }
  // 112 She looks at you.
  { const g = gr({ face: 'stare' }); S(112, 112, { bg: 'kitchen', actors: [g], cam: CU(g, 2.1) }); }
  // 113 You tell her about the bees.
  { const c = cody(750, 1010, { anim: 'gesture', face: 'happy' }); S(113, 113, { bg: 'kitchen', actors: [c, N('bee', 980, 600, 1.2, { kf: [[0, { x: 900, d: 1 }], [0.5, { x: 1060, d: 1 }]] })], cam: MS(c, 1.7, { dx: 100 }), fx: [{ k: 'dance', x: 980, y: 560, s: 0.6 }] }); }
  // 114 She looks at you harder.
  { const g = gr({ face: { lid: 0.45, brow: -0.3, ang: 0.15 } }); S(114, 114, { bg: 'kitchen', actors: [g], cam: CU(g, 2.6, { push: 1.15 }), sfx: [['zoom', 0, 0.3]] }); }
  // 115 Then she quietly takes your temperature.
  { const g = gr({ pose: 'reachL', face: 'worried', x: 1180 }), c = cody(800, 1010, { face: { lid: 0.4, brow: -0.2 }, opt: { hold: {} } }); S(115, 115, { bg: 'kitchen', actors: [c, P('thermometer', 905, 600, 0.6, { rot: -1.2 }), g], cam: TWO(c, g, 1.45), sfx: [['beep', 0.6, 0.4]] }); }
  // 116 By the end of the month, you have a routine.
  { const c = cody(300, 1010, { kf: [[0, { walk: [1100], d: 2.2 }]], face: 'happy' }), b = N('dog:biscuit', 0, 1010, 0.85, { opt: { pose: 'walk' }, kf: [[0, { walk: [800], d: 2.2 }]] }); S(116, 116, { bg: 'street', actors: [c, b], cam: cam(800, 560, 1.05, 900, 560, 1.1), over: [lab('END OF THE MONTH', '📅', '#c8a8ff')], cap: { y: 290 }, tr: 'dip' }); }
  // 117-121 the routine montage
  { const d = N('dog:grey', 1150, 1000, 0.9, { talk: true, face: 'happy', opt: { happy: true } }); S(117, 117, { bg: 'street', actors: [cody(750, 1010, { face: 'happy' }), d], cam: TWO(cody(750, 1010), d, 1.4), over: [{ k: 'icons', items: [{ icon: '😊', label: 'FRIENDLY', x: 1640, y: 330 }] }], sfx: [['bark', 0.1, 0.3]] }); }
  { const ct = N('cat:orange', 1150, 1000, 0.9, { talk: true, face: 'annoyed' }); S(118, 118, { bg: 'street', actors: [A('derek', 1650, 1000, 0.5, { face: 'mad', pose: 'crossed' }), cody(750, 1010, { face: 'smug' }), ct], cam: cam(1150, 600, 1.2), over: [{ k: 'icons', items: [{ icon: '🙄', label: 'ANNOYING', x: 400, y: 330 }] }], sfx: [['meow', 0.1, 0.35]] }); }
  { const b = N('bird:sparrow', 1120, 720, 0.9, { talk: true, face: 'happy' }); S(119, 119, { bg: 'park', actors: [P('bench', 1150, 1000, 1), cody(700, 1010), b], cam: cam(980, 650, 1.3), over: [{ k: 'icons', items: [{ icon: '🥨', x: 1600, y: 330 }, { icon: '🍟', x: 1760, y: 480, at: 0.3 }] }], sfx: [['chirp', 0.1, 0.4]] }); }
  { const q = N('squirrel', 1150, 960, 0.9, { talk: true, face: 'smug' }); S(120, 120, { bg: 'park', actors: [cody(700, 1010, { face: 'surprised' }), q], cam: TWO(cody(700, 1010), q, 1.45), over: [{ k: 'icons', items: [{ icon: '🗝', x: 1600, y: 330 }, { icon: '💍', x: 1760, y: 480, at: 0.3 }] }] }); }
  { const ch = N('bird:chicken', 1100, 1000, 1.2, { talk: true, face: 'mad', anim: 'shake' }); S(121, 121, { bg: 'yard', actors: [cody(650, 1010, { face: 'tired' }), ch, N('bird:chicken', 1450, 1000, 1.0, { face: 'annoyed', flip: 1 })], cam: cam(1050, 640, 1.3), fx: [{ k: 'voices', n: 6, words: ['TOO SMALL', 'NO WIFI', 'RUDE', 'COLD', 'UGH', 'COMPLAINT'], icons: ['🐔', '🐔', '🐔', '🐔', '🐔', '🐔'], x0: 900, x1: 1800, y0: 120, y1: 560 }], sfx: [['cluck', 0.1, 0.5]] }); }
  // 122 Your mother has one saying.
  const KE = { bg: 'kitchen', bgo: { eve: 1 } };
  { const g = A('graceApron', 1300, 1000, 0.6, { face: 'calm', arms: [[0.14, 0.08], [0.32, -1.3]], opt: { hold: { R: 'pan' } } }); S(122, 122, { ...KE, actors: [g], cam: MS(g, 1.5, { dx: -100 }), fx: [{ k: 'steam', x: 1420, y: 640 }, dust], tr: 'dip' }); }
  // 123 She repeats it whenever you get too excited.
  { const c = cody(800, 1010, { pose: 'cheer', anim: 'jump', face: 'grin' }), g = A('graceApron', 1250, 1000, 0.6, { pose: 'shrug', face: 'calm' }); S(123, 123, { ...KE, actors: [c, g], cam: TWO(c, g, 1.3), sfx: [['boing', 0.1, 0.3]] }); }
  // 124 "Small things still count, Cody."
  { const g = A('graceApron', 1250, 1000, 0.6, { face: 'happy', talk: true, pose: 'hug' }); S(124, 124, { ...KE, actors: [g], cam: CU(g, 2.0, { push: 1.08 }), fx: [{ k: 'sparkle', x: 1250, y: 450, r: 300, n: 8, c: '#ffe8c0' }], cap: { x: 700, y: 220 }, grade: { c: '#ffb070', a: 0.18, mode: 'soft-light' } }); }
  // 125 You usually roll your eyes.
  { const c = cody(800, 1010, { face: { look: [0.3, -1], lid: 0.2, brow: 0.5 }, tilt: -0.1 }); S(125, 125, { ...KE, actors: [c], cam: CU(c, 2.5), sfx: [['boing', 0.2, 0.25]] }); }
  // 126 But you remember it.
  { const c = cody(800, 1010, { face: 'calm' }); S(126, 126, { ...KE, actors: [c], cam: CU(c, 2.3, { push: 1.1 }), fx: [{ k: 'glowSpot', x: 800, y: 560, r: 400, a: 0.25 }] }); }
  // 127 Your little sister, Lily, loves your new ability.
  const lil = (o = {}) => A('lily', 1150, 1010, 0.62, { face: 'happy', ...o });
  { const l = lil({ anim: 'bounce', pose: 'cheer' }); S(127, 127, { bg: 'livingroom', actors: [cody(750, 1010, { face: 'happy' }), l, N('dog:biscuit', 1500, 1010, 0.8)], cam: cam(1050, 640, 1.3, 1100, 650, 1.36), over: [{ k: 'name', text: 'LILY', x: 1150, y: 560, at: 'w:lily', c: '#ffb84a' }], tr: 'dip', sfx: [['giggle', 'w:lily', 0.35]] }); }
  // 128 She is nine.
  { const l = lil({ face: 'proud', pose: 'hips' }); S(128, 128, { bg: 'livingroom', actors: [l], cam: CU(l, 2.4), over: [{ k: 'bigtext', text: '9', x: 1520, y: 380, at: 'w:nine', size: 260 }], cap: { x: 600, y: 200 }, sfx: [['pop', 'w:nine', 0.45]] }); }
  // 129 She has a habit of naming every animal.
  { const l = lil({ pose: 'pointR', face: 'grin' }); S(129, 129, { bg: 'park', actors: [l, N('bird:pigeon', 1500, 980, 0.8), N('squirrel', 1750, 980, 0.8), N('bird:duck', 1250, 1000, 0.8)], cam: cam(1300, 640, 1.2), over: [{ k: 'name', text: 'SIR COOS', x: 1500, y: 820, at: 0.2, c: '#b8c0ff' }, { k: 'name', text: 'NUTTY', x: 1750, y: 790, at: 0.45, c: '#ffcf8a' }, { k: 'name', text: 'DAVE', x: 1250, y: 840, at: 0.7, c: '#9ae08a' }], sfx: [['pop', 0.2, 0.3], ['pop', 0.45, 0.3], ['pop', 0.7, 0.3]] }); }
  // 130 Even mosquitoes.
  { const m = N('mosquito', 1150, 560, 2.2, { kf: [[0, { x: 1100, y: 540, d: 0.4 }], [0.5, { x: 1200, y: 580, d: 0.4 }]] }); S(130, 130, { bg: 'livingroom', actors: [lil({ x: 800, pose: 'pointR', face: 'happy' }), m], cam: cam(1000, 560, 1.5), over: [{ k: 'name', text: 'STEVE', x: 1150, y: 460, at: 0.1, c: '#ffd84a' }], sfx: [['mosquito', 0, 0.3]] }); }
  // 131 Especially mosquitoes.
  { const ms = [[700, 400, 'KEVIN'], [1250, 330, 'BOB'], [1500, 600, 'LINDA'], [900, 650, 'STEVE JR'], [1650, 380, 'GARY']].map(([x, y, n], i) => [N('mosquito', x, y, 1.6, { kf: [[0, { x: x + 40, y: y + 20, d: 0.4 }], [0.5, { x, y, d: 0.4 }]] }), { k: 'name', text: n, x, y: y - 90, at: i * 0.12, c: '#ffd84a' }]); S(131, 131, { bg: 'livingroom', actors: [lil({ x: 300, pose: 'cheer', face: 'grin' }), ...ms.map((m) => m[0])], cam: wide(1.0, 1.05), over: ms.map((m) => m[1]), sfx: [['mosquito', 0, 0.35]] }); }
  // 132 She asks you to translate whenever she sees something moving.
  { const l = lil({ x: 1150, pose: 'pointR', anim: 'bounce', face: 'surprised' }), c = cody(760, 1010, { face: 'tired' }); S(132, 132, { bg: 'garden', actors: [c, l, N('butterfly', 1550, 600, 1.4, { kf: [[0, { y: 560, d: 0.5 }], [0.5, { y: 640, d: 0.5 }]] })], cam: cam(1150, 600, 1.2) }); }
  // 133 One afternoon, she points at a butterfly.
  const bf = (o = {}) => N('butterfly', 1450, 560, 1.8, { kf: [[0, { y: 540, d: 0.6 }], [0.4, { y: 590, d: 0.6 }], [0.8, { y: 545, d: 0.6 }]], ...o });
  const lilS = (o = {}) => A('lilyShoes', 1000, 1010, 0.62, { face: 'happy', ...o });
  { S(133, 133, { bg: 'garden', actors: [cody(600, 1010), lilS({ pose: 'pointR' }), bf()], cam: cam(1100, 600, 1.2, 1150, 600, 1.26), fx: [{ k: 'petals', n: 12 }] }); }
  // 134 "What is it saying?"
  { const l = lilS({ talk: true, face: 'surprised', pose: 'pointR' }); S(134, 134, { bg: 'garden', actors: [l], cam: CU(l, 2.4), cap: { x: 1450, y: 220 } }); }
  // 135 You listen.
  { const c = cody(600, 1010, { face: 'focus', tilt: 0.1 }); S(135, 135, { bg: 'garden', actors: [c], cam: CU(c, 2.5), fx: [{ k: 'waves', x: 900, y: 450, r: 300, sp: 0.8, a0: -0.5, a1: 0.5 }] }); }
  // 136 "It's asking why you're wearing two different shoes."
  { const b = bf({ talk: true, face: 'confused' }); S(136, 136, { bg: 'garden', blur: 6, actors: [b], cam: CU(b, 2.6, { dy: 0 }), cap: { y: 200 } }); }
  // 137 Lily looks down.
  { const l = lilS({ face: { look: [0, 1], brow: 0.3 }, tilt: 0.15 }); S(137, 137, { bg: 'garden', actors: [l], cam: CU(l, 2.4) }); }
  // 138 She has been wearing different shoes all morning.
  { const l = lilS({ face: 'shock' }); S(138, 138, { bg: 'garden', actors: [l], cam: cam(1000, 990, 3.0, 1000, 985, 3.2), over: [{ k: 'stamp', text: '?!', x: 1480, y: 420, at: 0.35, c: '#ffd84a', size: 140 }], cap: { y: 160 }, sfx: [['sting', 0.3, 0.4]] }); }
  // 139 She immediately blames you.
  { const l = lilS({ pose: 'pointL', face: 'angry', anim: 'shake' }), c = cody(600, 1010, { pose: 'shrug', face: 'confused' }); S(139, 139, { bg: 'garden', actors: [c, l], cam: TWO(c, l, 1.4), sfx: [['angry', 0.1, 0.3]] }); }
  // 140 You are beginning to think animals are dangerous.
  { const c = cody(600, 1010, { face: 'worried' }); S(140, 140, { bg: 'garden', actors: [c, bf({ x: 900, y: 420, s: 1.2 })], cam: CU(c, 2.2, { push: 1.12 }), sfx: [['flutter', 0.2, 0.3]] }); }
}
