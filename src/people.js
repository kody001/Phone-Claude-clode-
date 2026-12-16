// people.js — secondary characters in the reference channel's semi-realistic anime style.
'use strict';
const CAST = {
  mom:   { skin: '#f1c9a8', skinSh: '#d29a7c', hair: 'bun', hairCol: '#5a3524', eyes: '#5b3a22', top: 'cardigan', topCol: '#8a6f8f', topSh: '#644e69', under: '#e8dccb', bottom: 'slacks', botCol: '#3e3a4a', shoes: '#2a2530', fem: 1, h: 1.04 },
  maya:  { skin: '#e0ab86', skinSh: '#b77f5e', hair: 'bob', hairCol: '#1d1a22', eyes: '#3a2418', top: 'hoodie', topCol: '#d9a23a', topSh: '#a8741f', bottom: 'jeans', botCol: '#3e5277', shoes: '#ececec', fem: 1, h: 0.97 },
  mayaW: { skin: '#e0ab86', skinSh: '#b77f5e', hair: 'bob', hairCol: '#1d1a22', eyes: '#3a2418', top: 'raincoat', topCol: '#3f8fa0', topSh: '#2b6676', bottom: 'jeans', botCol: '#2e3e5c', shoes: '#ececec', fem: 1, h: 0.97, wet: 1 },
  grandpa:{ skin: '#e2b08c', skinSh: '#b47e60', hair: 'white', hairCol: '#eeeef2', eyes: '#2a2a2a', top: 'tshirt', topCol: '#c9c2b2', topSh: '#9d9583', bottom: 'slacks', botCol: '#5a5247', shoes: null, h: 1.06, old: 1, brows: 1 },
  young: { skin: '#e2b08c', skinSh: '#b47e60', hair: 'short', hairCol: '#3a2a1c', eyes: '#2a2a2a', top: 'tshirt', topCol: '#d8d2c2', topSh: '#a8a090', bottom: 'slacks', botCol: '#5a5247', shoes: null, h: 1.06 },
  suit:  { skin: '#ecc7a6', skinSh: '#c09274', hair: 'slick', hairCol: '#2b2622', eyes: '#3c4a52', top: 'suit', topCol: '#6f7378', topSh: '#4c4f54', under: '#f2f2f2', tie: '#2c3440', bottom: 'slacks', botCol: '#5d6166', shoes: '#16161a', h: 1.08, glasses: 0 },
  doctor:{ skin: '#8a5a3c', skinSh: '#663f28', hair: 'short', hairCol: '#1a1512', eyes: '#2a1a10', top: 'labcoat', topCol: '#f2f2f4', topSh: '#c8ccd6', under: '#5d7fa3', bottom: 'slacks', botCol: '#3b4354', shoes: '#1f1f24', h: 1.06, glasses: 1 },
  fire:  { skin: '#d9a582', skinSh: '#a8755a', hair: 'helmet', hairCol: '#c9302a', eyes: '#2a2a2a', top: 'turnout', topCol: '#c9a654', topSh: '#97793a', bottom: 'turnout', botCol: '#b8964a', shoes: '#1d1d1d', h: 1.08 },
  kid:   { skin: '#e8b994', skinSh: '#c08a68', hair: 'short', hairCol: '#4a2e1c', eyes: '#3a2418', top: 'tshirt', topCol: '#4f8a5a', topSh: '#376443', bottom: 'shorts', botCol: '#5c6f99', shoes: '#e94f3a', h: 0.66 },
  wrestler: { skin: '#c8875a', skinSh: '#94593a', hair: 'curly', hairCol: '#1e140e', eyes: '#1e140e', top: 'chiton', topCol: '#e9dfc8', topSh: '#bfb294', bottom: 'none', botCol: '#e9dfc8', shoes: '#6a4a2a', h: 1.12, build: 1.35, beard: 1 },
  reporter:{ skin: '#f0c4a0', skinSh: '#c99474', hair: 'bob', hairCol: '#8a5a2a', eyes: '#3a2a1a', top: 'suit', topCol: '#3c5a8a', topSh: '#2a4068', under: '#f4f4f4', bottom: 'slacks', botCol: '#2a3048', shoes: '#16161a', fem: 1, h: 1.0 },
  townA: { skin: '#e7b892', skinSh: '#bb8a6a', hair: 'short', hairCol: '#6a4a2a', eyes: '#2a2a2a', top: 'tshirt', topCol: '#7a8a5a', topSh: '#5a6a40', bottom: 'jeans', botCol: '#3a4a6a', shoes: '#2a2a2a', h: 1.02 },
  townB: { skin: '#7a4a30', skinSh: '#5a321e', hair: 'bun', hairCol: '#1a1210', eyes: '#1a1210', top: 'cardigan', topCol: '#b0503a', topSh: '#803826', under: '#efe4d0', bottom: 'skirt', botCol: '#2a2a3a', shoes: '#2a2020', fem: 1, h: 0.98 },
  townC: { skin: '#f3d0b4', skinSh: '#c9a084', hair: 'white', hairCol: '#d8d8dc', eyes: '#2a2a2a', top: 'cardigan', topCol: '#6a7a8a', topSh: '#4a5868', under: '#ddd', bottom: 'slacks', botCol: '#4a4a52', shoes: '#2a2a2a', fem: 1, h: 0.94, old: 1 },
};

const PPOSE = {
  stand:  { lean: 0, armL: [-0.08, 0.1], armR: [0.08, -0.1], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'relax' },
  armsX:  { lean: 0, armL: [-0.25, 1.9], armR: [0.25, -1.9], legL: [-0.05, 0], legR: [0.05, 0], handL: 'relax', handR: 'relax', front: 1 },
  mouth:  { lean: 0.05, armL: [-0.3, 2.7], armR: [0.3, -2.7], legL: [-0.04, 0], legR: [0.04, 0], handL: 'flat', handR: 'flat', front: 1 },
  point:  { lean: 0, armL: [-0.08, 0.1], armR: [1.5, 0], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'point' },
  clap:   { lean: 0, armL: [-0.5, 1.5], armR: [0.5, -1.5], legL: [-0.04, 0], legR: [0.04, 0], handL: 'flat', handR: 'flat', front: 1 },
  wave:   { lean: 0, armL: [-0.08, 0.1], armR: [2.6, 0.5], legL: [-0.04, 0], legR: [0.04, 0], handL: 'relax', handR: 'open' },
  sitStep:{ lean: 0.15, armL: [-0.3, 1.3], armR: [0.3, -1.3], legL: [-1.4, 1.5], legR: [-1.3, 1.4], handL: 'relax', handR: 'relax', front: 1 },
  kneel:  { lean: 0.25, armL: [0.4, 0.5], armR: [0.7, 0.4], legL: [-1.5, 2.8, 1, 0.9], legR: [-1.3, 2.7, 1, 0.9], handL: 'open', handR: 'open' },
  pull:   { lean: -0.3, armL: [1.2, 0.3], armR: [1.3, 0.2], legL: [-0.3, 0.2], legR: [0.35, 0], handL: 'fist', handR: 'fist' },
  carry:  { lean: 0.05, armL: [-0.4, 1.4], armR: [0.4, -1.4], legL: [-0.05, 0], legR: [0.05, 0], handL: 'fist', handR: 'fist', front: 1 },
  bull:   { lean: 0.05, armL: [-2.5, -0.9], armR: [2.5, 0.9], legL: [-0.18, 0], legR: [0.18, 0], handL: 'fist', handR: 'fist' },
  walkA:  { lean: 0.04, armL: [0.3, -0.25], armR: [-0.3, -0.2], legL: [0.3, 0.1], legR: [-0.28, 0.32], handL: 'relax', handR: 'relax' },
  walkB:  { lean: 0.04, armL: [-0.3, -0.2], armR: [0.3, -0.25], legL: [-0.28, 0.32], legR: [0.3, 0.1], handL: 'relax', handR: 'relax' },
  hold:   { lean: 0.02, armL: [-0.45, 1.3], armR: [0.45, -1.3], legL: [-0.04, 0], legR: [0.04, 0], handL: 'fist', handR: 'fist', front: 1 },
  cheer:  { lean: 0, armL: [-2.7, -0.2], armR: [2.7, 0.2], legL: [-0.06, 0], legR: [0.06, 0], handL: 'fist', handR: 'fist' },
  sign:   { lean: 0, armL: [-2.4, -0.7], armR: [2.4, 0.7], legL: [-0.06, 0], legR: [0.06, 0], handL: 'fist', handR: 'fist' },
  phone:  { lean: 0, armL: [-0.3, 1.9], armR: [0.35, -2.0], legL: [-0.04, 0], legR: [0.04, 0], handL: 'fist', handR: 'fist', front: 1 },
  chair:  { lean: -0.12, armL: [-0.4, 1.0], armR: [0.4, -1.0], legL: [-1.45, 1.4], legR: [-1.35, 1.45], handL: 'relax', handR: 'relax', front: 1 },
};

// o: {x,y,s, who, pose, yaw, view:'front'|'back', expr:'neutral'|'smile'|'worried'|'cry'|'shock'|'talk'|'sad'|'smug'|'laugh', t, tint, tintA, talk:0..1, eyesClosed, flip}
function drawPerson(x, o) {
  const c = typeof o.who === 'string' ? CAST[o.who] : o.who;
  const s = (o.s || 50) * (c.h || 1), t = o.t || 0;
  const P = Object.assign({}, PPOSE.stand, typeof o.pose === 'string' ? PPOSE[o.pose] : o.pose || {});
  const back = o.view === 'back';
  const C = cc => (o.tintA ? mix(cc, o.tint || '#2a2050', o.tintA) : cc);
  const lw = Math.max(0.05, 1.8 / s);
  const yaw = clamp(o.yaw || 0, -1, 1), bw = (1 - Math.abs(yaw) * 0.35) * (c.build || 1) * (c.fem ? 0.9 : 1);
  const TH = 2.05, SH = 2.0;
  const leg = (side, a) => { const hip = [side * 0.42 * bw, 0.1], a1 = a[0], a2 = a[0] + a[1], k1 = a[2] || 1, k2 = a[3] || 1; const knee = [hip[0] + Math.sin(a1) * TH * k1, hip[1] + Math.cos(a1) * TH * k1]; const ank = [knee[0] + Math.sin(a2) * SH * k2, knee[1] + Math.cos(a2) * SH * k2]; return { hip, knee, ank, a2 }; };
  const LL = leg(-1, P.legL), LR = leg(1, P.legR);
  x.save(); x.translate(o.x, o.y); if (o.flip) x.scale(-1, 1); x.scale(s, s); if (o.rot) x.rotate(o.rot);
  if (o.ground !== false && !o.rot) x.translate(0, -(Math.max(LL.ank[1], LR.ank[1]) + 0.22));
  x.lineJoin = 'round'; x.lineCap = 'round';
  const pantsCol = C(c.botCol), pantsSh = C(dk(c.botCol, 0.25));
  const drawLeg = (L, side) => {
    const bare = c.bottom === 'shorts' || c.bottom === 'none' || c.bottom === 'skirt';
    // shoe/foot
    x.save(); x.translate(L.ank[0], L.ank[1]);
    if (c.shoes) { rrect(x, -0.2, -0.08, 0.4, 0.3, 0.12); ink(x, C(c.shoes), lw); } else { rrect(x, -0.17, -0.06, 0.34, 0.27, 0.12); ink(x, C(c.skin), lw); }
    x.restore();
    if (bare) { capsule(x, [L.hip, L.knee, L.ank], [0.48, 0.34, 0.24]); ink(x, C(c.skin), lw); }
    if (c.bottom !== 'none' && c.bottom !== 'skirt') {
      const end = c.bottom === 'shorts' ? [lerp(L.hip[0], L.knee[0], 0.85), lerp(L.hip[1], L.knee[1], 0.85)] : [L.ank[0], L.ank[1] - 0.05];
      const pts = c.bottom === 'shorts' ? [[L.hip[0] * 0.8, -0.4], L.hip, end] : [[L.hip[0] * 0.8, -0.4], L.hip, L.knee, end];
      const ws = c.bottom === 'shorts' ? [0.75, 0.68, 0.6] : (c.bottom === 'turnout' ? [0.8, 0.74, 0.62, 0.58] : [0.68, 0.6, 0.46, 0.4]);
      capsule(x, pts, ws); ink(x, pantsCol, lw);
      x.save(); capsule(x, pts, ws); x.clip(); capsule(x, pts.map(p => [p[0] + side * 0.22, p[1]]), ws.map(w => w * 0.5)); x.fillStyle = pantsSh; x.fill();
      if (c.bottom === 'turnout') { x.fillStyle = C('#d8d8d0'); x.fillRect(-3, L.knee[1] + 0.5, 6, 0.14); x.fillStyle = C('#c7d94a'); x.fillRect(-3, L.knee[1] + 0.64, 6, 0.06); }
      x.restore();
    }
  };
  if (back) { drawLeg(LR, 1); drawLeg(LL, -1); } else { drawLeg(LL, -1); drawLeg(LR, 1); }
  if (c.bottom === 'skirt') { x.beginPath(); x.moveTo(-0.7 * bw, -0.4); x.lineTo(0.7 * bw, -0.4); x.lineTo(0.95 * bw, 1.6); x.quadraticCurveTo(0, 1.75, -0.95 * bw, 1.6); x.closePath(); ink(x, pantsCol, lw); }
  else if (c.bottom !== 'none') { x.beginPath(); x.moveTo(-0.72 * bw, -0.45); x.lineTo(0.72 * bw, -0.45); x.lineTo(0.45 * bw, 0.5); x.lineTo(-0.45 * bw, 0.5); x.closePath(); x.fillStyle = pantsCol; x.fill(); }
  // upper body
  x.save(); x.rotate(P.lean);
  const shY = -2.85;
  const arm = (side, a) => { const sh = [side * 0.88 * bw, shY + 0.15], a1 = a[0], a2 = a[0] + a[1]; const el = [sh[0] + Math.sin(a1) * 1.55, sh[1] + Math.cos(a1) * 1.55]; const wr = [el[0] + Math.sin(a2) * 1.38, el[1] + Math.cos(a2) * 1.38]; return { sh, el, wr, a2 }; };
  const AL = arm(-1, P.armL), AR = arm(1, P.armR);
  const sleeveLong = ['cardigan', 'hoodie', 'suit', 'labcoat', 'turnout', 'raincoat'].includes(c.top);
  const drawArm = (A, side, hand) => {
    const pts = [A.sh, A.el, A.wr], ws = c.top === 'turnout' ? [0.6, 0.52, 0.46] : [0.46 * (c.build || 1), 0.36 * (c.build || 1), 0.28];
    if (sleeveLong) { capsule(x, pts, ws.map(w => w + 0.06)); ink(x, C(c.topCol), lw); x.save(); capsule(x, pts, ws.map(w => w + 0.06)); x.clip(); capsule(x, pts.map(p => [p[0] + side * 0.18, p[1]]), ws.map(w => w * 0.5)); x.fillStyle = C(c.topSh); x.fill(); x.restore(); }
    else { capsule(x, pts, ws); ink(x, C(c.skin), lw); x.save(); capsule(x, pts, ws); x.clip(); capsule(x, pts.map(p => [p[0] + side * 0.16, p[1]]), ws.map(w => w * 0.5)); x.fillStyle = C(c.skinSh); x.fill(); x.restore();
      if (c.top === 'tshirt' || c.top === 'chiton') { const sl = [A.sh, [lerp(A.sh[0], A.el[0], 0.45), lerp(A.sh[1], A.el[1], 0.45)]]; capsule(x, sl, [0.56, 0.5]); ink(x, C(c.topCol), lw); } }
    // hand
    x.save(); x.translate(A.wr[0], A.wr[1]); x.rotate(-A.a2);
    if (hand === 'point') { rrect(x, -0.14, -0.02, 0.28, 0.26, 0.1); ink(x, C(c.skin), lw); capsule(x, [[side * 0.06, 0.2], [side * 0.08, 0.5]], [0.09, 0.08]); ink(x, C(c.skin), lw); }
    else if (hand === 'open' || hand === 'flat') { rrect(x, -0.15, -0.02, 0.3, 0.38, 0.1); ink(x, C(c.skin), lw); x.strokeStyle = C(c.skinSh); x.lineWidth = lw * 0.6; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(-0.15 + k * 0.075, 0.24); x.lineTo(-0.15 + k * 0.075, 0.36); x.stroke(); } }
    else { rrect(x, -0.14, -0.02, 0.28, 0.3, 0.11); ink(x, C(c.skin), lw); }
    x.restore();
  };
  const front = !!P.front;
  if (!front) { drawArm(AL, -1, P.handL); drawArm(AR, 1, P.handR); }
  // torso
  const tw = 0.9 * bw, hw = (c.fem ? 0.78 : 0.72) * bw, hem = c.top === 'labcoat' || c.top === 'raincoat' ? 1.5 : (c.top === 'chiton' ? 1.9 : -0.25);
  const torso = () => { x.beginPath(); x.moveTo(-tw, shY + 0.05); x.quadraticCurveTo(-tw - 0.06, shY + 1.4, -hw - (hem > 0 ? 0.25 : 0), hem); x.quadraticCurveTo(0, hem + 0.12, hw + (hem > 0 ? 0.25 : 0), hem); x.quadraticCurveTo(tw + 0.06, shY + 1.4, tw, shY + 0.05); x.quadraticCurveTo(0, shY - 0.22, -tw, shY + 0.05); x.closePath(); };
  torso(); ink(x, C(c.topCol), lw);
  x.save(); torso(); x.clip();
  x.fillStyle = C(c.topSh); x.beginPath(); x.moveTo(tw * 0.3, shY); x.quadraticCurveTo(tw * 0.9, shY + 1.4, hw * 0.6, hem + 0.2); x.lineTo(2, hem + 0.5); x.lineTo(2, shY); x.closePath(); x.globalAlpha = 0.75; x.fill(); x.globalAlpha = 1;
  if (!back) {
    if (c.top === 'cardigan' || c.top === 'suit' || c.top === 'labcoat' || c.top === 'raincoat') {
      x.fillStyle = C(c.under || '#eee'); x.beginPath(); x.moveTo(-0.3, shY - 0.05); x.lineTo(0.3, shY - 0.05); x.lineTo(0.16, shY + 1.6); x.lineTo(-0.16, shY + 1.6); x.closePath(); x.fill();
      if (c.tie) { x.fillStyle = C(c.tie); x.beginPath(); x.moveTo(-0.07, shY + 0.1); x.lineTo(0.07, shY + 0.1); x.lineTo(0.1, shY + 1.3); x.lineTo(0, shY + 1.45); x.lineTo(-0.1, shY + 1.3); x.closePath(); x.fill(); }
      x.strokeStyle = C(dk(c.topCol, 0.35)); x.lineWidth = lw; x.beginPath(); x.moveTo(-0.3, shY - 0.05); x.lineTo(-0.16, shY + 1.6); x.lineTo(-0.1, hem); x.moveTo(0.3, shY - 0.05); x.lineTo(0.16, shY + 1.6); x.lineTo(0.1, hem); x.stroke();
    }
    if (c.top === 'hoodie') { x.fillStyle = C(c.topSh); rrect(x, -0.45, -1.2, 0.9, 0.5, 0.12); x.fill(); line(x, -0.12, shY + 0.2, -0.14, shY + 0.75, lw, C('#f4f4f4')); line(x, 0.12, shY + 0.2, 0.14, shY + 0.75, lw, C('#f4f4f4')); }
    if (c.top === 'turnout') { x.fillStyle = C('#d8d8d0'); x.fillRect(-2, shY + 1.5, 4, 0.16); x.fillStyle = C('#c7d94a'); x.fillRect(-2, shY + 1.66, 4, 0.06); x.strokeStyle = C('#333'); x.lineWidth = lw; x.beginPath(); x.moveTo(0, shY); x.lineTo(0, hem); x.stroke(); }
    if (c.top === 'chiton') { x.strokeStyle = C(c.topSh); x.lineWidth = lw * 0.8; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-0.6 + k * 0.4, shY + 0.4); x.quadraticCurveTo(-0.5 + k * 0.4, 0, -0.7 + k * 0.45, hem); x.stroke(); } }
    if (c.wet) { x.fillStyle = 'rgba(255,255,255,0.15)'; for (let k = 0; k < 6; k++) x.fillRect(-0.8 + k * 0.3, shY + 0.3 + (k % 3) * 0.4, 0.04, 0.7); }
  }
  x.restore();
  if (c.top === 'chiton') { capsule(x, [[-0.6, shY + 0.2], [0.75, hem * 0.5]], [0.3, 0.3]); ink(x, C(c.topSh), lw); }
  if (front) { drawArm(AL, -1, P.handL); drawArm(AR, 1, P.handR); }
  // neck + head
  capsule(x, [[0, shY + 0.1], [0, shY - 0.4]], [0.34, 0.3]); ink(x, C(c.skin), lw);
  x.save(); x.translate((o.headX || 0), shY - 0.95 + (o.headY || 0)); x.rotate(o.tilt || 0);
  drawPersonHead(x, c, { yaw, back, expr: o.expr || 'neutral', t, lw, C, talk: o.talk || 0, eyesClosed: o.eyesClosed, look: o.look || 0, pitch: o.pitch || 0 });
  x.restore();
  x.restore(); x.restore();
}

function drawPersonHead(x, c, h) {
  const { lw, C, t } = h, yaw = h.yaw;
  const fw = 0.56, fh = 0.7;
  const skin = C(c.skin), hairC = C(c.hairCol), line_ = C('#1c1416');
  // back hair
  const hs = c.hair;
  if (hs === 'bob' || hs === 'bun' || hs === 'white' || hs === 'curly') {
    x.beginPath();
    if (hs === 'bob') { x.moveTo(-0.72, -0.1); x.quadraticCurveTo(-0.85, -0.95, 0, -0.98); x.quadraticCurveTo(0.85, -0.95, 0.72, -0.1); x.lineTo(0.7, 0.42); x.quadraticCurveTo(0, 0.5, -0.7, 0.42); x.closePath(); }
    else if (hs === 'bun') { circle(x, 0.05 - yaw * 0.6, -0.55, 0.32); }
    else if (hs === 'curly') { blob(x, 0, -0.35, 0.72, 0.62, 77, 0.12, 14); }
    else { x.moveTo(-0.62, -0.2); x.quadraticCurveTo(-0.7, 0.3, -0.45, 0.4); x.lineTo(0.45, 0.4); x.quadraticCurveTo(0.7, 0.3, 0.62, -0.2); x.closePath(); }
    ink(x, hairC, lw);
  }
  // ears
  if (!h.back) for (const s of [-1, 1]) { if (s * yaw > 0.6) continue; ell(x, s * (fw - 0.02) - yaw * 0.15, 0.02, 0.1, 0.16); ink(x, skin, lw); }
  // face
  const face = () => { x.beginPath(); x.moveTo(-fw, -0.15); x.bezierCurveTo(-fw, -0.85, fw, -0.85, fw, -0.15); x.bezierCurveTo(fw, 0.25, 0.32 + yaw * 0.2, 0.62, 0.02 + yaw * 0.28, fh); x.bezierCurveTo(-0.32 + yaw * 0.2, 0.62, -fw, 0.25, -fw, -0.15); x.closePath(); };
  face(); ink(x, skin, lw);
  x.save(); face(); x.clip(); x.fillStyle = C(c.skinSh); x.globalAlpha = 0.7; x.beginPath(); x.moveTo(0.15 + yaw * 0.3, -1); x.quadraticCurveTo(0.6, 0, 0.1 + yaw * 0.3, 1); x.lineTo(1, 1); x.lineTo(1, -1); x.closePath(); x.fill(); x.globalAlpha = 1; x.restore();
  if (!h.back) {
    const fx = yaw * 0.28, ey = 0.02 + (h.pitch || 0) * 0.1;
    const e = h.expr;
    // brows
    const browAng = e === 'worried' || e === 'sad' || e === 'cry' ? -0.25 : e === 'angry' || e === 'smug' ? 0.25 : 0;
    for (const s of [-1, 1]) {
      const bx = fx + s * 0.22 * (1 - Math.abs(yaw) * 0.3);
      x.save(); x.translate(bx, ey - 0.2 - (e === 'shock' ? 0.06 : 0)); x.rotate(-s * browAng);
      if (c.brows) { blob(x, 0, 0, 0.17, 0.07, 9 + s, 0.25, 9); ink(x, hairC, lw * 0.6); }
      else { x.beginPath(); x.moveTo(-0.12, 0.02); x.quadraticCurveTo(0, -0.04, 0.12, 0.01); x.lineWidth = lw * 1.3; x.strokeStyle = C(dk(c.hairCol, 0.2)); x.stroke(); }
      x.restore();
    }
    // eyes
    const blink = ((t + (c.h || 1) * 3.1) % 4.1) < 0.1 || h.eyesClosed;
    for (const s of [-1, 1]) {
      const exx = fx + s * 0.22 * (1 - Math.abs(yaw) * 0.3), sq = s * yaw < 0 ? 1 - Math.abs(yaw) * 0.4 : 1;
      x.save(); x.translate(exx, ey);
      if (blink || e === 'laugh') { x.beginPath(); x.arc(0, -0.02, 0.1 * sq, PI * 0.15, PI * 0.85); x.lineWidth = lw * 1.3; x.strokeStyle = line_; x.stroke(); }
      else {
        const er = e === 'shock' ? 1.15 : 1;
        x.save(); ell(x, 0, 0, 0.11 * sq * er, 0.075 * er); x.fillStyle = '#fbf8f4'; x.fill(); x.clip();
        circle(x, (h.look || 0) * 0.04 + yaw * 0.03, 0.005, 0.068 * (e === 'shock' ? 0.8 : 1)); x.fillStyle = C(c.eyes); x.fill();
        circle(x, (h.look || 0) * 0.04 + yaw * 0.03, 0.01, 0.034); x.fillStyle = '#100a0a'; x.fill();
        circle(x, (h.look || 0) * 0.04 + yaw * 0.03 + 0.025, -0.025, 0.018); x.fillStyle = '#fff'; x.fill();
        x.restore();
        x.beginPath(); x.moveTo(-0.13 * sq, 0.0); x.quadraticCurveTo(0, -0.11 * er, 0.13 * sq, -0.01); x.lineWidth = lw * 1.6; x.strokeStyle = line_; x.stroke();
        if (c.old) { x.beginPath(); x.moveTo(-0.1, 0.07); x.quadraticCurveTo(0, 0.11, 0.1, 0.07); x.lineWidth = lw * 0.5; x.stroke(); }
      }
      if (e === 'cry') { x.fillStyle = 'rgba(160,205,255,0.85)'; x.beginPath(); x.moveTo(-0.03, 0.07); x.quadraticCurveTo(-0.06, 0.3, 0, 0.36); x.quadraticCurveTo(0.05, 0.3, 0.03, 0.07); x.fill(); }
      x.restore();
    }
    if (c.glasses) { x.strokeStyle = C('#2a2a2a'); x.lineWidth = lw * 0.9; for (const s of [-1, 1]) { rrect(x, fx + s * 0.22 - 0.15, ey - 0.1, 0.3, 0.2, 0.06); x.stroke(); } line(x, fx - 0.07, ey - 0.02, fx + 0.07, ey - 0.02, lw * 0.9, C('#2a2a2a')); }
    // nose
    x.beginPath(); x.moveTo(fx + 0.02 + yaw * 0.06, ey + 0.1); x.lineTo(fx + 0.06 + yaw * 0.08, ey + 0.24); x.lineTo(fx + 0.0 + yaw * 0.04, ey + 0.26); x.lineWidth = lw * 0.8; x.strokeStyle = C(dk(c.skinSh, 0.2)); x.stroke();
    // mouth
    const my = ey + 0.4, open = (e === 'talk' || h.talk) ? Math.abs(Math.sin(t * 13)) * 0.06 * (h.talk || 1) : 0;
    x.save(); x.translate(fx + yaw * 0.04, my); x.strokeStyle = line_; x.lineWidth = lw * 1.0; x.fillStyle = C('#5a2228');
    if (e === 'smile' || e === 'smug') { x.beginPath(); x.moveTo(-0.12, -0.01); x.quadraticCurveTo(0, 0.07, 0.12, -0.02); x.stroke(); }
    else if (e === 'laugh') { x.beginPath(); x.moveTo(-0.13, -0.02); x.quadraticCurveTo(0, 0.0, 0.13, -0.02); x.quadraticCurveTo(0.05, 0.16, 0, 0.16); x.quadraticCurveTo(-0.08, 0.15, -0.13, -0.02); x.fill(); x.stroke(); }
    else if (e === 'shock') { ell(x, 0, 0.02, 0.05, 0.07); x.fill(); x.stroke(); }
    else if (e === 'sad' || e === 'cry' || e === 'worried') { x.beginPath(); x.moveTo(-0.09, 0.02); x.quadraticCurveTo(0, -0.03, 0.09, 0.02); x.stroke(); }
    else if (open > 0.01) { ell(x, 0, 0.01, 0.07, open); x.fill(); x.stroke(); }
    else { x.beginPath(); x.moveTo(-0.08, 0); x.lineTo(0.08, 0); x.stroke(); }
    x.restore();
    if (c.beard) { x.save(); face(); x.clip(); x.fillStyle = hairC; x.beginPath(); x.moveTo(-0.6, 0.1); x.quadraticCurveTo(-0.3, 0.3, -0.15, 0.32); x.quadraticCurveTo(0, 0.28, 0.15, 0.32); x.quadraticCurveTo(0.3, 0.3, 0.6, 0.1); x.lineTo(0.6, 1); x.lineTo(-0.6, 1); x.closePath(); x.fill(); x.restore(); }
    if (c.old) { x.strokeStyle = C(c.skinSh); x.lineWidth = lw * 0.6; x.beginPath(); x.moveTo(-0.2, -0.42); x.lineTo(0.2, -0.42); x.moveTo(-0.16, -0.5); x.lineTo(0.16, -0.5); x.stroke(); }
  }
  // front hair
  x.save(); x.beginPath();
  if (hs === 'bob') { x.moveTo(-0.66, 0.1); x.quadraticCurveTo(-0.78, -0.92, 0.05, -0.9); x.quadraticCurveTo(0.8, -0.9, 0.66, 0.1); x.lineTo(0.5, -0.35); x.quadraticCurveTo(0.2, -0.3, 0.1, -0.45); x.quadraticCurveTo(-0.15, -0.28, -0.45, -0.35); x.closePath(); }
  else if (hs === 'bun') { x.moveTo(-0.6, -0.1); x.quadraticCurveTo(-0.7, -0.9, 0.05, -0.88); x.quadraticCurveTo(0.72, -0.88, 0.6, -0.1); x.quadraticCurveTo(0.45, -0.55, 0.05 + yaw * 0.2, -0.58); x.quadraticCurveTo(-0.4, -0.5, -0.6, -0.1); x.closePath(); }
  else if (hs === 'short') { x.moveTo(-0.6, -0.12); x.quadraticCurveTo(-0.72, -0.98, 0.05, -0.9); x.quadraticCurveTo(0.75, -0.9, 0.6, -0.12); x.lineTo(0.48, -0.45); x.lineTo(0.3, -0.55); x.lineTo(0.15, -0.46); x.lineTo(-0.05, -0.58); x.lineTo(-0.25, -0.48); x.lineTo(-0.45, -0.52); x.closePath(); }
  else if (hs === 'slick') { x.moveTo(-0.58, -0.15); x.quadraticCurveTo(-0.6, -0.95, 0.1, -0.88); x.quadraticCurveTo(0.7, -0.85, 0.6, -0.15); x.quadraticCurveTo(0.5, -0.6, -0.1, -0.62); x.quadraticCurveTo(-0.45, -0.55, -0.58, -0.15); x.closePath(); }
  else if (hs === 'white') { x.moveTo(-0.6, -0.05); x.quadraticCurveTo(-0.68, -0.45, -0.42, -0.55); x.quadraticCurveTo(-0.5, -0.25, -0.52, 0.0); x.closePath(); x.moveTo(0.6, -0.05); x.quadraticCurveTo(0.68, -0.45, 0.42, -0.55); x.quadraticCurveTo(0.5, -0.25, 0.52, 0.0); x.closePath(); }
  else if (hs === 'helmet') { x.moveTo(-0.72, -0.15); x.quadraticCurveTo(-0.72, -1.05, 0, -1.02); x.quadraticCurveTo(0.72, -1.05, 0.72, -0.15); x.lineTo(0.95, -0.05); x.lineTo(-0.95, -0.05); x.closePath(); }
  else if (hs === 'curly') { blob(x, 0, -0.6, 0.6, 0.3, 31, 0.15, 12); }
  if (hs !== 'none') { ink(x, hs === 'helmet' ? C('#c9302a') : hairC, lw); if (hs !== 'helmet') { x.clip(); x.fillStyle = 'rgba(255,255,255,0.18)'; ell(x, -0.2, -0.6, 0.25, 0.08, -0.3); x.fill(); } }
  x.restore();
}
