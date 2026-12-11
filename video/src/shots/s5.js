// Lines 205-298: the voices never stop: 3:12 AM, school, Noah, Lily's rabbit, no boundaries.
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const lab = (text, icon, c) => ({ k: 'label', text, icon, c, at: 0, dur: 2.6 });
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const NIGHT = { bg: 'bedroom', bgo: { night: 1 }, grade: { c: '#2a2a6a', a: 0.35, mode: 'multiply' } };
  const KN = { bg: 'kitchen', bgo: { night: 1 }, grade: { c: '#2a2a6a', a: 0.3, mode: 'multiply' } };
  const SN = { bg: 'street', bgo: { night: 1 } };
  const talkFx = (x, y) => ({ k: 'waves', x, y, r: 160, sp: 1.2, a0: -0.7, a1: 0.7 });
  // 205 For a while, everything feels perfect.
  { S(205, 205, { bg: 'sunset', actors: [cody(820, 1010, { face: 'happy', pose: 'hips' }), N('dog:biscuit', 1150, 1010, 0.85, { face: 'happy', opt: { happy: true } }), A('lily', 560, 1010, 0.6, { face: 'grin', pose: 'cheer' })], cam: cam(860, 560, 1.05, 860, 560, 1.12), fx: [{ k: 'dust', n: 40 }], tr: 'dip', sfx: [['ding', 0.2, 0.3]] }); }
  // 206 Then something changes.
  { const c = cody(960, 1010, { face: 'happy', kf: [[0.4, { face: 'worried' }]] }); S(206, 206, { bg: 'sunset', actors: [c], cam: CU(c, 2.2, { push: 1.1 }), dark: 0.25, grade: { c: '#3a2a6a', a: 0.5, mode: 'multiply' }, sfx: [['record', 0.05, 0.5], ['drone', 0.1, 0.4]] }); }
  // 207 It starts with a headache.
  { const c = cody(960, 1010, { pose: 'headGrab', face: { brow: -0.4, ang: -0.3, lid: 0.6 }, anim: 'tremble' }); S(207, 207, { bg: 'void', actors: [c], cam: CU(c, 2.1, { push: 1.08 }), fx: [{ k: 'shock', x: 960, y: 300, s: 1.1, c: '#ff5a6a' }], sfx: [['throb', 0, 0.5]] }); }
  // 208 You wake up at 3:12 in the morning.
  { const c = cody(620, 930, { sit: 1, face: 'shock', pose: 'stand' }); S(208, 208, { ...NIGHT, actors: [c], cam: cam(800, 600, 1.2), over: [{ k: 'clock', text: '3:12', at: 0.15, x: 1400, y: 300 }], tr: 'dip', sfx: [['tick', 0.15, 0.4]] }); }
  // 209 A dog is barking outside.
  const dg = (o = {}) => N('dog:rocket', 1100, 1010, 0.9, { face: 'angry', ...o });
  { const d = dg({ anim: 'bounce', face: { mouth: 0.6, brow: -0.5, ang: 0.4 } }); S(209, 209, { ...SN, actors: [d], cam: cam(1050, 800, 1.6), fx: [talkFx(1180, 780)], sfx: [['bark', 0.05, 0.55], ['bark', 0.45, 0.5]] }); }
  // 210 You hear every word.
  { const c = cody(620, 930, { sit: 1, face: 'stare' }); S(210, 210, { ...NIGHT, actors: [c], cam: CU(c, 2.6, { push: 1.1 }) }); }
  // 211 "Someone is walking near the gate."
  { const d = dg({ talk: true, face: 'focus' }); S(211, 211, { ...SN, actors: [d], cam: CU(d, 2.4), cap: { y: 220 } }); }
  // 212 You turn over.
  { const c = cody(620, 930, { sit: 1, face: { closed: true }, kf: [[0.3, { flip: 1, tilt: 0.25, d: 0.3 }]] }); S(212, 212, { ...NIGHT, actors: [c], cam: MS(c, 1.6), sfx: [['rustle', 0.3, 0.4]] }); }
  // 213 Then another voice comes.
  { const c = cody(620, 930, { sit: 1, face: { closed: true }, tilt: 0.25, flip: 1, kf: [[0.5, { face: 'stare' }]] }); S(213, 213, { ...NIGHT, actors: [c], cam: CU(c, 2.8) }); }
  // 214 A pigeon.  215 "There's a cat on the roof."
  { const p = N('bird:pigeon', 1560, 520, 0.8, { face: 'focus' }); S(214, 214, { ...NIGHT, actors: [p], cam: CU(p, 2.6), sfx: [['coo', 0.1, 0.45]] }); }
  { const p = N('bird:pigeon', 1560, 520, 0.8, { talk: true, face: 'worried' }); S(215, 215, { ...NIGHT, actors: [p], cam: CU(p, 3.0), cap: { y: 220 } }); }
  // 216 Then a rat.  217 "There's food in the kitchen."
  { const r = N('rodent:rat', 960, 980, 1.6, { face: 'focus' }); S(216, 216, { ...KN, actors: [r], cam: CU(r, 2.6, { dy: -20 }), sfx: [['squeak', 0.1, 0.45]] }); }
  { const r = N('rodent:rat', 960, 980, 1.6, { talk: true, face: 'happy' }); S(217, 217, { ...KN, actors: [r, P('bowl', 1250, 1000, 0.9)], cam: CU(r, 2.4), cap: { y: 220 } }); }
  // 218 Then three cockroaches.  219 "He's awake."
  const roaches = (o = {}) => [N('roach', 820, 700, 1.6, o), N('roach', 1000, 660, 1.8, o), N('roach', 1180, 720, 1.6, o)];
  { S(218, 218, { ...NIGHT, actors: roaches({ face: 'stare' }), cam: cam(1000, 690, 2.0, 1000, 690, 2.1), sfx: [['scuttle', 0.05, 0.5]] }); }
  { S(219, 219, { ...NIGHT, actors: roaches({ talk: true, face: 'smug' }), cam: cam(1000, 690, 2.3, 1000, 690, 2.5), cap: { y: 220 } }); }
  // 220 You sit up.
  { const c = cody(620, 930, { sit: 1, face: 'shock', kf: [[0, { y: 990, d: 0 }], [0.05, { y: 930, d: 0.3, e: 'back' }]] }); S(220, 220, { ...NIGHT, actors: [c], cam: MS(c, 1.7), sfx: [['whoosh', 0.05, 0.4]] }); }
  // 221 You cover your ears.
  { const c = cody(620, 930, { sit: 1, face: 'scared', pose: 'coverEars' }); S(221, 221, { ...NIGHT, actors: [c], cam: CU(c, 2.2) }); }
  // 222 But covering your ears does nothing.
  { const c = cody(620, 930, { sit: 1, face: 'worried', pose: 'coverEars', anim: 'shake' }); S(222, 222, { ...NIGHT, actors: [c], cam: MS(c, 1.5), fx: [{ k: 'voices', n: 10, sp: 0.6 }], sfx: [['chatter', 0, 0.45]] }); }
  // 223 The voices are inside your understanding now.
  { const c = cody(960, 1010, { face: 'scared', pose: 'headGrab', anim: 'tremble' }); S(223, 223, { bg: 'void', actors: [c], cam: CU(c, 1.9, { push: 1.15 }), fx: [{ k: 'voices', n: 14, sp: 0.5, a: 0.8 }, { k: 'waves', x: 960, y: 300, r: 900, sp: 0.5, a0: 0, a1: 6.3, c: '#9a7aff' }], sfx: [['chatter', 0, 0.5], ['drone', 0, 0.35]] }); }
  // 224 You hear the entire neighborhood.
  { S(224, 224, { ...SN, actors: [], cam: cam(960, 540, 1.0, 960, 540, 1.08), fx: [{ k: 'voices', n: 18, sp: 0.4 }], sfx: [['chatter', 0, 0.5]] }); }
  // 225-228 Every bird. Every dog. Every insect. Every animal.
  { S(225, 225, { ...SN, actors: [N('bird:crow', 500, 600, 0.8, { talk: true }), N('bird:sparrow', 960, 520, 0.8, { talk: true }), N('bird:pigeon', 1400, 620, 0.8, { talk: true, flip: 1 })], cam: cam(960, 560, 1.15), fx: [{ k: 'voices', n: 6, icons: ['🐦', '🐦', '🐦‍⬛', '🕊'], words: ['TWEET', 'CAW', 'COO', 'HEY!'] }], sfx: [['chirp', 0, 0.5], ['caw', 0.4, 0.4]] }); }
  { S(226, 226, { ...SN, actors: [N('dog:stray', 500, 1010, 0.8, { face: { mouth: 0.6 } }), N('dog:grey', 960, 1010, 0.9, { face: { mouth: 0.5 } }), N('dog:rocket', 1420, 1010, 0.85, { face: { mouth: 0.6 } })], cam: cam(960, 760, 1.3), fx: [{ k: 'voices', n: 6, icons: ['🐕'], words: ['WOOF', 'BARK', 'HEY!', 'GATE!'] }], sfx: [['bark', 0, 0.5], ['bark', 0.3, 0.45], ['bark', 0.6, 0.45]] }); }
  { S(227, 227, { ...SN, actors: [N('fly', 600, 500, 2), N('bee', 960, 600, 2), N('mosquito', 1300, 450, 2), N('ant', 960, 950, 2)], cam: cam(960, 600, 1.2), fx: [{ k: 'voices', n: 6, icons: ['🪰', '🐝', '🦟', '🐜'], words: ['BZZ', 'HUMAN!', 'MINE', 'LIGHT'] }], sfx: [['buzz', 0, 0.45]] }); }
  { S(228, 228, { bg: 'void', actors: [N('cat:black', 480, 1000, 0.8, { talk: true }), N('dog:biscuit', 800, 1000, 0.8, { talk: true }), N('rodent:rat', 1100, 1000, 1.4, { talk: true }), N('bird:crow', 1400, 700, 0.8, { talk: true }), N('squirrel', 1650, 1000, 0.8, { talk: true })], cam: cam(1060, 720, 1.2), fx: [{ k: 'voices', n: 12, sp: 0.7 }], sfx: [['chatter', 0, 0.55]] }); }
  // 229 And they never stop talking.
  { const c = cody(960, 1010, { face: 'scream', pose: 'coverEars', anim: 'shake' }); S(229, 229, { bg: 'void', actors: [c], cam: CU(c, 2.0, { push: 1.2, shake: 0.5 }), fx: [{ k: 'voices', n: 18, sp: 0.9 }, { k: 'speed', a: 0.35 }], sfx: [['chatter', 0, 0.65]] }); }
  // 230 You go downstairs.  231 Biscuit follows.
  { const c = cody(1500, 1010, { face: 'tired', kf: [[0, { walk: [1150], d: 1.2 }]] }); S(230, 230, { ...KN, actors: [c], cam: cam(1200, 600, 1.15), sfx: [['steps', 0, 0.35]] }); }
  const bisN = (o = {}) => N('dog:biscuit', 700, 1010, 0.95, o);
  { const b = bisN({ opt: { pose: 'walk' }, kf: [[0, { x: 200, d: 0 }], [0, { walk: [700], d: 1 }], [0.85, { set: { pose: 'sit' } }]] }); S(231, 231, { ...KN, actors: [b, cody(1150, 1010, { face: 'tired' })], cam: cam(900, 640, 1.2) }); }
  // 232 "You're awake early."
  { const b = bisN({ talk: true, face: 'happy' }); S(232, 232, { ...KN, actors: [b], cam: CU(b, 2.4), cap: { x: 1250, y: 220 } }); }
  // 233 You say nothing.
  { const c = cody(1150, 1010, { face: 'tired' }); S(233, 233, { ...KN, actors: [c], cam: CU(c, 2.5) }); }
  // 234 He continues.  235 "Actually, I need to discuss something."
  { const b = bisN({ face: { brow: 0.4 } }); S(234, 234, { ...KN, actors: [b, cody(1150, 1010, { face: 'tired' })], cam: TWO(b, cody(1150, 1010), 1.3) }); }
  { const b = bisN({ talk: true, face: 'focus' }); S(235, 235, { ...KN, actors: [b], cam: CU(b, 2.6), cap: { x: 1250, y: 220 } }); }
  // 236 You close your eyes.  237 "Not now."
  { const c = cody(1150, 1010, { face: { closed: true, brow: -0.3 } }); S(236, 236, { ...KN, actors: [c], cam: CU(c, 2.6, { push: 1.1 }) }); }
  { const c = cody(1150, 1010, { face: { brow: -0.5, ang: 0.3, lid: 0.5 }, talk: true }); S(237, 237, { ...KN, actors: [c], cam: CU(c, 2.8) }); }
  // 238 "Your food portions are unacceptable."
  { const b = bisN({ talk: true, face: 'annoyed' }); S(238, 238, { ...KN, actors: [b], cam: CU(b, 2.5), cap: { x: 1250, y: 220 } }); }
  // 239 You walk away.
  { const c = cody(1150, 1010, { face: 'tired', flip: 1, kf: [[0.1, { walk: [1900], d: 1.4 }]] }); S(239, 239, { ...KN, actors: [bisN({ face: 'confused' }), c], cam: cam(1100, 640, 1.15), sfx: [['steps', 0.1, 0.35]] }); }
  // 240 For the first time, you wish he would stop speaking.
  { const c = cody(960, 1010, { face: 'sad' }); S(240, 240, { ...KN, actors: [c], cam: CU(c, 2.2, { push: 1.12 }), dark: 0.25, sfx: [['drone', 0, 0.35]] }); }
  // 241 The next morning, things get worse.
  { S(241, 241, { bg: 'schoolExt', actors: [cody(960, 1050, { s: 0.5, face: 'tired', kf: [[0, { walk: [1000], d: 2 }]] })], cam: cam(960, 500, 1.05, 960, 520, 1.12), grade: { c: '#5a5a8a', a: 0.4, mode: 'multiply' }, tr: 'dip', sfx: [['bell', 0.2, 0.3]] }); }
  // 242 You walk into Ifventure High School.
  { const c = cody(300, 1010, { face: 'tired', kf: [[0, { walk: [900], d: 1.6 }]] }); S(242, 242, { bg: 'hallway', actors: [c], cam: cam(700, 600, 1.15, 800, 600, 1.2), sfx: [['steps', 0, 0.35], ['crowd', 0, 0.2]] }); }
  // 243 Every animal has something to say.
  { S(243, 243, { bg: 'classroom', actors: [N('fly', 700, 300, 1.6), N('spider', 1700, 200, 1.4), N('rodent:mouse', 400, 1000, 1.4), P('backpack', 1300, 1010, 0.8), A('cody', 960, 1040, 0.6, { face: 'worried' })], cam: wide(1.0, 1.06), fx: [{ k: 'voices', n: 8, words: ['TOO BRIGHT', 'MY WEB!', 'UNFAIR', 'LAWYER', 'BZZ'], icons: ['🪰', '🕷', '🐭', '🐹', '🪰'] }], sfx: [['chatter', 0, 0.4]] }); }
  // 244 A fly complains about the classroom lights.
  { const f = N('fly', 960, 520, 3, { anim: 'chew', face: 'annoyed', kf: [[0, { x: 900, d: 0.8 }], [0.5, { x: 1020, d: 0.8 }]] }); S(244, 244, { bg: 'classroom', blur: 6, actors: [f], cam: cam(960, 500, 1.2), fx: [{ k: 'glowSpot', x: 960, y: 0, r: 500, a: 0.6 }], sfx: [['buzz', 0, 0.45]] }); }
  // 245 A spider complains about the cleaning staff.
  { const sp = N('spider', 960, 420, 3, { anim: 'chew', face: 'mad' }); S(245, 245, { bg: 'classroom', blur: 6, actors: [sp], cam: cam(960, 480, 1.2), sfx: [['grumble', 0.1, 0.3]] }); }
  // 246 A mouse complains about the principal.
  { const m = N('rodent:mouse', 960, 900, 3, { anim: 'chew', face: 'angry' }); S(246, 246, { bg: 'hallway', blur: 6, actors: [m], cam: cam(960, 700, 1.2), sfx: [['squeak', 0.1, 0.45]] }); }
  // 247 A hamster in someone's backpack requests legal representation.
  { const b = P('backpack', 960, 1010, 2.2, { opt: { face: { mouth: 0.3 } }, anim: 'chew' }); S(247, 247, { bg: 'classroom', blur: 6, actors: [b], cam: cam(960, 620, 1.15), over: [{ k: 'icons', items: [{ icon: '⚖', label: 'LAWYER', x: 1520, y: 300, at: 'w:legal' }] }], cap: { x: 700, y: 200 }, sfx: [['squeak', 0.1, 0.4], ['gavel', 'w:legal', 0.5]] }); }
  // 248 You try to concentrate.
  { const c = A('cody', 1500, 1040, 0.58, { face: { brow: -0.4, ang: 0.3, sweat: 1 } }); S(248, 248, { bg: 'classDesks', actors: [A('mateC', 400, 1040, 0.55), A('mateB', 960, 1040, 0.55), c], cam: CU(c, 2.3) }); }
  // 249 But the voices keep coming.
  { const c = A('cody', 1500, 1040, 0.58, { face: 'scared', pose: 'headGrab', anim: 'tremble' }); S(249, 249, { bg: 'classDesks', actors: [A('mateC', 400, 1040, 0.55), A('mateB', 960, 1040, 0.55), c], cam: cam(1300, 600, 1.4, 1350, 600, 1.5), fx: [{ k: 'voices', n: 10, sp: 0.7 }], sfx: [['chatter', 0, 0.45]] }); }
  // 250 During lunch, your best friend, Noah, notices.
  const CF = { bg: 'cafeteria', bgo: { table: 1 } };
  const noah = (o = {}) => A('noah', 1250, 1040, 0.6, { face: 'worried', ...o });
  const codyL = (o = {}) => A('cody', 700, 1040, 0.6, { face: 'sad', arms: [[0.3, -1.25], [0.3, -1.25]], ...o });
  const tbl = () => P('table', 960, 1170, 1.2, { z: 5, opt: { w: 1500, c: '#d8b088' } });
  { const n = noah(); S(250, 250, { ...CF, actors: [codyL(), n, tbl(), P('tray', 700, 790, 0.9, { z: 6 }), P('tray', 1250, 790, 0.9, { z: 6 })], cam: cam(960, 620, 1.15, 1000, 620, 1.2), over: [{ k: 'name', text: 'NOAH', x: 1250, y: 370, at: 'w:noah', c: '#7ae0a0' }], tr: 'dip', sfx: [['crowd', 0, 0.25]] }); }
  // 251 He is usually cheerful.
  { const n = noah({ face: 'grin', anim: 'bounce', pose: 'cheer' }); S(251, 251, { bg: 'park', actors: [n], cam: MS(n, 1.6), over: [{ k: 'memory', at: 0 }], cap: { y: 220 } }); }
  // 252 Today, he watches you push food around.
  { const c = codyL({ face: { lid: 0.5, brow: 0.2, ang: -0.3 }, anim: 'gesture' }); S(252, 252, { ...CF, actors: [c, tbl(), P('tray', 700, 790, 0.9, { z: 6 })], cam: CU(c, 2.1, { dy: 60 }), sfx: [['scrape', 0.2, 0.3]] }); }
  // 253 "Are you okay?"
  { const n = noah({ talk: true }); S(253, 253, { ...CF, actors: [n, tbl()], cam: CU(n, 2.2), cap: { x: 700, y: 220 } }); }
  // 254 You nod.
  { const c = codyL({ anim: 'nod' }); S(254, 254, { ...CF, actors: [c, tbl()], cam: CU(c, 2.3) }); }
  // 255 A pigeon lands beside your table.
  const pg = (o = {}) => N('bird:pigeon', 960, 800, 0.8, { z: 7, face: 'focus', ...o });
  { const p = pg({ opt: { pose: 'fly' }, kf: [[0, { x: 960, y: 200, d: 0 }], [0.05, { y: 800, d: 0.8, e: 'out' }], [0.5, { set: { pose: 'stand' } }]] }); S(255, 255, { ...CF, actors: [codyL({ face: 'surprised' }), noah({ face: 'surprised' }), tbl(), p], cam: cam(960, 640, 1.2), sfx: [['flap', 0.05, 0.5]] }); }
  // 256 "Your friend is hiding something."
  { const p = pg({ talk: true, face: 'smug' }); S(256, 256, { ...CF, actors: [tbl(), p], cam: CU(p, 2.6, { dy: 20 }), cap: { y: 220 } }); }
  // 257 You look at Noah.  258 "What?"
  { const c = codyL({ face: 'stare' }); S(257, 257, { ...CF, actors: [c, tbl()], cam: CU(c, 2.4) }); }
  { const c = codyL({ face: 'confused', talk: true }); S(258, 258, { ...CF, actors: [c, tbl()], cam: CU(c, 2.6) }); }
  // 259 The pigeon points its beak toward him.
  { const p = pg({ face: 'focus', kf: [[0.3, { rot: 0.25, d: 0.3 }]] }); S(259, 259, { ...CF, actors: [noah({ face: 'scared' }), tbl(), p], cam: cam(1100, 620, 1.5), sfx: [['sting', 0.3, 0.35]] }); }
  // 260 "He's been telling people about your conversations."
  { const p = pg({ talk: true, face: 'determined' }); S(260, 260, { ...CF, actors: [tbl(), p], cam: CU(p, 2.6), cap: { y: 220 } }); }
  // 261 You stare at Noah.  262 He puts his fork down.
  { const c = codyL({ face: { brow: -0.4, ang: 0.3, eye: 1.1 } }); S(261, 261, { ...CF, actors: [c, tbl()], cam: CU(c, 2.6, { push: 1.1 }) }); }
  { const n = noah({ face: 'scared', arms: [[0.3, -1.25], [0.3, -1.25]], opt: { hold: { R: 'fork' } }, kf: [[0.3, { arms: [[0.3, -1.25], [0.2, -0.4]], pd: 0.4 }]] }); S(262, 262, { ...CF, actors: [n, tbl()], cam: CU(n, 2.0, { dy: 60 }), sfx: [['clink', 0.5, 0.45]] }); }
  // 263 You ask him about it.  264 He admits everything.
  { const c = codyL({ face: 'mad', anim: 'gesture', arms: [[0.14, 0.08], [1.4, 1.5]] }), n = noah({ face: 'scared' }); S(263, 263, { ...CF, actors: [c, n, tbl()], cam: TWO(c, n, 1.35) }); }
  { const n = noah({ face: 'sad', anim: 'nod' }); S(264, 264, { ...CF, actors: [n, tbl()], cam: CU(n, 2.3) }); }
  // 265 He has been recording your private animal conversations.  266 He wants more followers.
  { S(265, 265, { ...CF, blur: 8, actors: [], over: [{ k: 'phone', x: 960, y: 520, from: 0, to: 230000, d: 2.5, scene: 'park', rec: true, title: '@noah.films' }], cap: { y: 120 }, sfx: [['shutter', 0.1, 0.4]] }); }
  { const n = noah({ face: { brow: 0.4, ang: -0.3, lid: 0.3, sweat: 1 }, pose: 'shrug' }); S(266, 266, { ...CF, actors: [n, tbl()], cam: CU(n, 2.2), over: [{ k: 'views', from: 1200, to: 98000, d: 1.4, label: 'FOLLOWERS', x: 560, y: 340, size: 110 }], cap: { x: 560, y: 610 } }); }
  // 267 You leave before lunch ends.
  { const c = codyL({ face: 'angry', arms: [[0.14, 0.08], [0.14, 0.08]], z: 6, kf: [[0, { walk: [-300], d: 1.5 }]] }); S(267, 267, { ...CF, actors: [tbl(), c, noah({ face: 'sad' })], cam: cam(900, 620, 1.1), sfx: [['steps', 0, 0.4]] }); }
  // 268 That afternoon, your mother asks about school.
  const KE = { bg: 'kitchen', bgo: { eve: 1 } };
  { const g = A('grace', 1300, 1000, 0.6, { face: 'worried', anim: 'gesture' }), c = cody(760, 1010, { face: 'tired' }); S(268, 268, { ...KE, actors: [c, g], cam: TWO(c, g, 1.25), tr: 'dip' }); }
  // 269 You don't answer.
  { const c = cody(760, 1010, { face: { look: [0, 1], lid: 0.4 }, tilt: 0.12 }); S(269, 269, { ...KE, actors: [c], cam: CU(c, 2.4) }); }
  // 270 Biscuit sits beside the kitchen door.  271 "Your mother is worried."
  { const b = N('dog:biscuit', 260, 1010, 0.9, { face: 'sad' }); S(270, 270, { ...KE, actors: [b], cam: CU(b, 2.0, { dy: 40 }) }); }
  { const b = N('dog:biscuit', 260, 1010, 0.9, { face: 'sad', talk: true }); S(271, 271, { ...KE, actors: [b], cam: CU(b, 2.5), cap: { x: 900, y: 220 } }); }
  // 272 You already know.  273 You can hear it in her voice.
  { const c = cody(760, 1010, { face: 'sad' }); S(272, 272, { ...KE, actors: [c], cam: CU(c, 2.5) }); }
  { const g = A('grace', 1300, 1000, 0.6, { face: { brow: 0.6, ang: -0.5, lid: 0.2 } }); S(273, 273, { ...KE, actors: [g], cam: CU(g, 2.2), fx: [talkFx(1300, 380)] }); }
  // 274 You just cannot handle another conversation.
  { const c = cody(760, 1010, { pose: 'facepalm', face: 'tired' }); S(274, 274, { ...KE, actors: [c], cam: MS(c, 1.8), sfx: [['sigh', 0.2, 0.4]] }); }
  // 275 By the end of the week, you stop visiting Ifventure Park.
  { S(275, 275, { bg: 'park', actors: [P('bench', 1150, 1000, 1)], cam: cam(960, 540, 1.05, 960, 540, 1.1), grade: { c: '#4a4a7a', a: 0.5, mode: 'multiply' }, over: [lab('END OF THE WEEK', '📅', '#a8a8c8')], cap: { y: 300 }, fx: [{ k: 'leaves', n: 8 }], tr: 'dip', sfx: [['wind', 0, 0.35]] }); }
  // 276 You stop answering interviews.  277 You stop picking up calls.
  { S(276, 276, { bg: 'bedroom', blur: 8, actors: [], over: [{ k: 'calls', items: [{ label: 'TV NETWORK', icon: '📺', c: '#e05a5a', sub: 'Declined', at: 0 }, { label: 'NEWS PODCAST', icon: '🎙', c: '#e05a5a', sub: 'Declined', at: 0.4 }] }], cap: { x: 640, y: 300 }, sfx: [['decline', 0.1, 0.4], ['decline', 0.5, 0.4]] }); }
  { const c = cody(500, 930, { sit: 1, flip: 1, face: 'sad' }); S(277, 277, { bg: 'bedroom', actors: [c, P('phone', 900, 700, 0.8, { opt: { call: true }, anim: 'shake' })], cam: cam(700, 640, 1.35), grade: { c: '#4a4a7a', a: 0.3, mode: 'multiply' }, fx: [{ k: 'shock', x: 900, y: 620, s: 0.4 }], sfx: [['buzzphone', 0, 0.45]] }); }
  // 278 Even Lily starts noticing.
  { const l = A('lily', 1350, 1010, 0.6, { face: 'worried' }); S(278, 278, { bg: 'hallDoor', actors: [l], cam: CU(l, 2.0, { dy: 40 }) }); }
  // 279 She brings you a small stuffed rabbit.
  { const l = A('lily', 1100, 1010, 0.6, { face: 'happy', pose: 'hug', opt: { hold: { R: ['a:rabbitToy', { as: 0.5, y: 60 }] } } }); S(279, 279, { bg: 'bedroom', actors: [cody(500, 930, { sit: 1, face: 'tired' }), l], cam: cam(860, 640, 1.3), sfx: [['squeak', 0.4, 0.25]] }); }
  // 280 She places it beside your bed.
  { S(280, 280, { bg: 'bedroom', actors: [N('rabbitToy', 950, 700, 0.6)], cam: cam(950, 620, 2.0, 950, 620, 2.1), fx: [{ k: 'sparkle', x: 950, y: 600, r: 120, n: 5 }] }); }
  // 281 "Maybe this one won't talk."
  { const l = A('lily', 1150, 1010, 0.6, { face: 'happy', talk: true }); S(281, 281, { bg: 'bedroom', actors: [l], cam: CU(l, 2.2), cap: { x: 600, y: 220 } }); }
  // 282 You smile.
  { const c = cody(500, 930, { sit: 1, face: 'happy' }); S(282, 282, { bg: 'bedroom', actors: [c], cam: CU(c, 2.4) }); }
  // 283 Then the rabbit falls off the bed.
  { const r = N('rabbitToy', 950, 700, 0.6, { kf: [[0.3, { x: 1010, y: 860, rot: 1.4, d: 0.35, e: 'in' }]] }); S(283, 283, { bg: 'bedroom', actors: [r], cam: cam(980, 720, 1.8), sfx: [['thud', 0.65, 0.4]] }); }
  // 284 You hear nothing.  285 For once, nothing.  286 You almost laugh.
  { const c = cody(500, 930, { sit: 1, face: { brow: 0.4, eye: 1.1 } }); S(284, 284, { bg: 'bedroom', actors: [c], cam: CU(c, 2.6, { push: 1.1 }) }); }
  { const c = cody(500, 930, { sit: 1, face: 'calm' }); S(285, 285, { bg: 'bedroom', actors: [c], cam: MS(c, 1.6), fx: [{ k: 'glowSpot', x: 500, y: 500, r: 500, a: 0.3 }, { k: 'dust', n: 30 }] }); }
  { const c = cody(500, 930, { sit: 1, face: 'grin', anim: 'sob' }); S(286, 286, { bg: 'bedroom', actors: [c], cam: CU(c, 2.3), sfx: [['chuckle', 0.1, 0.35]] }); }
  // 287 But the next morning, you discover another problem.
  { S(287, 287, { bg: 'street', actors: [cody(960, 1010, { face: 'tired' })], cam: cam(960, 560, 1.05), tr: 'dip', sfx: [['birds', 0, 0.3]] }); }
  // 288 Animals don't understand personal boundaries.
  const crowdA = (o = {}) => [N('squirrel', 420, 1000, 0.8, o), N('bird:crow', 640, 760, 0.7, o), N('dog:stray', 1300, 1010, 0.85, o), N('cat:black', 1560, 1000, 0.8, o), N('bird:pigeon', 1200, 520, 0.6, { ...o, flip: 1 })];
  { S(288, 288, { bg: 'street', actors: [cody(960, 1010, { face: 'worried', pose: 'shrug' }), ...crowdA({ face: 'stare' })], cam: cam(960, 600, 1.05, 960, 600, 1.12) }); }
  // 289 A squirrel follows you to school.
  { S(289, 289, { bg: 'schoolExt', actors: [cody(700, 1050, { s: 0.5, kf: [[0, { walk: [1000], d: 1.6 }]] }), N('squirrel', 380, 1050, 0.6, { kf: [[0, { x: 700, d: 1.6 }]], anim: 'bounce' })], cam: cam(800, 700, 1.4) }); }
  // 290 A crow waits outside your bedroom.
  { S(290, 290, { bg: 'street', actors: [N('bird:crow', 640, 500, 0.42, { face: 'stare', anim: 'bounce' })], cam: cam(620, 450, 2.3, 630, 455, 2.5), sfx: [['caw', 0.2, 0.45]] }); }
  // 291 A neighborhood dog begins sleeping outside your gate.
  { S(291, 291, { bg: 'street', actors: [N('dog:stray', 600, 752, 0.42, { opt: { pose: 'lie' }, face: { closed: true } })], cam: cam(640, 640, 2.0, 640, 650, 2.15), fx: [{ k: 'zzz', x: 680, y: 660 }], sfx: [['snore', 0.1, 0.35]] }); }
  // 292 They all want something.
  { S(292, 292, { bg: 'street', actors: [cody(960, 1010, { face: 'worried' }), ...crowdA({ face: { brow: 0.6, ang: -0.4, eye: 1.25 } })], cam: cam(960, 600, 1.12, 960, 600, 1.2) }); }
  // 293-296 Food. Help. Attention. Protection.
  { const off = (l) => h.LS[l] - h.LS[293] + 0.05; S(293, 296, { bg: 'void', actors: crowdA({ face: { brow: 0.6, ang: -0.4, eye: 1.3 } }), cam: cam(960, 600, 1.0, 960, 600, 1.12), noCaps: true, over: [{ k: 'words', items: [['FOOD.', off(293)], ['HELP.', off(294)], ['ATTENTION.', off(295)], ['PROTECTION.', off(296)]], y: 200, dy: 120, size: 100 }], sfx: [['pop', 'L294', 0.4], ['pop', 'L295', 0.4], ['pop', 'L296', 0.4], ['pop', 0.02, 0.4]] }); }
  // 297 You cannot give everyone everything.
  { const c = cody(960, 1010, { face: 'worried', pose: 'headGrab' }); S(297, 297, { bg: 'street', actors: [c, ...crowdA({ face: 'sad' })], cam: CU(c, 1.8, { push: 1.1 }) }); }
  // 298 And they don't understand why.
  { S(298, 298, { bg: 'street', actors: crowdA({ face: 'confused' }), cam: cam(960, 700, 1.1, 960, 700, 1.15), sfx: [['whimper', 0.2, 0.35]] }); }
}
