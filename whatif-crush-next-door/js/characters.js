/* 2D cut-out characters drawn in the reference style:
   big round pale heads, dot eyes, thick navy outline, tube limbs with round hands,
   hand-painted textured hair. All units are "head units": head is ~108 wide,
   origin is the ground point between the feet, up is negative y. */
(function (G) {
  'use strict';
  const OUT = '#1d2244';
  const TAU = Math.PI * 2;

  // ---------- small utils ----------
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return (s % 100000) / 100000;
    };
  }
  function shade(hex, amt) { // amt -1..1
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function poly(ctx, pts, close = true) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
  }
  // smooth closed curve through points (Catmull-Rom -> bezier)
  function smooth(ctx, pts, close = true, tension = 0.5) {
    const n = pts.length;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    const last = close ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const q0 = (!close && i === 0) ? p1 : p0;
      const q3 = (!close && i + 2 >= n) ? p2 : p3;
      const t = tension / 3 * 2;
      ctx.bezierCurveTo(p1[0] + (p2[0] - q0[0]) * t / 2 * 1, p1[1] + (p2[1] - q0[1]) * t / 2,
        p2[0] - (q3[0] - p1[0]) * t / 2, p2[1] - (q3[1] - p1[1]) * t / 2, p2[0], p2[1]);
    }
    if (close) ctx.closePath();
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function fillStroke(ctx, fill, ow) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (ow) { ctx.strokeStyle = OUT; ctx.lineWidth = ow; ctx.stroke(); }
  }
  // stroked tube with outline
  function tube(ctx, pts, w, color, ow, cap = 'round') {
    ctx.lineCap = cap; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = OUT; ctx.lineWidth = w + ow * 2; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
    // soft shading on one side
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.translate(w * 0.24, 0);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = shade(color, -0.5); ctx.lineWidth = w * 0.5; ctx.stroke();
    ctx.restore();
  }
  // 2-bone IK. returns elbow point. bendDir +1/-1 chooses elbow side.
  function ik(sx, sy, hx, hy, l1, l2, bendDir) {
    let dx = hx - sx, dy = hy - sy;
    let d = Math.hypot(dx, dy);
    const maxd = l1 + l2 - 0.01;
    if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
    if (d < 1e-3) d = 1e-3;
    const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const base = Math.atan2(dy, dx);
    const ang = base + a * bendDir;
    return { ex: sx + Math.cos(ang) * l1, ey: sy + Math.sin(ang) * l1, hx: sx + dx, hy: sy + dy };
  }

  // ---------- body layout constants ----------
  const L = {
    headCY: -398, headRX: 54, headRY: 56,
    neckTop: -352, neckBot: -318,
    shoulderY: -328, torsoBot: -186, torsoHW: 46,
    hipY: -196, hipX: 17, legW: 33, footY: -14,
    shX: 41, shY: -312, upper: 64, lower: 62, armW: 21, handR: 12.5,
  };

  // ---------- arm presets: hand targets relative to shoulder (side-mirrored: x>0 = outward) ----------
  // a preset is {x,y,bend} in units relative to the shoulder; or function(t) for animated ones
  const ARM = {
    down: { x: 9, y: 124, bend: 1 },
    rest: { x: 12, y: 122, bend: 1 },
    hip: { x: 38, y: 92, bend: -1 },
    wave: t => ({ x: 62 + Math.sin(t * 9) * 16, y: -86, bend: 1 }),
    waveSmall: t => ({ x: 44 + Math.sin(t * 9) * 10, y: -58, bend: 1 }),
    up: { x: 30, y: -122, bend: 1 },
    upBoth: { x: 44, y: -116, bend: 1 },
    cheer: t => ({ x: 46, y: -112 + Math.sin(t * 10) * 8, bend: 1 }),
    point: { x: 118, y: -14, bend: 1, finger: 1 },      // pointing sideways
    pointFwd: { x: 14, y: 46, bend: 1, finger: 1 },      // pointing toward viewer (foreshortened)
    pointUp: { x: 40, y: -110, bend: 1, finger: 1 },
    headBack: { x: -14, y: -96, bend: 1 },   // hand on back of head (nervous)
    headTop: { x: -26, y: -128, bend: 1 },   // hand on top of head
    chin: { x: -26, y: -40, bend: 1 },       // hand at chin (thinking)
    cheek: { x: -8, y: -60, bend: 1 },      // hand on cheek (bored)
    face: { x: -40, y: -70, bend: 1 },       // facepalm
    mouth: { x: -33, y: -50, bend: 1 },      // both hands over the mouth
    ear: { x: -4, y: -76, bend: 1 },         // phone to ear
    phoneLook: { x: -26, y: 52, bend: -1 },  // holding phone in front, looking at it
    mic: { x: -22, y: -40, bend: 1 },        // hairbrush mic at mouth
    front: { x: -18, y: 66, bend: -1 },      // hand in front of belly
    hold: { x: -24, y: 78, bend: -1 },       // holding box in front
    holdHigh: { x: -24, y: 30, bend: -1 },   // holding a sign at chest
    sign: { x: -6, y: 50, bend: -1 },        // holding a sign up in front of the chest
    shrug: { x: 52, y: 40, bend: -1 },
    cross: { x: -50, y: 66, bend: -1 },      // arms crossed
    behind: { x: -10, y: 110, bend: 1 },
    reach: { x: 110, y: 30, bend: 1 },
    knock: t => ({ x: 70 + Math.max(0, Math.sin(t * 14)) * 12, y: -40, bend: 1 }),
    fist: { x: 20, y: -100, bend: 1 },
    write: t => ({ x: -30 + Math.sin(t * 13) * 7, y: 40 + Math.cos(t * 9) * 4, bend: -1 }),
    swingA: t => ({ x: 10 + Math.sin(t) * 40, y: 118 - Math.abs(Math.sin(t)) * 10, bend: 1 }),
    swingB: t => ({ x: 10 - Math.sin(t) * 40, y: 118 - Math.abs(Math.sin(t)) * 10, bend: 1 }),
  };

  // ---------- expressions ----------
  const EXPR = {
    neutral: { eyes: 'dot', brows: null, mouth: 'line' },
    smile: { eyes: 'dot', brows: null, mouth: 'smile' },
    softSmile: { eyes: 'soft', brows: null, mouth: 'smile' },
    happy: { eyes: 'happy', brows: null, mouth: 'open' },
    laugh: { eyes: 'happy', brows: 'up', mouth: 'laugh' },
    grin: { eyes: 'dot', brows: null, mouth: 'grin' },
    smirk: { eyes: 'half', brows: 'smirk', mouth: 'smirk' },
    surprised: { eyes: 'wide', brows: 'up', mouth: 'o' },
    shocked: { eyes: 'blank', brows: 'up', mouth: 'scream' },
    panic: { eyes: 'blank', brows: 'worried', mouth: 'wavyOpen' },
    bored: { eyes: 'half', brows: 'flat', mouth: 'flat' },
    nervous: { eyes: 'small', brows: 'worried', mouth: 'wavy' },
    awkward: { eyes: 'dot', brows: 'worried', mouth: 'awkward' },
    sad: { eyes: 'dot', brows: 'worried', mouth: 'frown' },
    cry: { eyes: 'closed', brows: 'worried', mouth: 'wavyOpen' },
    embarrassed: { eyes: 'squeeze', brows: 'worried', mouth: 'wavy' },
    dead: { eyes: 'blank', brows: null, mouth: 'flat' },
    angry: { eyes: 'dot', brows: 'angry', mouth: 'frown' },
    glare: { eyes: 'half', brows: 'angry', mouth: 'flat' },
    stern: { eyes: 'dot', brows: 'stern', mouth: 'flat' },
    love: { eyes: 'heart', brows: 'up', mouth: 'smile' },
    dreamy: { eyes: 'soft', brows: 'up', mouth: 'smile' },
    think: { eyes: 'dot', brows: 'smirk', mouth: 'small', look: [0.6, -0.6] },
    determined: { eyes: 'dot', brows: 'angry', mouth: 'smile' },
    squint: { eyes: 'squeeze', brows: null, mouth: 'open' },
    closed: { eyes: 'closed', brows: null, mouth: 'smile' },
    sleepy: { eyes: 'closed', brows: null, mouth: 'small' },
    o: { eyes: 'dot', brows: null, mouth: 'o' },
    wink: { eyes: 'wink', brows: null, mouth: 'smirk' },
    winkSmile: { eyes: 'wink', brows: 'up', mouth: 'smile' },
    tease: { eyes: 'half', brows: 'up', mouth: 'smirk' },
    giggle: { eyes: 'happy', brows: null, mouth: 'giggle' },
    pout: { eyes: 'dot', brows: 'angry', mouth: 'pout' },
    worried: { eyes: 'dot', brows: 'worried', mouth: 'small' },
    blank: { eyes: 'dot', brows: null, mouth: 'small' },
  };

  // ---------- character definitions ----------
  const DEFS = {
    cody: {
      skin: '#fdf0e6', eye: '#17172a', girl: false,
      hair: { style: 'spiky', base: '#f5cb52', dark: '#d79a2c', light: '#fff1a6', seed: 7 },
      top: { type: 'hoodie', color: '#d1222e', open: true, inner: '#fbfbfd', strings: '#ffffff', star: true },
      headphones: true,
      bottom: { type: 'cargo', color: '#cf2230' },
      shoes: { color: '#ffffff', accent: '#d22a33' },
    },
    lily: {
      skin: '#fdf3ee', eye: '#3a2a6a', girl: true,
      hair: { style: 'long', base: '#f58fb8', dark: '#9b4fd3', light: '#ffd6e8', streak: '#ff5f9a', seed: 21, len: 1 },
      top: { type: 'jacket', color: '#7db7ea', inner: '#ffffff' },
      bottom: { type: 'jeans', color: '#3b4b80' },
      shoes: { color: '#ffffff', accent: '#f58fb8' },
    },
    mom: {
      skin: '#fbefe6', eye: '#2b1d1a', girl: true,
      hair: { style: 'bob', base: '#c8642e', dark: '#7a2e17', light: '#f3a462', streak: '#e2823e', seed: 5 },
      top: { type: 'cardigan', color: '#5fa37a', inner: '#f4efe0' },
      bottom: { type: 'jeans', color: '#3e4f74' },
      shoes: { color: '#5b3a2a', accent: '#5b3a2a' },
    },
    dad: { // Mr. Parker
      skin: '#f6e2d3', eye: '#17172a', girl: false, build: { w: 1.42, h: 1.12, arm: 1.5 },
      hair: { style: 'short', base: '#3b2a20', dark: '#1f1510', light: '#6b4e3a', seed: 3 },
      beard: '#3b2a20',
      top: { type: 'flannel', color: '#2f5f8a', check: '#1b3554' },
      bottom: { type: 'jeans', color: '#2f3a55' },
      shoes: { color: '#4a3424', accent: '#4a3424' },
    },
    marcus: {
      skin: '#8a5a3c', eye: '#141420', girl: false,
      hair: { style: 'curly', base: '#2a1b14', dark: '#120b08', light: '#4b3326', seed: 11 },
      glasses: true,
      headset: '#e9e9ef',
      top: { type: 'hoodie', color: '#1f9e8f', open: false, strings: '#ffffff' },
      bottom: { type: 'jeans', color: '#2b2f45' },
      shoes: { color: '#ffffff', accent: '#1f9e8f' },
    },
    mrsParker: {
      skin: '#fdf0e8', eye: '#3a2a6a', girl: true,
      hair: { style: 'bun', base: '#e2b04a', dark: '#b46b2a', light: '#ffe08a', streak: '#f08a4a', seed: 9 },
      top: { type: 'sweater', color: '#c9a0dc' },
      bottom: { type: 'jeans', color: '#3c4876' },
      shoes: { color: '#ffffff', accent: '#c9a0dc' },
    },
  };

  DEFS.jake = {
    skin: '#f7e4d4', eye: '#17172a', girl: false, build: { w: 1.08, h: 1.06 },
    hair: { style: 'messy', base: '#8a5a32', dark: '#55331a', light: '#d9a46a', seed: 31 },
    top: { type: 'varsity', color: '#1e7a4c', sleeve: '#f2f2ee' },
    bottom: { type: 'jeans', color: '#3a4a6a' },
    shoes: { color: '#ffffff', accent: '#1e7a4c' },
  };
  DEFS.soccerGirl = {
    skin: '#f3dccb', eye: '#2a2a4a', girl: true,
    hair: { style: 'pony', base: '#ffb15c', dark: '#e2573a', light: '#ffe0a8', streak: '#ff7a5a', seed: 41, len: 0.7 },
    top: { type: 'dress', color: '#3f7fd8' }, bottom: { type: 'jeans', color: '#3f7fd8' }, shoes: { color: '#ffffff', accent: '#3f7fd8' },
  };
  DEFS.mathGirl = {
    skin: '#fdf0e8', eye: '#2a2a4a', girl: true,
    hair: { style: 'long', base: '#62d2c8', dark: '#2a6fb0', light: '#d6fbf6', streak: '#3aa5e0', seed: 45, len: 0.6 },
    top: { type: 'sweater', color: '#f2c94c' }, bottom: { type: 'skirt', color: '#5b4a8a' }, shoes: { color: '#ffffff', accent: '#5b4a8a' },
  };
  // outfits (merged over a def)
  const OUTFITS = {
    boxers: { bottom: { type: 'boxers', color: '#fde8a6' } },
    suit: { top: { type: 'suit', color: '#24273a' }, bottom: { type: 'jeans', color: '#24273a' }, headphones: false, shoes: { color: '#1b1b22', accent: '#1b1b22' },
      hair: { style: 'combed', base: '#f5cb52', dark: '#d79a2c', light: '#fff1a6', seed: 8 } },
    robe: { top: { type: 'robe', color: '#7a5a8e' }, bottom: { type: 'jeans', color: '#6a4a7e' }, shoes: { color: '#e9e2d6', accent: '#e9e2d6' } },
    pj: { top: { type: 'pajama', color: '#b9a2e0' }, bottom: { type: 'jeans', color: '#9a86c8' } },
    dress: { top: { type: 'dress', color: '#1f6b4a' }, bottom: { type: 'jeans', color: '#1f6b4a' }, shoes: { color: '#e8e8ee', accent: '#c0c0cc' }, necklace: true },
    redHoodie: { top: { type: 'hoodie', color: '#d1222e', open: false, strings: '#ffffff', big: true }, bottom: { type: 'jeans', color: '#1f6b4a' }, hideHands: true },
    redHoodieDress: { top: { type: 'hoodie', color: '#d1222e', open: false, strings: '#ffffff', big: true, skirt: '#1f6b4a' }, bottom: { type: 'jeans', color: '#1f6b4a' }, hideHands: true, necklace: true },
  };

  // procedurally varied extras for crowds
  function makeExtra(i) {
    const r = rng(1000 + i * 77);
    const skins = ['#fdf0e6', '#f6dfcc', '#e8c2a0', '#c58c62', '#8a5a3c', '#f9e8dc'];
    const hairs = [['#3b2a20', '#1f1510', '#6b4e3a'], ['#f0c24f', '#c98f26', '#fff0a0'], ['#d2672b', '#8d3415', '#f6a15b'],
      ['#1d1d24', '#09090c', '#3f3f4e'], ['#8a5a32', '#55331a', '#c08a55'], ['#f08fb5', '#a14fd0', '#ffd5e6'], ['#5ec5d6', '#2a6fb0', '#c9f4fb']];
    const cols = ['#e8813a', '#3c8fd8', '#47b06a', '#e6c23a', '#9a6ad6', '#2c3550', '#e05a5a', '#5ac0c0', '#f4f4f4'];
    const girl = r() < 0.5;
    const h = hairs[Math.floor(r() * hairs.length)];
    return {
      skin: skins[Math.floor(r() * skins.length)], eye: '#17172a', girl,
      hair: { style: girl ? (r() < 0.5 ? 'long' : 'pony') : (r() < 0.5 ? 'short' : 'messy'), base: h[0], dark: h[1], light: h[2], streak: h[2], seed: 50 + i, len: 0.7 },
      top: { type: r() < 0.5 ? 'tee' : 'hoodie', color: cols[Math.floor(r() * cols.length)], open: false, strings: '#fff' },
      bottom: { type: girl && r() < 0.4 ? 'skirt' : 'jeans', color: ['#2b3350', '#3e5a8a', '#6b5a48', '#1f1f28'][Math.floor(r() * 4)] },
      shoes: { color: '#f2f2f2', accent: '#888' },
    };
  }

  // ---------- drawing pieces ----------
  function drawHead(ctx, d, p, ow) {
    const { headRX: rx, headRY: ry } = L;
    // head base
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.fillStyle = d.skin; ctx.fill();
    // soft shading (lower right) + light (upper left)
    ctx.save(); ctx.clip();
    const g = ctx.createRadialGradient(-18, -22, 10, 4, 6, rx * 1.25);
    g.addColorStop(0, shade(d.skin, 0.25)); g.addColorStop(0.55, d.skin); g.addColorStop(1, shade(d.skin, -0.16));
    ctx.fillStyle = g; ctx.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, ry * 2 + 4);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
    ctx.strokeStyle = OUT; ctx.lineWidth = ow; ctx.stroke();
  }

  function eyePair(ctx, d, p, e, ow) {
    const yaw = p.yaw || 0;
    const ex = 19 * (1 - Math.abs(yaw) * 0.18), cx = yaw * 15, ey = 11;
    const look = p.look || e.look || [0, 0];
    const blink = p.blink || 0;
    const type = e.eyes;
    for (const s of [-1, 1]) {
      const x = cx + s * ex + (yaw * s > 0 ? yaw * 2 : 0), y = ey;
      ctx.save(); ctx.translate(x, y);
      if (type === 'wink' && s < 0) { ctx.beginPath(); ctx.ellipse(0, 0, d.girl ? 5.8 : 5, d.girl ? 7.2 : 6.6, 0, 0, TAU); ctx.fillStyle = d.eye; ctx.fill(); ctx.beginPath(); ctx.arc(1.6, -2.6, 2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); continue; }
      const lid = blink > 0.5 && (type === 'dot' || type === 'wide' || type === 'small' || type === 'soft' || type === 'half' || type === 'heart');
      if (lid) {
        ctx.beginPath(); ctx.moveTo(-6, 1); ctx.quadraticCurveTo(0, 4, 6, 1);
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
      } else if (type === 'dot' || type === 'wide' || type === 'small' || type === 'soft' || type === 'half') {
        const sc = type === 'wide' ? 1.25 : type === 'small' ? 0.78 : 1;
        const rx = (d.girl ? 5.8 : 5.0) * sc, ry = (d.girl ? 7.2 : 6.6) * sc;
        const lx = look[0] * 2.2, ly = look[1] * 2;
        ctx.save();
        if (type === 'half') { ctx.beginPath(); ctx.rect(-10, -ry * 0.15, 20, 20); ctx.clip(); }
        ctx.beginPath(); ctx.ellipse(lx, ly, rx, ry, 0, 0, TAU);
        if (d.girl) {
          const g = ctx.createLinearGradient(0, -ry, 0, ry);
          g.addColorStop(0, '#15142a'); g.addColorStop(0.55, d.eye); g.addColorStop(1, shade(d.eye, 0.45));
          ctx.fillStyle = g;
        } else ctx.fillStyle = d.eye;
        ctx.fill();
        ctx.beginPath(); ctx.arc(lx + rx * 0.3, ly - ry * 0.38, rx * 0.36, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
        if (type === 'soft') { ctx.beginPath(); ctx.arc(lx - rx * 0.3, ly + ry * 0.35, rx * 0.2, 0, TAU); ctx.fill(); }
        ctx.restore();
        if (type === 'half') {
          ctx.beginPath(); ctx.moveTo(-rx - 2.5, -ry * 0.15); ctx.lineTo(rx + 2.5, -ry * 0.15 + (s * 0.6));
          ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke();
        }
        if (d.girl && type !== 'half') { // lashes + upper lid
          ctx.beginPath(); ctx.ellipse(lx, ly, rx + 0.8, ry + 0.8, 0, Math.PI * 1.12, Math.PI * 1.88);
          ctx.strokeStyle = '#141428'; ctx.lineWidth = 2.2; ctx.stroke();
          ctx.beginPath();
          const ox = lx + s * (rx * 0.9), oy = ly - ry * 0.55;
          ctx.moveTo(ox, oy); ctx.lineTo(ox + s * 3.6, oy - 2.6);
          ctx.moveTo(ox - s * 1.4, oy - 2.2); ctx.lineTo(ox + s * 1.8, oy - 5.4);
          ctx.lineWidth = 1.8; ctx.stroke();
        }
      } else if (type === 'wink' && s > 0) {
        ctx.beginPath(); ctx.moveTo(-6, 1); ctx.quadraticCurveTo(0, -6, 6, 1);
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      } else if (type === 'happy') {
        ctx.beginPath(); ctx.moveTo(-6, 3); ctx.quadraticCurveTo(0, -7, 6, 3);
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
      } else if (type === 'closed') {
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, 5, 6, 0);
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke();
        if (d.girl) { ctx.beginPath(); ctx.moveTo(s * 5.5, 0.5); ctx.lineTo(s * 8.5, -1.5); ctx.lineWidth = 1.8; ctx.stroke(); }
      } else if (type === 'squeeze') {
        ctx.beginPath(); ctx.moveTo(-s * 5, -5); ctx.lineTo(s * 4, 0); ctx.lineTo(-s * 5, 5);
        ctx.strokeStyle = OUT; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      } else if (type === 'blank') {
        ctx.beginPath(); ctx.ellipse(0, 0, 7, 8.4, 0, 0, TAU);
        ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.beginPath(); ctx.arc(look[0] * 2, look[1] * 2, 1.7, 0, TAU); ctx.fillStyle = '#17172a'; ctx.fill();
      } else if (type === 'heart') {
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.bezierCurveTo(-9, -1, -5, -9, 0, -3.5);
        ctx.bezierCurveTo(5, -9, 9, -1, 0, 6);
        ctx.fillStyle = '#ff3d77'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.4; ctx.stroke();
      }
      ctx.restore();
    }
  }

  function brows(ctx, d, p, e) {
    if (!e.brows) return;
    const yaw = p.yaw || 0;
    const ex = 19 * (1 - Math.abs(yaw) * 0.18), cx = yaw * 15, by = -9;
    ctx.strokeStyle = shade(d.hair.dark, -0.3); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x = cx + s * ex;
      ctx.beginPath();
      switch (e.brows) {
        case 'up': ctx.moveTo(x - 6, by - 3); ctx.quadraticCurveTo(x, by - 8, x + 6, by - 3); break;
        case 'flat': ctx.moveTo(x - 6, by + 1); ctx.lineTo(x + 6, by + 1); break;
        case 'worried': ctx.moveTo(x - s * 6, by + 1); ctx.lineTo(x + s * 6, by - 4); break;
        case 'angry': ctx.moveTo(x - s * 6, by + 4); ctx.lineTo(x + s * 6, by - 2); break;
        case 'stern': ctx.lineWidth = 4.2; ctx.moveTo(x - s * 7, by + 3); ctx.lineTo(x + s * 7, by - 1); break;
        case 'smirk': if (s > 0) { ctx.moveTo(x - 6, by - 5); ctx.quadraticCurveTo(x, by - 10, x + 6, by - 5); } else { ctx.moveTo(x - 6, by + 1); ctx.lineTo(x + 6, by + 2); } break;
      }
      ctx.stroke();
    }
  }

  function mouth(ctx, d, p, e, ow) {
    const yaw = p.yaw || 0;
    const mx = yaw * 17, my = 29;
    const talk = clamp(p.talk || 0, 0, 1);
    ctx.save(); ctx.translate(mx, my);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let type = e.mouth;
    const openShape = (w, h, flatTop) => {
      ctx.beginPath();
      if (flatTop) { ctx.moveTo(-w, -h * 0.3); ctx.quadraticCurveTo(0, -h * 0.45, w, -h * 0.3); ctx.quadraticCurveTo(w * 0.9, h, 0, h); ctx.quadraticCurveTo(-w * 0.9, h, -w, -h * 0.3); }
      else ctx.ellipse(0, 0, w, h, 0, 0, TAU);
      ctx.closePath();
      ctx.fillStyle = '#8a1f33'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.beginPath(); ctx.ellipse(0, h * 0.85, w * 0.75, h * 0.6, 0, 0, TAU); ctx.fillStyle = '#ff6f8a'; ctx.fill();
      if (flatTop && w > 6) { ctx.fillStyle = '#fff'; ctx.fillRect(-w, -h, w * 2, h * 0.62); }
      ctx.restore();
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke();
    };
    if (talk > 0.06 && !['scream', 'laugh', 'o'].includes(type)) {
      const happy = ['smile', 'open', 'grin', 'laugh', 'giggle', 'smirk'].includes(type);
      openShape(6 + talk * 3.5, 2.2 + talk * 7.5, happy);
    } else switch (type) {
      case 'line': ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, 2, 5, 0); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke(); break;
      case 'small': ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke(); break;
      case 'flat': ctx.beginPath(); ctx.moveTo(-6, 1); ctx.lineTo(6, 1); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke(); break;
      case 'smile': ctx.beginPath(); ctx.moveTo(-8, -2); ctx.quadraticCurveTo(0, 7, 8, -2); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke(); break;
      case 'open': openShape(9, 8, true); break;
      case 'giggle': openShape(6, 4.5, true); break;
      case 'laugh': openShape(11 + talk * 2, 10 + talk * 3, true); break;
      case 'grin':
        ctx.beginPath(); ctx.moveTo(-11, -3); ctx.quadraticCurveTo(0, 2, 11, -3); ctx.quadraticCurveTo(8, 10, 0, 10); ctx.quadraticCurveTo(-8, 10, -11, -3); ctx.closePath();
        ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-9, 3); ctx.quadraticCurveTo(0, 6, 9, 3); ctx.lineWidth = 1.2; ctx.stroke();
        break;
      case 'smirk':
        ctx.beginPath(); ctx.moveTo(-7, 1); ctx.quadraticCurveTo(2, 4, 8, -4); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke(); break;
      case 'o': { const r = 4 + talk * 3; ctx.beginPath(); ctx.ellipse(0, 1, r * 0.8, r, 0, 0, TAU); ctx.fillStyle = '#8a1f33'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); break; }
      case 'scream': openShape(8 + talk * 2, 11 + talk * 3, false); break;
      case 'frown': ctx.beginPath(); ctx.moveTo(-7, 3); ctx.quadraticCurveTo(0, -4, 7, 3); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke(); break;
      case 'pout': ctx.beginPath(); ctx.moveTo(-4, 2); ctx.quadraticCurveTo(0, -3, 4, 2); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke(); break;
      case 'awkward': ctx.beginPath(); ctx.moveTo(-9, 1); ctx.quadraticCurveTo(-3, -2, 0, 1); ctx.quadraticCurveTo(4, 4, 9, -1); ctx.strokeStyle = OUT; ctx.lineWidth = 2.4; ctx.stroke(); break;
      case 'wavy': ctx.beginPath(); ctx.moveTo(-9, 0); for (let i = 1; i <= 6; i++) ctx.lineTo(-9 + i * 3, i % 2 ? -2.5 : 1.5); ctx.strokeStyle = OUT; ctx.lineWidth = 2.2; ctx.stroke(); break;
      case 'wavyOpen':
        ctx.beginPath(); ctx.moveTo(-9, -2); for (let i = 1; i <= 6; i++) ctx.lineTo(-9 + i * 3, i % 2 ? -4.5 : -1); ctx.lineTo(7, 7); ctx.quadraticCurveTo(0, 10, -7, 7); ctx.closePath();
        ctx.fillStyle = '#8a1f33'; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.stroke(); break;
    }
    ctx.restore();
  }

  function blush(ctx, p, amt) {
    if (amt <= 0) return;
    const yaw = p.yaw || 0, cx = yaw * 15;
    ctx.save(); ctx.globalAlpha = clamp(amt, 0, 1);
    for (const s of [-1, 1]) {
      const x = cx + s * 27, y = 21;
      const g = ctx.createRadialGradient(x, y, 1, x, y, 11);
      g.addColorStop(0, 'rgba(255,95,120,0.75)'); g.addColorStop(1, 'rgba(255,95,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 12, 7, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(220,50,80,0.8)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = -1; i <= 1; i++) { ctx.moveTo(x + i * 4 - 1.5, y + 2.5); ctx.lineTo(x + i * 4 + 1.5, y - 2.5); }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ----- hair -----
  function hairTexture(ctx, h, bounds, seed, dir) {
    const r = rng(seed);
    const [x0, y0, x1, y1] = bounds;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, shade(h.base, 0.22)); g.addColorStop(0.45, h.base); g.addColorStop(1, shade(h.base, -0.08));
    ctx.fillStyle = g; ctx.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10);
    ctx.lineCap = 'round';
    // colored streaks (the "colorful" painted look, like the reference girls' hair)
    if (h.streak) {
      const n = 7;
      for (let i = 0; i < n; i++) {
        const x = lerp(x0, x1, (i + 0.5 + (r() - 0.5) * 0.5) / n);
        ctx.strokeStyle = i % 2 ? h.streak : h.dark;
        ctx.globalAlpha = 0.5 + r() * 0.2;
        ctx.lineWidth = 3.5 + r() * 3;
        ctx.beginPath(); ctx.moveTo(x, y0);
        const amp = 5 + r() * 5, ph = r() * 6;
        for (let y = y0; y <= y1; y += 8) ctx.lineTo(x + Math.sin((y - y0) / 24 + ph) * amp, y);
        ctx.stroke();
      }
    }
    // fine dark strands following the hair flow
    ctx.strokeStyle = h.dark;
    for (let i = 0; i < 34; i++) {
      ctx.globalAlpha = 0.16 + r() * 0.2;
      ctx.lineWidth = 0.9 + r() * 1.4;
      const x = lerp(x0, x1, r()), y = lerp(y0, y1, r() * 0.85);
      const len = 22 + r() * 46;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (r() - 0.5) * 8 + dir * 6, y + len * 0.5, x + (r() - 0.5) * 10 + dir * 10, y + len);
      ctx.stroke();
    }
    // light highlights
    ctx.strokeStyle = h.light;
    for (let i = 0; i < 16; i++) {
      ctx.globalAlpha = 0.4 + r() * 0.4;
      ctx.lineWidth = 1.2 + r() * 2.2;
      const x = lerp(x0, x1, 0.12 + r() * 0.76), y = lerp(y0, y1, 0.04 + r() * 0.4);
      const len = 8 + r() * 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y + len * 0.5, x + (r() - 0.5) * 6, y + len); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function paintHair(ctx, pathFn, h, bounds, seed, ow, dir = 0) {
    pathFn(ctx);
    ctx.save(); ctx.clip();
    hairTexture(ctx, h, bounds, seed, dir);
    ctx.restore();
    pathFn(ctx);
    ctx.strokeStyle = OUT; ctx.lineWidth = ow; ctx.lineJoin = 'round'; ctx.stroke();
  }

  // Spiky messy hair (Cody) -------------------------------------------
  const SPIKY = [
    [-50, 22], [-63, -4], [-57, -16], [-73, -30], [-60, -40], [-71, -60], [-50, -61], [-53, -82], [-31, -71],
    [-22, -92], [-6, -73], [7, -95], [18, -74], [37, -89], [42, -66], [64, -71], [58, -48], [75, -34],
    [61, -24], [67, -5], [55, 3], [51, 22],
    [44, 2], [40, -12], [31, 0], [22, -16], [12, -2], [4, -18], [-8, -1], [-16, -16], [-28, -2], [-36, -12], [-44, 2]];
  function spikyFront(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 7;
    const path = c => { poly(c, SPIKY.map(([x, y], i) => [x + (i > 21 ? sh * 1.4 : sh * 0.5), y])); };
    paintHair(ctx, path, h, [-76, -96, 76, 24], h.seed, ow, 0);
    // clump separation lines
    ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.55; ctx.lineCap = 'round';
    ctx.beginPath();
    const lines = [[[-10, -60], [-16, -12]], [[12, -62], [4, -14]], [[30, -58], [22, -12]], [[-34, -52], [-36, -8]], [[44, -40], [40, -8]]];
    for (const [[ax, ay], [bx, by]] of lines) { ctx.moveTo(ax + sh, ay); ctx.quadraticCurveTo((ax + bx) / 2 + 4 + sh, (ay + by) / 2, bx + sh * 1.3, by); }
    ctx.stroke();
    // ahoge (single strand)
    ctx.beginPath();
    ctx.moveTo(-2 + sh, -88); ctx.quadraticCurveTo(-4 + sh, -112, 14 + sh, -120); ctx.quadraticCurveTo(4 + sh, -108, 6 + sh, -90); ctx.closePath();
    ctx.fillStyle = h.base; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.9; ctx.stroke();
  }
  function spikyBack(ctx, p, h, ow) { // seen from behind: full cap
    const path = c => { poly(c, SPIKY.slice(0, 22).concat([[50, 40], [30, 54], [0, 58], [-30, 54], [-50, 40]])); };
    paintHair(ctx, path, h, [-76, -96, 76, 60], h.seed + 1, ow, 0);
  }

  // Long wavy hair (Lily etc.) -------------------------------------------
  function longBackPath(len) {
    const bottom = 110 + 110 * len;
    return c => {
      const pts = [];
      for (let y = -30; y <= bottom; y += 18) pts.push([62 + Math.sin(y / 22) * 6 + (y > 0 ? y * 0.05 : 0), y]);
      for (let x = 64; x >= -64; x -= 16) pts.push([x * (1 + bottom * 0.0004), bottom + 6 + Math.sin(x / 7) * 8]);
      for (let y = bottom; y >= -30; y -= 18) pts.push([-62 - Math.sin(y / 22 + 1) * 6 - (y > 0 ? y * 0.05 : 0), y]);
      pts.push([-58, -66], [-30, -90], [0, -96], [30, -90], [58, -66]);
      smooth(c, pts, true);
    };
  }
  function longBack(ctx, p, h, ow) {
    const len = h.len == null ? 1 : h.len;
    paintHair(ctx, longBackPath(len), h, [-84, -100, 84, 130 + 110 * len], h.seed, ow, 0);
  }
  function longFront(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 8;
    const len = h.len == null ? 1 : h.len;
    // front locks framing face, falling over the shoulders (drawn first so the cap covers their roots)
    const lockLen = 90 + 70 * len;
    for (const s of [-1, 1]) {
      const lock = c => {
        const pts = [];
        const x0 = s * 50 + sh * 0.5;
        for (let y = -20; y <= lockLen; y += 14) pts.push([x0 + s * (Math.sin(y / 18) * 5 + 8) + s * Math.max(0, y) * 0.05, y]);
        pts.push([x0 + s * 4 + s * lockLen * 0.05, lockLen + 12]);
        for (let y = lockLen; y >= -20; y -= 14) pts.push([x0 - s * 12 + s * (Math.sin(y / 18 + 1.3) * 5) + s * Math.max(0, y) * 0.035, y]);
        smooth(c, pts, true);
      };
      paintHair(ctx, lock, h, [s * 50 - 34, -24, s * 50 + 34, lockLen + 16], h.seed + 10 + s, ow, s * 0.3);
    }
    // top cap with side-swept fringe
    const cap = c => {
      const pts = [[-60, 26], [-63, -20], [-52, -62], [-24, -88], [10, -92], [42, -76], [61, -44], [63, 0], [60, 30],
        [48, 8], [44, -18], [30, -36], [8, -30], [-14, -14], [-30, 2], [-42, -6], [-50, 10]];
      smooth(c, pts.map(([x, y], i) => [x + (i > 8 ? sh : sh * 0.4), y]), true);
    };
    paintHair(ctx, cap, h, [-66, -96, 66, 36], h.seed + 3, ow, 0.5);
    ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.5;
    ctx.beginPath(); ctx.moveTo(10 + sh, -88); ctx.quadraticCurveTo(-6 + sh, -54, -26 + sh, -6); ctx.moveTo(22 + sh, -84); ctx.quadraticCurveTo(28 + sh, -50, 40 + sh, -24); ctx.stroke();
  }

  // Ponytail
  function ponyBack(ctx, p, h, ow) {
    const path = c => smooth(c, [[30, -70], [70, -60], [84, -20], [80, 40], [70, 90], [56, 110], [48, 70], [52, 20], [44, -30]], true);
    paintHair(ctx, path, h, [20, -80, 90, 115], h.seed, ow, 0.4);
  }
  function capFront(ctx, p, h, ow, fringe) {
    const sh = (p.yaw || 0) * 7;
    const cap = c => {
      const pts = [[-57, 16], [-60, -24], [-46, -66], [-14, -88], [20, -86], [48, -64], [60, -26], [57, 16],
        [50, -2], [36, -16], [18, -14], [2, -20], [-16, -12], [-34, -18], [-50, -2]];
      if (fringe === 'short') { pts[8] = [52, -18]; pts[14] = [-52, -18]; }
      smooth(c, pts.map(([x, y], i) => [x + (i > 7 ? sh : sh * 0.4), y]), true);
    };
    paintHair(ctx, cap, h, [-64, -92, 64, 20], h.seed + 3, ow, 0);
  }
  // Bob (mom)
  function bobBack(ctx, p, h, ow) {
    const path = c => smooth(c, [[-62, -40], [-70, 10], [-72, 52], [-58, 70], [-30, 64], [30, 64], [58, 70], [72, 52], [70, 10], [62, -40], [30, -90], [-30, -90]], true);
    paintHair(ctx, path, h, [-76, -96, 76, 74], h.seed, ow, 0);
  }
  function bobFront(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 7;
    const cap = c => {
      const pts = [[-66, 56], [-66, 0], [-56, -58], [-20, -88], [24, -88], [58, -58], [66, 0], [66, 56], [52, 50],
        [50, 0], [40, -24], [20, -30], [0, -26], [-18, -20], [-36, -24], [-50, 0], [-52, 50]];
      smooth(c, pts.map(([x, y], i) => [x + (i > 8 ? sh : sh * 0.4), y]), true);
    };
    paintHair(ctx, cap, h, [-70, -92, 70, 60], h.seed + 3, ow, 0);
  }
  // Bun (Mrs Parker)
  function bunTop(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 4;
    const b = c => { c.beginPath(); c.ellipse(sh, -96, 26, 22, 0, 0, TAU); };
    paintHair(ctx, b, h, [-30, -120, 30, -72], h.seed + 5, ow, 0);
  }
  // Short (men)
  function shortFront(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 7;
    const cap = c => {
      const pts = [[-56, -6], [-58, -36], [-44, -70], [-10, -86], [26, -82], [52, -62], [58, -30], [56, -6],
        [46, -22], [30, -30], [10, -26], [-10, -30], [-32, -26], [-48, -20]];
      smooth(c, pts.map(([x, y], i) => [x + (i > 7 ? sh : sh * 0.4), y]), true);
    };
    paintHair(ctx, cap, h, [-62, -90, 62, 0], h.seed + 3, ow, 0);
  }
  function messyFront(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 7;
    const pts = [[-56, 8], [-64, -24], [-56, -50], [-62, -70], [-36, -78], [-24, -96], [-2, -82], [16, -98], [28, -80], [52, -86], [50, -62], [66, -46], [58, -20], [60, 8],
      [48, -10], [38, 2], [28, -16], [16, -2], [4, -18], [-10, 0], [-20, -16], [-34, -2], [-44, -16]];
    paintHair(ctx, c => poly(c, pts.map(([x, y], i) => [x + (i > 13 ? sh * 1.3 : sh * 0.5), y])), h, [-66, -98, 66, 10], h.seed + 3, ow, 0);
  }
  // Curly (Marcus)
  function curlyBack(ctx, p, h, ow) {
    ctx.save();
    const path = c => {
      c.beginPath();
      const n = 22;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * 0.92 + (i / n) * Math.PI * 1.16;
        const r = 74 + (i % 2 ? 5 : -1);
        const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.96 - 14;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.lineTo(66, 34); c.lineTo(-66, 34); c.closePath();
    };
    paintHair(ctx, path, h, [-82, -100, 82, 40], h.seed, ow, 0);
    // curl texture
    ctx.strokeStyle = shade(h.base, 0.25); ctx.lineWidth = 2; ctx.globalAlpha = 0.6;
    const r = rng(h.seed + 9);
    for (let i = 0; i < 40; i++) {
      const a = Math.PI + r() * Math.PI, rr = 40 + r() * 34;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr - 12;
      ctx.beginPath(); ctx.arc(x, y, 3 + r() * 3, 0, Math.PI * 1.4); ctx.stroke();
    }
    ctx.restore();
  }
  function curlyFront(ctx, p, h, ow) {
    const sh = (p.yaw || 0) * 7;
    const path = c => {
      c.beginPath();
      c.moveTo(-58, -8);
      for (let i = 0; i <= 12; i++) {
        const x = -58 + i * 9.7 + sh, y = -40 + Math.sin(i * 1.1) * 4 - (i > 2 && i < 10 ? 6 : 0);
        c.quadraticCurveTo(x - 4, y + 9, x, y);
      }
      c.lineTo(60 + sh, -8); c.lineTo(62, -60); c.quadraticCurveTo(0, -112, -62, -60); c.closePath();
    };
    paintHair(ctx, path, h, [-66, -100, 66, 0], h.seed + 2, ow, 0);
  }

  // ---------- torso / clothes ----------
  function torsoPath(ctx, hw, top, bot) {
    ctx.beginPath();
    ctx.moveTo(-hw + 2, bot);
    ctx.lineTo(-hw, top + 18);
    ctx.quadraticCurveTo(-hw, top, -hw + 18, top);
    ctx.lineTo(hw - 18, top);
    ctx.quadraticCurveTo(hw, top, hw, top + 18);
    ctx.lineTo(hw - 2, bot);
    ctx.closePath();
  }
  function clothShade(ctx, hw, top, bot, color) {
    const g = ctx.createLinearGradient(-hw, 0, hw, 0);
    g.addColorStop(0, shade(color, 0.12)); g.addColorStop(0.35, shade(color, 0.06)); g.addColorStop(0.7, color); g.addColorStop(1, shade(color, -0.25));
    ctx.fillStyle = g; ctx.fillRect(-hw - 4, top - 4, hw * 2 + 8, bot - top + 8);
    const g2 = ctx.createLinearGradient(0, top, 0, bot);
    g2.addColorStop(0, 'rgba(255,255,255,0.10)'); g2.addColorStop(0.6, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = g2; ctx.fillRect(-hw - 4, top - 4, hw * 2 + 8, bot - top + 8);
  }
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  function drawTorso(ctx, d, p, ow, back) {
    const b = d.build || { w: 1, h: 1 };
    const t = d.top;
    const hw = L.torsoHW * b.w * (t.big ? 1.18 : 1), top = L.shoulderY, bot = L.torsoBot + (t.big ? 26 : 0);
    // hood behind neck
    if (t.type === 'hoodie') {
      ctx.beginPath(); ctx.ellipse(0, top - 2, 34 * b.w, 14, 0, Math.PI, TAU);
      ctx.lineTo(34 * b.w, top + 6); ctx.lineTo(-34 * b.w, top + 6); ctx.closePath();
      fillStroke(ctx, shade(t.color, -0.12), ow);
    }
    torsoPath(ctx, hw, top, bot);
    ctx.save(); ctx.clip();
    clothShade(ctx, hw, top, bot, t.color);
    if (!back) {
      if (t.type === 'hoodie' && t.open) {
        // open zip showing tee
        ctx.beginPath(); ctx.moveTo(-15, top); ctx.lineTo(15, top); ctx.lineTo(18, bot); ctx.lineTo(-18, bot); ctx.closePath();
        ctx.fillStyle = t.inner; ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(4, top, 16, bot - top);
        ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.7;
        ctx.beginPath(); ctx.moveTo(-15, top); ctx.lineTo(-18, bot); ctx.moveTo(15, top); ctx.lineTo(18, bot); ctx.stroke();
      } else if (t.type === 'hoodie') {
        // kangaroo pocket
        rrect(ctx, -28, bot - 52, 56, 34, 8); ctx.fillStyle = shade(t.color, -0.08); ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.6; ctx.stroke();
      } else if (t.type === 'jacket' || t.type === 'cardigan') {
        ctx.beginPath(); ctx.moveTo(-13, top); ctx.lineTo(13, top); ctx.lineTo(8, bot); ctx.lineTo(-8, bot); ctx.closePath();
        ctx.fillStyle = t.inner; ctx.fill();
        ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.7;
        ctx.beginPath(); ctx.moveTo(-13, top); ctx.lineTo(-8, bot); ctx.moveTo(13, top); ctx.lineTo(8, bot); ctx.stroke();
        if (t.type === 'jacket') { // collar flaps + buttons
          for (const s of [-1, 1]) { poly(ctx, [[s * 13, top], [s * 30, top], [s * 18, top + 30]]); fillStroke(ctx, shade(t.color, -0.1), ow * 0.6); }
          ctx.fillStyle = shade(t.color, -0.35);
          for (const s of [-1, 1]) { rrect(ctx, s * 26 - 9, top + 44, 18, 14, 3); ctx.fill(); }
        } else {
          ctx.fillStyle = '#f4efe0';
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-15, top + 26 + i * 28, 2.6, 0, TAU); ctx.fill(); }
        }
      } else if (t.type === 'flannel') {
        ctx.globalAlpha = 0.45; ctx.strokeStyle = t.check; ctx.lineWidth = 7;
        ctx.beginPath();
        for (let x = -hw; x <= hw; x += 22) { ctx.moveTo(x, top); ctx.lineTo(x, bot); }
        for (let y = top + 8; y <= bot; y += 22) { ctx.moveTo(-hw, y); ctx.lineTo(hw, y); }
        ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.6;
        ctx.beginPath(); ctx.moveTo(0, top + 14); ctx.lineTo(0, bot); ctx.stroke();
        poly(ctx, [[-20, top], [0, top + 22], [20, top]]); fillStroke(ctx, shade(t.color, 0.1), ow * 0.6);
        ctx.fillStyle = '#e8e0d0'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(5, top + 34 + i * 28, 2.4, 0, TAU); ctx.fill(); }
      } else if (t.type === 'sweater') {
        ctx.strokeStyle = shade(t.color, -0.18); ctx.lineWidth = 2; ctx.globalAlpha = 0.6;
        ctx.beginPath(); for (let x = -hw + 8; x < hw; x += 12) { ctx.moveTo(x, top + 10); ctx.lineTo(x, bot - 10); } ctx.stroke(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.ellipse(0, top, 18, 9, 0, 0, Math.PI); fillStroke(ctx, shade(t.color, -0.1), ow * 0.6);
      } else if (t.type === 'suit') {
        ctx.beginPath(); ctx.moveTo(-16, top); ctx.lineTo(16, top); ctx.lineTo(0, top + 70); ctx.closePath(); ctx.fillStyle = '#f7f7fa'; ctx.fill();
        poly(ctx, [[-4, top + 4], [4, top + 4], [7, top + 56], [0, top + 66], [-7, top + 56]]); fillStroke(ctx, '#d1222e', ow * 0.6);
        for (const sd of [-1, 1]) { poly(ctx, [[sd * 16, top], [sd * 24, top], [sd * 6, top + 74], [0, top + 72]]); fillStroke(ctx, shade(t.color, 0.15), ow * 0.6); }
        ctx.fillStyle = '#d8d8e0'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(-6, top + 90 + i * 24, 2.6, 0, TAU); ctx.fill(); }
      } else if (t.type === 'robe') {
        poly(ctx, [[-14, top], [14, top], [6, top + 70], [-6, top + 70]]); fillStroke(ctx, shade(t.color, 0.25), ow * 0.6);
        ctx.fillStyle = shade(t.color, -0.25); ctx.fillRect(-hw, bot - 62, hw * 2, 12);
      } else if (t.type === 'varsity') {
        ctx.fillStyle = '#f2f2ee'; ctx.fillRect(-12, top, 24, bot - top);
        ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.6; ctx.beginPath(); ctx.moveTo(-12, top); ctx.lineTo(-12, bot); ctx.moveTo(12, top); ctx.lineTo(12, bot); ctx.stroke();
        ctx.fillStyle = '#f2f2ee'; ctx.font = '800 34px Poppins'; ctx.textAlign = 'center'; ctx.fillText('J', 30, top + 60);
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-hw, bot - 14, hw * 2, 6);
      } else if (t.type === 'dress') {
        ctx.beginPath(); ctx.ellipse(0, top, 18, 10, 0, 0, Math.PI); fillStroke(ctx, d.skin, ow * 0.6);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-hw, top + 40, hw * 2, 6);
      } else if (t.type === 'tee' || t.type === 'pajama') {
        ctx.beginPath(); ctx.ellipse(0, top, 16, 9, 0, 0, Math.PI); fillStroke(ctx, shade(t.color, -0.15), ow * 0.6);
        if (t.type === 'pajama') { ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-36 + (i % 4) * 24 + (Math.floor(i / 4) % 2) * 12, top + 30 + Math.floor(i / 4) * 34, 3, 0, TAU); ctx.fill(); } }
      }
      // bottom band
      ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(-hw - 2, bot - 12, hw * 2 + 4, 12);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(-hw - 2, bot - 12, hw * 2 + 4, 12);
    }
    ctx.restore();
    torsoPath(ctx, hw, top, bot);
    ctx.strokeStyle = OUT; ctx.lineWidth = ow; ctx.lineJoin = 'round'; ctx.stroke();
    if (t.type === 'dress' || t.skirt || t.type === 'robe') {
      const col = t.skirt || t.color, len = t.type === 'robe' ? 120 : 112;
      poly(ctx, [[-hw + 2, bot - 4], [hw - 2, bot - 4], [hw + 22, bot + len], [-hw - 22, bot + len]]);
      ctx.save(); ctx.clip(); clothShade(ctx, hw + 24, bot - 4, bot + len, col);
      if (t.type === 'dress') { ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 2; ctx.globalAlpha = 0.6; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 16, bot); ctx.lineTo(i * 24, bot + len); ctx.stroke(); } }
      ctx.restore();
      poly(ctx, [[-hw + 2, bot - 4], [hw - 2, bot - 4], [hw + 22, bot + len], [-hw - 22, bot + len]]);
      ctx.strokeStyle = OUT; ctx.lineWidth = ow; ctx.stroke();
    }
    if (back) return;
    if (t.type === 'hoodie') {
      // drawstrings
      ctx.strokeStyle = t.strings || '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'butt';
      for (const s of [-1, 1]) {
        const x = s * (t.open ? 20 : 12);
        ctx.beginPath(); ctx.moveTo(x, top + 2); ctx.lineTo(x + s * 1, top + 56); ctx.stroke();
        ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.strokeRect(x - 1.5, top + 2, 3, 54);
        rrect(ctx, x - 4, top + 54, 8, 9, 1.5); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = ow * 0.5; ctx.stroke();
        ctx.strokeStyle = t.strings || '#fff'; ctx.lineWidth = 3;
      }
    }
    if (t.star) {
      star(ctx, 31, top + 44, 9); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
  }

  function drawHeadphones(ctx, d, ow) {
    const y = L.shoulderY - 10;
    ctx.strokeStyle = OUT; ctx.lineWidth = 9 + ow * 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, y + 4); ctx.quadraticCurveTo(0, y + 26, 30, y + 4); ctx.stroke();
    ctx.strokeStyle = '#2c2c34'; ctx.lineWidth = 9; ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 31, y); ctx.rotate(s * 0.25);
      ctx.beginPath(); ctx.ellipse(0, 0, 15, 17, 0, 0, TAU); fillStroke(ctx, '#2a2a31', ow);
      ctx.beginPath(); ctx.ellipse(-s * 3, -2, 9, 11, 0, 0, TAU); ctx.fillStyle = '#42424c'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(-s * 5, -6, 3, 4, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
      ctx.restore();
    }
  }

  function drawLegs(ctx, d, p, ow, t) {
    const b = d.build || { w: 1, h: 1 };
    const bt = d.bottom || {};
    const bare = bt.type === 'boxers';
    const pantsCol = bare ? d.skin : bt.color;
    const legs = p.legs || 'stand';
    const hipY = L.hipY, footY = L.footY;
    const hx = L.hipX * b.w;
    const items = [];
    for (const s of [-1, 1]) {
      let foot, knee;
      if (legs === 'walk') {
        const ph = (p.phase || 0) + (s > 0 ? Math.PI : 0);
        const a = Math.sin(ph) * 0.42;
        const lift = Math.max(0, Math.cos(ph)) * 10;
        foot = [s * hx + Math.sin(a) * 180, footY - lift];
        knee = [s * hx + Math.sin(a) * 95 + 4, (hipY + footY) / 2];
      } else if (legs === 'apart') {
        foot = [s * (hx + 18), footY]; knee = [s * (hx + 9), (hipY + footY) / 2];
      } else if (legs === 'jump') {
        foot = [s * (hx + 6), footY - 40]; knee = [s * (hx + 16), hipY + 70];
      } else if (legs === 'sit') {
        knee = [s * (hx + 6), hipY + 40]; foot = [s * (hx + 8), footY];
      } else { foot = [s * hx, footY]; knee = [s * hx, (hipY + footY) / 2]; }
      items.push({ s, foot, knee });
    }
    for (const it of items) {
      const top = [it.s * hx, hipY];
      if (legs === 'sit') {
        // thigh foreshortened as a rounded block, shin down
        tube(ctx, [it.knee, it.foot], L.legW * b.w, bare ? d.skin : pantsCol, ow);
        ctx.beginPath(); ctx.ellipse(it.s * hx, hipY + 22, L.legW * b.w * 0.62, 26, 0, 0, TAU); fillStroke(ctx, pantsCol, ow);
      } else {
        tube(ctx, [top, it.knee, it.foot], L.legW * b.w, bare ? d.skin : pantsCol, ow, 'butt');
      }
      // cargo pocket
      if (bt.type === 'cargo' && legs !== 'sit') {
        ctx.save(); ctx.translate(it.knee[0] + it.s * 7, it.knee[1] - 12);
        rrect(ctx, -9, -16, 18, 30, 3); ctx.fillStyle = shade(pantsCol, -0.12); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.55; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.stroke();
        ctx.restore();
      }
      // shoes / feet
      ctx.save(); ctx.translate(it.foot[0] + it.s * 4, it.foot[1] + 2);
      if (bare) {
        ctx.beginPath(); ctx.ellipse(0, 0, 17, 10, 0, 0, TAU); fillStroke(ctx, d.skin, ow);
      } else {
        const sc = d.shoes || { color: '#fff', accent: '#999' };
        ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(-20, -6); ctx.quadraticCurveTo(-18, -14, -6, -14); ctx.lineTo(8, -14); ctx.quadraticCurveTo(24, -10, 24, 4); ctx.lineTo(24, 8); ctx.closePath();
        fillStroke(ctx, sc.color, ow);
        ctx.fillStyle = sc.accent; ctx.fillRect(-14, -8, 26, 6);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-20, 3, 44, 5);
      }
      ctx.restore();
    }
    // boxers (taco print) / skirt drawn over legs top
    if (bare) {
      ctx.save();
      poly(ctx, [[-hx - 22, hipY - 10], [hx + 22, hipY - 10], [hx + 24, hipY + 46], [4, hipY + 46], [0, hipY + 30], [-4, hipY + 46], [-hx - 24, hipY + 46]]);
      ctx.fillStyle = bt.color || '#fde8a6'; ctx.fill();
      ctx.save(); ctx.clip();
      // tiny tacos
      for (let i = 0; i < 9; i++) {
        const x = -34 + (i % 3) * 32 + (Math.floor(i / 3) % 2) * 10, y = hipY - 2 + Math.floor(i / 3) * 18;
        ctx.beginPath(); ctx.arc(x, y + 4, 7, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#f2b33d'; ctx.fill();
        ctx.fillStyle = '#5bbf4a'; ctx.fillRect(x - 6, y + 1, 12, 2.4);
        ctx.fillStyle = '#d6452f'; ctx.fillRect(x - 3, y - 1, 3, 2);
      }
      ctx.restore();
      ctx.strokeStyle = OUT; ctx.lineWidth = ow; ctx.stroke();
      ctx.restore();
    } else if (bt.type === 'skirt') {
      poly(ctx, [[-hx - 24, hipY - 12], [hx + 24, hipY - 12], [hx + 40, hipY + 62], [-hx - 40, hipY + 62]]);
      fillStroke(ctx, bt.color, ow);
    }
  }

  function drawArm(ctx, d, p, ow, side, t) {
    const b = d.build || { w: 1, h: 1 };
    const s = side; // -1 screen-left, +1 screen-right
    const key = s < 0 ? 'armL' : 'armR';
    let a = p[key] || 'rest';
    if (typeof a === 'string') a = ARM[a] || ARM.rest;
    if (typeof a === 'function') a = a(t);
    const am = b.arm || 1;
    const sx = s * L.shX * b.w, sy = L.shY;
    const hx = sx + s * a.x * (a.x > 0 ? am : 1), hy = sy + a.y;
    const k1 = ik(sx, sy, hx, hy, L.upper, L.lower, 1), k2 = ik(sx, sy, hx, hy, L.upper, L.lower, -1);
    const k = a.bend > 0 ? (s * k1.ex > s * k2.ex ? k1 : k2) : (k1.ey > k2.ey ? k1 : k2);
    const col = d.top.type === 'tee' ? d.skin : d.top.color;
    const w = L.armW * (b.arm ? 1.25 : 1);
    if (d.top.type === 'tee') {
      tube(ctx, [[sx, sy], [k.ex, k.ey], [k.hx, k.hy]], w * 0.82, d.skin, ow);
      // short sleeve
      const mx = lerp(sx, k.ex, 0.55), my = lerp(sy, k.ey, 0.55);
      tube(ctx, [[sx, sy], [mx, my]], w * 1.25, d.top.color, ow);
    } else {
      tube(ctx, [[sx, sy], [k.ex, k.ey], [k.hx, k.hy]], w, col, ow);
      // cuff
      const cx = lerp(k.ex, k.hx, 0.86), cy = lerp(k.ey, k.hy, 0.86);
      ctx.save(); ctx.globalAlpha = 0.25; tube(ctx, [[cx, cy], [lerp(k.ex, k.hx, 0.95), lerp(k.ey, k.hy, 0.95)]], w, shade(col, -0.4), 0); ctx.restore();
    }
    // hand
    if (a.finger) {
      const ang = Math.atan2(k.hy - k.ey, k.hx - k.ex);
      const fx = k.hx + Math.cos(ang) * 15, fy = k.hy + Math.sin(ang) * 15;
      tube(ctx, [[k.hx, k.hy], [fx, fy]], 7, d.skin, ow);
    }
    if (d.hideHands) { ctx.beginPath(); ctx.arc(k.hx, k.hy, w * 0.72, 0, TAU); fillStroke(ctx, col, ow); }
    else { ctx.beginPath(); ctx.arc(k.hx, k.hy, L.handR * (b.arm ? 1.2 : 1), 0, TAU); fillStroke(ctx, d.skin, ow); }
    return { x: k.hx, y: k.hy };
  }

  // held props ----------------------------------------------------------
  function drawProp(ctx, kind, hand, ow, p, t) {
    if (!kind) return;
    const { x, y } = hand;
    ctx.save(); ctx.translate(x, y);
    if (p.flip === -1) ctx.scale(-1, 1);
    switch (kind) {
      case 'phone':
        ctx.rotate(-0.15);
        rrect(ctx, -9, -20, 18, 34, 4); fillStroke(ctx, '#20222c', ow * 0.8);
        rrect(ctx, -6.5, -17, 13, 28, 2.5); ctx.fillStyle = '#7fc8ff'; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(-6, -16, 5, 26);
        break;
      case 'brush':
        ctx.rotate(-0.5);
        rrect(ctx, -4, -6, 8, 40, 3); fillStroke(ctx, '#8b5cf6', ow * 0.8);
        ctx.beginPath(); ctx.ellipse(0, -18, 13, 16, 0, 0, TAU); fillStroke(ctx, '#a78bfa', ow * 0.8);
        ctx.fillStyle = '#3b2a5a'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(-6 + (i % 4) * 4, -26 + Math.floor(i / 4) * 7, 1.3, 0, TAU); ctx.fill(); }
        break;
      case 'marker':
        ctx.rotate(0.6); rrect(ctx, -3, -22, 7, 30, 2); fillStroke(ctx, '#222', ow * 0.7); ctx.fillStyle = '#e33'; ctx.fillRect(-3, -22, 7, 6); break;
      case 'cup':
        rrect(ctx, -12, -22, 24, 26, 4); fillStroke(ctx, '#f4f4f4', ow * 0.8); ctx.fillStyle = '#6b3d22'; ctx.fillRect(-10, -20, 20, 4);
        ctx.beginPath(); ctx.arc(14, -10, 6, -1.2, 1.2); ctx.strokeStyle = OUT; ctx.lineWidth = ow * 0.8; ctx.stroke(); break;
      case 'bag':
        rrect(ctx, -22, 0, 44, 52, 5); fillStroke(ctx, '#d9b98a', ow);
        ctx.fillStyle = '#4caf50'; ctx.beginPath(); ctx.ellipse(-8, 0, 8, 10, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffcc33'; ctx.beginPath(); ctx.ellipse(8, -2, 7, 9, 0.5, 0, TAU); ctx.fill();
        break;
      case 'lamp':
        ctx.translate(-26, 0);
        rrect(ctx, -3, -50, 6, 60, 2); fillStroke(ctx, '#c9a26b', ow * 0.7);
        poly(ctx, [[-20, -48], [20, -48], [14, -82], [-14, -82]]); fillStroke(ctx, '#fff3d6', ow * 0.8);
        break;
      case 'pizza':
        poly(ctx, [[-8, 10], [30, -12], [34, 4]]); fillStroke(ctx, '#f5c04a', ow * 0.7);
        ctx.fillStyle = '#d4402c'; ctx.beginPath(); ctx.arc(20, -2, 3, 0, TAU); ctx.fill(); break;
      case 'flashlight':
        ctx.rotate(-1.2); rrect(ctx, -5, -26, 10, 32, 3); fillStroke(ctx, '#333', ow * 0.7); break;
      case 'flower':
        ctx.rotate(-0.3); ctx.strokeStyle = '#3c9a4a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -44); ctx.stroke();
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, -50 + Math.sin(a) * 9, 7, 5, a, 0, TAU); fillStroke(ctx, '#ff6f91', ow * 0.5); }
        ctx.beginPath(); ctx.arc(0, -50, 5, 0, TAU); ctx.fillStyle = '#ffd34a'; ctx.fill(); break;
      case 'bar':
        ctx.rotate(-0.8); rrect(ctx, -6, -20, 12, 30, 3); fillStroke(ctx, '#d9a45a', ow * 0.7); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-6, -2, 12, 12); break;
      case 'hoodie':
        rrect(ctx, -30, -10, 60, 70, 10); fillStroke(ctx, '#d1222e', ow); star(ctx, 14, 12, 7); ctx.fillStyle = '#fff'; ctx.fill(); break;
      case 'card':
        ctx.rotate(-0.2); rrect(ctx, -16, -24, 32, 24, 2); fillStroke(ctx, '#ffe4f0', ow * 0.7); break;
    }
    ctx.restore();
  }

  // a sign held in both hands (whiteboard / paper / cardboard), text upright
  function drawSign(ctx, sign, hands, ow, p) {
    const w = sign.w || 150, h = sign.h || 96;
    // keep the face visible: the top edge of the sign never rises above the chin
    const cx = (hands[0].x + hands[1].x) / 2, cy = Math.max((hands[0].y + hands[1].y) / 2 - 18, -332 + h / 2);
    ctx.save(); ctx.translate(cx, cy);
    if (p.flip === -1) ctx.scale(-1, 1);
    ctx.rotate(sign.rot || 0);
    const bg = sign.kind === 'cardboard' ? '#c99a62' : sign.kind === 'whiteboard' ? '#fbfbfb' : sign.kind === 'pizza' ? '#d8b382' : sign.kind === 'card' ? '#ffd9e8' : sign.kind === 'math' ? '#f7f7f2' : '#ffffff';
    rrect(ctx, -w / 2, -h / 2, w, h, sign.kind === 'whiteboard' ? 6 : 2);
    fillStroke(ctx, bg, ow);
    if (sign.kind === 'whiteboard') { ctx.strokeStyle = '#9aa0ad'; ctx.lineWidth = 5; rrect(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 4); ctx.stroke(); }
    if (sign.kind === 'math') { ctx.strokeStyle = 'rgba(80,120,220,0.35)'; ctx.lineWidth = 1; for (let yy = -h / 2 + 10; yy < h / 2; yy += 9) { ctx.beginPath(); ctx.moveTo(-w / 2, yy); ctx.lineTo(w / 2, yy); ctx.stroke(); } }
    if (sign.kind === 'pizza') { ctx.fillStyle = 'rgba(180,80,40,0.35)'; ctx.beginPath(); ctx.arc(w * 0.28, h * 0.22, 12, 0, TAU); ctx.fill(); }
    if (sign.kind === 'card') { ctx.fillStyle = '#ff7aa8'; ctx.font = '700 12px Poppins'; ctx.textAlign = 'right'; ctx.fillText('♥', w / 2 - 6, -h / 2 + 16); }
    // handwritten text
    const lines = (sign.text || '').split('\n');
    let fs = sign.fs || Math.min(34, (h - 16) / lines.length * 0.78);
    ctx.fillStyle = sign.ink || '#1b1b22';
    ctx.font = `800 ${fs}px "Permanent Marker", "Poppins", sans-serif`;
    const widest = Math.max(1, ...lines.map(ln => ctx.measureText(ln).width));
    if (widest > w - 16) { fs *= (w - 16) / widest; ctx.font = `800 ${fs}px "Permanent Marker", "Poppins", sans-serif`; }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const reveal = sign.reveal == null ? 1 : sign.reveal;
    lines.forEach((ln, i) => {
      const n = Math.ceil(ln.length * reveal);
      ctx.fillText(ln.slice(0, n), 0, (i - (lines.length - 1) / 2) * fs * 1.1);
    });
    ctx.restore();
  }

  // emotion marks ---------------------------------------------------------
  function drawMarks(ctx, marks, t, ow) {
    for (const m of marks || []) {
      ctx.save();
      switch (m) {
        case 'sweat': {
          const dy = (t * 12) % 10;
          ctx.translate(50, -30 + dy * 0.6);
          ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 2, 0, 6); ctx.quadraticCurveTo(-9, 2, 0, -12);
          fillStroke(ctx, '#8fd3ff', ow * 0.7);
          ctx.beginPath(); ctx.ellipse(-2, 0, 2, 3, 0, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
          break;
        }
        case 'excl': {
          const k = 1 + Math.sin(t * 20) * 0.05;
          ctx.translate(-70, -70); ctx.rotate(-0.15); ctx.scale(k, k);
          ctx.fillStyle = '#d81f2b';
          for (const dx of [0, 16]) { poly(ctx, [[dx - 4, -34], [dx + 5, -34], [dx + 2, -6], [dx - 2, -6]]); ctx.fill(); ctx.beginPath(); ctx.arc(dx, 2, 4, 0, TAU); ctx.fill(); }
          break;
        }
        case 'pop': { // three red accent lines (from the character sheet)
          ctx.translate(-66, -50); ctx.strokeStyle = '#d81f2b'; ctx.lineWidth = 6; ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.moveTo(-6, -22); ctx.lineTo(4, -8); ctx.moveTo(-22, -4); ctx.lineTo(-4, -2); ctx.moveTo(-18, 14); ctx.lineTo(-2, 8); ctx.stroke();
          break;
        }
        case 'question': {
          ctx.translate(62, -86 + Math.sin(t * 4) * 3); ctx.rotate(0.2);
          ctx.font = '800 40px Poppins'; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.textAlign = 'center';
          ctx.strokeText('?', 0, 0); ctx.fillText('?', 0, 0); break;
        }
        case 'scribble': { // annoyed squiggle (character sheet)
          ctx.translate(-72, -60); ctx.strokeStyle = '#5a1a1a'; ctx.lineWidth = 2.6; ctx.beginPath();
          for (let i = 0; i < 40; i++) { const a = i * 0.9 + t * 3; ctx.lineTo(Math.cos(a) * 9 + i * 0.4, Math.sin(a) * 6 + i * 0.9 - 18); }
          ctx.stroke(); break;
        }
        case 'gloom': {
          ctx.strokeStyle = 'rgba(70,90,170,0.7)'; ctx.lineWidth = 2.4;
          ctx.beginPath(); for (let i = -3; i <= 3; i++) { ctx.moveTo(i * 9, -40); ctx.lineTo(i * 9, -12 - Math.abs(i) * 3); } ctx.stroke(); break;
        }
        case 'vein': {
          ctx.translate(36, -44); ctx.strokeStyle = '#e0283a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
          ctx.beginPath();
          for (const [a, b] of [[[-8, -2], [-2, -2]], [[2, -2], [8, -2]], [[-8, 2], [-2, 2]], [[2, 2], [8, 2]]]) { ctx.moveTo(a[0] * 1.2, a[1] * 3); ctx.quadraticCurveTo(0, 0, b[0] * 1.2, b[1] * 3); }
          ctx.stroke(); break;
        }
        case 'heart': {
          for (let i = 0; i < 3; i++) {
            const ph = (t * 0.7 + i / 3) % 1;
            ctx.save(); ctx.translate(-50 + i * 50, -70 - ph * 60); ctx.globalAlpha = 1 - ph; ctx.scale(1.2, 1.2);
            ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-9, -1, -5, -9, 0, -3.5); ctx.bezierCurveTo(5, -9, 9, -1, 0, 6);
            fillStroke(ctx, '#ff4f86', 1.5); ctx.restore();
          }
          break;
        }
        case 'sparkle': {
          for (let i = 0; i < 4; i++) {
            const a = i * 1.7 + t, r = 70 + (i % 2) * 14, k = 0.6 + 0.4 * Math.abs(Math.sin(t * 5 + i));
            ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r * 0.8 - 20); ctx.scale(k, k);
            poly(ctx, [[0, -10], [2.5, -2.5], [10, 0], [2.5, 2.5], [0, 10], [-2.5, 2.5], [-10, 0], [-2.5, -2.5]]);
            ctx.fillStyle = '#fff6b0'; ctx.fill(); ctx.restore();
          }
          break;
        }
        case 'zzz': {
          ctx.font = '800 26px Poppins'; ctx.fillStyle = '#fff'; ctx.strokeStyle = OUT; ctx.lineWidth = 4;
          for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.strokeText('z', 50 + ph * 40, -60 - ph * 50); ctx.fillText('z', 50 + ph * 40, -60 - ph * 50); }
          break;
        }
        case 'shock': {
          ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath();
          for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + i * Math.PI * 0.15; ctx.moveTo(Math.cos(a) * 78, Math.sin(a) * 78); ctx.lineTo(Math.cos(a) * 96, Math.sin(a) * 96); }
          ctx.stroke(); break;
        }
        case 'soul': { // soul leaves body
          const ph = (t * 0.35) % 1;
          ctx.translate(0, -60 - ph * 120); ctx.globalAlpha = 0.85 * (1 - ph * 0.6);
          ctx.beginPath(); ctx.arc(0, 0, 22, Math.PI, 0); ctx.lineTo(22, 26); ctx.quadraticCurveTo(10, 16, 4, 30); ctx.quadraticCurveTo(-6, 18, -22, 30); ctx.closePath();
          fillStroke(ctx, 'rgba(235,245,255,0.95)', 2);
          ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(-7, -2, 2.4, 0, TAU); ctx.arc(7, -2, 2.4, 0, TAU); ctx.fill();
          break;
        }
        case 'stars': {
          for (let i = 0; i < 4; i++) {
            const a = t * 4 + i * Math.PI / 2;
            ctx.save(); ctx.translate(Math.cos(a) * 64, -74 + Math.sin(a) * 16); ctx.scale(0.9, 0.9);
            star(ctx, 0, 0, 11); fillStroke(ctx, '#ffd84a', 1.6); ctx.restore();
          }
          break;
        }
        case 'music': {
          ctx.font = '800 36px Poppins'; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OUT; ctx.lineWidth = 4;
          for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - ph; const x = 70 + i * 24 + Math.sin(t * 3 + i) * 10, y = -40 - ph * 90; ctx.strokeText(i % 2 ? '♫' : '♪', x, y); ctx.fillText(i % 2 ? '♫' : '♪', x, y); }
          break;
        }
        case 'cold': {
          ctx.strokeStyle = '#9fd8ff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
          for (const sd of [-1, 1]) { ctx.beginPath(); for (let i = 0; i < 3; i++) { const y = -20 + i * 26; ctx.moveTo(sd * 72, y); ctx.lineTo(sd * 84, y + 6); ctx.lineTo(sd * 72, y + 12); } ctx.stroke(); }
          break;
        }
        case 'anger': {
          ctx.translate(58, -70); ctx.fillStyle = '#ff5a4a';
          ctx.font = '800 34px Poppins'; ctx.fillText('💢', 0, 0); break;
        }
      }
      ctx.restore();
    }
  }

  // ---------- main draw ----------
  function draw(ctx, who, p, t) {
    const d = typeof who === 'string' ? (DEFS[who] || makeExtra(parseInt(who.replace(/\D/g, '')) || 0)) : who;
    const dd = p.outfit ? Object.assign({}, d, typeof p.outfit === 'string' ? OUTFITS[p.outfit] : p.outfit) : d;
    const s = p.s || 1;
    const headPx = 108 * s;
    const owPx = 2.2 + 0.0105 * headPx;
    const ow = owPx / s;
    const e = Object.assign({}, EXPR[p.expr || 'neutral'] || EXPR.neutral, p.face || {});
    const b = dd.build || { w: 1, h: 1 };

    ctx.save();
    ctx.globalAlpha = p.alpha == null ? 1 : p.alpha;
    ctx.translate(p.x, p.y);
    // contact shadow
    if (p.shadow !== false && !p.noShadow) {
      ctx.save(); ctx.scale(s, s * 0.25);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 80 * b.w);
      g.addColorStop(0, 'rgba(0,0,0,0.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 80 * b.w, 0, TAU); ctx.fill(); ctx.restore();
    }
    ctx.scale(s * (p.flip || 1) * (b.h || 1), s * (b.h || 1));
    if (p.lean) ctx.rotate(p.lean);
    const breathe = Math.sin(t * 2.2 + (p.seed || 0)) * 1.2;
    const bob = (p.bob || 0) + (p.legs === 'walk' ? -Math.abs(Math.sin(p.phase || 0)) * 6 : 0);
    ctx.translate(0, bob);

    const back = !!p.back;
    const h = dd.hair;
    // --- back hair layers
    ctx.save();
    ctx.translate(0, L.headCY + breathe * 0.4 + (p.legs === 'sit' ? 76 : 0));
    ctx.translate(0, 52); ctx.rotate(p.tilt || 0); ctx.translate(0, -52);
    if (h.style === 'long') longBack(ctx, p, h, ow);
    if (h.style === 'pony') ponyBack(ctx, p, h, ow);
    if (h.style === 'bob') bobBack(ctx, p, h, ow);
    if (h.style === 'curly') curlyBack(ctx, p, h, ow);
    if (h.style === 'bun') bunTop(ctx, p, h, ow);
    ctx.restore();

    // --- legs
    drawLegs(ctx, dd, p, ow, t);
    // sitting: move upper body down
    ctx.save();
    if (p.legs === 'sit') ctx.translate(0, 76);
    // arms behind (when flagged)
    const hands = {};
    if (p.armsBehind) { hands.L = drawArm(ctx, dd, p, ow, -1, t); hands.R = drawArm(ctx, dd, p, ow, 1, t); }
    // torso
    ctx.save(); ctx.translate(0, breathe * 0.3);
    drawTorso(ctx, dd, p, ow, back);
    ctx.restore();
    // neck
    if (!back) {
      rrect(ctx, -12, L.neckTop, 24, L.neckBot - L.neckTop, 8); fillStroke(ctx, dd.skin, ow);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-11, L.neckTop + 8, 22, 6);
    }
    if (dd.headphones && !back) drawHeadphones(ctx, dd, ow);
    if (dd.necklace && !back) { ctx.strokeStyle = '#e8eef6'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, L.shoulderY - 14, 20, 0.35, Math.PI - 0.35); ctx.stroke(); ctx.beginPath(); ctx.arc(0, L.shoulderY + 6, 3.2, 0, TAU); ctx.fillStyle = '#f4f8ff'; ctx.fill(); }
    // --- head
    ctx.save();
    ctx.translate(0, L.headCY + breathe * 0.4);
    ctx.translate(0, 52); ctx.rotate(p.tilt || 0); ctx.translate(0, -52);
    const hs = p.headScale || 1; ctx.scale(hs, hs);
    if (back) {
      drawHead(ctx, dd, p, ow);
      if (h.style === 'spiky') spikyBack(ctx, p, h, ow);
      else if (h.style === 'curly') { /* already full */ }
      else { const path = c => { c.beginPath(); c.ellipse(0, -6, 60, 62, 0, 0, TAU); }; paintHair(ctx, path, h, [-64, -70, 64, 60], h.seed + 7, ow, 0); }
      if (h.style === 'long') { const path = longBackPath(h.len == null ? 1 : h.len); paintHair(ctx, path, h, [-90, -100, 90, 280], h.seed + 1, ow, 0); }
    } else {
      drawHead(ctx, dd, p, ow);
      // face
      blush(ctx, p, p.blush || 0);
      eyePair(ctx, dd, p, e, ow);
      mouth(ctx, dd, p, e, ow);
      if (dd.beard) {
        ctx.save(); ctx.translate((p.yaw || 0) * 16, 0);
        ctx.beginPath(); ctx.moveTo(-40, 8); ctx.quadraticCurveTo(-40, 56, 0, 58); ctx.quadraticCurveTo(40, 56, 40, 8); ctx.quadraticCurveTo(30, 40, 14, 38); ctx.quadraticCurveTo(0, 20, -14, 38); ctx.quadraticCurveTo(-30, 40, -40, 8); ctx.closePath();
        fillStroke(ctx, dd.beard, ow * 0.8);
        ctx.beginPath(); ctx.moveTo(-14, 20); ctx.quadraticCurveTo(0, 14, 14, 20); ctx.quadraticCurveTo(0, 24, -14, 20); fillStroke(ctx, dd.beard, ow * 0.6);
        ctx.restore();
        mouth(ctx, dd, Object.assign({}, p), e, ow);
      }
      // front hair
      switch (h.style) {
        case 'spiky': spikyFront(ctx, p, h, ow); break;
        case 'long': longFront(ctx, p, h, ow); break;
        case 'pony': capFront(ctx, p, h, ow); break;
        case 'bob': bobFront(ctx, p, h, ow); break;
        case 'bun': capFront(ctx, p, h, ow, 'short'); bunTop(ctx, p, h, ow); break;
        case 'short': shortFront(ctx, p, h, ow); break;
        case 'combed': shortFront(ctx, p, h, ow); break;
        case 'messy': messyFront(ctx, p, h, ow); break;
        case 'curly': curlyFront(ctx, p, h, ow); break;
      }
      brows(ctx, dd, p, e);
      if (dd.glasses) {
        const yaw = p.yaw || 0, cx = yaw * 15;
        ctx.strokeStyle = '#2b2b38'; ctx.lineWidth = 2.6;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sd * 19, 8, 11, 0, TAU); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(cx - 8, 7); ctx.quadraticCurveTo(cx, 3, cx + 8, 7); ctx.stroke();
      }
      if (dd.headset) {
        ctx.strokeStyle = OUT; ctx.lineWidth = 10 + ow * 2; ctx.beginPath(); ctx.arc(0, -4, 64, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.strokeStyle = dd.headset; ctx.lineWidth = 10; ctx.stroke();
        for (const sd of [-1, 1]) { rrect(ctx, sd * 66 - 10, -12, 20, 34, 9); fillStroke(ctx, dd.headset, ow); }
      }
    }
    if (p.marks) drawMarks(ctx, p.marks, t, ow);
    if (p.sweat) drawMarks(ctx, ['sweat'], t, ow);
    ctx.restore(); // head

    // --- arms (front)
    if (!p.armsBehind) { hands.L = drawArm(ctx, dd, p, ow, -1, t); hands.R = drawArm(ctx, dd, p, ow, 1, t); }
    // props
    if (p.sign) drawSign(ctx, p.sign, [hands.L, hands.R], ow, p);
    if (p.box) {
      const cx = (hands.L.x + hands.R.x) / 2, cy = (hands.L.y + hands.R.y) / 2;
      ctx.save(); ctx.translate(cx, cy - 10); if (p.flip === -1) ctx.scale(-1, 1);
      const bw = p.box.w || 120, bh = p.box.h || 84;
      rrect(ctx, -bw / 2, -bh / 2, bw, bh, 3); fillStroke(ctx, '#c9965c', ow);
      ctx.fillStyle = '#b07f48'; ctx.fillRect(-bw / 2 + ow, -bh / 2 + ow, bw - ow * 2, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-8, -bh / 2, 16, bh);
      if (p.box.label) { ctx.fillStyle = p.box.labelColor || '#b3261e'; ctx.font = `800 ${p.box.fs || 18}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.box.label, 0, 10); }
      ctx.restore();
      // re-draw hands over the box
      for (const hd of [hands.L, hands.R]) { ctx.beginPath(); ctx.arc(hd.x, hd.y, L.handR, 0, TAU); fillStroke(ctx, dd.skin, ow); }
    }
    if (p.propL) drawProp(ctx, p.propL, hands.L, ow, p, t);
    if (p.propR) drawProp(ctx, p.propR, hands.R, ow, p, t);
    ctx.restore(); // sit offset
    ctx.restore();
    return hands;
  }

  G.CH = { draw, DEFS, EXPR, ARM, makeExtra, shade, rrect, poly, OUT, rng };
})(typeof window !== 'undefined' ? window : globalThis);
