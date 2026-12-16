// people.js — the side characters, taken from the reference channel's own cast (same faces, hair, build,
// palette and cel style), dressed and propped for this story.
'use strict';
const PL = '#1b1520'; // ink

// ---------------------------------------------------------------------------------------------
// CAST — each entry is a reference character. N = heads tall, h = height factor (1 ≈ 1.71 m).
// ---------------------------------------------------------------------------------------------
const CAST = {
  // ref 1 — the old man of the village (topknot, white wing brows). Script: grandpa, barefoot, huge hands.
  grandpa: { N: 6.8, h: 0.93, build: 0.9, old: 1, handK: 1.3,
    skin: '#d98a55', skinSh: '#8b4a40', lip: '#9a5440', eyes: '#3f2416',
    head: { w: 0.41, jaw: 0.33, chin: 0.15, nose: 'bulb', ears: 1.3, lids: 0.55, wrinkles: 1, bags: 1 },
    hair: 'topknot', hairCol: '#e9e7ef', hairSh: '#9a8ec6',
    brows: 'wing', browCol: '#f3f1f6', browSh: '#9a8ec6',
    top: { col: '#3c4866', sh: '#262c45', len: 'shin', sleeve: 'wide', neck: 'cross', under: '#2a3048', sash: '#7e2c3c', sashSh: '#561f2b', patch: '#c26a7c' },
    bottom: { type: 'pants', col: '#323b56', sh: '#20263a' }, feet: 'bare' },
  young: { N: 7.4, h: 1.0, build: 0.95, skin: '#d98a55', skinSh: '#8b4a40', lip: '#9a5440', eyes: '#3f2416',
    head: { w: 0.37, jaw: 0.3, chin: 0.11, nose: 'bulb', ears: 1.2, lids: 0.2 },
    hair: 'messy', hairCol: '#1e1a1e', hairSh: '#0e0c10', hairHi: '#47404c', brows: 'thick', browCol: '#1e1a1e',
    top: { col: '#e8e2d4', sh: '#b5ab98', len: 'hip', sleeve: 'short', neck: 'collar' },
    bottom: { type: 'pants', col: '#4a4438', sh: '#322e26' }, feet: 'bare' },
  // ref 3 — the curly-haired woman in the teal top → Owen's mother
  mom: { N: 7.3, h: 1.0, build: 0.86, fem: 1,
    skin: '#b67650', skinSh: '#77463a', lip: '#7c3e38', eyes: '#3a2216',
    head: { w: 0.345, jaw: 0.245, chin: 0.085, nose: 'soft', ears: 1, lids: 0.18, lash: 1 },
    hair: 'afro', hairCol: '#4a2b1c', hairSh: '#2a1810', hairHi: '#73492f',
    brows: 'thin', browCol: '#2a1810',
    top: { col: '#2e7b82', sh: '#1c535e', len: 'hip', sleeve: 'long', neck: 'band', band: '#58a88b', bandSh: '#3b7a66', under: '#ece6da' },
    bottom: { type: 'pants', col: '#3b3a4c', sh: '#272637' }, shoes: '#2a2228' },
  // ref 3 — the black-haired girl in the striped plum hoodie → Maya
  maya: { N: 7.0, h: 0.95, build: 0.82, fem: 1,
    skin: '#f1ddc8', skinSh: '#b7979a', lip: '#7a4650', eyes: '#2a2026',
    head: { w: 0.34, jaw: 0.24, chin: 0.08, nose: 'small', ears: 0.9, lids: 0.42, lash: 1 },
    hair: 'long', hairCol: '#1f1b26', hairSh: '#110f16', hairHi: '#4d4b60',
    brows: 'thin', browCol: '#1f1b26',
    top: { col: '#7b3a55', sh: '#54253b', len: 'hip', sleeve: 'long', neck: 'hood', stripes: '#9a5874', strings: '#f2eef0', pocket: 'kangaroo' },
    bottom: { type: 'pants', col: '#2e3448', sh: '#1d2131' }, shoes: '#ece9ee' },
  // ref 2 — the white-suited man (same face and hair) in the script's gray suit
  suit: { N: 7.6, h: 1.07, build: 1.1,
    skin: '#d79f71', skinSh: '#8a5a4a', lip: '#9a5846', eyes: '#3e5e7e',
    head: { w: 0.36, jaw: 0.34, chin: 0.16, nose: 'long', ears: 1.1, lids: 0.32, smileLines: 1, long: 1.1 },
    hair: 'swept', hairCol: '#cdac70', hairSh: '#7b5a38', hairHi: '#eed79c',
    brows: 'thick', browCol: '#8a6a42',
    top: { col: '#7a7d85', sh: '#52555d', len: 'hip', sleeve: 'long', neck: 'lapel', under: '#f1f1f3', tie: '#2a3240' },
    bottom: { type: 'pants', col: '#6d7078', sh: '#4b4e55' }, shoes: '#18181c' },
  // ref 2 — the gray-haired woman with round glasses → the doctor
  doctor: { N: 7.2, h: 0.97, build: 0.84, fem: 1, old: 1,
    skin: '#ecd1b4', skinSh: '#a6878a', lip: '#a06e68', eyes: '#3a3a40',
    head: { w: 0.33, jaw: 0.24, chin: 0.1, nose: 'long', ears: 1, lids: 0.62, wrinkles: 0.55, long: 1.08 },
    hair: 'pulled', hairCol: '#9da3ad', hairSh: '#6b7180', hairHi: '#c9ced6',
    brows: 'thin', browCol: '#7d838c', glasses: 'round',
    top: { col: '#e8eef2', sh: '#a7b3c5', len: 'knee', sleeve: 'long', neck: 'lapel', under: '#7d9cbc', open: 1, pocket: 'chest' },
    bottom: { type: 'pants', col: '#3b4354', sh: '#2a3040' }, shoes: '#1f1f24', steth: 1 },
  // ref 1 — the big red-bearded man → fire captain
  fire: { N: 7.4, h: 1.09, build: 1.34,
    skin: '#e2a37b', skinSh: '#94574a', lip: '#9a4a3a', eyes: '#5a88a8',
    head: { w: 0.4, jaw: 0.38, chin: 0.13, nose: 'broad', ears: 1, lids: 0.25 },
    hair: 'flattop', hairCol: '#c4532c', hairSh: '#7a2c1a', hairHi: '#e27c4a',
    beard: 'full', beardCol: '#ad4522', beardSh: '#6e2814', brows: 'thick', browCol: '#a84222',
    top: { col: '#c6a25c', sh: '#8f723a', len: 'thigh', sleeve: 'long', neck: 'stand', bands: 1, clasps: 1 },
    bottom: { type: 'pants', col: '#bd9a55', sh: '#8a6d36', bands: 1 }, shoes: '#1c1b1e', helmet: '#c42d22' },
  // ref 1 — the blond freckled guy → firefighter
  fire2: { N: 7.3, h: 1.02, build: 1.0,
    skin: '#f0c6a3', skinSh: '#a7776c', lip: '#a0605a', eyes: '#94b6c0',
    head: { w: 0.355, jaw: 0.29, chin: 0.11, nose: 'long', ears: 1, lids: 0.08, freckles: 1 },
    hair: 'pomp', hairCol: '#e5c378', hairSh: '#a4803c', hairHi: '#f7e3a8',
    brows: 'thin', browCol: '#bf984e',
    top: { col: '#c6a25c', sh: '#8f723a', len: 'thigh', sleeve: 'long', neck: 'stand', bands: 1, clasps: 1 },
    bottom: { type: 'pants', col: '#bd9a55', sh: '#8a6d36', bands: 1 }, shoes: '#1c1b1e', helmet: '#d9a72a' },
  // ref 1 — the slim dark-haired man → firefighter
  fire3: { N: 7.5, h: 1.04, build: 0.95,
    skin: '#e6b592', skinSh: '#9a6a5e', lip: '#99604f', eyes: '#2a2224',
    head: { w: 0.35, jaw: 0.3, chin: 0.12, nose: 'long', ears: 1, lids: 0.3, long: 1.06 },
    hair: 'messy', hairCol: '#1e1a20', hairSh: '#0d0b10', hairHi: '#4a4452',
    brows: 'thick', browCol: '#1e1a20',
    top: { col: '#c6a25c', sh: '#8f723a', len: 'thigh', sleeve: 'long', neck: 'stand', bands: 1, clasps: 1 },
    bottom: { type: 'pants', col: '#bd9a55', sh: '#8a6d36', bands: 1 }, shoes: '#1c1b1e', helmet: '#d9a72a' },
  // ref 1 — the dark-skinned muscular man → the ancient wrestler carrying the bull
  wrestler: { N: 7.6, h: 1.1, build: 1.4,
    skin: '#8c5636', skinSh: '#4d2b26', lip: '#5e3228', eyes: '#1e140e',
    head: { w: 0.38, jaw: 0.36, chin: 0.13, nose: 'broad', ears: 1, lids: 0.3 },
    hair: 'bald', hairCol: '#1a1210', beard: 'short', beardCol: '#1a1210', beardSh: '#0c0806',
    brows: 'thick', browCol: '#1a1210',
    top: { col: '#e9dfc8', sh: '#b9ab8c', len: 'thigh', sleeve: 'none', neck: 'drape', belt: '#7a5432' },
    bottom: { type: 'none' }, shoes: 'sandal' },
  // ref 2 — the bearded man in the gray coverall → the locksmith
  locksmith: { N: 7.4, h: 1.03, build: 1.08,
    skin: '#c88a5e', skinSh: '#7e4e40', lip: '#8a4e3e', eyes: '#2e2018',
    head: { w: 0.37, jaw: 0.34, chin: 0.13, nose: 'broad', ears: 1, lids: 0.35 },
    hair: 'buzz', hairCol: '#3a2a20', hairSh: '#22180f', beard: 'short', beardCol: '#3a2a20', beardSh: '#1e140c',
    brows: 'thick', browCol: '#2e2018',
    top: { col: '#9a988c', sh: '#68675e', len: 'hip', sleeve: 'long', neck: 'collar', zip: 1, pocket: 'chest', belt: '#3a3630' },
    bottom: { type: 'pants', col: '#959387', sh: '#65645b' }, shoes: '#2a2420' },
  // ref 2 — the man in the mustard work jacket → the delivery driver
  driver: { N: 7.4, h: 1.02, build: 1.02,
    skin: '#d9a17a', skinSh: '#8e5c4e', lip: '#94584a', eyes: '#2e2018',
    head: { w: 0.37, jaw: 0.32, chin: 0.12, nose: 'long', ears: 1, lids: 0.3 },
    hair: 'short', hairCol: '#2e2018', hairSh: '#170f0a', hairHi: '#5a4232',
    brows: 'thick', browCol: '#2e2018',
    top: { col: '#b8833b', sh: '#7d5422', len: 'hip', sleeve: 'long', neck: 'collar', open: 1, under: '#3a3a44' },
    bottom: { type: 'pants', col: '#4b5b79', sh: '#323d55' }, shoes: '#5a3a22' },
  // ref 3 — the kid in the red beanie → Maya's little brother
  kid: { N: 5.6, h: 0.7, build: 0.9,
    skin: '#f2c8a4', skinSh: '#b3807a', lip: '#b06a60', eyes: '#3a2a22',
    head: { w: 0.4, jaw: 0.31, chin: 0.15, nose: 'small', ears: 1.05, lids: 0.1, kid: 1, long: 0.92 },
    hair: 'beanie', hairCol: '#6a3e26', hairSh: '#40240f', hat: '#c3432c', hatSh: '#86281a',
    brows: 'thin', browCol: '#6a3e26',
    top: { col: '#6b86ba', sh: '#465d8c', len: 'hip', sleeve: 'long', neck: 'crew', stripes: '#a9bddf' },
    bottom: { type: 'pants', col: '#3e4a6a', sh: '#283148' }, shoes: '#e8e4ea' },
  // ref 2 — the woman with the black bob → the TV reporter
  reporter: { N: 7.3, h: 0.97, build: 0.84, fem: 1,
    skin: '#f1d3b5', skinSh: '#ad8a88', lip: '#9a5058', eyes: '#1e1a20',
    head: { w: 0.34, jaw: 0.24, chin: 0.085, nose: 'small', ears: 0.9, lids: 0.3, lash: 1 },
    hair: 'bob', hairCol: '#1b1a22', hairSh: '#0c0b10', hairHi: '#4b5068',
    brows: 'thin', browCol: '#1b1a22',
    top: { col: '#8e8c86', sh: '#5f5d59', len: 'hip', sleeve: 'raglan', sleeveCol: '#2b2f45', sleeveSh: '#1b1e2e', neck: 'crew' },
    bottom: { type: 'pants', col: '#2b2f45', sh: '#1b1e2e' }, shoes: '#18181c' },
  // ref 3 — the old man in the fur-hood parka → the school principal
  principal: { N: 7.2, h: 0.99, build: 0.98, old: 1,
    skin: '#ebc2a0', skinSh: '#a07870', lip: '#a06058', eyes: '#2a2226',
    head: { w: 0.37, jaw: 0.3, chin: 0.12, nose: 'red', ears: 1.1, lids: 0.7, wrinkles: 0.8, long: 1.05 },
    hair: 'comb', hairCol: '#c8b49a', hairSh: '#8a7660', brows: 'thin', browCol: '#a89880',
    top: { col: '#5b6a3c', sh: '#3a4526', len: 'thigh', sleeve: 'long', neck: 'fur', fur: '#dccba2', furSh: '#a8946a', under: '#8a3a30' },
    bottom: { type: 'pants', col: '#3a3a40', sh: '#26262c' }, shoes: '#2a2420' },
  // ref 2 — the grandmother in the purple headscarf → "somebody's grandmother"
  gran: { N: 6.9, h: 0.9, build: 0.86, fem: 1, old: 1,
    skin: '#e8c4a6', skinSh: '#a5807e', lip: '#a06464', eyes: '#3a2a26',
    head: { w: 0.36, jaw: 0.27, chin: 0.1, nose: 'long', ears: 1, lids: 0.6, wrinkles: 0.9 },
    hair: 'scarf', hairCol: '#7a4878', hairSh: '#52304f', brows: 'thin', browCol: '#8a7a70', glasses: 'round',
    top: { col: '#c88f2c', sh: '#8a5d18', len: 'hip', sleeve: 'long', neck: 'v', under: '#6a4a6a' },
    bottom: { type: 'pants', col: '#4a4048', sh: '#302a30' }, shoes: '#2a2228' },
  // ref 3 bus passengers → townspeople
  townA: { N: 7.4, h: 1.03, build: 1.05,
    skin: '#e9c49f', skinSh: '#a07a6c', lip: '#a06656', eyes: '#2a2a2a',
    head: { w: 0.38, jaw: 0.33, chin: 0.13, nose: 'broad', ears: 1.05, lids: 0.35 },
    hair: 'bald', hairCol: '#c8a888', brows: 'thin', browCol: '#a08870',
    top: { col: '#7d8c6a', sh: '#55623f', len: 'hip', sleeve: 'short', neck: 'crew', stripes: '#c9d2b2' },
    bottom: { type: 'pants', col: '#3f4a5e', sh: '#2a3242' }, shoes: '#2a2a2a' },
  townB: { N: 7.1, h: 0.95, build: 0.84, fem: 1,
    skin: '#a9704c', skinSh: '#6a4036', lip: '#6e3a34', eyes: '#2a1810',
    head: { w: 0.36, jaw: 0.26, chin: 0.09, nose: 'soft', ears: 1, lids: 0.25, lash: 1 },
    hair: 'buns', hairCol: '#1e1410', hairSh: '#0e0806', hairHi: '#4a3226', brows: 'thin', browCol: '#1e1410',
    top: { col: '#c8592c', sh: '#8a3818', len: 'hip', sleeve: 'long', neck: 'crew' },
    bottom: { type: 'pants', col: '#3a3048', sh: '#261f30' }, shoes: '#e8e4ea' },
  townC: { N: 7.4, h: 1.02, build: 1.0,
    skin: '#d6a07a', skinSh: '#8a5a4e', lip: '#8e5446', eyes: '#2a1e18',
    head: { w: 0.37, jaw: 0.32, chin: 0.12, nose: 'long', ears: 1, lids: 0.3 },
    hair: 'beanie', hairCol: '#3a2618', hairSh: '#22150c', hat: '#8a5a38', hatSh: '#5a3820', beard: 'short', beardCol: '#3a2618', beardSh: '#22150c',
    brows: 'thick', browCol: '#3a2618',
    top: { col: '#5b3a2c', sh: '#3a241a', len: 'hip', sleeve: 'long', neck: 'collar', open: 1, under: '#c9b48a' },
    bottom: { type: 'pants', col: '#454e66', sh: '#2e3446' }, shoes: '#2a2420' },
};
// variants
CAST.mayaW = Object.assign({}, CAST.maya, { wet: 1, hair: 'longWet', top: Object.assign({}, CAST.maya.top, { col: '#5e2a42', sh: '#3e1a2c', stripes: '#79405a' }) });
CAST.townD = Object.assign({}, CAST.fire3, { helmet: null, top: { col: '#3a4a6a', sh: '#26314a', len: 'hip', sleeve: 'long', neck: 'collar', open: 1, under: '#d8d2c4' }, bottom: { type: 'pants', col: '#2e2e36', sh: '#1e1e24' } });
CAST.townE = Object.assign({}, CAST.fire2, { helmet: null, top: { col: '#c8352c', sh: '#86201a', len: 'hip', sleeve: 'long', neck: 'stand', zip: 1, under: '#f0ece6' }, bottom: { type: 'pants', col: '#3a2e2a', sh: '#261e1a' } });
CAST.townF = Object.assign({}, CAST.wrestler, { beard: null, top: { col: '#3a3f5a', sh: '#25293c', len: 'hip', sleeve: 'long', neck: 'collar', open: 1, under: '#e6dcc8' }, bottom: { type: 'pants', col: '#3f7a46', sh: '#28522e' }, shoes: '#2a2420', build: 1.15 });

// ---------------------------------------------------------------------------------------------
// POSES. arm: [a1 (upper arm from hanging, + = toward screen-right), a2 (elbow bend)], leg: [a1, a2, k1, k2]
// ---------------------------------------------------------------------------------------------
const PPOSE = {
  stand:  { lean: 0, armL: [-0.07, 0.08], armR: [0.07, -0.08], legL: [-0.03, 0], legR: [0.03, 0], handL: 'relax', handR: 'relax' },
  armsX:  { lean: 0, armL: [-0.22, 1.95], armR: [0.22, -1.95], legL: [-0.05, 0], legR: [0.05, 0], handL: 'fist', handR: 'fist', front: 1 },
  mouth:  { lean: 0.05, armL: [-0.28, 2.75], armR: [0.28, -2.75], legL: [-0.03, 0], legR: [0.03, 0], handL: 'flat', handR: 'flat', front: 1 },
  point:  { lean: 0, armL: [-0.07, 0.08], armR: [1.5, 0], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'point' },
  clap:   { lean: 0, armL: [-0.4, 1.55], armR: [0.4, -1.55], legL: [-0.04, 0], legR: [0.04, 0], handL: 'flat', handR: 'flat', front: 1 },
  wave:   { lean: 0, armL: [-0.07, 0.08], armR: [2.5, 0.45], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'open' },
  sitStep:{ lean: 0.12, armL: [-0.25, 1.3], armR: [0.25, -1.3], legL: [-1.45, 1.5], legR: [-1.35, 1.45], handL: 'relax', handR: 'relax', front: 1 },
  kneel:  { lean: 0.25, armL: [0.35, 0.5], armR: [0.65, 0.4], legL: [-1.5, 2.8, 1, 0.9], legR: [-1.3, 2.7, 1, 0.9], handL: 'open', handR: 'open' },
  pull:   { lean: -0.3, armL: [1.2, 0.3], armR: [1.3, 0.2], legL: [-0.3, 0.2], legR: [0.35, 0], handL: 'fist', handR: 'fist' },
  carry:  { lean: 0.05, armL: [-0.35, 1.4], armR: [0.35, -1.4], legL: [-0.05, 0], legR: [0.05, 0], handL: 'fist', handR: 'fist', front: 1 },
  bull:   { lean: 0.04, armL: [-2.5, -0.95], armR: [2.5, 0.95], legL: [-0.16, 0], legR: [0.16, 0], handL: 'fist', handR: 'fist' },
  walkA:  { lean: 0.04, armL: [0.28, -0.25], armR: [-0.28, -0.2], legL: [0.28, 0.1], legR: [-0.26, 0.3], handL: 'relax', handR: 'relax' },
  walkB:  { lean: 0.04, armL: [-0.28, -0.2], armR: [0.28, -0.25], legL: [-0.26, 0.3], legR: [0.28, 0.1], handL: 'relax', handR: 'relax' },
  hold:   { lean: 0.02, armL: [-0.4, 1.3], armR: [0.4, -1.3], legL: [-0.04, 0], legR: [0.04, 0], handL: 'fist', handR: 'fist', front: 1 },
  present:{ lean: 0.02, armL: [-0.07, 0.08], armR: [0.55, -1.25], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'fist', front: 1 },
  cheer:  { lean: 0, armL: [-2.7, -0.2], armR: [2.7, 0.2], legL: [-0.06, 0], legR: [0.06, 0], handL: 'fist', handR: 'fist' },
  sign:   { lean: 0, armL: [-2.4, -0.7], armR: [2.4, 0.7], legL: [-0.06, 0], legR: [0.06, 0], handL: 'fist', handR: 'fist' },
  phone:  { lean: 0, armL: [-0.28, 1.95], armR: [0.32, -2.05], legL: [-0.04, 0], legR: [0.04, 0], handL: 'fist', handR: 'fist', front: 1 },
  chair:  { lean: -0.12, armL: [-0.35, 1.0], armR: [0.35, -1.0], legL: [-1.45, 1.4], legR: [-1.35, 1.45], handL: 'relax', handR: 'relax', front: 1 },
  hips:   { lean: 0, armL: [-0.75, -1.5], armR: [0.75, 1.5], legL: [-0.06, 0], legR: [0.06, 0], handL: 'fist', handR: 'fist' },
  reach:  { lean: 0.2, armL: [-0.07, 0.08], armR: [1.05, -0.2], legL: [-0.04, 0], legR: [0.06, 0], handL: 'relax', handR: 'open' },
  mic:    { lean: 0, armL: [-0.07, 0.08], armR: [0.3, -2.1], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'fist', front: 1 },
};

// ---------------------------------------------------------------------------------------------
// HEAD — a small 3D head (ellipsoid cranium + face landmarks) projected for any yaw / pitch, with the
// reference look: heavy outline, almond eyes with thick upper lids, cel shadow cut by the terminator.
// Head-local units: crown y = -0.5, chin y = +0.5, x right, z toward camera.
// ---------------------------------------------------------------------------------------------
function hullPts(P) {
  const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up);
}
function headRig(c, yaw, pitch) {
  const ps = yaw * 1.2, ph = pitch * 0.5;
  const cy = Math.cos(ps), sy = Math.sin(ps), cp = Math.cos(ph), sp = Math.sin(ph);
  const R = (X, Y, Z) => { const x1 = X * cy + Z * sy, z1 = -X * sy + Z * cy; return [x1, Y * cp - z1 * sp, Y * sp + z1 * cp]; };
  const hd = c.head || {}, w = hd.w || 0.37, L = hd.long || 1;
  return { R, ps, ph, w, L, hd, jaw: hd.jaw || 0.3, chin: hd.chin || 0.11 };
}
function headOutline(g) {
  const { R, w, L, jaw, chin } = g, pts = [];
  for (let i = 0; i < 16; i++) for (let j = 0; j <= 6; j++) {
    const th = (i / 16) * TAU, la = -PI / 2 + (j / 6) * PI * 0.6;
    pts.push(R(Math.cos(la) * Math.cos(th) * (w + 0.03), -0.08 + Math.sin(la) * 0.42, -0.06 + Math.cos(la) * Math.sin(th) * 0.48));
  }
  for (const s of [-1, 1]) {
    pts.push(R(s * w * 0.96, -0.22, 0.24), R(s * w, 0.04, 0.2), R(s * w * 0.93, 0.18, 0.12));
    pts.push(R(s * jaw, 0.3 * L, -0.02), R(s * jaw * 0.86, 0.39 * L, 0.1), R(s * (jaw * 0.55 + chin * 0.45), 0.46 * L, 0.2), R(s * chin * 1.5, 0.495 * L, 0.25), R(s * chin * 0.7, 0.515 * L, 0.28));
  }
  pts.push(R(0, 0.52 * L, 0.3), R(0, 0.47 * L, 0.35), R(0, 0.36 * L, 0.42), R(0, 0.29 * L, 0.44), R(0, 0.2 * L, (g.hd.nose === 'bulb' || g.hd.nose === 'red' ? 0.53 : 0.5)), R(0, -0.08, 0.44), R(0, -0.3, 0.41));
  return hullPts(pts.map(p => [p[0], p[1]]));
}
function shadePoly(g, lightX) {
  // terminator of the head ellipsoid for a view-space light; returns a polygon covering the shadow side
  const Lv = [lightX * 0.85, -0.4, 0.55]; const n0 = Math.hypot(...Lv); Lv[0] /= n0; Lv[1] /= n0; Lv[2] /= n0;
  const { ps, ph } = g; const cyy = Math.cos(ps), syy = Math.sin(ps), cp = Math.cos(ph), sp = Math.sin(ph);
  const y1 = Lv[1] * cp + Lv[2] * sp, z1 = -Lv[1] * sp + Lv[2] * cp; const Ll = [Lv[0] * cyy - z1 * syy, y1, Lv[0] * syy + z1 * cyy];
  const r = [g.w + 0.02, 0.5 * g.L, 0.46];
  const a = [Ll[0] / r[0], Ll[1] / r[1], Ll[2] / r[2]]; const na = Math.hypot(...a); a[0] /= na; a[1] /= na; a[2] /= na;
  let u = Math.abs(a[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const d = u[0] * a[0] + u[1] * a[1] + u[2] * a[2]; u = [u[0] - d * a[0], u[1] - d * a[1], u[2] - d * a[2]]; const nu = Math.hypot(...u); u = u.map(v => v / nu);
  const v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
  const ring = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * TAU, m = [Math.cos(t) * u[0] + Math.sin(t) * v[0], Math.cos(t) * u[1] + Math.sin(t) * v[1], Math.cos(t) * u[2] + Math.sin(t) * v[2]];
    const p = g.R(m[0] * r[0], m[1] * r[1], m[2] * r[2]); const nrm = g.R(m[0] / r[0], m[1] / r[1], m[2] / r[2]);
    ring.push({ p, vis: nrm[2] > -0.02 });
  }
  const st = ring.findIndex((q, i) => !q.vis && ring[(i + 1) % 48].vis); if (st < 0) return null;
  const arc = []; for (let k = 1; k <= 48; k++) { const q = ring[(st + k) % 48]; if (!q.vis) break; arc.push([q.p[0], q.p[1]]); }
  if (arc.length < 3) return null;
  // which side of the arc is shadow: away from the light direction (screen x/y)
  const dx = Lv[0], dy = Lv[1], dn = Math.hypot(dx, dy) || 1, ox = -dx / dn * 3, oy = -dy / dn * 3;
  const A = arc[0], B = arc[arc.length - 1];
  return arc.concat([[B[0] + ox, B[1] + oy], [A[0] + ox, A[1] + oy]]);
}
function fpath(x, g, pts, close = true, tens = 0.5) { smooth(x, pts.map(q => { const p = g.R(q[0], q[1], q[2]); return [p[0], p[1]]; }), close, tens); }

// hair shapes as ordered 3D loops (front layer is drawn over the face, back layer behind the head)
const HAIR = {
  long: { back: [[-0.44, -0.15, -0.05], [-0.5, 0.35, -0.12], [-0.53, 0.82, -0.2], [-0.3, 0.98, -0.3], [0, 1.0, -0.35], [0.3, 0.98, -0.3], [0.53, 0.82, -0.2], [0.5, 0.35, -0.12], [0.44, -0.15, -0.05], [0.36, -0.46, -0.1], [0, -0.58, -0.1], [-0.36, -0.46, -0.1]],
    front: [[-0.47, 0.66, 0.0], [-0.47, 0.2, 0.12], [-0.45, -0.2, 0.2], [-0.3, -0.49, 0.25], [0, -0.59, 0.22], [0.3, -0.51, 0.25], [0.46, -0.22, 0.2], [0.48, 0.2, 0.12], [0.47, 0.7, 0.0], [0.37, 0.62, 0.22], [0.36, 0.15, 0.3], [0.3, -0.08, 0.36], [0.16, -0.04, 0.41], [0.07, -0.2, 0.44], [-0.08, -0.27, 0.43], [-0.22, -0.21, 0.4], [-0.32, -0.06, 0.35], [-0.36, 0.22, 0.3], [-0.37, 0.62, 0.2]],
    strands: [[[0.0, -0.56, 0.24], [0.12, -0.3, 0.42], [0.17, -0.06, 0.42]], [[-0.15, -0.5, 0.3], [-0.32, -0.2, 0.36], [-0.38, 0.3, 0.3]], [[0.18, -0.5, 0.28], [0.34, -0.2, 0.34], [0.41, 0.4, 0.2]]] },
  afro: { blob: { cx: 0, cy: -0.27, rx: 0.66, ry: 0.56, z: -0.12, seed: 41 } },
  topknot: { tufts: 1, knot: 1 },
  swept: { back: [[-0.42, -0.02, -0.05], [-0.45, -0.36, -0.1], [-0.2, -0.6, -0.1], [0.2, -0.6, -0.1], [0.45, -0.36, -0.1], [0.42, -0.02, -0.05], [0.36, 0.12, -0.3], [0, 0.14, -0.43], [-0.36, 0.12, -0.3]],
    front: [[-0.42, -0.04, 0.05], [-0.45, -0.32, 0.1], [-0.36, -0.57, 0.16], [-0.1, -0.66, 0.26], [0.2, -0.65, 0.26], [0.41, -0.52, 0.16], [0.45, -0.3, 0.1], [0.42, -0.04, 0.05], [0.38, -0.14, 0.21], [0.34, -0.3, 0.33], [0.15, -0.37, 0.4], [0, -0.38, 0.42], [-0.18, -0.36, 0.4], [-0.34, -0.29, 0.33], [-0.38, -0.12, 0.21]],
    strands: [[[-0.2, -0.36, 0.4], [-0.15, -0.6, 0.25], [0.05, -0.64, 0.0]], [[0.05, -0.38, 0.42], [0.1, -0.62, 0.26], [0.25, -0.6, 0.0]], [[0.25, -0.34, 0.36], [0.36, -0.52, 0.2]]] },
  pulled: { back: [[-0.41, 0.02, -0.05], [-0.44, -0.32, -0.1], [-0.2, -0.56, -0.1], [0.2, -0.56, -0.1], [0.44, -0.32, -0.1], [0.41, 0.02, -0.05], [0.34, 0.1, -0.32], [0, 0.12, -0.44], [-0.34, 0.1, -0.32]], bun: [0, -0.16, -0.55, 0.16],
    front: [[-0.41, 0.0, 0.02], [-0.43, -0.3, 0.12], [-0.3, -0.5, 0.2], [0, -0.56, 0.25], [0.3, -0.5, 0.2], [0.43, -0.3, 0.12], [0.41, 0.0, 0.02], [0.37, -0.15, 0.22], [0.3, -0.3, 0.33], [0.12, -0.36, 0.4], [0, -0.37, 0.42], [-0.12, -0.36, 0.4], [-0.3, -0.3, 0.33], [-0.37, -0.15, 0.22]],
    strands: [[[-0.25, -0.33, 0.36], [-0.35, -0.42, 0.1], [-0.4, -0.3, -0.2]], [[0.0, -0.37, 0.42], [0.0, -0.55, 0.15], [0, -0.45, -0.3]], [[0.25, -0.33, 0.36], [0.35, -0.42, 0.1], [0.4, -0.3, -0.2]]] },
  flattop: { back: [[-0.42, 0.0, -0.05], [-0.44, -0.4, -0.1], [-0.4, -0.62, -0.1], [0.4, -0.62, -0.1], [0.44, -0.4, -0.1], [0.42, 0.0, -0.05], [0.34, 0.1, -0.32], [0, 0.12, -0.44], [-0.34, 0.1, -0.32]],
    front: [[-0.41, -0.05, 0.05], [-0.43, -0.4, 0.12], [-0.41, -0.63, 0.15], [0.41, -0.63, 0.15], [0.43, -0.4, 0.12], [0.41, -0.05, 0.05], [0.37, -0.2, 0.25], [0.32, -0.33, 0.35], [0, -0.36, 0.42], [-0.32, -0.33, 0.35], [-0.37, -0.2, 0.25]],
    strands: [[[-0.2, -0.36, 0.4], [-0.2, -0.6, 0.2]], [[0.1, -0.37, 0.42], [0.1, -0.61, 0.2]]] },
  pomp: { back: [[-0.42, 0.0, -0.05], [-0.45, -0.38, -0.1], [-0.2, -0.62, -0.1], [0.2, -0.62, -0.1], [0.45, -0.38, -0.1], [0.42, 0.0, -0.05], [0.34, 0.1, -0.32], [0, 0.12, -0.44], [-0.34, 0.1, -0.32]],
    front: [[-0.42, -0.04, 0.05], [-0.46, -0.36, 0.12], [-0.38, -0.64, 0.2], [-0.14, -0.82, 0.3], [0.12, -0.86, 0.32], [0.33, -0.76, 0.25], [0.46, -0.46, 0.12], [0.42, -0.04, 0.05], [0.37, -0.2, 0.25], [0.3, -0.36, 0.36], [0.1, -0.4, 0.42], [-0.15, -0.38, 0.41], [-0.32, -0.32, 0.35], [-0.38, -0.15, 0.22]],
    strands: [[[-0.15, -0.38, 0.41], [-0.12, -0.66, 0.34], [0.05, -0.84, 0.32]], [[0.08, -0.4, 0.42], [0.16, -0.66, 0.34], [0.3, -0.76, 0.25]], [[-0.32, -0.32, 0.35], [-0.34, -0.55, 0.25], [-0.2, -0.76, 0.3]]] },
  messy: { back: [[-0.43, 0.02, -0.05], [-0.46, -0.36, -0.1], [-0.2, -0.62, -0.1], [0.2, -0.62, -0.1], [0.46, -0.36, -0.1], [0.43, 0.02, -0.05], [0.36, 0.16, -0.3], [0, 0.18, -0.44], [-0.36, 0.16, -0.3]],
    front: [[-0.43, 0.02, 0.05], [-0.47, -0.36, 0.12], [-0.3, -0.62, 0.2], [0, -0.67, 0.25], [0.3, -0.62, 0.2], [0.47, -0.36, 0.12], [0.43, 0.02, 0.05], [0.38, -0.14, 0.25], [0.31, -0.2, 0.35], [0.22, -0.12, 0.38], [0.12, -0.28, 0.41], [0.0, -0.16, 0.43], [-0.12, -0.28, 0.41], [-0.24, -0.14, 0.38], [-0.33, -0.24, 0.33], [-0.39, -0.08, 0.22]],
    strands: [[[0.0, -0.6, 0.3], [0.05, -0.3, 0.42]], [[-0.25, -0.55, 0.28], [-0.24, -0.25, 0.38]], [[0.25, -0.55, 0.28], [0.26, -0.26, 0.37]]] },
  short: { back: [[-0.42, 0.0, -0.05], [-0.45, -0.36, -0.1], [-0.2, -0.6, -0.1], [0.2, -0.6, -0.1], [0.45, -0.36, -0.1], [0.42, 0.0, -0.05], [0.35, 0.12, -0.3], [0, 0.14, -0.44], [-0.35, 0.12, -0.3]],
    front: [[-0.42, -0.02, 0.05], [-0.45, -0.34, 0.12], [-0.3, -0.58, 0.2], [0, -0.63, 0.25], [0.3, -0.58, 0.2], [0.45, -0.34, 0.12], [0.42, -0.02, 0.05], [0.37, -0.18, 0.25], [0.3, -0.3, 0.35], [0.1, -0.34, 0.41], [-0.12, -0.36, 0.41], [-0.22, -0.3, 0.39], [-0.34, -0.3, 0.33], [-0.38, -0.12, 0.22]],
    strands: [[[-0.22, -0.3, 0.39], [-0.05, -0.55, 0.3], [0.25, -0.58, 0.2]]] },
  buzz: { back: [[-0.41, 0.0, -0.05], [-0.44, -0.34, -0.1], [-0.2, -0.56, -0.1], [0.2, -0.56, -0.1], [0.44, -0.34, -0.1], [0.41, 0.0, -0.05], [0.34, 0.1, -0.32], [0, 0.12, -0.44], [-0.34, 0.1, -0.32]],
    front: [[-0.41, -0.02, 0.03], [-0.43, -0.32, 0.12], [-0.3, -0.52, 0.2], [0, -0.56, 0.25], [0.3, -0.52, 0.2], [0.43, -0.32, 0.12], [0.41, -0.02, 0.03], [0.37, -0.18, 0.25], [0.3, -0.31, 0.35], [0, -0.34, 0.42], [-0.3, -0.31, 0.35], [-0.37, -0.18, 0.25]] },
  bob: { back: [[-0.46, -0.1, -0.05], [-0.5, 0.3, -0.1], [-0.48, 0.52, -0.1], [0, 0.55, -0.35], [0.48, 0.52, -0.1], [0.5, 0.3, -0.1], [0.46, -0.1, -0.05], [0.38, -0.46, -0.1], [0, -0.58, -0.1], [-0.38, -0.46, -0.1]],
    front: [[-0.49, 0.5, 0.05], [-0.49, 0.0, 0.15], [-0.43, -0.38, 0.2], [-0.2, -0.59, 0.25], [0.2, -0.59, 0.25], [0.43, -0.38, 0.2], [0.49, 0.0, 0.15], [0.49, 0.5, 0.05], [0.38, 0.47, 0.22], [0.37, 0.0, 0.3], [0.35, -0.16, 0.33], [0.2, -0.18, 0.4], [0, -0.17, 0.43], [-0.2, -0.18, 0.4], [-0.35, -0.16, 0.33], [-0.37, 0.0, 0.3], [-0.38, 0.47, 0.22]],
    strands: [[[-0.1, -0.56, 0.28], [-0.12, -0.18, 0.42]], [[0.12, -0.56, 0.28], [0.14, -0.18, 0.42]], [[0.35, -0.4, 0.25], [0.43, 0.4, 0.15]]] },
  comb: { tufts: 1, comb: 1 },
  scarf: { back: [[-0.5, 0.1, -0.05], [-0.55, -0.3, -0.1], [-0.3, -0.62, -0.1], [0.3, -0.62, -0.1], [0.55, -0.3, -0.1], [0.5, 0.1, -0.05], [0.45, 0.5, -0.2], [0, 0.6, -0.35], [-0.45, 0.5, -0.2]],
    front: [[-0.48, 0.48, 0.05], [-0.51, 0.0, 0.1], [-0.46, -0.4, 0.15], [-0.2, -0.63, 0.22], [0.2, -0.63, 0.22], [0.46, -0.4, 0.15], [0.51, 0.0, 0.1], [0.48, 0.48, 0.05], [0.35, 0.52, 0.2], [0.38, 0.1, 0.3], [0.33, -0.2, 0.37], [0.15, -0.3, 0.42], [0, -0.31, 0.43], [-0.15, -0.3, 0.42], [-0.33, -0.2, 0.37], [-0.38, 0.1, 0.3], [-0.35, 0.52, 0.2]] },
  beanie: { back: [[-0.45, -0.06, -0.05], [-0.48, -0.36, -0.1], [-0.3, -0.64, -0.1], [0.3, -0.64, -0.1], [0.48, -0.36, -0.1], [0.45, -0.06, -0.05], [0.36, 0.06, -0.3], [0, 0.08, -0.44], [-0.36, 0.06, -0.3]], hat: 1,
    front: [[-0.46, -0.06, 0.12], [-0.48, -0.36, 0.14], [-0.35, -0.62, 0.18], [0, -0.7, 0.2], [0.35, -0.62, 0.18], [0.48, -0.36, 0.14], [0.46, -0.06, 0.12], [0.4, -0.16, 0.34], [0, -0.21, 0.45], [-0.4, -0.16, 0.34]] },
  buns: { back: [[-0.41, 0.0, -0.05], [-0.44, -0.32, -0.1], [-0.2, -0.56, -0.1], [0.2, -0.56, -0.1], [0.44, -0.32, -0.1], [0.41, 0.0, -0.05], [0.34, 0.1, -0.32], [0, 0.12, -0.44], [-0.34, 0.1, -0.32]], buns: 1,
    front: [[-0.41, 0.0, 0.02], [-0.43, -0.3, 0.12], [-0.3, -0.5, 0.2], [0, -0.56, 0.25], [0.3, -0.5, 0.2], [0.43, -0.3, 0.12], [0.41, 0.0, 0.02], [0.37, -0.15, 0.22], [0.3, -0.3, 0.33], [0.12, -0.36, 0.4], [0, -0.37, 0.42], [-0.12, -0.36, 0.4], [-0.3, -0.3, 0.33], [-0.37, -0.15, 0.22]] },
  bald: {},
};
Object.assign(HAIR, {
  long: { back: [[-0.47, -0.15, -0.05], [-0.52, 0.35, -0.12], [-0.52, 0.86, -0.2], [-0.3, 0.94, -0.3], [0, 0.95, -0.35], [0.3, 0.94, -0.3], [0.52, 0.86, -0.2], [0.52, 0.35, -0.12], [0.47, -0.15, -0.05], [0.38, -0.47, -0.1], [0, -0.6, -0.1], [-0.38, -0.47, -0.1]],
    outer: [[-0.53, 0.92, 0.0], [-0.53, 0.3, 0.1], [-0.48, -0.22, 0.18], [-0.34, -0.51, 0.22], [0, -0.61, 0.22], [0.34, -0.51, 0.22], [0.48, -0.22, 0.18], [0.53, 0.3, 0.1], [0.53, 0.92, 0.0]],
    line: [[0.35, 0.92, 0.18], [0.31, 0.3, 0.32], [0.3, -0.05, 0.37], [0.2, -0.25, 0.41], [0.07, -0.31, 0.43], [0, -0.21, 0.445], [-0.07, -0.31, 0.43], [-0.2, -0.25, 0.41], [-0.3, -0.05, 0.37], [-0.31, 0.3, 0.32], [-0.35, 0.92, 0.18]],
    strands: [[[-0.03, -0.58, 0.24], [-0.2, -0.4, 0.38], [-0.32, 0.0, 0.36], [-0.4, 0.6, 0.25]], [[0.03, -0.58, 0.24], [0.2, -0.4, 0.38], [0.33, 0.0, 0.36], [0.42, 0.6, 0.25]], [[-0.25, -0.5, 0.26], [-0.44, -0.1, 0.2], [-0.47, 0.7, 0.1]]] },
  swept: { back: HAIR.swept.back,
    outer: [[-0.43, 0.02, 0.02], [-0.47, -0.3, 0.1], [-0.43, -0.58, 0.15], [-0.2, -0.71, 0.22], [0.1, -0.72, 0.24], [0.37, -0.64, 0.18], [0.47, -0.4, 0.1], [0.43, 0.02, 0.02]],
    line: [[0.39, -0.02, 0.22], [0.37, -0.22, 0.3], [0.2, -0.3, 0.4], [0, -0.32, 0.43], [-0.2, -0.31, 0.41], [-0.36, -0.25, 0.32], [-0.39, -0.02, 0.2]], jag: { n: 2, d: 0.07 },
    strands: [[[-0.25, -0.3, 0.4], [-0.15, -0.55, 0.3], [0.1, -0.68, 0.1]], [[0.0, -0.32, 0.43], [0.12, -0.56, 0.3], [0.3, -0.6, 0.1]], [[0.25, -0.3, 0.38], [0.38, -0.5, 0.2]]] },
  pomp: { back: HAIR.pomp.back,
    outer: [[-0.43, 0.05, 0.02], [-0.48, -0.3, 0.1], [-0.44, -0.6, 0.18], [-0.24, -0.84, 0.28], [0.04, -0.92, 0.33], [0.3, -0.84, 0.28], [0.46, -0.56, 0.15], [0.48, -0.2, 0.08], [0.43, 0.05, 0.02]],
    line: [[0.39, 0.02, 0.22], [0.36, -0.22, 0.32], [0.18, -0.34, 0.41], [0, -0.37, 0.43], [-0.18, -0.35, 0.41], [-0.36, -0.24, 0.32], [-0.39, 0.02, 0.2]], jag: { n: 2, d: 0.08 }, ojag: { n: 2, d: 0.07 },
    strands: [[[-0.2, -0.36, 0.41], [-0.18, -0.66, 0.34], [0.0, -0.88, 0.32]], [[0.05, -0.38, 0.43], [0.12, -0.68, 0.34], [0.26, -0.84, 0.28]], [[-0.36, -0.28, 0.32], [-0.38, -0.56, 0.25], [-0.26, -0.8, 0.28]], [[0.3, -0.32, 0.36], [0.4, -0.55, 0.2]]] },
  messy: { back: HAIR.messy.back,
    outer: [[-0.44, 0.06, 0.02], [-0.49, -0.35, 0.1], [-0.33, -0.66, 0.2], [0, -0.72, 0.25], [0.33, -0.66, 0.2], [0.49, -0.35, 0.1], [0.44, 0.06, 0.02]],
    line: [[0.4, 0.02, 0.22], [0.36, -0.2, 0.33], [0.15, -0.28, 0.41], [0, -0.26, 0.43], [-0.15, -0.28, 0.41], [-0.36, -0.2, 0.33], [-0.4, 0.02, 0.2]], jag: { n: 2, d: 0.1 }, ojag: { n: 2, d: 0.05 },
    strands: [[[0.0, -0.66, 0.3], [0.04, -0.32, 0.42]], [[-0.25, -0.58, 0.28], [-0.26, -0.28, 0.38]], [[0.25, -0.58, 0.28], [0.28, -0.28, 0.37]]] },
  short: { back: HAIR.short.back,
    outer: [[-0.43, 0.0, 0.02], [-0.46, -0.34, 0.12], [-0.3, -0.62, 0.2], [0, -0.67, 0.25], [0.3, -0.62, 0.2], [0.46, -0.34, 0.12], [0.43, 0.0, 0.02]],
    line: [[0.39, -0.02, 0.22], [0.33, -0.27, 0.35], [0.1, -0.33, 0.41], [-0.12, -0.36, 0.41], [-0.3, -0.31, 0.35], [-0.39, -0.05, 0.2]], jag: { n: 2, d: 0.05 },
    strands: [[[-0.22, -0.32, 0.39], [-0.05, -0.58, 0.3], [0.25, -0.6, 0.2]]] },
});
HAIR.longWet = Object.assign({}, HAIR.long, { back: HAIR.long.back.map(p => [p[0] * 0.92, p[1] * 0.98, p[2]]) });

function jag3(line, j, up) {
  if (!j) return line; const out = [];
  for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1];
    for (let q = 0; q < j.n; q++) { const t0 = q / j.n, tm = (q + 0.5) / j.n; out.push([lerp(a[0], b[0], t0), lerp(a[1], b[1], t0), lerp(a[2], b[2], t0)]);
      const m = [lerp(a[0], b[0], tm), lerp(a[1], b[1], tm), lerp(a[2], b[2], tm)]; const d = j.d * (0.75 + 0.5 * hash1(i * 7 + q)); out.push(up ? [m[0] * (1 + d * 0.6), m[1] - d * 0.8, m[2]] : [m[0], m[1] + d, m[2] + 0.01]); } }
  out.push(line[line.length - 1]); return out;
}
function hairLoop(H) { return H.outer ? jag3(H.outer, H.ojag, true).concat(jag3(H.line, H.jag)) : H.front; }
function hairBack(x, c, g, lw, C, back) {
  const H = HAIR[c.hair] || {};
  const col = C(c.hairCol), sh = C(c.hairSh || dk(c.hairCol, 0.4));
  if (H.blob) {
    const b = H.blob, R = rng(b.seed), pts = [];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, kk = 1 + (i % 2 ? 0.045 : -0.02) + (R() - 0.5) * 0.05; pts.push([b.cx + Math.cos(a) * b.rx * kk, b.cy + Math.sin(a) * b.ry * kk, b.z]); }
    fpath(x, g, pts, true, 0.5); ink(x, col, lw, PL);
    return;
  }
  if (H.bun) { const p = g.R(H.bun[0], H.bun[1], H.bun[2]); circle(x, p[0], p[1], H.bun[3]); ink(x, col, lw, PL); }
  if (H.buns) for (const s of [-1, 1]) { const p = g.R(s * 0.3, -0.55, -0.05); circle(x, p[0], p[1], 0.17); ink(x, col, lw, PL); }
  if (H.back) { fpath(x, g, H.back, true, 0.45); ink(x, col, lw, PL); if (back) { x.save(); fpath(x, g, H.back, true, 0.45); x.clip(); x.fillStyle = sh; x.globalAlpha = 0.6; ell(x, 0.25, 0.2, 0.4, 0.8); x.fill(); x.restore(); } }
}
function hairFront(x, c, g, lw, C, shadow) {
  const H = HAIR[c.hair] || {};
  const col = C(c.hairCol), sh = C(c.hairSh || dk(c.hairCol, 0.4)), hi = C(c.hairHi || lt(c.hairCol, 0.25));
  if (H.blob) { // afro: hairline arc + curl texture
    const b = H.blob, pts = [];
    for (let i = 0; i <= 14; i++) { const a = PI + (i / 14) * PI, kk = 1 + (i % 2 ? 0.04 : -0.02); pts.push([b.cx + Math.cos(a) * b.rx * kk * 0.98, b.cy + Math.sin(a) * b.ry * kk, 0.02]); }
    pts.push([0.4, 0.08, 0.2], [0.41, -0.2, 0.3], [0.22, -0.33, 0.39], [0, -0.36, 0.42], [-0.22, -0.33, 0.39], [-0.41, -0.2, 0.3], [-0.4, 0.08, 0.2]);
    fpath(x, g, pts, true, 0.45); ink(x, col, lw, PL);
    x.save(); fpath(x, g, pts, true, 0.45); x.clip();
    if (shadow) { x.fillStyle = sh; x.globalAlpha = 0.85; x.beginPath(); smooth(x, shadow, true, 0.2); x.fill(); x.globalAlpha = 1; }
    x.restore();
    const R2 = rng(77); x.lineWidth = lw * 0.55;
    for (let i = 0; i < 34; i++) { const a = R2.r(PI * 1.02, TAU * 0.99), rr = R2.r(0.55, 0.97); const p = g.R(b.cx + Math.cos(a) * b.rx * rr, b.cy + Math.sin(a) * b.ry * rr, 0.1); x.strokeStyle = i % 3 ? C(dk(c.hairCol, 0.35)) : hi; x.beginPath(); x.arc(p[0], p[1], 0.035, R2.r(0, 3), R2.r(3.5, 5.5)); x.stroke(); }
    return;
  }
  if (H.tufts) { // side tufts above the ears (old men)
    for (const s of [-1, 1]) { const pts = [[s * 0.41, 0.06, -0.02], [s * 0.45, -0.1, -0.04], [s * 0.4, -0.24, 0.02], [s * 0.36, -0.08, 0.08]]; const n = g.R(s, 0, -0.2); if (n[2] < -0.75) continue; fpath(x, g, pts, true, 0.5); ink(x, col, lw * 0.8, PL); }
  }
  if (H.comb) { x.strokeStyle = C(c.hairSh); x.lineWidth = lw * 0.6; for (let k = 0; k < 4; k++) { x.beginPath(); fpath(x, g, [[-0.36, -0.32 - k * 0.05, 0.25 - k * 0.05], [0, -0.42 - k * 0.04, 0.32 - k * 0.09], [0.36, -0.33 - k * 0.05, 0.24 - k * 0.05]], false, 0.5); x.stroke(); } }
  if (H.knot) { // topknot: a white tuft tied on the crown
    const p = g.R(0, -0.47, -0.06), q = g.R(0, -0.72, -0.12);
    x.save(); x.translate(p[0], p[1]); x.rotate(Math.atan2(q[0] - p[0], -(q[1] - p[1])));
    x.beginPath(); x.moveTo(-0.05, 0); x.bezierCurveTo(-0.1, -0.12, -0.08, -0.26, 0, -0.3); x.bezierCurveTo(0.08, -0.26, 0.1, -0.12, 0.05, 0); x.closePath(); ink(x, col, lw * 0.8, PL);
    x.fillStyle = C(c.hairSh); x.beginPath(); x.moveTo(0.02, -0.02); x.bezierCurveTo(0.07, -0.12, 0.06, -0.22, 0.0, -0.28); x.bezierCurveTo(0.04, -0.2, 0.03, -0.1, -0.01, -0.02); x.fill();
    rrect(x, -0.055, -0.05, 0.11, 0.05, 0.02); ink(x, C('#6a6c80'), lw * 0.6, PL);
    x.restore();
  }
  const FL = hairLoop(H), ten = H.jag || H.ojag ? 0.28 : 0.42;
  if (FL) {
    fpath(x, g, FL, true, ten); ink(x, col, lw, PL);
    x.save(); fpath(x, g, FL, true, ten); x.clip();
    if (shadow) { x.fillStyle = sh; x.beginPath(); smooth(x, shadow, true, 0.2); x.fill(); }
    x.fillStyle = hi; x.globalAlpha = 0.55; const hp = g.R(-0.12, -0.5, 0.3); ell(x, hp[0], hp[1], 0.16, 0.035, -0.35); x.fill(); x.globalAlpha = 1;
    if (H.hat) { x.fillStyle = C(c.hairSh); x.beginPath(); fpath(x, g, [[-0.48, -0.06, 0.12], [-0.47, -0.2, 0.2], [0, -0.33, 0.46], [0.47, -0.2, 0.2], [0.48, -0.06, 0.12], [0, -0.21, 0.46]], true, 0.4); x.fill(); }
    x.restore();
    if (H.hat) { x.lineWidth = lw * 0.5; x.strokeStyle = C(dk(c.hairCol, 0.45)); for (let k = -4; k <= 4; k++) { x.beginPath(); fpath(x, g, [[k * 0.09, -0.3, 0.44 - Math.abs(k) * 0.02], [k * 0.1, -0.14, 0.45 - Math.abs(k) * 0.02]], false); x.stroke(); } }
    if (H.strands) { x.strokeStyle = C(dk(c.hairCol, 0.45)); x.lineWidth = lw * 0.55; for (const s of H.strands) { x.beginPath(); fpath(x, g, s, false, 0.5); x.stroke(); } }
    if (H.hat) { const p = g.R(0, -0.74, 0.12); circle(x, p[0], p[1], 0.1); ink(x, col, lw * 0.8, PL); }
  }
}
// beanie: the front shape uses the hat colour
function hairColFor(c) { return c.hair === 'beanie' && c.hat ? Object.assign({}, c, { hairCol: c.hat, hairSh: c.hatSh, hairHi: lt(c.hat, 0.25) }) : c; }

function drawEye(x, c, g, s, h, lw, C) {
  const hd = g.hd, e = h.expr, t = h.t || 0;
  const P = g.R(s * (g.w * 0.45), 0, 0.38), N = g.R(s * 0.38, 0, 0.92);
  const face = clamp(N[2], 0, 1); if (face < 0.12) return;
  const sx = Math.pow(face, 0.7) * (hd.kid ? 1.15 : 1), big = hd.kid ? 1.12 : 1;
  const seed = (c.skin.charCodeAt(2) * 0.137 + c.skin.charCodeAt(4) * 0.071) % 3.7;
  const blink = h.eyesClosed || e === 'sleep' || e === 'laugh' || (h.blink !== false && ((t + seed) % 3.7) < 0.09);
  x.save(); x.translate(P[0], P[1]); x.scale(s * sx, 1); // +x = outward (away from the nose)
  const ew = 0.1 * big, eh = (e === 'shock' ? 0.085 : 0.058) * big, lids = (e === 'shock' ? 0 : hd.lids || 0.2) + (e === 'tired' ? 0.3 : 0);
  const inr = e === 'worried' || e === 'sad' || e === 'cry' ? -0.022 : e === 'angry' ? 0.02 : 0;
  x.lineCap = 'round'; x.lineJoin = 'round';
  if (blink) {
    x.beginPath(); x.moveTo(-ew, 0.0); x.quadraticCurveTo(0, e === 'laugh' ? -0.04 : 0.035, ew, -0.005); x.lineWidth = lw * 1.2; x.strokeStyle = PL; x.stroke();
    if (hd.lash) { x.beginPath(); x.moveTo(ew * 0.9, -0.004); x.lineTo(ew * 1.25, -0.02); x.stroke(); }
  } else {
    const alm = () => { x.beginPath(); x.moveTo(-ew, 0.012 + inr * 0.3); x.bezierCurveTo(-ew * 0.5, -eh * 1.25 + inr, ew * 0.45, -eh * 1.2, ew, -0.008); x.bezierCurveTo(ew * 0.5, eh * 0.95, -ew * 0.5, eh * 0.95, -ew, 0.012 + inr * 0.3); x.closePath(); };
    alm(); x.fillStyle = C('#f4efe8'); x.fill();
    x.save(); alm(); x.clip();
    const lk = (h.look || 0) * 0.035 * s;
    const ir = (e === 'shock' ? 0.04 : 0.05) * big;
    circle(x, lk, 0.004, ir); x.fillStyle = C(c.eyes); x.fill();
    circle(x, lk, 0.004, ir * 0.72); x.fillStyle = C(dk(c.eyes, 0.35)); x.fill();
    circle(x, lk, 0.004, ir * 0.42); x.fillStyle = '#0e0a0c'; x.fill();
    circle(x, lk + 0.018 * s, -0.016, ir * 0.26); x.fillStyle = '#ffffff'; x.fill();
    x.fillStyle = 'rgba(40,20,40,0.28)'; x.fillRect(-ew, -eh * 1.4, ew * 2, eh * 0.7);
    if (lids > 0.05) { x.fillStyle = C(c.skin); x.beginPath(); x.moveTo(-ew * 1.2, -eh * 1.6); x.lineTo(ew * 1.2, -eh * 1.6); x.lineTo(ew * 1.2, -eh * 1.6 + lids * eh * 1.9); x.quadraticCurveTo(0, -eh * 1.15 + lids * eh * 1.9, -ew * 1.2, -eh * 1.2 + lids * eh * 1.6 + inr); x.closePath(); x.fill(); }
    x.restore();
    const ly = lids > 0.05 ? lids * eh * 1.55 : 0;
    x.beginPath(); x.moveTo(-ew * 1.02, 0.01 + inr * 0.3); x.bezierCurveTo(-ew * 0.5, -eh * 1.25 + inr + ly, ew * 0.45, -eh * 1.2 + ly, ew * 1.08, -0.004 + ly * 0.4);
    x.lineWidth = lw * 1.35; x.strokeStyle = PL; x.stroke();
    if (hd.lash) { x.beginPath(); x.moveTo(ew * 0.95, -0.006 + ly * 0.4); x.lineTo(ew * 1.3, -0.035 + ly * 0.4); x.lineWidth = lw; x.stroke(); }
    x.beginPath(); x.moveTo(-ew * 0.2, eh * 0.75); x.quadraticCurveTo(ew * 0.55, eh * 0.78, ew * 0.98, 0.0); x.lineWidth = lw * 0.55; x.strokeStyle = C(dk(c.skinSh, 0.35)); x.stroke();
    x.beginPath(); x.moveTo(-ew * 0.6, -eh * 1.45 + inr); x.quadraticCurveTo(ew * 0.1, -eh * 2.05, ew * 0.85, -eh * 1.0); x.lineWidth = lw * 0.5; x.stroke();
  }
  if (hd.bags || c.old) {
    x.strokeStyle = C(dk(c.skinSh, 0.25)); x.lineWidth = lw * 0.5; x.beginPath(); x.moveTo(-ew * 0.7, eh * 1.6); x.quadraticCurveTo(0, eh * 2.5, ew * 0.9, eh * 1.2); x.stroke();
    if (hd.wrinkles) for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(ew * 1.3, -0.02 + k * 0.03); x.lineTo(ew * 1.75, -0.04 + k * 0.045); x.stroke(); }
  }
  if (e === 'cry') { x.fillStyle = 'rgba(170,210,255,0.85)'; x.beginPath(); x.moveTo(-0.01, 0.05); x.quadraticCurveTo(-0.04, 0.26, 0.005, 0.32); x.quadraticCurveTo(0.04, 0.26, 0.015, 0.05); x.fill(); }
  x.restore();
}
function drawBrow(x, c, g, s, h, lw, C) {
  const e = h.expr, st = c.brows || 'thin';
  const N = g.R(s * 0.35, -0.3, 0.9); const face = clamp(N[2], 0, 1); if (face < 0.1 && st !== 'wing') return;
  const lift = e === 'shock' ? -0.045 : e === 'worried' || e === 'sad' || e === 'cry' ? -0.012 : 0;
  const inn = e === 'worried' || e === 'sad' || e === 'cry' ? -0.035 : e === 'angry' || e === 'determined' ? 0.03 : e === 'smug' ? (s > 0 ? -0.02 : 0.015) : 0;
  const by = -0.115 + lift;
  if (st === 'wing') { // big white swept brows: start near the nose, arch up, sweep out and hang past the temple
    const pts = [[s * 0.05, by + 0.07 + inn, 0.45], [s * 0.1, by - 0.08 + inn * 0.7, 0.44], [s * 0.24, by - 0.15, 0.39], [s * 0.38, by - 0.1, 0.3], [s * 0.47, by + 0.06, 0.16], [s * 0.47, by + 0.2, 0.1], [s * 0.42, by + 0.24, 0.16], [s * 0.39, by + 0.08, 0.27], [s * 0.3, by - 0.02, 0.36], [s * 0.19, by - 0.03, 0.41], [s * 0.12, by + 0.01 + inn * 0.7, 0.44], [s * 0.09, by + 0.08 + inn, 0.45]];
    fpath(x, g, pts, true, 0.4); ink(x, C(c.browCol), lw * 0.9, PL);
    x.save(); fpath(x, g, pts, true, 0.4); x.clip();
    x.fillStyle = C(c.browSh); x.beginPath(); fpath(x, g, [[s * 0.07, by + 0.02 + inn, 0.45], [s * 0.14, by - 0.05, 0.43], [s * 0.26, by - 0.08, 0.38], [s * 0.38, by - 0.03, 0.29], [s * 0.45, by + 0.1, 0.16], [s * 0.44, by + 0.3, 0.12], [s * 0.3, by + 0.3, 0.36], [s * 0.05, by + 0.3, 0.45]], true, 0.3); x.fill();
    x.restore();
    for (let k = 0; k < 5; k++) { const a = g.R(s * (0.1 + k * 0.07), by - 0.06 + Math.abs(k - 1.5) * 0.012, 0.42 - k * 0.04), b = g.R(s * (0.16 + k * 0.07), by - 0.01 + k * 0.02, 0.4 - k * 0.05); line(x, a[0], a[1], b[0], b[1], lw * 0.45, C(c.browSh)); }
    return;
  }
  const thick = st === 'thick' ? 0.04 : 0.024;
  const A = g.R(s * 0.06, by + 0.02 + inn, 0.44), M = g.R(s * 0.17, by - 0.03 + inn * 0.4, 0.42), B = g.R(s * 0.3, by - 0.005, 0.33);
  x.beginPath(); x.moveTo(A[0], A[1] - thick * 0.5); x.quadraticCurveTo(M[0], M[1] - thick * 0.9, B[0], B[1]); x.quadraticCurveTo(M[0], M[1] + thick * 0.4, A[0], A[1] + thick * 0.5); x.closePath();
  x.fillStyle = C(c.browCol); x.fill(); x.lineWidth = lw * 0.35; x.strokeStyle = PL; x.stroke();
}
function drawNose(x, c, g, lw, C, ss) {
  const hd = g.hd, nt = hd.nose || 'soft', L = g.L;
  const tipZ = nt === 'bulb' || nt === 'red' ? 0.53 : 0.5, ty = 0.2 * L;
  const col = C(dk(c.skinSh, 0.35));
  x.lineCap = 'round'; x.lineJoin = 'round';
  if (nt !== 'small') { const a = g.R(ss * 0.035, -0.04, 0.44), b = g.R(ss * 0.05, ty - 0.05, 0.48); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], (a[1] + b[1]) / 2, b[0], b[1]); x.lineWidth = lw * 0.6; x.strokeStyle = col; x.stroke(); }
  if (nt === 'bulb' || nt === 'red') {
    const p = g.R(0, ty - 0.01, tipZ); ell(x, p[0], p[1], 0.065, 0.055); x.lineWidth = lw * 0.6; x.strokeStyle = col; if (nt === 'red') { x.fillStyle = C(mix(c.skin, '#d0605a', 0.45)); x.fill(); } x.stroke();
    const hp = g.R(-0.02, ty - 0.04, tipZ); circle(x, hp[0], hp[1], 0.014); x.fillStyle = C(lt(c.skin, 0.6)); x.fill();
  }
  const wing = nt === 'broad' ? 0.085 : nt === 'small' ? 0.04 : 0.065;
  for (const s of [-1, 1]) { const a = g.R(s * wing * 0.5, ty + 0.025, tipZ - 0.06), b = g.R(s * wing, ty + 0.0, 0.43), m = g.R(s * wing * 1.05, ty + 0.035, 0.44); const n = g.R(s * 0.6, 0, 0.8); if (n[2] < 0.05) continue; x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(m[0], m[1], b[0], b[1]); x.lineWidth = lw * (s === ss ? 0.75 : 0.5); x.strokeStyle = col; x.stroke(); }
}
function drawMouth(x, c, g, h, lw, C) {
  const e = h.expr, t = h.t || 0, hd = g.hd, L = g.L;
  const my = 0.325 * L, mw = (c.fem ? 0.088 : 0.1) * (hd.kid ? 0.85 : 1);
  const Pm = (X, Y, Z) => { const p = g.R(X, Y, Z); return [p[0], p[1]]; };
  const talk = (e === 'talk' || h.talk) ? Math.max(0, Math.sin(t * 12.5)) * 0.05 * (h.talk || 1) + 0.008 : 0;
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = PL;
  const lipC = C(c.lip || dk(c.skin, 0.3));
  if (e === 'laugh' || e === 'grin' || e === 'shock' || talk > 0.015) {
    const open = e === 'laugh' ? 0.11 : e === 'grin' ? 0.05 : e === 'shock' ? 0.09 : talk;
    const wk = e === 'shock' ? 0.55 : e === 'grin' ? 1.25 : 1.05, up = e === 'laugh' || e === 'grin' ? -0.025 : 0;
    const L0 = Pm(-mw * wk, my + up, 0.4), R0 = Pm(mw * wk, my + up, 0.4), T = Pm(0, my - 0.01, 0.45), B = Pm(0, my + open, 0.44);
    const mp = () => { x.beginPath(); x.moveTo(L0[0], L0[1]); x.quadraticCurveTo(T[0], T[1] - 0.01, R0[0], R0[1]); x.quadraticCurveTo(B[0] + (R0[0] - B[0]) * 0.4, B[1] + 0.02, B[0], B[1] + 0.01); x.quadraticCurveTo(B[0] - (B[0] - L0[0]) * 0.6, B[1] + 0.02, L0[0], L0[1]); x.closePath(); };
    mp(); x.fillStyle = C('#3c1a22'); x.fill();
    x.save(); mp(); x.clip();
    if (e !== 'shock') { x.fillStyle = '#f4f0ea'; x.fillRect(L0[0] - 0.05, T[1] - 0.05, R0[0] - L0[0] + 0.1, 0.05 + Math.min(0.035, open * 0.45)); for (let k = -2; k <= 2; k++) { const q = Pm(k * mw * 0.32, my, 0.44); line(x, q[0], T[1] - 0.02, q[0], T[1] + Math.min(0.035, open * 0.45), lw * 0.3, 'rgba(80,60,70,0.5)'); } }
    x.fillStyle = C('#a0505a'); ell(x, B[0], B[1] + 0.005, mw * 0.55, open * 0.35); x.fill();
    x.restore();
    mp(); x.lineWidth = lw * 0.9; x.strokeStyle = PL; x.stroke();
  } else {
    let lY = 0, rY = 0, mY = 0.006;
    if (e === 'smile') { lY = rY = -0.022; mY = 0.016; }
    if (e === 'smug') { lY = -0.004; rY = -0.032; mY = 0.008; }
    if (e === 'sad' || e === 'worried' || e === 'cry') { lY = rY = 0.02; mY = -0.004; }
    if (e === 'angry' || e === 'determined') { lY = rY = 0.008; mY = -0.002; }
    const A = Pm(-mw, my + lY, 0.4), B = Pm(mw, my + rY, 0.4), M = Pm(0, my + mY, 0.445);
    x.beginPath(); x.moveTo(A[0], A[1]); x.quadraticCurveTo(M[0] * 2 - (A[0] + B[0]) / 2, M[1] * 2 - (A[1] + B[1]) / 2, B[0], B[1]);
    x.lineWidth = lw * 0.85; x.stroke();
    const ll = Pm(0, my + 0.05, 0.43);
    if (c.fem) { x.beginPath(); x.moveTo(A[0] * 0.55 + M[0] * 0.45, M[1] + 0.012); x.quadraticCurveTo(ll[0], ll[1] + 0.012, B[0] * 0.55 + M[0] * 0.45, M[1] + 0.012); x.closePath(); x.fillStyle = lipC; x.fill(); }
    x.beginPath(); x.moveTo(ll[0] - mw * 0.35, ll[1]); x.quadraticCurveTo(ll[0], ll[1] + 0.012, ll[0] + mw * 0.35, ll[1]); x.lineWidth = lw * 0.5; x.strokeStyle = C(dk(c.skinSh, 0.3)); x.stroke();
  }
  if (hd.smileLines || hd.wrinkles || e === 'laugh' || e === 'grin') {
    x.strokeStyle = C(dk(c.skinSh, 0.3)); x.lineWidth = lw * 0.55;
    for (const s of [-1, 1]) { const n = g.R(s * 0.5, 0.2, 0.8); if (n[2] < 0.1) continue; const a = Pm(s * 0.09, 0.2 * L, 0.43), m = Pm(s * 0.16, 0.27 * L, 0.38), b = Pm(s * mw * 1.25, my + 0.05, 0.38); x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(m[0], m[1], b[0], b[1]); x.stroke(); }
  }
}
function drawBeard(x, c, g, lw, C, shadow) {
  const w = g.w, L = g.L, full = c.beard === 'full';
  const outer = [[-w * 0.99, -0.02, 0.06], [-w * 0.98, 0.18, 0.08], [-g.jaw * 1.02, 0.36 * L, 0.02], [-g.jaw * 0.85, 0.5 * L, 0.16], [-0.1, (full ? 0.64 : 0.56) * L, 0.3], [0.1, (full ? 0.64 : 0.56) * L, 0.3], [g.jaw * 0.85, 0.5 * L, 0.16], [g.jaw * 1.02, 0.36 * L, 0.02], [w * 0.98, 0.18, 0.08], [w * 0.99, -0.02, 0.06]];
  const inner = full ? [[w * 0.78, 0.04, 0.24], [w * 0.62, 0.18, 0.33], [0.15, 0.25 * L, 0.43], [0.0, 0.245 * L, 0.465], [-0.15, 0.25 * L, 0.43], [-w * 0.62, 0.18, 0.33], [-w * 0.78, 0.04, 0.24]]
    : [[w * 0.86, 0.06, 0.18], [w * 0.75, 0.28, 0.25], [0.14, 0.27 * L, 0.42], [0.0, 0.265 * L, 0.46], [-0.14, 0.27 * L, 0.42], [-w * 0.75, 0.28, 0.25], [-w * 0.86, 0.06, 0.18]];
  const pts = outer.concat(inner);
  fpath(x, g, pts, true, 0.35); ink(x, C(c.beardCol), lw * 0.85, PL);
  x.save(); fpath(x, g, pts, true, 0.35); x.clip();
  if (shadow) { x.fillStyle = C(c.beardSh); x.beginPath(); smooth(x, shadow, true, 0.2); x.fill(); }
  const R = rng(9), sc = C(dk(c.beardCol, 0.45));
  for (let i = 0; i < 22; i++) { const X = R.r(-w, w), Y = R.r(0.12, 0.6); const a = g.R(X, Y * L, 0.3), b = g.R(X * 0.97, (Y + 0.06) * L, 0.3); line(x, a[0], a[1], b[0], b[1], lw * 0.45, sc); }
  x.restore();
  const m = g.R(0, 0.33 * L, 0.45); ell(x, m[0], m[1] + 0.01, 0.09, 0.035); x.fillStyle = C(c.skin); x.fill();
}
function drawEar(x, c, g, s, lw, C) {
  const k = (g.hd.ears || 1);
  const n = g.R(s * 0.9, 0, -0.3); if (n[2] < -0.7) return;
  const P = g.R(s * (g.w + 0.005), 0.03, -0.03);
  const vis = clamp(1 - Math.abs(n[2] + 0.05) * 0.5, 0.25, 1);
  x.save(); x.translate(P[0], P[1]); x.scale(s * vis, 1);
  x.beginPath(); x.moveTo(-0.01, -0.09 * k); x.bezierCurveTo(0.08 * k, -0.13 * k, 0.11 * k, 0.0, 0.07 * k, 0.07 * k); x.bezierCurveTo(0.05 * k, 0.13 * k, 0.0, 0.12 * k, -0.01, 0.08 * k); x.closePath();
  ink(x, C(c.skin), lw, PL);
  x.beginPath(); x.moveTo(0.015, -0.06 * k); x.quadraticCurveTo(0.07 * k, -0.06 * k, 0.05 * k, 0.04 * k); x.lineWidth = lw * 0.5; x.strokeStyle = C(dk(c.skinSh, 0.25)); x.stroke();
  x.restore();
}
function drawGlasses(x, c, g, lw, C) {
  const col = C('#8a7a5a'); x.strokeStyle = col; x.lineWidth = lw * 0.55;
  for (const s of [-1, 1]) {
    const N = g.R(s * 0.38, 0, 0.92); if (N[2] < 0.1) continue; const p = g.R(s * g.w * 0.45, 0.005, 0.43);
    x.save(); x.translate(p[0], p[1]); x.scale(clamp(N[2], 0.2, 1), 1); circle(x, 0, 0, 0.085); x.stroke(); x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.moveTo(-0.05, -0.06); x.lineTo(0.0, -0.07); x.lineTo(-0.06, 0.0); x.closePath(); x.fill(); x.restore();
    const e1 = g.R(s * (g.w * 0.45 + 0.085), -0.01, 0.4), e2 = g.R(s * g.w, -0.01, 0.0); if (N[2] < 0.95) line(x, e1[0], e1[1], e2[0], e2[1], lw * 0.5, col);
  }
  const b1 = g.R(-0.045, -0.01, 0.45), b2 = g.R(0.045, -0.01, 0.45); x.beginPath(); x.moveTo(b1[0], b1[1]); x.quadraticCurveTo((b1[0] + b2[0]) / 2, b1[1] - 0.025, b2[0], b2[1]); x.strokeStyle = col; x.stroke();
}
function drawHelmet(x, c, g, lw, C, back) {
  const col = C(c.helmet), sh = C(dk(c.helmet, 0.38));
  const br = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = Math.sin(a) < 0 ? 0.7 : 0.56; br.push([Math.cos(a) * r * 0.92, -0.2 - Math.sin(a) * 0.07 + (Math.sin(a) < 0 ? 0.03 : 0), Math.sin(a) * r - 0.1]); }
  fpath(x, g, br, true, 0.5); ink(x, sh, lw, PL);
  const dome = [[-0.46, -0.2, 0.05], [-0.47, -0.42, 0.08], [-0.35, -0.64, 0.1], [0, -0.72, 0.12], [0.35, -0.64, 0.1], [0.47, -0.42, 0.08], [0.46, -0.2, 0.05], [0.3, -0.25, 0.38], [0, -0.26, 0.46], [-0.3, -0.25, 0.38]];
  fpath(x, g, dome, true, 0.45); ink(x, col, lw, PL);
  x.save(); fpath(x, g, dome, true, 0.45); x.clip();
  x.fillStyle = sh; const p = g.R(0.35, -0.4, 0.2); ell(x, p[0], p[1], 0.3, 0.45); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.35)'; const q = g.R(-0.18, -0.6, 0.3); ell(x, q[0], q[1], 0.12, 0.04, -0.4); x.fill();
  x.restore();
  x.beginPath(); fpath(x, g, [[0, -0.18, 0.47], [0, -0.55, 0.38], [0, -0.78, 0.12]], false, 0.5); x.lineWidth = lw * 0.7; x.strokeStyle = PL; x.stroke();
  if (!back) {
    const sp = g.R(0, -0.32, 0.46), n = g.R(0, 0, 1);
    if (n[2] > 0.2) { x.save(); x.translate(sp[0], sp[1]); x.scale(clamp(n[2], 0.3, 1), 1); x.beginPath(); x.moveTo(-0.08, -0.08); x.lineTo(0.08, -0.08); x.lineTo(0.07, 0.04); x.lineTo(0, 0.1); x.lineTo(-0.07, 0.04); x.closePath(); ink(x, C('#e9e2c8'), lw * 0.6, PL); x.fillStyle = C('#2a2a32'); x.font = 'bold 0.07px Oswald, Arial'; x.textAlign = 'center'; x.fillText('7', 0, 0.025); x.restore(); }
  }
}

// h: {yaw, pitch, back, expr, t, lw, C, talk, eyesClosed, look, light, noHelmet}
function drawPersonHead(x, c, h) {
  const C = h.C || (v => v), lw = h.lw || 0.03, yaw = clamp(h.yaw || 0, -1, 1), back = !!h.back;
  const g = headRig(c, back ? 0 : yaw, h.pitch || 0);
  const lightX = h.light != null ? h.light : -1;
  const ch = hairColFor(c);
  x.lineJoin = 'round'; x.lineCap = 'round';
  if (back) {
    const H = HAIR[ch.hair] || {};
    const o = headOutline(g);
    smooth(x, o, true, 0.5); ink(x, C(c.skin), lw, PL);
    x.save(); smooth(x, o, true, 0.5); x.clip(); x.fillStyle = C(c.skinSh); ell(x, -lightX * 0.32, 0.1, 0.35, 0.8); x.fill(); x.restore();
    for (const s of [-1, 1]) { x.save(); x.translate(s * (g.w + 0.01), 0.03); x.scale(s, 1); x.beginPath(); x.moveTo(-0.01, -0.09); x.bezierCurveTo(0.08, -0.13, 0.11, 0.0, 0.07, 0.07); x.bezierCurveTo(0.05, 0.13, 0.0, 0.12, -0.01, 0.08); x.closePath(); ink(x, C(c.skin), lw, PL); x.restore(); }
    if (H.back) { const gb = headRig(c, 0, h.pitch || 0); const bk = H.back.map(p => [p[0], p[1], -p[2]]); fpath(x, gb, bk, true, 0.45); ink(x, C(ch.hairCol), lw, PL); if (H.front) { const fb = H.front.map(p => [p[0], Math.min(p[1], 0.2), -p[2]]); } }
    if (H.blob || H.bun || H.buns) hairBack(x, ch, g, lw, C, true);
    if (H.knot || H.tufts) hairFront(x, ch, g, lw, C, null);
    if (c.helmet && !h.noHelmet) drawHelmet(x, c, g, lw, C, true);
    return;
  }
  if (!(c.helmet && !h.noHelmet) || (HAIR[ch.hair] || {}).outer === HAIR.long.outer) hairBack(x, ch, g, lw, C, false);
  for (const s of [-1, 1]) drawEar(x, c, g, s, lw, C);
  const out = headOutline(g);
  smooth(x, out, true, 0.5); ink(x, C(c.skin), lw * 1.05, PL);
  const shp = shadePoly(g, lightX);
  const ss = lightX < 0 ? 1 : -1; // shadow side in head-local x
  x.save(); smooth(x, out, true, 0.5); x.clip();
  if (shp) { x.fillStyle = C(c.skinSh); x.beginPath(); smooth(x, shp, true, 0.2); x.fill(); }
  x.fillStyle = C(c.skinSh);
  { const a = g.R(ss * 0.02, -0.02, 0.45), b = g.R(ss * 0.02, 0.2 * g.L, 0.5), d = g.R(ss * 0.1, 0.23 * g.L, 0.42), e = g.R(ss * 0.15, 0.1, 0.38); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(d[0], d[1]); x.lineTo(e[0], e[1]); x.closePath(); x.globalAlpha = 0.85; x.fill(); x.globalAlpha = 1; }
  { const p = g.R(0, 0.25 * g.L, 0.46); ell(x, p[0] + ss * 0.02, p[1], 0.06, 0.018); x.fill(); }
  { const p = g.R(ss * 0.03, 0.4 * g.L, 0.42); ell(x, p[0], p[1], 0.045, 0.012); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; }
  x.fillStyle = rgba(mix(c.skin, '#ff8a80', 0.5), c.fem || g.hd.kid ? 0.32 : 0.14);
  for (const s of [-1, 1]) { const n = g.R(s * 0.6, 0.1, 0.8); if (n[2] < 0.15) continue; const p = g.R(s * g.w * 0.55, 0.16, 0.36); ell(x, p[0], p[1], 0.07 * clamp(n[2], 0.3, 1), 0.04); x.fill(); }
  if (g.hd.wrinkles) { x.strokeStyle = C(dk(c.skinSh, 0.3)); x.lineWidth = lw * 0.5; for (let k = 0; k < 3; k++) { x.beginPath(); fpath(x, g, [[-0.2 + k * 0.02, -0.27 - k * 0.055, 0.4], [-0.06, -0.29 - k * 0.055, 0.42], [0.06, -0.265 - k * 0.055, 0.42], [0.2 - k * 0.02, -0.285 - k * 0.055, 0.4]], false, 0.5); x.stroke(); } }
  if (g.hd.freckles) { x.fillStyle = C(dk(c.skinSh, 0.1)); const R = rng(3); for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, n = g.R(s * 0.5, 0.1, 0.85); if (n[2] < 0.15) continue; const p = g.R(s * R.r(0.08, 0.27), R.r(0.06, 0.2), 0.42); circle(x, p[0], p[1], 0.008); x.fill(); } }
  x.restore();
  if (c.beard) drawBeard(x, c, g, lw, C, shp);
  for (const s of [-1, 1]) drawEye(x, c, g, s, h, lw, C);
  for (const s of [-1, 1]) drawBrow(x, c, g, s, h, lw, C);
  drawNose(x, c, g, lw, C, ss);
  drawMouth(x, c, g, h, lw, C);
  if (c.glasses) drawGlasses(x, c, g, lw, C);
  const helm = c.helmet && !h.noHelmet;
  if (!helm) hairFront(x, ch, g, lw, C, shp);
  else if (HAIR[ch.hair] && HAIR[ch.hair].line) { x.save(); x.beginPath(); x.rect(-2, -0.24, 4, 2); x.clip(); hairFront(x, ch, g, lw, C, shp); x.restore(); }
  if (helm) drawHelmet(x, c, g, lw, C, false);
}

// ---------------------------------------------------------------------------------------------
// BODY
// ---------------------------------------------------------------------------------------------
function shadeFill(x, path, base, sh, dx, dy, lw) {
  path(); x.fillStyle = sh; x.fill();
  x.save(); path(); x.clip(); x.translate(dx, dy); path(); x.fillStyle = base; x.fill(); x.restore();
  path(); x.lineWidth = lw; x.strokeStyle = PL; x.lineJoin = 'round'; x.stroke();
}
function drawHandP(x, kind, side, sz, col, sh, lw) {
  // hand space: +y along the forearm (toward the fingertips), thumb toward +x for side = +1
  x.lineJoin = 'round'; x.lineCap = 'round';
  const w = 0.165 * sz, L = 0.52 * sz;
  if (kind === 'fist' || kind === 'hold') {
    rrect(x, -w, -0.02, w * 2, L * 0.85, w * 0.55); ink(x, col, lw, PL);
    x.strokeStyle = sh; x.lineWidth = lw * 0.5; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(-w + (k * w * 2) / 4, L * 0.55); x.lineTo(-w + (k * w * 2) / 4, L * 0.8); x.stroke(); }
    ell(x, side * w * 0.95, L * 0.32, w * 0.42, w * 0.7, side * 0.3); ink(x, col, lw * 0.8, PL);
  } else if (kind === 'point') {
    rrect(x, -w, -0.02, w * 2, L * 0.75, w * 0.55); ink(x, col, lw, PL);
    capsule(x, [[-side * w * 0.55, L * 0.6], [-side * w * 0.6, L * 1.35]], [w * 0.36, w * 0.3]); ink(x, col, lw * 0.85, PL);
  } else if (kind === 'open' || kind === 'flat') {
    const sp = kind === 'open' ? 0.22 : 0.05;
    rrect(x, -w, -0.02, w * 2, L * 0.6, w * 0.45); ink(x, col, lw, PL);
    for (let k = 0; k < 4; k++) { const fx = -w * 0.75 + k * w * 0.5, a = (k - 1.5) * sp; capsule(x, [[fx, L * 0.5], [fx + Math.sin(a) * L * 0.55, L * 0.5 + Math.cos(a) * L * (0.5 - Math.abs(k - 1.5) * 0.06)]], [w * 0.25, w * 0.2]); ink(x, col, lw * 0.75, PL); }
    capsule(x, [[side * w * 0.85, L * 0.15], [side * (w * 1.4 + sp * 0.1), L * 0.5]], [w * 0.3, w * 0.22]); ink(x, col, lw * 0.8, PL);
  } else {
    x.beginPath(); x.moveTo(-w, 0); x.lineTo(w, 0); x.quadraticCurveTo(w * 1.1, L * 0.7, w * 0.5, L * 1.0); x.quadraticCurveTo(0, L * 1.08, -w * 0.6, L * 0.92); x.quadraticCurveTo(-w * 1.1, L * 0.6, -w, 0); x.closePath(); ink(x, col, lw, PL);
    x.strokeStyle = sh; x.lineWidth = lw * 0.5; x.beginPath(); x.moveTo(-w * 0.2, L * 0.6); x.lineTo(-w * 0.1, L * 0.95); x.moveTo(w * 0.3, L * 0.55); x.lineTo(w * 0.35, L * 0.92); x.stroke();
    capsule(x, [[side * w * 0.8, L * 0.15], [side * w * 0.95, L * 0.62]], [w * 0.3, w * 0.24]); ink(x, col, lw * 0.8, PL);
  }
}

// o: {x,y,s, who, pose, yaw, view:'front'|'back', expr, t, tint, tintA, talk, eyesClosed, flip, prop, light, helmet:false, headYaw}
function drawPerson(x, o) {
  const c = typeof o.who === 'string' ? CAST[o.who] : o.who;
  if (!c) return;
  const N = c.N || 7.4, k = (N - 1) / 6.4, unitsPerHu = (9 * (c.h || 1)) / N;
  const s = (o.s || 50) * unitsPerHu, t = o.t || 0; // s: pixels per head unit
  const P = Object.assign({}, PPOSE.stand, typeof o.pose === 'string' ? PPOSE[o.pose] : o.pose || {});
  const back = o.view === 'back';
  const C = cc => (o.tintA ? mix(cc, o.tint || '#2a2050', o.tintA) : cc);
  const lw = clamp(0.042 * s, 1.5, 7) / s;
  const yaw = clamp(o.yaw || 0, -1, 1), ay = Math.abs(yaw);
  const light = o.light != null ? o.light : -1, shDir = light < 0 ? 1 : -1;
  const bw = (c.build || 1) * (1 - ay * 0.3);
  const fem = !!c.fem, top = c.top || {}, bot = c.bottom || { type: 'pants', col: '#444', sh: '#333' };
  const chinY = -(N - 1), shY = chinY + 0.55 * k, shW = (fem ? 0.8 : 0.92) * bw, hipY = chinY + 2.75 * k, hipX = (fem ? 0.4 : 0.36) * bw;
  const waistY = chinY + 2.0 * k, TH = 1.78 * k, SH = 1.72 * k, UA = 1.3 * k, FA = 1.12 * k, footH = 0.15 * k;
  const leg = (side, a) => { const hip = [side * hipX, hipY], a1 = a[0], a2 = a[0] + a[1], k1 = a[2] || 1, k2 = a[3] || 1; const knee = [hip[0] + Math.sin(a1) * TH * k1, hip[1] + Math.cos(a1) * TH * k1]; const ank = [knee[0] + Math.sin(a2) * SH * k2, knee[1] + Math.cos(a2) * SH * k2]; return { hip, knee, ank, a2 }; };
  const LL = leg(-1, P.legL), LR = leg(1, P.legR);
  x.save(); x.translate(o.x, o.y); if (o.flip) x.scale(-1, 1); x.scale(s, s); if (o.rot) x.rotate(o.rot);
  if (o.ground !== false && !o.rot) x.translate(0, -(Math.max(LL.ank[1], LR.ank[1]) + footH));
  x.lineJoin = 'round'; x.lineCap = 'round';
  const skin = C(c.skin), skinSh = C(c.skinSh);
  const lean = P.lean || 0;
  const headOpts = { yaw: o.headYaw != null ? o.headYaw : yaw, back, expr: o.expr || 'neutral', t, lw, C, talk: o.talk || 0, eyesClosed: o.eyesClosed, look: o.look || 0, pitch: o.pitch || 0, light, noHelmet: o.helmet === false };
  const longCoat = ['knee', 'shin', 'ankle'].includes(top.len);

  // ---- legs
  const pantsCol = C(bot.col || '#444'), pantsSh = C(bot.sh || dk(bot.col || '#444', 0.3));
  const drawLeg = (L) => {
    const sideSh = shDir * 0.09;
    x.save(); x.translate(L.ank[0], L.ank[1]);
    const fd = back ? 0 : yaw;
    if (c.shoes === 'sandal' || c.feet === 'bare' || !c.shoes) {
      x.beginPath(); x.moveTo(-0.11, -0.05); x.quadraticCurveTo(-0.15 + fd * 0.1, 0.16, fd * 0.12, 0.17); x.quadraticCurveTo(0.16 + fd * 0.12, 0.16, 0.11, -0.05); x.closePath(); ink(x, skin, lw, PL);
      for (let q = -1; q <= 1; q++) line(x, q * 0.045 + fd * 0.1, 0.1, q * 0.05 + fd * 0.1, 0.16, lw * 0.45, skinSh);
      if (c.shoes === 'sandal') line(x, -0.11, 0.02, 0.11, 0.06, lw * 1.2, C('#6a4a2a'));
    } else {
      x.beginPath(); x.moveTo(-0.16, -0.08); x.quadraticCurveTo(-0.22 + fd * 0.16, 0.17, fd * 0.22, 0.18); x.quadraticCurveTo(0.24 + fd * 0.2, 0.17, 0.16, -0.08); x.closePath(); ink(x, C(c.shoes), lw, PL);
      x.fillStyle = C(lt(c.shoes, 0.55)); x.fillRect(-0.2 + fd * 0.14, 0.135, 0.42, 0.04);
    }
    x.restore();
    if (bot.type === 'none' || (c.feet === 'bare' && longCoat && bot.type !== 'pants')) { const pts = [L.hip, L.knee, L.ank], ws = [0.44 * bw, 0.3, 0.2]; shadeFill(x, () => capsule(x, pts, ws), skin, skinSh, -sideSh * 1.5, 0, lw); }
    if (bot.type === 'pants') {
      const end = [L.ank[0], L.ank[1] - 0.04];
      const pts = [[L.hip[0] * 0.7, hipY - 0.35 * k], L.hip, L.knee, end];
      const wd = bot.bands ? [0.56, 0.52, 0.4, 0.36] : fem ? [0.5, 0.46, 0.32, 0.27] : [0.52, 0.48, 0.34, 0.3];
      const ws = wd.map((v, i) => v * (i < 2 ? bw : 1));
      shadeFill(x, () => capsule(x, pts, ws), pantsCol, pantsSh, -sideSh * 2.4, 0, lw);
      const fc = C(dk(bot.col, 0.42));
      x.strokeStyle = fc; x.lineWidth = lw * 0.5;
      x.beginPath(); x.moveTo(L.knee[0] - 0.08, L.knee[1] - 0.05); x.quadraticCurveTo(L.knee[0], L.knee[1] + 0.04, L.knee[0] + 0.1, L.knee[1] - 0.02); x.stroke();
      x.beginPath(); x.moveTo(end[0] - 0.1, end[1] - 0.25); x.quadraticCurveTo(end[0], end[1] - 0.18, end[0] + 0.12, end[1] - 0.24); x.stroke();
      if (bot.bands) { x.save(); capsule(x, pts, ws); x.clip(); for (const yy of [L.ank[1] - 0.45, L.ank[1] - 0.3]) { x.fillStyle = C('#d6d6cc'); x.fillRect(L.ank[0] - 0.5, yy, 1, 0.08); x.fillStyle = C('#c7d94a'); x.fillRect(L.ank[0] - 0.5, yy + 0.08, 1, 0.03); } x.restore(); }
    }
  };
  if (back) { drawLeg(LR); drawLeg(LL); } else { drawLeg(LL); drawLeg(LR); }
  if (bot.type === 'pants') { x.beginPath(); x.moveTo(-0.62 * bw, hipY - 0.45 * k); x.lineTo(0.62 * bw, hipY - 0.45 * k); x.lineTo(0.5 * bw, hipY + 0.32 * k); x.lineTo(0, hipY + 0.42 * k); x.lineTo(-0.5 * bw, hipY + 0.32 * k); x.closePath(); x.fillStyle = pantsCol; x.fill(); }

  // ---- upper body (leans around the hips)
  x.save(); x.translate(0, hipY); x.rotate(lean); x.translate(0, -hipY);
  const arm = (side, a) => { const sh = [side * shW * 0.97, shY + 0.16 * k], a1 = a[0], a2 = a[0] + a[1]; const el = [sh[0] + Math.sin(a1) * UA, sh[1] + Math.cos(a1) * UA]; const wr = [el[0] + Math.sin(a2) * FA, el[1] + Math.cos(a2) * FA]; return { sh, el, wr, a2 }; };
  const AL = arm(-1, P.armL), AR = arm(1, P.armR);
  const sleeve = top.sleeve || 'long';
  const topCol = C(top.col || '#888'), topSh = C(top.sh || dk(top.col || '#888', 0.3));
  const slCol = C(top.sleeveCol || top.col || '#888'), slSh = C(top.sleeveSh || top.sh || dk(top.col || '#888', 0.3));
  const handK = c.handK || 1, bk = c.build || 1;
  const drawArm = (A, side, hand) => {
    const sideSh = shDir * 0.07;
    const pts = [A.sh, A.el, A.wr];
    const ws = [0.3 * bk, 0.24 * bk, 0.17 * Math.max(1, bk * 0.9)];
    if (sleeve === 'none' || sleeve === 'short') shadeFill(x, () => capsule(x, pts, ws), skin, skinSh, -sideSh, 0, lw);
    if (sleeve === 'long' || sleeve === 'raglan') {
      const wsl = ws.map(v => v + 0.07);
      shadeFill(x, () => capsule(x, pts, wsl), slCol, slSh, -sideSh * 1.6, 0, lw);
      x.strokeStyle = C(dk(top.sleeveCol || top.col, 0.4)); x.lineWidth = lw * 0.5; x.beginPath(); x.moveTo(A.el[0] - 0.1, A.el[1] - 0.06); x.quadraticCurveTo(A.el[0], A.el[1] + 0.03, A.el[0] + 0.09, A.el[1] - 0.08); x.stroke();
      if (top.stripes) { x.save(); capsule(x, pts, wsl); x.clip(); x.fillStyle = C(top.stripes); for (let q = 0; q < 9; q++) x.fillRect(Math.min(A.sh[0], A.wr[0]) - 0.6, A.sh[1] + 0.12 + q * 0.26, 1.8, 0.08); x.restore(); }
      if (top.bands) { x.save(); capsule(x, pts, wsl); x.clip(); x.translate(lerp(A.el[0], A.wr[0], 0.55), lerp(A.el[1], A.wr[1], 0.55)); x.rotate(-A.a2); x.fillStyle = C('#d6d6cc'); x.fillRect(-0.4, -0.05, 0.8, 0.08); x.fillStyle = C('#c7d94a'); x.fillRect(-0.4, 0.03, 0.8, 0.03); x.restore(); }
      x.save(); x.translate(A.wr[0], A.wr[1]); x.rotate(-A.a2); rrect(x, -0.17, -0.1, 0.34, 0.1, 0.03); ink(x, C(dk(top.sleeveCol || top.col, 0.12)), lw * 0.8, PL); x.restore();
    } else if (sleeve === 'wide') { // kimono sleeve: widens toward the wrist and hangs
      const d = [A.wr[0] - A.el[0], A.wr[1] - A.el[1]], dl = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / dl, ny = d[0] / dl, hang = 0.42;
      const pth = () => { x.beginPath(); x.moveTo(A.sh[0] - side * 0.3, A.sh[1] - 0.05); x.lineTo(A.sh[0] + side * 0.25, A.sh[1] - 0.05); x.lineTo(A.el[0] + nx * 0.26, A.el[1] + ny * 0.26); x.lineTo(A.wr[0] + nx * 0.3, A.wr[1] + ny * 0.3); x.lineTo(A.wr[0] - nx * 0.3, A.wr[1] - ny * 0.3 + hang * 0.3); x.quadraticCurveTo(A.el[0] - nx * 0.2, A.el[1] + hang, A.el[0] - nx * 0.3, A.el[1] - ny * 0.3); x.closePath(); };
      shadeFill(x, pth, topCol, topSh, -sideSh * 2.5, 0, lw);
      if (top.patch && side === 1) { x.save(); x.translate(lerp(A.el[0], A.wr[0], 0.5), lerp(A.el[1], A.wr[1], 0.5)); x.rotate(-A.a2); rrect(x, -0.18, -0.16, 0.34, 0.3, 0.02); ink(x, C(top.patch), lw * 0.6, PL); x.setLineDash([0.03, 0.03]); x.strokeStyle = C(dk(top.patch, 0.4)); x.lineWidth = lw * 0.4; rrect(x, -0.15, -0.13, 0.28, 0.24, 0.02); x.stroke(); x.setLineDash([]); x.restore(); }
    }
    if (sleeve === 'short') {
      const sl = [A.sh, [lerp(A.sh[0], A.el[0], 0.48), lerp(A.sh[1], A.el[1], 0.48)]];
      shadeFill(x, () => capsule(x, sl, [0.36 * bk, 0.31 * bk]), slCol, slSh, -sideSh * 1.6, 0, lw);
      if (top.stripes) { x.save(); capsule(x, sl, [0.36 * bk, 0.31 * bk]); x.clip(); x.fillStyle = C(top.stripes); for (let q = 0; q < 3; q++) x.fillRect(A.sh[0] - 0.5, A.sh[1] + 0.15 + q * 0.22, 1, 0.07); x.restore(); }
    }
    x.save(); x.translate(A.wr[0], A.wr[1]); x.rotate(-A.a2);
    drawHandP(x, hand, back ? -side : side, handK * 1.05, skin, skinSh, lw);
    x.restore();
  };
  const front = !!P.front;
  const farFirst = yaw > 0.15 ? 'L' : yaw < -0.15 ? 'R' : null;
  if (!front) { if (farFirst === 'L' || back) drawArm(AL, -1, P.handL); if (farFirst === 'R' || back) drawArm(AR, 1, P.handR); }

  // ---- neck
  const nw = (fem ? 0.155 : 0.21) * (bk > 1.2 ? 1.25 : 1);
  x.beginPath(); x.moveTo(-nw, chinY - 0.25); x.lineTo(-nw * 1.05, shY - 0.15 * k); x.lineTo(nw * 1.05, shY - 0.15 * k); x.lineTo(nw, chinY - 0.25); x.closePath(); ink(x, skin, lw, PL);
  x.save(); x.clip(); x.fillStyle = skinSh; x.fillRect(-1, chinY - 0.3, 2, 0.26); x.fillRect(shDir > 0 ? 0.02 : -1, chinY - 0.3, 0.98, 2); x.restore();

  // ---- torso garment
  const hem = { waist: waistY + 0.15 * k, hip: hipY + 0.2 * k, thigh: hipY + 0.75 * k, knee: hipY + 1.6 * k, shin: hipY + 2.4 * k, ankle: -0.3 * k }[top.len || 'hip'];
  const flare = longCoat ? 0.32 : top.len === 'thigh' ? 0.12 : 0.02;
  const wW = (fem ? 0.5 : 0.6) * bw, hW = (fem ? 0.66 : 0.62) * bw;
  const torsoPath = () => {
    x.beginPath();
    x.moveTo(-nw * 1.25, shY - 0.24 * k);
    x.quadraticCurveTo(-shW * 0.55, shY - 0.16 * k, -shW * 0.92, shY - 0.04 * k);
    x.bezierCurveTo(-shW * 1.14, shY + 0.02 * k, -shW * 1.16, shY + 0.42 * k, -shW + 0.06, shY + 0.95 * k);
    x.quadraticCurveTo(-wW - 0.04, waistY - 0.4 * k, -wW, waistY);
    x.quadraticCurveTo(-hW - 0.02, hipY - 0.3 * k, -hW - flare * 0.4, hipY);
    x.lineTo(-hW - flare, hem);
    x.quadraticCurveTo(0, hem + 0.08, hW + flare, hem);
    x.lineTo(hW + flare * 0.4, hipY);
    x.quadraticCurveTo(hW + 0.02, hipY - 0.3 * k, wW, waistY);
    x.quadraticCurveTo(wW + 0.04, waistY - 0.4 * k, shW - 0.06, shY + 0.95 * k);
    x.bezierCurveTo(shW * 1.16, shY + 0.42 * k, shW * 1.14, shY + 0.02 * k, shW * 0.92, shY - 0.04 * k);
    x.quadraticCurveTo(shW * 0.55, shY - 0.16 * k, nw * 1.25, shY - 0.24 * k);
    x.quadraticCurveTo(0, shY - 0.15 * k, -nw * 1.25, shY - 0.24 * k);
    x.closePath();
  };
  if (top.neck === 'hood' && !back) { ell(x, 0, shY - 0.22 * k, 0.55 * bw, 0.26, 0); ink(x, topSh, lw, PL); }
  if (top.neck === 'fur') { ell(x, 0, shY - 0.15 * k, 0.75 * bw, 0.34, 0); ink(x, C(top.fur), lw, PL); }
  const cx0 = back ? 0 : yaw * 0.28;
  const shadeBlock = () => { x.beginPath(); x.moveTo(shDir * 0.15 + cx0, shY - 1); x.quadraticCurveTo(shDir * 0.42 + cx0, waistY, shDir * 0.22 + cx0, hem + 1); x.lineTo(shDir * 3, hem + 1); x.lineTo(shDir * 3, shY - 1); x.closePath(); };
  torsoPath(); x.fillStyle = topCol; x.fill();
  x.save(); torsoPath(); x.clip();
  if (top.stripes) { x.fillStyle = C(top.stripes); for (let q = 0; q < 14; q++) { const yy = shY + 0.1 + q * 0.3 * k; if (yy > hem) break; x.fillRect(-3, yy, 6, 0.1 * k); } }
  x.fillStyle = topSh; x.globalAlpha = top.stripes ? 0.75 : 1; shadeBlock(); x.fill(); x.globalAlpha = 1;
  if (!back) {
    const neckTop = shY - 0.2 * k;
    if (top.open && top.neck !== 'lapel') {
      x.fillStyle = C(top.under); x.beginPath(); x.moveTo(cx0 - 0.22, neckTop); x.lineTo(cx0 + 0.22, neckTop); x.lineTo(cx0 + 0.2, hem + 0.1); x.lineTo(cx0 - 0.2, hem + 0.1); x.closePath(); x.fill();
      x.strokeStyle = PL; x.lineWidth = lw * 0.7; x.beginPath(); x.moveTo(cx0 - 0.22, neckTop + 0.2); x.lineTo(cx0 - 0.2, hem); x.moveTo(cx0 + 0.22, neckTop + 0.2); x.lineTo(cx0 + 0.2, hem); x.stroke();
    }
    if (top.neck === 'lapel') {
      const vy = top.open ? hem - 0.2 : shY + 1.25 * k;
      x.fillStyle = C(top.under || '#eee'); x.beginPath(); x.moveTo(cx0 - 0.3, neckTop); x.lineTo(cx0 + 0.3, neckTop); x.lineTo(cx0 + (top.open ? 0.28 : 0.02), vy); x.lineTo(cx0 - (top.open ? 0.28 : 0.02), vy); x.closePath(); x.fill();
      if (top.open) x.fillRect(cx0 - 0.28, vy - 0.05, 0.56, hem - vy + 0.2);
      if (top.tie) { x.beginPath(); x.moveTo(cx0 - 0.06, neckTop + 0.06); x.lineTo(cx0 + 0.06, neckTop + 0.06); x.lineTo(cx0 + 0.09, vy - 0.25); x.lineTo(cx0, vy - 0.12); x.lineTo(cx0 - 0.09, vy - 0.25); x.closePath(); ink(x, C(top.tie), lw * 0.6, PL); }
      for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx0 + sd * 0.3, neckTop); x.lineTo(cx0 + sd * 0.5, neckTop + 0.35 * k); x.lineTo(cx0 + sd * 0.36, neckTop + 0.42 * k); x.lineTo(cx0 + sd * (top.open ? 0.3 : 0.04), vy); x.lineTo(cx0 + sd * 0.12, neckTop + 0.1); x.closePath(); ink(x, sd === shDir ? topSh : C(lt(top.col, 0.06)), lw * 0.7, PL); }
      if (!top.open) for (let q = 0; q < 2; q++) { circle(x, cx0 + 0.06, vy + 0.18 + q * 0.32 * k, 0.04); ink(x, C(dk(top.col, 0.5)), lw * 0.3, PL); }
      if (top.pocket === 'chest') { line(x, cx0 - 0.55 * bw, shY + 0.8 * k, cx0 - 0.3 * bw, shY + 0.76 * k, lw * 0.5, PL); x.fillStyle = C('#3a6ac0'); x.fillRect(cx0 - 0.5 * bw, shY + 0.62 * k, 0.04, 0.16); }
    }
    if (top.neck === 'band') {
      x.fillStyle = C(top.under); x.beginPath(); x.moveTo(cx0 - 0.28, neckTop + 0.02); x.lineTo(cx0 + 0.28, neckTop + 0.02); x.lineTo(cx0, shY + 0.9 * k); x.closePath(); x.fill();
      for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx0 + sd * 0.3, neckTop - 0.06); x.lineTo(cx0 + sd * 0.46, neckTop + 0.02); x.lineTo(cx0 + sd * 0.1, shY + 1.0 * k); x.lineTo(cx0, shY + 0.92 * k); x.closePath(); ink(x, sd === shDir ? C(top.bandSh) : C(top.band), lw * 0.7, PL); }
    }
    if (top.neck === 'cross') {
      x.fillStyle = C(top.under); x.beginPath(); x.moveTo(cx0 - 0.24, neckTop); x.lineTo(cx0 + 0.24, neckTop); x.lineTo(cx0 - 0.05, waistY - 0.2); x.closePath(); x.fill();
      x.strokeStyle = PL; x.lineWidth = lw * 0.8; x.beginPath(); x.moveTo(cx0 - 0.26, neckTop); x.lineTo(cx0 + 0.4, waistY); x.moveTo(cx0 + 0.26, neckTop); x.lineTo(cx0 - 0.08, waistY - 0.3); x.stroke();
      x.strokeStyle = C(dk(top.col, 0.4)); x.lineWidth = lw * 0.5; x.beginPath(); x.moveTo(cx0 - 0.36, neckTop); x.lineTo(cx0 + 0.25, waistY); x.moveTo(cx0 + 0.4, waistY); x.lineTo(cx0 + 0.36, hem); x.stroke();
    }
    if (top.neck === 'v') {
      x.fillStyle = C(top.under); x.beginPath(); x.moveTo(cx0 - 0.25, neckTop); x.lineTo(cx0 + 0.25, neckTop); x.lineTo(cx0, shY + 0.85 * k); x.closePath(); x.fill(); x.strokeStyle = PL; x.lineWidth = lw * 0.6; x.stroke();
      for (let q = 0; q < 4; q++) { circle(x, cx0 + 0.03, shY + 0.95 * k + q * 0.35 * k, 0.035); x.fillStyle = C(dk(top.col, 0.45)); x.fill(); }
    }
    if (top.neck === 'crew') { x.beginPath(); x.moveTo(-nw * 1.15 + cx0, neckTop); x.quadraticCurveTo(cx0, neckTop + 0.2, nw * 1.15 + cx0, neckTop); x.lineWidth = lw * 0.7; x.strokeStyle = PL; x.stroke(); }
    if (top.neck === 'collar') for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(cx0 + sd * 0.05, neckTop + 0.12); x.lineTo(cx0 + sd * 0.34, neckTop - 0.06); x.lineTo(cx0 + sd * 0.38, neckTop + 0.22); x.closePath(); ink(x, sd === shDir ? topSh : C(lt(top.col, 0.08)), lw * 0.7, PL); }
    if (top.neck === 'drape') { x.fillStyle = skin; x.beginPath(); x.moveTo(-shW - 0.1, shY - 0.2); x.lineTo(cx0 - 0.1, shY - 0.2); x.lineTo(-shW * 0.2, shY + 0.9 * k); x.lineTo(-shW - 0.1, shY + 0.6 * k); x.closePath(); x.fill(); x.strokeStyle = C(dk(top.col, 0.3)); x.lineWidth = lw * 0.6; for (let q = 0; q < 4; q++) { x.beginPath(); x.moveTo(-0.3 + q * 0.3, shY + 0.6); x.quadraticCurveTo(-0.2 + q * 0.3, waistY, -0.35 + q * 0.32, hem - 0.05); x.stroke(); } }
    if (top.zip) line(x, cx0, shY - 0.1, cx0, hem - 0.05, lw * 0.6, PL);
    if (top.clasps) { line(x, cx0, shY, cx0, hem - 0.02, lw * 0.7, PL); for (let q = 0; q < 4; q++) { rrect(x, cx0 - 0.06, shY + 0.5 * k + q * 0.55 * k, 0.12, 0.07, 0.02); ink(x, C('#2a2a2a'), lw * 0.3, PL); } }
    if (top.pocket === 'kangaroo') { x.beginPath(); x.moveTo(cx0 - 0.4 * bw, hem - 0.15); x.lineTo(cx0 - 0.32 * bw, waistY + 0.05); x.lineTo(cx0 + 0.32 * bw, waistY + 0.05); x.lineTo(cx0 + 0.4 * bw, hem - 0.15); x.lineWidth = lw * 0.6; x.strokeStyle = PL; x.stroke(); }
    if (top.pocket === 'chest' && top.neck !== 'lapel') { rrect(x, cx0 - 0.5 * bw, shY + 0.6 * k, 0.26, 0.26, 0.03); x.lineWidth = lw * 0.5; x.strokeStyle = PL; x.stroke(); }
    if (top.strings) { line(x, cx0 - 0.1, neckTop + 0.05, cx0 - 0.12, neckTop + 0.75 * k, lw * 0.8, C(top.strings)); line(x, cx0 + 0.1, neckTop + 0.05, cx0 + 0.12, neckTop + 0.7 * k, lw * 0.8, C(top.strings)); }
    if (c.steth) { x.strokeStyle = C('#2a2c34'); x.lineWidth = lw * 1.3; x.beginPath(); x.moveTo(cx0 - 0.22, neckTop); x.quadraticCurveTo(cx0 - 0.42, shY + 0.9 * k, cx0 - 0.2, shY + 1.3 * k); x.moveTo(cx0 + 0.22, neckTop); x.quadraticCurveTo(cx0 + 0.4, shY + 0.8 * k, cx0 + 0.18, shY + 1.1 * k); x.stroke(); circle(x, cx0 - 0.2, shY + 1.36 * k, 0.07); ink(x, C('#b8bcc4'), lw * 0.5, PL); }
  } else line(x, 0, shY, 0, hem - 0.05, lw * 0.4, C(dk(top.col, 0.35)));
  if (top.bands) for (const yy of [shY + 1.35 * k, hem - 0.2]) { x.fillStyle = C('#d6d6cc'); x.fillRect(-3, yy, 6, 0.09); x.fillStyle = C('#c7d94a'); x.fillRect(-3, yy + 0.09, 6, 0.035); }
  if (top.sash) { x.fillStyle = C(top.sash); x.fillRect(-3, waistY - 0.12, 6, 0.26); x.fillStyle = C(top.sashSh); x.fillRect(shDir > 0 ? 0.3 : -3, waistY - 0.12, 2.7, 0.26); x.strokeStyle = PL; x.lineWidth = lw * 0.6; x.beginPath(); x.moveTo(-3, waistY - 0.12); x.lineTo(3, waistY - 0.12); x.moveTo(-3, waistY + 0.14); x.lineTo(3, waistY + 0.14); x.stroke(); }
  if (top.belt) { x.fillStyle = C(top.belt); x.fillRect(-3, waistY + 0.05, 6, 0.12); }
  x.strokeStyle = C(dk(top.col || '#888', 0.4)); x.lineWidth = lw * 0.5;
  x.beginPath(); x.moveTo(-wW * 0.6 + cx0, waistY + 0.15); x.quadraticCurveTo(-wW * 0.3 + cx0, waistY + 0.3, -wW * 0.1 + cx0, waistY + 0.2); x.stroke();
  if (longCoat) { x.beginPath(); x.moveTo(-hW * 0.5, hipY + 0.3); x.lineTo(-hW * 0.65, hem - 0.1); x.moveTo(hW * 0.45, hipY + 0.4); x.lineTo(hW * 0.6, hem - 0.1); x.stroke(); }
  if (c.wet) { x.fillStyle = 'rgba(255,255,255,0.14)'; for (let q = 0; q < 7; q++) x.fillRect(-0.8 + q * 0.27, shY + 0.4 + (q % 3) * 0.5, 0.035, 0.8); }
  x.restore();
  torsoPath(); x.lineWidth = lw; x.strokeStyle = PL; x.stroke();
  if (!back && (top.neck === 'turtle' || top.neck === 'fur')) { rrect(x, -nw * 1.2, shY - 0.2 * k - 0.28, nw * 2.4, 0.34, 0.08); ink(x, C(top.under), lw * 0.7, PL); }
  if (top.sash && !back) { x.save(); x.translate(-shDir * 0.25 + cx0, waistY + 0.1); x.beginPath(); x.moveTo(-0.08, 0); x.lineTo(0.08, 0); x.lineTo(0.12, 0.75); x.lineTo(-0.04, 0.72); x.closePath(); ink(x, C(top.sash), lw * 0.6, PL); x.restore(); }

  // ---- head
  x.save(); x.translate(o.headX || 0, chinY - 0.5 + (o.headY || 0)); x.rotate(o.tilt || 0);
  drawPersonHead(x, c, headOpts);
  x.restore();

  // ---- arms in front + prop
  if (front) { drawArm(AL, -1, P.handL); drawArm(AR, 1, P.handR); }
  else if (!back) { if (farFirst !== 'L') drawArm(AL, -1, P.handL); if (farFirst !== 'R') drawArm(AR, 1, P.handR); }
  if (o.prop) drawProp(x, typeof o.prop === 'string' ? { name: o.prop } : o.prop, AL, AR, lw, C, t);
  x.restore();
  x.restore();
}

// props held by the cast (head units). AL/AR: arm joints (wr = wrist, a2 = forearm angle).
function drawProp(x, pr, AL, AR, lw, C, t) {
  const hand = pr.hand === 'L' ? AL : AR, w = hand.wr, a = hand.a2;
  const mid = [(AL.wr[0] + AR.wr[0]) / 2, (AL.wr[1] + AR.wr[1]) / 2];
  const at = (p, rot, fn) => { x.save(); x.translate(p[0], p[1]); x.rotate(rot || 0); fn(); x.restore(); };
  const hp = [w[0] + Math.sin(a) * 0.2, w[1] + Math.cos(a) * 0.2];
  switch (pr.name) {
    case 'clipboard': at(hp, -0.15, () => { rrect(x, -0.3, -0.42, 0.6, 0.8, 0.03); ink(x, C('#9a6a3a'), lw, PL); x.fillStyle = C('#f4f2ea'); x.fillRect(-0.25, -0.34, 0.5, 0.66); for (let q = 0; q < 6; q++) line(x, -0.2, -0.24 + q * 0.1, 0.18, -0.24 + q * 0.1, lw * 0.4, C('#8a8a94')); rrect(x, -0.12, -0.47, 0.24, 0.1, 0.02); ink(x, C('#b8bcc4'), lw * 0.5, PL); }); break;
    case 'tablet': at(mid, 0, () => { rrect(x, -0.42, -0.3, 0.84, 0.6, 0.06); ink(x, C('#2a2c34'), lw, PL); x.fillStyle = C('#bfe3e0'); x.fillRect(-0.36, -0.24, 0.72, 0.48); }); break;
    case 'phone': at(hp, -a * 0.3, () => { rrect(x, -0.1, -0.2, 0.2, 0.38, 0.03); ink(x, C('#1e1e24'), lw, PL); x.fillStyle = C('#8fd0ff'); x.globalAlpha = 0.85; x.fillRect(-0.075, -0.17, 0.15, 0.31); x.globalAlpha = 1; if (pr.rec) { circle(x, 0.04, -0.13, 0.018); x.fillStyle = (t % 1) < 0.5 ? '#ff3030' : '#801010'; x.fill(); } }); break;
    case 'tape': at(hp, 0, () => { rrect(x, -0.14, -0.12, 0.28, 0.26, 0.06); ink(x, C('#e8b820'), lw, PL); circle(x, 0, 0.01, 0.06); ink(x, C('#2a2a2a'), lw * 0.5, PL); x.fillStyle = C('#f2d860'); x.fillRect(0.12, 0.04, (pr.len || 0.6), 0.06); x.strokeStyle = PL; x.lineWidth = lw * 0.4; x.strokeRect(0.12, 0.04, (pr.len || 0.6), 0.06); }); break;
    case 'pretzels': at(hp, 0.2, () => { x.beginPath(); x.moveTo(-0.18, -0.35); x.lineTo(0.18, -0.35); x.lineTo(0.22, 0.25); x.lineTo(-0.22, 0.25); x.closePath(); ink(x, C('#d8462a'), lw, PL); x.fillStyle = C('#f2e6c8'); ell(x, 0, -0.04, 0.12, 0.1); x.fill(); x.strokeStyle = C('#a0602a'); x.lineWidth = lw * 0.8; x.beginPath(); x.arc(-0.03, -0.05, 0.04, 0, TAU); x.arc(0.03, -0.05, 0.04, 0, TAU); x.stroke(); }); break;
    case 'briefcase': at([w[0], w[1] + 0.32], 0, () => { rrect(x, -0.34, -0.12, 0.68, 0.48, 0.05); ink(x, C('#3a2a22'), lw, PL); x.beginPath(); x.moveTo(-0.1, -0.12); x.lineTo(-0.1, -0.2); x.lineTo(0.1, -0.2); x.lineTo(0.1, -0.12); x.lineWidth = lw; x.strokeStyle = PL; x.stroke(); x.fillStyle = C('#c8a040'); x.fillRect(-0.04, 0.02, 0.08, 0.05); }); break;
    case 'contract': at(hp, -0.1, () => { for (let q = 2; q >= 0; q--) { x.fillStyle = C(q ? '#e8e4d8' : '#f6f4ee'); x.fillRect(-0.24 + q * 0.03, -0.34 - q * 0.03, 0.48, 0.66); x.strokeStyle = PL; x.lineWidth = lw * 0.5; x.strokeRect(-0.24 + q * 0.03, -0.34 - q * 0.03, 0.48, 0.66); } for (let q = 0; q < 7; q++) line(x, -0.18, -0.24 + q * 0.07, 0.14, -0.24 + q * 0.07, lw * 0.3, C('#7a7a88')); }); break;
    case 'saw': at(hp, -a, () => { rrect(x, -0.12, -0.05, 0.24, 0.5, 0.05); ink(x, C('#d8a020'), lw, PL); circle(x, 0, 0.62, 0.3); ink(x, C('#c8ccd4'), lw, PL); circle(x, 0, 0.62, 0.06); ink(x, C('#5a5e68'), lw * 0.5, PL); for (let q = 0; q < 12; q++) { const an = q / 12 * TAU + t * 30; line(x, Math.cos(an) * 0.26, 0.62 + Math.sin(an) * 0.26, Math.cos(an) * 0.3, 0.62 + Math.sin(an) * 0.3, lw * 0.4, C('#8a8e98')); } }); break;
    case 'mic': at(hp, -a * 0.2 + 0.2, () => { rrect(x, -0.04, -0.05, 0.08, 0.42, 0.02); ink(x, C('#2a2a30'), lw, PL); circle(x, 0, -0.1, 0.09); ink(x, C('#5a5e68'), lw, PL); rrect(x, -0.09, 0.02, 0.18, 0.1, 0.02); ink(x, C('#c83a2a'), lw * 0.6, PL); }); break;
    case 'diploma': at(hp, -a + 1.4, () => { capsule(x, [[-0.35, 0], [0.35, 0]], [0.07, 0.07]); ink(x, C('#f2ead6'), lw, PL); x.fillStyle = C('#b02a2a'); x.fillRect(-0.05, -0.08, 0.1, 0.16); }); break;
    case 'letter': at(hp, -0.2, () => { x.fillStyle = C('#efe2c2'); x.fillRect(-0.22, -0.3, 0.44, 0.56); x.strokeStyle = PL; x.lineWidth = lw * 0.5; x.strokeRect(-0.22, -0.3, 0.44, 0.56); for (let q = 0; q < 5; q++) { x.beginPath(); x.moveTo(-0.16, -0.18 + q * 0.09); for (let i = 0; i < 6; i++) x.lineTo(-0.16 + i * 0.06, -0.18 + q * 0.09 + (i % 2 ? -0.015 : 0.01)); x.lineWidth = lw * 0.35; x.strokeStyle = C('#3a3a6a'); x.stroke(); } }); break;
    case 'toolbox': at([w[0], w[1] + 0.3], 0, () => { rrect(x, -0.38, -0.05, 0.76, 0.36, 0.04); ink(x, C('#c43a2a'), lw, PL); x.beginPath(); x.moveTo(-0.14, -0.05); x.lineTo(-0.14, -0.16); x.lineTo(0.14, -0.16); x.lineTo(0.14, -0.05); x.lineWidth = lw; x.strokeStyle = PL; x.stroke(); }); break;
    case 'drill': at(hp, -a + 1.57, () => { rrect(x, -0.05, -0.1, 0.45, 0.16, 0.04); ink(x, C('#e0a020'), lw, PL); rrect(x, 0.0, 0.02, 0.12, 0.28, 0.03); ink(x, C('#2a2a2a'), lw, PL); line(x, 0.4, -0.02, 0.62, -0.02, lw * 1.2, C('#b8bcc4')); }); break;
    case 'axe': at(hp, -a, () => { line(x, 0, -0.3, 0, 0.9, lw * 2.2, C('#7a4a2a')); x.beginPath(); x.moveTo(0, 0.7); x.lineTo(0.28, 0.6); x.lineTo(0.3, 0.92); x.lineTo(0, 0.85); x.closePath(); ink(x, C('#c43a2a'), lw, PL); }); break;
    case 'rope': at(hp, 0, () => { x.strokeStyle = C('#d8c48a'); x.lineWidth = 0.08; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(pr.dx || 1.2, 0.6, (pr.dx || 1.2) * 2, pr.dy || 0.2); x.stroke(); x.strokeStyle = C('#8a7440'); x.lineWidth = lw * 0.5; x.setLineDash([0.06, 0.06]); x.stroke(); x.setLineDash([]); }); break;
    case 'sign': at([mid[0], mid[1] - 0.35], 0, () => { line(x, 0, 0.2, 0, 1.1, lw * 2, C('#8a6a3a')); rrect(x, -0.55, -0.4, 1.1, 0.6, 0.03); ink(x, C('#f4f0e2'), lw, PL); x.fillStyle = C('#c82a2a'); x.font = 'bold 0.34px "Permanent Marker", Oswald, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(pr.text || 'JUMP', 0, -0.1); }); break;
    case 'mug': at(hp, 0, () => { rrect(x, -0.12, -0.1, 0.24, 0.3, 0.04); ink(x, C('#f2efe8'), lw, PL); x.beginPath(); x.arc(0.14, 0.05, 0.07, -1.4, 1.4); x.lineWidth = lw; x.strokeStyle = PL; x.stroke(); }); break;
    case 'pencil': at(hp, -a + 0.4, () => { capsule(x, [[0, -0.05], [0, 0.4]], [0.035, 0.035]); ink(x, C('#e8b820'), lw * 0.6, PL); x.beginPath(); x.moveTo(-0.035, 0.4); x.lineTo(0.035, 0.4); x.lineTo(0, 0.5); x.closePath(); ink(x, C('#e8cfa0'), lw * 0.5, PL); }); break;
    case 'cake': at([mid[0], mid[1] - 0.1], 0, () => { if (typeof drawCake === 'function') { x.save(); x.scale(0.012, 0.012); drawCake(x, 14, !!pr.lit, t); x.restore(); } }); break;
    case 'camera': at([AR.wr[0] - 0.1, AR.wr[1] - 0.25], 0, () => { rrect(x, -0.6, -0.25, 0.9, 0.42, 0.05); ink(x, C('#2a2c34'), lw, PL); rrect(x, 0.3, -0.2, 0.3, 0.3, 0.04); ink(x, C('#3a3e48'), lw, PL); circle(x, 0.62, -0.05, 0.12); ink(x, C('#5a7aa0'), lw, PL); circle(x, -0.5, -0.2, 0.03); x.fillStyle = (t % 1) < 0.5 ? '#ff3030' : '#601010'; x.fill(); }); break;
  }
}
