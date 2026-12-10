// ---------------------------------------------------------------------------
// Shot list. S(at, background, camera[x,y,zoom(,x2,y2,zoom2)], actors, opts)
// at = line index | [line, word] ; times inside a shot: seconds or 'L12' / 'L12.3'
// ---------------------------------------------------------------------------
const BABY = 0.5, AD = 0.72;
const HC = (x = 760) => [p('highchair', x, 1010, 0.85, { z: -1, shadow: 220 }), p('tray', x, 618, 0.85, { z: 1 }), p('duck', x + 70, 590, 0.7, { z: 2 })];
const babyHC = (x = 760, o = {}) => a('baby', x, 598, BABY, Object.assign({ p: 'babySit' }, o));

// ===== COLD OPEN: the high chair =====
S(0, 'kitchen', [860, 560, 1.15], [babyHC(760, { e: 'deadpan' }), a('tyler', 1300, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', osc: [['aR', 1, 10, 5]], e: 'grin', look: [-1, 0] })], { O: HC(), C: [{ k: 'label', a: 0, t: 'YOU', s: '14 months old', at: 0.4, to: 3.0 }] });
S(1, 'kitchen', [800, 560, 2.2], [babyHC(760, { e: 'annoyed', look: [0.4, 0.6] })], { O: HC(), sfx: [['squeak', 0.6, 0.5]] });
S(2, 'kitchen', [1050, 520, 1.25], [babyHC(760, { e: 'deadpan', look: [1, 0] }), a('tyler', 1250, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', osc: [['aR', 0, 14, 3.2], ['aR', 1, 22, 6.4]], e: 'grin', look: [-1, 0] })], { O: HC(), sfx: [['whoosh', 0.6, 0.5]] });
S(3, 'kitchen', [1250, 420, 2.0], [babyHC(760), a('tyler', 1250, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', osc: [['aR', 1, 22, 6.4]], e: 'grin', talk: 3, spk: true, look: [-1, 0] })], { O: HC(), sfx: [['plane', 0, 0.35]] });
S(4, 'kitchen', [760, 470, 2.4], [babyHC(760, { e: [[0, 'deadpan'], [0.6, 'annoyed']], look: [1, 0] })], { O: HC(), push: 0.12, sfx: [['sting', 0.1, 0.5]] });
S(5, 'bathroom', [900, 560, 1.15], [a('cody', 800, 330, 0.62, { rot: Math.PI, p: 'handsUp', e: 'scream', noShadow: 1, osc: [['lL', 0, 14, 11], ['lR', 0, 14, 13, 1]], z: 0 }), a('tylerTeen', 1130, 1040, AD, { f: 1, p: 'holdUp', e: 'laugh', talk: true, nog: 1, z: 1 })], { O: [p('toilet', 800, 1050, 1.0, { z: 2, shadow: 160 })], fx: ['flashback'], flash: true, C: [{ k: 'label', a: 1, t: 'TYLER', s: 'Harlan High', at: 1.0, to: 3.8 }], sfx: [['whoosh', 0, 0.8], ['flush', 1.2, 0.6]] });
S(6, 'kitchen', [1100, 520, 1.3], [babyHC(760, { e: 'deadpan', look: [1, 0] }), a('tyler', 1250, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', osc: [['aR', 0, 12, 4], ['aR', 1, 26, 8]], e: 'grin', talk: true, nog: 1, look: [-1, 0], bounce: 6, bounceRate: 5 })], { O: HC(), flash: true, sfx: [['plane', 0.2, 0.4]] });
S(7, 'kitchen', [1250, 430, 2.0], [babyHC(760), a('tyler', 1250, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', e: 'happy', talk: 7, spk: true, look: [-1, 0], tilt: 8 })], { O: HC() });
S(8, 'kitchen', [760, 470, 2.4], [babyHC(760, { e: [[0, 'neutral'], [0.4, 'deadpan']], mouth: 0, look: [1, 0] })], { O: HC(), sfx: [['gulp', 0.5, 0.7]] });
S(9, 'kitchen', [900, 470, 1.7], [babyHC(760, { e: 'smug', talk: 9, spk: true, look: [1, 0] }), a('tyler', 1250, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', e: 'neutral', look: [-1, 0] })], { O: HC() });
S(10, 'kitchen', [760, 470, 2.2], [babyHC(760, { e: 'smug', look: [1, 0] })], { O: HC(), C: [{ k: 'icon', i: 'radio', at: 0.2, x: 1450, y: 420 }] });
S(11, 'kitchen', [1100, 520, 1.3], [babyHC(760, { e: 'smug', look: [1, 0] }), a('tyler', 1250, 1080, AD, { f: 1, p: [[0, 'feed'], [0.25, 'handsUp']], e: 'shocked', look: [-1, 0] })], { O: HC().concat([p('spoon', 1080, 600, 0.7, { mv: [[0, 1080, 600], [0.7, 1060, 1010]], rot: 2.6, z: 3 })]), shake: 6, shakeT: 0.7, sfx: [['clatter', 0.75, 0.8]] });
S(12, 'kitchen', [960, 540, 1.05], [babyHC(760, { e: 'smug', look: [1, 0] }), a('tyler', 1300, 1080, AD, { p: 'scratch', e: 'worried', look: [[0, [-1, -0.5]]][0][1], mv: [[0, 1300, 1080], [1.2, 1500, 1080]], walk: 1 })], { O: HC() });

// ===== "Nobody tells you what happens after you die" =====
S(13, 'void', [960, 560, 1.2, 960, 520, 1.45], [a('cody', 960, 1000, 0.62, { e: 'worried', look: [0, -0.4], bob: 0, osc: [['lean', null, 3, 1.1]], rot: 0.05 })], { fx: ['dust'], sfx: [['whoosh', 0, 0.6], ['shimmer', 0.2, 0.5]] });
S(14, 'void', [960, 600, 1.35], [a('cody', 960, 1000, 0.62, { e: 'surprised', fade: [0.6, -0.5] }), a('baby', 960, 990, 0.62, { p: 'babyUp', e: 'surprised', fade: [0.7, 0.4] })], { fx: ['dust'], sfx: [['pop', 0.75, 0.7]] });
S([14, 7], 'porch', [960, 600, 1.15], [a('tyler', 1080, 960, 0.6, { p: 'cross', e: 'smug' })], { C: [{ k: 'label', a: 0, t: 'WORST ENEMY', at: 0.3 }], sfx: [['sting', 0.1, 0.5]] });
S([14, 12], 'bedroom|day', [960, 560, 2.0], [a('baby', 960, 900, 0.62, { p: 'baby', e: 'awe', look: [0, -0.3] })], { O: [p('cribBack', 960, 1010, 1.2, { z: -2 }), p('crib', 960, 1010, 1.2, { z: 2 })], flash: true, sfx: [['whoosh', 0, 0.6]] });
S(15, 'title', [960, 540, 1.0], [], { C: [{ k: 'big', t: "HERE'S HOW", s: 'IT WENT', at: 0.1, y: 460, size: 170 }], sfx: [['whoosh', 0, 0.5]] });

// ===== Life #1 (flashback) =====
const L1 = SET('laundromat', [a('cody', 760, 1040, 0.62, { e: 'soft' }), a('walt', 1180, 1040, 0.62, { e: 'happy', p: 'relaxed' })]);
S(16, 'laundromat', [800, 560, 1.4], [a('cody', 800, 1040, 0.62, { e: 'neutral', p: 'wave' })], { fx: ['flashback'], flash: true, C: [{ k: 'label', a: 0, t: 'CODY HALE', s: 'Life #1', at: 0.6 }], sfx: [['whoosh', 0, 0.7]] });
SS(17, L1, [960, 600, 1.15], { 0: { p: 'relaxed', look: [0.6, 0] }, 1: { look: [-0.6, 0] } }, { fx: ['flashback'], C: [{ k: 'label', a: 1, t: 'GRANDPA WALT', at: 'L17.4-0.1' }] });
S(18, 'grave', [960, 620, 1.3], [a('cody', 640, 1060, 0.62, { e: 'cry', p: 'stand', look: [0.5, 0.4] })], { fx: ['flashback'], C: [{ k: 'big', t: '17', s: 'years old', at: 'L18.4', x: 1400, y: 380 }], sfx: [['wind', 0, 0.4]] });
S(19, 'apartment', [900, 620, 1.6, 960, 560, 1.05], [a('cody', 900, 1040, 0.62, { e: 'sad', p: 'stand', look: [0, 0.4] })], { fx: ['flashback'], still: 1, camEase: E.out });
S(20, 'street', [960, 600, 1.2], [a('cody', 760, 1040, 0.62, { e: 'worried', look: [1, 0] }), a('tylerTeen', 1220, 1040, 0.66, { e: 'smug', p: 'hips', look: [-1, 0], from: 'L20.2-0.15' })], { fx: ['flashback'], C: [{ k: 'label', a: 1, t: 'TYLER BRANDT', at: 'L20.2' }], sfx: [['sting', 'L20.2', 0.6]] });
S(21, 'street', [960, 600, 1.25], [a('cody', 800, 1040, 0.62, { e: 'wince', p: 'chestBoth', rot: -0.08 }), a('tylerTeen', 1150, 1040, 0.66, { f: 1, e: 'laugh', p: 'point', talk: true, nog: 1 })], { fx: ['flashback'], shake: 6, shakeT: 0.3, C: [{ k: 'big', t: 'SINCE 7TH GRADE', at: 'L21.6', y: 230, size: 110 }], sfx: [['thud', 0.3, 0.6]] });
S(22, 'parkingLot|morning', [960, 600, 1.1], [a('cody', 780, 1040, 0.6, { p: 'hold', e: 'neutral', mv: [[0, 700, 1040], [3.2, 900, 1040]], walk: 1 })], { O: [p('cart', 1060, 1050, 0.62, { mv: [[0, 980, 1050], [3.2, 1180, 1050]] })], fx: ['flashback'], C: [{ k: 'date', m: 'MARCH', d: '13', at: 'L22.1', x: 1520, y: 330 }] });
S(23, 'parkingLot|morning', [1100, 860, 2.0], [], { O: [p('cart', 1060, 1050, 0.7, { mv: [[0, 900, 1050], [1.5, 1300, 1050]] })], fx: ['flashback'], sfx: [['cartroll', 0, 0.6]] });
S([23, 3], 'parkingLot|morning', [960, 880, 2.4], [], { fx: ['flashback'], sfx: [['ice', 0.1, 0.5]] });
S([23, 7], 'parkingLot|morning', [900, 760, 1.5], [a('cody', 900, 1000, 0.6, { e: 'scream', p: 'handsUp', rotK: [[0, 0], [0.6, -1.4]] })], { O: [p('curb', 900, 1060, 1, { z: 2, w: 1800 })], fx: ['flashback'], shake: 14, shakeT: 0.65, sfx: [['slip', 0.1, 0.7], ['thud', 0.65, 1]] });
S(24, 'black', [960, 540, 1.0], [], { C: [{ k: 'big', t: '19', s: 'years old', at: 0.1, col: '#FFFFFF' }], sfx: [['heartbeat', 0.2, 0.6]] });
S(25, 'white', [960, 540, 1.0], [], { fx: ['bright'], sfx: [['shimmer', 0, 0.8]] });

// ===== Reborn =====
const NURSE = a('nurse', 900, 1060, 0.62, { p: 'dangle', e: 'happy', z: 1 });
S(26, 'hospital', [960, 600, 1.3], [NURSE, a('baby', 1018, 668, 0.4, { rot: Math.PI, p: 'babyUp', e: 'shocked', noShadow: 1, osc: [['aL', 0, 12, 9], ['aR', 0, 12, 10]], z: 0 })], { flash: true, sfx: [['cry', 0.6, 0.5]] });
S(27, 'hospital', [940, 520, 1.7], [Object.assign({}, NURSE, { talk: 27, spk: true }), a('baby', 1018, 668, 0.4, { rot: Math.PI, p: 'babyUp', e: 'shocked', noShadow: 1, z: 0 })]);
S(28, 'hospital', [960, 560, 2.2], [a('baby', 960, 900, 0.62, { p: 'baby', e: 'awe', look: [0, -0.6] })], { fx: ['pov'], C: [{ k: 'ruler', t: '8–12 INCHES', at: 'L28.6', y: 220 }] });
S(29, 'hospital', [960, 520, 1.6, 990, 430, 3.0], [a('tyler', 960, 1080, 0.7, { e: 'deadpan', hr: 'balloon', look: [0, 0.2] })], { fx: ['pov'], still: 1, camEase: E.io3, sfx: [['sting', 'L29.9', 0.6]] });
const HOSP = SET('hospital', [a('tyler', 1200, 1060, 0.66, { f: 1, e: 'deadpan', hl: 'balloon' }), a('linda', 720, 1060, 0.62, { p: 'carry', e: 'soft' })]);
HOSP.A.push(held(HOSP.A[1], 'baby', 0.38, { e: 'neutral', look: [1, -0.3] }));
SS(30, HOSP, ms(HOSP.A[0], 1.5), {}, { C: [{ k: 'label', a: 0, t: 'TYLER BRANDT', s: '19 · holding a blue balloon', at: 0.2 }] });
SS(31, HOSP, cu(HOSP.A[0], 2.2), { 0: { talk: 31, spk: true, e: 'deadpan', p: 'relaxed' } });
SS(32, HOSP, ms(HOSP.A[1], 1.5), { 1: { e: 'happy' } }, { C: [{ k: 'label', a: 1, t: 'LINDA BRANDT', s: 'Mom · 44', at: 'L32.2' }] });
SS(33, HOSP, cu(HOSP.A[1], 2.1), { 1: { e: 'embarrassed' } }, { C: [{ k: 'stamp', t: 'SURPRISE!', at: 0.6, x: 1450, y: 300, col: '#E91E63', size: 110 }] });
SS(34, HOSP, two(HOSP.A[1], HOSP.A[2], 1.7), { 1: { e: 'happy', talk: 34 }, 2: { e: [[0, 'neutral'], ['L34.4', 'deadpan']] } }, { C: [{ k: 'big', t: 'CODY', at: 'L34.3', x: 1450, y: 300, size: 140 }], sfx: [['record', 'L34.4', 0.5]] });
S(35, 'title', [960, 540, 1.0], [], { C: [{ k: 'compare', l: ['BABY', '~300', 'bones'], r: ['ADULT', '206', 'bones'], at: 0.1, delay: 'L35.6' }], sfx: [['pop', 0.1, 0.6], ['pop', 'L35.6', 0.6]] });
const CRIB = SET('bedroom|day', [a('baby', 960, 905, 0.6, { p: 'babyUp', e: 'determined' }), a('linda', 1380, 1080, 0.7, { f: 1, e: 'soft', p: 'relaxed' })], [p('cribBack', 960, 1010, 1.25, { z: -2 }), p('crib', 960, 1010, 1.25, { z: 2 })]);
SS(36, CRIB, [960, 600, 1.7], { 0: { osc: [['aL', 0, 30, 7], ['aR', 0, 30, 6, 1], ['aL', 1, 40, 9], ['aR', 1, 40, 8]], e: [[0, 'determined'], [1.2, 'annoyed']] }, 1: { hide: 1 } });
SS(37, CRIB, [1100, 560, 1.3], { 0: { p: 'babyUp', e: 'determined', look: [1, -0.3] }, 1: { e: 'happy', lean: -8, look: [-1, 0.3] } });
SS(38, CRIB, cu(CRIB.A[0], 2.4), { 0: { p: 'babyUp', e: 'determined', think: true, spk: true, look: [1, -0.3] } });
SS(39, CRIB, [1100, 560, 1.3], { 0: { e: 'grin', talk: 39, spk: true, look: [1, -0.3] }, 1: { e: 'happy', lean: -8, look: [-1, 0.3] } });
SS(40, CRIB, ms(CRIB.A[1], 1.6), { 1: { p: 'clap', e: 'laugh', osc: [['aL', 1, 14, 16], ['aR', 1, 14, 16]], look: [-1, 0.3] } }, { sfx: [['clap', 0.1, 0.7]] });
SS(41, CRIB, [960, 620, 1.6], { 0: { p: 'baby', e: 'smug' }, 1: { hide: 1 } }, { C: [{ k: 'big', t: 'EASIEST JOB', s: 'EVER', at: 'L41.5', y: 240, size: 120 }] });
SS(42, CRIB, [960, 640, 1.8], { 0: { p: 'baby', e: 'asleep' }, 1: { hide: 1 } }, { bg: 'bedroom', C: [{ k: 'count', from: 0, to: 14, post: ' HRS', s: 'a day', at: 'L42.2', y: 260, size: 130 }], sfx: [['snore', 0.3, 0.4]] });
const LIV = SET('living', [a('linda', 620, 1060, 0.62, { e: 'happy', p: 'clap' }), a('tyler', 1300, 1060, 0.64, { f: 1, e: 'grin', p: 'clap' }), a('baby', 960, 1000, 0.55, { p: 'babySit', e: 'happy' })]);
SS(43, LIV, [960, 640, 1.15], { 0: { osc: [['aL', 1, 14, 16], ['aR', 1, 14, 16]] }, 1: { osc: [['aL', 1, 14, 15], ['aR', 1, 14, 15]] }, 2: { e: [[0, 'neutral'], ['L43.4', 'grin']], mouth: undefined } }, { sfx: [['burp', 'L43.4', 0.8], ['clap', 'L43.4+0.3', 0.6]] });
S(44, 'title', [960, 540, 1.0], [a('baby', 560, 1000, 0.85, { p: 'babySit', e: 'smug' })], { C: [{ k: 'checklist', title: 'BABY EXPECTATIONS', x: 1250, y: 330, at: 0.1, items: [['A job', 'L44.6', 1], ['A plan', 'L44.8', 1], ['Pants', 'L44.10', 1]] }], sfx: [['tick', 'L44.6', 0.6], ['tick', 'L44.8', 0.6], ['tick', 'L44.10', 0.6]] });
const ROCK = SET('living|night', [a('linda', 960, 858, 0.62, { p: 'sitHands', e: 'soft', talk: true, nog: 1, rock: [0.07, 2.2], z: 1 }), a('baby', 980, 745, 0.36, { p: 'baby', e: 'sleepy', rock: [0.07, 2.2], z: 2, noShadow: 1 })], [p('rocker', 960, 1000, 1.0, { rock: 1, z: -1 })]);
SS(45, ROCK, [960, 640, 1.3], {}, { notes: 0, fx: ['warm'], sfx: [['squeak', 1.0, 0.5], ['squeak', 5.3, 0.5]] });
SS(46, ROCK, cu(ROCK.A[1], 2.6), { 1: { e: [[0, 'sleepy'], [1.2, 'asleep']] } }, { notes: 0, fx: ['warm'] });
S(47, 'porch', [960, 520, 1.0], [], { C: [{ k: 'big', t: '2 BEDROOMS', at: 'L47.4', y: 220, size: 120 }] });
const TROOM = SET('bedroom', [a('tyler', 1320, 1050, 0.62, { f: 1, p: 'cross', e: 'annoyed' }), a('baby', 640, 905, 0.55, { p: 'babyUp', e: 'neutral' })], [p('cribBack', 640, 1010, 1.15, { z: -2 }), p('crib', 640, 1010, 1.15, { z: 2 }), p('bed', 1350, 1000, 1, { z: -1 })]);
SS(48, TROOM, [960, 600, 1.1], { 1: { look: [1, 0] } }, { sfx: [['pop', 'L48.3', 0.5]] });
S(49, 'bedroom', [1100, 640, 1.4], [a('tyler', 1460, 820, 0.55, { rot: -Math.PI / 2, e: 'asleep', p: 'stand', noShadow: 1, osc: [['headTilt', null, 3, 3]] }), a('baby', 640, 905, 0.55, { p: 'babyUp', e: 'annoyed', look: [1, 0] })], { O: [p('cribBack', 640, 1010, 1.15, { z: -2 }), p('crib', 640, 1010, 1.15, { z: 2 }), p('bed', 1250, 1000, 1, { z: -1 })], C: [{ k: 'icon', i: 'blower', at: 'L49.4', x: 1500, y: 300 }], sfx: [['snore', 0.1, 0.9], ['snore', 1.2, 0.9]] });
S(50, 'hospital', [960, 600, 1.3], [a('lindaScrubs', 860, 1060, 0.64, { e: 'sleepy', p: 'hold', mv: [[0, 760, 1060], [2.4, 940, 1060]], walk: 1 })], { O: [p('laundry', 1250, 1060, 0.9, { shadow: 180 })], C: [{ k: 'big', t: 'DOUBLE SHIFTS', at: 'L50.2', y: 220, size: 110 }] });
S(51, 'bedroom|day', [960, 560, 1.4], [a('tyler', 1080, 1060, 0.64, { f: 1, p: 'holdUp', e: 'disgust', lean: 6 }), a('baby', 900, 850, 0.4, { p: 'babyUp', e: 'smug', noShadow: 1, osc: [['aL', 0, 10, 4]] })], { C: [{ k: 'stamp', t: 'DIAPER DUTY', at: 'L51.3', x: 960, y: 260, size: 110 }], sfx: [['stamp', 'L51.3', 0.8]] });
S(52, 'bathroom', [900, 560, 1.15], [a('cody', 800, 330, 0.62, { rot: Math.PI, p: 'handsUp', e: 'scream', noShadow: 1, osc: [['lL', 0, 14, 11], ['lR', 0, 14, 13, 1]] }), a('tylerTeen', 1130, 1040, AD, { f: 1, p: 'holdUp', e: 'laugh', talk: true, nog: 1, z: 1 })], { O: [p('toilet', 800, 1050, 1.0, { z: 2, shadow: 160 })], fx: ['flashback'], flash: true, C: [{ k: 'big', t: '10TH GRADE', at: 'L52.10', x: 1480, y: 260, size: 100 }], sfx: [['whoosh', 0, 0.8], ['flush', 0.8, 0.6]] });
const CHG = SET('bedroom|day', [a('baby', 1060, 588, 0.42, { rot: -Math.PI / 2, p: 'baby', e: 'smug', noShadow: 1 }), a('tyler', 1380, 1080, 0.7, { f: 1, p: 'reachDown', e: 'disgust', lean: 10 })], [p('changeTable', 940, 1040, 1, { z: -1, shadow: 260 })]);
SS(53, CHG, [1160, 560, 1.5], {}, { flash: true, C: [{ k: 'ruler', t: '8 INCHES', at: 'L53.4', y: 200 }] });
SS(54, CHG, [880, 560, 2.6], { 0: { e: 'annoyed', look: [1, 0] } }, { sfx: [['tick', 0.3, 0.5]] });
SS(55, CHG, [1200, 520, 1.6], { 0: { e: 'smug' }, 1: { e: 'neutral' } }, { C: [{ k: 'crosshair', at: 0.15, x: 1200, y: 470 }], sfx: [['lock', 0.15, 0.7]] });
SS(56, CHG, ms(CHG.A[1], 1.5), { 1: { p: 'handsUp', e: 'shocked', sweatBig: 1 } }, { shake: 10, shakeT: 0.1, C: [{ k: 'date', m: 'APRIL', d: 'x14', at: 'L56.5', x: 600, y: 360 }], sfx: [['splash', 0.1, 0.7]] });
SS(57, CHG, ms(CHG.A[1], 1.5), { 1: { p: 'reachDown', e: 'determined', acc: ['goggles'] } }, { C: [{ k: 'big', t: 'MAY', s: 'swim goggles on', at: 0.2, x: 960, y: 150, size: 110 }] });
S(58, 'bedroom|day', [960, 600, 1.15], [a('tyler', 1250, 1060, 0.64, { f: 1, p: 'hips', e: 'smug', acc: ['goggles'] }), a('linda', 640, 1060, 0.62, { e: 'surprised', p: 'chest' })], { C: [{ k: 'big', t: 'JUNE', at: 0.1, to: 'L58.3-0.05', x: 960, y: 260, size: 130 }, { k: 'stamp', t: 'FASTER', at: 'L58.3', x: 960, y: 300, size: 120, col: '#2E7D32' }], sfx: [['ding', 'L58.3', 0.6]] });

// ===== Brianna =====
const TD = 0.55; // toddler scale
S(59, 'porch', [960, 600, 1.1], [a('tyler', 1060, 1040, 0.62, { f: 1, e: 'happy', mv: [[0, 1500, 1040], [1.8, 1060, 1040]], walk: 1 }), a('brianna', 760, 1040, 0.6, { e: 'happy', p: 'wave', mv: [[0, 1250, 1040], [1.8, 800, 1040]], walk: 1 })], { C: [{ k: 'big', t: 'JULY', at: 0.1, to: 'L59.8-0.1', x: 960, y: 200, size: 110 }, { k: 'label', a: 1, t: 'BRIANNA COLE', at: 'L59.8' }] });
S(60, 'living', [800, 520, 2.0], [a('brianna', 800, 1050, 0.62, { e: 'laugh', talk: true, nog: 1, p: 'chestBoth', bounce: 6, bounceRate: 14 })], { C: [{ k: 'icon', i: 'alarm', at: 'L60.4', x: 1450, y: 380 }], sfx: [['alarm', 'L60.4', 0.45]] });
const COUCH = SET('living', [a('brianna', 760, 830, 0.6, { p: 'sitHands', e: 'dreamy', z: 0 }), a('tyler', 1160, 830, 0.62, { f: 1, p: 'sitHands', e: 'smug', z: 0 }), a('baby', 960, 1000, 0.62, { p: 'babyUp', e: 'scream', talk: true, nog: 1, z: 2 })]);
SS(61, COUCH, [960, 620, 1.2], { 1: { lean: -10, e: [[0, 'smug'], [0.6, 'shocked']] }, 0: { e: [[0, 'dreamy'], [0.6, 'surprised']] } }, { sfx: [['scream', 0.6, 0.5]] });
SS(62, COUCH, [960, 680, 1.6], { 1: { lean: -12, e: 'annoyed' } }, { shake: 5, sfx: [['scream', 0.1, 0.4]] });
S([62, 3], 'kitchen', [960, 640, 1.5], [a('brianna', 780, 1050, 0.6, { e: 'surprised' }), a('tyler', 1150, 1050, 0.62, { f: 1, lean: -12, e: 'annoyed' }), a('baby', 960, 1070, 0.62, { p: 'babyUp', e: 'scream', talk: true, nog: 1, z: 2 })], { shake: 5, sfx: [['scream', 0.1, 0.4]] });
S([62, 6], 'porch', [960, 640, 1.5], [a('brianna', 780, 1050, 0.6, { e: 'surprised' }), a('tyler', 1150, 1050, 0.62, { f: 1, lean: -12, e: 'annoyed' }), a('baby', 960, 1070, 0.62, { p: 'babyUp', e: 'scream', talk: true, nog: 1, z: 2 })], { shake: 5, sfx: [['scream', 0.1, 0.4]] });
const BRI = SET('living', [a('brianna', 760, 1060, 0.62, { p: 'carry', e: 'happy', look: [1, 0] }), a('tyler', 1250, 1060, 0.64, { f: 1, e: 'embarrassed', look: [-1, 0] })]);
BRI.A.push(held(BRI.A[0], 'baby', 0.38, { e: 'happy' }));
SS(63, BRI, [960, 600, 1.25], { 2: { e: [[0, 'scream'], [0.9, 'happy']], talk: true, nog: 1 } });
SS(64, BRI, two(BRI.A[0], BRI.A[1], 1.35), { 0: { e: 'dreamy', look: [1, -0.2] } });
SS(65, BRI, cu(BRI.A[0], 2.1), { 0: { e: 'dreamy', talk: 65, spk: true, look: [1, -0.2] } });
S(66, 'porch', [960, 600, 1.1], [a('brianna', 760, 1040, 0.6, { p: 'wave', e: 'happy', mv: [[0, 300, 1040], [1.6, 760, 1040]], walk: 1 }), a('tyler', 1160, 1040, 0.62, { f: 1, e: 'happy' })], { C: [{ k: 'big', t: 'THREE YEARS', s: 'every weekend', at: 'L66.6', y: 220, size: 120 }] });

// ===== Kyle =====
const KY = SET('living', [a('kyle', 760, 1060, 0.66, { p: 'hips', e: 'smug' }), a('tyler', 1220, 1060, 0.64, { f: 1, e: 'happy' })]);
SS(67, KY, ms(KY.A[0], 1.5), {}, { C: [{ k: 'label', a: 0, t: 'KYLE HENSLEY', at: 'L67.2' }] });
SS(68, KY, two(KY.A[0], KY.A[1], 1.25), { 0: { p: 'cheer', e: 'grin' }, 1: { p: 'cheer', e: 'grin' } }, { sfx: [['clap', 0.3, 0.4]] });
SS([68, 6], KY, cu(KY.A[0], 2.0, -80), { 0: { e: 'smug', p: 'hips' } }, { C: [{ k: 'icon', i: 'hydrant', at: 0.4, x: 1450, y: 400 }] });
S(69, 'gravel', [960, 600, 1.2], [a('cody', 960, 1040, 0.6, { p: 'handsUp', e: 'scream', z: 1 }), a('kyle', 960, 1060, 0.66, { p: 'holdUp', e: 'smug', z: 0, headX: 10 }), a('tylerTeen', 1400, 1050, 0.64, { f: 1, p: 'hips', e: 'smug', mv: [[0, 1600, 1050], [2.0, 1350, 1050]], walk: 1 })], { fx: ['flashback'], flash: true, sfx: [['whoosh', 0, 0.7]] });
const GAME = SET('living', [a('kyle', 760, 830, 0.64, { p: 'sitHands', e: 'happy' }), a('tyler', 1160, 830, 0.62, { f: 1, p: 'sitHands', e: 'happy' })], [p('tv', 960, 1400, 1.3, { z: 5 })]);
SS(70, GAME, [960, 640, 1.2], { 0: { p: [[0, 'sitHands'], [1.0, 'cheer']], e: [[1.0, 'grin']] }, 1: { p: [[0, 'sitHands'], [1.1, 'cheer']], e: [[1.1, 'grin']] } }, { sfx: [['crowd', 0, 0.3]] });
SS(71, GAME, [800, 600, 1.6], { 0: { p: 'hold', e: 'grin' }, 1: { hide: 1 }, add: [a('baby', 770, 742, 0.4, { p: 'babySit', e: 'deadpan', bounce: 18, bounceRate: 9, z: 1, noShadow: 1 })] });
SS(72, GAME, [790, 560, 2.4], { 0: { p: 'hold', e: 'grin' }, 1: { hide: 1 }, add: [a('baby', 770, 742, 0.4, { p: 'babySit', e: 'smug', bounce: 18, bounceRate: 9, z: 1, noShadow: 1, hr: { p: 'bottle', s: 0.8 } })] }, { C: [{ k: 'big', t: '8 OZ', at: 'L72.4', x: 1350, y: 300, size: 140 }] });
SS(73, GAME, [800, 600, 1.5], { 0: { p: 'handsUp', e: 'shocked', sweatBig: 1 }, 1: { hide: 1 }, add: [a('baby', 770, 742, 0.4, { p: 'babySit', e: 'grin', z: 1, noShadow: 1 })] }, { shake: 9, shakeT: 'L73.3', sfx: [['splash', 'L73.3', 0.7]], C: [{ k: 'stamp', t: 'ALL 8 OZ', at: 'L73.4', x: 1400, y: 280, size: 100 }] });
S(74, 'porch', [960, 600, 1.1], [a('kyle', 900, 1040, 0.64, { f: 1, e: 'disgust', mv: [[0, 900, 1040], [1.6, 300, 1040]], walk: 1 })], { sfx: [['door', 0.1, 0.5]] });
S(75, 'living', [960, 500, 2.0], [a('tyler', 960, 1060, 0.64, { p: 'phoneLook', hr: { p: 'phone', screen: '#43A047' }, e: 'deadpan', look: [0, 0.6] })], { C: [{ k: 'label', a: 0, t: 'KYLE CALLING…', at: 0.1, col: '#81C784' }, { k: 'stamp', t: 'DECLINED', at: 1.1, x: 960, y: 300, size: 100 }], sfx: [['buzz', 0.1, 0.5], ['tick', 1.1, 0.6]] });

// ===== First steps =====
const STEP = SET('living', [a('toddler', 900, 1040, TD, { e: 'determined', osc: [['lean', null, 6, 5]] }), a('tyler', 1300, 1060, 0.64, { f: 1, p: 'crouch', e: 'soft' })]);
S(76, 'living', [900, 620, 1.4], [a('toddler', 900, 1040, TD, { p: 'armsOut', e: 'determined', osc: [['lean', null, 8, 5]] })], { C: [{ k: 'big', t: 'JANUARY', at: 0.1, x: 960, y: 200, size: 110 }] });
S(77, 'title', [960, 560, 1.0], [a('toddler', 700, 1000, 0.8, { p: 'armsOut', e: 'deadpan', osc: [['lean', null, 6, 4]] })], { C: [{ k: 'big', t: '1/4', s: 'of your whole body is HEAD', at: 'L77.5', x: 1350, y: 380, size: 200 }] });
S(78, 'living', [900, 620, 1.4], [a('toddler', 900, 1040, TD, { p: 'armsOut', e: 'worried', osc: [['lean', null, 14, 4]] })], { C: [{ k: 'icon', i: 'bowling', at: 'L78.3', x: 1450, y: 400 }] });
S(79, 'living', [900, 760, 1.6], [a('toddler', 900, 1040, TD, { p: 'armsOut', e: 'shocked', rotK: [[0, 0], [0.4, -1.45]] })], { shake: 14, shakeT: 0.45, sfx: [['thud', 0.45, 1]] });
SS(80, STEP, [1050, 700, 1.3], { 0: { x: 850, y: 1010, rot: -1.45, e: 'shocked', p: 'armsOut' }, 1: { x: 1150, e: 'neutral', p: 'crouch' } }, { push: 0.15, sfx: [['sting', 0.6, 0.5]] });
S(81, 'gravel', [960, 760, 1.3], [a('cody', 760, 1010, 0.6, { rot: -1.5, e: 'cry', p: 'armsOut' }), a('tylerTeen', 1200, 1050, 0.66, { f: 1, p: 'crouch', e: 'smug' })], { fx: ['flashback'], flash: true, C: [{ k: 'big', t: '13', s: 'again', at: 'L81.2', x: 960, y: 240, size: 160 }], sfx: [['whoosh', 0, 0.8]] });
S(82, 'gravel', [1200, 600, 2.0], [a('tylerTeen', 1200, 1050, 0.66, { f: 1, p: 'crouch', e: 'smug', talk: 82, spk: true })], { fx: ['flashback'] });
SS(83, STEP, cu(STEP.A[1], 2.2), { 0: { x: 850, y: 1010, rot: -1.45, e: 'wince', p: 'armsOut' }, 1: { x: 1150, e: 'soft', p: 'crouch', mouth: [0.4] } }, { flash: true, sfx: [['whoosh', 0, 0.6]] });
SS(84, STEP, [1080, 620, 1.6], { 0: { x: 850, y: 1010, rot: -1.45, e: 'surprised', p: 'armsOut' }, 1: { x: 1150, e: 'soft', p: 'crouch', talk: 84, spk: true } });
SS(85, STEP, [1000, 760, 2.0], { 0: { x: 850, y: 1010, rot: -1.45, e: 'surprised', p: 'armsOut' }, 1: { x: 1150, e: 'soft', p: 'crouch' } }, { C: [{ k: 'big', t: 'ONE FINGER', at: 'L85.5', x: 960, y: 220, size: 110 }] });
SS(86, STEP, [1000, 720, 1.8], { 0: { x: 960, y: 1040, rot: 0, e: 'determined', p: 'reach' }, 1: { x: 1150, e: 'happy', p: 'crouch' } }, { sfx: [['pop', 0.2, 0.5]] });
SS(87, STEP, [1000, 640, 1.25], { 0: { mv: [[0, 960, 1040], [1.2, 1180, 1040]], walk: 1, walkRate: 9, e: 'grin', p: 'reach' }, 1: { mv: [[0, 1150, 1060], [1.2, 1370, 1060]], e: 'happy', p: 'crouch' } }, { C: [{ k: 'count', from: 1, to: 4, dur: 1.0, at: 0.1, x: 1500, y: 260, size: 160 }], sfx: [['step', 0.2, 0.5], ['step', 0.45, 0.5], ['step', 0.7, 0.5], ['step', 0.95, 0.5]] });
S(88, 'porch', [960, 620, 1.15], [a('linda', 740, 1040, 0.6, { e: 'soft', talk: true, nog: 1, p: 'explain' }), a('neighbor', 1180, 1040, 0.6, { f: 1, e: 'happy' }), a('toddler', 1540, 1050, TD, { f: 1, e: 'surprised', look: [-1, 0] })]);
S(89, 'living', [900, 640, 1.3], [a('rick', 1050, 1040, 0.64, { f: 1, p: 'reachDown', e: 'soft' }), a('tylerKid', 760, 1010, 0.58, { rot: -0.9, e: 'cry', p: 'armsOut' })], { fx: ['flashback'], flash: true, C: [{ k: 'label', a: 0, t: 'RICK BRANDT', s: "Tyler's dad", at: 0.4 }] });
S(90, 'street', [960, 600, 1.1], [a('rick', 700, 1040, 0.62, { e: 'deadpan', mv: [[0, 500, 1040], [1.2, 820, 1040]], walk: 1, until: 1.3 }), a('tylerKid', 300, 960, 0.56, { e: 'sad', p: 'wave' })], { bg: 'street', O: [p('car', 1000, 1000, 0.9, { mv: [[1.4, 1000, 1000], [2.8, 2500, 1000]], z: 1 })], fx: ['flashback', 'night'], sfx: [['carstart', 1.3, 0.6], ['cardrive', 1.6, 0.6]] });
S(91, 'kitchen', [900, 560, 1.5], HC(760).length ? [babyHC(760, { w: 'toddler', e: 'smug' })] : [], { O: HC(), C: [{ k: 'big', t: 'FIRST WORD', s: '≈ first birthday', at: 0.4, x: 1350, y: 260, size: 100 }] });
S(92, 'kitchen', [760, 470, 2.4], [babyHC(760, { w: 'toddler', e: 'smug', mouth: 0 })], { O: HC(), C: [{ k: 'count', from: 0, to: 12, post: ' MONTHS', at: 0.3, x: 1400, y: 300, size: 110, s: 'and counting' }] });

// ===== Dale =====
const DALE = SET('store', [a('dale', 1150, 1060, 0.66, { f: 1, e: 'happy', p: 'hips' })]);
S(93, 'store', [960, 600, 1.1], [a('dale', 1150, 1060, 0.66, { f: 1, e: 'happy', p: 'hips' }), a('linda', 600, 1050, 0.6, { e: 'neutral', mv: [[0, 300, 1050], [2.0, 600, 1050]], walk: 1 })], { O: [p('cart', 760, 1060, 0.62, { seat: 1, mv: [[0, 460, 1060], [2.0, 760, 1060]] })], C: [{ k: 'label', a: 0, t: 'DALE PRUITT', at: 'L93.4' }] });
SS(94, DALE, cu(DALE.A[0], 2.1), { 0: { e: 'smug' } }, { C: [{ k: 'big', t: 'STORE MANAGER', at: 0.1, to: 'L94.5', x: 600, y: 240, size: 90 }, { k: 'icon', i: 'broom', at: 'L94.6', x: 560, y: 380 }] });
S(95, 'register', [960, 600, 1.15], [a('dale', 1250, 1060, 0.66, { f: 1, e: 'angry', p: 'point' }), a('cody', 720, 1050, 0.62, { e: 'shocked', p: 'chestBoth' })], { O: [p('tipjar', 960, 570, 0.9, { z: 3 })], fx: ['flashback'], flash: true, C: [{ k: 'stamp', t: 'FIRED', at: 'L95.5', x: 720, y: 280, size: 130 }, { k: 'big', t: '$40', at: 'L95.9', x: 1450, y: 260, size: 110 }], sfx: [['whoosh', 0, 0.7], ['stamp', 'L95.5', 0.8]] });
S(96, 'register', [1000, 560, 1.6], [a('dale', 1150, 1060, 0.66, { f: 1, e: 'smug', p: 'reachDown', look: [[0, [-1, 0]]][0][1], lean: -6 })], { O: [p('tipjar', 960, 570, 0.9, { z: 3, n: 1 })], fx: ['flashback'], C: [{ k: 'big', t: 'EVERY FRIDAY', at: 'L96.4', x: 960, y: 200, size: 100 }], sfx: [['coins', 0.4, 0.5]] });
const CART = SET('store', [a('toddler', 870, 520, 0.46, { p: 'babySit', e: 'deadpan', z: 1, noShadow: 1 }), a('dale', 1250, 1060, 0.68, { f: 1, e: 'happy', lean: -10 })], [p('cart', 760, 1060, 0.95, { seat: 1, z: 0 })]);
SS(97, CART, [1000, 520, 1.3], { 1: { mv: [[0, 1450, 1060], [1.2, 1250, 1060]], walk: 1 } });
SS(98, CART, cu(CART.A[1], 2.1), { 1: { talk: 98, spk: true, e: 'grin', tilt: 8 } });
SS(99, CART, cu(CART.A[0], 2.6), { 0: { e: 'deadpan', look: [1, 0] } }, { push: 0.15, sfx: [['sting', 0.2, 0.4]] });
SS(100, CART, cu(CART.A[0], 2.6), { 0: { e: 'annoyed', talk: 100, spk: true, look: [1, 0] } }, { shake: 6, shakeT: 0.1 });
SS(101, CART, cu(CART.A[1], 2.0), { 1: { e: 'laugh', talk: true, nog: 1 } });
SS(102, CART, cu(CART.A[1], 2.0), { 1: { e: [[0, 'grin'], [0.6, 'shocked']], sweatBig: 1 } }, { sfx: [['record', 0.6, 0.5]] });
S(103, 'store', [1150, 560, 1.3], [a('dale', 1050, 1060, 0.66, { f: 1, e: 'shocked', sweatBig: 1 }), a('pam', 1380, 1060, 0.62, { f: 1, e: 'deadpan', p: 'phoneLook', hr: 'clipboard', from: 'L103.2' })], { C: [{ k: 'label', a: 1, t: 'PAM OCHOA', s: 'District manager', at: 'L103.3' }], sfx: [['sting', 'L103.3', 0.5]] });
S(104, 'register', [960, 580, 1.4], [a('pam', 1150, 1060, 0.62, { f: 1, e: 'determined', p: 'reachDown', lean: -6 })], { O: [p('tipjar', 960, 570, 0.9, { z: 3, n: 3 })], C: [{ k: 'big', t: 'FRIDAY', at: 0.1, x: 960, y: 200, size: 110 }], sfx: [['coins', 0.6, 0.5]] });
S(105, 'register', [960, 580, 1.4], [a('pam', 1150, 1060, 0.62, { f: 1, e: 'angry', p: 'hips' })], { O: [p('tipjar', 960, 570, 0.9, { z: 3, n: 0 })], C: [{ k: 'big', t: '−$40', at: 0.4, x: 700, y: 300, size: 170, col: '#FF5252' }], sfx: [['wrong', 0.4, 0.6]] });
S(106, 'parkingLot|noice', [960, 600, 1.1], [a('dale', 1000, 1040, 0.64, { e: 'sad', hr: { p: 'box', txt: 'DALE' }, p: 'hold', mv: [[0, 1000, 1040], [2.0, 1700, 1040]], walk: 1 })], { C: [{ k: 'stamp', t: 'GONE', at: 'L106.4', x: 800, y: 300, size: 150 }], sfx: [['stamp', 'L106.4', 0.8]] });

// ===== Ron and the relay =====
S(107, 'street', [960, 640, 1.2], [a('linda', 600, 1040, 0.6, { e: 'worried', p: 'scratch' })], { O: [p('car', 1150, 1000, 0.95, { col: 0 })], C: [{ k: 'big', t: 'click… click…', at: 0.8, x: 1150, y: 260, size: 90, col: '#FFFFFF' }], sfx: [['click', 0.9, 0.7], ['click', 1.5, 0.7], ['click', 2.1, 0.7]] });
const GAR = SET('garage', [a('ron', 1250, 1060, 0.66, { f: 1, e: 'neutral', p: 'cross' }), a('linda', 520, 1050, 0.6, { e: 'worried' }), a('toddler', 830, 770, 0.46, { p: 'babySit', e: 'determined', z: 1, noShadow: 1 })], [p('carseat', 830, 1050, 0.9, { z: 0 }), p('car', 1500, 1000, 0.95, { hoodOpen: 1, z: -1 })]);
SS(108, GAR, [1100, 620, 1.3], { 0: { talk: true, nog: 1, p: 'explain' } }, { C: [{ k: 'label', a: 0, t: 'RON', s: 'the garage', at: 0.2, to: 'L108.6' }, { k: 'big', t: '$900', at: 'L108.7', x: 1300, y: 240, size: 160, col: '#FF5252' }], sfx: [['register', 'L108.7', 0.6]] });
SS(109, GAR, cu(GAR.A[2], 2.6), { 2: { e: 'determined', look: [1, 0] } });
S(110, 'garage', [960, 620, 1.2], [a('walt', 1100, 1060, 0.62, { f: 1, p: 'reach', e: 'happy', nocane: 1, lean: -10 }), a('cody', 700, 1050, 0.6, { e: 'happy', look: [1, 0] })], { O: [p('car', 1450, 1000, 0.95, { hoodOpen: 1, z: -1 })], fx: ['flashback'], flash: true, C: [{ k: 'big', t: 'x100', at: 'L110.5', x: 960, y: 220, size: 140 }], sfx: [['whoosh', 0, 0.7], ['wrench', 0.8, 0.6]] });
S(111, 'title', [960, 540, 1.0], [], { C: [{ k: 'compare', l: ['GARAGE', '$900'], r: ['STARTER RELAY', '$12'], at: 0.05, delay: 'L111.3' }], sfx: [['pop', 0.1, 0.6], ['pop', 'L111.3', 0.6]] });
SS(112, GAR, [1000, 660, 1.25], { 2: { p: 'pointUp', e: 'determined', look: [1, -0.3], f: 0 }, 0: { e: 'surprised' } });
SS(113, GAR, cu(GAR.A[2], 2.4), { 2: { p: 'pointUp', e: 'determined', talk: 113, spk: true, look: [1, -0.3] } });
SS(114, GAR, cu(GAR.A[0], 2.2), { 0: { e: 'deadpan', look: [-1, 0.3] } }, { push: 0.1, sfx: [['crickets', 0.2, 0.4]] });
SS(115, GAR, [1350, 700, 1.5], { 0: { x: 1350, p: 'reach', e: 'neutral', lean: 10, f: 0 } }, { sfx: [['wrench', 0.4, 0.6]] });
SS(116, GAR, [1350, 600, 1.6], { 0: { x: 1350, p: 'handsUp', e: 'shocked', f: 1 } }, { C: [{ k: 'stamp', t: 'RELAY ✔', at: 0.3, x: 900, y: 280, size: 110, col: '#2E7D32' }], sfx: [['ding', 0.3, 0.6]] });
S(117, 'garage', [960, 520, 1.8], [a('ron', 960, 1060, 0.66, { p: 'phoneEar', hr: { p: 'phone', upright: 0 }, e: 'worried', talk: true, nog: 1 })], { sfx: [['ring', 0.1, 0.4]] });
S(118, 'living', [960, 560, 1.6], [a('tyler', 960, 1060, 0.64, { p: 'phoneLook', hr: 'phone', e: 'grin', look: [0, 0.4] })], { C: [{ k: 'tvbug', at: 0.3, to: 1.7 }], sfx: [['beep', 0.3, 0.5]] });

// ===== The fire academy test / going viral =====
const TBL = SET('kitchen', [a('tyler', 960, 905, 0.62, { p: 'sitHands', e: 'worried', z: 0 })], [p('table', 960, 1080, 1, { z: 1 }), p('testPaper', 900, 742, 0.7, { z: 2, rot: -0.1 })]);
SS(119, TBL, [960, 620, 1.3], { 0: { p: 'scratch', e: 'worried' } }, { C: [{ k: 'big', t: 'FIRE ACADEMY', s: 'entrance exam', at: 'L119.4', y: 200, size: 100 }] });
SS(120, TBL, [960, 600, 1.4], { 0: { p: 'facepalm', e: 'sad' } }, { O: [p('testPaper', 700, 760, 0.6, { z: 2, big: 'F', rot: -0.3 }), p('testPaper', 1220, 760, 0.6, { z: 2, big: 'F', rot: 0.25 })], C: [{ k: 'stamp', t: 'FAILED x3', at: 'L120.1', x: 960, y: 250, size: 110 }], sfx: [['stamp', 'L120.1', 0.7]] });
SS(121, TBL, [960, 620, 1.3], { 0: { p: 'facepalm', e: 'sad' }, add: [a('toddler', 600, 1050, TD, { e: 'determined', look: [1, -0.3] })] }, { C: [{ k: 'label', a: 1, t: '20 MONTHS', at: 0.2 }] });
const LAP = SET('kitchen', [a('tyler', 960, 905, 0.62, { p: 'hold', e: 'surprised', z: 0 }), a('toddler', 960, 770, 0.42, { p: 'babySit', e: 'determined', z: 0.5, noShadow: 1 })], [p('table', 960, 1080, 1, { z: 1 }), p('testPaper', 960, 742, 0.75, { z: 2 })]);
SS(122, LAP, [960, 640, 1.3], { 1: { mv: [[0, 700, 1050], [0.9, 960, 770]], p: [[0, 'stand'], [0.9, 'babySit']] } }, { sfx: [['pop', 0.9, 0.4]] });
SS(123, LAP, [960, 560, 1.9], { 1: { talk: true, nog: 1, p: 'pointDown', e: 'determined', look: [0, 0.6] } });
SS(124, LAP, [960, 560, 1.9], { 0: { e: 'shocked' }, 1: { talk: true, nog: 1, e: 'smug' } }, { C: [{ k: 'stamp', t: '✔', at: 0.4, x: 1350, y: 300, size: 120, col: '#2E7D32' }], sfx: [['ding', 0.4, 0.5]] });
SS(125, LAP, [960, 600, 1.6], { 0: { e: 'shocked' }, 1: { talk: true, nog: 1, e: 'smug', p: 'pointDown' } }, { C: [{ k: 'stamp', t: '✔ ✔', at: 0.4, x: 1350, y: 300, size: 120, col: '#2E7D32' }], sfx: [['ding', 0.4, 0.5]] });
SS(126, LAP, [960, 640, 1.4], { 0: { e: 'awe' }, 1: { talk: true, nog: 1, e: 'smug' } }, { C: [{ k: 'stamp', t: '✔ ✔ ✔', at: 0.4, x: 1350, y: 300, size: 120, col: '#2E7D32' }], sfx: [['ding', 0.4, 0.5]] });
SS(127, LAP, [960, 620, 1.4], { 0: { p: 'phoneLook', hr: 'phone', e: 'grin' }, 1: { talk: true, nog: 1, e: 'smug' } }, { C: [{ k: 'tvbug', at: 0.1 }, { k: 'count', from: 0, to: 31, pre: '0:', dur: 1.8, at: 'L127.2', x: 1500, y: 260, size: 110 }] });
S(128, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'views', from: 0, to: 60000, dur: 1.6, at: 0.05, x: 960 }, { k: 'big', t: 'BY BREAKFAST', at: 'L128.4', x: 1500, y: 300, size: 70 }], sfx: [['ding', 0.8, 0.5]] });
S(129, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'views', from: 60000, to: 3000000, dur: 1.0, at: -0.2, x: 960 }, { k: 'big', t: '3 MILLION', s: 'by dinner', at: 'L129.1', x: 1500, y: 300, size: 100 }], shake: 5, shakeT: 'L129.1-L129', sfx: [['ding', 'L129.1-' + 0, 0.6]] });
S(130, 'kitchen', [900, 660, 1.4], [a('toddler', 760, 1040, TD, { e: 'smug', p: 'hips' })], { C: [{ k: 'photo', who: 'walt', expr: 'happy', t: 'Grandpa Walt', at: 0.3, x: 1350, y: 420, rot: 0.05 }] });
S(131, 'kitchen', [760, 700, 2.0], [a('toddler', 760, 1040, TD, { e: 'smug', p: 'explain', talk: 131, spk: true, tilt: 6 })]);
S(132, 'kitchen', [760, 700, 2.0], [a('toddler', 760, 1040, TD, { e: 'grin', p: 'point', talk: 132, spk: true })]);
S(133, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'comments', at: 0.05, x: 960, items: [['@marcie_b', 'he sounds like my late husband 😭'], ['@tim22', 'this kid has a 401k'], ['@dawn.k', 'LITTLE GRANDPA!!!', 1], ['@rob', 'Little Grandpa for president']] }], sfx: [['pop', 0.4, 0.4], ['pop', 0.8, 0.4], ['pop', 1.2, 0.4]] });
S(134, 'kitchen', [900, 660, 1.4], [a('toddler', 760, 1040, TD, { e: 'deadpan' })], { C: [{ k: 'icon', i: 'oatmeal', at: 0.3, x: 1350, y: 400 }] });
S(135, 'title', [960, 540, 1.0], [], { C: [{ k: 'big', t: 'BEFORE AGE 3', s: 'most people remember nothing', at: 'L135.6', y: 420, size: 130 }] });
S(136, 'kitchen', [760, 720, 2.2], [a('toddler', 760, 1040, TD, { e: 'smug', p: 'pointUp' })], { flash: true });
S(137, 'title', [960, 540, 1.0], [a('cody', 1450, 1000, 0.55, { e: 'neutral', alpha: 0.5 }), a('toddler', 500, 1000, 0.7, { e: 'smug' })], { fx: ['dust'], C: [{ k: 'big', t: '+19 YEARS', at: 'L137.1', y: 300, size: 140 }] });

// ===== TV =====
S(138, 'tvStudio|news', [960, 600, 1.15], [a('host', 700, 1060, 0.64, { p: 'explain', e: 'happy', talk: true, nog: 1 }), a('toddler', 1200, 1050, TD, { f: 1, e: 'smug', p: 'wave' })], { C: [{ k: 'tvbug', t: 'LITTLE GRANDPA, AGE 1', ch: 'CH 6', at: 0.3 }] });
S(139, 'tvStudio|morning', [960, 620, 1.15], [a('fan', 650, 900, 0.6, { p: 'sitHands', e: 'laugh' }), a('toddler', 1150, 870, 0.5, { p: 'babySit', e: 'grin' })], { O: [p('sofa', 960, 1030, 1, { w: 900, col: '#FFFFFF', z: -1 })], C: [{ k: 'tvbug', t: 'GOOD MORNING NEW YORK', ch: 'NY', at: 0.3, col: '#E65100' }] });
const LATE = SET('tvStudio|late', [a('host', 1250, 905, 0.62, { f: 1, p: 'sitHands', e: 'happy' }), a('toddler', 650, 900, 0.5, { p: 'babySit', e: 'smug' })], [p('desk', 1250, 1080, 1, { z: 1, w: 640, mug: 1 }), p('chair', 650, 1080, 1, { z: -1, col: '#5E35B1' })]);
SS(140, LATE, [960, 620, 1.15], { 0: { talk: true, nog: 1, p: 'explain' } }, { C: [{ k: 'big', t: 'ONOMATOPOEIA', at: 'L140.8', x: 960, y: 200, size: 90 }] });
SS(141, LATE, cu(LATE.A[1], 2.2), { 1: { talk: true, nog: 1 } }, { C: [{ k: 'big', t: 'O-N-O-M-A-T-O-P-O-E-I-A', at: 0, x: 960, y: 200, size: 70 }] });
SS(142, LATE, [960, 640, 1.2], { 0: { e: 'shocked', p: 'handsUp' }, 1: { talk: true, nog: 1, e: 'grin' } }, { C: [{ k: 'big', t: 'A-I-E-O-P-O-T-A-M-O-N-O', at: 0.4, x: 960, y: 200, size: 70, col: '#7FD1FF' }], sfx: [['crowd', 0.6, 0.5]] });
const PLANE = SET('plane', [a('tyler', 960, 905, 0.62, { p: 'hold', e: 'neutral', z: 0 }), a('toddler', 985, 775, 0.42, { p: 'babySit', e: 'asleep', z: 0.5, noShadow: 1, rot: -0.25 }), a('linda', 1460, 905, 0.6, { f: 1, p: 'sitHands', e: 'happy' })], [p('seat', 960, 1080, 1, { z: -1 }), p('seat', 1460, 1080, 1, { z: -1 }), p('seat', 460, 1080, 1, { z: -1 })]);
SS(143, PLANE, [1100, 600, 1.15], { 1: { e: 'happy', rot: 0 } }, { C: [{ k: 'big', t: 'FIRST CLASS', s: 'to Los Angeles', at: 'L143.7', x: 960, y: 200, size: 100 }], sfx: [['jet', 0, 0.5]] });
SS(144, PLANE, [970, 620, 1.7], {}, { sfx: [['jet', 0, 0.3], ['snore', 0.8, 0.3]] });
SS(145, PLANE, cu(PLANE.A[0], 2.2), { 0: { e: 'determined', look: [0.4, 0.5] } }, { C: [{ k: 'clock', t: '5:00', am: 'HRS', at: 'L145.6', x: 1450, y: 300 }] });
const MONEY = { k: 'list', at: 'L146', to: 'L150-0.2', x: 1300, y: 220, items: [['Radio ad', '$1,200', 'L146.4'], ['Diaper commercial', '$18,000', 'L147.4'], ['Picture book', '$90,000', 'L148.3'], ['TV special', '$350,000', 'L149.4']] };
S(146, 'tvStudio|la', [600, 700, 1.2], [a('toddler', 600, 1050, TD, { e: 'smug', p: 'hips' })], { C: [MONEY], sfx: [['register', 'L146.4', 0.6]] });
S(147, 'tvStudio|la', [600, 700, 1.2], [a('toddler', 600, 1050, TD, { e: 'grin', p: 'cheer' })], { C: [MONEY], sfx: [['register', 'L147.4', 0.6]] });
S(148, 'tvStudio|la', [600, 700, 1.2], [a('toddler', 600, 1050, TD, { e: 'smug', hr: 'book', p: 'holdUp' })], { C: [MONEY], sfx: [['register', 'L148.3', 0.6]] });
S(149, 'tvStudio|la', [600, 700, 1.2], [a('toddler', 600, 1050, TD, { e: 'awe', p: 'handsUp' }), a('linda', 300, 1050, 0.6, { e: 'shocked', p: 'chestBoth' })], { C: [MONEY], sfx: [['register', 'L149.4', 0.8]] });
S(150, 'store', [960, 560, 1.2], [], { C: [{ k: 'count', from: 0, to: 400000, dur: 1.4, at: 'L150.4', x: 960, y: 300, size: 140, s: 'copies · first month' }], O: [p('book', 520, 760, 1.6, { z: 1 })] });
S(151, 'register', [960, 520, 1.2], [], { C: [{ k: 'photo', who: 'toddler', expr: 'grin', t: 'Little Grandpa', at: 'L151.3', x: 960, y: 380, as: 0.5 }] });
S(152, 'register', [960, 520, 1.2], [a('dot', 1400, 1060, 0.6, { f: 1, e: 'happy' })], { O: [p('tipjar', 960, 570, 0.9, { z: 3, alpha: 0.3, fade: [0, -0.8] })], C: [{ k: 'photo', who: 'toddler', expr: 'grin', t: 'Little Grandpa', at: -0.5, x: 960, y: 380, as: 0.5 }] });

// ===== Paying off the house =====
S(153, 'kitchen', [960, 600, 1.3], [a('linda', 900, 1060, 0.62, { e: 'worried', p: 'phoneLook', hr: { p: 'paper', title: 'MORTGAGE' } })], { C: [{ k: 'big', t: '$61,300', at: 'L153.2', x: 1400, y: 280, size: 140, col: '#FF5252' }] });
S(154, 'kitchen', [960, 600, 1.3], [a('linda', 900, 1060, 0.62, { e: 'shocked', p: 'phoneLook', hr: { p: 'paper', title: 'MORTGAGE' } }), a('toddler', 1300, 1050, TD, { f: 1, e: 'smug', p: 'hips' })], { C: [{ k: 'stamp', t: 'PAID', at: 0.4, x: 1350, y: 280, size: 160, col: '#2E7D32' }], sfx: [['stamp', 0.4, 0.9]] });
S(155, 'kitchen', [1000, 560, 1.6], [a('toddler', 1000, 1050, TD, { e: [[0, 'determined'], ['L155.6', 'annoyed']], p: 'reach', hr: { p: 'pen', s: 1.0 } })], { C: [{ k: 'label', a: 0, t: 'LAWYER: signed ✔', at: 'L155.1', to: 'L155.4' }] });
S(156, 'hospital', [960, 600, 1.3], [a('lindaScrubs', 960, 1060, 0.62, { e: 'grin', p: 'cheer' })], { C: [{ k: 'stamp', t: 'I QUIT', at: 0.4, x: 960, y: 250, size: 140, col: '#E91E63' }], sfx: [['stamp', 0.4, 0.8]] });
S(157, 'bedroom', [1100, 620, 1.4], [a('linda', 1460, 820, 0.55, { rot: -Math.PI / 2, e: 'asleep', noShadow: 1 })], { O: [p('bed', 1250, 1000, 1, { z: -1 })], C: [{ k: 'count', from: 0, to: 11, post: ' HOURS', dur: 1.2, at: 'L157.6', x: 700, y: 300, size: 130 }], sfx: [['snore', 0.4, 0.4]] });
S(158, 'kitchen|morning', [960, 660, 1.35], [a('linda', 960, 1000, 0.62, { p: 'sitHands', e: [[0, 'soft'], [1.8, 'cry']], hr: 'mug', look: [0, 0.4] })], { fx: ['warm'], push: 0.08 });
S(159, 'kitchen', [960, 520, 1.7], [a('tyler', 960, 1060, 0.64, { p: 'phoneLook', hr: { p: 'paper', title: 'BANK' }, e: 'deadpan', look: [0, 0.5] })]);
S(160, 'fridgeWall', [960, 540, 1.2], [a('tyler', 1300, 1060, 0.64, { f: 1, p: 'reach', e: 'soft' })], { O: [p('fridgeLetter', 900, 560, 1.2, { z: 1, from: 0.6 })], sfx: [['magnet', 0.6, 0.6]] });
SS(161, TBL, [960, 620, 1.3], { 0: { p: 'scratch', e: 'determined' } });
S(162, 'office', [960, 620, 1.3], [a('tyler', 960, 905, 0.62, { p: 'pointDown', e: 'determined', hr: 'pencil', z: 0 })], { O: [p('table', 960, 1080, 1, { z: 1 }), p('testPaper', 960, 742, 0.75, { z: 2 })], C: [{ k: 'big', t: 'SPRING', s: 'the real exam', at: 0.2, x: 960, y: 200, size: 100 }] });
S(163, 'office', [960, 560, 1.6], [a('tyler', 960, 905, 0.62, { p: 'cheer', e: 'laugh', z: 0 })], { O: [p('table', 960, 1080, 1, { z: 1 })], C: [{ k: 'stamp', t: '94/100', at: 0.1, x: 960, y: 260, size: 160, col: '#2E7D32' }], fx: ['confetti'], sfx: [['stamp', 0.1, 0.8], ['cheer', 0.3, 0.5]] });
S(164, 'bedroom|day', [900, 600, 1.4], [a('tyler', 1300, 1060, 0.64, { f: 1, e: 'happy', p: 'reach' }), a('toddler', 800, 905, 0.5, { p: 'babyUp', e: 'grin' })], { O: [p('cribBack', 800, 1010, 1.15, { z: -2 }), p('crib', 800, 1010, 1.15, { z: 2 }), p('testPaper', 1050, 900, 0.7, { z: 3, big: '94', bcol: '#2E7D32' })], sfx: [['tape', 0.4, 0.6]] });
S(165, 'party', [960, 620, 1.1], [a('toddler', 960, 1050, TD, { e: 'worried' }), a('host', 520, 1060, 0.6, { e: 'grin', p: 'point', hr: 'phone' }), a('weiss', 1400, 1060, 0.6, { f: 1, e: 'smug', p: 'point' }), a('gasman', 260, 1070, 0.62, { e: 'happy', p: 'handUp' }), a('fan', 1680, 1070, 0.6, { f: 1, e: 'grin', p: 'phoneLook', hr: 'phone' })], { C: [{ k: 'big', t: '3RD BIRTHDAY', at: 0.1, x: 960, y: 200, size: 100 }], sfx: [['crowd', 0, 0.4]] });

// ===== Everybody wants something =====
S(166, 'street', [960, 640, 1.1], [], { O: [p('car', 960, 1000, 0.9, { mv: [[0, -300, 1000], [2.6, 2300, 1000]], z: 1 })], C: [{ k: 'big', t: 'ALAN WEISS', s: 'professor · drives 4 hours', at: 0.2, x: 960, y: 220, size: 110 }], sfx: [['cardrive', 0.1, 0.6]] });
const WEISS = SET('living', [a('weiss', 1250, 1060, 0.64, { f: 1, e: 'smug', p: 'point', hr: 'flashlight' }), a('toddler', 820, 1040, TD, { e: 'annoyed', look: [1, -0.2] }), a('linda', 480, 1060, 0.6, { e: 'worried' })]);
SS([166, 9], WEISS, two(WEISS.A[0], WEISS.A[1], 1.5), { 0: { lean: -10 } }, { sfx: [['click', 0.2, 0.5]] });
S(167, 'porch', [960, 600, 1.15], [a('weiss', 1060, 1040, 0.62, { e: 'grin', p: 'wave' }), a('linda', 760, 1040, 0.6, { e: 'annoyed', p: 'cross' })], { C: [{ k: 'big', t: 'x3', at: 'L167.2', x: 1450, y: 300, size: 170 }], sfx: [['knock', 0.1, 0.6]] });
SS(168, WEISS, ms(WEISS.A[0], 1.6), { 0: { p: 'holdUp', hr: { p: 'contract' }, e: 'smug' } });
SS(169, WEISS, [1250, 560, 1.6], { 0: { p: 'hold', hr: { p: 'contract' }, e: 'grin' } }, { C: [{ k: 'big', t: '$500,000', s: 'one year in his lab', at: 0.1, x: 700, y: 280, size: 130 }], sfx: [['register', 0.1, 0.5]] });
SS(170, WEISS, ms(WEISS.A[2], 1.6), { 2: { p: 'cross', e: 'annoyed' }, 0: { hr: { p: 'contract' }, p: 'reach' } });
SS(171, WEISS, ms(WEISS.A[2], 1.6), { 2: { p: 'phoneLook', hr: { p: 'contract' }, e: 'worried', look: [0, 0.5] }, 0: { hide: 1 } });
S(172, 'kitchen', [960, 700, 1.8], [], { O: [p('junkDrawer', 960, 860, 1.3, { z: 1 })], sfx: [['drawer', 0.2, 0.7]] });
S(173, 'gasStation', [960, 600, 1.15], [a('gasman', 1200, 1060, 0.64, { f: 1, e: 'grin', p: 'holdUp', hr: 'lottery', lean: -8 }), a('toddler', 780, 1040, TD, { e: 'deadpan' }), a('linda', 480, 1050, 0.6, { e: 'annoyed' })], { C: [{ k: 'big', t: 'LOTTERY NUMBERS?', at: 'L173.6', x: 960, y: 200, size: 90 }] });
S(174, 'porch', [960, 640, 1.15], [a('noteLady', 1200, 1040, 0.62, { f: 1, e: 'worried', p: 'reach', mv: [[1.4, 1200, 1040], [2.2, 1700, 1040]], walk: 1 })], { O: [p('mailbox', 960, 1060, 1, { shadow: 100 })], sfx: [['mailbox', 0.9, 0.6]] });
S(175, 'porch', [960, 540, 1.0], [], { C: [{ k: 'note', t: 'Ask him what\nheaven is like.', at: 0.05, y: 420 }], sfx: [['paper', 0.05, 0.6]] });
S(176, 'porch', [960, 700, 2.2], [a('toddler', 960, 1040, TD, { e: 'deadpan', hr: { p: 'paper', s: 0.6 }, p: 'hold', look: [0, 0.4] })]);
S(177, 'parkingLot|morning', [960, 700, 1.4], [a('cody', 960, 1000, 0.6, { rot: -1.4, e: 'asleep' })], { fx: ['flashback'], flash: true, sfx: [['whoosh', 0, 0.6]] });
S([177, 3], 'white', [960, 540, 1.0], [], { fx: ['bright'] });
S([177, 6], 'hospital', [990, 430, 3.0], [a('tyler', 960, 1080, 0.7, { e: 'deadpan', hr: 'balloon' })], { fx: ['pov'] });
S(178, 'porch', [960, 640, 1.2], [a('toddler', 900, 1040, TD, { f: 1, e: 'sad', mv: [[0.4, 900, 1040], [2.0, 500, 1040]], walk: 1 })], { O: [p('trash', 1250, 1060, 0.8, { shadow: 120 })], sfx: [['paper', 0.2, 0.5]] });
const PARK = SET('park', [a('parkMom', 1100, 1060, 0.62, { f: 1, e: 'worried', p: 'reach' }), a('boy', 1350, 1050, 0.5, { f: 1, e: 'surprised' }), a('toddler', 600, 1040, TD, { e: 'happy', p: 'wave' })]);
SS(179, PARK, [960, 620, 1.1], { 0: { mv: [[0.8, 1100, 1060], [2.6, 1450, 1060]], walk: 1 }, 1: { mv: [[0.8, 1350, 1050], [2.6, 1700, 1050]], walk: 1 }, 2: { mv: [[0, 400, 1040], [1.4, 600, 1040]], walk: 1 } });
SS(180, PARK, cu(PARK.A[0], 2.0), { 0: { talk: 180, spk: true, e: 'worried', p: 'cross' } });
SS(181, PARK, cu(PARK.A[2], 2.4), { 2: { e: 'deadpan', p: 'stand' } });
S(182, 'street|fall', [960, 640, 1.05], [a('fan', 360, 960, 0.55, { p: 'sitHands', e: 'grin', hr: 'phone' }), a('gasman', 700, 960, 0.55, { p: 'sitHands', e: 'happy' }), a('noteLady', 1040, 960, 0.55, { p: 'sitHands', e: 'soft' }), a('crew', 1380, 960, 0.55, { p: 'sitHands', e: 'deadpan', hr: 'phone' }), a('neighbor', 1700, 960, 0.55, { p: 'sitHands', e: 'happy' })], { O: [360, 700, 1040, 1380, 1700].map((x, i) => p('lawnchair', x, 1000, 1.1, { z: -1, col: ['#4FC3F7', '#FF8A65', '#81C784', '#BA68C8', '#FFD54F'][i] })), C: [{ k: 'count', from: 0, to: 22, s: 'people in lawn chairs', at: 'L182.2', x: 960, y: 220, size: 130 }] });

// ===== Daycare =====
const DAY = SET('daycare', [a('maddie', 1180, 1050, TD, { f: 1, e: 'happy', hr: 'gluestick', p: 'holdUp' }), a('toddler', 700, 1040, TD, { e: 'happy' })]);
SS(183, DAY, [960, 640, 1.15], {}, { C: [{ k: 'label', a: 0, t: 'MADDIE KIM', at: 'L183.6' }] });
SS(184, DAY, cu(DAY.A[0], 2.2), { 0: { e: 'grin', talk: true, nog: 1, p: 'chest', hr: 'gluestick' } }, { sfx: [['munch', 0.4, 0.5]] });
SS(185, DAY, two(DAY.A[0], DAY.A[1], 1.4), { 0: { p: 'cross', e: 'annoyed', hr: null, f: 0 }, 1: { e: 'sad' } });
SS(186, DAY, cu(DAY.A[0], 2.2), { 0: { p: 'point', e: 'angry', talk: 186, spk: true, hr: null } }, { shake: 5, shakeT: 'L186.4' });
SS(187, DAY, two(DAY.A[0], DAY.A[1], 1.4), { 1: { p: 'reach', hr: 'gluestick', e: 'happy' }, 0: { e: 'surprised', hr: null } });
SS(188, DAY, [1150, 640, 1.4], { 0: { x: 1250, e: 'worried', hr: null, z: -1 }, 1: { p: 'reach', hr: 'gluestick', e: 'sad' } }, { O: [p('cubbies', 1250, 1060, 1.0, { z: 1 })] });
SS(189, DAY, [960, 640, 1.15], { 0: { hide: 1 }, 1: { e: 'sad', hr: 'gluestick', p: 'hold' }, add: [a('boy', 1300, 1050, 0.5, { f: 1, e: 'worried', mv: [[0, 1300, 1050], [1.6, 1800, 1050]], walk: 1 }), a('priya', 400, 1050, 0.5, { e: 'worried', mv: [[0, 400, 1050], [1.6, -100, 1050]], walk: 1 })] });

// ===== The birthday nobody came to =====
const CAKE = SET('party', [a('linda', 520, 1060, 0.62, { e: 'happy', p: 'hips' }), a('toddler', 1250, 1040, TD, { f: 1, e: 'happy' })], [p('table', 900, 1080, 1.1, { z: 0.5 }), p('cake', 900, 718, 0.9, { z: 0.6 })]);
SS(190, CAKE, [900, 600, 1.15], {}, { C: [{ k: 'label', a: 0, t: 'DINOSAUR CAKE', at: 'L190.3' }] });
SS(191, CAKE, [900, 560, 1.7], {}, { C: [{ k: 'big', t: 'FOR 16 KIDS', at: 0.2, x: 960, y: 200, size: 110 }] });
SS(192, CAKE, [960, 600, 1.1], { 0: { hide: 1 }, 1: { e: 'sad', x: 1300 } }, { push: 0.08, C: [{ k: 'clock', t: '2:00', flip: [0.7, '5:00'], am: 'PM', at: 0.1, x: 1500, y: 260 }], sfx: [['crickets', 0.2, 0.5]] });
const CAKE2 = SET('kitchen', [a('tyler', 760, 905, 0.62, { p: 'pointDown', hr: 'fork', e: 'happy', z: 0 }), a('toddler', 1160, 770, 0.46, { p: 'babySit', f: 1, e: 'happy', z: 0.2 })], [p('booster', 1160, 790, 1, { z: 0.1 }), p('table', 960, 1080, 1.1, { z: 1 }), p('cake', 960, 718, 0.6, { z: 1.1 })]);
SS(193, CAKE2, [960, 600, 1.2], { 0: { talk: true, nog: 1 } }, { C: [{ k: 'big', t: 'DAY 7', at: 0.8, x: 960, y: 200, size: 120 }], sfx: [['munch', 0.3, 0.4]] });
S(194, 'garage', [960, 560, 1.6], [a('ron', 960, 1060, 0.66, { p: 'phoneLook', hr: 'phone', e: 'worried', look: [0, 0.5] })], { C: [{ k: 'stamp', t: 'NO CALLS', at: 1.0, x: 960, y: 230, size: 110 }] });
S(195, 'porch', [960, 600, 1.15], [a('ron', 1150, 1050, 0.64, { f: 1, e: 'embarrassed', p: 'scratch', talk: true, nog: 1 }), a('linda', 760, 1050, 0.6, { e: 'sad' })]);
S(196, 'living', [960, 600, 1.2], [a('brianna', 1150, 1060, 0.62, { f: 1, e: 'worried', p: 'handsUp', mv: [[0, 1050, 1060], [1.0, 1250, 1060]] }), a('toddler', 760, 1040, TD, { e: 'sad', p: 'babyUp' })]);
S(197, 'living', [1150, 520, 2.0], [a('brianna', 1150, 1060, 0.62, { f: 1, e: 'disgust', p: 'chestBoth' }), a('toddler', 760, 1040, TD, { e: 'deadpan', p: 'stand' })]);
S(198, 'porch|night', [960, 600, 1.15], [a('tyler', 960, 1040, 0.62, { e: 'sad', p: 'phoneLook', hr: 'phone', look: [0, 0.5] })], { fx: ['night'], C: [{ k: 'big', t: 'SUMMER', at: 0.1, x: 960, y: 200, size: 110 }] });

// ===== Linda, the manager =====
S(199, 'kitchen', [960, 560, 1.6], [a('linda', 960, 1060, 0.62, { p: 'hold', hr: 'planner', e: 'determined' })], { sfx: [['pop', 0.3, 0.5]] });
S(200, 'kitchen', [960, 560, 1.6], [a('linda', 960, 1060, 0.62, { p: 'hold', hr: 'planner', hl: { p: 'planner', col: '#3F51B5' }, e: 'determined' })], { sfx: [['pop', 0.2, 0.5]] });
S(201, 'kitchen|night', [960, 560, 1.5], [a('linda', 960, 1060, 0.62, { p: 'phoneEar', hr: { p: 'phone' }, e: 'determined', talk: true, nog: 1 })], { fx: ['night'] });
const L202 = a('linda', 960, 1060, 0.62, { p: 'phoneEar', hr: { p: 'phone' }, e: 'smug', talk: true, nog: 1 });
S(202, 'kitchen|night', cu(L202, 2.2), [L202], { fx: ['night'], C: [{ k: 'label', a: 0, t: '"THE CLIENT"', at: 'L202.5', col: '#FFFFFF' }] });
const SCHED = { k: 'checklist', title: "CODY'S DAY", x: 1300, y: 260, at: 'L203', to: 'L205-0.1', items: [['6:00 — Hair', 'L204.0'], ['7:00 — Little Grandpa voice', 'L204.3'], ['8:00 — Interview', 'L204.7'], ['9:00 — Photo shoot', 'L204.7']] };
S(203, 'kitchen', [700, 600, 1.4], [a('linda', 600, 1060, 0.62, { p: 'hold', hr: 'planner', e: 'determined' })], { C: [SCHED] });
S(204, 'kitchen', [700, 600, 1.4], [a('linda', 600, 1060, 0.62, { p: 'point', hr: 'planner', e: 'determined', talk: true, nog: 1 })], { C: [SCHED], sfx: [['tick', 'L204.0', 0.5], ['tick', 'L204.3', 0.5]] });
S(205, 'living|night', [960, 620, 1.3], [], { O: [p('rocker', 960, 1000, 1.0, { z: -1 })], fx: ['night'], push: 0.1 });
S(206, 'garage', [1300, 620, 1.3], [], { O: [p('rocker', 1400, 1000, 1.0, { z: -1, mv: [[0, 1000, 1000], [1.2, 1400, 1000]] })], fx: ['dust'], sfx: [['drag', 0.1, 0.6]] });
S(207, 'living', [960, 600, 1.15], [a('crew', 1150, 1060, 0.62, { f: 1, e: 'deadpan', p: 'point' })], { O: [p('camera', 1450, 1060, 0.9, { z: 1 })] });
const FILM = SET('kitchen', [a('tyler', 760, 1060, 0.64, { e: 'neutral', p: 'stand' }), a('crew', 1380, 1060, 0.62, { f: 1, e: 'deadpan', p: 'hold' })], [p('camera', 1180, 1060, 0.9, { z: 1, f: 1 })]);
SS(208, FILM, [960, 600, 1.15], { 0: { e: 'embarrassed', p: 'wave' } });
SS(209, FILM, cu(FILM.A[0], 2.0), { 0: { e: 'surprised', p: 'scratch', mouth: 0.8 } }, { fx: ['tvframe'], C: [{ k: 'tvbug', at: 0 }], sfx: [['boing', 0.4, 0.5]] });
SS(210, FILM, cu(FILM.A[0], 2.0), { 0: { e: 'surprised', p: 'scratch', mouth: 0.8 } }, { capY: 160, fx: ['tvframe'], C: [{ k: 'tvbug', t: 'BIG BROTHER', s: '(Not the Smart One)', at: 'L210.3' }] });
S(211, 'kitchen|night', [960, 600, 1.15], [a('tyler', 1400, 1060, 0.64, { f: 1, e: 'sad', p: 'pointDown', hr: 'fork' }), a('linda', 520, 905, 0.6, { p: 'phoneEar', hr: 'phone', e: 'neutral', talk: true, nog: 1 }), a('toddler', 820, 1040, TD, { e: 'sad', look: [1, 0] })], { O: [p('plate', 1400, 600, 1, { z: 3, food: 1 })], fx: ['night'] });
S(212, 'truckCab|night', [960, 560, 1.3], [a('tyler', 560, 1000, 0.66, { p: 'pointDown', hr: 'fork', e: 'sad', look: [0, 0.5] })], { O: [p('steering', 560, 960, 0.9, { z: 2 }), p('dash', 960, 1100, 1, { z: 1 })], fx: ['night'] });

// ===== The Thanksgiving special =====
const SHOW = SET('tvStudio|thanks', [a('gail', 1250, 1060, 0.66, { f: 1, e: 'grin', p: 'explain' }), a('toddler', 760, 800, 0.46, { p: 'babySit', e: 'neutral', z: 0.2 })], [p('chair', 760, 1060, 1.0, { z: 0, col: '#C0392B' }), p('booster', 760, 820, 1, { z: 0.1 })]);
SS(213, SHOW, [960, 600, 1.1], {}, { C: [{ k: 'tvbug', t: 'THANKSGIVING SPECIAL', ch: 'LIVE', at: 0.2, col: '#8D3B2F' }], sfx: [['applause', 0, 0.5]] });
S(214, 'title', [960, 540, 1.0], [], { C: [{ k: 'count', from: 0, to: 11000000, dur: 1.4, at: 0, s: 'people watching', size: 140 }], sfx: [['crowd', 0, 0.4]] });
SS(215, SHOW, cu(SHOW.A[0], 2.0), { 0: { e: 'grin', p: 'hips' } }, { C: [{ k: 'label', a: 0, t: 'GAIL SUMMERS', s: 'host', at: 'L215.2', to: 'L215.6' }, { k: 'icon', i: 'teeth', at: 'L215.5', x: 520, y: 400 }], sfx: [['ding', 'L215.7', 0.5]] });
SS(216, SHOW, two(SHOW.A[0], SHOW.A[1], 1.4), { 0: { lean: -14, p: 'hips', e: 'grin', x: 1100 } });
SS(217, SHOW, cu(SHOW.A[0], 2.0, -100), { 0: { lean: -14, p: 'explain', e: 'grin', x: 1100, talk: 217, spk: true } });
S(218, 'bathroom', [800, 560, 1.4], [a('cody', 800, 330, 0.62, { rot: Math.PI, p: 'handsUp', e: 'scream', noShadow: 1, osc: [['lL', 0, 14, 11], ['lR', 0, 14, 13, 1]] })], { O: [p('toilet', 800, 1050, 1.0, { z: 2, shadow: 160 })], fx: ['flashback'], flash: true, sfx: [['whoosh', 0, 0.7], ['flush', 0.3, 0.4]] });
S(219, 'gravel', [800, 760, 1.4], [a('cody', 760, 1010, 0.6, { rot: -1.5, e: 'cry', p: 'armsOut' })], { fx: ['flashback'], flash: true, sfx: [['whoosh', 0, 0.6]] });
S(220, 'black', [960, 540, 1.0], [], { C: [{ k: 'big', t: 'SEVEN YEARS', at: 0.05, col: '#FFFFFF', size: 140 }], sfx: [['heartbeat', 0.05, 0.6]] });
SS(221, SHOW, cu(SHOW.A[1], 2.6), { 1: { e: 'deadpan', talk: 221, spk: true } }, { push: 0.12 });
SS(222, SHOW, cu(SHOW.A[0], 2.0, -100), { 0: { x: 1100, e: 'laugh', p: 'chestBoth', talk: true, nog: 1 } }, { sfx: [['laughtrack', 0.1, 0.4]] });
SS(223, SHOW, cu(SHOW.A[1], 2.6), { 1: { e: 'deadpan', talk: 223, spk: true } });
SS(224, SHOW, cu(SHOW.A[0], 2.0, -100), { 0: { x: 1100, e: 'shocked', p: 'chestBoth', sweatBig: 1 } }, { sfx: [['gasp', 0.2, 0.6]] });
S(225, 'studioLot', [960, 600, 1.2], [a('tyler', 960, 1040, 0.64, { p: 'phoneLook', hr: { p: 'phone', screen: '#E57373' }, e: 'sad', look: [0, 0.5] })], { O: [p('truckP', 1450, 1010, 0.9, {})], fx: ['night'], sfx: [['wind', 0, 0.3]] });

// ===== The internet finds out =====
const NEWS = { k: 'phone', mode: 'news', at: 'L226', to: 'L228+0.1', x: 960, lines: ['Internet finds', 'CODY HALE', '', 'Died at 19.', 'A parking lot.', '3 years ago.'], photo: 0 };
S(226, 'internet', [960, 540, 1.0], [], { C: [NEWS], sfx: [['ding', 0.2, 0.5]] });
S(227, 'internet', [960, 540, 1.0], [], { C: [NEWS] });
S(228, 'internet', [960, 540, 1.0], [], { C: [{ k: 'stamp', t: 'THE BULLY BROTHER', at: 0.3, size: 110 }, { k: 'photo', who: 'tyler', expr: 'sad', t: 'Tyler Brandt', at: 0.0, x: 960, y: 520, rot: 0.04 }], sfx: [['stamp', 0.3, 0.8]] });
S(229, 'office', [960, 560, 1.2], [], { C: [{ k: 'note', t: 'FIRE ACADEMY\nspot withdrawn', at: 0.1, y: 420 }, { k: 'stamp', t: 'REVOKED', at: 0.9, y: 440, size: 120 }], sfx: [['stamp', 0.9, 0.8]] });
S(230, 'gasStation', [960, 620, 1.15], [a('spitter', 760, 1050, 0.64, { e: 'disgust', p: 'point' }), a('tyler', 1500, 1050, 0.62, { f: 1, e: 'sad' })], { O: [p('truckP', 1150, 1010, 0.8, { z: -1 })], sfx: [['spit', 1.0, 0.6]] });
const LTBL = SET('kitchen|night', [a('linda', 960, 905, 0.62, { p: 'phoneLook', hr: { p: 'phone', screen: '#E57373' }, e: 'worried', z: 0, look: [0, 0.5] })], [p('table', 960, 1080, 1.1, { z: 1 }), p('plate', 1120, 745, 1, { z: 2, food: 1 })]);
SS(231, LTBL, [960, 600, 1.3], {}, { fx: ['night'] });
SS(232, LTBL, [1060, 700, 2.0], { 0: { p: 'reachDown', hr: 'fork', e: 'sad' } }, { fx: ['night'], O: [], sfx: [['clink', 'L232.4', 0.5]] });
SS(233, LTBL, [1120, 740, 3.0], { 0: { p: 'reachDown', hr: 'fork', e: 'sad' } }, { fx: ['night'], O: [p('fork', 1220, 742, 0.9, { z: 3, rot: -1.57, mv: [[0, 1220, 730], [1.6, 1200, 742]] })] });
S(234, 'tvStudio|morning', [960, 620, 1.15], [a('host', 1250, 1060, 0.64, { f: 1, e: 'happy', p: 'explain', talk: true, nog: 1 }), a('toddler', 760, 1040, TD, { e: 'worried' })], { C: [{ k: 'tvbug', t: 'LITTLE GRANDPA', at: 0.2, col: '#E65100' }] });
S(235, 'tvStudio|morning', [760, 720, 2.2], [a('toddler', 760, 1040, TD, { e: 'soft', talk: 235, spk: true, p: 'chest' })]);
S(236, 'black', [960, 540, 1.0], [], { C: [{ k: 'stamp', t: 'CUT', at: 0.1, size: 220 }, { k: 'big', t: 'TESTS BADLY', at: 'L236.3', y: 760, size: 80, col: '#FFFFFF' }], sfx: [['scissors', 0.1, 0.7]] });

// ===== Tyler packs =====
const PACK = SET('bedroom', [a('tyler', 1150, 1060, 0.64, { f: 1, p: 'reachDown', e: 'sad', look: [0, 0.6] }), a('toddler', 520, 1040, TD, { e: 'worried', look: [1, 0] })], [p('bed', 1250, 1000, 1, { z: -1 }), p('gymbag', 1250, 840, 0.9, { z: 0.5 }), p('doorway', 520, 1060, 1, { z: -1.5 })]);
SS(237, PACK, [1150, 620, 1.3], { 1: { hide: 1 } }, { fx: ['night'], sfx: [['zipper', 1.0, 0.3]] });
SS(238, PACK, [800, 620, 1.2], {}, { fx: ['night'] });
SS(239, PACK, ms(PACK.A[0], 1.6), {}, { fx: ['night'] });
SS(240, PACK, ms(PACK.A[0], 1.6), { 0: { talk: 240, spk: true, e: 'sad' } }, { fx: ['night'] });
SS(241, PACK, cu(PACK.A[1], 2.4), { 1: { e: 'sad', mouth: 0 } }, { fx: ['night'] });
SS(242, PACK, [1200, 700, 1.7], {}, { fx: ['night'], sfx: [['zipper', 0.2, 0.8]] });
SS(243, PACK, cu(PACK.A[0], 2.1), { 0: { talk: 243, spk: true, e: 'sad', p: 'stand', hr: 'gymbag' } }, { fx: ['night'], O: [] });
SS(244, PACK, cu(PACK.A[0], 2.1), { 0: { talk: 244, spk: true, e: 'cry', p: 'stand', hr: 'gymbag' } }, { fx: ['night'] });
SS(245, PACK, [900, 620, 1.15], { 0: { hr: 'gymbag', p: 'stand', e: 'sad', mv: [[0, 1150, 1060], [1.8, 300, 1060]], walk: 1 }, 1: { e: 'sad', z: -1 } }, { fx: ['night'], O: [], sfx: [['steps', 0.2, 0.5], ['door', 1.8, 0.6]] });
SS(246, PACK, cu(PACK.A[1], 2.4), { 1: { e: 'sad', mouth: 0.45, look: [1, 0] } }, { fx: ['night'] });
SS(247, PACK, cu(PACK.A[1], 2.4, 0), { 1: { e: 'cry', mouth: 0.3, look: [0, 0.4] } }, { fx: ['night'], fadeOut: 0.6, push: 0.1 });

// ===== PART 2: after =====
S(248, 'street', [960, 600, 1.25], [a('cody', 800, 1040, 0.62, { e: 'wince', p: 'chestBoth' }), a('tylerTeen', 1150, 1040, 0.66, { f: 1, e: 'laugh', p: 'point', talk: true, nog: 1 })], { fx: ['flashback'], fadeIn: 0.4, sfx: [['whoosh', 0.1, 0.5]] });
S(249, 'bedroom', [1050, 640, 1.2], [a('toddler', 640, 905, 0.5, { p: 'babyUp', e: 'sad', look: [1, 0] })], { O: [p('cribBack', 640, 1010, 1.15, { z: -2 }), p('crib', 640, 1010, 1.15, { z: 2 }), p('bed', 1350, 1000, 1, { z: -1, made: 1 })], fx: ['night'] });
S(250, 'truckCab|night', [700, 600, 1.3], [a('tyler', 600, 1000, 0.66, { p: 'cross', e: 'asleep', rot: -0.25 })], { fx: ['night'], C: [{ k: 'big', t: '2 WEEKS', at: 'L250.5', x: 1350, y: 250, size: 120 }], sfx: [['snore', 0.4, 0.3]] });
S(251, 'kitchen|night', [960, 620, 1.3], [a('linda', 760, 1060, 0.62, { p: 'reach', e: 'sad', look: [1, 0.4] })], { O: [p('table', 1060, 1080, 1.1, { z: 1 }), p('plate', 1180, 745, 1, { z: 2, food: 1 })], fx: ['night'], sfx: [['clink', 0.6, 0.4]] });
S(252, 'fridgeWall|night', [960, 560, 1.2], [a('linda', 1350, 1060, 0.62, { f: 1, p: 'reach', e: 'sad' })], { O: [p('fridgeLetter', 900, 560, 1.2, { z: 1 }), p('plate', 1060, 800, 1.2, { z: 2, foil: 1 })], fx: ['night'], sfx: [['fridge', 0.3, 0.5]] });
S(253, 'bedroom', [1200, 700, 1.5], [], { O: [p('bed', 1250, 1000, 1, { z: -1, made: 1 })], fx: ['night'], push: 0.1 });
S(254, 'bedroom', [640, 640, 2.0], [a('toddler', 640, 905, 0.5, { p: 'babyUp', e: 'worried', look: [1, 0] })], { O: [p('cribBack', 640, 1010, 1.15, { z: -2 }), p('crib', 640, 1010, 1.15, { z: 2 })], fx: ['night'], C: [{ k: 'clock', t: '3:07', am: 'AM', at: 0.3, x: 1350, y: 280 }], sfx: [['clock', 0, 0.4]] });
S(255, 'kitchen|morning', [760, 520, 1.6], [babyHC(760, { w: 'toddler', e: 'sad', look: [1, 0] })], { O: HC() });
S(256, 'street', [960, 640, 1.1], [], { O: [p('car', 960, 1000, 0.9, { mv: [[0, -300, 1000], [3.4, 2300, 1000]], z: 1, col: '#9C27B0' })], C: [{ k: 'big', t: 'SUNDAY', at: 0.1, x: 960, y: 200, size: 110 }], sfx: [['cardrive', 0.2, 0.5]] });
S(257, 'carInside', [960, 600, 1.15], [a('linda', 560, 1000, 0.64, { p: 'hold', e: 'happy', hr: 'planner', talk: true, nog: 1 }), a('toddler', 1360, 900, 0.5, { p: 'babySit', e: 'deadpan', f: 1 })], { O: [p('carseat', 1360, 1080, 0.9, { z: -0.5 })] });
const CEM = SET('cemetery', [a('toddler', 960, 1040, TD, { e: 'neutral', walk: 1, mv: [[0, 300, 1040], [3.0, 1100, 1040]] })]);
SS(258, CEM, [800, 760, 1.4], {}, { sfx: [['steps', 0.1, 0.4], ['wind', 0, 0.3]] });
const GRAVE = SET('grave', [a('toddler', 700, 1060, TD, { e: 'sad', look: [1, -0.2] })], [p('daisies', 960, 905, 1.1, { z: 1, col: 'dry' })]);
SS(259, GRAVE, [960, 600, 1.1], {}, { sfx: [['wind', 0, 0.4]] });
SS(260, GRAVE, [960, 760, 1.9], {});
SS(261, GRAVE, [960, 820, 2.6], {}, { C: [{ k: 'big', t: 'MARCH', s: 'dried out', at: 'L261.3', x: 1450, y: 300, size: 110 }] });
SS(262, GRAVE, cu(GRAVE.A[0], 2.4), { 0: { e: 'cry', look: [1, 0.3] } }, { push: 0.12 });
S(263, 'bedroom', [960, 640, 1.6], [a('toddler', 960, 1040, TD, { p: 'phoneEar', hr: 'phone', e: 'worried' })], { fx: ['night'], sfx: [['ring', 0.4, 0.4]] });
S(264, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'calls', n: 9, gap: 0.12, at: 0.0 }], sfx: [['ring', 0.1, 0.4]] });
S(265, 'truckCab|night', [700, 560, 1.5], [a('tyler', 600, 1000, 0.66, { p: 'phoneLook', hr: { p: 'phone', screen: '#43A047' }, e: 'cry', look: [0, 0.5] })], { fx: ['night'], sfx: [['buzz', 0.1, 0.5]] });

// ===== The finale =====
S(266, 'office', [960, 600, 1.2], [a('keith', 960, 1060, 0.66, { e: 'grin', p: 'explain', hr: 'clipboard', talk: true, nog: 1 })], { C: [{ k: 'big', t: 'THE FINALE', at: 0.3, x: 960, y: 200, size: 110 }] });
S(267, 'arena', [960, 540, 1.0], [], { C: [{ k: 'date', m: 'DEC', d: '6', at: 'L267.6', x: 1500, y: 680 }], sfx: [['crowd', 0, 0.5]] });
S(268, 'arena', [960, 540, 1.1], [], { C: [{ k: 'big', t: '50 KIDS', at: 0.05, to: 'L268.2', y: 620, size: 150 }, { k: 'big', t: '$1,000,000', at: 'L268.2', y: 620, size: 150, col: '#7CF29A' }], sfx: [['register', 'L268.2', 0.6]] });
S(269, 'backstage', [960, 640, 1.1], [a('priya', 760, 1050, 0.6, { e: 'determined', hr: 'pencil', p: 'holdUp' }), a('boy', 1200, 1050, 0.6, { f: 1, e: 'neutral' }), a('toddler', 980, 1050, TD, { e: 'smug' })], { C: [{ k: 'label', a: 2, t: 'YOUNGEST', s: 'by six years', at: 0.3, dy: -60 }] });
const KEITH = SET('backstage', [a('keith', 1100, 1060, 0.66, { f: 1, e: 'deadpan', hr: 'clipboard', p: 'hold' }), a('linda', 640, 1060, 0.6, { e: 'neutral' })]);
SS(270, KEITH, ms(KEITH.A[0], 1.6), { 0: { talk: true, nog: 1, p: 'handUp' } }, { C: [{ k: 'label', a: 0, t: 'KEITH', s: 'producer', at: 0.2 }] });
SS(271, KEITH, ms(KEITH.A[0], 1.6), { 0: { talk: true, nog: 1, p: 'point', e: 'annoyed' } }, { C: [{ k: 'photo', who: 'tyler', expr: 'neutral', t: 'Tyler', at: 0.1, x: 560, y: 420 }, { k: 'stamp', t: 'NO', at: 'L271.0', x: 560, y: 380, size: 200 }, { k: 'list', at: 'L271.2', x: 1450, y: 240, items: [['On camera', '✗', 'L271.2'], ['In the building', '✗', 'L271.5']] }], sfx: [['stamp', 'L271.0', 0.8]] });
SS(272, KEITH, cu(KEITH.A[0], 2.1), { 0: { e: 'smug', p: 'cross' } }, { C: [{ k: 'big', t: 'BAD FOR THE BRAND', at: 0.1, x: 960, y: 200, size: 90 }] });
const SIGN = SET('kitchen', [a('linda', 960, 905, 0.62, { p: 'pointDown', hr: 'pen', e: 'happy', z: 0 }), a('toddler', 1400, 1040, TD, { f: 1, e: 'worried', look: [-1, 0.3] })], [p('table', 960, 1080, 1.1, { z: 1 }), p('contract', 940, 745, 0.75, { z: 2, rot: -0.1 })]);
SS(273, SIGN, [1100, 640, 1.2], {}, { sfx: [['pen', 1.0, 0.6]] });
S(274, 'kitchen', [960, 540, 1.0], [], { C: [{ k: 'note', t: '§ 14.2 — NO contact with\nTyler Brandt on site.', at: 0.1, y: 420 }], sfx: [['paper', 0.1, 0.5]] });
SS(275, SIGN, cu(SIGN.A[1], 2.4), { 1: { e: 'sad', look: [-1, 0.4] } });
const ARENA = SET('arena', [a('toddler', 960, 588, 0.44, { p: 'babySit', e: 'neutral', tie: '#D32F2F', z: 0.3 })], [p('stool', 960, 1010, 1.0, { z: 0 }), p('booster', 960, 690, 0.9, { z: 0.2 }), p('podium', 960, 1060, 0.9, { z: 1, name: 'CODY' })]);
S(276, 'arena', [960, 560, 1.05], [], { C: [{ k: 'count', from: 0, to: 14212, dur: 1.6, at: 'L276.3', y: 640, size: 150, s: 'people tonight' }], sfx: [['crowd', 0, 0.6]] });
SS(277, ARENA, [960, 520, 1.6], {}, { C: [{ k: 'big', t: 'AGE 3', at: 0.1, x: 1450, y: 300, size: 120 }] });
SS(278, ARENA, [960, 470, 1.7, 960, 820, 1.4], {}, { still: 1, camEase: E.io });
SS(279, ARENA, [960, 470, 3.0], { 0: { e: 'deadpan' } }, { C: [{ k: 'icon', i: 'gum', at: 'L279.5', x: 1480, y: 420 }] });
SS(280, ARENA, [960, 440, 3.0], { 0: { e: 'wince', sweatBig: 1 } }, { O: [p('lightPost', 960, 440, 1, { z: 5, on: 1, alpha: 0 })], fx: ['warm'] });
S(281, 'arena', [960, 560, 1.05], [], { C: [{ k: 'count', from: 50, to: 2, dur: 2.5, at: 'L281.4', y: 640, size: 150, s: 'kids left' }], sfx: [['crowd', 0, 0.4]] });
S(282, 'arena', [960, 540, 1.0], [], { C: [{ k: 'checklist', title: 'ROUNDS', at: 0.05, x: 960, y: 420, items: [['1 · Spelling', 'L282.3'], ['2 · Math', 'L282.7'], ['3 · State capitals', 'L282.12']] }], sfx: [['ding', 'L282.3', 0.5], ['ding', 'L282.7', 0.5], ['ding', 'L282.12', 0.5]] });
SS(283, ARENA, [960, 520, 1.6], { 0: { e: 'smug' } }, { C: [{ k: 'stamp', t: 'PERFECT', at: 0.3, x: 1450, y: 300, size: 110, col: '#2E7D32' }], sfx: [['stamp', 0.3, 0.7]] });
S(284, 'arena|quiet', [960, 540, 1.0], [], { C: [{ k: 'big', t: 'FINAL ROUND', at: 0.05, y: 620, size: 150 }], sfx: [['drumroll', 0, 0.5]] });
S(285, 'arena', [960, 260, 2.0], [], { C: [{ k: 'photo', who: 'toddler', expr: 'deadpan', t: '', at: 0.1, x: 960, y: 420, rot: 0, as: 0.5 }] });
const FINAL = SET('arena', [a('toddler', 700, 588, 0.44, { p: 'babySit', e: 'neutral', tie: '#D32F2F', z: 0.3 }), a('priya', 1250, 830, 0.58, { f: 1, e: 'determined', hr: 'pencil', p: 'holdUp', z: 0.3, noShadow: 1 })], [p('stool', 700, 1010, 1.0, { z: 0 }), p('booster', 700, 690, 0.9, { z: 0.2 }), p('podium', 700, 1060, 0.9, { z: 1, name: 'CODY' }), p('podium', 1250, 1060, 0.9, { z: 1, name: 'PRIYA' })]);
SS(286, FINAL, [960, 560, 1.15], {}, { C: [{ k: 'label', a: 1, t: 'PRIYA NAIR', s: '9 · Ohio', at: 'L286.6' }] });
SS(287, FINAL, cu(FINAL.A[1], 2.2), { 1: { talk: true, nog: 1, e: 'determined' } }, { C: [{ k: 'icon', i: 'corn', at: 'L287.5', x: 520, y: 420 }], sfx: [['munch', 0.3, 0.5]] });
SS(288, FINAL, cu(FINAL.A[1], 2.2), { 1: { e: 'determined' } }, { C: [{ k: 'big', t: '3 YEARS', s: 'of studying', at: 0.3, x: 560, y: 260, size: 120 }] });
SS(289, FINAL, cu(FINAL.A[0], 2.8), { 0: { e: 'smug' } }, { C: [{ k: 'big', t: '0', s: 'hours studied', at: 0.3, x: 1400, y: 280, size: 170 }] });
const KCOUNT = a('keith', 960, 1060, 0.66, { e: 'neutral', p: 'handUp', osc: [['aR', 1, 6, 6]] });
S(290, 'backstage', ms(KCOUNT, 1.5), [KCOUNT], { C: [{ k: 'label', a: 0, t: 'KEITH', s: 'the producer', at: 0.2 }] });
S(291, 'backstage', ms(KCOUNT, 1.6), [Object.assign({}, KCOUNT, { talk: true, nog: 1 })], { C: [{ k: 'big', t: '5', at: 'L291.0', to: 'L291.1', x: 1450, y: 300, size: 220 }, { k: 'big', t: '4', at: 'L291.1', to: 'L291.2', x: 1450, y: 300, size: 220 }, { k: 'big', t: '3', at: 'L291.2', x: 1450, y: 300, size: 220 }], sfx: [['tick', 'L291.0', 0.6], ['tick', 'L291.1', 0.6], ['tick', 'L291.2', 0.6]] });
const MON = SET('backstage', [a('toddler', 700, 1050, TD, { e: 'neutral', look: [1, -0.4], tie: '#D32F2F' })], [p('monitor', 1250, 1060, 1.1, { z: 0 })]);
SS(292, MON, [960, 640, 1.15], {});
SS(293, MON, [1250, 690, 2.2], {}, { sfx: [['static', 0.1, 0.3]] });
const DOCK = SET('loadingDock', [a('tylerJacket', 1000, 918, 0.6, { p: 'sitHands', e: 'sad', look: [0, 0.6], earsRed: 1 })], [p('curb', 960, 1000, 1, { z: -0.5, w: 2200 }), p('sign', 1260, 990, 0.7, { z: 1, facedown: 1, rot: 0 }), p('trayCups', 760, 935, 0.9, { z: 1 }), p('snowPile', 400, 1060, 1, { w: 260 }), p('snowPile', 1600, 1080, 1, { w: 320 })]);
SS(294, DOCK, [960, 560, 1.0], { 0: { hide: 1 } }, { fx: ['snow'], sfx: [['wind', 0, 0.5]] });
SS(295, DOCK, [1000, 700, 1.4], {}, { fx: ['snow'], sfx: [['wind', 0, 0.4]] });
SS(296, DOCK, cu(DOCK.A[0], 2.4), {}, { fx: ['snow'], push: 0.1, sfx: [['sting', 0.05, 0.5]] });
S(297, 'street', [960, 640, 1.1], [], { O: [p('truckP', 960, 1000, 0.9, { mv: [[0, -400, 1000], [2.6, 2400, 1000]], z: 1 })], fx: ['snow', 'night'], C: [{ k: 'big', t: '4 HOURS', s: 'in the snow', at: 'L297.3', x: 960, y: 200, size: 110 }], sfx: [['cardrive', 0, 0.5]] });
S(298, 'loadingDock', [960, 600, 1.15], [a('guard', 760, 1050, 0.64, { e: 'annoyed', p: 'point', mv: [[0, 860, 1050], [2.0, 1060, 1050]], walk: 1 }), a('tylerJacket', 1200, 1050, 0.62, { f: 1, e: 'sad', hr: { p: 'sign', facedown: 1 }, p: 'hold', mv: [[0, 1250, 1050], [2.0, 1550, 1050]], walk: 1 })], { fx: ['snow', 'flashback'], C: [{ k: 'big', t: '1 HOUR AGO', at: 0.1, x: 960, y: 200, size: 90 }] });
SS(299, DOCK, [760, 900, 2.8], {}, { fx: ['snowLight'] });
SS(300, DOCK, [760, 880, 3.2], {}, { fx: ['snowLight'], C: [{ k: 'big', t: 'SIPPY LID', at: 'L300.6', x: 1250, y: 300, size: 100, col: '#7FD1FF' }] });
SS(301, DOCK, [1260, 930, 2.3], {}, { O: [p('sign', 1260, 990, 0.7, { z: 2, rot: -0.05 })], fx: ['snowLight'], sfx: [['paper', 0.1, 0.5]] });
SS(302, DOCK, [1260, 930, 2.3], {}, { O: [p('sign', 1260, 990, 0.7, { z: 2, rot: -0.05 })], fx: ['snowLight'], C: [{ k: 'stamp', t: 'DD', at: 0.2, x: 1150, y: 300, size: 150, col: '#E53935', rot: 0.1 }] });
const STAGE2 = SET('arena', [a('gail', 1300, 1060, 0.66, { f: 1, e: 'grin', p: 'explain', hl: { p: 'paper', s: 0.6 } }), a('toddler', 700, 588, 0.44, { p: 'babySit', e: 'neutral', tie: '#D32F2F', z: 0.3 })], [p('stool', 700, 1010, 1.0, { z: 0 }), p('booster', 700, 690, 0.9, { z: 0.2 }), p('podium', 700, 1060, 0.9, { z: 1, name: 'CODY' }), p('easel', 1650, 1060, 0.9, { z: -0.5 })]);
SS(303, STAGE2, [1000, 560, 1.1], {}, { sfx: [['applause', 0, 0.5]] });
SS(304, STAGE2, cu(STAGE2.A[0], 2.0), { 0: { talk: 304, spk: true, e: 'grin', p: 'handUp' } }, { sfx: [['drumroll', 0.2, 0.4]] });
SS(305, STAGE2, ms(STAGE2.A[0], 1.6), { 0: { talk: true, nog: 1, p: 'phoneLook', hr: { p: 'paper', s: 0.7 }, hl: null } });
SS(306, STAGE2, [1300, 560, 1.15], { 1: { look: [1, -0.2] } });
SS(307, STAGE2, [1650, 640, 1.6], {}, { C: [{ k: 'icon', i: 'door', at: 0.3, x: 560, y: 420 }] });
SS(308, STAGE2, cu(STAGE2.A[1], 2.6), { 1: { look: [-1, 0], e: 'worried' } });
SS(309, STAGE2, cu(STAGE2.A[1], 2.8), { 1: { look: [0, 0], e: 'determined' } }, { push: 0.1 });
S(310, 'apartment', [960, 640, 1.3], [a('boy', 960, 1050, 0.6, { e: 'happy', hr: 'book', p: 'hold', look: [0, 0.4] })], { fx: ['flashback'], flash: true, C: [{ k: 'big', t: 'AGE 11', at: 0.3, x: 1450, y: 280, size: 120 }], sfx: [['whoosh', 0, 0.6]] });
S(311, 'apartment', [960, 560, 2.0], [a('boy', 960, 1050, 0.6, { e: 'awe', hr: 'book', p: 'hold', look: [0, 0.4] })], { fx: ['flashback'] });
SS(312, STAGE2, [760, 760, 1.6], { 1: { p: 'stand', e: 'determined', mv: [[0, 700, 588], [1.2, 780, 700]], z: 0.3 } }, { sfx: [['step', 0.6, 0.5]] });
SS(313, STAGE2, [800, 820, 1.5], { 1: { p: 'stand', e: 'determined', mv: [[0, 790, 700], [0.9, 860, 1060]], z: 1.5, s: TD } }, { sfx: [['step', 0.6, 0.5]] });
SS(314, STAGE2, [960, 620, 1.05], { 1: { p: 'stand', e: 'determined', s: TD, mv: [[0, 860, 1060], [1.4, 360, 1060]], walk: 1, f: 1, z: 1.5 }, 0: { e: 'shocked', p: 'handsUp' } }, { sfx: [['gasp', 0.4, 0.5]] });
S(315, 'arena|quiet', [960, 560, 1.05], [a('toddler', 600, 1060, TD, { f: 1, e: 'determined', mv: [[0, 600, 1060], [5.5, 100, 1060]], walk: 1 })], { C: [{ k: 'icon', i: 'fridge', at: 'L315.8', x: 1450, y: 300 }], sfx: [['hush', 0, 0.8]] });
S(316, 'backstage', [800, 960, 2.4], [a('toddler', 1100, 1060, TD, { f: 1, e: 'determined', mv: [[0, 1300, 1060], [3.0, 500, 1060]], walk: 1, glow: true })], { fx: ['night'], sfx: [['steps', 0.1, 0.5]] });
const DOCK2 = SET('loadingDock', [a('tylerJacket', 1080, 918, 0.6, { p: 'sitHands', e: 'sad', look: [0, 0.6], earsRed: 1 }), a('toddler', 780, 1050, TD, { e: 'soft', tie: '#D32F2F', look: [1, 0] })], [p('curb', 960, 1000, 1, { z: -0.5, w: 2200 }), p('sign', 1330, 990, 0.7, { z: 1, facedown: 1 }), p('trayCups', 1420, 935, 0.9, { z: 1 }), p('snowPile', 400, 1060, 1, { w: 260 })]);
SS(317, DOCK2, [960, 600, 1.05], { 1: { mv: [[0, 300, 1050], [2.6, 780, 1050]], walk: 1 } }, { fx: ['snow'], sfx: [['door', 0, 0.6], ['wind', 0.3, 0.5]] });
SS(318, DOCK2, [960, 540, 1.0], {}, { fx: ['snow'], C: [{ k: 'icon', i: 'flour', at: 'L318.5', x: 1500, y: 300 }] });
SS(319, DOCK2, ms(DOCK2.A[0], 1.6), {}, { fx: ['snow'] });
SS(320, DOCK2, cu(DOCK2.A[0], 2.6), {}, { fx: ['snowLight'], push: 0.1 });
SS(321, DOCK2, cu(DOCK2.A[0], 2.3), { 0: { look: [-0.7, -0.5], e: 'surprised' } }, { fx: ['snowLight'] });
SS(322, DOCK2, cu(DOCK2.A[0], 2.3), { 0: { look: [-0.7, -0.4], e: 'worried', talk: 322, spk: true } }, { fx: ['snowLight'] });
SS(323, DOCK2, cu(DOCK2.A[0], 2.3), { 0: { look: [0, 0.6], e: 'sad' } }, { fx: ['snowLight'] });
SS(324, DOCK2, cu(DOCK2.A[0], 2.3), { 0: { look: [0, 0.6], e: 'sad', talk: 324, spk: true } }, { fx: ['snowLight'] });
SS(325, DOCK2, cu(DOCK2.A[1], 2.4), { 1: { e: 'soft', talk: 325, spk: true, p: 'chest' } }, { fx: ['snowLight'] });
SS(326, DOCK2, two(DOCK2.A[0], DOCK2.A[1], 1.5), { 1: { p: 'reach', e: 'soft' } }, { fx: ['snowLight'] });
SS(327, DOCK2, cu(DOCK2.A[0], 2.4), { 0: { look: [-0.5, 0.3], e: 'cry' } }, { fx: ['snowLight'], push: 0.1 });
SS(328, DOCK2, two(DOCK2.A[0], DOCK2.A[1], 1.6), { 0: { p: [[0, 'sitHands'], [0.4, 'reachDown']], f: 1, e: 'cry', look: [-0.5, 0.3] }, 1: { p: 'reach', e: 'soft' } }, { fx: ['snowLight'] });
SS(329, DOCK2, [900, 760, 2.4], { 0: { p: 'reachDown', f: 1, e: 'cry' }, 1: { p: 'reach', e: 'happy' } }, { fx: ['snowLight'] });
SS(330, DOCK2, [960, 600, 1.2], { 0: { y: 1050, mv: [[0, 1080, 918], [0.8, 1080, 1050]], p: [[0, 'sitHands'], [0.8, 'reachDown']], f: 1, e: 'soft' }, 1: { p: 'reach', e: 'happy' } }, { fx: ['snow'] });
SS(331, DOCK2, [1080, 560, 1.5], { 0: { y: 1050, p: 'stand', e: 'soft' }, 1: { hide: 1 } }, { fx: ['snow'], O: [p('snowPile', 1080, 1060, 1, { w: 160 })], sfx: [['snowslide', 0.2, 0.6]] });
SS(332, DOCK2, [1100, 600, 1.4], { 0: { y: 1050, p: 'hold', hr: 'sign', e: 'soft' }, 1: { p: 'stand', e: 'happy' } }, { fx: ['snow'], O: [] });
SS(333, DOCK2, cu(DOCK2.A[1], 2.4), { 1: { e: 'smug', talk: 333, spk: true } }, { fx: ['snowLight'] });
SS(334, DOCK2, cu(Object.assign({}, DOCK2.A[0], { y: 1050, p: 'hold' }), 2.2), { 0: { y: 1050, p: 'hold', hr: 'sign', e: 'happy', talk: 334, spk: true } }, { fx: ['snowLight'], O: [] });
S(335, 'arena', [1250, 520, 1.7], [a('gail', 1250, 1060, 0.66, { f: 1, e: 'worried', talk: true, nog: 1, sweatBig: 1, p: 'explain' })], { C: [{ k: 'count', from: 0, to: 40, pre: '0:', dur: 4.2, at: 0.2, x: 560, y: 280, size: 120, s: 'of dead air' }] });
SS(336, FINAL, cu(FINAL.A[1], 2.2), { 0: { hide: 1 }, 1: { talk: true, nog: 1, e: 'determined', p: 'handUp' } });
SS(337, FINAL, [1250, 560, 1.4], { 0: { hide: 1 }, 1: { e: 'laugh', p: 'cheer', bounce: 20, bounceRate: 8 } }, { fx: ['confetti'], sfx: [['cheer', 0, 0.7]] });
SS(338, FINAL, cu(FINAL.A[1], 2.2), { 0: { hide: 1 }, 1: { e: 'smug', p: 'holdUp' } }, { fx: ['confetti'], C: [{ k: 'stamp', t: 'STUDIED', at: 0.3, x: 600, y: 300, size: 110, col: '#2E7D32' }] });
S(339, 'loadingDock', [960, 640, 1.1], [], { O: [p('truckP', 960, 1000, 0.9, { mv: [[0, 900, 1000], [2.0, 2500, 1000]], z: 1, col: '#ECEFF1' })], fx: ['snow'], sfx: [['cardrive', 0.1, 0.5]] });
S(340, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'video', title: 'Baby walks off live TV', views: '4,000,000 views', at: 0, draw: (c, x, y, w, h, t) => { c.fillStyle = '#26304A'; c.fillRect(x, y, w, h); fillRR(c, x + w * 0.4, y + h * 0.45, 40, 80, 14, '#C4A7E7'); fillEll(c, x + w * 0.4 + 20, y + h * 0.42, 34, 34, '#D9A47E'); } }], sfx: [['ding', 0.4, 0.5]] });
S(341, 'office', [960, 560, 1.2], [], { C: [{ k: 'note', t: 'Re: Cody Brandt\nBREACH OF CONTRACT', at: 0.1, y: 420 }, { k: 'stamp', t: 'BREACH', at: 'L341.4', y: 440, size: 130 }], sfx: [['stamp', 'L341.4', 0.8]] });
S(342, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'voicemail', at: 0 }], sfx: [['ding', 0.2, 0.5]] });
S(343, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'voicemail', at: -2, x: 700 }, { k: 'big', t: '4:00', s: 'mostly one word', at: 0.2, x: 1400, y: 380, size: 150 }, { k: 'big', t: '#@%!', at: 'L343.4', x: 1400, y: 640, size: 110, col: '#FF5252' }], sfx: [['bleep', 'L343.5', 0.4]] });
const CAB = SET('truckCab|snow', [a('tylerJacket', 560, 1000, 0.66, { p: 'stand', e: 'soft', z: 0 }), a('toddler', 1360, 905, 0.46, { p: 'babySit', f: 1, e: 'soft', tie: '#D32F2F', z: 0.5 })], [p('carseat', 1360, 1080, 0.9, { z: 0.2 }), p('carseatStraps', 1360, 1080, 0.9, { z: 0.9 }), p('steering', 560, 1000, 0.9, { z: 2 }), p('dash', 960, 1130, 1, { z: 1.5 })]);
SS(344, CAB, [1150, 640, 1.3], { 0: { x: 1100, p: 'reachDown', lean: 8, e: 'soft' } }, { fx: ['night'], sfx: [['buckle', 1.0, 0.7]] });
SS(345, CAB, [1360, 760, 2.4], { 0: { x: 1100, p: 'reachDown', lean: 8 } }, { fx: ['night'], C: [{ k: 'big', t: 'x2', at: 0.3, x: 560, y: 300, size: 150 }], sfx: [['buckle', 0.3, 0.6], ['buckle', 1.0, 0.6]] });
SS(346, CAB, [1250, 640, 1.6], { 0: { x: 1100, p: 'reach', e: 'soft' }, 1: { hr: { p: 'cocoa', lid: 'sippy' }, p: 'hold', e: 'happy' } }, { fx: ['night'] });
SS(347, CAB, cu(CAB.A[1], 2.4), { 1: { hr: { p: 'cocoa', lid: 'sippy' }, p: 'phoneEar', e: 'happy' } }, { fx: ['night'], C: [{ k: 'icon', i: 'snow', at: 0.3, x: 560, y: 400, t: 'ICE COLD' }] });

// ===== The drive home =====
SS(348, CAB, cu(CAB.A[1], 2.4), { 1: { hr: { p: 'cocoa', lid: 'sippy', rot: 0.5 }, p: 'phoneEar', e: 'happy' } }, { fx: ['night'], sfx: [['gulp', 0.4, 0.6], ['gulp', 1.0, 0.6]] });
SS(349, CAB, [960, 900, 1.8], {}, { fx: ['night'], C: [{ k: 'icon', i: 'radio', at: 0.2, x: 1450, y: 300 }], sfx: [['radio', 0, 0.4]] });
SS(350, CAB, [960, 620, 1.2], { 0: { e: 'annoyed', look: [0.5, 0.4] } }, { fx: ['night'], C: [{ k: 'count', from: 0, to: 11, pre: 'x', dur: 2.0, at: 0.2, x: 960, y: 220, size: 120, s: '"CODY"' }], sfx: [['radio', 0, 0.4]] });
SS(351, CAB, [800, 800, 1.6], { 0: { p: 'reach', e: 'deadpan', f: 0 } }, { fx: ['night'], sfx: [['click', 0.6, 0.7]] });
SS(352, CAB, [960, 600, 1.05], {}, { fx: ['night'], O: [p('windshield', 960, 300, 1, { z: 6, wipe: 1 })], sfx: [['wipers', 0, 0.3]] });
SS(353, CAB, cu(CAB.A[1], 2.4), { 1: { e: 'sad', talk: 353, spk: true } }, { fx: ['night'] });
SS(354, CAB, cu(CAB.A[0], 2.2), { 0: { e: 'deadpan', look: [0, 0] } }, { fx: ['night'], push: 0.08 });
SS(355, CAB, cu(CAB.A[0], 2.2), { 0: { e: 'sad', talk: 355, spk: true, look: [0, 0] } }, { fx: ['night'] });
SS(356, CAB, [960, 500, 1.1], {}, { fx: ['night'], O: [p('windshield', 960, 300, 1, { z: 6, wipe: 1 })], sfx: [['squeak', 0.3, 0.5], ['squeak', 1.6, 0.5]] });
SS(357, CAB, [1150, 640, 1.3], { 0: { x: 1050, p: 'reach', lean: 10, e: 'soft' } }, { fx: ['night'], C: [{ k: 'white', col: 'rgba(255,40,40,0.18)', at: 0, dur: 99, rev: 1 }] });
SS(358, CAB, [1360, 660, 3.0], { 0: { x: 1050, p: 'reach', lean: 10 } }, { fx: ['night'], C: [{ k: 'stamp', t: 'ALREADY STRAIGHT', at: 0.4, x: 960, y: 220, size: 70, col: '#FFE14F' }] });
SS(359, CAB, [960, 600, 1.05, 960, 600, 1.15], {}, { fx: ['night'], still: 1 });
S(360, 'living|night', [960, 640, 1.15], [a('linda', 960, 830, 0.62, { p: 'sitHands', e: 'worried', look: [0, -0.1] })], { O: [p('tv', 960, 1400, 1.3, { z: 5 })], fx: ['night'], sfx: [['tv', 0, 0.3]] });
S(361, 'living|night', [960, 520, 1.8], [a('linda', 960, 830, 0.62, { p: 'phoneLook', hr: 'phone', e: 'sad', look: [0, 0.5] })], { fx: ['night'] });
S(362, 'porch|night', [1100, 450, 1.8], [], { O: [p('porchLight', 1120, 440, 1.2, { z: 1, on: 1, from: 0.5 }), p('porchLight', 1120, 440, 1.2, { z: 0.9, on: 0, until: 0.5 })], fx: ['night'], sfx: [['click', 0.5, 0.7]] });
S(363, 'porch|night', [960, 600, 1.05], [], { O: [p('porchLight', 1120, 440, 1.2, { z: 1, on: 1 }), p('truckP', 960, 1060, 0.9, { z: 2, mv: [[0, 2400, 1060], [1.8, 1300, 1060]] })], fx: ['night', 'snowLight'], C: [{ k: 'clock', t: '1:12', am: 'AM', at: 0.2, x: 600, y: 300 }], sfx: [['cardrive', 0, 0.5]] });
const PORCH = SET('porch|night', [a('lindaNight', 960, 905, 0.6, { e: 'soft', p: 'cross' }), a('tylerJacket', 1350, 1060, 0.62, { f: 1, e: 'embarrassed', look: [-1, -0.2] }), a('toddler', 1600, 1060, TD, { f: 1, e: 'soft', tie: '#D32F2F', look: [-1, -0.2] })], [p('porchLight', 1120, 440, 1.2, { z: -1, on: 1 })]);
SS(364, PORCH, ms(PORCH.A[0], 1.6), {}, { fx: ['night'] });
SS(365, PORCH, [1200, 600, 1.2], { 0: { p: 'point', e: 'soft', osc: [['aR', 0, 10, 2]] } }, { fx: ['night'] });
SS(366, PORCH, [1200, 600, 1.2], { 0: { p: 'point', e: 'happy' } }, { fx: ['night'], C: [{ k: 'big', t: '1', at: 'L366.0', to: 'L366.1', x: 1350, y: 300, size: 200 }, { k: 'big', t: '2', at: 'L366.1', x: 1600, y: 380, size: 200 }] });
S(367, 'garage', [960, 620, 1.2], [a('lindaNight', 600, 1060, 0.6, { e: 'determined', mv: [[0, 400, 1060], [2.0, 900, 1060]], walk: 1 })], { O: [p('rocker', 1400, 1000, 1.0, { z: -1 })] });
S(368, 'living|night', [960, 620, 1.15], [a('lindaNight', 700, 1060, 0.6, { f: 1, e: 'determined', p: 'reach', mv: [[0, 300, 1060], [2.4, 780, 1060]], walk: 1 })], { O: [p('rocker', 960, 1000, 1.0, { z: -1, mv: [[0, 480, 1000], [2.4, 960, 1000]] })], fx: ['night'], sfx: [['drag', 0.1, 0.6]] });
S(369, 'kitchen|night', [960, 700, 1.6], [a('lindaNight', 1250, 1060, 0.6, { f: 1, e: 'determined', p: 'reachDown' })], { O: [p('junkDrawer', 960, 860, 1.3, { z: 1 })], fx: ['night'], sfx: [['drawer', 0.2, 0.7]] });
S(370, 'kitchen|night', [960, 640, 1.3], [a('lindaNight', 700, 1060, 0.6, { e: 'smug', p: 'reach' })], { O: [p('trash', 1050, 1060, 0.9, { z: 0 }), p('contract', 1050, 700, 0.6, { z: -0.1, mv: [[0, 1000, 640], [0.7, 1050, 820]] })], fx: ['night'], sfx: [['trash', 0.6, 0.7]] });
const BED = SET('bedroom', [a('tylerJacket', 1460, 820, 0.55, { rot: -Math.PI / 2, e: 'asleep', noShadow: 1 }), a('toddler', 640, 905, 0.5, { p: 'babyUp', e: 'soft', look: [1, 0] })], [p('cribBack', 640, 1010, 1.15, { z: -2 }), p('crib', 640, 1010, 1.15, { z: 2 }), p('bed', 1250, 1000, 1, { z: -1 })]);
SS(371, BED, [960, 640, 1.1], { 0: { e: 'sleepy' } }, { fx: ['night'] });
SS(372, BED, [1200, 680, 1.4], {}, { fx: ['night'], C: [{ k: 'clock', t: '1:40', am: 'AM', at: 0.1, x: 600, y: 260 }], sfx: [['snore', 0.3, 0.9], ['snore', 1.3, 0.9]] });
SS(373, BED, cu(BED.A[1], 2.4), { 1: { e: 'asleep', p: 'baby' } }, { fx: ['night', 'warm'], C: [{ k: 'clock', t: '1:41', am: 'AM', at: 0.1, x: 1450, y: 260 }], sfx: [['snore', 0.3, 0.5]] });

// ===== The next morning =====
S(374, 'parkingLot|morning', [960, 600, 1.05], [], { sfx: [['wind', 0, 0.3]] });
const LOT = SET('parkingLot|morning', [a('tyler', 1250, 1060, 0.66, { f: 1, e: 'soft', p: 'reach' }), a('toddler', 870, 520, 0.46, { p: 'babySit', e: 'happy', z: 1, noShadow: 1 })], [p('cart', 760, 1060, 0.95, { seat: 1, z: 0 })]);
SS(375, LOT, [1000, 600, 1.25], { 1: { mv: [[0, 1100, 700], [1.0, 870, 520]] } });
S(376, 'parkingLot|morning', [960, 600, 1.05], [a('toddler', 870, 520, 0.46, { p: 'babySit', e: 'happy', z: 1, noShadow: 1, mv: [[0, 470, 520], [3.4, 1070, 520]] }), a('tyler', 1250, 1060, 0.66, { f: 1, e: 'soft', p: 'feed', mv: [[0, 850, 1060], [3.4, 1450, 1060]], walk: 1, walkRate: 4 })], { O: [p('cart', 760, 1060, 0.95, { seat: 1, z: 0, mv: [[0, 360, 1060], [3.4, 960, 1060]] })] });
S(377, 'parkingLot|morning', [960, 760, 1.3], [a('tyler', 1250, 1060, 0.66, { f: 1, e: 'soft', p: 'feed', mv: [[0, 1150, 1060], [1.6, 1550, 960]], walk: 1, walkRate: 4 })], { O: [p('curb', 700, 1080, 1, { w: 900, z: 2 }), p('cart', 760, 1060, 0.95, { seat: 1, z: 0, mv: [[0, 660, 1060], [1.6, 1060, 960]] })] });
const DOT = SET('register', [a('dot', 1350, 1060, 0.62, { f: 1, e: 'grin', p: 'pointUp' }), a('tyler', 560, 1060, 0.66, { e: 'soft' }), a('toddler', 820, 740, 0.44, { p: 'babySit', e: 'happy', noShadow: 1, z: 1 })], [p('cart', 760, 1160, 0.75, { seat: 1, z: 0.5 })]);
SS(378, DOT, [960, 560, 1.1], {}, { C: [{ k: 'label', a: 0, t: 'DOT', s: 'purple nails', at: 'L378.4' }, { k: 'photo', who: 'toddler', expr: 'grin', t: 'Little Grandpa', at: -1, x: 960, y: 260, as: 0.5, rot: 0 }] });
SS(379, DOT, cu(DOT.A[0], 2.0), { 0: { talk: 379, spk: true, e: 'laugh', p: 'point' } });
SS(380, DOT, cu(DOT.A[1], 2.1), { 1: { e: 'soft', osc: [['headTilt', null, 9, 9]] } });
SS(381, DOT, two(DOT.A[1], DOT.A[2], 1.5), { 1: { talk: 381, spk: true, e: 'happy', p: 'explain' }, 2: { e: 'grin' } }, { fx: ['warm'] });

// ===== How the rest goes =====
S(382, 'title', [960, 540, 1.0], [], { C: [{ k: 'big', t: 'THE REST', s: 'of how it goes', at: 0.05, size: 160 }], sfx: [['whoosh', 0, 0.5]] });
S(383, 'office', [960, 560, 1.2], [], { C: [{ k: 'note', t: 'Dear Little Grandpa,\nyou are DROPPED.', at: 0.05, y: 420 }, { k: 'stamp', t: 'DROPPED', at: 'L383.2', y: 440, size: 130 }], sfx: [['stamp', 'L383.2', 0.8]] });
S([383, 6], 'living', [960, 600, 1.3], [a('toddler', 760, 1040, TD, { e: 'smug', p: 'pointUp', tie: '#D32F2F' })], { O: [p('fridgeLetter', 1150, 600, 1.1, { z: -1 })], C: [{ k: 'label', a: 0, t: 'FRAMED', at: 0.3 }] });
S(384, 'internet', [960, 540, 1.0], [], { C: [{ k: 'phone', mode: 'video', title: 'The funeral (the true story)', views: 'POSTED', at: 0, draw: (c, x, y, w, h) => { c.fillStyle = '#5A6A7A'; c.fillRect(x, y, w, h); headstone(c, x + w / 2, y + h - 20, 120, 170); } }], sfx: [['pop', 0.3, 0.5]] });
S([384, 11], 'living', [960, 560, 1.4], [a('tylerTee', 960, 1060, 0.66, { p: 'phoneEar', hr: 'phone', e: [[0, 'surprised'], [1.2, 'laugh']] })], { C: [{ k: 'stamp', t: 'ACCEPTED', at: 1.2, x: 960, y: 220, size: 120, col: '#2E7D32' }, { k: 'big', t: 'JANUARY', at: 0.1, to: 1.1, x: 960, y: 220, size: 100 }], fx: ['confetti'], sfx: [['ring', 0, 0.5], ['cheer', 1.2, 0.6]] });
S(385, 'register', [960, 560, 1.2], [a('dale', 1150, 1060, 0.64, { f: 1, e: 'worried', p: 'hold', hr: { p: 'box', txt: 'BAGS' } }), a('baby', 700, 760, 0.4, { p: 'babySit', e: 'deadpan', noShadow: 1, z: 1 })], { O: [p('cart', 620, 1160, 0.7, { seat: 1, z: 0.5 })], C: [{ k: 'label', a: 0, t: 'MILLBROOK', s: 'bagging groceries', at: 0.2, to: 'L385.7' }] });
S([385, 7], 'register', [1150, 520, 2.0], [a('dale', 1150, 1060, 0.64, { f: 1, e: 'worried', p: 'hold', look: [1, -0.4], sweatBig: 1 })], { sfx: [['sting', 0.3, 0.4]] });
S(386, 'daycare', [960, 640, 1.2], [a('maddie', 1150, 1050, TD, { f: 1, e: 'happy', p: 'explain', talk: true, nog: 1 }), a('toddler', 760, 1040, TD, { e: 'smug', hr: 'mug', p: 'hold', tie: '#D32F2F' })], { O: [p('toyBlocks', 960, 1080, 0.8, { z: 1 })] });
S([386, 8], 'daycare', [760, 720, 2.0], [a('toddler', 760, 1040, TD, { e: 'smug', hr: { p: 'paper', title: 'NEWS' }, p: 'phoneLook', tie: '#D32F2F' })], { C: [{ k: 'label', a: 0, t: 'THE DAD', s: 'very good at it', at: 0.4 }] });
const ROCK2 = SET('living|night', [a('linda', 960, 858, 0.62, { p: 'sitHands', e: 'soft', talk: true, nog: 1, rock: [0.07, 2.2], z: 1 }), a('toddler', 985, 760, 0.4, { p: 'babySit', e: 'sleepy', rock: [0.07, 2.2], z: 2, noShadow: 1 })], [p('rocker', 960, 1000, 1.0, { rock: 1, z: -1 })]);
SS(387, ROCK2, [960, 640, 1.3], {}, { notes: 0, fx: ['warm'], sfx: [['squeak', 0.8, 0.5], ['squeak', 2.2, 0.5]] });
SS([387, 14], ROCK2, cu(ROCK2.A[1], 2.4), { 1: { e: 'asleep' } }, { notes: 0, fx: ['warm'], sfx: [['squeak', 1.0, 0.5]] });
S(388, 'grave', [960, 620, 1.1], [], { O: [p('daisies', 960, 905, 1.1, { z: 1, col: 'fresh' })], C: [{ k: 'date', m: 'MARCH', d: '13', at: 'L388.2', x: 1450, y: 300 }] });
S([388, 12], 'cemetery', [960, 600, 1.05], [a('tyler', 1650, 860, 0.36, { f: 1, e: 'soft', mv: [[0, 1650, 860], [3.5, 2100, 860]], walk: 1 })], { O: [p('truckP', 1900, 900, 0.4, { z: -1 })] });

// ===== Fourth birthday (mirror of the opening) =====
const END = SET('kitchen', [a('tylerTee', 1300, 1080, AD, { f: 1, p: 'feed', hr: 'spoon', e: 'grin', look: [-1, 0] }), a('toddler', 760, 770, 0.46, { p: 'babySit', e: 'deadpan', tie: '#D32F2F', z: 0.2 }), a('linda', 1700, 1060, 0.6, { f: 1, e: 'happy', talk: true, nog: 1 })], [p('booster', 760, 790, 1, { z: 0.1 }), p('table', 760, 1080, 1.0, { z: 1, w: 520 })]);
SS(389, END, [900, 600, 1.4], { 0: { hide: 1 }, 2: { hide: 1 } }, { C: [{ k: 'big', t: '4TH BIRTHDAY', at: 0.2, x: 960, y: 200, size: 100 }], O: [p('highchair', 340, 1010, 0.85, { z: -1 })] });
S(390, 'kitchen', [1300, 600, 1.5], [a('linda', 1400, 1060, 0.62, { f: 1, e: 'happy', talk: true, nog: 1, p: 'reach' })], { notes: 0 });
SS(391, END, ms(END.A[0], 1.4, -100), { 2: { hide: 1 } }, { C: [{ k: 'label', a: 0, t: 'FIRE ACADEMY', s: '✔', at: 0.3 }] });
SS(392, END, [1050, 560, 1.3], { 0: { osc: [['aR', 0, 14, 3.2], ['aR', 1, 22, 6.4]] }, 2: { hide: 1 } }, { sfx: [['whoosh', 0.4, 0.4]] });
SS(393, END, cu(END.A[0], 2.0), { 0: { e: 'grin', osc: [['aR', 1, 22, 6.4]] } });
SS(394, END, cu(END.A[0], 2.0), { 0: { e: 'grin', talk: 394, spk: true, osc: [['aR', 1, 22, 6.4]] } }, { sfx: [['plane', 0, 0.35]] });
SS(395, END, cu(END.A[1], 2.6), { 1: { e: 'happy', mouth: 0.7 } });
SS(396, END, cu(END.A[0], 2.0), { 0: { e: 'happy', talk: 396, spk: true, tilt: 8 } });
SS(397, END, cu(END.A[1], 2.6), { 1: { e: 'happy', mouth: 0 } }, { sfx: [['gulp', 0.5, 0.6]] });
SS(398, END, cu(END.A[1], 2.6), { 1: { e: 'grin', talk: 398, spk: true } }, { fx: ['warm'] });
SS(399, END, [1100, 560, 1.25], { 0: { p: [[0, 'feed'], [0.2, 'handsUp']], e: 'cry' }, 2: { e: 'surprised' } }, { O: [p('spoon', 1060, 600, 0.7, { mv: [[0, 1060, 600], [0.6, 1040, 1010]], rot: 2.6, z: 3 })], fx: ['warm'], sfx: [['clatter', 0.65, 0.8]] });

// ===== Outro: Cody asks you =====
const HOST = a('cody', 960, 1080, 0.75, { e: 'smug', talk: true });
S(400, 'title', ms(HOST, 1.25), [HOST], { flash: true, C: [{ k: 'photo', who: 'tylerTeen', expr: 'smug', t: 'your worst enemy', at: 'L400.6', x: 1500, y: 420, rot: 0.06 }], sfx: [['whoosh', 0, 0.5]] });
S(401, 'title', ms(HOST, 1.25), [Object.assign({}, HOST, { e: 'laugh' })], { C: [{ k: 'photo', who: 'tyler', expr: 'disgust', t: 'changing your diapers', at: 0.1, x: 1500, y: 420, rot: -0.05 }], sfx: [['boing', 0.6, 0.4]] });
S(402, 'title', cu(HOST, 1.8), [Object.assign({}, HOST, { e: 'determined' })], { C: [{ k: 'big', t: 'EVERY MEMORY', at: 'L402.2', x: 1450, y: 280, size: 80 }, { k: 'big', t: 'EVERY GRUDGE', at: 'L402.5', x: 1450, y: 420, size: 80, col: '#FF8A65' }] });
S(403, 'title', ms(HOST, 1.3), [Object.assign({}, HOST, { e: 'smug', p: 'explain' })]);
S(404, 'title', ms(HOST, 1.3), [Object.assign({}, HOST, { e: 'deadpan', p: 'shrug' })], { O: [p('spoon', 1250, 600, 0.9, { mv: [[0, 1250, 500], [0.8, 1240, 1060]], rot: 2.6, z: 3 })], sfx: [['clatter', 0.8, 0.6]] });
S(405, 'title', cu(HOST, 2.0), [Object.assign({}, HOST, { e: 'neutral', p: 'point' })]);
S(406, 'title', cu(HOST, 2.2), [Object.assign({}, HOST, { e: 'smug', p: 'shrug' })], { C: [{ k: 'big', t: 'DO YOU GO BACK?', at: 0.3, x: 960, y: 200, size: 100 }], fadeOut: 0.3, sfx: [['sting', 0.3, 0.5]] });
