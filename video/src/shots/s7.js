// Lines 395-478: summer withdrawal, the $500,000 festival, Oliver and Professor on stage, Midnight's warning, the embankment bursts.
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const lab = (text, icon, c) => ({ k: 'label', text, icon, c, at: 0, dur: 2.6 });
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const shake = (c, k = 0.5) => ({ ...c, shake: k });
  const NIGHT = { bg: 'bedroom', grade: { c: '#4a3a7a', a: 0.35, mode: 'multiply' } };

  // ---- summer: you disappear ----
  // 395 By the first week of summer, you disappear.
  { const c = cody(620, 880, { sit: 1, face: 'tired', pose: 'knees' }); S(395, 395, { ...NIGHT, actors: [c], cam: cam(760, 620, 1.15, 700, 640, 1.3), over: [lab('SUMMER', '☀', '#ffd84a')], tr: 'dip', fx: [{ k: 'dust', n: 30 }], sfx: [['wind', 0, 0.25]] }); }
  // 396 You stop accepting interviews.  397 You stop attending events.
  { S(396, 396, { bg: 'bedroom', blur: 8, actors: [], over: [{ k: 'calls', items: [{ label: 'MORNING SHOW', icon: '📺', c: '#e05a5a', sub: 'Declined', at: 0 }, { label: 'RADIO HOST', icon: '🎙', c: '#e05a5a', sub: 'Declined', at: 0.5 }, { label: 'MAGAZINE', icon: '📰', c: '#e05a5a', sub: 'Declined', at: 1.0 }] }], sfx: [['decline', 0.05, 0.4], ['decline', 0.55, 0.4], ['decline', 1.05, 0.4]] }); }
  { S(397, 397, { bg: 'livingroom', blur: 8, actors: [], over: [{ k: 'icons', items: [{ icon: '🎟', label: 'GALA', x: 620, y: 480, at: 0.1, c: '#c8a8f0' }, { icon: '🎤', label: 'TALK', x: 960, y: 480, at: 0.4, c: '#c8a8f0' }, { icon: '🎪', label: 'FAIR', x: 1300, y: 480, at: 0.7, c: '#c8a8f0' }] }, { k: 'stamp', text: 'CANCELLED', x: 960, y: 760, at: 1.1, c: '#ff4a5a', size: 100 }], sfx: [['pop', 0.1, 0.3], ['pop', 0.4, 0.3], ['pop', 0.7, 0.3], ['gavel', 1.1, 0.4]] }); }
  // 398 You even stop visiting the Ifventure Wildlife Center.
  { S(398, 398, { bg: 'wildlife', actors: [N('elephant', 1250, 900, 0.7, { face: 'sad' }), N('monkey', 700, 960, 0.7, { face: 'sad', flip: 1 })], cam: cam(960, 560, 1.05, 960, 580, 1.12), grade: { c: '#5a5a8a', a: 0.35, mode: 'multiply' }, fx: [{ k: 'leaves', n: 6 }], sfx: [['wind', 0, 0.3]] }); }
  // 399 Your family tries everything.
  { S(399, 399, { bg: 'livingroom', actors: [A('grace', 520, 1010, 0.6, { face: 'worried' }), A('marcus', 900, 1010, 0.58, { face: 'worried', pose: 'thinkR' }), A('lily', 1250, 1010, 0.58, { face: 'worried' }), N('dog:biscuit', 1550, 1010, 0.85, { face: 'sad' })], cam: cam(1000, 600, 1.08, 1000, 600, 1.14) }); }
  // 400 Your father takes you fishing.
  { const m = A('marcus', 300, 850, 0.55, { face: 'happy', pose: 'holdFront', opt: { hold: { R: 'rod' } } }), c = cody(620, 840, { s: 0.55, face: 'tired', pose: 'holdFront', opt: { hold: { R: 'rod' } } }); S(400, 400, { bg: 'lake', actors: [m, c], cam: cam(560, 620, 1.3, 600, 620, 1.36), fx: [{ k: 'ripples', x: 1000, y: 760 }], sfx: [['water', 0, 0.35]] }); }
  // 401 Your mother makes your favorite dinner.
  const tbl = () => P('table', 900, 1180, 0.9, { z: 5, opt: { w: 900, c: '#c8945a', cloth: '#f0e2c8' } });
  { const g = A('grace', 1300, 1060, 0.6, { z: 3, face: 'happy', pose: 'holdFront', opt: { hold: { R: ['plate', { as: 0.9 }] } } }); S(401, 401, { bg: 'kitchen', bgo: { eve: 1 }, actors: [cody(900, 1060, { z: 2, sit: 1, face: 'tired' }), tbl(), g], cam: cam(1060, 640, 1.25), fx: [{ k: 'steam', x: 1300, y: 600 }], sfx: [['sizzle', 0, 0.25]] }); }
  // 402 Lily leaves animal drawings outside your door.
  { const l = A('lily', 1340, 1010, 0.58, { face: 'sad', pose: 'reachL', opt: { hold: { L: ['drawing', { as: 0.35 }] } } }); S(402, 402, { bg: 'hallDoor', bgo: { drawings: 5 }, actors: [l], cam: cam(1060, 560, 1.15), sfx: [['paper', 0.3, 0.3]] }); }
  // 403 Nothing seems to work.
  { const c = cody(620, 880, { sit: 1, face: { lid: 0.5, brow: 0.2, ang: -0.3 } }); S(403, 403, { ...NIGHT, actors: [c], cam: CU(c, 2.2, { push: 1.1 }), dark: 0.2, sfx: [['clock', 0, 0.25]] }); }

  // ---- the invitation ----
  const LR = { bg: 'livingroom' };
  // 404 Then an invitation arrives.
  { S(404, 404, { ...LR, actors: [P('envelope', 960, 760, 1.4, { kf: [[0, { y: 200, rot: -0.6, d: 0 }], [0.05, { y: 760, rot: 0.05, d: 0.9, e: 'out' }]] })], cam: cam(960, 600, 1.3), fx: [{ k: 'sparkle', x: 960, y: 640, r: 260, n: 7 }], sfx: [['whoosh', 0.05, 0.35], ['ding', 0.9, 0.35]] }); }
  // 405 The Ifventure River Festival wants you.  406 It's the biggest event in town.
  { S(405, 405, { bg: 'festival', actors: [], cam: cam(1100, 420, 1.6, 1100, 440, 1.4), fx: [{ k: 'confetti', n: 30 }], sfx: [['cheer', 0, 0.25]] }); }
  { S(406, 406, { bg: 'festival', actors: [], cam: cam(960, 540, 1.0, 960, 540, 1.08), fx: [{ k: 'confetti', n: 50 }], sfx: [['crowd', 0, 0.3]] }); }
  // 407 The organizers expect exactly 12,000 people.
  { S(407, 407, { bg: 'riverwalk', blur: 6, actors: [], over: [{ k: 'views', from: 0, to: 12000, d: 1.8, label: 'PEOPLE', x: 960, y: 460, size: 170 }], sfx: [['counter', 0.1, 0.4]] }); }
  // 408 They offer your family $500,000.
  { S(408, 408, { ...LR, actors: [A('grace', 380, 1010, 0.6, { face: 'shock' }), A('marcus', 1540, 1010, 0.58, { face: 'shock' })], cam: cam(960, 560, 1.05), over: [{ k: 'offer', who: 'RIVER FESTIVAL', text: '$500,000', at: 'w:$50', y: 330 }], sfx: [['cash', 'w:$50', 0.45]] }); }
  // 409 All you need to do is appear.
  { const p = A('producer', 1250, 1010, 0.6, { face: 'grin', talk: true, pose: 'holdFront', opt: { hold: { R: 'contract' } } }); S(409, 409, { ...LR, actors: [p], cam: MS(p, 1.6) }); }
  // 410 You refuse.
  { const c = cody(700, 1010, { face: 'annoyed', pose: 'crossed', anim: 'headshake' }); S(410, 410, { ...LR, actors: [c], cam: CU(c, 2.2), sfx: [['thud', 0.1, 0.25]] }); }
  // 411 Then your mother explains something.
  { const g = A('grace', 1150, 1010, 0.6, { face: 'sad', talk: true, anim: 'gesture' }), c = cody(700, 1010, { face: 'annoyed', pose: 'crossed' }); S(411, 411, { ...LR, actors: [c, g], cam: TWO(c, g, 1.35) }); }
  // 412 The money could pay your father's debts.
  { const m = A('marcus', 900, 1010, 0.58, { face: 'worried', pose: 'holdFront', opt: { hold: { R: 'contract' } } }); S(412, 412, { bg: 'shop', actors: [m], cam: cam(1000, 600, 1.25), over: [{ k: 'icons', items: [{ icon: '🧾', label: 'DEBTS', x: 1450, y: 380, at: 'w:debts', c: '#ff8a6a' }] }], grade: { c: '#5a4a7a', a: 0.3, mode: 'multiply' } }); }
  // 413 It could cover Lily's school fees.
  { const l = A('lily', 960, 1050, 0.5, { face: 'happy', pose: 'waveR' }); S(413, 413, { bg: 'schoolExt', actors: [l], cam: cam(960, 640, 1.3), over: [{ k: 'icons', items: [{ icon: '🎒', label: 'SCHOOL', x: 1400, y: 380, at: 'w:school', c: '#7ad0ff' }] }] }); }
  // 414 It could finally give your family breathing room.
  { S(414, 414, { ...LR, actors: [A('grace', 600, 1010, 0.6, { face: 'calm' }), A('marcus', 960, 1010, 0.58, { face: 'calm' }), A('lily', 1300, 1010, 0.56, { face: 'happy' })], cam: cam(960, 600, 1.15, 960, 600, 1.08), fx: [{ k: 'glowSpot', x: 960, y: 300, r: 700, a: 0.3 }, { k: 'dust', n: 30 }], sfx: [['sigh', 0.3, 0.3]] }); }
  // 415 You agree.
  { const c = cody(800, 1010, { face: { brow: 0.3, ang: -0.2, lid: 0.2 }, anim: 'nod' }); S(415, 415, { ...LR, actors: [c, A('grace', 1250, 1010, 0.6, { face: 'happy' })], cam: CU(c, 2.1), sfx: [['ding', 0.4, 0.25]] }); }

  // ---- the Ifventure River Festival ----
  // 416 On Saturday, the festival begins.  417 The entire Ifventure Riverwalk is packed.
  { S(416, 416, { bg: 'festival', actors: [], cam: cam(960, 480, 1.25, 960, 540, 1.0), over: [lab('SATURDAY', '🎉', '#ffd84a')], fx: [{ k: 'confetti', n: 70 }], tr: 'flash', sfx: [['cheer', 0, 0.4], ['crowd', 0, 0.3]] }); }
  { S(416, 416, { start: h.LS[416] + 3.6, bg: 'stage', bgo: { audience: 1 }, actors: [], cam: cam(960, 400, 1.15, 960, 520, 1.0), fx: [{ k: 'confetti', n: 40 }], sfx: [['applause', 0, 0.3]] }); }
  { S(417, 417, { bg: 'riverwalk', actors: [], cam: cam(700, 560, 1.2, 1250, 560, 1.2), sfx: [['crowd', 0, 0.35]] }); }
  // 418 There are food stalls.  419 There are music performances.
  { S(418, 419, { bg: 'festival', actors: [P('speaker', 1600, 1010, 0.8), A('fanC', 1350, 1010, 0.5, { face: 'grin', anim: 'sway' })], cam: cam(380, 560, 1.7, 1450, 620, 1.4), fx: [{ k: 'notes', x: 1550, y: 560 }], sfx: [['music', 0, 0.3]] }); }
  // 420 There are animal displays.
  { S(420, 420, { bg: 'festival', actors: [P('barrier', 700, 1010, 1, { opt: { broken: false } }), P('barrier', 1100, 1010, 1, { opt: { broken: false } }), N('bird:duck', 760, 1000, 0.6), N('bird:duckling', 900, 1000, 0.5), N('horse', 1350, 1010, 0.55, { face: 'calm' }), N('rabbitToy', 1050, 1000, 0.4)], cam: cam(1000, 720, 1.3), sfx: [['quack', 0.2, 0.3]] }); }
  // 421 There are cameras everywhere.
  { S(421, 421, { bg: 'festival', actors: [P('camera', 400, 1080, 0.9), P('camera', 1520, 1080, 0.9, { flip: 1 }), A('fanA', 960, 1060, 0.55, { pose: 'phoneFront', opt: { hold: { R: 'phone' } }, face: 'grin' })], cam: cam(960, 640, 1.1), fx: [{ k: 'flash', at: 0.3 }, { k: 'flash', at: 1.0 }], sfx: [['shutter', 0.3, 0.35], ['shutter', 1.0, 0.35]] }); }
  // ---- on stage ----
  const ST = { bg: 'stage' }, STA = { bg: 'stage', bgo: { audience: 1 } }; // the audience layer only in wide crowd shots
  const oliver = (o = {}) => A('oliver', 560, 960, 0.6, { face: 'grin', pose: 'holdR', opt: { hold: { R: 'mic' } }, ...o });
  const codyS = (o = {}) => cody(1000, 960, { s: 0.6, face: 'worried', ...o });
  const stand = () => P('stand', 1420, 960, 1.0);
  const prof = (o = {}) => N('bird:grey', 1420, 610, 0.85, { face: 'calm', ...o });
  // 422 You stand on a huge stage.
  { S(422, 422, { ...STA, actors: [codyS({ s: 0.5 })], cam: cam(960, 500, 1.0, 1000, 560, 1.2), fx: [{ k: 'glowSpot', x: 1000, y: 0, r: 600, a: 0.4 }], sfx: [['crowd', 0, 0.35]] }); }
  // 423 A presenter named Oliver holds the microphone.  424 He introduces you.
  { const o = oliver(); S(423, 423, { ...ST, actors: [o], cam: CU(o, 1.6, { dy: 90 }), over: [{ k: 'name', text: 'OLIVER', x: 560, y: 300, at: 'w:oliver', c: '#c88aff' }] }); }
  { const o = oliver({ talk: true, pose: 'pointR', opt: { hold: { L: 'mic' } } }); S(424, 424, { ...ST, actors: [o, codyS({ face: 'grin' })], cam: TWO(o, codyS(), 1.25), sfx: [['applause', 0.5, 0.35]] }); }
  // 425 The crowd starts chanting.  426 "ANIMAL BOY! ANIMAL BOY!"
  { S(425, 425, { ...STA, actors: [oliver({ pose: 'armsUp' }), codyS()], cam: cam(800, 640, 1.0, 800, 640, 1.06), sfx: [['crowd', 0, 0.45]] }); }
  { S(426, 426, { ...STA, actors: [oliver({ pose: 'armsUp' }), codyS({ face: 'grin' })], cam: cam(800, 640, 1.06, 800, 640, 1.12), over: [{ k: 'chant', text: 'ANIMAL BOY!' }], sfx: [['chant', 0, 0.45]] }); }
  // 427 You wave awkwardly.  428 You feel like a chicken at a wedding.
  { const c = codyS({ face: { brow: 0.5, ang: -0.2, mouth: 0.15, sweat: 1 }, pose: 'waveR', anim: 'wave' }); S(427, 427, { ...ST, actors: [c], cam: CU(c, 2.0) }); }
  { const ck = N('bird:chicken', 960, 900, 0.9, { face: { eye: 1.3, brow: 0.6, sweat: 1 }, anim: 'tremble' }); S(428, 428, { bg: 'stage', actors: [ck], cam: CU(ck, 2.2), fx: [{ k: 'glowSpot', x: 960, y: 0, r: 500, a: 0.5 }, { k: 'confetti', n: 20 }], sfx: [['cluck', 0.2, 0.4], ['chuckle', 0.6, 0.25]] }); }
  // 429 Then Oliver brings out a special guest.
  { const p = prof({ kf: [[0, { x: 1950, d: 0 }], [0.1, { x: 1420, d: 1.4, e: 'out' }]] }), sd = P('stand', 1420, 960, 1.0, { kf: [[0, { x: 1950, d: 0 }], [0.1, { x: 1420, d: 1.4, e: 'out' }]] }); S(429, 429, { ...ST, actors: [oliver({ pose: 'pointR', talk: true }), codyS(), sd, p], cam: cam(1000, 620, 1.1), sfx: [['drumroll', 0, 0.35]] }); }
  // 430 An African grey parrot named Professor.  431 Professor belongs to the Ifventure Wildlife Center.
  { const p = prof({ face: 'smug' }); S(430, 430, { ...ST, actors: [stand(), p], cam: CU(p, 2.4), over: [{ k: 'name', text: 'PROFESSOR', x: 1420, y: 260, at: 'w:professor', c: '#d8dce4' }], sfx: [['squawk', 0.2, 0.3]] }); }
  { S(431, 431, { bg: 'wildlife', actors: [P('stand', 960, 1010, 1.1), N('bird:grey', 960, 620, 0.9, { face: 'calm' })], cam: cam(960, 560, 1.1), over: [{ k: 'memory', at: 0 }] }); }
  // 432 He sits on a wooden stand.
  { const p = prof({ face: 'calm' }); S(432, 432, { ...ST, actors: [stand(), p], cam: cam(1420, 720, 1.6, 1420, 680, 1.7) }); }
  // 433 Oliver asks you to translate.  434 You listen.
  { const o = oliver({ x: 760, talk: true, pose: 'reachR', opt: { hold: { R: 'mic' } } }); S(433, 433, { ...ST, actors: [o, codyS(), stand(), prof()], cam: cam(1050, 640, 1.2) }); }
  { const c = codyS({ face: 'focus' }); S(434, 434, { ...ST, actors: [c], cam: CU(c, 2.4), fx: [{ k: 'waves', x: 1180, y: 380, r: 160, sp: 1.2, a0: -0.7, a1: 0.7 }] }); }
  // 435 Professor looks around.  436 Then he speaks.  437 "Someone here smells like boiled socks."
  { const p = prof({ face: { look: [-1, 0] }, kf: [[0.4, { face: { look: [1, 0] }, flip: 1, d: 0.1 }], [0.8, { face: { look: [-1, 0] }, flip: 0, d: 0.1 }]] }); S(435, 435, { ...ST, actors: [stand(), p], cam: CU(p, 2.4) }); }
  { const p = prof({ face: 'focus' }); S(436, 436, { ...ST, actors: [stand(), p], cam: CU(p, 2.8) }); }
  { const p = prof({ talk: true, face: 'smug' }); S(437, 437, { ...ST, actors: [stand(), p], cam: CU(p, 2.6), over: [{ k: 'icons', items: [{ icon: '🧦', label: 'BOILED', x: 1500, y: 360, at: 'w:socks', c: '#fff0b0' }] }] }); }
  // 438 The crowd explodes.  439 Oliver nearly drops the microphone.  440 You laugh.
  { S(438, 438, { ...STA, actors: [oliver({ face: 'grin', pose: 'armsUp' }), codyS({ face: 'grin' }), stand(), prof({ face: 'smug' })], cam: shake(cam(1000, 600, 1.0, 1000, 600, 1.08), 0.4), fx: [{ k: 'confetti', n: 60 }], sfx: [['laugh', 0, 0.5], ['applause', 0.2, 0.35]] }); }
  { const o = oliver({ face: { brow: 0.8, ang: -0.2, mouth: 0.6, closed: true }, anim: 'sob', kf: [[0.3, { lean: -0.15, d: 0.3 }]], opt: { hold: { R: ['mic', { rot: 0.9 }] } } }); S(439, 439, { ...ST, actors: [o], cam: CU(o, 2.0), sfx: [['laugh', 0, 0.3], ['thud', 0.6, 0.25]] }); }
  { const c = codyS({ face: 'grin', anim: 'sob' }); S(440, 440, { ...ST, actors: [c], cam: CU(c, 2.2), sfx: [['chuckle', 0.1, 0.35]] }); }
  // 441 For the first time in months, things feel normal.
  { const c = codyS({ face: 'happy' }); S(441, 441, { ...STA, actors: [oliver({ face: 'happy' }), c, stand(), prof({ face: 'happy' })], cam: cam(1000, 600, 1.05, 1000, 600, 1.15), fx: [{ k: 'glowSpot', x: 1000, y: 200, r: 700, a: 0.35 }, { k: 'dust', n: 40 }], grade: { c: '#ffb070', a: 0.15, mode: 'soft-light' } }); }

  // ---- Midnight's warning ----
  const mid = (o = {}) => N('bird:crow', 1250, 950, 0.75, { face: 'worried', ...o });
  // 442 Then a crow lands on the stage.  443 You recognize her.  444 Her name is Midnight.  445 She usually visits Ifventure Park.
  { const m = mid({ opt: { pose: 'fly' }, kf: [[0, { x: 1900, y: 200, d: 0 }], [0.05, { x: 1250, y: 950, d: 1.1, e: 'out' }], [0.7, { set: { pose: 'stand' } }]] }); S(442, 442, { ...ST, actors: [codyS({ face: 'surprised' }), m], cam: cam(1100, 640, 1.2), sfx: [['flap', 0.05, 0.45], ['caw', 0.8, 0.35]] }); }
  { const c = codyS({ face: 'surprised', kf: [[0.4, { face: 'happy' }]] }); S(443, 443, { ...ST, actors: [c], cam: CU(c, 2.3) }); }
  { const m = mid({ face: 'stare' }); S(444, 444, { ...ST, actors: [m], cam: CU(m, 2.6), over: [{ k: 'name', text: 'MIDNIGHT', x: 1250, y: 300, at: 'w:midnight', c: '#9a9ab8' }] }); }
  { S(445, 445, { bg: 'park', actors: [N('bird:crow', 1200, 650, 0.6, { face: 'happy' })], cam: cam(1150, 620, 1.6), over: [{ k: 'memory', at: 0 }], sfx: [['birds', 0, 0.3]] }); }
  // 446 But today, she looks different.  447 Her feathers are wet.  448 Her breathing is fast.
  { const m = mid({ face: 'scared' }); S(446, 446, { ...ST, actors: [m], cam: CU(m, 2.4, { push: 1.12 }), grade: { c: '#3a3a6a', a: 0.35, mode: 'multiply' }, sfx: [['drone', 0, 0.35]] }); }
  { const m = mid({ face: 'scared' }); S(447, 447, { ...ST, actors: [m], cam: CU(m, 3.0), fx: [{ k: 'drip', x: 1250, y: 800, n: 4 }], grade: { c: '#3a3a6a', a: 0.35, mode: 'multiply' }, sfx: [['drip', 0.2, 0.3]] }); }
  { const m = mid({ face: { brow: 0.8, ang: -0.5, eye: 1.2, mouth: 0.3 }, anim: 'tremble' }); S(448, 448, { ...ST, actors: [m], cam: CU(m, 2.8), grade: { c: '#3a3a6a', a: 0.35, mode: 'multiply' }, sfx: [['pant', 0, 0.35]] }); }
  // 449 "Cody. The water is coming."  450 You stop smiling.  451 "What water?"
  { const m = mid({ talk: true, face: 'scared' }); S(449, 449, { ...ST, actors: [m], cam: CU(m, 2.8, { push: 1.1 }), sfx: [['drone', 0, 0.35]] }); }
  { const c = codyS({ face: 'happy', kf: [[0.25, { face: { brow: 0.5, ang: -0.3, eye: 1.1 } }]] }); S(450, 450, { ...ST, actors: [c], cam: CU(c, 2.4, { push: 1.12 }) }); }
  { const c = codyS({ face: 'confused', talk: true }); S(451, 451, { ...ST, actors: [c, mid()], cam: TWO(c, mid(), 1.4) }); }
  // 452 She points toward the river.  453 "The river is angry. The ground is shaking."
  { const m = mid({ face: 'focus', kf: [[0.3, { rot: -0.3, d: 0.4 }]] }); S(452, 452, { ...ST, actors: [codyS({ face: 'worried' }), m], cam: cam(1200, 640, 1.4, 1500, 600, 1.3) }); }
  { const m = mid({ talk: true, face: 'scared', anim: 'tremble' }); S(453, 453, { ...ST, actors: [m], cam: CU(m, 2.6, { shake: 0.3 }), sfx: [['rumble', 0.6, 0.35]] }); }
  // 454 You look toward the river.  455 It looks normal.
  { const c = codyS({ face: 'worried', flip: 1 }); S(454, 454, { ...ST, actors: [c], cam: CU(c, 2.2, { dx: -80 }) }); }
  { S(455, 455, { bg: 'riverwalk', actors: [], cam: cam(960, 520, 1.25, 960, 520, 1.3), sfx: [['water', 0, 0.3], ['crowd', 0, 0.2]] }); }
  // 456 Then a second bird arrives.  457 Then a third.
  { const p = N('bird:pigeon', 1500, 950, 0.65, { face: 'scared', opt: { pose: 'fly' }, kf: [[0, { x: 1950, y: 250, d: 0 }], [0.05, { x: 1500, y: 950, d: 1.0, e: 'out' }], [0.7, { set: { pose: 'stand' } }]] }); S(456, 456, { ...ST, actors: [codyS({ face: 'worried' }), mid(), p], cam: cam(1250, 660, 1.2), sfx: [['flap', 0.05, 0.4]] }); }
  { const sp = N('bird:sparrow', 760, 950, 0.6, { face: 'scared', opt: { pose: 'fly' }, kf: [[0, { x: -50, y: 250, d: 0 }], [0.05, { x: 760, y: 950, d: 0.9, e: 'out' }], [0.65, { set: { pose: 'stand' } }]] }); S(457, 457, { ...ST, actors: [sp, codyS({ face: 'worried' }), mid(), N('bird:pigeon', 1500, 950, 0.65, { face: 'scared' })], cam: cam(1100, 660, 1.1), sfx: [['flap', 0.05, 0.4]] }); }
  // 458 A group of ducks rushes from the water.  459 They are all shouting.
  const ducks = (o = {}) => [0, 1, 2, 3].map((i) => N(i === 3 ? 'bird:duckling' : 'bird:duck', 1200 + i * 150, 930 + (i % 2) * 40, i === 3 ? 0.6 : 0.8, { face: 'scared', anim: 'bounce', flip: 1, ...o }));
  { S(458, 458, { bg: 'riverwalk', actors: ducks({ kf: [[0, { x: 2000, d: 0 }]] }).map((d, i) => ({ ...d, kf: [[0, { x: 2050 + i * 140, d: 0 }], [0.05, { x: 500 + i * 160, d: 2.4 }]] })), cam: cam(1100, 760, 1.4, 900, 760, 1.4), sfx: [['quack', 0.1, 0.45], ['quack', 0.6, 0.4], ['quack', 1.2, 0.4]] }); }
  { S(459, 459, { ...ST, actors: [codyS({ face: 'scared', pose: 'coverEars' }), mid({ talk: true }), N('bird:pigeon', 1500, 950, 0.65, { talk: true }), N('bird:sparrow', 760, 950, 0.6, { talk: true }), ...ducks({ talk: true }).map((d, i) => ({ ...d, x: 300 + i * 120, y: 980 }))], cam: cam(1000, 680, 1.05), fx: [{ k: 'voices', n: 10, sp: 0.8, words: ['WATER!', 'RUN!', 'TUNNEL!', 'HURRY!'] }], sfx: [['quack', 0, 0.4], ['chatter', 0, 0.45]] }); }
  // 460-462 "The tunnel is filling!" "Get away from the river!" "The little humans are trapped!"
  { const d = N('bird:duck', 960, 960, 1.0, { talk: true, face: 'scared', anim: 'tremble' }); S(460, 460, { ...ST, actors: [d], cam: CU(d, 2.4, { shake: 0.25 }) }); }
  { const p = N('bird:pigeon', 960, 960, 0.9, { talk: true, face: 'scared' }); S(461, 461, { ...ST, actors: [p], cam: CU(p, 2.6, { shake: 0.25 }) }); }
  { const m = mid({ x: 960, talk: true, face: { brow: 0.9, ang: -0.6, eye: 1.3, mouth: 0.6 } }); S(462, 462, { ...ST, actors: [m], cam: CU(m, 2.8, { push: 1.15 }), sfx: [['sting', 0.1, 0.4]] }); }
  // 463 You look at the audience.  464 Oliver thinks you're joking.
  { const c = codyS({ face: 'worried' }); S(463, 463, { ...STA, actors: [c], cam: cam(1000, 700, 1.15, 1000, 760, 1.05), sfx: [['crowd', 0, 0.3]] }); }
  { const o = oliver({ face: 'grin', pose: 'shrug', talk: true }); S(464, 464, { ...ST, actors: [o], cam: CU(o, 2.0), sfx: [['chuckle', 0.2, 0.3]] }); }
  // 465 Then you hear another voice.  466 A rat.  467 It runs across the stage.  468 "The wall is breaking!"
  { const c = codyS({ face: 'focus' }); S(465, 465, { ...ST, actors: [c], cam: CU(c, 2.5), fx: [{ k: 'waves', x: 840, y: 380, r: 160, sp: 1.2, a0: 2.4, a1: 3.9 }] }); }
  { const r = N('rodent:rat', 700, 960, 1.4, { face: 'scared' }); S(466, 466, { ...ST, actors: [r], cam: CU(r, 3.0), sfx: [['squeak', 0.1, 0.45]] }); }
  { const r = N('rodent:rat', -100, 960, 1.4, { face: 'scared', opt: { pose: 'run' }, kf: [[0, { x: 2050, d: 1.8 }]] }); S(467, 467, { ...ST, actors: [codyS({ face: 'surprised' }), oliver({ face: 'shock', pose: 'armsUp' }), r], cam: cam(960, 700, 1.15), sfx: [['scuttle', 0, 0.45], ['gasp', 0.5, 0.35]] }); }
  { const r = N('rodent:rat', 1000, 960, 1.6, { talk: true, face: { brow: 0.9, ang: -0.5, eye: 1.3 }, anim: 'tremble' }); S(468, 468, { ...ST, actors: [r], cam: CU(r, 3.2, { shake: 0.35 }), sfx: [['rumble', 0, 0.35]] }); }
  // 469 Your stomach drops.
  { const c = codyS({ face: 'shock' }); S(469, 469, { ...ST, actors: [c], cam: CU(c, 1.7, { push: 1.45, e: 'in' }), dark: 0.3, fx: [{ k: 'speed', a: 0.3 }], sfx: [['drop', 0, 0.5]] }); }
  // 470 You grab Oliver's microphone.  471 You tell everyone to move away.
  { const c = codyS({ x: 900, face: 'determined', pose: 'grabOut' }), o = oliver({ x: 640, face: 'surprised', pose: 'reachR', opt: {} }); S(470, 470, { ...ST, actors: [o, c, P('mic', 780, 700, 1.0, { kf: [[0, { x: 660, y: 700, d: 0 }], [0.1, { x: 880, y: 640, d: 0.35, e: 'out' }]] })], cam: cam(780, 620, 1.5), sfx: [['whoosh', 0.1, 0.4], ['feedback', 0.5, 0.3]] }); }
  { const c = codyS({ face: { brow: -0.5, ang: 0.4, eye: 1.1, mouth: 0.6 }, talk: true, pose: 'pointL', opt: { hold: { R: 'mic' } } }); S(471, 471, { ...ST, actors: [c], cam: CU(c, 1.9, { push: 1.12 }), over: [{ k: 'bigtext', text: 'MOVE AWAY FROM THE RIVER!', x: 960, y: 180, at: 0.2, size: 72, c: '#ff6a5a' }], sfx: [['echo', 0.2, 0.35]] }); }
  // 472 Some people laugh.  473 Others start recording.
  { S(472, 472, { bg: 'festival', actors: [A('fanB', 700, 1060, 0.55, { face: 'grin', anim: 'sob' }), A('fanE', 1200, 1060, 0.55, { face: 'grin', anim: 'sob' })], cam: cam(960, 640, 1.2), sfx: [['laugh', 0, 0.35]] }); }
  { S(473, 473, { bg: 'festival', actors: ['fanA', 'fanD', 'fanG'].map((k, i) => A(k, 560 + i * 400, 1060, 0.55, { pose: 'phoneFront', opt: { hold: { R: 'phone' } }, face: 'focus' })), cam: cam(960, 640, 1.15), fx: [{ k: 'flash', at: 0.4 }], sfx: [['shutter', 0.4, 0.35]] }); }

  // ---- CRACK ----
  // 474 Then a loud CRACK comes from the riverbank.
  { S(474, 474, { bg: 'embank', bgo: { crack: 0.25 }, actors: [], cam: { ...cam(1020, 560, 1.4, 1020, 560, 1.5), shakeAt: [[0.25, 1.2, 0.8]] }, over: [{ k: 'bigtext', text: 'CRACK!', x: 1450, y: 330, at: 0.25, size: 150, c: '#ffffff' }], sfx: [['crack', 0.25, 0.6]] }); }
  // 475 The ground shakes.
  { S(475, 475, { bg: 'riverwalk', bgo: { cracks: 1 }, actors: [], cam: shake(cam(960, 600, 1.15), 1.0), fx: [{ k: 'debris', n: 20 }], sfx: [['rumble', 0, 0.55], ['gasp', 0.2, 0.35]] }); }
  // 476 Water bursts through a section of the embankment.
  { S(476, 476, { bg: 'embank', bgo: { crack: -5, burst: 0.3 }, actors: [], cam: { ...cam(1020, 600, 1.1, 1020, 640, 1.0), shakeAt: [[0.3, 1.5, 1.2]] }, fx: [{ k: 'splash', x: 1030, y: 560, at: 0.3 }], sfx: [['burst', 0.3, 0.6], ['rush', 0.4, 0.5]] }); }
  // 477 People start screaming.  478 The festival turns into chaos.
  { const run = (k, x, dir, i) => A(k, x, 1040 + (i % 2) * 30, 0.5, { face: 'scream', pose: 'armsUp', kf: [[0, { walk: [x + dir * 900], d: 1.6, run: true }]] }); S(477, 477, { bg: 'festival', bgo: { flood: 0.25 }, actors: [run('fanA', 300, 1, 0), run('fanC', 700, 1, 1), run('fanF', 1500, -1, 2), run('fanH', 1200, -1, 3)], cam: shake(cam(960, 620, 1.1), 0.5), sfx: [['scream', 0, 0.45], ['rush', 0, 0.4]] }); }
  { S(478, 478, { bg: 'riverwalk', bgo: { flood: 0.4, cracks: 1 }, actors: [A('fanB', 200, 1050, 0.5, { face: 'scream', kf: [[0, { walk: [1100], d: 1.4, run: true }]] }), A('fanG', 1800, 1050, 0.5, { face: 'scared', flip: 1, kf: [[0, { walk: [900], d: 1.4, run: true }]] })], cam: shake(cam(960, 600, 1.05, 960, 600, 1.12), 0.6), fx: [{ k: 'speed', a: 0.25 }, { k: 'debris', n: 14 }], sfx: [['scream', 0, 0.4], ['sirens', 0.5, 0.3], ['rush', 0, 0.45]] }); }
}
