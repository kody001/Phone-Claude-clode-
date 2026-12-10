// ---------------------------------------------------------------------------
// Puppets: the reference-image heads (pixels untouched) on modern-clothed bodies
// ---------------------------------------------------------------------------

// ---- hair recolour (luminance preserving), cached per head + colour ----
const HEADCACHE = {};
function headImage(type, hair) {
  const key = type + '|' + (hair || '');
  if (HEADCACHE[key]) return HEADCACHE[key];
  const src = IMG[type + '.head'];
  const cv = mkCanvas(src.width, src.height), c = cv.getContext('2d');
  c.drawImage(src, 0, 0);
  if (hair) {
    const mk = IMG[type + '.hairmask'];
    const mc = mkCanvas(mk.width, mk.height).getContext('2d'); mc.drawImage(mk, 0, 0);
    const md = mc.getImageData(0, 0, mk.width, mk.height).data;
    const id = c.getImageData(0, 0, cv.width, cv.height), d = id.data;
    const T = hexRgb(hair);
    const base = CHARMETA[type].hairColor;
    const bl = (0.299 * base[0] + 0.587 * base[1] + 0.114 * base[2]) / 255;
    const tl = (0.299 * T[0] + 0.587 * T[1] + 0.114 * T[2]) / 255;
    for (let i = 0; i < d.length; i += 4) {
      const a = md[i] / 255; // mask is greyscale (R channel)
      if (a <= 0.01) continue;
      const L = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      let k = L / Math.max(bl, 0.05); // relative brightness of this strand
      for (let j = 0; j < 3; j++) {
        let v = k <= 1 ? T[j] * k : T[j] + (255 - T[j]) * Math.min(1, (k - 1) * 0.6);
        // keep very dark outline pixels dark
        if (type === 'girl' && L < 0.12) v = d[i + j] * 0.9 + v * 0.1;
        d[i + j] = d[i + j] * (1 - a) + v * a;
      }
    }
    void tl;
    c.putImageData(id, 0, 0);
  }
  HEADCACHE[key] = cv;
  return cv;
}

// ---- body proportions (image px, before actor scale) ----
const BODY = {
  adult: { torso: 205, shW: 84, hipW: 56, ua: 100, fa: 92, th: 132, sh: 132, foot: 30, armW: 40, legW: 48, neck: 30, head: 1.0 },
  teen: { torso: 196, shW: 80, hipW: 54, ua: 96, fa: 88, th: 126, sh: 126, foot: 28, armW: 38, legW: 46, neck: 28, head: 1.0 },
  kid: { torso: 150, shW: 64, hipW: 46, ua: 74, fa: 68, th: 92, sh: 92, foot: 24, armW: 32, legW: 40, neck: 18, head: 0.92 },
  toddler: { torso: 118, shW: 56, hipW: 44, ua: 58, fa: 52, th: 60, sh: 56, foot: 22, armW: 32, legW: 40, neck: 8, head: 0.86 },
  baby: { torso: 108, shW: 54, hipW: 44, ua: 50, fa: 44, th: 46, sh: 42, foot: 20, armW: 32, legW: 40, neck: 4, head: 0.84 },
};

// ---- the cast. males = long face, females = the girl, lead = Cody ----
const LILAC = '#C4A7E7', NAVY = '#1E2B5C';
const CH = {
  cody: { head: 'cody', body: 'teen', top: { t: 'sweater', c: LILAC }, legs: { t: 'jeans', c: NAVY }, shoes: { t: 'sneaker', c: '#F4F4F6', sole: '#C9C9D6' } },
  baby: { head: 'cody', body: 'baby', top: { t: 'sweater', c: LILAC }, legs: { t: 'jeans', c: NAVY }, shoes: { t: 'sneaker', c: '#F4F4F6', sole: '#C9C9D6' } },
  toddler: { head: 'cody', body: 'toddler', top: { t: 'sweater', c: LILAC }, legs: { t: 'jeans', c: NAVY }, shoes: { t: 'lightup', c: '#F4F4F6', sole: '#FF5FA8' } },
  tyler: { head: 'long', body: 'adult', top: { t: 'hoodie', c: '#C9423A' }, legs: { t: 'jeans', c: '#3E5E91' }, shoes: { t: 'sneaker', c: '#2B2B33', sole: '#EEE' } },
  tylerTee: { head: 'long', body: 'adult', top: { t: 'tee', c: '#1F3A5F', print: 'FIRE ACADEMY' }, legs: { t: 'jeans', c: '#3E5E91' }, shoes: { t: 'sneaker', c: '#2B2B33', sole: '#EEE' } },
  tylerJacket: { head: 'long', body: 'adult', top: { t: 'jacket', c: '#6B5B3E', inner: '#C9423A' }, legs: { t: 'jeans', c: '#3E5E91' }, shoes: { t: 'boot', c: '#4A3426' } },
  tylerTeen: { head: 'long', body: 'teen', top: { t: 'letterman', c: '#7A1E2A', sleeve: '#EDE6D6' }, legs: { t: 'jeans', c: '#3E5E91' }, shoes: { t: 'sneaker', c: '#2B2B33', sole: '#EEE' } },
  walt: { head: 'cody', body: 'adult', hair: '#D9D9DE', acc: ['mustacheWhite', 'glasses'], top: { t: 'cardigan', c: '#8A6A4A', inner: '#B9C7D8' }, legs: { t: 'pants', c: '#B7A68A' }, shoes: { t: 'loafer', c: '#4A3426' }, prop: 'cane', stoop: 6 },
  kyle: { head: 'cody', body: 'adult', hair: '#E8C66A', neckW: 124, top: { t: 'jersey', c: '#2E7D4F', num: '44' }, legs: { t: 'jeans', c: '#34507A' }, shoes: { t: 'sneaker', c: '#FFFFFF', sole: '#2E7D4F' } },
  dale: { head: 'long', body: 'adult', acc: ['pushBroom'], top: { t: 'polo', c: '#2F8F55', tag: 'DALE' }, legs: { t: 'pants', c: '#C8B48A' }, shoes: { t: 'loafer', c: '#3A2A20' } },
  ron: { head: 'cody', body: 'adult', hair: '#B5652F', acc: ['cap:#D0342C'], top: { t: 'coverall', c: '#4F6C8C', tag: 'RON' }, legs: { t: 'pants', c: '#4F6C8C' }, shoes: { t: 'boot', c: '#3A2A20' } },
  rick: { head: 'long', body: 'adult', hair: '#3B2A22', acc: ['stubble'], top: { t: 'flannel', c: '#A23A32' }, legs: { t: 'jeans', c: '#34507A' }, shoes: { t: 'boot', c: '#4A3426' } },
  weiss: { head: 'long', body: 'adult', hair: '#EDEDF2', acc: ['glasses', 'mustacheGrey'], top: { t: 'labcoat', c: '#F5F7FA', inner: '#7A93B8' }, legs: { t: 'pants', c: '#4A4F5C' }, shoes: { t: 'loafer', c: '#2A2A30' } },
  keith: { head: 'cody', body: 'adult', hair: '#2A2A2A', acc: ['headset'], top: { t: 'tee', c: '#22252B', print: 'CREW' }, legs: { t: 'pants', c: '#3A3F4A' }, shoes: { t: 'sneaker', c: '#111', sole: '#DDD' } },
  host: { head: 'long', body: 'adult', hair: '#2C2C34', top: { t: 'suit', c: '#2C3550', tie: '#C33' }, legs: { t: 'pants', c: '#2C3550' }, shoes: { t: 'loafer', c: '#111' } },
  gasman: { head: 'cody', body: 'adult', hair: '#6B4A2E', acc: ['cap:#E2A33B', 'stubble'], top: { t: 'vest', c: '#5E7A3A', inner: '#C9C2B0' }, legs: { t: 'jeans', c: '#4A5E80' }, shoes: { t: 'boot', c: '#4A3426' } },
  spitter: { head: 'long', body: 'adult', hair: '#3A2E26', acc: ['beanie:#3F4F6B', 'stubble'], top: { t: 'jacket', c: '#3D3A36', inner: '#8A8A8A' }, legs: { t: 'jeans', c: '#2F3D57' }, shoes: { t: 'boot', c: '#2A2A2A' } },
  guard: { head: 'cody', body: 'adult', hair: '#1E1E1E', acc: ['cap:#1C1C22'], top: { t: 'uniform', c: '#1F232B', tag: 'SECURITY' }, legs: { t: 'pants', c: '#1F232B' }, shoes: { t: 'boot', c: '#111' } },
  crew: { head: 'long', body: 'adult', hair: '#8A5A3A', acc: ['cap:#22252B'], top: { t: 'tee', c: '#3A3F4A', print: 'TV' }, legs: { t: 'pants', c: '#2A2D33' }, shoes: { t: 'sneaker', c: '#222', sole: '#DDD' } },
  tylerKid: { head: 'long', body: 'kid', top: { t: 'tee', c: '#C9423A' }, legs: { t: 'shorts', c: '#3E5E91' }, shoes: { t: 'sneaker', c: '#2B2B33', sole: '#EEE' } },
  boy: { head: 'cody', body: 'kid', hair: '#3B2A22', top: { t: 'tee', c: '#3E8ED0' }, legs: { t: 'shorts', c: '#C8A86A' }, shoes: { t: 'sneaker', c: '#E24A3B', sole: '#FFF' } },
  linda: { head: 'girl', body: 'adult', hair: '#C2185B', style: 'bun', top: { t: 'cardigan', c: '#5FA8A0', inner: '#F2E6D8' }, legs: { t: 'pants', c: '#4A5A7A' }, shoes: { t: 'slipper', c: '#E8A0B4' } },
  lindaScrubs: { head: 'girl', body: 'adult', hair: '#C2185B', style: 'bun', top: { t: 'scrubs', c: '#4FB0A6' }, legs: { t: 'pants', c: '#4FB0A6' }, shoes: { t: 'sneaker', c: '#FFFFFF', sole: '#CCC' } },
  lindaNight: { head: 'girl', body: 'adult', hair: '#C2185B', style: 'bun', top: { t: 'coat', c: '#7B6A8F', inner: '#F4D6E4' }, legs: { t: 'gown', c: '#F4D6E4' }, shoes: { t: 'slipper', c: '#E8A0B4' } },
  brianna: { head: 'girl', body: 'adult', hair: '#FF6FB5', style: 'ponytail', top: { t: 'jacket', c: '#6E93C9', inner: '#FFFFFF' }, legs: { t: 'jeans', c: '#2E3F66' }, shoes: { t: 'sneaker', c: '#FFFFFF', sole: '#FF6FB5' } },
  pam: { head: 'girl', body: 'adult', hair: '#2B3FA8', style: 'bun', acc: ['glassesF'], top: { t: 'blazer', c: '#30354A', inner: '#E9EEF5' }, legs: { t: 'pants', c: '#30354A' }, shoes: { t: 'heel', c: '#111' } },
  maddie: { head: 'girl', body: 'toddler', hair: '#29C7AC', style: 'pigtails', top: { t: 'overalls', c: '#F2C14E', inner: '#F06292' }, legs: { t: 'pants', c: '#F2C14E' }, shoes: { t: 'sneaker', c: '#F06292', sole: '#FFF' } },
  priya: { head: 'girl', body: 'kid', hair: '#7E57C2', style: 'braid', top: { t: 'cardigan', c: '#8E2B3B', inner: '#FFFFFF' }, legs: { t: 'skirt', c: '#3B3F5C' }, shoes: { t: 'loafer', c: '#222' } },
  gail: { head: 'girl', body: 'adult', hair: '#F3E7B0', style: 'big', top: { t: 'dress', c: '#D7263D' }, legs: { t: 'gown', c: '#D7263D' }, shoes: { t: 'heel', c: '#D7263D' } },
  dot: { head: 'girl', body: 'adult', hair: '#7C4DFF', style: 'ponytail', top: { t: 'apron', c: '#2F8F55', inner: '#F2F2F2', tag: 'DOT' }, legs: { t: 'pants', c: '#2A2D3A' }, shoes: { t: 'sneaker', c: '#222', sole: '#DDD' } },
  nurse: { head: 'girl', body: 'adult', hair: null, style: 'bob', acc: ['scrubCap'], top: { t: 'scrubs', c: '#7FB3E0' }, legs: { t: 'pants', c: '#7FB3E0' }, shoes: { t: 'sneaker', c: '#FFFFFF', sole: '#CCC' } },
  parkMom: { head: 'girl', body: 'adult', hair: '#8BC34A', style: 'ponytail', top: { t: 'jacket', c: '#E07A3F', inner: '#FFF3E0' }, legs: { t: 'jeans', c: '#2E3F66' }, shoes: { t: 'sneaker', c: '#FFFFFF', sole: '#8BC34A' } },
  neighbor: { head: 'girl', body: 'adult', hair: '#FFB74D', style: 'long', top: { t: 'cardigan', c: '#9575CD', inner: '#FFF' }, legs: { t: 'pants', c: '#5D4037' }, shoes: { t: 'slipper', c: '#FFCC80' } },
  noteLady: { head: 'girl', body: 'adult', hair: '#26A69A', style: 'long', top: { t: 'coat', c: '#5C6BC0', inner: '#FFF' }, legs: { t: 'pants', c: '#37474F' }, shoes: { t: 'boot', c: '#3E2723' } },
  fan: { head: 'girl', body: 'adult', hair: '#FF7043', style: 'ponytail', top: { t: 'hoodie', c: '#43A047' }, legs: { t: 'jeans', c: '#2E3F66' }, shoes: { t: 'sneaker', c: '#FFF', sole: '#43A047' } },
};

// ---- expressions ----
const EXPR = {
  neutral: {},
  happy: { brow: -4, smile: 0.55, eye: 0.92 },
  grin: { brow: -6, smile: 0.85, open: 0.35, teeth: 1, eye: 0.75 },
  laugh: { brow: -8, smile: 0.8, open: 0.75, teeth: 1, eye: 0.3 },
  sad: { browRot: 14, brow: -3, smile: -0.5, eye: 0.82 },
  angry: { browRot: -18, brow: 7, smile: -0.35, eye: 0.85 },
  surprised: { brow: -15, eyeS: 1.25, open: 0.55, mw: 0.62 },
  shocked: { brow: -20, eyeS: 1.4, open: 0.85, mw: 0.7, sweat: 1 },
  worried: { browRot: 12, brow: -6, smile: -0.25, sweat: 1 },
  smug: { brow: 2, smile: 0.35, eye: 0.55 },
  deadpan: { brow: 4, eye: 0.5, smile: -0.05 },
  sleepy: { eye: 0.25, brow: 3, smile: 0.05 },
  asleep: { eye: 0.03, brow: 2, smile: 0.15, zzz: 1 },
  cry: { browRot: 16, brow: -4, smile: -0.6, eye: 0.55, tears: 1 },
  scream: { browRot: -14, brow: 3, open: 1.0, mw: 1.0, eye: 0.05, teeth: 0 },
  disgust: { browRot: -10, smile: -0.6, eye: 0.6 },
  dreamy: { brow: -5, eye: 0.5, smile: 0.45, blush: 1, hearts: 1 },
  determined: { browRot: -10, brow: 3, eye: 0.9, smile: 0 },
  embarrassed: { browRot: 10, smile: -0.1, blush: 1, sweat: 1, eye: 0.8 },
  annoyed: { brow: 5, browRot: -6, eye: 0.6, smile: -0.25 },
  wince: { browRot: -12, eye: 0.15, smile: -0.5, open: 0.2 },
  awe: { brow: -12, eyeS: 1.15, open: 0.3, mw: 0.7 },
  soft: { browRot: 8, brow: -2, smile: 0.25, eye: 0.8 },
};
const EXPR_KEYS = ['brow', 'browRot', 'eye', 'eyeS', 'smile', 'open', 'mw', 'teeth', 'sweat', 'tears', 'blush', 'zzz', 'hearts'];
const EXPR_DEF = { brow: 0, browRot: 0, eye: 1, eyeS: 1, smile: 0, open: 0, mw: 1, teeth: 0, sweat: 0, tears: 0, blush: 0, zzz: 0, hearts: 0 };
function exprParams(name) { const e = EXPR[name] || {}; const o = {}; for (const k of EXPR_KEYS) o[k] = e[k] ?? EXPR_DEF[k]; return o; }

// ---- poses: arms [upperAngle, foreArmAngle] (0=down, +out, 180=up), legs [thigh, shin] ----
const POSE = {
  stand: { aL: [8, 4], aR: [8, 4], lL: [3, 0], lR: [3, 0] },
  relaxed: { aL: [6, -8], aR: [10, 2], lL: [5, 0], lR: [2, 0] },
  chest: { aL: [8, 4], aR: [14, -112], hR: 'open' },
  chestBoth: { aL: [14, -108], aR: [14, -112] },
  handUp: { aL: [8, 4], aR: [40, 158], hR: 'point' },
  explain: { aL: [16, -70], aR: [30, 120], hR: 'open' },
  shrug: { aL: [28, 95], aR: [28, 95], hL: 'open', hR: 'open', lean: 0, headTilt: 6 },
  point: { aL: [8, 4], aR: [82, 88], hR: 'point' },
  pointDown: { aL: [8, 4], aR: [42, 40], hR: 'point' },
  pointUp: { aL: [8, 4], aR: [150, 170], hR: 'point' },
  scratch: { aL: [8, 4], aR: [128, -150], headTilt: -6 },
  facepalm: { aL: [8, 4], aR: [22, -158], headTilt: 8 },
  hips: { aL: [38, -58], aR: [38, -58] },
  cross: { aL: [12, -100], aR: [12, -92] },
  hold: { aL: [12, -78], aR: [12, -78] },
  holdUp: { aL: [30, -150], aR: [30, -150] },
  carry: { aL: [18, -100], aR: [24, -70] },
  handsUp: { aL: [62, 168], aR: [62, 168], hL: 'open', hR: 'open' },
  cheer: { aL: [150, 175], aR: [150, 175] },
  phoneEar: { aL: [8, 4], aR: [20, -165] },
  phoneLook: { aL: [10, -95], aR: [12, -108] },
  reach: { aL: [8, 4], aR: [58, 64], hR: 'point' },
  feed: { aL: [10, -20], aR: [96, 112] },
  dangle: { aL: [10, -30], aR: [140, 150] },
  reachDown: { aL: [8, 4], aR: [40, 30], hR: 'point' },
  wave: { aL: [8, 4], aR: [140, 168], hR: 'open' },
  sitHands: { aL: [6, -40], aR: [6, -40], sit: 1 },
  clap: { aL: [16, -95], aR: [16, -95] },
  armsOut: { aL: [80, 85], aR: [80, 85], hL: 'open', hR: 'open' },
  lean: { aL: [10, -20], aR: [30, 40], lean: -8 },
  crouch: { aL: [20, 30], aR: [40, 60], hR: 'point', crouch: 1 },
  zip: { aL: [14, -70], aR: [16, -60] },
  baby: { aL: [40, 70], aR: [40, 70], lL: [20, -10], lR: [20, -10] },
  babyUp: { aL: [70, 150], aR: [70, 150], lL: [25, -15], lR: [25, -15] },
  babySit: { aL: [30, -40], aR: [30, -40], sit: 1 },
  hug: { aL: [40, -120], aR: [40, -120] },
};
function poseParams(name) {
  const p = POSE[name] || POSE.stand; const s = POSE.stand;
  return { aL: p.aL || s.aL, aR: p.aR || s.aR, lL: p.lL || s.lL, lR: p.lR || s.lR, hL: p.hL || 'fist', hR: p.hR || 'fist', sit: p.sit || 0, crouch: p.crouch || 0, lean: p.lean || 0, headTilt: p.headTilt || 0 };
}
function blendPose(a, b, t) {
  const L = (x, y) => [lerp(x[0], y[0], t), lerp(x[1], y[1], t)];
  return { aL: L(a.aL, b.aL), aR: L(a.aR, b.aR), lL: L(a.lL, b.lL), lR: L(a.lR, b.lR), hL: t < 0.5 ? a.hL : b.hL, hR: t < 0.5 ? a.hR : b.hR, sit: lerp(a.sit, b.sit, t), crouch: lerp(a.crouch, b.crouch, t), lean: lerp(a.lean, b.lean, t), headTilt: lerp(a.headTilt, b.headTilt, t) };
}

// ---- limb drawing ----
function limb(c, x0, y0, x1, y1, w0, w1, fill, opt = {}) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - Math.PI / 2;
  c.save(); c.translate(x0, y0); c.rotate(a);
  c.beginPath();
  c.moveTo(-w0 / 2, 0); c.lineTo(-w1 / 2, len); c.arc(0, len, w1 / 2, Math.PI, 0, true); c.lineTo(w0 / 2, 0); c.arc(0, 0, w0 / 2, 0, Math.PI, true); c.closePath();
  c.fillStyle = fill; c.fill();
  if (opt.pat) { c.save(); c.clip(); c.fillStyle = opt.pat; c.globalAlpha = 1; c.fillRect(-w0, -w0, w0 * 2, len + w0 * 2); c.restore(); }
  // shading: light from screen-left
  const flip = Math.cos(a) >= 0 ? 1 : -1;
  c.save(); c.clip();
  c.fillStyle = lg(c, -w0 / 2 * flip, 0, w0 / 2 * flip, 0, [[0, 'rgba(255,255,255,0.16)'], [0.45, 'rgba(255,255,255,0)'], [0.75, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.22)']]);
  c.fillRect(-w0, -w0, w0 * 2, len + w0 * 2);
  if (opt.cuff) { c.fillStyle = opt.cuff; c.fillRect(-w1, len - 12, w1 * 2, 14); }
  if (opt.stripe) { c.fillStyle = opt.stripe; c.fillRect(-w0, len * 0.35, w0 * 2, 8); }
  c.restore();
  if (opt.outline) { c.strokeStyle = opt.outline; c.lineWidth = 3; c.stroke(); }
  c.restore();
}

function handSkin(type) { return rgbStr(SKIN[type].face); }
function neckSkin(type) { return rgbStr(SKIN[type].neck); }

// draws the hand sprite at the wrist, oriented along `ang` (radians, direction of forearm)
function drawHand(c, type, wx, wy, ang, side, kind, scale) {
  // skin-matched hand for this face; the girl borrows the long-face hand shape
  const img = IMG[type + '.handfit'], skinT = type;
  if (type === 'girl') { type = 'long'; scale *= 1.0; }
  const m = CHARMETA[type], hm = m.hand;
  const up = !!hm.up;
  c.save(); c.translate(wx, wy); c.rotate(ang - Math.PI / 2 + (up ? Math.PI : 0));
  const mir = (side < 0) !== up ? -1 : 1; // thumb towards the body
  c.scale(mir * scale, scale);
  const ox = hm.wrist[0] - hm.x, oy = hm.wrist[1] - hm.y;
  c.drawImage(img, -ox, -oy + (up ? 6 : -6));
  if (kind === 'point') {
    // index finger (skin capsule) sticking out of the fist
    const sk = SKIN[skinT].face;
    const dir = up ? -1 : 1;
    const fx = (up ? 0 : -6), fy = dir * (hm.h * 0.62 - 6);
    const L = hm.h * 0.42, wdt = hm.w * 0.17;
    c.save(); c.translate(fx, fy);
    c.beginPath(); c.moveTo(-wdt / 2, 0); c.lineTo(-wdt / 2, dir * L); c.arc(0, dir * L, wdt / 2, Math.PI, 0, dir < 0); c.lineTo(wdt / 2, 0); c.closePath();
    c.fillStyle = rgbStr(sk); c.fill();
    c.fillStyle = lg(c, -wdt / 2, 0, wdt / 2, 0, [[0, 'rgba(255,255,255,0.25)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.25)']]); c.fill();
    if (CHARMETA[skinT].style === '2d') { c.strokeStyle = '#3a1a10'; c.lineWidth = 5; c.stroke(); }
    c.restore();
  }
  c.restore();
}

// ---- head accessories ----
function drawAcc(c, type, acc, layer) {
  const m = CHARMETA[type]; const ox = -m.neck[0], oy = -m.neck[1];
  const [name, arg] = acc.split(':');
  const ex = m.eyes[0] + ox, ey = m.eyes[1] + oy, nx = m.nose[0] + ox, ny = m.nose[1] + oy;
  const fw = m.faceR - m.faceL, top = m.skullTop + oy, cx = (m.faceL + m.faceR) / 2 + ox;
  if (layer === 'front') {
    if (name === 'glasses' || name === 'glassesF') {
      const sp = type === 'long' ? 26 : type === 'girl' ? 98 : 48; const r = type === 'long' ? 24 : type === 'girl' ? 62 : 34;
      c.save(); c.lineWidth = type === 'girl' ? 7 : 6; c.strokeStyle = name === 'glassesF' ? '#7B1FA2' : '#2B2B30';
      for (const s of [-1, 1]) { ell(c, ex + s * sp, ey + 2, r, r * 0.8); c.fillStyle = 'rgba(200,230,255,0.18)'; c.fill(); c.stroke(); }
      line(c, ex - sp + r, ey, ex + sp - r, ey, c.strokeStyle, 5);
      c.restore();
    }
    if (name.startsWith('mustache') || name === 'pushBroom') {
      const col = name === 'mustacheWhite' ? '#ECECEC' : name === 'mustacheGrey' ? '#B8B8BE' : '#3B2A22';
      const w = name === 'pushBroom' ? 150 : (type === 'cody' ? 190 : 130), h = name === 'pushBroom' ? 46 : (type === 'cody' ? 50 : 40);
      const y = ny + (type === 'long' ? 30 : 4);
      c.save(); c.fillStyle = col;
      c.beginPath(); c.moveTo(nx - w / 2, y + h * 0.75); c.quadraticCurveTo(nx - w * 0.42, y - 6, nx, y + 4); c.quadraticCurveTo(nx + w * 0.42, y - 6, nx + w / 2, y + h * 0.75);
      const nS = 7; for (let i = nS; i >= 0; i--) { const xx = nx - w / 2 + w * i / nS; c.quadraticCurveTo(xx + w / nS / 2, y + h * (1.05 + 0.1 * Math.sin(i * 1.7)), xx, y + h * 0.78); }
      c.closePath(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = rg(c, nx - w * 0.2, y + h * 0.2, 4, w * 0.6, [[0, 'rgba(255,255,255,0.35)'], [0.6, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.25)']]); c.fill();
      if (name === 'pushBroom') { c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 2; for (let i = -6; i <= 6; i++) line(c, nx + i * 11, y + 10, nx + i * 11.5, y + h * 0.8, 'rgba(0,0,0,0.25)', 2); }
      c.restore();
    }
    if (name === 'stubble') { c.save(); c.globalAlpha = 0.18; c.fillStyle = '#2a1a10'; const my = m.mouth[1] + oy; ell(c, m.mouth[0] + ox, my + 30, fw * 0.42, 70); c.fill(); c.restore(); }
    if (name === 'cap' || name === 'beanie' || name === 'scrubCap') {
      const col = arg || '#7FB3E0';
      const w = (fw + 60) * (type === 'long' ? 1.05 : 1), y = top + (type === 'long' ? -10 : 20);
      c.save(); c.fillStyle = name === 'scrubCap' ? '#7FB3E0' : col;
      c.beginPath(); c.ellipse(cx, y + 30, w / 2, w * 0.36, 0, Math.PI, 0); c.closePath(); c.fill();
      c.fillStyle = lg(c, cx - w / 2, 0, cx + w / 2, 0, [[0, 'rgba(255,255,255,0.18)'], [1, 'rgba(0,0,0,0.2)']]); c.fill();
      if (name === 'cap') { c.fillStyle = shade(col, -0.25); ell(c, cx + w * 0.18, y + 34, w * 0.42, 16); c.fill(); }
      if (name === 'beanie') { c.fillStyle = shade(col, -0.2); fillRR(c, cx - w / 2, y + 16, w, 30, 12, shade(col, -0.2)); }
      c.restore();
    }
    if (name === 'headset') {
      c.save(); c.strokeStyle = '#1b1b1f'; c.lineWidth = 12; c.beginPath(); c.ellipse(cx, top + 60, fw / 2 + 40, fw * 0.55, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      fillRR(c, m.earR[0] + ox - 14, m.earR[1] + oy - 34, 36, 70, 14, '#1b1b1f');
      line(c, m.earR[0] + ox, m.earR[1] + oy + 30, m.mouth[0] + ox + 60, m.mouth[1] + oy - 10, '#1b1b1f', 5);
      fillEll(c, m.mouth[0] + ox + 60, m.mouth[1] + oy - 10, 9, 9, '#333');
      c.restore();
    }
    if (name === 'goggles') {
      c.save(); c.strokeStyle = '#1E88E5'; c.lineWidth = 9;
      const sp = type === 'long' ? 30 : 50, r = type === 'long' ? 30 : 40;
      line(c, m.faceL + ox, ey, m.faceR + ox, ey, '#1565C0', 10);
      for (const s of [-1, 1]) { ell(c, ex + s * sp, ey + 2, r, r * 0.82); c.fillStyle = 'rgba(120,200,255,0.35)'; c.fill(); c.stroke(); }
      c.restore();
    }
    if (name === 'tie') { /* handled on body */ }
  }
}

// girl hair extensions (2-D style: flat fill + dark outline + highlight)
function hairPiece(c, type, style, col, layer) {
  if (type !== 'girl' || !style || style === 'bob') return;
  const m = CHARMETA[type]; const ox = -m.neck[0], oy = -m.neck[1];
  const cx = 588 + ox, top = 405 + oy, L = 250 + ox, R = 925 + ox, bot = 945 + oy;
  const base = col || '#E8861E';
  const draw = (fn) => { c.save(); fn(); c.fillStyle = base; c.fill(); c.save(); c.clip(); c.fillStyle = lg(c, L, 0, R, 0, [[0, 'rgba(255,255,255,0.22)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.22)']]); c.fillRect(L - 300, top - 400, 1400, 1400); c.restore(); c.strokeStyle = '#3a1a10'; c.lineWidth = 5; c.stroke(); c.restore(); };
  if (layer === 'back') {
    if (style === 'long') draw(() => { c.beginPath(); c.moveTo(L + 40, top + 250); c.quadraticCurveTo(L - 40, bot + 120, L + 10, bot + 230); c.quadraticCurveTo(cx, bot + 300, R - 10, bot + 230); c.quadraticCurveTo(R + 40, bot + 120, R - 40, top + 250); c.closePath(); });
    if (style === 'big') {
      const blobs = c2 => { c2.beginPath(); c2.ellipse(cx, top + 330, 372, 320, 0, 0, TAU); for (let i = 0; i < 7; i++) { const a0 = Math.PI * (0.98 + i * 0.173); c2.moveTo(cx + Math.cos(a0) * 330 + 110, top + 300 + Math.sin(a0) * 290); c2.arc(cx + Math.cos(a0) * 330, top + 300 + Math.sin(a0) * 290, 110, 0, TAU); } };
      c.save(); blobs(c); c.strokeStyle = '#3a1a10'; c.lineWidth = 10; c.stroke(); c.fillStyle = base; c.fill();
      c.clip(); c.fillStyle = lg(c, L, 0, R, 0, [[0, 'rgba(255,255,255,0.25)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.2)']]); c.fillRect(L - 300, top - 300, 1400, 1400); c.restore();
    }
    if (style === 'ponytail') draw(() => { c.beginPath(); c.moveTo(R - 60, top + 120); c.quadraticCurveTo(R + 170, top + 160, R + 120, bot + 120); c.quadraticCurveTo(R + 60, bot + 200, R + 10, bot + 60); c.quadraticCurveTo(R + 40, top + 250, R - 70, top + 190); c.closePath(); });
    if (style === 'pigtails') for (const s of [-1, 1]) draw(() => { const x = s < 0 ? L + 10 : R - 10; c.beginPath(); c.ellipse(x + s * 90, top + 330, 85, 150, s * 0.5, 0, TAU); });

  } else {
    if (style === 'bun') draw(() => { c.beginPath(); c.arc(cx, top - 20, 105, 0, TAU); });
    if (style === 'braid') { for (let i = 0; i < 5; i++) draw(() => { c.beginPath(); c.ellipse(R - 70 - i * 6, bot - 10 + i * 50, 46 - i * 3, 34, 0.35, 0, TAU); }); fillEll(c, R - 100, bot + 240, 22, 16, '#FFD54F'); }
    if (style === 'pigtails') for (const s of [-1, 1]) { const x = (s < 0 ? L + 10 : R - 10); fillEll(c, x, top + 210, 26, 26, '#FF4081'); }
    if (style === 'ponytail') fillEll(c, R - 40, top + 160, 24, 24, '#FFFFFF');
  }
}

// ---- face ----
function blinkAmt(t, seed) {
  const period = 3.3 + hash(seed) * 1.6;
  const k = Math.floor(t / period), st = k * period + hash(k * 31 + seed) * (period - 0.3);
  const d = t - st; if (d < 0 || d > 0.16) return 0;
  return Math.sin(d / 0.16 * Math.PI);
}

function drawFace(c, type, ex, t, seed, look) {
  const m = CHARMETA[type]; const ox = -m.neck[0], oy = -m.neck[1];
  const lx = (look ? look[0] : 0) * (type === 'girl' ? 10 : 6), ly = (look ? look[1] : 0) * 4;
  // brows
  const bUp = -ex.brow * (type === 'girl' ? 2.2 : 1.6), rot = ex.browRot * Math.PI / 180;
  const drawBrow = (key, side, src) => {
    const b = src || m[key]; const img = IMG[type + '.' + (src ? 'brow' : key)];
    const cx = b.x + b.w / 2 + ox + lx * 0.5, cy = b.y + b.h / 2 + oy + bUp + ly * 0.5;
    c.save(); c.translate(cx, cy); c.rotate(side < 0 ? -rot : rot);
    if (src) c.drawImage(img, b.sx, 0, b.w, b.h, -b.w / 2, -b.h / 2, b.w, b.h); else c.drawImage(img, -b.w / 2, -b.h / 2);
    c.restore();
  };
  if (m.brow) { const b = m.brow; const hw = Math.floor(b.w / 2); drawBrow('brow', -1, { x: b.x, y: b.y, w: hw, h: b.h, sx: 0 }); drawBrow('brow', 1, { x: b.x + hw, y: b.y, w: b.w - hw, h: b.h, sx: hw }); }
  else { drawBrow('browL', -1); drawBrow('browR', 1); }
  // eyes (blink = squash)
  const bl = blinkAmt(t, seed);
  const open = clamp(ex.eye * (1 - bl * 0.95), 0.04, 1.5);
  for (const k of ['eyeL', 'eyeR']) {
    const e = m[k], img = IMG[type + '.' + k];
    const cx = e.x + e.w / 2 + ox + lx, cy = e.y + e.h / 2 + oy + ly;
    c.save(); c.translate(cx, cy); c.scale(ex.eyeS, ex.eyeS * open); c.drawImage(img, -e.w / 2, -e.h / 2); c.restore();
  }
  drawMouth(c, type, ox + lx * 0.6, oy, ex);
  // extras
  if (ex.blush > 0.05) { c.save(); c.globalAlpha = 0.35 * ex.blush; for (const s of [-1, 1]) { fillEll(c, m.mouth[0] + ox + s * (m.faceR - m.faceL) * 0.33, m.eyes[1] + oy + 90, 48, 26, '#FF5A7A'); } c.restore(); }
  if (ex.sweat > 0.05) { const sx = m.faceR + ox - 30, sy = m.skullTop + oy + 60 + ((t * 30) % 40); c.save(); c.globalAlpha = ex.sweat; c.fillStyle = '#7EC8FF'; c.beginPath(); c.moveTo(sx, sy - 26); c.quadraticCurveTo(sx + 18, sy + 2, sx, sy + 10); c.quadraticCurveTo(sx - 18, sy + 2, sx, sy - 26); c.fill(); c.strokeStyle = '#2E6E9E'; c.lineWidth = 3; c.stroke(); c.restore(); }
  if (ex.tears > 0.05) { c.save(); c.globalAlpha = 0.85 * ex.tears; for (const k of ['eyeL', 'eyeR']) { const e = m[k]; const x = e.x + e.w / 2 + ox, y = e.y + e.h + oy; const g = lg(c, 0, y, 0, y + 160, [[0, 'rgba(120,200,255,0.9)'], [1, 'rgba(120,200,255,0)']]); c.fillStyle = g; rr(c, x - 7, y, 14, 150 + Math.sin(t * 6) * 10, 7); c.fill(); } c.restore(); }
  if (ex.zzz > 0.05) { for (let i = 0; i < 3; i++) { const p = ((t * 0.45 + i / 3) % 1); textU(c, 'z', m.faceR + ox + 40 + p * 90, m.skullTop + oy - p * 160, { size: 46 + i * 10, color: `rgba(255,255,255,${(1 - p) * ex.zzz})`, stroke: `rgba(40,30,80,${(1 - p) * ex.zzz})`, sw: 8 }); } }
  if (ex.hearts > 0.05) { for (let i = 0; i < 3; i++) { const p = ((t * 0.4 + i / 3) % 1); heart(c, m.faceL + ox + (i - 1) * 140 + 200, m.skullTop + oy - 30 - p * 170, 26 + i * 4, `rgba(255,80,130,${(1 - p) * ex.hearts})`); } }
}

function heart(c, x, y, s, col) { c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath(); c.moveTo(0, s * 0.35); c.bezierCurveTo(-s * 1.2, -s * 0.5, -s * 0.4, -s * 1.3, 0, -s * 0.5); c.bezierCurveTo(s * 0.4, -s * 1.3, s * 1.2, -s * 0.5, 0, s * 0.35); c.fill(); c.restore(); }

function drawMouth(c, type, ox, oy, ex) {
  const m = CHARMETA[type];
  const U = m.lipU, Lo = m.lipL, cr = m.crease;
  const x0 = Math.min(U.x, Lo.x), x1 = Math.max(U.x + U.w, Lo.x + Lo.w);
  const cx = (cr[0][0] + cr[cr.length - 1][0]) / 2, hw = (cr[cr.length - 1][0] - cr[0][0]) / 2;
  const lipH = (Lo.y + Lo.h) - U.y;
  const open = clamp(ex.open, 0, 1.2), smile = ex.smile, mw = ex.mw;
  const gap = open * lipH * 0.55, S = lipH * 0.16;
  const crY = x => { if (x <= cr[0][0]) return cr[0][1]; for (let i = 1; i < cr.length; i++) if (x <= cr[i][0]) { const a = cr[i - 1], b = cr[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return cr[cr.length - 1][1]; };
  const prof = x => { const u = clamp((x - cx) / hw, -1, 1); return Math.pow(Math.max(0, 1 - u * u), 0.55); };
  const sOff = x => { const u = clamp((x - cx) / (hw * 1.05), -1.2, 1.2); return -smile * S * (u * u) + smile * S * 0.3; };
  const X = x => cx + (x - cx) * mw + ox;
  if (gap > 0.5) {
    const N = 24, top = [], bot = [];
    for (let i = 0; i <= N; i++) { const x = cr[0][0] + (cr[cr.length - 1][0] - cr[0][0]) * i / N; const y = crY(x) + sOff(x); top.push([X(x), y - gap * 0.3 * prof(x) + oy]); bot.push([X(x), y + gap * 0.7 * prof(x) + oy]); }
    c.save(); c.beginPath(); c.moveTo(top[0][0], top[0][1]); for (const p of top) c.lineTo(p[0], p[1]); for (let i = bot.length - 1; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.closePath();
    c.fillStyle = '#4A1418'; c.fill(); c.clip();
    const midY = (top[N / 2][1] + bot[N / 2][1]) / 2;
    fillEll(c, X(cx), bot[N / 2][1], hw * 0.45 * mw, gap * 0.45, '#C2505A');
    if (ex.teeth > 0.5) { c.fillStyle = '#FBFBF7'; c.fillRect(X(cx) - hw * mw, top[N / 2][1] - 4, hw * 2 * mw, Math.min(gap * 0.32, 26) + 4); }
    void midY; c.restore();
  }
  const plain = gap <= 0.5 && Math.abs(smile) < 0.02 && Math.abs(mw - 1) < 0.01;
  const sw = type === 'girl' ? 3 : 5, N = Math.ceil((x1 - x0) / sw);
  for (const [L, key, dir] of [[Lo, 'lipL', 0.7], [U, 'lipU', -0.3]]) {
    const img = IMG[type + '.' + key];
    if (plain) { c.drawImage(img, L.x + ox, L.y + oy); continue; }
    for (let i = 0; i < N; i++) {
      const xs = x0 + i * sw, xc = xs + sw / 2;
      const sx = xs - L.x; if (sx + sw < 0 || sx > L.w) continue;
      const sxc = clamp(sx, 0, L.w), swc = Math.min(sw, L.w - sxc);
      if (swc <= 0) continue;
      const dy = sOff(xc) + dir * gap * prof(xc);
      c.drawImage(img, sxc, 0, swc, L.h, X(L.x + sxc) - 0.75, L.y + oy + dy, swc * mw + 1.5, L.h);
    }
  }
}

// ---- full character ----
// text drawn on a character: never mirrored when the character faces left
function textU(c, str, x, y, o) {
  const m = c.getTransform();
  if (m.a * m.d - m.b * m.c < 0) { c.save(); c.translate(x, y); c.scale(-1, 1); text(c, str, 0, 0, o); c.restore(); if (!/^[AHIMOTUVWXY80 ]*$/.test(String(str)) || String(str) !== [...String(str)].reverse().join('')) window.__mirText = (window.__mirText || 0) + 1; }
  else text(c, str, x, y, o);
}
// a: {who, x, y, s, flip, pose, ex, look, talk, rot, alpha, ...}  (x,y = point between the feet)
function drawActor(c, a, t) {
  const def = CH[a.who]; if (!def) return;
  const type = def.head, m = CHARMETA[type], B = BODY[def.body];
  const seed = (a.seed ?? hash(a.who.length * 97 + a.who.charCodeAt(0)) * 1000) | 0;
  const P = a.P; // resolved pose params
  const ex = a.E; // resolved expression params
  c.save();
  c.globalAlpha *= a.alpha ?? 1;
  c.translate(a.x, a.y);
  const sc = a.s * (a.sy || 1);
  if (a.rot) c.rotate(a.rot);
  c.scale(a.flip ? -a.s : a.s, sc);
  if (a.shadow !== false && !a.noShadow) groundShadow(c, 0, 0, 150, 0.25);
  // vertical layout
  const crouch = P.crouch || 0, sit = P.sit || 0;
  const legLen = B.th + B.sh;
  const thF = lerp(1, 0.32, sit); // foreshortened thighs when seated
  const hipY = -(B.th * thF * lerp(1, 0.55, crouch) + B.sh * lerp(1, 0.75, crouch) + B.foot) + (a.bob || 0);
  const breath = Math.sin(t * 2.2 + seed) * 1.6;
  c.translate(0, hipY);
  // legs
  if (a.legs !== false) drawLegs(c, def, B, P, sit, crouch, t, a);
  // torso & everything above rotates with lean
  c.save();
  c.rotate((P.lean + (a.lean || 0)) * Math.PI / 180 + (def.stoop || 0) * Math.PI / 180 * 0.5);
  c.translate(0, breath * 0.3);
  const T = B.torso;
  // back hair (long/ponytail) drawn behind torso
  const hs = m.scale * B.head * (a.headScale || 1);
  const neckY = -T - B.neck * (type === 'girl' ? 0.3 : 1);
  const tilt = (P.headTilt + (a.headTilt || 0)) * Math.PI / 180 + wob(t, 0.35, seed) * 0.03;
  const headX = (a.headX || 0), headY = neckY + breath * 0.5 + (a.headY || 0);
  if (def.style && def.style !== 'bob') { c.save(); c.translate(headX, headY); c.rotate(tilt); c.scale(hs, hs); hairPiece(c, type, def.style, def.hair || '#E8861E', 'back'); c.restore(); }
  if (a.armsBehind) drawArms(c, def, B, P, t, a, true);
  drawTorso(c, def, B, t, a);
  // neck
  const nw = (def.neckW || m.neckW) * hs;
  { // neck: same light-to-shade tones as the bottom of this face, soft shadow under the chin
    const y0 = headY - 10, y1 = -T + 14, sk = SKIN[type];
    c.save(); rr(c, headX - nw / 2, y0, nw, y1 - y0 + nw * 0.3, nw * 0.3);
    c.fillStyle = lg(c, headX - nw / 2, 0, headX + nw / 2, 0, [[0, rgbStr(sk.neckL)], [1, rgbStr(sk.neckR)]]); c.fill();
    c.clip(); c.fillStyle = lg(c, 0, y0, 0, y0 + Math.max(36, (y1 - y0) * 0.7), [[0, 'rgba(70,25,10,0.30)'], [1, 'rgba(70,25,10,0)']]); c.fillRect(headX - nw, y0, nw * 2, y1 - y0 + nw);
    c.restore(); }
  if (m.style === '2d') { c.save(); c.strokeStyle = '#3a1a10'; c.lineWidth = 4; for (const s_ of [-1, 1]) line(c, headX + s_ * nw / 2, headY - 10, headX + s_ * nw * 0.48, -T + 14, '#3a1a10', 4); c.restore(); }
  // head
  c.save(); c.translate(headX, headY); c.rotate(tilt); c.scale(hs, hs);
  const hm = m.head;
  c.drawImage(headImage(type, def.hair), hm.x - m.neck[0], hm.y - m.neck[1]);
  if (a.earsRed) { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.55; for (const e of [m.earL, m.earR]) fillEll(c, e[0] - m.neck[0], e[1] - m.neck[1], 45, 62, '#FF2A2A'); c.restore(); }
  if (a.flash) { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a.flash; c.fillStyle = '#fff'; c.fillRect(-1000, -1500, 2000, 2000); c.restore(); }
  drawFace(c, type, ex, t, seed, a.look);
  for (const ac of (def.acc || []).concat(a.acc || [])) drawAcc(c, type, ac, 'front');
  if (type === 'girl') { hairPiece(c, type, def.style, def.hair || '#E8861E', 'front'); if (def.clip || a.clip) { const cl = m.clip; c.drawImage(IMG['girl.clip'], cl.x - m.neck[0], cl.y - m.neck[1]); } }
  if (a.sweatBig) { for (let i = 0; i < 2; i++) { const p = (t * 0.9 + i * 0.5) % 1; fillEll(c, (m.faceL - m.neck[0]) + 20 + i * 330, (m.skullTop - m.neck[1]) + 60 + p * 120, 10, 16, `rgba(140,210,255,${1 - p})`); } }
  c.restore();
  // arms on top
  if (!a.armsBehind) drawArms(c, def, B, P, t, a, false);
  c.restore();
  c.restore();
}

function legStyle(def) { const L = def.legs; return L; }

function drawLegs(c, def, B, P, sit, crouch, t, a) {
  const L = def.legs, col = L.c;
  const skin = handSkin(def.head);
  const pants = L.t === 'jeans' || L.t === 'pants';
  const shorts = L.t === 'shorts';
  const thF = lerp(1, 0.32, sit);
  for (const side of [-1, 1]) {
    const lg_ = side < 0 ? P.lL : P.lR;
    const hx = side * B.hipW * 0.62, hy = 0;
    const a1 = (lg_[0] + crouch * 38) * Math.PI / 180, a2 = (lg_[1] - crouch * 30) * Math.PI / 180;
    const th = B.th * thF * lerp(1, 0.8, crouch);
    const kx = hx + side * Math.sin(a1) * th, ky = hy + Math.cos(a1) * th;
    const sh = B.sh * lerp(1, 0.85, crouch);
    const fx = kx + side * Math.sin(a2) * sh, fy = ky + Math.cos(a2) * sh;
    const fill = pants || shorts ? col : (L.t === 'gown' || L.t === 'skirt' ? skin : skin);
    const pat = L.t === 'jeans' ? PAT.denim : null;
    if (sit > 0.5) { fillEll(c, kx, ky, B.legW * 0.62, B.legW * 0.55, pants ? col : skin); }
    limb(c, hx, hy, kx, ky, B.legW, B.legW * 0.92, pants || shorts ? col : skin, { pat });
    limb(c, kx, ky, fx, fy, B.legW * 0.9, B.legW * 0.82, pants ? col : skin, { pat, cuff: pants ? shade(col, -0.18) : null });
    drawShoe(c, def.shoes, fx, fy, side, B, t, a);
  }
  // pelvis / waist block
  if (pants || shorts) { fillRR(c, -B.hipW - 10, -26, (B.hipW + 10) * 2, 52, 22, col); if (L.t === 'jeans') { c.save(); rr(c, -B.hipW - 10, -26, (B.hipW + 10) * 2, 52, 22); c.clip(); c.fillStyle = PAT.denim; c.fillRect(-200, -60, 400, 120); c.restore(); } }
  if (L.t === 'skirt' || L.t === 'gown') {
    const len = L.t === 'gown' ? (B.th + B.sh) * 0.85 : B.th * 0.9;
    const w0 = B.hipW + 14, w1 = B.hipW + 46;
    c.save(); c.beginPath(); c.moveTo(-w0, -30); c.lineTo(w0, -30); c.quadraticCurveTo(w1 + 4, len * 0.6, w1, len); c.quadraticCurveTo(0, len + 16, -w1, len); c.quadraticCurveTo(-w1 - 4, len * 0.6, -w0, -30); c.closePath();
    c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = lg(c, -w1, 0, w1, 0, [[0, 'rgba(255,255,255,0.18)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.22)']]); c.fillRect(-w1 - 10, -40, w1 * 2 + 20, len + 60); c.restore(); c.restore();
  }
}

function drawShoe(c, S, x, y, side, B, t, a) {
  if (!S) return;
  const w = B.legW * 1.25, h = B.foot;
  c.save(); c.translate(x, y);
  const col = S.c;
  if (S.t === 'heel') { fillRR(c, -w * 0.45 + side * 6, -4, w * 0.9, h * 0.8, 10, col); }
  else {
    fillRR(c, -w / 2 + side * 8, -6, w, h + 4, h * 0.55, col);
    if (S.t === 'sneaker' || S.t === 'lightup') { fillRR(c, -w / 2 + side * 8, h - 8, w, 10, 5, S.sole || '#ddd'); }
    if (S.t === 'lightup') {
      const on = (Math.floor(t * 6 + (side > 0 ? 1 : 0)) % 2) === 0;
      const cols = ['#FF4FA3', '#4FD2FF', '#FFE14F'];
      for (let i = 0; i < 3; i++) { const cc = cols[(i + (on ? 0 : 1)) % 3]; fillEll(c, -w / 2 + side * 8 + 12 + i * (w - 24) / 2, h - 3, 6, 4, cc); }
      if (a && a.glow !== false) { c.globalAlpha = 0.35; fillEll(c, side * 8, h, w * 0.7, 12, on ? '#FF4FA3' : '#4FD2FF'); }
    }
    if (S.t === 'boot') fillRR(c, -w / 2 + side * 8, h - 6, w, 8, 4, shade(col, -0.35));
  }
  c.restore();
}

function topSpec(def) { return def.top || { t: 'tee', c: '#888' }; }

function drawTorso(c, def, B, t, a) {
  const S = topSpec(def), T = B.torso, sw = B.shW, hw = B.hipW + 10;
  const col = S.c, type = def.head, m = CHARMETA[type];
  const nw = (def.neckW || m.neckW) * m.scale * B.head;
  const hem = S.t === 'labcoat' || S.t === 'coat' ? B.th * 0.75 : S.t === 'dress' ? 6 : 20;
  const path = () => {
    c.beginPath();
    c.moveTo(-nw / 2 - 8, -T);
    c.quadraticCurveTo(-sw - 6, -T - 2, -sw - 2, -T + 34);
    c.lineTo(-hw - (S.t === 'labcoat' || S.t === 'coat' ? 22 : 2), hem);
    c.quadraticCurveTo(0, hem + 10, hw + (S.t === 'labcoat' || S.t === 'coat' ? 22 : 2), hem);
    c.lineTo(sw + 2, -T + 34);
    c.quadraticCurveTo(sw + 6, -T - 2, nw / 2 + 8, -T);
    c.closePath();
  };
  // hood behind neck
  if (S.t === 'hoodie') { fillEll(c, 0, -T - 4, nw * 0.62 + 20, 34, shade(col, -0.22)); }
  path(); c.fillStyle = col; c.fill();
  c.save(); path(); c.clip();
  const pat = { sweater: PAT.knit, hoodie: PAT.fleece, jacket: PAT.fleece, flannel: PAT.plaid, cardigan: PAT.knit, letterman: PAT.fleece, coat: PAT.fleece }[S.t];
  if (pat) { c.fillStyle = pat; c.fillRect(-300, -T - 60, 600, T + 300); }
  // inner shirt / open front
  if (['cardigan', 'jacket', 'labcoat', 'blazer', 'vest', 'coat', 'suit', 'letterman'].includes(S.t)) {
    const inner = S.t === 'suit' ? '#F4F4F4' : (S.inner || '#eee');
    c.fillStyle = inner; poly(c, [-nw / 2 + 2, -T, nw / 2 - 2, -T, 30, hem, -30, hem]); c.fill();
    c.strokeStyle = shade(col, -0.3); c.lineWidth = 4; line(c, -nw / 2 + 2, -T, -28, hem, shade(col, -0.3), 4); line(c, nw / 2 - 2, -T, 28, hem, shade(col, -0.3), 4);
    if (S.t === 'suit' || S.t === 'labcoat') { c.fillStyle = S.tie || '#3949AB'; poly(c, [-9, -T + 4, 9, -T + 4, 12, -T + 90, 0, -T + 110, -12, -T + 90]); c.fill(); }
    if (S.t === 'cardigan') for (let i = 0; i < 4; i++) fillEll(c, -32 + 8, -T + 50 + i * 42, 5, 5, shade(col, -0.35));
    if (S.t === 'letterman') { c.fillStyle = '#EDE6D6'; textU(c, 'H', -sw * 0.5, -T * 0.55, { size: 52, color: '#EDE6D6', font: 'Nunito', weight: 900 }); }
  }
  if (S.t === 'overalls') { c.fillStyle = S.inner; c.fillRect(-300, -T - 50, 600, T * 0.45 + 50); fillRR(c, -hw + 10, -T * 0.62, hw * 2 - 20, T * 0.7, 10, col); line(c, -hw + 18, -T * 0.6, -nw / 2 - 6, -T, col, 14); line(c, hw - 18, -T * 0.6, nw / 2 + 6, -T, col, 14); }
  if (S.t === 'apron') { fillRR(c, -hw + 6, -T * 0.72, hw * 2 - 12, T * 0.9, 12, col); line(c, -hw + 14, -T * 0.7, -nw / 2 - 4, -T, col, 10); line(c, hw - 14, -T * 0.7, nw / 2 + 4, -T, col, 10); }
  if (S.t === 'dress') { c.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 26; i++) { const r2 = rng(i + 5); fillEll(c, (r2() - 0.5) * sw * 1.8, -T + r2() * T, 3, 3, 'rgba(255,240,200,0.8)'); } }
  // shading
  c.fillStyle = lg(c, -sw, 0, sw, 0, [[0, 'rgba(255,255,255,0.18)'], [0.45, 'rgba(255,255,255,0)'], [0.8, 'rgba(0,0,0,0.08)'], [1, 'rgba(0,0,0,0.24)']]);
  c.fillRect(-300, -T - 60, 600, T + 300);
  c.fillStyle = lg(c, 0, -T, 0, hem, [[0, 'rgba(0,0,0,0.0)'], [0.85, 'rgba(0,0,0,0.0)'], [1, 'rgba(0,0,0,0.12)']]); c.fillRect(-300, -T - 60, 600, T + 300);
  c.restore();
  // collars & details
  if (S.t === 'sweater') { c.save(); c.strokeStyle = shade(col, -0.16); c.lineWidth = 12; c.beginPath(); c.ellipse(0, -T + 2, nw / 2 + 6, 16, 0, 0, Math.PI); c.stroke(); c.restore(); fillRR(c, -hw - 2, hem - 16, hw * 2 + 4, 18, 9, shade(col, -0.12)); }
  if (S.t === 'hoodie') { fillRR(c, -sw * 0.62, -T * 0.42, sw * 1.24, T * 0.36, 16, shade(col, -0.1)); line(c, -14, -T + 6, -18, -T + 70, '#F2F2F2', 4); line(c, 14, -T + 6, 18, -T + 70, '#F2F2F2', 4); fillRR(c, -hw - 2, hem - 16, hw * 2 + 4, 18, 9, shade(col, -0.15)); }
  if (S.t === 'tee' || S.t === 'jersey' || S.t === 'scrubs' || S.t === 'uniform' || S.t === 'polo') {
    c.save(); c.strokeStyle = shade(col, -0.2); c.lineWidth = 8;
    if (S.t === 'scrubs') { c.beginPath(); c.moveTo(-nw / 2 - 2, -T); c.lineTo(0, -T + 46); c.lineTo(nw / 2 + 2, -T); c.stroke(); }
    else { c.beginPath(); c.ellipse(0, -T + 2, nw / 2 + 4, 12, 0, 0, Math.PI); c.stroke(); }
    c.restore();
    if (S.t === 'polo') { fillPoly(c, [-nw / 2 - 6, -T, -4, -T + 30, -nw / 2 - 30, -T + 26], shade(col, 0.15)); fillPoly(c, [nw / 2 + 6, -T, 4, -T + 30, nw / 2 + 30, -T + 26], shade(col, 0.15)); for (let i = 0; i < 2; i++) fillEll(c, 0, -T + 40 + i * 20, 4, 4, '#fff'); }
    if (S.print) textU(c, S.print, 0, -T * 0.55, { size: S.print.length > 6 ? 22 : 30, color: '#FFFFFF', font: 'Nunito', weight: 900 });
    if (S.num) textU(c, S.num, 0, -T * 0.5, { size: 70, color: '#FFFFFF', font: 'Nunito', weight: 900, stroke: shade(col, -0.35), sw: 6 });
  }
  if (S.t === 'coverall') { fillRR(c, sw * 0.12, -T * 0.78, 40, 34, 6, shade(col, -0.15)); line(c, 0, -T + 10, 0, hem, shade(col, -0.25), 4); }
  if (S.tag) { fillRR(c, -sw * 0.75, -T * 0.72, S.tag.length > 4 ? 84 : 62, 26, 6, '#FFFFFF'); textU(c, S.tag, -sw * 0.75 + (S.tag.length > 4 ? 42 : 31), -T * 0.72 + 14, { size: S.tag.length > 4 ? 14 : 18, color: '#222', font: 'Nunito', weight: 900 }); }
  if (S.t === 'labcoat') { fillRR(c, sw * 0.2, -T * 0.6, 34, 40, 4, '#E3E7EE'); line(c, sw * 0.3, -T * 0.6, sw * 0.3, -T * 0.6 + 26, '#3949AB', 4); }
  if (a.tie) { const tc = a.tie; fillPoly(c, [-7, -T + 8, 7, -T + 8, 9, -T + 52, 0, -T + 62, -9, -T + 52], tc); fillRR(c, -11, -T + 2, 22, 12, 4, shade(tc, -0.2)); }
}

function sleeveSpec(def) {
  const S = topSpec(def);
  const short = ['tee', 'jersey', 'scrubs', 'polo', 'dress', 'overalls'].includes(S.t);
  const col = S.t === 'letterman' ? S.sleeve : S.t === 'overalls' || S.t === 'apron' ? S.inner : S.c;
  return { short, col, pat: { sweater: PAT.knit, hoodie: PAT.fleece, jacket: PAT.fleece, flannel: PAT.plaid, cardigan: PAT.knit, letterman: PAT.fleece, coat: PAT.fleece }[S.t], cuff: ['sweater', 'hoodie', 'cardigan', 'letterman'].includes(S.t) ? shade(col, -0.16) : null };
}

function drawArms(c, def, B, P, t, a, behind) {
  const type = def.head, m = CHARMETA[type];
  const sl = sleeveSpec(def), skin = handSkin(type);
  const T = B.torso;
  const hs = m.scale * B.head * (B === BODY.baby ? 1.0 : 1);
  const handScale = (type === 'girl' ? 0.78 / 0.62 * 0.62 : 0.85) * (B === BODY.baby || B === BODY.toddler ? 0.62 : B === BODY.kid ? 0.8 : 1);
  for (const side of [-1, 1]) {
    const ang = side < 0 ? P.aL : P.aR;
    const sx = side * (B.shW - 8), sy = -T + 30;
    const a1 = ang[0] * Math.PI / 180, a2 = ang[1] * Math.PI / 180;
    const ex = sx + side * Math.sin(a1) * B.ua, ey = sy + Math.cos(a1) * B.ua;
    const wx = ex + side * Math.sin(a2) * B.fa, wy = ey + Math.cos(a2) * B.fa;
    limb(c, sx, sy, ex, ey, B.armW + 4, B.armW, sl.col, { pat: sl.pat });
    if (sl.short) { limb(c, ex, ey, wx, wy, B.armW * 0.78, B.armW * 0.7, skin); fillEll(c, sx + (ex - sx) * 0.45, sy + (ey - sy) * 0.45, B.armW * 0.62, B.armW * 0.6, sl.col); }
    else limb(c, ex, ey, wx, wy, B.armW, B.armW * 0.9, sl.col, { pat: sl.pat, cuff: sl.cuff });
    const fang = Math.atan2(wy - ey, wx - ex);
    const kind = side < 0 ? P.hL : P.hR;
    // held props attach to the hand
    const held = side < 0 ? a.holdL : a.holdR;
    if (held && held.under) drawHeld(c, held, wx, wy, fang, t);
    drawHand(c, type, wx, wy, fang, side, kind, handScale * (1 / Math.max(0.6, hs)) * hs);
    if (held && !held.under) drawHeld(c, held, wx, wy, fang, t);
  }
  void hs; void behind;
}

function drawHeld(c, h, x, y, ang, t) {
  c.save(); c.translate(x, y);
  if (h.upright) { const d = h.dy ?? 44; c.translate(Math.cos(ang) * d + (h.dx || 0), Math.sin(ang) * d); c.rotate(h.rot || 0); }
  else { c.rotate(ang - Math.PI / 2); c.translate(h.dx || 0, (h.dy ?? 46)); c.rotate(h.rot || 0); }
  c.scale(h.s || 1, h.s || 1);
  PROP[h.p] && PROP[h.p](c, t, h);
  c.restore();
}
