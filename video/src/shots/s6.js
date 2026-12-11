// Lines 299-394: Milo at the clinic, the secrets animals keep, Noah at the fountain, Lily's drawing, "Small things still count, Cody."
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const lab = (text, icon, c) => ({ k: 'label', text, icon, c, at: 0, dur: 2.6 });
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const talkFx = (x, y) => ({ k: 'waves', x, y, r: 160, sp: 1.2, a0: -0.7, a1: 0.7 });
  const whisper = (n = 8, a = 0.7) => ({ k: 'voices', n, sp: 0.35, a, words: ['...', 'shh', 'secret', '...', "don't tell"], icons: ['🐕', '🐈', '🦜', '🐎'] });

  // ---- Ifventure Animal Clinic ----
  const CL = { bg: 'clinic' };
  const cage = (x = 1350, y = 1010, s = 0.9) => [P('cageBack', x, y, s, { z: 1 }), P('cageFront', x, y, s, { z: 3 })];
  const milo = (o = {}) => N('dog:milo', 1350, 990, 0.68, { z: 2, face: 'sad', ...o });
  const rachel = (o = {}) => A('rachel', 900, 1010, 0.6, { z: 4, face: 'sad', ...o });
  const codyC = (o = {}) => cody(480, 1010, { z: 4, ...o });
  // 299 One afternoon, you visit the Ifventure Animal Clinic.
  { S(299, 299, { bg: 'clinicExt', actors: [cody(300, 1010, { face: 'tired', kf: [[0, { walk: [1300], d: 2.6 }]] })], cam: cam(900, 560, 1.05, 1000, 560, 1.1), tr: 'dip', sfx: [['steps', 0, 0.35], ['birds', 0, 0.25]] }); }
  // 300 A small dog is sitting in a cage.  301 His name is Milo.
  { S(300, 300, { ...CL, actors: [...cage(), milo()], cam: cam(1350, 820, 1.7, 1350, 830, 1.85), sfx: [['whimper', 0.3, 0.3]] }); }
  { const m = milo({ face: { brow: 0.6, ang: -0.4, eye: 1.1 } }); S(301, 301, { ...CL, actors: [...cage(), m], cam: CU(m, 2.6), over: [{ k: 'name', text: 'MILO', x: 1240, y: 330, at: 'w:milo', c: '#7ab8ff' }] }); }
  // 302 He belongs to a family moving away.  303 They cannot take him.
  { S(302, 302, { bg: 'street', actors: [P('car', 1300, 1000, 0.8, { opt: {} }), P('furniture', 820, 1000, 0.7)], cam: cam(1060, 700, 1.25, 1100, 700, 1.3), over: [{ k: 'memory', at: 0 }], sfx: [['scrape', 0.2, 0.25]] }); }
  { const m = milo({ face: 'cry' }); S(303, 303, { ...CL, actors: [...cage(), m], cam: CU(m, 2.4, { push: 1.12 }), dark: 0.2, sfx: [['whimper', 0.2, 0.35]] }); }
  // 304 Milo looks at you.  305 "Please tell them I'll behave."
  { const m = milo({ face: { brow: 0.7, ang: -0.5, eye: 1.2, look: [-1, 0] } }); S(304, 304, { ...CL, actors: [codyC({ face: 'stare' }), ...cage(), m], cam: cam(950, 720, 1.25) }); }
  { const m = milo({ talk: true, face: { brow: 0.7, ang: -0.55, eye: 1.15, tear: 1 } }); S(305, 305, { ...CL, actors: [...cage(), m], cam: CU(m, 2.8) }); }
  // 306 You stop walking.
  { const c = codyC({ face: 'shock', kf: [[0, { x: 380, d: 0 }], [0, { walk: [480], d: 0.5 }]] }); S(306, 306, { ...CL, actors: [c], cam: MS(c, 1.8), sfx: [['sting', 0.5, 0.3]] }); }
  // 307 His owner, a woman named Rachel, stands nearby.
  { const r = rachel({ face: 'worried' }); S(307, 307, { ...CL, actors: [r, ...cage(), milo()], cam: cam(1100, 640, 1.3), over: [{ k: 'name', text: 'RACHEL', x: 900, y: 300, at: 'w:rachel', c: '#ff9ac0' }] }); }
  // 308 You know what you should do.
  { const c = codyC({ face: 'determined' }); S(308, 308, { ...CL, actors: [c], cam: CU(c, 2.3) }); }
  // 309 But you also know you cannot take another animal home.  310 You already have Biscuit.  311 ...too many voices.
  { const c = codyC({ face: 'worried', pose: 'thinkR' }); S(309, 309, { ...CL, actors: [c], cam: CU(c, 2.1, { push: 1.1 }) }); }
  { const b = N('dog:biscuit', 960, 1010, 0.9, { face: 'smug', anim: 'chew' }); S(310, 310, { bg: 'kitchen', actors: [b], cam: CU(b, 2.2), over: [{ k: 'memory', at: 0 }] }); }
  { const c = codyC({ face: 'tired', pose: 'headGrab' }); S(311, 311, { ...CL, actors: [c], cam: CU(c, 2.0), fx: [{ k: 'voices', n: 9, sp: 0.6 }], sfx: [['chatter', 0, 0.35]] }); }
  // 312 You tell Rachel what Milo said.
  { const c = codyC({ x: 620, face: 'sad', talk: true, anim: 'gesture' }), r = rachel({ face: 'surprised' }); S(312, 312, { ...CL, actors: [c, r, ...cage(), milo()], cam: TWO(c, r, 1.4) }); }
  // 313 She kneels beside the cage.  314 She holds his face.  315 She starts crying.
  { const r = rachel({ x: 1060, face: 'sad', kf: [[0.1, { kneel: 1, d: 0.6 }]] }); S(313, 313, { ...CL, actors: [r, ...cage(), milo({ face: 'stare' })], cam: cam(1200, 760, 1.6) }); }
  { const r = rachel({ x: 1060, kneel: 1, face: 'sad', pose: 'reachR', z: 4 }); S(314, 314, { ...CL, actors: [r, ...cage(), milo({ face: 'love' })], cam: cam(1220, 760, 2.0, 1230, 770, 2.15), fx: [{ k: 'hearts', x: 1350, y: 700, n: 4 }] }); }
  { const r = rachel({ x: 1060, kneel: 1, face: 'cry', anim: 'sob' }); S(315, 315, { ...CL, actors: [r, ...cage(), milo({ face: 'sad' })], cam: CU(r, 2.3, { dx: 120 }), sfx: [['sob', 0.1, 0.3]] }); }
  // 316 And you walk outside.  317 You sit beside the building.  318 You stare at your shoes.
  { const c = codyC({ face: 'sad', flip: 1, kf: [[0, { walk: [-200], d: 1.4 }]] }); S(316, 316, { ...CL, actors: [rachel({ x: 1060, kneel: 1, face: 'cry' }), ...cage(), milo(), c], cam: cam(800, 620, 1.1), sfx: [['steps', 0, 0.3], ['door', 0.9, 0.3]] }); }
  const sitOut = (o = {}) => cody(700, 880, { sit: 2, pose: 'knees', face: 'sad', ...o });
  { const c = sitOut(); S(317, 317, { bg: 'clinicExt', actors: [c], cam: cam(820, 640, 1.2, 820, 650, 1.28), grade: { c: '#5a4a8a', a: 0.3, mode: 'multiply' } }); }
  { const c = sitOut({ face: { look: [0, 1], lid: 0.45, brow: 0.3, ang: -0.3 } }); S(318, 318, { bg: 'clinicExt', actors: [c], cam: CU(c, 1.6, { dy: 260 }), grade: { c: '#5a4a8a', a: 0.3, mode: 'multiply' } }); }
  // 319 For the first time, understanding animals feels like a punishment.
  { const c = sitOut({ face: 'cry' }); S(319, 319, { bg: 'clinicExt', actors: [c], cam: CU(c, 2.3, { push: 1.15 }), dark: 0.3, grade: { c: '#3a2a6a', a: 0.45, mode: 'multiply' }, fx: [{ k: 'rain', n: 60, a: 0.25 }], sfx: [['drone', 0, 0.3]] }); }

  // ---- the secrets animals keep ----
  // 320 Then comes the worst part.
  { const c = cody(960, 1010, { face: { brow: 0.5, ang: -0.4, eye: 1.15 } }); S(320, 320, { bg: 'void', actors: [c], cam: CU(c, 2.0, { push: 1.15 }), tr: 'dip', sfx: [['drone', 0, 0.45]] }); }
  // 321 You discover that animals know things about people.  322 Things people never tell anyone.
  const knowers = (o = {}) => [N('dog:grey', 480, 1010, 0.85, o), N('cat:orange', 820, 1000, 0.8, o), N('bird:parrot', 1150, 820, 0.8, o), N('horse', 1520, 1010, 0.62, o)];
  { S(321, 321, { bg: 'void', actors: knowers({ face: { lid: 0.35, brow: -0.1 } }), cam: cam(1000, 700, 1.1, 1000, 690, 1.18), fx: [whisper(8)], sfx: [['whisper', 0, 0.35]] }); }
  { const c = cody(960, 1010, { face: 'worried' }); S(322, 322, { bg: 'void', actors: [c], cam: CU(c, 2.2), fx: [whisper(12, 0.85)], sfx: [['whisper', 0, 0.4]] }); }
  // 323 A dog knows when its owner cries at night.
  { S(323, 323, { bg: 'bedroom', bgo: { night: 1 }, actors: [A('helen', 520, 865, 0.6, { sit: 1, face: 'cry', anim: 'sob' }), N('dog:grey', 1000, 1010, 0.8, { face: 'sad', flip: 1 })], cam: cam(760, 680, 1.3), grade: { c: '#2a2a6a', a: 0.35, mode: 'multiply' }, sfx: [['sob', 0.1, 0.25]] }); }
  // 324 A cat knows which family member gets shouted at.
  { S(324, 324, { bg: 'livingroom', blur: 5, actors: [A('owner', 700, 960, 0.56, { face: 'angry', pose: 'pointR', anim: 'gesture' }), A('kidA', 1050, 960, 0.56, { face: 'sad' }), N('cat:orange', 1500, 1040, 1.1, { face: { lid: 0.3, look: [-1, 0] }, z: 6 })], cam: cam(1150, 700, 1.25), fx: [{ k: 'shock', x: 760, y: 380, s: 0.6 }], sfx: [['thud', 0.3, 0.2]] }); }
  // 325 A parrot remembers every argument in its home.
  { const p = N('bird:parrot', 1000, 900, 1.0, { face: 'stare', anim: 'bounce' }); S(325, 325, { bg: 'livingroom', blur: 4, actors: [P('stand', 1000, 1010, 1), p], cam: CU(p, 1.9, { dy: 40 }), fx: [{ k: 'voices', n: 7, sp: 0.5, words: ['"NOT AGAIN!"', '"FINE!"', '*SLAM*', '"WHY?"'], icons: ['🦜'] }], sfx: [['squawk', 0.2, 0.35]] }); }
  // 326 A horse remembers the person who hurt it.
  { const hz = N('horse', 1000, 1010, 0.9, { face: 'sad' }); S(326, 326, { bg: 'yard', actors: [hz], cam: CU(hz, 1.8, { push: 1.1 }), grade: { c: '#3a2a5a', a: 0.4, mode: 'multiply' }, sfx: [['neigh', 0.2, 0.25]] }); }
  // 327 And now, they tell YOU.
  { const c = cody(960, 1010, { face: 'shock' }); S(327, 327, { bg: 'void', actors: [c, ...knowers({ face: 'stare' }).map((a, i) => ({ ...a, x: [260, 560, 1380, 1680][i], s: a.s * 0.8 }))], cam: cam(960, 640, 1.05, 960, 600, 1.2), over: [{ k: 'bigtext', text: 'YOU', x: 960, y: 230, at: 'w:you', size: 170, c: '#ffd84a' }], sfx: [['boom', 'w:you', 0.4]] }); }
  // 328 You start hearing stories you cannot forget.
  { const c = cody(620, 880, { sit: 1, face: 'stare' }); S(328, 328, { bg: 'bedroom', bgo: { night: 1 }, actors: [c], cam: MS(c, 1.6, { push: 1.1 }), grade: { c: '#2a2a6a', a: 0.3, mode: 'multiply' }, fx: [whisper(10)], sfx: [['whisper', 0, 0.35]] }); }
  // 329 A dog asks you to check on an elderly man.
  { const d = N('dog:grey', 800, 1010, 0.85, { talk: true, face: 'worried' }); S(329, 329, { bg: 'street', actors: [A('elder', 1450, 760, 0.34, { face: 'tired', pose: 'relax' }), d, cody(1150, 1010, { face: 'worried' })], cam: cam(1050, 680, 1.25) }); }
  // 330 A crow tells you a little girl has been crying.
  { const cr = N('bird:crow', 1300, 660, 0.7, { talk: true, face: 'sad' }); S(330, 330, { bg: 'park', actors: [A('cryGirl', 1180, 760, 0.42, { sit: 1, face: 'cry', anim: 'sob' }), cr, cody(620, 1010, { face: 'sad' })], cam: cam(1000, 640, 1.3), sfx: [['caw', 0.1, 0.3]] }); }
  // 331 A stray cat tells you someone has been sleeping outside.
  { const ct = N('cat:stray', 1100, 1010, 0.85, { talk: true, face: 'worried' }); S(331, 331, { bg: 'alley', actors: [A('unhoused', 700, 900, 0.5, { sit: 2, pose: 'knees', face: { closed: true } }), ct], cam: cam(900, 700, 1.3), fx: [{ k: 'zzz', x: 760, y: 520 }], sfx: [['meow', 0.1, 0.3]] }); }
  // 332 You try to help.
  { S(332, 332, { bg: 'alley', actors: [A('unhoused', 700, 900, 0.5, { sit: 2, pose: 'knees', face: 'surprised' }), cody(1050, 1010, { face: 'happy', pose: 'holdFront', opt: { hold: { R: 'sandwich' } } }), N('cat:stray', 1450, 1010, 0.7, { face: 'happy' })], cam: cam(900, 680, 1.25), fx: [{ k: 'sparkle', x: 900, y: 600, r: 160, n: 5 }] }); }
  // 333 But every problem leads to another.
  { const c = cody(960, 1010, { face: 'worried', pose: 'shrug' }); S(333, 333, { bg: 'street', actors: [c, N('dog:stray', 480, 1010, 0.8, { talk: true }), N('bird:pigeon', 1300, 640, 0.6, { talk: true, flip: 1 }), N('cat:black', 1500, 1000, 0.8, { talk: true }), N('squirrel', 300, 1000, 0.7, { talk: true })], cam: cam(960, 640, 1.05, 960, 640, 1.14), fx: [{ k: 'voices', n: 8, sp: 0.6, words: ['HELP!', 'ME NEXT', 'HURRY', 'PLEASE'] }], sfx: [['chatter', 0, 0.4]] }); }
  // 334 Your phone rings constantly.
  { S(334, 334, { bg: 'bedroom', actors: [P('phone', 1560, 560, 0.8, { opt: { call: true }, anim: 'shake' })], cam: cam(1540, 480, 1.9), over: [{ k: 'calls', items: [{ label: 'UNKNOWN', icon: '📞', c: '#7ab8ff', sub: 'Incoming call...', at: 0 }, { label: 'UNKNOWN', icon: '📞', c: '#7ab8ff', sub: 'Incoming call...', at: 0.5 }, { label: 'NEWS DESK', icon: '📺', c: '#ffb04a', sub: 'Incoming call...', at: 1.0 }] }], sfx: [['buzzphone', 0, 0.4], ['buzzphone', 0.7, 0.4], ['buzzphone', 1.4, 0.4]] }); }
  // 335 Your mother starts turning it off.
  { const g = A('grace', 1250, 1000, 0.6, { face: 'annoyed', pose: 'phoneFront', opt: { hold: { R: 'phone' } } }); S(335, 335, { bg: 'kitchen', bgo: { eve: 1 }, actors: [cody(700, 1010, { face: 'tired' }), g], cam: cam(1000, 620, 1.25), sfx: [['click', 0.5, 0.35]] }); }
  // 336 Your father asks you to take a break.  337 You snap at him.  338 You regret it immediately.
  const LR = { bg: 'livingroom' };
  const dad = (o = {}) => A('marcus', 1300, 1010, 0.58, { face: 'worried', ...o });
  const codyLR = (o = {}) => cody(650, 1010, o);
  { const m = dad({ talk: true, anim: 'gesture', pose: 'raiseR' }); S(336, 336, { ...LR, actors: [codyLR({ face: 'tired' }), m], cam: TWO(codyLR(), m, 1.3) }); }
  { const c = codyLR({ face: 'angry', talk: true, pose: 'fists', anim: 'shake' }); S(337, 337, { ...LR, actors: [c], cam: CU(c, 2.3, { shake: 0.4 }), fx: [{ k: 'shock', x: 650, y: 300, s: 0.8, c: '#ff5a5a' }], sfx: [['sting', 0.1, 0.4]] }); }
  { const c = codyLR({ face: 'sad' }), m = dad({ face: 'sad' }); S(338, 338, { ...LR, actors: [c, m], cam: TWO(c, m, 1.35, { push: 1.08 }), dark: 0.15, sfx: [['sigh', 0.3, 0.35]] }); }
  // 339 But you still cannot stop listening.
  { const c = cody(960, 1010, { face: 'tired', pose: 'coverEars' }); S(339, 339, { bg: 'void', actors: [c], cam: CU(c, 2.0, { push: 1.1 }), fx: [{ k: 'voices', n: 12, sp: 0.5 }], sfx: [['chatter', 0, 0.4]] }); }

  // ---- Saturday at the fountain ----
  const PK = { bg: 'park', bgo: { fountain: 1 } };
  const codyF = (o = {}) => cody(640, 960, { sit: 1, face: 'tired', ...o });
  const noah = (o = {}) => A('noah', 1250, 1020, 0.6, { face: 'sad', ...o });
  const sq = (o = {}) => N('squirrel', 1000, 930, 0.6, { z: 6, ...o });
  // 340 One Saturday, you visit Ifventure Park again.
  { S(340, 340, { ...PK, actors: [cody(200, 1010, { face: 'tired', kf: [[0, { walk: [640], d: 2.2 }]] })], cam: cam(800, 560, 1.05, 820, 560, 1.12), over: [lab('SATURDAY', '📅', '#ffd84a')], tr: 'dip', sfx: [['birds', 0, 0.3], ['water', 0, 0.25]] }); }
  // 341 You just want five minutes.
  { const c = cody(640, 1010, { face: { closed: true, brow: 0.2 } }); S(341, 341, { ...PK, actors: [c], cam: CU(c, 2.3), sfx: [['sigh', 0.2, 0.35]] }); }
  // 342 You sit beside the fountain.
  { const c = codyF({ kf: [[0, { sit: 0, y: 1010, d: 0 }], [0.1, { sit: 1, y: 960, d: 0.6 }]] }); S(342, 342, { ...PK, actors: [c], cam: cam(820, 660, 1.3), sfx: [['water', 0, 0.3]] }); }
  // 343 A small bird lands near your shoe.  344 "Your friend Noah is here."
  { const b = N('bird:sparrow', 820, 1010, 0.5, { z: 7, opt: { pose: 'fly' }, kf: [[0, { x: 1100, y: 600, d: 0 }], [0.05, { x: 820, y: 1010, d: 0.9, e: 'out' }], [0.6, { set: { pose: 'stand' } }]] }); S(343, 343, { ...PK, actors: [codyF({ face: { look: [1, 1] } }), b], cam: cam(760, 840, 1.9), sfx: [['flap', 0.05, 0.4]] }); }
  { const b = N('bird:sparrow', 820, 1010, 0.5, { z: 7, talk: true, face: 'focus' }); S(344, 344, { ...PK, actors: [b], cam: CU(b, 3.2) }); }
  // 345 You turn.  346 Noah approaches.  347 He has his phone out.
  { const c = codyF({ face: 'surprised', kf: [[0.2, { flip: 1, d: 0.2 }]] }); S(345, 345, { ...PK, actors: [c], cam: CU(c, 2.3), sfx: [['whoosh', 0.2, 0.3]] }); }
  { const n = noah({ x: 1800, kf: [[0, { walk: [1250], d: 1.6 }]] }); S(346, 346, { ...PK, actors: [codyF({ flip: 1, face: 'stare' }), n], cam: cam(1000, 640, 1.1), sfx: [['steps', 0, 0.35]] }); }
  const nPhone = (o = {}) => noah({ pose: 'phoneFront', opt: { hold: { R: 'phone' } }, ...o });
  { const n = nPhone({ face: 'worried' }); S(347, 347, { ...PK, actors: [n], cam: MS(n, 1.7) }); }
  // 348 He wants to apologize.  349 You tell him to leave.  350 He starts explaining.  351 You interrupt him.
  { const n = nPhone({ talk: true, face: 'sad', anim: 'gesture' }); S(348, 348, { ...PK, actors: [n], cam: CU(n, 2.2) }); }
  { const c = codyF({ flip: 1, face: 'angry', talk: true, pose: 'pointR' }); S(349, 349, { ...PK, actors: [c, nPhone({ face: 'sad' })], cam: TWO(c, nPhone(), 1.3) }); }
  { const n = nPhone({ talk: true, face: 'worried', anim: 'gesture' }); S(350, 350, { ...PK, actors: [n], cam: CU(n, 2.3) }); }
  { const c = codyF({ flip: 1, face: 'mad', talk: true, pose: 'raiseR' }); S(351, 351, { ...PK, actors: [c], cam: CU(c, 2.4, { shake: 0.2 }) }); }
  // 352 Then a squirrel speaks.  353 "He's still recording."
  { const s = sq({ opt: { pose: 'up' }, face: 'focus' }); S(352, 352, { ...PK, actors: [codyF({ flip: 1, face: 'surprised' }), s, nPhone({ face: 'scared' })], cam: cam(1000, 760, 1.5), sfx: [['squeak', 0.1, 0.35]] }); }
  { const s = sq({ opt: { pose: 'up' }, talk: true, face: 'determined' }); S(353, 353, { ...PK, actors: [s], cam: CU(s, 3.0) }); }
  // 354 You look down.  355 Noah's phone is pointed at you.
  { const c = codyF({ flip: 1, face: { look: [1, 1], brow: 0.4 } }); S(354, 354, { ...PK, actors: [c], cam: CU(c, 2.5) }); }
  { S(355, 355, { ...PK, blur: 8, actors: [], over: [{ k: 'phone', x: 960, y: 520, from: 0, to: 0, d: 2, scene: 'park', rec: true, title: '@noah.films' }], sfx: [['beep', 0.2, 0.3]] }); }
  // 356 You grab it.  357 You delete the video.
  { const c = codyF({ flip: 1, face: 'angry', pose: 'grabOut', kf: [[0, { sit: 1 }], [0.1, { sit: 0, y: 1010, x: 820, d: 0.3 }]] }); S(356, 356, { ...PK, actors: [c, noah({ face: 'shock', x: 1150 })], cam: cam(980, 640, 1.35), sfx: [['whoosh', 0.1, 0.45]] }); }
  { S(357, 357, { ...PK, blur: 8, actors: [], over: [{ k: 'phone', x: 960, y: 520, from: 0, to: 0, d: 2, scene: 'park', title: '@noah.films' }, { k: 'stamp', text: 'DELETED', x: 960, y: 520, at: 0.6, c: '#ff4a5a', size: 110 }], sfx: [['trash', 0.6, 0.4]] }); }
  // 358 Then you hear something worse.  359 The squirrel continues.  360 "There's another one."
  const codyS = (o = {}) => cody(820, 1010, { flip: 1, pose: 'holdFront', opt: { hold: { R: 'phone' } }, ...o });
  { const c = codyS({ face: 'worried' }); S(358, 358, { ...PK, actors: [c], cam: CU(c, 2.4, { push: 1.1 }), sfx: [['drone', 0, 0.3]] }); }
  { const s = sq({ opt: { pose: 'up' }, face: 'focus' }); S(359, 359, { ...PK, actors: [s], cam: CU(s, 2.6) }); }
  { const s = sq({ opt: { pose: 'up' }, talk: true, face: 'worried' }); S(360, 360, { ...PK, actors: [s], cam: CU(s, 3.1) }); }
  // 361 You turn the phone over.  362 Another recording is running.
  { const c = codyS({ face: 'stare' }); S(361, 361, { ...PK, actors: [c], cam: CU(c, 1.6, { dy: 230 }), sfx: [['click', 0.4, 0.3]] }); }
  { S(362, 362, { ...PK, blur: 8, actors: [], over: [{ k: 'phone', x: 960, y: 520, from: 0, to: 0, d: 2, scene: 'park', rec: true, title: 'backup cam' }], sfx: [['beep', 0.2, 0.3], ['sting', 0.3, 0.35]] }); }
  // 363 You look at Noah.  364 He reaches for it.  365 You step back.
  { const c = codyS({ face: { brow: -0.5, ang: 0.4, eye: 1.1 } }); S(363, 363, { ...PK, actors: [c], cam: CU(c, 2.5) }); }
  { const n = noah({ x: 1150, face: 'scared', pose: 'reachL', kf: [[0, { walk: [1050], d: 0.5 }]] }); S(364, 364, { ...PK, actors: [codyS({ face: 'angry' }), n], cam: TWO(codyS(), n, 1.4) }); }
  { const c = codyS({ face: 'angry', kf: [[0, { walk: [640], d: 0.6 }]] }); S(365, 365, { ...PK, actors: [c, noah({ x: 1050, face: 'scared', pose: 'reachL' })], cam: cam(900, 640, 1.3), sfx: [['steps', 0, 0.3]] }); }
  // 366 You tell him everything.  367 ...how much he has hurt you.  368 You even reveal something the animals told you.
  const codyT = (o = {}) => cody(640, 1010, { flip: 1, ...o });
  { const c = codyT({ face: 'angry', talk: true, anim: 'gesture', pose: 'pointR' }); S(366, 366, { ...PK, actors: [c, noah({ x: 1150, face: 'sad' })], cam: TWO(c, noah({ x: 1150 }), 1.35) }); }
  { const c = codyT({ face: { brow: 0.5, ang: -0.4, tear: 1, mouth: 0.2 }, talk: true }); S(367, 367, { ...PK, actors: [c], cam: CU(c, 2.4, { push: 1.1 }) }); }
  { const c = codyT({ face: 'mad', talk: true, anim: 'gesture' }); S(368, 368, { ...PK, actors: [c, sq({ x: 420, face: 'shock' })], cam: CU(c, 1.9), sfx: [['drone', 0, 0.3]] }); }
  // 369 His father has been secretly selling his gaming equipment.
  { S(369, 369, { ...LR, blur: 8, actors: [], over: [{ k: 'icons', items: [{ icon: '🎮', label: 'SOLD', x: 620, y: 520, at: 0.2, c: '#ff8a6a' }, { icon: '🎧', label: 'SOLD', x: 960, y: 520, at: 0.7, c: '#ff8a6a' }, { icon: '🕹', label: 'SOLD', x: 1300, y: 520, at: 1.2, c: '#ff8a6a' }] }, { k: 'stamp', text: 'SOLD', x: 960, y: 820, at: 1.6, c: '#ff4a5a', size: 120 }], sfx: [['pop', 0.2, 0.35], ['pop', 0.7, 0.35], ['pop', 1.2, 0.35], ['gavel', 1.6, 0.4]] }); }
  // 370 Noah goes completely still.
  { const n = noah({ x: 1150, face: { eye: 1.2, brow: 0.3, mouth: 0 } }); S(370, 370, { ...PK, actors: [n], cam: CU(n, 2.6, { push: 1.15 }), grade: { c: '#4a4a7a', a: 0.35, mode: 'multiply' } }); }
  // 371 You know you should not have said it.  372 But you already have.
  { const c = codyT({ face: { brow: 0.6, ang: -0.5, eye: 1.1, mouth: 0.1 }, pose: 'mouthCover' }); S(371, 371, { ...PK, actors: [c], cam: CU(c, 2.4), sfx: [['drone', 0, 0.3]] }); }
  { const c = codyT({ face: 'sad' }), n = noah({ x: 1150, face: 'cry' }); S(372, 372, { ...PK, actors: [c, n], cam: TWO(c, n, 1.3, { push: 1.04 }), grade: { c: '#4a4a7a', a: 0.3, mode: 'multiply' } }); }
  // 373 He walks away.  374 He doesn't look back.
  { const n = noah({ x: 1150, face: 'cry', kf: [[0, { walk: [2100], d: 2.4 }]] }); S(373, 373, { ...PK, actors: [codyT({ face: 'sad' }), n], cam: cam(1050, 620, 1.15), sfx: [['steps', 0, 0.35]] }); }
  { S(374, 374, { ...PK, bgo: { fountain: 1, eve: 1 }, actors: [codyT({ face: 'sad', s: 0.5 }), noah({ x: 1700, y: 700, s: 0.3, face: 'sad', kf: [[0, { walk: [1960], d: 2.5 }]] })], cam: cam(960, 540, 1.0, 960, 540, 1.06), fx: [{ k: 'leaves', n: 8 }], sfx: [['wind', 0, 0.35]] }); }

  // ---- that evening: Lily's drawing ----
  const KE = { bg: 'kitchen', bgo: { eve: 1 } };
  const tbl = () => P('table', 900, 1180, 0.9, { z: 5, opt: { w: 900, c: '#c8945a', cloth: '#f0e2c8' } });
  const codyK = (o = {}) => cody(900, 1060, { z: 2, sit: 1, face: 'sad', ...o });
  const plate = () => P('plate', 840, 875, 0.8, { z: 6 });
  const lily = (o = {}) => A('lily', 1620, 1060, 0.58, { z: 6, face: 'worried', ...o });
  const grace = (o = {}) => A('grace', 1640, 1060, 0.6, { z: 6, face: 'worried', ...o });
  // 375 That evening, Lily finds you in the kitchen.
  { const l = lily({ x: 120, face: 'happy', kf: [[0, { walk: [1620], d: 2.2 }]] }); S(375, 375, { ...KE, actors: [codyK(), tbl(), plate(), l], cam: cam(960, 600, 1.05, 980, 600, 1.12), tr: 'dip', sfx: [['steps', 0, 0.3]] }); }
  // 376 She is holding a drawing.
  { const l = lily({ face: 'happy', pose: 'holdFront', opt: { hold: { R: ['drawing', { as: 0.5 }] } } }); S(376, 376, { ...KE, actors: [l, tbl()], cam: MS(l, 1.8) }); }
  // 377 It shows you surrounded by animals.  378 She has drawn herself beside you.
  { S(377, 377, { ...KE, blur: 8, actors: [P('drawing', 960, 820, 2.4)], cam: wide(1.0, 1.08), fx: [{ k: 'sparkle', x: 960, y: 520, r: 380, n: 6 }], sfx: [['paper', 0.1, 0.3]] }); }
  { S(378, 378, { ...KE, blur: 8, actors: [P('drawing', 960, 820, 2.4)], cam: cam(1010, 500, 1.5, 1030, 480, 1.7), fx: [{ k: 'hearts', x: 1040, y: 420, n: 3 }] }); }
  // 379 You look at it.
  { const c = codyK({ face: { look: [0.4, 0.6], brow: 0.4, ang: -0.3 } }); S(379, 379, { ...KE, actors: [c, tbl()], cam: CU(c, 2.4) }); }
  // 380 Then you hear a bird outside.  381 "Your sister wants you to come outside."
  { const b = N('bird:bluebird', 1260, 432, 0.45, { face: 'focus' }); S(380, 380, { ...KE, actors: [b], cam: cam(1260, 340, 2.4), sfx: [['chirp', 0.1, 0.4]] }); }
  { const b = N('bird:bluebird', 1260, 432, 0.45, { talk: true, face: 'happy' }); S(381, 381, { ...KE, actors: [b], cam: CU(b, 3.4) }); }
  // 382 You don't move.  383 Lily waits.  384 You keep staring at the drawing.
  { const c = codyK({ face: { lid: 0.4, look: [0, 1] } }); S(382, 382, { ...KE, actors: [c, tbl(), plate()], cam: MS(c, 1.7) }); }
  { const l = lily({ face: { brow: 0.6, ang: -0.3, eye: 1.1 }, pose: 'holdFront', opt: { hold: { R: ['drawing', { as: 0.5 }] } } }); S(383, 383, { ...KE, actors: [l, tbl()], cam: CU(l, 2.4), sfx: [['tick', 0, 0.2]] }); }
  { const c = codyK({ face: { lid: 0.5, look: [0, 1], brow: 0.3, ang: -0.3 } }); S(384, 384, { ...KE, actors: [c, tbl()], cam: CU(c, 2.6, { push: 1.08 }) }); }
  // 385 She puts it on the table.  386 Then she leaves.
  const tableDrawing = () => P('drawing', 1060, 890, 0.55, { z: 6, rot: -0.08 });
  { const l = lily({ x: 1450, face: 'sad', pose: 'reachL' }); S(385, 385, { ...KE, actors: [codyK(), tbl(), plate(), l, tableDrawing()], cam: cam(1250, 700, 1.4), sfx: [['paper', 0.2, 0.3]] }); }
  { const l = lily({ x: 1450, face: 'sad', flip: 1, kf: [[0, { walk: [60], d: 2.2 }]] }); S(386, 386, { ...KE, actors: [codyK(), tbl(), plate(), tableDrawing(), l], cam: cam(900, 600, 1.08), sfx: [['steps', 0, 0.3], ['door', 1.6, 0.25]] }); }
  // 387 Your mother enters.  388 She sees the drawing.  389 She sees your untouched dinner.
  { const g = grace({ x: 80, kf: [[0, { walk: [1640], d: 2.0 }]] }); S(387, 387, { ...KE, actors: [codyK(), tbl(), plate(), tableDrawing(), g], cam: cam(960, 600, 1.06), sfx: [['door', 0, 0.25], ['steps', 0.2, 0.3]] }); }
  { S(388, 388, { ...KE, actors: [tbl(), tableDrawing()], cam: cam(1060, 850, 2.6, 1060, 850, 2.8) }); }
  { S(389, 389, { ...KE, actors: [tbl(), plate(), P('fork', 700, 885, 0.5, { z: 6, rot: 1.45, alpha: 0 })], cam: cam(840, 845, 2.6, 840, 845, 2.8), sfx: [['tick', 0, 0.2]] }); }
  // 390 She places a fork beside your plate.
  { const g = grace({ x: 1150, z: 3, face: 'sad', pose: 'reachL', opt: { hold: { L: 'fork' } } }); S(390, 390, { ...KE, actors: [codyK(), tbl(), plate(), P('fork', 980, 885, 0.5, { z: 6, rot: 1.45, alpha: 0, kf: [[0.6, { alpha: 1, d: 0.1 }]] }), g], cam: cam(1000, 700, 1.5), sfx: [['clink', 0.6, 0.45]] }); }
  // 391 "Small things still count, Cody."
  { const g = grace({ x: 1150, z: 3, face: { brow: 0.4, ang: -0.3, mouth: 0.05, blush: 0.2 }, talk: true }); S(391, 391, { ...KE, actors: [g, tbl()], cam: CU(g, 2.4, { push: 1.06 }), fx: [{ k: 'glowSpot', x: 1150, y: 300, r: 500, a: 0.25 }], over: [{ k: 'bigtext', text: 'SMALL THINGS STILL COUNT', x: 1440, y: 150, at: 0.3, size: 52, c: '#fff4d8', rot: 0.04 }], sfx: [['ding', 0.2, 0.2]] }); }
  // 392 You look at her.  393 She sits down.  394 You have nothing to say.
  { const c = codyK({ face: { brow: 0.5, ang: -0.35, eye: 1.05, look: [1, 0] } }); S(392, 392, { ...KE, actors: [c, tbl()], cam: CU(c, 2.4) }); }
  { const g = grace({ x: 1250, z: 3, face: 'sad', kf: [[0.1, { sit: 1, d: 0.6 }]] }); S(393, 393, { ...KE, actors: [codyK(), g, tbl(), plate(), tableDrawing()], cam: cam(1100, 620, 1.25), sfx: [['chair', 0.2, 0.3]] }); }
  { const c = codyK(), g = grace({ x: 1250, z: 3, sit: 1, face: 'sad' }); S(394, 394, { ...KE, actors: [c, g, tbl(), plate(), tableDrawing(), P('fork', 980, 885, 0.5, { z: 6, rot: 1.45 })], cam: cam(1100, 600, 1.15, 1100, 600, 1.22), dark: 0.15, sfx: [['clock', 0, 0.25]] }); }
}
