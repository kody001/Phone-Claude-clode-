// Lines 22-75: the easy first week: Monday morning, school with Gerald, Derek and Princess.
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const ST = [[0.14, 0.08], [0.14, 0.08]], dust = { k: 'dust', n: 30 };
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const bis = (x, y, o = {}) => N('dog:biscuit', x, y, 0.95, o);
  const lab = (text, icon, c) => ({ k: 'label', text, icon, c, at: 0, dur: 2.6 });

  // 22 The first week, life becomes ridiculously easy.
  { const c = cody(980, 1000, { pose: 'armsUp', face: 'happy', anim: 'bounce' }); S(22, 22, { bg: 'street', actors: [c, bis(1350, 1010, { opt: { happy: true } })], cam: cam(1060, 560, 1.15, 1000, 540, 1.25), over: [lab('WEEK ONE', '📅')], cap: { y: 290 }, fx: [{ k: 'sparkle', x: 980, y: 520, r: 320 }], tr: 'dip', sfx: [['ding', 0.1, 0.5]] }); }
  // 23 You wake up on Monday morning.
  { const c = cody(620, 880, { sit: 1, pose: 'armsUp', face: 'tired', kf: [[0.5, { face: 'calm' }]] }); S(23, 23, { bg: 'bedroom', actors: [c], cam: MS(c, 1.5), over: [lab('MONDAY', '☀', '#ffb84a')], cap: { y: 290, x: 1100 }, sfx: [['chirp', 0.1, 0.4], ['yawn', 0.3, 0.4]] }); }
  // 24 Biscuit follows you into the bathroom.
  { const c = cody(-150, 1010, { kf: [[0, { walk: [760], d: 1.5 }]] }), b = bis(-500, 1010, { opt: { pose: 'walk' }, kf: [[0.15, { walk: [380], d: 1.5 }]], s: 0.85 }); S(24, 24, { bg: 'bathroom', actors: [c, b], cam: cam(700, 560, 1.1, 640, 560, 1.15), sfx: [['steps', 0, 0.4], ['door', 0, 0.3]] }); }
  // 25 "Your mother is making eggs."
  { const b = bis(380, 1010, { s: 0.95, talk: true, face: { brow: 0.3 } }); S(25, 25, { bg: 'bathroom', actors: [b, cody(760, 1010)], cam: CU(b, 2.5), cap: { x: 1180, y: 220 } }); }
  // 26 You look at him.
  { const c = cody(760, 1010, { face: 'stare', tilt: -0.08 }); S(26, 26, { bg: 'bathroom', actors: [c], cam: CU(c, 2.6) }); }
  // 27 "How do you know?"
  { const c = cody(760, 1010, { face: 'confused', talk: true, pose: 'shrug' }); S(27, 27, { bg: 'bathroom', actors: [c], cam: MS(c, 1.9) }); }
  // 28 "Kitchen window. I have eyes."
  { const b = bis(380, 1010, { talk: true, face: 'smug' }); S(28, 28, { bg: 'bathroom', actors: [b], cam: CU(b, 2.4, { sx: 30 }), cap: { x: 1180, y: 220 } }); }
  // 29 Fair enough.
  { const c = cody(760, 1010, { pose: 'shrug', face: { brow: 0.6, lid: 0.3 } }); S(29, 29, { bg: 'bathroom', actors: [c, bis(380, 1010)], cam: TWO(c, bis(380, 1010), 1.3), sfx: [['boing', 0.1, 0.3]] }); }
  // 30 You walk downstairs.
  { const c = cody(-120, 1010, { kf: [[0, { walk: [1150], d: 1.6 }]] }), b = bis(-420, 1010, { s: 0.85, opt: { pose: 'walk' }, kf: [[0.1, { walk: [800], d: 1.6 }]] }); S(30, 30, { bg: 'livingroom', actors: [c, b], cam: cam(700, 560, 1.05, 900, 560, 1.12), sfx: [['steps', 0, 0.45]] }); }
  // 31 Your mother, Grace, stands beside the stove.
  const gr = (o = {}) => A('graceApron', 1640, 1000, 0.6, { arms: [[0.14, 0.08], [0.32, -1.3]], opt: { hold: { R: 'pan' } }, face: 'calm', ...o });
  { const g = gr(); S(31, 31, { bg: 'kitchen', actors: [g], cam: MS(g, 1.45, { dx: -120 }), fx: [{ k: 'steam', x: 1760, y: 640 }, dust], over: [{ k: 'name', text: 'MOM (GRACE)', x: 1640, y: 340, at: 'w:grace', c: '#c88aff' }], cap: { x: 760, y: 200 }, sfx: [['sizzle', 0, 0.35]] }); }
  // 32 She has already packed your lunch.
  { const g = gr({ arms: [[0.14, 0.08], [0.9, -0.3]], opt: { hold: { R: 'lunchbox' } }, face: 'happy' }), c = cody(1150, 1010, { face: 'happy' }); S(32, 32, { bg: 'kitchen', actors: [g, c], cam: TWO(c, g, 1.25), fx: [dust], sfx: [['pop', 0.3, 0.4]] }); }
  // 33 Biscuit follows you.
  { const b = bis(200, 1010, { s: 0.9, opt: { pose: 'walk' }, kf: [[0, { walk: [760], d: 1.0 }], [0.75, { set: { pose: 'sit' } }]] }), c = cody(1150, 1010, { arms: [[0.32, -1.3], [0.14, 0.08]], opt: { hold: { L: 'lunchbox' } } }); S(33, 33, { bg: 'kitchen', actors: [b, c, gr({ face: 'calm' })], cam: cam(820, 600, 1.2, 900, 600, 1.25), sfx: [['steps', 0, 0.3]] }); }
  // 34 "Tell her to add chicken."
  { const b = bis(760, 1010, { talk: true, face: 'love', opt: { happy: true } }); S(34, 34, { bg: 'kitchen', actors: [b], cam: CU(b, 2.4), cap: { x: 1250, y: 220 } }); }
  // 35 You ignore him.
  { const c = cody(1150, 1010, { face: { lid: 0.5, brow: -0.2 }, tilt: 0.12, arms: [[0.32, -1.3], [0.14, 0.08]], opt: { hold: { L: 'lunchbox' } } }); S(35, 35, { bg: 'kitchen', actors: [c], cam: CU(c, 2.4) }); }
  // 36 "Tell her I said please."
  { const b = bis(760, 1010, { talk: true, face: { brow: 0.8, ang: -0.5, eye: 1.35 } }); S(36, 36, { bg: 'kitchen', actors: [b], cam: CU(b, 2.9, { push: 1.1 }), fx: [{ k: 'sparkle', x: 760, y: 780, r: 160, n: 6 }], cap: { x: 1250, y: 220 } }); }
  // 37 You ignore him harder.
  { const c = cody(1150, 1010, { face: { lid: 0.9, brow: -0.4, ang: 0.2 }, tilt: -0.15, anim: 'headshake', arms: [[0.32, -1.3], [0.14, 0.08]], opt: { hold: { L: 'lunchbox' } } }); S(37, 37, { bg: 'kitchen', actors: [c], cam: CU(c, 2.6, { push: 1.12 }) }); }
  // 38 He sighs.
  { const b = bis(760, 1010, { face: 'tired', kf: [[0.2, { squash: -0.06, d: 0.5 }]] }); S(38, 38, { bg: 'kitchen', actors: [b], cam: CU(b, 2.4), sfx: [['sigh', 0.1, 0.4]] }); }
  // 39 "Humans are terrible negotiators."
  { const b = bis(760, 1010, { talk: true, face: 'annoyed', opt: { pose: 'lie' } }), c = cody(1150, 1010); S(39, 39, { bg: 'kitchen', actors: [b, c, gr({ face: 'happy' })], cam: cam(900, 620, 1.35, 840, 650, 1.45), cap: { y: 200 } }); }
  // 40 At Ifventure High School, things get even better.
  { const c = cody(700, 1050, { kf: [[0, { walk: [1000], d: 3 }]], s: 0.5 }); S(40, 40, { bg: 'schoolExt', actors: [c], cam: cam(960, 470, 1.0, 960, 500, 1.12), tr: 'dip', fx: [{ k: 'leaves', n: 14 }], sfx: [['bell', 0.2, 0.4]] }); }
  // 41 Your history teacher, Mr. Peterson, asks a question.
  const pet = (o = {}) => A('peterson', 330, 1010, 0.62, { pose: 'pointR', face: 'calm', ...o });
  { const p = pet({ anim: 'gesture', kf: [['w:asks', { pose: 'pointR', face: { brow: 0.6, mouth: 0.15 } }]] }); S(41, 41, { bg: 'classroom', actors: [p], cam: cam(650, 520, 1.25, 600, 540, 1.35), over: [{ k: 'name', text: 'MR. PETERSON', x: 330, y: 390, at: 'w:peterson', c: '#9ad0ff' }], cap: { x: 1200, y: 200 } }); }
  // 42 Nobody raises their hand.
  const desks = (o = {}) => [A('mateA', 400, 1040, 0.55, { face: 'confused' }), A('mateB', 960, 1040, 0.55, { face: 'tired' }), A('cody', 1500, 1040, 0.55, { face: 'calm', ...o })];
  { S(42, 42, { bg: 'classDesks', actors: desks(), cam: cam(960, 560, 1.05, 960, 560, 1.1), sfx: [['crickets', 0, 0.5]] }); }
  // 43 Then a pigeon lands outside the classroom.
  const ger = (o = {}) => N('bird:pigeon', 1600, 622, 0.75, o);
  { const g = ger({ opt: { pose: 'fly' }, kf: [[0, { x: 2100, y: 300, d: 0 }], [0.05, { x: 1600, y: 622, d: 1.1, e: 'out' }], [0.55, { set: { pose: 'stand' } }]] }); S(43, 43, { bg: 'classroom', actors: [g, pet({ pose: 'stand' })], cam: cam(1300, 480, 1.4, 1450, 460, 1.6), sfx: [['flap', 0.05, 0.5], ['coo', 0.7, 0.4]] }); }
  // 44 Its name is Gerald.
  { const g = ger({ face: 'smug' }); S(44, 44, { bg: 'classroom', actors: [g], cam: CU(g, 3.2, { dy: 10 }), over: [{ k: 'name', text: 'GERALD', x: 1600, y: 500, at: 'w:gerald', c: '#b8c0ff' }], cap: { y: 200 }, sfx: [['pop', 'w:gerald', 0.4]] }); }
  // 45 Gerald has apparently been watching the school windows.
  { const g = ger({ face: 'focus', kf: [[0.3, { flip: 1 }], [0.65, { flip: 0 }]] }); S(45, 45, { bg: 'classroom', actors: [g], cam: CU(g, 2.6, { push: 1.1 }) }); }
  // 46 "Napoleon lost because he underestimated winter."
  { const g = ger({ talk: true, face: 'proud' }); S(46, 46, { bg: 'classroom', actors: [g], cam: CU(g, 3.4, { sx: -20 }), fx: [{ k: 'sparkle', x: 1600, y: 520, r: 150, n: 6, c: '#e8f4ff' }], cap: { y: 200 } }); }
  // 47 You blink.
  { const c = A('cody', 1500, 1040, 0.55, { face: 'stare', kf: [[0.35, { face: { closed: true }, fd: 0.02 }], [0.48, { face: 'stare', fd: 0.02 }]] }); S(47, 47, { bg: 'classDesks', actors: [c], cam: CU(c, 2.8), sfx: [['blink', 0.35, 0.4]] }); }
  // 48 The pigeon continues.
  { const g = ger({ face: 'smug' }); S(48, 48, { bg: 'classroom', actors: [g], cam: CU(g, 2.8) }); }
  // 49 "Also, your teacher has spinach in his teeth."
  { const g = ger({ talk: true, face: 'smug' }); S(49, 49, { bg: 'classroom', actors: [g], cam: CU(g, 3.2), cap: { y: 200 } }); }
  { const p = pet({ pose: 'stand', face: 'grin' }); S(49, 49, { start: h.wt(49, 'spinach') - 0.1, bg: 'classroom', actors: [p], cam: CU(p, 3.2, { dy: 40, push: 1.12 }), sfx: [['ding', 0.05, 0.4]], cap: { y: 200 } }); }
  // 50 You raise your hand.
  { S(50, 50, { bg: 'classDesks', actors: desks({ pose: 'raiseR', face: 'determined', kf: [[0, { pose: 'stand', pd: 0 }], [0.15, { pose: 'raiseR', pd: 0.25 }]] }), cam: cam(1300, 520, 1.4, 1350, 500, 1.5), sfx: [['whoosh', 0.15, 0.35]] }); }
  // 51 You answer the question perfectly.
  { const c = A('cody', 1500, 1040, 0.55, { face: 'proud', anim: 'gesture' }); S(51, 51, { bg: 'classDesks', actors: [c], cam: MS(c, 1.9), fx: [{ k: 'sparkle', x: 1500, y: 560, r: 300 }], sfx: [['sparkle', 0.2, 0.4]] }); }
  // 52 Mr. Peterson looks impressed.
  { const p = pet({ pose: 'stand', face: 'surprised', kf: [[0.45, { face: 'happy' }]] }); S(52, 52, { bg: 'classroom', actors: [p], cam: CU(p, 2.6, { dy: 20 }), sfx: [['ding', 0.4, 0.4]] }); }
  // 53 You get full marks.
  { const c = A('cody', 1300, 1040, 0.6, { pose: 'cheer', face: 'grin', anim: 'bounce', opt: { hold: { R: 'contract' } } }); S(53, 53, { bg: 'classroom', actors: [c], cam: cam(1250, 560, 1.3, 1250, 560, 1.38), over: [{ k: 'stamp', text: 'A+', x: 620, y: 440, at: 0.1, size: 200 }], fx: [{ k: 'confetti', n: 60 }], cap: { x: 620, y: 200 }, sfx: [['stamp', 0.1, 0.6], ['cheer', 0.2, 0.25]] }); }
  // 54 Gerald receives half your sandwich.
  { const g = ger({ face: 'happy', anim: 'bounce' }), c = A('cody', 1250, 1040, 0.62, { pose: 'reachR', opt: { hold: { R: ['sandwich', { s: 0.7 }] } } }); S(54, 54, { bg: 'classroom', actors: [c, g], cam: cam(1420, 560, 1.5, 1450, 560, 1.55), fx: [{ k: 'hearts', x: 1600, y: 520, r: 120, n: 4 }], sfx: [['coo', 0.3, 0.5]] }); }
  // 55 It's a fair business arrangement.
  { const g = ger({ face: 'proud', anim: 'nod' }), c = A('cody', 1250, 1040, 0.62, { pose: 'reachR', face: 'proud', anim: 'nod' }); S(55, 55, { bg: 'classroom', actors: [c, g], cam: TWO(c, g, 1.5, { dy: 60 }), over: [{ k: 'stamp', text: 'DEAL', x: 760, y: 380, at: 0.3, c: '#2aa83a', size: 110 }], sfx: [['stamp', 0.3, 0.5]] }); }
  // 56 By Wednesday, you discover something useful.
  { const c = cody(800, 1010, { face: 'happy', pose: 'holdR', opt: { hold: { R: 'basketball' } } }); S(56, 56, { bg: 'yard', actors: [c], cam: cam(900, 560, 1.1, 900, 560, 1.18), over: [lab('WEDNESDAY', '🌤', '#7ad0ff')], cap: { y: 290 }, tr: 'dip', fx: [dust] }); }
  // 57 Your neighbor, Derek Collins, hates you.
  const der = (o = {}) => A('derek', 1450, 1000, 0.62, { face: 'angry', pose: 'crossed', ...o });
  { const d = der({ anim: 'tremble' }); S(57, 57, { bg: 'yard', actors: [d, cody(600, 1010, { pose: 'holdR', opt: { hold: { R: 'basketball' } } })], cam: MS(d, 1.5, { dx: -150 }), over: [{ k: 'name', text: 'DEREK COLLINS', x: 1450, y: 300, at: 'w:derek', c: '#ff9a8a' }], cap: { x: 700, y: 200 }, sfx: [['grumble', 0.2, 0.5]] }); }
  // 58 He is the kind of person who complains about everything.
  { const d = der({ pose: 'fists', anim: 'shake', face: 'mad' }); S(58, 58, { bg: 'yard', actors: [d], cam: CU(d, 2.0, { push: 1.12 }), fx: [{ k: 'voices', n: 5, words: ['TOO LOUD', 'NO!', 'UGH', 'KIDS!', 'QUIET'], icons: ['😠', '💢', '😤', '📢', '🙄'], x0: 1100, x1: 1800, y0: 120, y1: 600 }], cap: { x: 700, y: 200 } }); }
  // 59 Your basketball is too loud.
  { const c = cody(700, 1010, { pose: 'reachR', face: 'happy' }), d = der({ pose: 'pointL', face: 'mad' }), ball = P('basketball', 860, 1010, 0.6, { kf: Array.from({ length: 6 }, (_, i) => [i / 6, { y: i % 2 ? 1010 : 820, d: 1 / 12 * 1.6, e: i % 2 ? 'in' : 'out' }]) }); S(59, 59, { bg: 'yard', actors: [c, ball, d], cam: cam(1050, 600, 1.2), sfx: [['bounce', 0.08, 0.5], ['bounce', 0.4, 0.5], ['bounce', 0.72, 0.5]] }); }
  // 60 Your music is too loud.
  { const d = der({ pose: 'coverEars', face: 'mad', anim: 'shake' }); S(60, 60, { bg: 'yard', actors: [P('speaker', 560, 1010, 0.8), cody(800, 1010, { anim: 'bounce', face: 'grin', pose: 'cheer' }), d], cam: cam(1000, 600, 1.15), fx: [{ k: 'notes', x: 600, y: 560, r: 300 }], sfx: [['music', 0, 0.35]] }); }
  // 61 Your existence is apparently too loud.
  { const d = der({ pose: 'fists', face: 'scream', anim: 'shake' }), c = cody(1000, 1010, { face: 'stare' }); S(61, 61, { bg: 'yard', actors: [c, d], cam: TWO(c, d, 1.35, { push: 1.08 }), fx: [{ k: 'shock', x: 1450, y: 330, s: 0.8, c: '#ff5a4a' }], sfx: [['grumble', 0.1, 0.5]] }); }
  // 62 But his cat, Princess, has other information.
  const pri = (o = {}) => N('cat:princess', 1250, 1000, 0.95, o);
  { const p = pri({ face: 'smug' }); S(62, 62, { bg: 'yard', actors: [p, cody(700, 1010)], cam: CU(p, 2.0, { dy: 60 }), over: [{ k: 'name', text: 'PRINCESS', x: 1250, y: 700, at: 'w:princess', c: '#ffb6d8' }], cap: { y: 200, x: 700 }, sfx: [['meow', 'w:princess', 0.4]] }); }
  // 63 "He hides money inside the garden shed."
  { const p = pri({ talk: true, face: 'smug' }); S(63, 63, { bg: 'yard', actors: [p], cam: CU(p, 2.6), cap: { y: 200, x: 700 } }); }
  // 64 You pause.
  { const c = cody(700, 1010, { face: 'stare' }); S(64, 64, { bg: 'yard', actors: [c], cam: CU(c, 2.7, { push: 1.1 }) }); }
  // 65 "Why are you telling me?"
  { const c = cody(700, 1010, { face: 'confused', talk: true, pose: 'shrug' }); S(65, 65, { bg: 'yard', actors: [c, pri()], cam: TWO(c, pri(), 1.35) }); }
  // 66 "Because he calls me fat."
  { const p = pri({ talk: true, face: 'annoyed' }); S(66, 66, { bg: 'yard', actors: [p], cam: CU(p, 2.8, { push: 1.1 }), cap: { y: 200, x: 700 }, fx: [{ k: 'shock', x: 1250, y: 680, s: 0.5, c: '#ff5a4a' }] }); }
  // 67 Interesting.
  { const c = cody(700, 1010, { face: 'smug', pose: 'thinkR' }); S(67, 67, { bg: 'yard', actors: [c], cam: CU(c, 2.5, { dy: 30 }), sfx: [['ding', 0.2, 0.35]] }); }
  // 68 You discover Derek has been secretly using your garden.
  { const c = cody(500, 1010, { face: 'surprised', pose: 'pointR' }); S(68, 68, { bg: 'yard', bgo: { junk: 1 }, actors: [c, P('furniture', 1250, 1010, 1.1)], cam: cam(900, 600, 1.1, 1000, 600, 1.2), tr: 'dip', sfx: [['sting', 0.1, 0.35]] }); }
  // 69 He has been dumping old furniture there.
  { const d = der({ x: 1700, face: 'smug', pose: 'holdFront', opt: { hold: { L: ['lamp', { s: 0.35, on: false }] } }, kf: [[0, { walk: [1500], d: 1.4 }]] }); S(69, 69, { bg: 'yard', bgo: { junk: 1 }, actors: [P('furniture', 1150, 1010, 1.1), d], cam: cam(1300, 600, 1.35, 1330, 600, 1.4), sfx: [['thud', 0.6, 0.5]] }); }
  // 70 You show your mother the evidence.
  { const c = cody(800, 1010, { pose: 'phoneR', opt: { hold: { R: 'phone' } }, face: 'determined' }), g = A('grace', 1250, 1000, 0.6, { face: 'surprised', kf: [[0.5, { face: 'angry' }]] }); S(70, 70, { bg: 'livingroom', actors: [c, g], cam: TWO(c, g, 1.35), sfx: [['gasp', 0.4, 0.4]] }); }
  // 71 Derek receives a very unpleasant visit.
  { const g = A('grace', 800, 1000, 0.6, { pose: 'hips', face: 'angry', anim: 'gesture' }), d = der({ x: 1250, pose: 'stand', face: 'scared', anim: 'tremble' }); S(71, 71, { bg: 'street', actors: [g, d], cam: TWO(g, d, 1.3, { push: 1.1 }), sfx: [['door', 0, 0.4], ['angry', 0.3, 0.35]] }); }
  // 72 And you finally get your apology.
  { const d = der({ x: 1250, pose: 'stand', face: 'sad', lean: -0.15 }), c = cody(750, 1010, { face: 'proud', pose: 'hips' }); S(72, 72, { bg: 'street', actors: [c, d], cam: TWO(c, d, 1.3), fx: [{ k: 'sparkle', x: 750, y: 520, r: 200, n: 6 }] }); }
  // 73 Princess receives tuna.
  { const p = pri({ x: 1000, face: 'love', anim: 'chew' }); S(73, 73, { bg: 'yard', actors: [P('tuna', 1130, 1010, 1), p], cam: CU(p, 2.0, { dy: 80 }), fx: [{ k: 'hearts', x: 1000, y: 650, r: 200, n: 5 }], sfx: [['meow', 0.2, 0.4]] }); }
  // 74 Everybody wins.
  { S(74, 74, { bg: 'yard', actors: [cody(700, 1010, { pose: 'cheer', face: 'grin', anim: 'bounce' }), A('grace', 1050, 1000, 0.58, { face: 'happy' }), pri({ x: 1350, face: 'happy' })], cam: wide(1.05, 1.1), fx: [{ k: 'confetti', n: 50 }], sfx: [['cheer', 0, 0.3]] }); }
  // 75 Except Derek.
  { const d = der({ x: 960, face: 'cry', pose: 'stand' }); S(75, 75, { bg: 'street', actors: [d], cam: MS(d, 1.6), fx: [{ k: 'rain', n: 120 }], grade: { c: '#3a4a6a', a: 0.5, mode: 'multiply' }, sfx: [['trombone', 0.05, 0.5]] }); }
}
