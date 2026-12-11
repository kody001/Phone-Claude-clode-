// Lines 479-564: every animal's warning, Lily is missing, the old service tunnel, Daniel, Rocket, the rats' hatch, Lily and Biscuit Junior.
import { A, P, N, cam, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const wet = (x, y, o = {}) => A('codyWet', x, y, 0.62, o);
  const shake = (c, k = 0.5) => ({ ...c, shake: k });
  const FL = { bg: 'festival', bgo: { flood: 0.3 } };
  const RW = { bg: 'riverwalk', bgo: { flood: 0.3, cracks: 1 } };
  const TX = { bg: 'tunnelExt', bgo: { water: 0.06 } };
  const TN = { bg: 'tunnel', bgo: { water: 0 } };
  const CH = { bg: 'chamber' };
  const water = (y, o = {}) => P('water', 960, y, 1, { z: 20, opt: { w: 4400, h: 700 }, ...o });
  const waves = (x, y, r = 150) => ({ k: 'waves', x, y, r, sp: 1.2, a0: 2.4, a1: 3.9 });
  const name = (text, x, y, c, at = 0.2) => ({ k: 'name', text, x, y, c, at, world: false });
  const mem = { k: 'memory', at: 0 };

  // ---- the animals' warning ----
  // 479 You hear thousands of voices.
  { const c = cody(960, 1050, { face: 'shock', pose: 'coverEars' }); S(479, 479, { ...RW, actors: [c], cam: cam(960, 640, 1.05, 960, 660, 1.15), fx: [{ k: 'voices', n: 16, sp: 0.9, words: ['RUN!', 'WATER!', 'GO!', 'THIS WAY!', 'HURRY!', 'HIGHER!'] }], sfx: [['chatter', 0, 0.45], ['rush', 0, 0.35]] }); }
  // 480 But this time, they're not human.
  { const c = cody(960, 1050, { face: 'focus' }); S(480, 480, { ...RW, actors: [c], cam: CU(c, 2.4), fx: [waves(820, 430), waves(1100, 430)], sfx: [['drone', 0, 0.3]] }); }
  // 481 Dogs are barking warnings.
  { S(481, 481, { ...FL, bgo: { flood: 0.25, crowd: false }, actors: [N('dog:grey', 620, 1000, 0.9, { face: 'scared', talk: true, anim: 'bounce' }), N('dog:stray', 1000, 1030, 0.85, { face: 'scared', talk: true, anim: 'bounce', flip: 1 }), N('dog:puppy', 1340, 1010, 0.7, { face: 'scared', talk: true, anim: 'bounce' })], cam: cam(980, 800, 1.3), fx: [{ k: 'voices', n: 8, sp: 0.9, words: ['WOOF!', 'GET OUT!', 'RUN!'] }], sfx: [['bark', 0.05, 0.4], ['bark', 0.5, 0.35], ['bark', 0.9, 0.4]] }); }
  // 482 Birds are calling from rooftops.
  { const b = (k, x, y, s, f) => N('bird:' + k, x, y, s, { face: 'scared', talk: true, anim: 'bounce', flip: f }); S(482, 482, { bg: 'street', bgo: { night: 1 }, actors: [b('pigeon', 250, 192, 0.8, 0), b('crow', 450, 66, 0.85, 1), b('sparrow', 1400, 174, 0.7, 0), b('crow', 1640, 174, 0.8, 1), b('pigeon', 1520, 94, 0.75, 1)], cam: cam(960, 300, 1.15, 960, 310, 1.2), fx: [{ k: 'voices', n: 8, sp: 0.9, words: ['FLOOD!', 'FLY!', 'HIGH GROUND!'] }], sfx: [['birds', 0, 0.4], ['caw', 0.4, 0.35]] }); }
  // 483 Rats are rushing through drains.
  { const rats = [0, 1, 2, 3, 4].map((i) => N('rodent:rat', -150 - i * 170, 1010 + (i % 2) * 30, 1.5, { face: 'scared', opt: { pose: 'run' }, kf: [[0.03 * i, { x: 2100 + i * 60, d: 1.6, e: 'lin' }]] })); S(483, 483, { bg: 'alley', actors: rats, cam: cam(960, 760, 1.2), fx: [{ k: 'speed', a: 0.2 }], sfx: [['scuttle', 0, 0.45], ['squeak', 0.4, 0.35], ['drip', 0, 0.25]] }); }
  // 484 Ducks are leading their young away.
  { const d = (k, x0, s, i) => N('bird:' + k, x0, 1000, s, { face: 'worried', flip: 1, kf: [[0.02 * i, { walk: [x0 - 900], d: 1.6 }]] }); S(484, 484, { ...RW, bgo: { flood: 0.2, crowd: false }, actors: [d('duck', 1500, 0.85, 0), d('duckling', 1700, 0.55, 1), d('duckling', 1850, 0.55, 2), d('duckling', 2000, 0.55, 3)], cam: cam(1060, 860, 1.7, 900, 860, 1.7), sfx: [['quack', 0.1, 0.4], ['chirp', 0.5, 0.3], ['chirp', 0.9, 0.3]] }); }
  // 485 A horse pulls against its handler.
  { const mv = (dx) => [[0.15, { x: dx + 80, d: 0.35 }], [0.45, { x: dx + 40, d: 0.3 }], [0.75, { x: dx + 140, d: 0.35 }]];
    const w = A('worker', 700, 1030, 0.6, { face: 'scared', pose: 'pull', lean: -0.18, kf: mv(700) }), hs = N('horse', 1260, 1030, 0.72, { face: 'scared', flip: 1, anim: 'shake', kf: mv(1260) }), rp = P('rope', 790, 870, 1, { z: 9, opt: { dx: 330, dy: -90, sag: 40 }, kf: mv(790) });
    S(485, 485, { ...FL, bgo: { flood: 0.2, crowd: false }, actors: [w, hs, rp], cam: cam(1060, 720, 1.15), sfx: [['neigh', 0.15, 0.45], ['steps', 0.2, 0.3]] }); }
  // 486 Every animal is trying to escape.
  { const run = (k, x, y, s, d, o = {}) => N(k, x, y, s, { face: 'scared', flip: 1, opt: { pose: 'run' }, kf: [[0, { x: x - 2600, d, e: 'lin' }]], ...o });
    S(486, 486, { ...RW, bgo: { flood: 0.35, crowd: false, cracks: 1 }, actors: [run('dog:grey', 2000, 1000, 0.8, 1.9), run('cat:orange', 2300, 1030, 0.7, 2.0), run('dog:stray', 2600, 1060, 0.8, 1.9), run('rodent:rat', 1900, 1050, 1.3, 1.6), run('cat:black', 2800, 990, 0.65, 2.1), N('bird:pigeon', 2100, 500, 0.5, { flip: 1, face: 'scared', opt: { pose: 'fly' }, kf: [[0, { x: -300, y: 300, d: 1.9, e: 'lin' }]] }), N('bird:crow', 2400, 420, 0.5, { flip: 1, face: 'scared', opt: { pose: 'fly' }, kf: [[0, { x: -300, y: 250, d: 2.0, e: 'lin' }]] })], cam: shake(cam(960, 700, 1.05), 0.3), fx: [{ k: 'speed', a: 0.25 }, { k: 'dust', n: 20 }], sfx: [['steps', 0, 0.4], ['bark', 0.4, 0.3], ['meow', 0.8, 0.3], ['flap', 0.2, 0.3]] }); }

  // ---- Biscuit: Lily is missing ----
  const bis = (o = {}) => N('dog:biscuit', 1250, 1040, 0.9, { face: 'scared', ...o });
  // 487 Then you hear the voice.
  { const c = cody(900, 1050, { face: 'focus' }); S(487, 487, { ...FL, actors: [c], cam: CU(c, 2.4), fx: [waves(1080, 420)], sfx: [['whoosh', 0, 0.2]] }); }
  // 488 It's Biscuit.
  { const b = bis({ x: 1250, opt: { pose: 'run' }, kf: [[0, { x: 2200, d: 0 }], [0.02, { x: 1250, d: 0.6, e: 'out' }], [0.62, { set: { pose: 'stand' } }]] }); S(488, 488, { ...FL, actors: [cody(700, 1050, { face: 'surprised' }), b], cam: cam(960, 760, 1.25), over: [name('BISCUIT', 1440, 360, '#ffd84a', 0.6)], sfx: [['steps', 0, 0.35], ['bark', 0.6, 0.45]] }); }
  // 489 "Cody! Lily is near the lower walkway!"
  { const b = bis({ talk: true, anim: 'bounce' }); S(489, 489, { ...FL, actors: [b], cam: CU(b, 2.6, { dy: 30 }), sfx: [['bark', 0, 0.35]] }); }
  // 490 You turn toward your mother.
  { const c = cody(700, 1050, { face: 'worried', kf: [[0.25, { flip: 1 }]] }), g = A('grace', 1250, 1050, 0.6, { face: 'worried', flip: 1 }); S(490, 490, { ...FL, actors: [c, g], cam: TWO(c, g, 1.5), sfx: [['whoosh', 0.2, 0.2]] }); }
  // 491 Lily is missing.
  { const g = A('grace', 700, 1050, 0.6, { face: 'scared', pose: 'mouthCover' }), m = A('marcus', 1250, 1050, 0.58, { face: 'scared', pose: 'headGrab' }); S(491, 491, { ...FL, actors: [g, m], cam: cam(960, 640, 1.2, 960, 640, 1.28), over: [{ k: 'bigtext', text: 'LILY?', x: 960, y: 260, size: 130, c: '#ffd84a', rot: -0.04, at: 0.15 }], sfx: [['sting', 0.1, 0.35]] }); }
  // 492 Your mother starts searching the crowd.
  { const g = A('grace', 300, 1050, 0.6, { face: 'scared', talk: true, pose: 'waveR', kf: [[0.05, { walk: [1500], d: 1.9 }]] }); S(492, 492, { bg: 'festival', bgo: { flood: 0.15 }, actors: [g], cam: cam(700, 700, 1.15, 1250, 700, 1.15), fx: [{ k: 'voices', n: 4, sp: 0.7, words: ['LILY!'] }], sfx: [['crowd', 0, 0.35]] }); }
  // 493 Your father runs toward the exit.
  { const m = A('marcus', 500, 1050, 0.58, { face: 'scared', kf: [[0.02, { walk: [1900], d: 1.6, run: true }]] }); S(493, 493, { ...FL, bgo: { flood: 0.2, crowd: false }, actors: [m], cam: cam(900, 700, 1.15, 1300, 700, 1.15), fx: [{ k: 'speed', a: 0.2 }], sfx: [['steps', 0, 0.4]] }); }
  // 494 You hear Biscuit again.
  { const c = cody(900, 1050, { face: 'focus' }); S(494, 494, { ...FL, actors: [c], cam: CU(c, 2.3, { dx: 120 }), fx: [waves(1180, 440)], sfx: [['bark', 0.1, 0.3]] }); }
  // 495 "She's inside the old service tunnel!"
  { const b = bis({ x: 1000, y: 1040, talk: true, anim: 'bounce', flip: 1 }); S(495, 495, { ...RW, bgo: { flood: 0.3, crowd: false, cracks: 1 }, actors: [b], cam: CU(b, 2.5, { dy: 30 }), sfx: [['bark', 0, 0.35]] }); }

  // ---- the service tunnel ----
  // 496 You look toward the river.
  { const c = cody(560, 1050, { face: 'worried', flip: 0 }); S(496, 496, { ...RW, bgo: { flood: 0.3, crowd: false, cracks: 1 }, actors: [c], cam: cam(640, 640, 1.4, 1100, 520, 1.2), sfx: [['wind', 0, 0.3]] }); }
  // 497 The tunnel sits beneath the walkway.
  S(497, 497, { ...TX, actors: [], cam: cam(960, 260, 1.4, 960, 600, 1.0, 'io'), over: [{ k: 'label', text: 'OLD SERVICE TUNNEL', icon: '⚠', c: '#ffd84a', at: 0.6, dur: 2.2 }], sfx: [['rush', 0, 0.35]] });
  // 498 Water is already rushing inside.
  S(498, 498, { bg: 'tunnelExt', bgo: { water: 0.12, rise: 0.025 }, actors: [], cam: cam(960, 700, 1.3, 960, 720, 1.4), fx: [{ k: 'splash', x: 960, y: 900, at: 0.1 }, { k: 'spray', x: 960, y: 880 }], sfx: [['rush', 0, 0.5], ['water', 0, 0.35]] });
  // 499 You run.
  { const c = cody(200, 1050, { face: 'determined', kf: [[0, { walk: [1700], d: 1.1, run: true }]] }); S(499, 499, { ...RW, bgo: { flood: 0.3, crowd: false, cracks: 1 }, actors: [c], cam: cam(700, 680, 1.2, 1200, 680, 1.2), fx: [{ k: 'speed', a: 0.25 }], sfx: [['steps', 0, 0.45]] }); }
  // 500 Your father shouts after you.
  { const m = A('marcus', 1200, 1050, 0.58, { face: 'scream', talk: true, pose: 'pointL', flip: 1 }); S(500, 500, { ...FL, bgo: { flood: 0.25, crowd: false }, actors: [m], cam: MS(m, 1.6), fx: [{ k: 'voices', n: 3, sp: 0.7, words: ['CODY!', 'STOP!'] }], sfx: [['gasp', 0, 0.3]] }); }
  // 501 You don't stop.
  { const c = cody(-100, 1050, { face: 'determined', kf: [[0, { walk: [2000], d: 1.2, run: true }]] }); S(501, 501, { ...RW, bgo: { flood: 0.35, crowd: false, cracks: 1 }, actors: [c], cam: cam(960, 700, 1.35), fx: [{ k: 'speed', a: 0.3 }], sfx: [['steps', 0, 0.45]] }); }
  // 502 A security guard named Daniel grabs your shoulder.
  const dan = (o = {}) => A('daniel', 1320, 1050, 0.6, { face: 'worried', flip: 1, ...o });
  { const c = cody(700, 1050, { face: 'determined', kf: [[0, { walk: [980], d: 0.6, run: true }], [0.7, { face: 'surprised' }]] }), d = dan({ pose: 'grabOut', kf: [[0.5, { x: 1180, d: 0.3 }]] }); S(502, 502, { ...TX, actors: [c, d], cam: cam(1020, 700, 1.25), over: [name('DANIEL (SECURITY)', 1440, 260, '#8ab8ff', 0.9)], sfx: [['steps', 0, 0.35], ['thud', 0.75, 0.3]] }); }
  // 503 He tells you the tunnel is dangerous.
  { const d = dan({ x: 1180, talk: true, pose: 'pointR', face: 'mad', flip: 1 }); S(503, 503, { ...TX, actors: [cody(840, 1050, { face: 'worried' }), d], cam: CU(d, 2.0, { dx: -80 }), sfx: [['grumble', 0, 0.3]] }); }
  // 504 You pull away.
  { const c = cody(980, 1050, { face: 'determined', kf: [[0.15, { x: 760, lean: 0.15, d: 0.4 }]] }), d = dan({ x: 1180, pose: 'grabOut', face: 'shock' }); S(504, 504, { ...TX, actors: [c, d], cam: cam(1000, 700, 1.3), sfx: [['whoosh', 0.15, 0.35]] }); }
  // 505 You hear a small voice.  506 "Cody?"
  S(505, 506, { ...TX, actors: [], cam: cam(960, 700, 1.5, 960, 720, 1.75), fx: [waves(960, 700, 180)], over: [{ k: 'bigtext', text: 'Cody?', x: 1180, y: 560, size: 70, c: '#e8f0ff', rot: -0.06, at: 'L506' }], sfx: [['echo', 0.1, 0.3]] });
  // 507 It's Lily.
  { const c = cody(860, 1050, { face: 'shock' }); S(507, 507, { ...TX, actors: [c], cam: CU(c, 2.5, { push: 1.12 }), sfx: [['sting', 0, 0.3]] }); }
  // 508 You run toward the entrance.
  { const c = wet(300, 1060, { face: 'determined', kf: [[0, { walk: [880, 960], d: 1.3, run: true }], [0, { s: 0.48, d: 1.3, e: 'lin' }]] }); S(508, 508, { ...TX, actors: [c, water(1000)], cam: cam(900, 720, 1.15), sfx: [['splash', 0.3, 0.35], ['splash', 0.8, 0.35]] }); }
  // 509 The water reaches your knees.
  { const c = wet(960, 1060, { face: 'scared', pose: 'holdFront' }); S(509, 509, { ...TN, actors: [c, water(965, { kf: [[0, { y: 1010, d: 0 }], [0.05, { y: 965, d: 1.0 }]] })], cam: cam(960, 860, 1.6, 960, 840, 1.5), sfx: [['water', 0, 0.4]] }); }
  // 510 You hear her crying.
  { const c = wet(800, 1060, { face: 'worried' }); S(510, 510, { ...TN, actors: [c, water(965)], cam: cam(1100, 640, 1.15), fx: [waves(1530, 560, 160)], sfx: [['sob', 0, 0.25], ['drip', 0, 0.3]] }); }

  // ---- Rocket ----
  const rocket = (o = {}) => N('dog:rocket', 1180, 975, 0.75, { face: 'worried', ...o });
  const bar = () => P('barrier', 1180, 990, 0.7, { opt: { broken: true } });
  // 511 Then another voice.
  { const c = wet(800, 1060, { face: 'focus', flip: 0 }); S(511, 511, { ...TN, actors: [c, water(965)], cam: CU(c, 2.3, { dx: 120 }), fx: [waves(1000, 440)], sfx: [['whimper', 0.1, 0.3]] }); }
  // 512 A dog.  513 His name is Rocket.
  { const r = rocket(); S(512, 512, { ...TN, actors: [bar(), r, water(965)], cam: CU(r, 2.4, { push: 1.12 }), sfx: [['bark', 0.1, 0.35]] }); }
  { const r = rocket({ face: 'calm' }); S(513, 513, { ...TN, actors: [bar(), r, water(965)], cam: CU(r, 2.2, { dx: 120 }), over: [name('ROCKET', 1300, 300, '#ff9a5a', 0.1)], sfx: [['pop', 0.1, 0.3]] }); }
  // 514 He belongs to a family near the festival.
  { S(514, 514, { bg: 'festival', bgo: { crowd: false }, actors: [A('fanB', 620, 1050, 0.58, { face: 'happy' }), A('fanA', 960, 1050, 0.58, { face: 'happy', pose: 'reachR' }), A('kidA', 1250, 1050, 0.55, { face: 'grin', anim: 'bounce' }), N('dog:rocket', 1500, 1050, 0.85, { face: 'happy', anim: 'bounce' })], cam: cam(1060, 720, 1.2, 1060, 720, 1.26), over: [mem], sfx: [['music', 0, 0.2]] }); }
  // 515 He stands beside a broken barrier.
  S(515, 515, { ...TN, actors: [wet(560, 1060, { face: 'worried' }), bar(), rocket(), water(965)], cam: cam(980, 680, 1.15, 1020, 700, 1.22), sfx: [['drip', 0, 0.3]] });
  // 516 "She's behind that metal door."
  { const r = rocket({ talk: true, face: 'scared', anim: 'bounce' }); S(516, 516, { ...TN, actors: [bar(), r, water(965)], cam: CU(r, 2.2, { dx: 160 }), sfx: [['bark', 0, 0.3]] }); }

  // ---- the metal door ----
  const atDoor = (o = {}) => wet(1240, 1060, { face: 'determined', ...o });
  // 517 You push against it.
  { const c = atDoor({ pose: 'pushR', kf: [[0.2, { x: 1300, lean: 0.25, d: 0.3 }]] }); S(517, 517, { ...TN, actors: [c, water(965)], cam: cam(1380, 640, 1.45), sfx: [['thud', 0.45, 0.45]] }); }
  // 518 It doesn't move.
  { const c = atDoor({ x: 1300, pose: 'pushR', lean: 0.25, face: { brow: -0.5, ang: 0.4, eye: 0.8, lid: 0.3, mouth: 0.15, sweat: 1 }, anim: 'tremble' }); S(518, 518, { ...TN, actors: [c, water(965)], cam: CU(c, 2.2, { dx: 140, shake: 0.2 }), sfx: [['thud', 0.2, 0.35]] }); }
  // 519 You hear Lily again.  520 "Cody, I'm scared."
  { const c = atDoor({ face: 'worried' }); S(519, 519, { ...TN, actors: [c, water(965)], cam: CU(c, 2.2, { dx: 200 }), fx: [waves(1530, 520, 130)], sfx: [['sob', 0, 0.25]] }); }
  S(520, 520, { ...TN, actors: [water(965)], cam: cam(1530, 600, 2.0, 1530, 600, 2.2), over: [{ k: 'bigtext', text: "Cody, I'm scared...", x: 960, y: 300, size: 64, c: '#e8f0ff', rot: -0.04, at: 0.05 }], sfx: [['sob', 0, 0.35]] });
  // 521 You grab the handle.  522 You pull.  523 Nothing.
  { const c = atDoor({ x: 1220, pose: 'reachR', kf: [[0.1, { pose: 'grabOut' }]] }); S(521, 521, { ...TN, actors: [c, water(965)], cam: cam(1360, 640, 1.6), sfx: [['click', 0.3, 0.35]] }); }
  { const c = atDoor({ x: 1220, pose: 'pull', kf: [[0.05, { lean: -0.25, x: 1190, d: 0.3 }]], anim: 'tremble', face: { brow: -0.6, ang: 0.45, eye: 0.8, lid: 0.35, mouth: 0.3, sweat: 1 } }); S(522, 522, { ...TN, actors: [c, water(965)], cam: shake(cam(1360, 640, 1.6), 0.25), sfx: [['thud', 0.1, 0.3]] }); }
  { const c = atDoor({ x: 1190, face: 'mad' }); S(523, 523, { ...TN, actors: [c, water(965)], cam: CU(c, 2.6, { dx: 60 }), sfx: [['drip', 0, 0.3]] }); }

  // ---- the rats know another way ----
  const rats = (o = {}) => [0, 1, 2, 3].map((i) => N('rodent:rat', 320 + i * 150, 702 - (i % 2) * 4, 1.3, { face: 'worried', flip: 1, ...o }));
  // 524 Then you hear something else.
  { const c = atDoor({ face: 'focus', flip: 1 }); S(524, 524, { ...TN, actors: [c, water(965)], cam: CU(c, 2.3, { dx: -160 }), fx: [waves(1060, 420)], sfx: [['squeak', 0.2, 0.3]] }); }
  // 525 A group of rats.
  { S(525, 525, { ...TN, actors: [...rats(), water(965)], cam: cam(560, 620, 2.0, 560, 620, 2.15), sfx: [['squeak', 0.1, 0.35], ['scuttle', 0.3, 0.3]] }); }
  // 526 They know the tunnel.
  { S(526, 526, { ...TN, actors: [...rats({ talk: true, face: 'calm' }), water(965)], cam: cam(560, 640, 1.7), fx: [{ k: 'voices', n: 4, sp: 0.6, words: ['this way', 'follow us'] }], sfx: [['squeak', 0, 0.3]] }); }
  // 527 They know where the maintenance hatch is.
  { const r = N('rodent:rat', 470, 702, 1.3, { face: 'calm', flip: 1, opt: { pose: 'run' }, kf: [[0.2, { x: 640, y: 905, d: 0.8 }], [1.0, { set: { pose: 'stand' } }]] }); S(527, 527, { ...TN, bgo: { water: 0, hatch: 1 }, actors: [r, water(1000)], cam: cam(600, 720, 1.6, 630, 820, 1.9), sfx: [['scuttle', 0.2, 0.3]] }); }
  // 528 "Behind the pipe. There's another way."
  { const r = N('rodent:rat', 560, 702, 1.7, { face: 'calm', talk: true, flip: 1 }); S(528, 528, { ...TN, actors: [r, water(965)], cam: CU(r, 3.4, { dy: 10 }), sfx: [['squeak', 0, 0.3]] }); }
  // 529 You crawl toward it.
  { const c = wet(1150, 1050, { face: 'determined', kneel: 1, lean: 0.35, flip: 1, pose: 'reachR', kf: [[0, { x: 860, d: 1.4, e: 'lin' }]], anim: 'bounce' }); S(529, 529, { ...TN, bgo: { water: 0, hatch: 1 }, actors: [c, water(1005)], cam: cam(900, 800, 1.4, 800, 820, 1.45), sfx: [['splash', 0.1, 0.3], ['splash', 0.7, 0.3]] }); }
  // 530 The water rises.
  S(530, 530, { ...TN, bgo: { water: 0, hatch: 1 }, actors: [wet(860, 1050, { face: 'scared', kneel: 1, lean: 0.2, flip: 1 }), water(1005, { kf: [[0, { y: 960, d: 1.4 }]] })], cam: cam(900, 760, 1.3), sfx: [['rush', 0, 0.45], ['rumble', 0.2, 0.3]] });
  // 531 You find the hatch.  532 You pull it open.
  const hatch = (o = {}) => P('hatch', 640, 930, 0.8, { z: 1, ...o });
  { S(531, 531, { ...TN, bgo: { water: 0, hatch: 0 }, actors: [hatch(), wet(900, 1060, { face: 'surprised', kneel: 1, flip: 1, pose: 'reachR' }), water(985)], cam: cam(720, 800, 1.7), sfx: [['clink', 0.2, 0.3]] }); }
  { const ht = hatch({ opt: { lily: true }, kf: [[0.25, { set: { open: 0.25 } }], [0.4, { set: { open: 0.55 } }], [0.55, { set: { open: 0.8 } }], [0.7, { set: { open: 1 } }]] }); S(532, 532, { ...TN, bgo: { water: 0, hatch: 0 }, actors: [ht, wet(880, 1060, { face: 'determined', kneel: 1, flip: 1, pose: 'pull', kf: [[0.25, { lean: -0.2, x: 920, d: 0.4 }]] }), water(985)], cam: cam(720, 800, 1.7), fx: [{ k: 'glowSpot', x: 640, y: 820, at: 0.6 }], sfx: [['door', 0.25, 0.45]] }); }

  // ---- Lily and Biscuit Junior ----
  const lily = (o = {}) => A('lily', 960, 1010, 0.58, { sit: 2, face: 'cry', pose: 'hug', z: 3, ...o });
  const pup = (o = {}) => N('dog:puppy', 1060, 1030, 0.62, { face: 'sad', z: 4, flip: 1, opt: { pose: 'lie' }, ...o });
  const beam = (o = {}) => P('slab', 1150, 1050, 0.72, { rot: -0.1, z: 5, ...o });
  const lilyScene = (o = {}) => [lily(o.lily), pup(o.pup), beam(o.beam)];
  // 533 Inside, you see Lily.
  S(533, 533, { ...CH, actors: lilyScene(), cam: cam(960, 560, 1.0, 1060, 720, 1.3), sfx: [['drip', 0, 0.3], ['sob', 0.3, 0.25]] });
  // 534 She is holding a small brown dog.
  { const l = lily(); S(534, 534, { ...CH, actors: lilyScene(), cam: cam(1030, 860, 1.9, 1040, 870, 2.05), sfx: [['whimper', 0.3, 0.3]] }); }
  // 535 It's a stray she has named Biscuit Junior.
  { const p = pup(); S(535, 535, { ...CH, actors: lilyScene(), cam: CU(p, 2.6, { dx: -60 }), over: [name('BISCUIT JR.', 1380, 320, '#ffd84a', 0.5)], sfx: [['pop', 0.5, 0.3]] }); }
  // 536 You reach for her.
  const codyC = (o = {}) => wet(620, 1040, { kneel: 1, face: 'worried', ...o });
  { const c = codyC({ x: 300, kneel: 0, kf: [[0, { x: 620, d: 0.6 }], [0.3, { kneel: 1, d: 0.4 }], [0.6, { pose: 'reachR' }]] }); S(536, 536, { ...CH, actors: [c, ...lilyScene()], cam: cam(860, 740, 1.4), sfx: [['splash', 0.1, 0.3]] }); }
  // 537 She shakes her head.
  { const l = lily({ face: 'sad', anim: 'headshake' }); S(537, 537, { ...CH, actors: [codyC({ pose: 'reachR' }), l, pup(), beam()], cam: CU(l, 2.3, { dx: -60 }) }); }
  // 538 "The puppy is hurt."
  { const l = lily({ face: 'cry', talk: true }); S(538, 538, { ...CH, actors: [codyC(), l, pup(), beam()], cam: CU(l, 2.3, { dx: 40 }), sfx: [['sob', 0, 0.25]] }); }
  // 539 You look at the dog.
  { const c = codyC({ face: { look: [0.6, 0.7], brow: 0.4, ang: -0.3 } }); S(539, 539, { ...CH, actors: [c, ...lilyScene()], cam: CU(c, 2.3, { dx: 140 }) }); }
  // 540 Its back leg is trapped.
  { S(540, 540, { ...CH, actors: lilyScene(), cam: cam(1150, 960, 2.3, 1170, 975, 2.5), fx: [{ k: 'glowSpot', x: 1150, y: 1000, at: 0.1 }], sfx: [['whimper', 0.2, 0.35]] }); }
  // 541 You hear a voice.  542 "Please don't leave me."
  { const p = pup({ face: 'sad' }); S(541, 541, { ...CH, actors: lilyScene(), cam: CU(p, 2.6), fx: [waves(1150, 860, 110)] }); }
  { const p = pup({ face: 'cry', talk: true }); S(542, 542, { ...CH, actors: [lily(), p, beam()], cam: CU(p, 3.0, { push: 1.12 }), sfx: [['whimper', 0, 0.3]] }); }
  // 543 You look at Lily.  544 Then at the puppy.
  { const c = codyC({ face: { look: [0.9, 0], brow: 0.5, ang: -0.4 } }); S(543, 543, { ...CH, actors: [c, ...lilyScene()], cam: CU(c, 2.4, { dx: 120 }) }); }
  { const c = codyC({ face: { look: [0.6, 0.8], brow: 0.5, ang: -0.4 } }); S(544, 544, { ...CH, actors: [c, ...lilyScene()], cam: CU(c, 2.4, { dx: 120, push: 1.12 }) }); }
  // 545 Behind you, the tunnel begins filling faster.
  S(545, 545, { bg: 'tunnel', bgo: { water: 0.16, rise: 0.05, hatch: 1 }, actors: [], cam: cam(800, 640, 1.1, 760, 700, 1.25), fx: [{ k: 'spray', x: 960, y: 820 }], sfx: [['rush', 0, 0.55], ['rumble', 0.6, 0.3]] });
  // 546 You could leave the puppy.  547 You could carry Lily out.  548 You could get everyone to safety.
  S(546, 548, { ...CH, blur: 6, actors: lilyScene(), cam: cam(960, 600, 1.1), dark: 0.25, over: [{ k: 'icons', items: [{ icon: '🐶', label: 'LEAVE IT', x: 560, y: 520, at: 0.1, c: '#ff8a8a' }, { icon: '👧', label: 'CARRY LILY', x: 960, y: 520, at: h.LS[547] - h.LS[546], c: '#ffd84a' }, { icon: '🚪', label: 'GET OUT', x: 1360, y: 520, at: h.LS[548] - h.LS[546], c: '#8ad8a8' }] }], sfx: [['pop', 0.1, 0.3], ['pop', h.LS[547] - h.LS[546], 0.3], ['pop', h.LS[548] - h.LS[546], 0.3], ['tick', 0, 0.2]] });
  // 549 But Lily refuses to move.
  { const l = lily({ face: 'determined', anim: 'headshake' }); S(549, 549, { ...CH, actors: [codyC({ pose: 'reachR' }), l, pup(), beam()], cam: TWO(codyC(), l, 1.7) }); }
  // 550 You hear another sound.  551 A deep, low rumble.  552 The tunnel ceiling shakes.
  { const c = codyC({ face: { look: [0, -1], brow: 0.9, eye: 1.2 } }); S(550, 550, { ...CH, actors: [c, ...lilyScene()], cam: CU(c, 2.4, { dx: 80 }), fx: [waves(800, 300)] }); }
  S(551, 551, { ...CH, actors: [codyC({ face: 'scared' }), ...lilyScene({ lily: { face: 'scared' } })], cam: shake(cam(960, 640, 1.1), 0.5), fx: [{ k: 'dust', n: 30 }], sfx: [['rumble', 0, 0.55]] });
  S(552, 552, { ...CH, actors: [], cam: { ...cam(960, 260, 1.4, 960, 240, 1.5), shake: 0.9 }, fx: [{ k: 'debris', n: 24 }, { k: 'dust', n: 30 }], sfx: [['rumble', 0, 0.55], ['crack', 0.3, 0.35]] });
  // 553 You look at the puppy.  554 You look at your sister.
  { const p = pup({ face: 'scared' }); S(553, 553, { ...CH, actors: lilyScene({ pup: { face: 'scared' } }), cam: CU(p, 2.8), fx: [{ k: 'dust', n: 12 }] }); }
  { const l = lily({ face: 'scared' }); S(554, 554, { ...CH, actors: [l, pup(), beam()], cam: CU(l, 2.6), fx: [{ k: 'dust', n: 12 }] }); }

  // ---- "Small things still count" ----
  // 555 Then you hear your mother's voice.
  { const c = codyC({ face: { closed: true, brow: 0.4, ang: -0.3 } }); S(555, 555, { ...CH, actors: [c, ...lilyScene()], cam: CU(c, 2.6, { dx: 60, push: 1.12 }), fx: [waves(820, 380)], sfx: [['drone', 0, 0.25]] }); }
  // 556 "Small things still count, Cody."
  { const g = A('grace', 1100, 1060, 0.6, { face: 'happy', talk: true }); S(556, 556, { bg: 'kitchen', actors: [g], cam: MS(g, 1.5), over: [mem], tr: 'flash', sfx: [['echo', 0, 0.25]] }); }
  // 557 You remember all those years.
  { S(557, 557, { bg: 'kitchen', actors: [A('grace', 1250, 1060, 0.6, { face: 'happy', pose: 'holdFront', opt: { hold: { R: 'bowl' } } }), cody(760, 1060, { face: 'happy' })], cam: cam(1000, 620, 1.2, 1000, 620, 1.28), over: [mem] }); }
  // 558 All those ordinary mornings.
  { S(558, 558, { bg: 'kitchen', actors: [cody(700, 1060, { face: 'chew', anim: 'chew', pose: 'eatR', opt: { hold: { R: 'fork' } } }), A('lily', 1050, 1060, 0.56, { face: 'happy', anim: 'bounce' }), N('dog:biscuit', 1400, 1060, 0.85, { face: 'happy', anim: 'bounce' })], cam: cam(1050, 680, 1.25, 1050, 680, 1.32), over: [mem], sfx: [['crunch', 0.3, 0.25]] }); }
  // 559 All those times she repeated it.
  { const g = A('grace', 1000, 1060, 0.6, { face: 'happy', talk: true, pose: 'pointUpR' }); S(559, 559, { bg: 'kitchen', bgo: { eve: 1 }, actors: [g], cam: CU(g, 2.0, { push: 1.12 }), over: [mem, { k: 'bigtext', text: 'SMALL THINGS STILL COUNT', x: 1440, y: 150, size: 52, c: '#ffd84a', rot: -0.03, at: 0.2 }], sfx: [['echo', 0, 0.25]] }); }

  // ---- the rescue ----
  // 560 You reach for the puppy.
  { const c = wet(1390, 1040, { kneel: 1, flip: 1, face: 'determined', pose: 'reachR', z: 2 }); S(560, 560, { ...CH, actors: [c, ...lilyScene({ lily: { face: 'scared' } })], cam: cam(1180, 840, 1.6), tr: 'flash' }); }
  // 561 You pull its trapped leg free.
  { const c = wet(1390, 1040, { kneel: 1, flip: 1, face: { brow: -0.5, ang: 0.4, lid: 0.3, mouth: 0.3, sweat: 1 }, pose: 'pull', z: 2, kf: [[0.2, { lean: 0.2, d: 0.4 }]] }), b = beam({ kf: [[0.25, { x: 1260, y: 960, rot: -0.45, d: 0.3 }], [0.55, { x: 1620, y: 1070, rot: 0.25, d: 0.35 }]] }); S(561, 561, { ...CH, actors: [c, lily({ face: 'worried' }), pup({ kf: [[0.7, { face: 'happy' }]] }), b], cam: cam(1200, 860, 1.6), fx: [{ k: 'sparkle', x: 1150, y: 980, at: 0.8 }], sfx: [['thud', 0.6, 0.4], ['whimper', 0.8, 0.25]] }); }
  // 562 Lily grabs your hand.
  { const c = wet(960, 1060, { face: 'determined', pose: 'reachR' }), l = A('lily', 1250, 1060, 0.58, { flip: 1, face: 'cry', pose: 'reachR' }); S(562, 562, { ...CH, actors: [c, l, pup({ x: 1550, opt: { pose: 'stand' }, face: 'happy' })], cam: cam(1110, 760, 1.8, 1110, 760, 1.9), fx: [{ k: 'hearts', x: 1100, y: 700, n: 3 }], sfx: [['pop', 0.2, 0.25]] }); }
  // 563 You carry the puppy.  564 You guide Lily toward the hatch.
  const carry = (x, o = {}) => [wet(x, 1060, { face: 'determined', pose: 'holdFront', z: 2, ...o.c }), N('dog:puppy', x + (o.c?.flip ? -30 : 30), 870, 0.5, { face: 'happy', z: 3, ...o.p })];
  S(563, 563, { ...CH, actors: [...carry(900), A('lily', 1250, 1060, 0.58, { flip: 1, face: 'sad' })], cam: cam(1050, 720, 1.6, 1050, 730, 1.7), sfx: [['whimper', 0.3, 0.2]] });
  { S(564, 564, { ...CH, bgo: { water: 0.06, rise: 0.02 }, actors: [...carry(900, { c: { flip: 1, kf: [[0.05, { walk: [260], d: 2.2 }]] }, p: { flip: 1, kf: [[0.05, { x: 230, d: 2.2, e: 'lin' }]] } }), A('lily', 1200, 1060, 0.58, { flip: 1, face: 'scared', pose: 'reachL', kf: [[0.2, { walk: [520], d: 2.0 }]] })], cam: cam(900, 700, 1.25, 600, 700, 1.25), fx: [{ k: 'dust', n: 10 }], sfx: [['splash', 0.2, 0.3], ['splash', 0.9, 0.3], ['rumble', 1.0, 0.3]] }); }
}
