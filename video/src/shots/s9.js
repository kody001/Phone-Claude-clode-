// Lines 565-635: out of the tunnel, the collapse, HERO, what really matters, the epilogue, Biscuit's last words, the question.
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const wet = (x, y, o = {}) => A('codyWet', x, y, 0.62, o);
  const shake = (c, k = 0.5) => ({ ...c, shake: k });
  const name = (text, x, y, c, at = 0.2) => ({ k: 'name', text, x, y, c, at, world: false });
  const lab = (text, icon, c, at = 0) => ({ k: 'label', text, icon, c, at, dur: 3 });
  const mem = { k: 'memory', at: 0 };
  const AF = { bg: 'aftermath' };
  const TX = { bg: 'tunnelExt', bgo: { water: 0.14 } };
  const at = (l, d = 0) => h.LS[l] + d; // absolute time inside a line
  const rel = (l, base) => h.LS[l] - h.LS[base];
  // carrying the puppy against the chest
  const pupHeld = (x, y, o = {}) => N('dog:puppy', x, y, 0.5, { face: 'happy', z: 6, ...o });

  // ---- out of the tunnel ----
  // 565 Outside, emergency workers are waiting.
  { S(565, 565, { ...TX, actors: [A('worker', 480, 1060, 0.6, { face: 'worried', pose: 'reachR' }), A('worker2', 1450, 1060, 0.6, { face: 'worried', pose: 'reachL', flip: 1 }), P('stretcher', 1700, 1080, 0.8, { z: 0 })], cam: cam(960, 640, 1.0, 960, 660, 1.08), fx: [{ k: 'sirens' }], sfx: [['sirens', 0, 0.35], ['rush', 0, 0.3]] }); }
  // 566 They pull all three of you out.
  { const c = wet(960, 940, { s: 0.5, face: 'tired', pose: 'holdFront', kf: [[0.05, { walk: [900, 1070], d: 1.3 }], [0.05, { s: 0.62, d: 1.3, e: 'lin' }]] }), p = pupHeld(990, 800, { s: 0.4, kf: [[0.05, { x: 930, y: 900, s: 0.5, d: 1.3, e: 'lin' }]] }), l = A('lily', 1100, 940, 0.46, { face: 'cry', pose: 'reachL', kf: [[0.1, { walk: [1180, 1070], d: 1.2 }], [0.1, { s: 0.56, d: 1.2, e: 'lin' }]] });
    S(566, 566, { ...TX, actors: [A('worker', 560, 1080, 0.62, { face: 'determined', pose: 'pull', lean: -0.12 }), c, p, l, A('worker2', 1450, 1080, 0.62, { face: 'determined', pose: 'pull', flip: 1, lean: -0.12 })], cam: cam(960, 700, 1.1), fx: [{ k: 'sirens' }, { k: 'splash', x: 960, y: 1000, at: 0.2 }], sfx: [['splash', 0.1, 0.35], ['sirens', 0, 0.25]] }); }
  // 567 Your mother runs toward you.
  { const g = A('grace', 1900, 1050, 0.6, { face: 'cry', flip: 1, kf: [[0, { walk: [1000], d: 1.1, run: true }]] }); S(567, 567, { ...AF, actors: [g], cam: cam(1300, 680, 1.15, 1100, 680, 1.15), sfx: [['steps', 0, 0.4]] }); }
  // 568 She grabs Lily.
  { const g = A('grace', 1040, 1050, 0.6, { face: 'cry', pose: 'hug', kneel: 1, z: 2 }), l = A('lily', 1000, 1060, 0.56, { face: 'cry', pose: 'hug', z: 3 }); S(568, 568, { ...AF, actors: [g, l], cam: cam(1020, 760, 1.7, 1020, 760, 1.8), fx: [{ k: 'hearts', x: 1020, y: 600, n: 3 }], sfx: [['sob', 0.1, 0.3]] }); }
  // 569 Your father takes the puppy.
  { const m = A('marcus', 960, 1050, 0.58, { face: 'happy', pose: 'holdFront' }); S(569, 569, { ...AF, actors: [m, pupHeld(985, 890, { s: 0.48 })], cam: MS(m, 1.7), sfx: [['whimper', 0.2, 0.25]] }); }
  // 570 You fall onto the wet ground.
  { const c = wet(960, 1060, { face: 'tired', kf: [[0.2, { sit: 2, d: 0.25, e: 'in' }], [0.32, { pose: 'knees' }]] }); S(570, 570, { ...AF, actors: [c], cam: cam(960, 760, 1.5, 960, 800, 1.6), fx: [{ k: 'splash', x: 960, y: 1060, at: 0.33 }], sfx: [['thud', 0.33, 0.4], ['splash', 0.33, 0.3]] }); }
  // 571 Then the tunnel collapses.
  S(571, 571, { bg: 'tunnelExt', bgo: { water: 0.14, collapse: 0.15 }, actors: [], cam: { ...cam(960, 620, 1.0, 960, 640, 1.06), shakeAt: [[0.12, 1.6, 1.2]] }, fx: [{ k: 'debris', n: 26 }], sfx: [['rumble', 0, 0.55], ['crack', 0.1, 0.5], ['boom', 0.2, 0.5]] });
  // 572 The crowd goes silent.  573 For several seconds, nobody moves.
  S(572, 572, { ...AF, actors: [], cam: cam(700, 600, 1.2, 760, 610, 1.26), dark: 0.1, sfx: [['wind', 0, 0.25]] });
  { const fam = [A('grace', 760, 1040, 0.6, { face: 'shock', z: 2 }), A('lily', 980, 1050, 0.56, { face: 'shock', pose: 'holdFront', z: 2 }), pupHeld(1005, 900, { s: 0.42, face: 'stare', z: 3 }), A('marcus', 1500, 1040, 0.58, { face: 'shock' }), wet(1200, 1070, { sit: 2, pose: 'knees', face: 'tired', z: 4 })]; S(573, 573, { ...AF, focus: [1200, 860], actors: fam, cam: cam(1100, 700, 1.15, 1100, 720, 1.28), sfx: [['drip', 0.3, 0.2]] }); }
  // 574 Then the cheering begins.
  { const f = (k, x, i) => A(k, x, 1060 + (i % 2) * 20, 0.6, { face: 'grin', pose: i % 2 ? 'cheer' : 'armsUp', anim: 'bounce', z: 5 }); S(574, 574, { ...AF, focus: 'cam', actors: [f('fanA', 220, 0), f('fanC', 560, 1), f('fanF', 1360, 2), f('fanH', 1700, 3)], cam: cam(960, 660, 1.05), fx: [{ k: 'confetti', n: 70 }], sfx: [['cheer', 0, 0.5], ['applause', 0.2, 0.4]] }); }
  // 575 You have saved your sister.
  { const c = wet(900, 1060, { kneel: 1, face: 'happy', pose: 'hug', z: 2 }), l = A('lily', 1010, 1060, 0.56, { face: 'happy', pose: 'hug', z: 3 }); S(575, 575, { ...AF, actors: [c, l], cam: TWO(c, l, 1.6), fx: [{ k: 'hearts', x: 960, y: 560, n: 4 }], sfx: [['cheer', 0, 0.25]] }); }
  // 576 You have rescued the puppy.
  { const p = pupHeld(985, 890, { s: 0.55, anim: 'bounce' }); S(576, 576, { ...AF, actors: [A('marcus', 960, 1050, 0.58, { face: 'happy', pose: 'holdFront' }), p], cam: CU(p, 2.4, { dy: 20 }), fx: [{ k: 'sparkle', x: 985, y: 830 }], sfx: [['bark', 0.3, 0.3]] }); }
  // 577 You have helped people escape.
  { const f = (k, x, i) => A(k, x, 1050, 0.56, { face: 'happy', pose: i % 2 ? 'waveR' : 'cheer', anim: 'bounce' }); S(577, 577, { bg: 'festival', focus: 'cam', bgo: { flood: 0.12 }, grade: { c: '#3a3a8a', a: 0.3, mode: 'multiply' }, actors: [f('fanB', 400, 0), f('mateA', 720, 1), f('elder', 1060, 2), f('kidA', 1340, 3), f('fanD', 1620, 4)], cam: cam(1000, 680, 1.05, 1000, 680, 1.12), sfx: [['cheer', 0, 0.35]] }); }
  // 578 The cameras capture everything.
  { S(578, 578, { ...AF, actors: [P('camera', 360, 1080, 0.9), P('camera', 1560, 1080, 0.9, { flip: 1 }), wet(960, 1060, { face: 'tired', anim: 'none' })], cam: cam(960, 660, 1.08), fx: [{ k: 'flash', n: 6 }], sfx: [['shutter', 0.1, 0.35], ['shutter', 0.4, 0.35], ['shutter', 0.7, 0.35]] }); }
  // 579 Your name appears across every screen.
  { S(579, 579, { bg: 'livingroom', blur: 3, actors: [P('tv', 560, 900, 0.75, { opt: { screen: '#c0141e', label: 'CODY' } }), P('tv', 1360, 900, 0.75, { opt: { screen: '#2a5ad8', label: 'CODY' } })], cam: cam(960, 640, 1.05, 960, 640, 1.12), over: [{ k: 'bigtext', text: 'CODY', x: 960, y: 200, size: 120, c: '#ffd84a', rot: -0.04, at: 0.3 }], sfx: [['ding', 0.05, 0.3], ['pop', 0.3, 0.3]] }); }
  // 580 The news calls you a HERO.
  { S(580, 580, { bg: 'studio', actors: [A('host', 960, 1050, 0.6, { face: 'grin', talk: true, pose: 'pointR' })], cam: cam(960, 600, 1.15), over: [{ k: 'news', head: 'BREAKING NEWS', ticker: 'LOCAL TEEN CALLED A HERO  •  ', big: 'HERO' }], sfx: [['sting', 0.1, 0.4], ['cheer', 0.3, 0.25]] }); }
  // 581 The festival organizers offer another $1 million.
  { S(581, 581, { bg: 'festival', bgo: { crowd: false }, actors: [A('oliver', 960, 1050, 0.6, { face: 'grin', pose: 'holdFront', opt: { hold: { R: 'contract' } } })], cam: cam(960, 620, 1.1), over: [{ k: 'offer', who: 'RIVER FESTIVAL', text: '$1,000,000', at: 0.15, y: 300, rot: -0.03 }], fx: [{ k: 'sparkle', x: 960, y: 300, r: 500 }], sfx: [['cash', 0.15, 0.4]] }); }
  // 582 A television network offers a documentary.
  { S(582, 582, { bg: 'studio', actors: [A('producer', 960, 1050, 0.6, { face: 'grin', pose: 'holdFront', opt: { hold: { R: 'contract' } } })], cam: cam(960, 620, 1.1), over: [{ k: 'offer', who: 'TV NETWORK', text: 'DOCUMENTARY', at: 0.12, y: 300, rot: 0.03 }], sfx: [['ding', 0.12, 0.35]] }); }
  // 583 A wildlife foundation offers you a permanent position.
  { S(583, 583, { bg: 'wildlife', actors: [N('elephant', 1450, 960, 0.6, { face: 'happy', anim: 'sway' }), N('monkey', 520, 1000, 0.6, { face: 'happy', anim: 'bounce' })], cam: cam(960, 620, 1.05, 960, 620, 1.1), over: [{ k: 'offer', who: 'WILDLIFE FOUNDATION', text: 'PERMANENT JOB', at: 0.1, y: 320, rot: -0.03 }], sfx: [['ding', 0.1, 0.35]] }); }
  // 584 You have everything you once wanted.
  { const c = wet(960, 1060, { face: 'calm' }); S(584, 584, { ...AF, actors: [c], cam: cam(960, 640, 1.2, 960, 650, 1.3), over: [{ k: 'icons', items: [{ icon: '💰', label: 'MONEY', x: 520, y: 330, at: 0.05, c: '#ffd84a' }, { icon: '📺', label: 'FAME', x: 960, y: 250, at: 0.2, c: '#ff8a8a' }, { icon: '🐘', label: 'DREAM JOB', x: 1400, y: 330, at: 0.35, c: '#8ad8a8' }] }], sfx: [['pop', 0.05, 0.3], ['pop', 0.2, 0.3], ['pop', 0.35, 0.3]] }); }

  // ---- what really matters ----
  const lilyP = (o = {}) => [A('lily', 1150, 1060, 0.56, { face: 'sad', pose: 'holdFront', z: 2, ...o }), pupHeld(1175, 905, { s: 0.42, face: 'calm', z: 3, ...(o.pup || {}) })];
  // 585 But you look at Lily.
  { const c = wet(760, 1060, { face: { look: [0.8, 0.3], brow: 0.4 } }); S(585, 585, { ...AF, actors: [c, ...lilyP()], cam: CU(c, 2.3, { dx: 160 }) }); }
  // 586 She is holding the puppy.  587 Her hands are shaking.
  { const l = lilyP(); S(586, 586, { ...AF, actors: l, cam: MS(l[0], 1.9) }); }
  { const l = lilyP({ anim: 'tremble', pup: { anim: 'tremble' } }); S(587, 587, { ...AF, actors: l, cam: cam(1165, 900, 2.8, 1165, 900, 3.0), sfx: [['whimper', 0.2, 0.2]] }); }
  // 588 You look at your mother.  589 She is holding your father's hand.
  { const c = wet(1150, 1060, { face: { look: [-0.8, 0.1], brow: 0.4 }, flip: 1 }); S(588, 588, { ...AF, actors: [c], cam: CU(c, 2.3, { dx: -160 }) }); }
  { const g = A('grace', 840, 1050, 0.6, { face: 'sad', pose: 'reachR' }), m = A('marcus', 1080, 1050, 0.58, { face: 'sad', pose: 'reachL' }); S(589, 589, { ...AF, actors: [g, m], cam: cam(960, 800, 1.6, 960, 860, 1.9), fx: [{ k: 'glowSpot', x: 960, y: 880, at: 0.3 }] }); }
  // 590 You finally understand.
  { const c = wet(960, 1060, { face: 'calm' }); S(590, 590, { ...AF, actors: [c], cam: CU(c, 2.4, { push: 1.12 }), fx: [{ k: 'sparkle', x: 960, y: 420 }], sfx: [['ding', 0.2, 0.25]] }); }
  // 591 The best thing you can do with this power isn't becoming famous.
  { S(591, 591, { bg: 'studio', blur: 5, grade: { c: '#6a6a8a', a: 0.4, mode: 'saturation' }, actors: [], cam: cam(960, 540, 1.0, 960, 540, 1.08), over: [{ k: 'views', from: 1000000, to: 9000000, d: 2.6, at: 0.05, y: 460, size: 150 }, { k: 'stamp', text: 'NOT THE POINT', x: 960, y: 720, at: 'w:famous', c: '#ff4a5a', size: 90 }], sfx: [['decline', 'w:famous', 0.35]] }); }
  // 592 It's knowing when someone needs help.
  { S(592, 592, { bg: 'clinic', actors: [cody(600, 1060, { face: 'happy', kneel: 1, pose: 'reachR' }), N('dog:milo', 980, 1050, 0.8, { face: 'love' })], cam: cam(800, 760, 1.4, 820, 770, 1.5), over: [mem], fx: [{ k: 'hearts', x: 900, y: 650, n: 3 }] }); }
  // 593 You kneel beside Lily.  594 You look at the puppy.  595 Then you look at your mother.
  { const c = wet(900, 1060, { kneel: 1, face: 'calm', z: 4, kf: [[0, { kneel: 0, d: 0 }], [0.1, { kneel: 1, d: 0.5 }]] }); S(593, 593, { ...AF, actors: [c, ...lilyP({ face: 'sad' })], cam: TWO(c, lilyP()[0], 1.6), sfx: [['splash', 0.2, 0.2]] }); }
  { const p = lilyP({ face: 'calm', pup: { face: 'love' } }); S(594, 594, { ...AF, actors: p, cam: CU(p[1], 2.8), fx: [{ k: 'hearts', x: 1175, y: 780, n: 2 }] }); }
  { const c = wet(900, 1060, { kneel: 1, face: { look: [-0.6, -0.6], brow: 0.5 }, z: 4 }); S(595, 595, { ...AF, actors: [c, ...lilyP({ face: 'calm' })], cam: CU(c, 2.3, { dx: -100 }) }); }
  // 596 You give her saying back.  597 "Small things still count, Mom."
  const gr = (o = {}) => A('grace', 640, 1050, 0.6, { face: 'sad', z: 1, ...o });
  { const c = wet(1000, 1060, { face: 'calm', flip: 1 }), g = gr(); S(596, 596, { ...AF, actors: [g, c], cam: TWO(g, c, 1.5) }); }
  { const c = wet(1000, 1060, { face: 'happy', talk: true, flip: 1 }); S(597, 597, { ...AF, actors: [gr(), c], cam: CU(c, 2.2, { dx: -160 }), over: [{ k: 'bigtext', text: 'SMALL THINGS STILL COUNT', x: 1440, y: 150, size: 52, c: '#ffd84a', rot: -0.03, at: 0.1 }] }); }
  // 598 She smiles.  599 And she holds your face.
  { const g = gr({ face: { brow: 0.6, ang: -0.12, mouth: 0.12, blush: 0.35, tear: 1 } }); S(598, 598, { ...AF, actors: [g], cam: CU(g, 2.4), sfx: [['sigh', 0.1, 0.25]] }); }
  { const g = gr({ x: 800, face: { brow: 0.6, ang: -0.12, mouth: 0.12, blush: 0.35, tear: 1 }, arms: [[0.14, 0.08], [1.75, 2.25]], z: 3 }), c = wet(980, 1060, { face: 'happy', flip: 1, z: 2 }); S(599, 599, { ...AF, actors: [c, g], cam: TWO(g, c, 1.7), fx: [{ k: 'hearts', x: 900, y: 520, n: 4 }], sfx: [['chime', 0.2, 0.2]] }); }
  // 600 For once, you don't hear anything else.
  { const fam = [A('marcus', 560, 1040, 0.58, { face: 'happy' }), A('grace', 800, 1050, 0.6, { face: 'happy' }), wet(1040, 1060, { face: 'calm' }), ...lilyP({ face: 'happy' }).map((a) => ({ ...a, x: a.x + 120 }))]; S(600, 600, { ...AF, actors: fam, cam: cam(960, 680, 1.15, 960, 700, 1.25), grade: { c: '#ffb08a', a: 0.18, mode: 'soft-light' } }); }
  // 601 Not the birds.  602 Not the dogs.  603 Not the insects.
  S(601, 601, { bg: 'street', bgo: { night: 1 }, blur: 3, actors: [N('bird:pigeon', 250, 192, 0.9, { face: 'calm' }), N('bird:crow', 450, 66, 0.9, { face: 'calm', flip: 1 })], cam: cam(400, 220, 1.3), dark: 0.2 });
  S(602, 602, { ...AF, blur: 3, actors: [N('dog:biscuit', 760, 1060, 0.9, { face: 'calm' }), N('dog:rocket', 1160, 1060, 0.85, { face: 'calm', flip: 1 })], cam: cam(960, 860, 1.5), dark: 0.2 });
  S(603, 603, { bg: 'garden', blur: 3, actors: [N('bee', 760, 600, 1, { face: 'calm' }), N('butterfly', 1160, 560, 1, { face: 'calm' })], cam: cam(960, 600, 1.3), dark: 0.2 });
  // 604 Just your family.  605 And that is enough.
  { const fam = [A('marcus', 600, 1040, 0.58, { face: 'happy', pose: 'hug' }), A('grace', 820, 1050, 0.6, { face: 'happy', pose: 'hug' }), wet(1060, 1060, { face: 'happy', pose: 'hug' }), A('lily', 1300, 1060, 0.56, { face: 'happy', pose: 'holdFront' }), pupHeld(1325, 905, { s: 0.42, face: 'love' }), N('dog:biscuit', 1560, 1060, 0.85, { face: 'happy' })];
    S(604, 604, { ...AF, actors: fam, cam: cam(1060, 700, 1.15, 1060, 710, 1.22), grade: { c: '#ffb08a', a: 0.22, mode: 'soft-light' }, fx: [{ k: 'hearts', x: 1000, y: 500, n: 4 }] });
    S(605, 605, { ...AF, actors: fam, cam: cam(1060, 710, 1.22, 1060, 740, 1.4), grade: { c: '#ffb08a', a: 0.26, mode: 'soft-light' }, tr: 'dip' }); }

  // ---- epilogue ----
  // 606 By the end of summer, the Ifventure Wildlife Center opens a new rescue program, and you help run it.
  { S(606, 606, { bg: 'wildlife', bgo: { pool: 1, rescue: 1 }, actors: [cody(700, 1060, { face: 'happy', pose: 'waveR' }), A('rachel', 1000, 1060, 0.6, { face: 'happy' }), N('dolphin', 1450, 900, 0.7, { face: 'happy', anim: 'bounce' }), N('monkey', 380, 1040, 0.55, { face: 'happy', anim: 'bounce' })], cam: cam(900, 620, 1.0, 1000, 640, 1.12), over: [lab('END OF SUMMER', '☀', '#ffd84a'), name('NEW RESCUE PROGRAM', 1300, 220, '#8ad8a8', 0.35)], tr: 'dip', sfx: [['birds', 0, 0.25], ['ding', 0.35, 0.3]] }); }
  // 607 Noah apologizes, and you slowly become friends again.
  { const n = A('noah', 1150, 1050, 0.6, { face: 'sad', flip: 1, kf: [['w:friends', { face: 'happy', pose: 'reachL' }]] }), c = cody(780, 1050, { face: 'calm', kf: [['w:friends', { face: 'happy', pose: 'reachR' }]] }); S(607, 607, { bg: 'park', actors: [c, n], cam: TWO(c, n, 1.45), sfx: [['birds', 0, 0.2]] }); }
  // 608 Derek Collins stops complaining about your basketball, mostly because Princess now sleeps in his garden shed.
  { const d = A('derek', 1100, 1050, 0.6, { face: 'calm', pose: 'holdFront', opt: { hold: { R: 'basketball' } } }); S(608, 608, { bg: 'yard', actors: [d], cam: MS(d, 1.5), sfx: [['bounce', 0.1, 0.25]] }); }
  S(608, 608, { start: at(608, 2.7), bg: 'shed', actors: [N('cat:princess', 960, 1000, 0.8, { opt: { pose: 'lie' }, face: { closed: true } })], cam: cam(960, 760, 1.6, 960, 780, 1.75), fx: [{ k: 'zzz', x: 1060, y: 820 }], sfx: [['snore', 0.2, 0.25]] });
  // 609 Your father clears his debts and starts his own repair business.
  { S(609, 609, { bg: 'shop', actors: [A('marcus', 900, 1050, 0.58, { face: 'proud', pose: 'hips' }), P('sign', 1350, 1060, 0.85, { opt: { label: 'MARCUS REPAIRS', w: 420, size: 40, c: '#3a6aa8' } })], cam: cam(1060, 640, 1.1, 1060, 650, 1.18), over: [{ k: 'stamp', text: 'DEBTS PAID', x: 560, y: 260, at: 0.12, c: '#3ac06a', size: 80 }], sfx: [['gavel', 0.12, 0.35], ['cash', 0.4, 0.3]] }); }
  // 610 Lily keeps the rescued puppy and names him Peanut.
  { S(610, 610, { bg: 'livingroom', actors: [A('lily', 900, 1050, 0.58, { face: 'grin', anim: 'bounce' }), N('dog:puppy', 1200, 1050, 0.7, { face: 'happy', anim: 'bounce' })], cam: cam(1040, 760, 1.35), over: [name('PEANUT', 1360, 360, '#ffd84a', 'w:peanut')], sfx: [['bark', 'w:peanut', 0.3]] }); }
  // 611 Biscuit finally accepts his new bed, but only when nobody is watching.
  { S(611, 611, { bg: 'livingroom', actors: [P('dogBed', 900, 1050, 0.9), N('dog:biscuit', 1200, 1050, 0.9, { face: 'annoyed', flip: 1 })], cam: cam(1040, 820, 1.5), sfx: [['grumble', 0.2, 0.25]] }); }
  S(611, 611, { start: at(611, 1.9), bg: 'livingroom', grade: { c: '#3a3a8a', a: 0.4, mode: 'multiply' }, actors: [P('dogBed', 900, 1050, 0.9), N('dog:biscuit', 900, 1020, 0.85, { opt: { pose: 'lie' }, face: { closed: true }, z: 2 })], cam: cam(900, 860, 1.9), fx: [{ k: 'zzz', x: 1000, y: 880 }], sfx: [['snore', 0.1, 0.3]] });
  // 612 And you learn to turn down the animal voices whenever you need some quiet.  613 Well, almost all of them.
  { const c = cody(960, 1060, { face: 'calm', kf: [[0.5, { face: { closed: true, mouth: 0.08, brow: 0.3 } }]] }); S(612, 612, { bg: 'bedroom', actors: [c], cam: MS(c, 1.5), fx: [{ k: 'voices', n: 10, sp: 0.8, words: ['TWEET', 'WOOF', 'MEOW', 'BUZZ'], until: 0.45 }], over: [{ k: 'bigtext', text: '🔇', x: 1500, y: 300, size: 120, c: '#ffffff', at: 0.5 }], sfx: [['chatter', 0, 0.3], ['click', 0.48, 0.35]] }); }
  { const c = cody(960, 1060, { face: 'smug' }); S(613, 613, { bg: 'bedroom', actors: [c], cam: CU(c, 2.3), fx: [{ k: 'voices', n: 1, sp: 0.5, words: ['WOOF'] }], sfx: [['bark', 0.3, 0.25]] }); }

  // ---- the kitchen, again ----
  const K = { bg: 'kitchen', bgo: { eve: 1 } };
  const EAT = [[0.32, -1.3], [0.22, -2.35]];
  const bis = (o = {}) => N('dog:biscuit', 560, 1000, 0.95, o);
  const ck = (o = {}) => cody(1180, 1010, o);
  // 614 One evening, you return to the kitchen.
  { const c = ck({ face: 'calm', x: 1900, kf: [[0, { walk: [1180], d: 1.4 }]], flip: 1 }); S(614, 614, { ...K, actors: [c], cam: cam(1100, 600, 1.08, 1100, 600, 1.14), over: [lab('ONE EVENING', '🌙', '#c8a8f0')], tr: 'dip', sfx: [['steps', 0, 0.3]] }); }
  // 615 You open the cupboard.  616 You grab the cereal box.  617 You pour yourself a bowl.
  { const c = ck({ face: 'calm', pose: 'raiseR' }); S(615, 615, { ...K, actors: [c], cam: MS(c, 1.5, { dy: -60 }), sfx: [['door', 0.15, 0.3]] }); }
  { const c = ck({ face: 'happy', pose: 'holdL', opt: { hold: { L: 'cereal' } } }); S(616, 616, { ...K, actors: [c], cam: MS(c, 1.6), sfx: [['rustle', 0.2, 0.3]] }); }
  { const c = ck({ face: 'happy', arms: [[0.9, -1.8], [0.14, 0.08]], opt: { hold: { L: ['cereal', { rot: 1.6 }] } } }); S(617, 617, { ...K, actors: [c, P('bowl', 1060, 900, 0.8, { z: 5 })], cam: cam(1120, 760, 1.6), fx: [{ k: 'dust', n: 12 }], sfx: [['crunch', 0.2, 0.35]] }); }
  // 618 Biscuit sits beside the fridge.  619 He looks at you.  620 Then he speaks.
  { const b = bis(); S(618, 618, { ...K, actors: [b, ck({ arms: EAT, anim: 'chew', face: 'chew', opt: { hold: { L: 'cereal' } } })], cam: cam(820, 640, 1.15), sfx: [['crunch', 0.3, 0.3]] }); }
  { const b = bis({ kf: [[0.3, { tilt: 0.1, d: 0.4 }]] }); S(619, 619, { ...K, actors: [b], cam: CU(b, 2.6, { push: 1.1 }) }); }
  { const b = bis({ face: { brow: 0.4 } }); S(620, 620, { ...K, actors: [b], cam: CU(b, 3.0, { push: 1.12 }), sfx: [['whoosh', 0, 0.3]] }); }
  // 621 "Cody, we need to discuss something."
  { const b = bis({ talk: true, face: { brow: 0.2, ang: 0.15 } }); S(621, 621, { ...K, actors: [b], cam: CU(b, 2.7, { dx: 40 }) }); }
  // 622 You freeze.
  { const c = ck({ arms: EAT, face: 'stare', opt: { hold: { L: 'cereal' } } }); S(622, 622, { ...K, actors: [c], cam: CU(c, 2.5, { push: 1.04 }), sfx: [['record', 0.05, 0.4]] }); }
  // 623 He tilts his head.
  { const b = bis({ kf: [[0.2, { tilt: 0.2, d: 0.4 }]] }); S(623, 623, { ...K, actors: [b], cam: CU(b, 2.6) }); }
  // 624 "Your mother is hiding chicken in the freezer."
  { const b = bis({ talk: true, tilt: 0.2, face: { brow: 0.6, ang: -0.1 } }); S(624, 624, { ...K, actors: [b], cam: CU(b, 2.5, { dx: 60 }), over: [{ k: 'bigtext', text: '🍗❄', x: 1500, y: 300, size: 110, c: '#ffffff', at: 'w:chicken' }], sfx: [['pop', 'w:chicken', 0.3]] }); }
  // 625 You stare at him.  626 He stares back.
  { const c = ck({ arms: EAT, face: 'stare', opt: { hold: { L: 'cereal' } } }); S(625, 625, { ...K, actors: [c], cam: CU(c, 2.8, { push: 1.1 }) }); }
  { const b = bis({ face: 'stare' }); S(626, 626, { ...K, actors: [b], cam: CU(b, 2.9, { push: 1.1 }), sfx: [['tick', 0.2, 0.2]] }); }
  // 627 Then he adds something.  628 "Also, I've been thinking about your haircut."
  { const b = bis({ face: { brow: 0.3 } }); S(627, 627, { ...K, actors: [b, ck({ arms: EAT, face: 'stare', opt: { hold: { L: 'cereal' } } })], cam: cam(860, 640, 1.2) }); }
  { const b = bis({ talk: true, face: { brow: 0.7, ang: -0.2 }, kf: [['w:haircut', { tilt: 0.15, d: 0.3 }]] }); S(628, 628, { ...K, actors: [b], cam: CU(b, 2.6, { dx: 40 }), sfx: [['ding', 'w:haircut', 0.25]] }); }
  // 629 You slowly put down the cereal.
  { const c = ck({ arms: EAT, face: 'stare', opt: { hold: { L: 'cereal' } }, kf: [[0.15, { arms: [[0.14, 0.08], [0.14, 0.08]], pd: 1.0 }]] }); S(629, 629, { ...K, actors: [c], cam: MS(c, 1.6), sfx: [['thud', 0.75, 0.25]] }); }
  // 630 Some things never change.  631 And honestly, you wouldn't want them to.
  S(630, 630, { ...K, actors: [bis({ face: 'smug' }), ck({ face: { brow: 0.4, mouth: 0.1, ang: -0.1 } })], cam: cam(900, 600, 1.15, 900, 600, 1.08), sfx: [['chuckle', 0.3, 0.25]] });
  S(631, 631, { ...K, actors: [bis({ face: 'happy' }), ck({ face: 'happy' }), A('grace', 1600, 1010, 0.6, { face: 'happy', pose: 'waveR' })], cam: cam(1000, 600, 1.08, 1000, 560, 1.0), grade: { c: '#ffb08a', a: 0.18, mode: 'soft-light' } });

  // ---- the question ----
  // 632 But be honest.
  { const c = cody(960, 1060, { face: { brow: 0.5, mouth: 0.08 } }); S(632, 632, { bg: 'plain', actors: [c], cam: CU(c, 2.2), tr: 'flash', sfx: [['whoosh', 0, 0.3]] }); }
  // 633 If you could understand every animal on Earth, would you take the deal?
  S(633, 633, { bg: 'globe', actors: [], cam: cam(960, 540, 1.0, 960, 540, 1.08), over: [{ k: 'question', lines: ['IF YOU COULD UNDERSTAND', 'EVERY ANIMAL ON EARTH...', 'WOULD YOU TAKE THE DEAL?'], hi: 2, y: 380, size: 80 }], sfx: [['drone', 0, 0.3]] });
  // 634 Even if you had to hear EVERYTHING they had to say?
  { const c = cody(960, 1060, { face: 'scared', pose: 'coverEars', anim: 'tremble' }); S(634, 634, { bg: 'plain', actors: [c, N('dog:biscuit', 520, 1060, 0.9, { talk: true }), N('cat:orange', 1400, 1060, 0.8, { talk: true }), N('bird:parrot', 1520, 520, 0.8, { talk: true })], cam: cam(960, 640, 1.05), fx: [{ k: 'voices', n: 22, sp: 1.1, words: ['FOOD?', 'WALK!', 'MINE!', 'HEY!', 'WHY?', 'SQUIRREL!', 'NAP TIME'] }], over: [{ k: 'bigtext', text: 'EVERYTHING', x: 960, y: 170, size: 120, c: '#ffd84a', rot: -0.04, at: 'w:everything' }], sfx: [['chatter', 0, 0.45], ['bark', 0.3, 0.3], ['meow', 0.5, 0.3]] }); }
  // 635 Or would you rather keep the mystery?
  S(635, 635, { bg: 'sunset', actors: [cody(820, 1060, { face: 'calm' }), N('dog:biscuit', 1100, 1060, 0.9, { face: 'calm', flip: 1 })], cam: cam(960, 600, 1.05, 960, 560, 1.0), over: [{ k: 'question', lines: ['OR KEEP', 'THE MYSTERY?'], hi: 1, y: 330, size: 100 }], fadeOut: 1.2, sfx: [['wind', 0, 0.2]] });
}
