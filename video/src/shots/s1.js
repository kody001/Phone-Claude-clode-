// Lines 1-21: the kitchen cold open, then "you can understand EVERY animal".
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const K = { bg: 'kitchen' };
  const EAT = [[0.32, -1.3], [0.22, -2.35]], HOLDBOX = [[0.32, -1.3], [0.14, 0.08]];
  const cody = (o = {}) => A('cody', 1180, 1010, 0.62, { arms: EAT, anim: 'chew', opt: { hold: { L: 'cereal' } }, face: 'chew', ...o });
  const bis = (o = {}) => N('dog:biscuit', 560, 1000, 0.95, o);
  const dust = { k: 'dust', n: 36 };

  // 1 You stand in the kitchen, eating cereal straight from the box.
  { const c = cody(); S(1, 1, { ...K, actors: [c, bis({ opt: { happy: false } })], cam: cam(1000, 560, 1.12, 1040, 560, 1.22), fx: [dust], tr: 'dip', sfx: [['crunch', 0.25, 0.6], ['crunch', 0.6, 0.6], ['crunch', 0.85, 0.5]] }); }
  // 2 Your dog, Biscuit, sits beside the fridge.
  { const b = bis(); S(2, 2, { ...K, actors: [b, cody({ x: 1500 })], cam: CU(b, 1.9, { dy: 60, sx: -60 }), fx: [dust], over: [{ k: 'name', text: 'BISCUIT', x: 560, y: 660, at: 'w:biscuit', c: '#ffd84a' }], cap: { y: 170, x: 1100 }, sfx: [['pop', 'w:biscuit', 0.5]] }); }
  // 3 He looks at you.
  { const b = bis({ kf: [[0.3, { tilt: 0.12, d: 0.4 }]] }); S(3, 3, { ...K, actors: [b], cam: CU(b, 2.6, { push: 1.1 }), fx: [dust] }); }
  // 4 Then he speaks.
  { const b = bis({ face: { brow: 0.4 } }); S(4, 4, { ...K, actors: [b, cody({ x: 1500 })], cam: CU(b, 3.0, { push: 1.12 }), fx: [dust], sfx: [['whoosh', 0, 0.4]] }); }
  // 5 "Your mother knows about the broken vase."
  { const b = bis({ talk: true, face: { brow: 0.2, ang: 0.15 } }); S(5, 5, { ...K, actors: [b], cam: CU(b, 2.7, { dx: 40, push: 1.05 }), fx: [dust], cap: { x: 1120, y: 200 } }); }
  // 6 You stop chewing.
  { const c = cody({ kf: [['w:chewing', { face: 'stare', anim: 'none', fd: 0.1 }]] }); S(6, 6, { ...K, actors: [c], cam: CU(c, 2.5, { push: 1.04 }), sfx: [['crunch', 0.05, 0.6], ['record', 'w:chewing', 0.5]] }); }
  // 7 Biscuit continues.
  { const b = bis({ face: { brow: -0.2, lid: 0.25 } }), c = cody({ anim: 'none', face: 'stare' }); S(7, 7, { ...K, actors: [b, c], cam: TWO(b, c, 1.15, { dy: 160 }), fx: [dust] }); }
  // 8 "Also, your socks smell like a dead rat."
  { const b = bis({ talk: true, face: { brow: -0.2, ang: 0.2, lid: 0.3 } }); S(8, 8, { ...K, actors: [b], cam: CU(b, 2.6, { sx: 40 }), fx: [dust], cap: { x: 1120, y: 200 } }); }
  // 9 You slowly lower the cereal box.
  { const c = cody({ anim: 'none', face: 'stare', arms: [[0.32, -1.3], [0.22, -2.35]], kf: [[0.15, { arms: [[0.14, 0.08], [0.14, 0.08]], pd: 1.6 }]] }); S(9, 9, { ...K, actors: [c, bis()], cam: MS(c, 1.55, { push: 1.06 }) }); }
  // 10 "What?"
  { const c = cody({ anim: 'none', arms: [[0.14, 0.08], [0.14, 0.08]], face: 'shock', talk: true }); S(10, 10, { ...K, actors: [c], cam: CU(c, 2.9, { push: 1.15 }), sfx: [['sting', 0, 0.45]] }); }
  // 11 The dog tilts his head.
  { const b = bis({ kf: [[0.2, { tilt: 0.32, d: 0.45, e: 'back' }]] }); S(11, 11, { ...K, actors: [b], cam: CU(b, 2.5), sfx: [['boing', 0.25, 0.35]] }); }
  // 12 "Don't act surprised. I've been trying to tell you for weeks."
  { const b = bis({ talk: true, tilt: 0.32, face: 'annoyed', kf: [['w:i', { tilt: -0.05, d: 0.4 }]] }); S(12, 12, { ...K, actors: [b, cody({ x: 1500 })], cam: CU(b, 2.3, { sx: -50, push: 1.06 }), cap: { x: 1150, y: 190 } }); }
  // 13 You stare at him.
  { const c = cody({ anim: 'none', arms: [[0.14, 0.08], [0.14, 0.08]], face: 'stare' }); S(13, 13, { ...K, actors: [c], cam: CU(c, 2.7, { push: 1.12 }) }); }
  // 14 He stares back.
  { const b = bis({ face: 'stare' }); S(14, 14, { ...K, actors: [b], cam: CU(b, 2.7, { push: 1.12 }) }); }
  // 15 Then he asks something worse.
  { const b = bis(), c = cody({ anim: 'none', arms: [[0.14, 0.08], [0.14, 0.08]], face: 'worried' }); S(15, 15, { ...K, actors: [b, c], cam: TWO(b, c, 1.1, { dy: 180, push: 1.12 }) }); }
  // 16 "Can I have your chicken?"
  { const b = bis({ talk: true, face: 'love', opt: { happy: true } }); S(16, 16, { ...K, actors: [b], cam: CU(b, 2.5, { push: 1.08 }), fx: [{ k: 'hearts', x: 560, y: 640, r: 260, n: 6 }], cap: { x: 1150, y: 200 } }); }
  // 17 You scream.
  { const c = cody({ anim: 'shake', arms: [[2.45, 3.55], [2.45, 3.55]], face: 'scream', opt: {} }); S(17, 17, { ...K, actors: [c], cam: CU(c, 2.2, { push: 1.18, shake: 0.8 }), fx: [{ k: 'speed', a: 0.6 }], tr: 'flash', sfx: [['scream', 0, 0.7], ['boom', 0, 0.5]] }); }
  // 18 Nobody taught you how animals communicate.
  const ring = (k0 = 0) => [N('dog:biscuit', 420, 980, 0.8, { opt: { happy: true } }), N('cat:princess', 1500, 980, 0.8), N('bird:parrot', 1700, 560, 0.7, { opt: { pose: 'fly' } }), N('squirrel', 260, 520, 0.7), N('bird:pigeon', 1260, 300, 0.55, { opt: { pose: 'fly' } }), N('elephant', 1780, 1060, 0.45)];
  { const c = A('cody', 960, 1020, 0.6, { face: 'confused', pose: 'shrug' }); S(18, 18, { bg: 'globe', actors: [c, ...ring()], cam: cam(960, 560, 1.05, 960, 540, 1.12), tr: 'dip', sfx: [['whoosh', 0, 0.5]] }); }
  // 19 Nobody prepared you for what happens next.
  { const c = A('cody', 960, 1020, 0.62, { face: 'worried', anim: 'tremble' }); S(19, 19, { bg: 'void', actors: [c], cam: CU(c, 1.8, { push: 1.2 }), fx: [{ k: 'voices', n: 6, a: 0.5, sp: 0.25 }] }); }
  // 20 But somehow, you can understand EVERY animal on Earth.
  { const c = A('cody', 960, 1030, 0.55, { face: 'surprised', pose: 'armsUp', kf: [['w:every', { face: 'shock' }]] }); S(20, 20, { bg: 'globe', actors: [c, ...ring()], cam: cam(960, 540, 1.0, 960, 540, 1.06), noCaps: true, over: [{ k: 'title', at: 0, dur: 3.2 }], fx: [{ k: 'sparkle', x: 960, y: 520, r: 700, n: 20 }], tr: 'flash', sfx: [['riser', 0, 0.5], ['ding', 'w:every', 0.6]] }); }
  // 21 And they have a LOT to say.
  { const c = A('cody', 960, 1030, 0.62, { face: 'scared', pose: 'coverEars', anim: 'shake' }); S(21, 21, { bg: 'void', actors: [c, ...ring()], cam: cam(960, 560, 1.1, 960, 540, 1.25), fx: [{ k: 'voices', n: 14, sp: 0.7 }], sfx: [['chatter', 0, 0.5]] }); }
}
