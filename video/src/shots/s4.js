// Lines 141-204: going viral, the money, the TV show with Captain, fame, the Wildlife Center.
import { A, P, N, cam, wide, CU, MS, TWO } from '../dsl.js';

export default function (S, h) {
  const dust = { k: 'dust', n: 30 };
  const lab = (text, icon, c) => ({ k: 'label', text, icon, c, at: 0, dur: 2.6 });
  const cody = (x, y, o = {}) => A('cody', x, y, 0.62, o);
  const ph = (o) => ({ k: 'phone', at: 0, ...o });
  // 141 Then word gets out.
  { const c = cody(960, 1010, { face: 'worried', kf: [[0, { walk: [1050], d: 1.4 }]] }); S(141, 141, { bg: 'hallway', actors: [A('mateA', 400, 1010, 0.55, { pose: 'pointR', face: 'surprised' }), c, A('mateB', 1500, 1010, 0.55, { pose: 'phoneR', face: 'grin', opt: { hold: { R: 'phone' } } })], cam: cam(960, 600, 1.1, 1000, 600, 1.16), fx: [{ k: 'voices', n: 6, words: ['DID YOU SEE?', 'LOL', 'NO WAY', 'WATCH THIS', 'OMG'], icons: ['📱', '😂', '😮', '📱', '🔥'], x0: 200, x1: 1700, y0: 150, y1: 560 }], tr: 'dip', sfx: [['notif', 0.2, 0.4], ['notif', 0.5, 0.4]] }); }
  // 142 At first, it's one video.
  { S(142, 142, { bg: 'bedroom', bgo: { night: 1 }, blur: 8, actors: [], over: [ph({ x: 960, y: 520, from: 0, to: 1, d: 1, scene: 'cat' })], cap: { y: 120 }, sfx: [['pop', 0.05, 0.4]] }); }
  // 143 Someone records you arguing with a stray cat.
  const AL = { bg: 'alley' }, cat = (o = {}) => N('cat:stray', 1250, 760, 0.85, { face: 'smug', ...o });
  { const c = cody(820, 1010, { pose: 'pointR', face: 'mad', anim: 'gesture' }); S(143, 143, { ...AL, actors: [P('bin', 1250, 1010, 0.9), cat(), c, A('mateD', 260, 1080, 0.7, { pose: 'phoneFront', opt: { hold: { R: ['phone', { rec: true }] } }, face: 'grin' })], cam: cam(900, 600, 1.05, 940, 600, 1.12), over: [{ k: 'rec', at: 0 }], sfx: [['shutter', 0.1, 0.4], ['meow', 0.4, 0.4]] }); }
  // 144 The cat is sitting on a rubbish bin.
  { const ct = cat(); S(144, 144, { ...AL, actors: [P('bin', 1250, 1010, 0.9), ct], cam: cam(1250, 700, 1.6, 1250, 680, 1.7), sfx: [['meow', 0.2, 0.4]] }); }
  // 145 You tell it to stop insulting your haircut.
  { const c = cody(820, 1010, { pose: 'pointR', face: { brow: -0.6, ang: 0.45, mouth: 0.3 }, anim: 'gesture' }); S(145, 145, { ...AL, actors: [P('bin', 1250, 1010, 0.9), cat({ face: 'smug', anim: 'chew' }), c], cam: TWO(c, cat(), 1.35), fx: [{ k: 'voices', n: 3, words: ['NICE HAIR', 'LOL', 'MOP HEAD'], icons: ['🐈', '🐈', '🐈'], x0: 1100, x1: 1600, y0: 150, y1: 450 }], sfx: [['angry', 0.2, 0.3]] }); }
  // 146 The video gets 48,000 views overnight.
  { S(146, 146, { bg: 'bedroom', bgo: { night: 1 }, blur: 8, actors: [], over: [ph({ x: 960, y: 520, from: 0, to: 48000, d: 2.0, scene: 'cat' })], cap: { y: 120 }, sfx: [['counter', 0.1, 0.4]] }); }
  // 147 By Friday, it reaches 600,000.
  { S(147, 147, { bg: 'bedroom', blur: 8, actors: [], over: [lab('FRIDAY', '🎉', '#ff9ad0'), { k: 'views', from: 48000, to: 600000, d: 2.4, at: 0.2, y: 520, size: 170 }], cap: { y: 830 }, fx: [{ k: 'confetti', n: 40 }], sfx: [['counter', 0.2, 0.45], ['ding', '-0.6', 0.4]] }); }
  // 148 Someone uploads another video.
  { S(148, 148, { bg: 'livingroom', blur: 8, actors: [], over: [ph({ x: 960, y: 520, from: 0, to: 900, d: 1.2, scene: 'parrot', title: '@parrot.talks' })], cap: { y: 120 }, sfx: [['notif', 0.05, 0.45]] }); }
  // 149 This time, you interview a parrot.
  const par = (o = {}) => N('bird:grey', 1250, 620, 0.9, { face: 'calm', ...o });
  { const c = cody(800, 1010, { pose: 'holdR', opt: { hold: { R: 'mic' } }, face: 'focus' }); S(149, 149, { bg: 'livingroom', actors: [P('stand', 1250, 1010, 1.1), par(), c], cam: cam(1020, 600, 1.25, 1040, 600, 1.3), sfx: [['squawk', 0.3, 0.4]] }); }
  // 150 The parrot reveals that its owner snores like a broken generator.
  { const p = par({ anim: 'chew', face: 'smug' }); S(150, 150, { bg: 'livingroom', actors: [P('stand', 1250, 1010, 1.1), p, A('owner', 500, 1000, 0.58, { face: { closed: true, mouth: 0.6 }, lean: -0.2, anim: 'sob' })], cam: cam(900, 600, 1.15), fx: [{ k: 'zzz', x: 560, y: 340 }], over: [{ k: 'bigtext', text: 'SNORE!', x: 560, y: 220, at: 'w:snores', size: 90, c: '#ff9a5a' }], sfx: [['snore', 'w:snores', 0.5]] }); }
  // 151 That video reaches 2.4 million views.
  { S(151, 151, { bg: 'livingroom', blur: 8, actors: [], over: [{ k: 'views', from: 600000, to: 2400000, d: 2.0, at: 0.1, y: 480, size: 180 }], fx: [{ k: 'confetti', n: 60 }], cap: { y: 820 }, sfx: [['counter', 0.1, 0.45], ['cheer', '-0.8', 0.3]] }); }
  // 152 Your nickname becomes Animal Boy.
  { const c = cody(960, 1010, { face: 'tired' }); S(152, 152, { bg: 'hallway', actors: [A('mateC', 450, 1010, 0.55, { pose: 'pointR', face: 'grin' }), c, A('mateB', 1450, 1010, 0.55, { pose: 'cheer', face: 'grin', anim: 'bounce' })], cam: wide(1.05, 1.1), over: [{ k: 'bigtext', text: 'ANIMAL BOY!', y: 250, at: 'w:animal', size: 140 }], cap: { y: 420 }, sfx: [['cheer', 'w:animal', 0.3]] }); }
  // 153 You hate it.
  { const c = cody(960, 1010, { face: 'annoyed' }); S(153, 153, { bg: 'hallway', actors: [c], cam: CU(c, 2.6, { push: 1.1 }), sfx: [['grumble', 0.1, 0.3]] }); }
  // 154 Biscuit loves it.
  const bis = (o = {}) => N('dog:biscuit', 960, 1010, 1.0, { face: 'love', opt: { happy: true }, ...o });
  { const b = bis({ anim: 'bounce' }); S(154, 154, { bg: 'livingroom', actors: [b], cam: CU(b, 2.3), fx: [{ k: 'sparkle', x: 960, y: 720, r: 260 }] }); }
  // 155 "Tell them I'm your manager."
  { const b = bis({ talk: true, face: 'smug' }); S(155, 155, { bg: 'livingroom', actors: [b], cam: CU(b, 2.6), over: [{ k: 'name', text: 'MANAGER', x: 960, y: 690, at: 0.3, c: '#ffd84a' }], cap: { y: 200, x: 1350 } }); }
  // 156 You refuse.
  { const c = cody(960, 1010, { anim: 'headshake', face: 'annoyed', pose: 'crossed' }); S(156, 156, { bg: 'livingroom', actors: [c], cam: MS(c, 1.8) }); }
  // 157 Your mother starts receiving calls.
  const callers = [{ label: 'TV STATION', icon: '📺', c: '#5a6ae0', at: 0 }, { label: 'RADIO HOST', icon: '📻', c: '#e0905a', at: 0 }, { label: 'BIG COMPANY', icon: '💼', c: '#3ab07a', at: 0 }];
  { const g = A('grace', 960, 1000, 0.6, { pose: 'phoneR', opt: { hold: { R: ['phone', { call: true }] } }, face: 'surprised' }); S(157, 157, { bg: 'kitchen', actors: [g], cam: MS(g, 1.6, { dx: 200 }), sfx: [['ring', 0, 0.5]] }); }
  { const g = A('grace', 760, 1000, 0.6, { pose: 'phoneR', opt: { hold: { R: ['phone', { call: true }] } }, face: 'shock' }); S(158, 160, { bg: 'kitchen', actors: [g], cam: MS(g, 1.5, { dx: 150 }), over: [{ k: 'calls', at: 0, items: [{ ...callers[0], at: 0 }, { ...callers[1], at: h.LS[159] - h.LS[158] }, { ...callers[2], at: h.LS[160] - h.LS[158] }] }], cap: { x: 760, y: 200 }, sfx: [['ring', 0, 0.4], ['notif', 'L159', 0.4], ['notif', 'L160', 0.4]] }); }
  { S(160, 160, { start: h.wt(160, '$5', 1) - 0.15, bg: 'kitchen', blur: 8, actors: [], over: [{ k: 'money', text: '$5,000', who: 'FOR ONE APPEARANCE', at: 0, y: 470 }], fx: [{ k: 'sparkle', x: 960, y: 460, r: 500 }], cap: { y: 860 }, sfx: [['cash', 0.05, 0.6]] }); }
  // 161 Your father, Marcus, nearly drops his phone.
  const mar = (o = {}) => A('marcus', 1100, 1000, 0.62, { face: 'shock', ...o });
  { const m = mar({ arms: [[0.14, 0.08], [0.25, -2.6]], opt: { hold: { R: 'phone' } }, kf: [['w:drops', { arms: [[0.14, 0.08], [1.2, 1.6]], pd: 0.25 }]] }); S(161, 161, { bg: 'shop', actors: [m], cam: MS(m, 1.6, { dx: -200 }), over: [{ k: 'name', text: 'DAD (MARCUS)', x: 1100, y: 330, at: 'w:marcus', c: '#ffb07a' }], cap: { x: 620, y: 200 }, sfx: [['gasp', 'w:drops', 0.4]] }); }
  // 162 He works long hours.
  { const m = mar({ face: 'tired', anim: 'gesture', opt: { hold: { R: 'fork' } } }); S(162, 162, { bg: 'shop', bgo: {}, actors: [m], cam: CU(m, 2.0, { dy: 60 }), grade: { c: '#3a3a6a', a: 0.3, mode: 'multiply' }, over: [{ k: 'clock', text: '11:48', ap: 'PM', at: 0.1, x: 480, y: 260 }], cap: { x: 1300, y: 200 } }); }
  // 163 He has spent years trying to keep everything together.
  { const m = mar({ x: 960, sit: 0, face: 'sad', pose: 'facepalm' }); S(163, 163, { bg: 'kitchen', bgo: { night: 1 }, actors: [m, P('table', 960, 1080, 1, { opt: { w: 1100 } }), P('contract', 760, 760, 0.6), P('contract', 1150, 760, 0.6, { rot: 0.2 })], cam: cam(960, 620, 1.25, 960, 620, 1.32), dark: 0.15, sfx: [['sigh', 0.3, 0.4]] }); }
  // 164 That money changes things.
  { S(164, 164, { bg: 'livingroom', actors: [A('marcus', 560, 1000, 0.6, { face: 'happy', pose: 'hug' }), A('grace', 900, 1000, 0.58, { face: 'happy' }), A('lily', 1200, 1010, 0.6, { face: 'grin', pose: 'cheer', anim: 'bounce' }), cody(1500, 1010, { face: 'happy' })], cam: wide(1.05, 1.1), fx: [{ k: 'sparkle', x: 960, y: 500, r: 700 }], sfx: [['sparkle', 0.1, 0.4]] }); }
  // 165-168 what the money buys
  { S(165, 165, { bg: 'kitchen', actors: [P('fridgeNew', 420, 1000, 1.05), A('graceApron', 900, 1000, 0.6, { pose: 'pointL', face: 'grin' })], cam: cam(650, 560, 1.15), fx: [{ k: 'sparkle', x: 420, y: 600, r: 260 }], sfx: [['ding', 0.2, 0.5]] }); }
  { S(166, 166, { bg: 'street', actors: [P('car', 700, 1000, 0.95), A('grace', 1350, 1000, 0.58, { pose: 'cheer', face: 'grin', anim: 'bounce' })], cam: cam(960, 620, 1.1), fx: [{ k: 'sparkle', x: 700, y: 760, r: 360 }], sfx: [['carhorn', 0.2, 0.4]] }); }
  { S(167, 167, { bg: 'street', actors: [P('bicycle', 1150, 1010, 1.1), A('lily', 760, 1010, 0.62, { pose: 'cheer', anim: 'jump', face: 'grin' })], cam: cam(960, 640, 1.2), fx: [{ k: 'confetti', n: 50 }], sfx: [['bell', 0.2, 0.4], ['giggle', 0.4, 0.35]] }); }
  { S(168, 168, { bg: 'livingroom', actors: [P('dogBed', 1150, 1020, 1.0), cody(700, 1010, { pose: 'pointR', face: 'proud' }), N('dog:biscuit', 1500, 1010, 0.85, { face: 'stare' })], cam: cam(1100, 650, 1.25), fx: [{ k: 'sparkle', x: 1150, y: 960, r: 220 }], sfx: [['pop', 0.2, 0.4]] }); }
  // 169 He refuses to sleep in it.
  { const b = N('dog:biscuit', 1500, 1010, 0.9, { face: 'annoyed', kf: [[0.25, { flip: 1 }]] }); S(169, 169, { bg: 'livingroom', actors: [P('dogBed', 1150, 1020, 1.0), b], cam: cam(1320, 760, 1.7), sfx: [['huff', 0.25, 0.4]] }); }
  // 170 He prefers your dirty laundry.
  { const b = N('dog:biscuit', 980, 960, 0.9, { face: 'love', z: 1, opt: { pose: 'lie' } }); S(170, 170, { bg: 'bedroom', actors: [P('laundry', 960, 1010, 1.4), b], cam: cam(960, 820, 1.7, 960, 820, 1.8), fx: [{ k: 'hearts', x: 1050, y: 760, r: 180, n: 5 }], sfx: [['aww', 0.2, 0.3]] }); }
  // 171 By the next month, the offers become ridiculous.
  { S(171, 171, { bg: 'livingroom', actors: [A('marcus', 760, 1000, 0.6, { face: 'shock', pose: 'holdFront', opt: { hold: { L: 'contract' } } }), A('grace', 1180, 1000, 0.58, { face: 'surprised', pose: 'mouthCover' })], cam: wide(1.1, 1.18), over: [lab('NEXT MONTH', '📅', '#7ae0c0')], cap: { y: 300 }, tr: 'dip', fx: [{ k: 'confetti', n: 20 }] }); }
  // 172-174 the offers
  const offer = (l, who, text) => S(l, l, { bg: 'livingroom', blur: 8, actors: [A('marcus', 380, 1000, 0.6, { face: 'shock' }), A('grace', 1560, 1000, 0.58, { face: 'shock', pose: 'mouthCover' })], cam: wide(1.0, 1.05), over: [{ k: 'offer', who, text, at: 'w:$' + text.replace(/[^0-9]/g, '').slice(0, 2), y: 380, rot: l % 2 ? 0.03 : -0.03 }], cap: { y: 860 }, sfx: [['cash', 'w:$' + text.replace(/[^0-9]/g, '').slice(0, 2), 0.55]] });
  offer(172, 'WILDLIFE COMPANY', '$25,000'); offer(173, 'DOCUMENTARY PRODUCER', '$80,000'); offer(174, 'TELEVISION NETWORK', '$250,000');
  // 175 Your father reads the contract three times.
  { const m = A('marcus', 960, 1000, 0.62, { pose: 'holdFront', opt: { hold: { L: ['contract', { amount: '$250,000' }] } }, face: 'focus', anim: 'nod' }); S(175, 175, { bg: 'livingroom', actors: [m], cam: MS(m, 1.6), over: [{ k: 'stamp', text: 'x3', x: 1450, y: 300, at: 'w:three', c: '#ffd84a', size: 120 }], sfx: [['page', 0.1, 0.4], ['page', 0.4, 0.4], ['page', 0.7, 0.4]] }); }
  // 176 Your mother reads it four times.
  { const g = A('grace', 960, 1000, 0.6, { pose: 'holdFront', opt: { hold: { L: ['contract', { amount: '$250,000' }] } }, face: 'focus' }); S(176, 176, { bg: 'livingroom', actors: [g], cam: MS(g, 1.6), over: [{ k: 'stamp', text: 'x4', x: 1450, y: 300, at: 'w:four', c: '#ff9ad0', size: 120 }], sfx: [['page', 0.1, 0.4], ['page', 0.35, 0.4], ['page', 0.6, 0.4], ['page', 0.85, 0.4]] }); }
  // 177 You appear on television.
  const ST = { bg: 'studio', bgo: { audience: 1 }, cap: { y: 470 } };
  const host = (o = {}) => A('host', 560, 1010, 0.62, { face: 'happy', pose: 'holdR', opt: { hold: { R: 'mic' } }, ...o });
  const capt = (o = {}) => N('bird:parrot', 1520, 640, 0.9, { face: 'calm', ...o });
  const codyS = (o = {}) => cody(1180, 1010, { face: 'worried', ...o });
  { S(177, 177, { ...ST, actors: [host(), codyS({ face: 'worried', anim: 'tremble' }), P('camera', 300, 1080, 0.9)], cam: cam(960, 560, 1.0, 1000, 560, 1.08), over: [{ k: 'bigtext', text: '🔴 LIVE', x: 1680, y: 120, size: 60, c: '#ffffff', at: 0 }], tr: 'flash', sfx: [['applause', 0, 0.35]] }); }
  // 178 The host places a parrot beside you.
  { const c = capt({ kf: [[0, { x: 900, y: 600, d: 0 }], [0.1, { x: 1520, y: 640, d: 1.0 }]] }); S(178, 178, { ...ST, actors: [P('stand', 1520, 1010, 1.1), host({ pose: 'reachR' }), codyS(), c], cam: cam(1150, 600, 1.2), sfx: [['flap', 0.1, 0.4]] }); }
  // 179 Its name is Captain.
  { const c = capt({ face: 'proud' }); S(179, 179, { ...ST, actors: [P('stand', 1520, 1010, 1.1), c], cam: CU(c, 2.6), over: [{ k: 'name', text: 'CAPTAIN', x: 1520, y: 470, at: 'w:captain', c: '#7ae07a' }], cap: { x: 800, y: 200 }, sfx: [['squawk', 'w:captain', 0.4]] }); }
  // 180 Captain looks at the cameras.
  { const c = capt({ face: 'stare', flip: 1, kf: [[0.5, { flip: 0 }]] }); S(180, 180, { ...ST, actors: [P('stand', 1520, 1010, 1.1), c], cam: CU(c, 3.0, { push: 1.1 }) }); }
  // 181 "These people are very loud."
  { const c = capt({ talk: true, face: 'annoyed' }); S(181, 181, { ...ST, actors: [P('stand', 1520, 1010, 1.1), c], cam: CU(c, 2.7), cap: { x: 800, y: 220 } }); }
  // 182 The audience laughs.
  const aud = (o = {}) => ['fanA', 'fanB', 'fanC', 'fanD', 'fanE', 'fanF'].map((k, i) => A(k, 180 + i * 315, 1110 + (i % 2) * 30, 0.62, { face: 'grin', anim: 'bounce', ...o }));
  { S(182, 182, { ...ST, focus: 'cam', actors: aud(), cam: cam(960, 640, 1.1, 960, 640, 1.15), sfx: [['laugh', 0, 0.55]] }); }
  // 183 The host asks you whether animals have secrets.
  { const hh = host({ anim: 'gesture', face: { brow: 0.6, mouth: 0.2 } }); S(183, 183, { ...ST, actors: [hh, codyS()], cam: MS(hh, 1.6, { dx: 250 }), cap: { x: 1250, y: 200 } }); }
  // 184 You nod.
  { const c = codyS({ anim: 'nod', face: 'calm' }); S(184, 184, { ...ST, actors: [c], cam: CU(c, 2.4) }); }
  // 185 Captain interrupts.
  { const c = capt({ face: 'determined', kf: [[0.1, { squash: 0.12, d: 0.15 }], [0.3, { squash: 0, d: 0.2 }]] }); S(185, 185, { ...ST, actors: [P('stand', 1520, 1010, 1.1), c], cam: CU(c, 2.9), sfx: [['squawk', 0.05, 0.5]] }); }
  // 186 "Your producer has a sandwich in his pocket."
  { const c = capt({ talk: true, face: 'smug' }); S(186, 186, { ...ST, actors: [P('stand', 1520, 1010, 1.1), c], cam: CU(c, 2.6), cap: { x: 800, y: 220 } }); }
  { const p = A('producer', 960, 1010, 0.62, { face: 'scared', pose: 'holdR', opt: { hold: { R: ['sandwich', { s: 0.6 }] } } }); S(186, 186, { start: h.wt(186, 'sandwich') - 0.1, ...ST, actors: [p], cam: CU(p, 2.0, { dy: 80 }), sfx: [['sting', 0.05, 0.4]] }); }
  // 187 The audience loses it.
  { S(187, 187, { ...ST, focus: 'cam', actors: aud({ anim: 'jump', face: 'scream' }), cam: cam(960, 640, 1.15, 960, 640, 1.25), fx: [{ k: 'confetti', n: 60 }], sfx: [['laugh', 0, 0.7]] }); }
  // 188-190 the views explode
  { S(188, 190, { bg: 'studio', blur: 8, actors: [], over: [ph({ x: 560, y: 520, from: 0, to: 12e6, d: 1.6, scene: 'studio' }), { k: 'views', from: 0, to: 12e6, d: 1.2, at: 'w:12', x: 1320, y: 380, size: 150 }, { k: 'views', from: 12e6, to: 30e6, d: 1.0, at: 'L189', x: 1320, y: 380, size: 160 }, { k: 'views', from: 30e6, to: 51e6, d: 1.0, at: 'L190', x: 1320, y: 380, size: 175 }], fx: [{ k: 'confetti', n: 40 }], cap: { x: 1320, y: 760 }, sfx: [['counter', 'w:12', 0.4], ['ding', 'L189', 0.4], ['ding', 'L190', 0.5]] }); }
  // 191 You become the most famous teenager in the country.
  { const fans = ['fanA', 'fanC', 'fanE', 'fanG', 'fanH', 'kidA'].map((k, i) => A(k, [260, 520, 1400, 1660, 760, 1180][i], 1060 + (i % 3) * 20, 0.6, { pose: 'phoneFront', opt: { hold: { R: 'phone' } }, face: 'grin' })); S(191, 191, { bg: 'street', focus: [960, 570], actors: [cody(960, 990, { pose: 'waveR', face: 'surprised', anim: 'wave' }), ...fans], cam: cam(960, 560, 1.05, 960, 560, 1.12), fx: [{ k: 'flash', d: 0.15 }, { k: 'sparkle', x: 960, y: 450, r: 500 }], sfx: [['shutter', 0.1, 0.4], ['shutter', 0.35, 0.4], ['shutter', 0.6, 0.4], ['cheer', 0, 0.3]] }); }
  // 192 You get invited to the Ifventure Wildlife Center.
  { const c = cody(900, 1010, { pose: 'holdFront', opt: { hold: { L: 'envelope' } }, face: 'grin' }); S(192, 192, { bg: 'wildlife', actors: [c], cam: cam(960, 560, 1.05, 940, 560, 1.12), fx: [{ k: 'sparkle', x: 900, y: 650, r: 200 }], tr: 'dip', sfx: [['ding', 0.2, 0.5], ['birds', 0, 0.3]] }); }
  // 193 You meet elephants, dolphins, monkeys, and wolves.
  { S(193, 193, { bg: 'wildlife', actors: [N('elephant', 1300, 1000, 1.0, { face: 'happy' }), cody(600, 1010, { pose: 'waveR', anim: 'wave', face: 'happy' })], cam: cam(960, 560, 1.05), sfx: [['trumpet', 0.2, 0.45]] }); }
  { S(193, 193, { start: h.wt(193, 'dolphins') - 0.1, bg: 'wildlife', bgo: { pool: 1 }, actors: [N('dolphin', 960, 860, 1.3, { kf: [[0, { y: 980, d: 0 }], [0.05, { y: 800, d: 0.5, e: 'out' }]] })], cam: cam(960, 640, 1.2), fx: [{ k: 'splash', x: 960, y: 880, n: 18 }], sfx: [['splash', 0.05, 0.4]] }); }
  { S(193, 193, { start: h.wt(193, 'monkeys') - 0.1, bg: 'wildlife', actors: [N('monkey', 960, 1000, 1.1, { anim: 'bounce', face: 'grin' })], cam: cam(960, 700, 1.5), sfx: [['monkey', 0.05, 0.4]] }); }
  { S(193, 193, { start: h.wt(193, 'wolves') - 0.1, bg: 'wildlife', actors: [N('dog:wolf', 800, 1000, 1.0, { face: 'calm' }), N('dog:wolf', 1150, 1010, 0.9, { face: 'stare' })], cam: cam(980, 750, 1.5), sfx: [['howl', 0.05, 0.35]] }); }
  // 194 For the first time, you understand how much animals know.
  { const c = cody(960, 1010, { face: 'surprised', pose: 'shrug' }); S(194, 194, { bg: 'wildlife', actors: [N('elephant', 1550, 1000, 0.7), N('monkey', 380, 1000, 0.8), c], cam: cam(960, 600, 1.05, 960, 580, 1.15), fx: [{ k: 'sparkle', x: 960, y: 500, r: 600 }, { k: 'voices', n: 5, words: ['HELLO', 'WE KNOW', 'LISTEN', 'HI CODY', '...'], icons: ['🐘', '🐒', '🐬', '🐺', '🦜'], y0: 120, y1: 500, a: 0.8 }] }); }
  // 195 Elephants communicate using low-frequency sounds.
  { const e = N('elephant', 700, 1000, 1.2, { face: 'calm' }); S(195, 195, { bg: 'wildlife', actors: [e], fx: [{ k: 'waves', x: 900, y: 600, r: 900, sp: 0.4, c: '#ffe8a0' }], cam: cam(900, 600, 1.05), over: [{ k: 'fact', icon: '🐘', title: 'REAL FACT', lines: ['Elephants talk with deep,', 'low-frequency rumbles', 'humans can barely hear.'], at: 0.15, c: '#8a5ac0' }], cap: { x: 600, y: 200 }, sfx: [['rumble', 0.1, 0.35]] }); }
  // 196 Some of these sounds travel over long distances.
  { S(196, 196, { bg: 'wildlife', actors: [N('elephant', 300, 1000, 0.7), N('elephant', 1700, 800, 0.35, { flip: 1 })], fx: [{ k: 'waves', x: 300, y: 650, r: 1500, sp: 0.35, a0: -0.4, a1: 0.2, c: '#ffe8a0' }], cam: cam(960, 560, 1.0, 1000, 560, 1.04), sfx: [['rumble', 0, 0.35]] }); }
  // 197 Dolphins also use individual signature whistles.
  const POOL = { bg: 'wildlife', bgo: { pool: 1 } };
  { const d = N('dolphin', 700, 840, 1.4, { face: 'happy' }); S(197, 197, { ...POOL, actors: [d], fx: [{ k: 'waves', x: 820, y: 560, r: 600, sp: 0.9, c: '#bff0ff' }], cam: cam(900, 600, 1.1), over: [{ k: 'fact', icon: '🐬', title: 'REAL FACT', lines: ['Each dolphin has its own', '"signature whistle" -', 'a bit like a name.'], at: 0.15, c: '#2a8ad0' }], cap: { x: 600, y: 200 }, sfx: [['whistle', 0.2, 0.4]] }); }
  // 198 One dolphin can identify another through its distinctive whistle.
  { S(198, 198, { ...POOL, actors: [N('dolphin', 520, 840, 1.1, { face: 'happy' }), N('dolphin', 1400, 820, 1.1, { flip: 1, face: 'surprised' })], fx: [{ k: 'waves', x: 620, y: 600, r: 700, sp: 0.8, a0: -0.5, a1: 0.5, c: '#bff0ff' }, { k: 'notes', x: 1400, y: 600, n: 3 }], cam: cam(960, 620, 1.05), sfx: [['whistle', 0.1, 0.4], ['whistle', 0.6, 0.35]] }); }
  // 199 You stand beside a dolphin named Blue.
  const blue = (o = {}) => N('dolphin', 1200, 830, 1.3, { flip: 1, face: 'calm', ...o });
  { const b = blue(); S(199, 199, { ...POOL, actors: [b, A('codyGold', 520, 1160, 0.75, { face: 'happy' })], cam: cam(860, 640, 1.15), over: [{ k: 'name', text: 'BLUE', x: 1200, y: 600, at: 'w:blue', c: '#7ad0ff' }], sfx: [['splash', 0.1, 0.3]] }); }
  // 200 He looks at you.
  { const b = blue({ face: 'stare' }); S(200, 200, { ...POOL, actors: [b], cam: CU(b, 2.4) }); }
  // 201 "Your shoes are ugly."
  { const b = blue({ talk: true, face: 'smug' }); S(201, 201, { ...POOL, actors: [b], cam: CU(b, 2.3, { sx: 40 }), cap: { x: 700, y: 220 } }); }
  // 202 You look down.
  { const c = A('codyGold', 960, 1010, 0.62, { face: { look: [0, 1], brow: 0.3 }, tilt: 0.12 }); S(202, 202, { bg: 'wildlife', actors: [c], cam: CU(c, 2.4) }); }
  // 203 They're expensive shoes.
  { const c = A('codyGold', 960, 1010, 0.62, {}); S(203, 203, { bg: 'wildlife', actors: [c], cam: cam(960, 985, 3.2, 960, 985, 3.4), fx: [{ k: 'sparkle', x: 960, y: 1000, r: 80, n: 8 }], over: [{ k: 'stamp', text: '$$$', x: 1450, y: 300, at: 0.2, c: '#3ad04a', size: 120 }], cap: { y: 160 }, sfx: [['sparkle', 0.1, 0.4]] }); }
  // 204 You begin to understand that money cannot buy respect.
  { const c = A('codyGold', 700, 1060, 0.66, { face: 'sad' }); S(204, 204, { ...POOL, actors: [blue({ x: 1350, kf: [[0.3, { x: 2300, d: 2.0, e: 'in' }]] }), c], cam: cam(900, 620, 1.1, 860, 600, 1.2), fx: [{ k: 'splash', x: 1500, y: 860, n: 14, at: 0.3 }], grade: { c: '#6a7ab8', a: 0.25, mode: 'multiply' }, sfx: [['splash', 0.32, 0.35]] }); }
}
