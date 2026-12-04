// Compositor: draws one video frame from the shot timeline.
// Backgrounds are pre-rendered 3D plates; characters are 2D (characters.js)
// placed with perspective-correct scale using each plate's camera matrix.
(function (G) {
  'use strict';
  const FPS = 60, OW = 1920, OH = 1080;
  const E = (G.ENGINE = {});
  let CAMS = {}, WORDS = [], AMP = [], SHOTS = [], CHUNKS = [];
  const plates = {}; // key -> {img, blur1, blur2, fg}
  let canvas, ctx, layer, lctx;

  // ---------------------------------------------------------------- math
  function mulVec(m, x, y, z) {
    // column-major 4x4 (three.js elements)
    const X = m[0] * x + m[4] * y + m[8] * z + m[12];
    const Y = m[1] * x + m[5] * y + m[9] * z + m[13];
    const Z = m[2] * x + m[6] * y + m[10] * z + m[14];
    const W = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [X / W, Y / W, Z / W, W];
  }
  function invert(m) {
    const inv = new Array(16);
    const a = m;
    inv[0] = a[5] * a[10] * a[15] - a[5] * a[11] * a[14] - a[9] * a[6] * a[15] + a[9] * a[7] * a[14] + a[13] * a[6] * a[11] - a[13] * a[7] * a[10];
    inv[4] = -a[4] * a[10] * a[15] + a[4] * a[11] * a[14] + a[8] * a[6] * a[15] - a[8] * a[7] * a[14] - a[12] * a[6] * a[11] + a[12] * a[7] * a[10];
    inv[8] = a[4] * a[9] * a[15] - a[4] * a[11] * a[13] - a[8] * a[5] * a[15] + a[8] * a[7] * a[13] + a[12] * a[5] * a[11] - a[12] * a[7] * a[9];
    inv[12] = -a[4] * a[9] * a[14] + a[4] * a[10] * a[13] + a[8] * a[5] * a[14] - a[8] * a[6] * a[13] - a[12] * a[5] * a[10] + a[12] * a[6] * a[9];
    inv[1] = -a[1] * a[10] * a[15] + a[1] * a[11] * a[14] + a[9] * a[2] * a[15] - a[9] * a[3] * a[14] - a[13] * a[2] * a[11] + a[13] * a[3] * a[10];
    inv[5] = a[0] * a[10] * a[15] - a[0] * a[11] * a[14] - a[8] * a[2] * a[15] + a[8] * a[3] * a[14] + a[12] * a[2] * a[11] - a[12] * a[3] * a[10];
    inv[9] = -a[0] * a[9] * a[15] + a[0] * a[11] * a[13] + a[8] * a[1] * a[15] - a[8] * a[3] * a[13] - a[12] * a[1] * a[11] + a[12] * a[3] * a[9];
    inv[13] = a[0] * a[9] * a[14] - a[0] * a[10] * a[13] - a[8] * a[1] * a[14] + a[8] * a[2] * a[13] + a[12] * a[1] * a[10] - a[12] * a[2] * a[9];
    inv[2] = a[1] * a[6] * a[15] - a[1] * a[7] * a[14] - a[5] * a[2] * a[15] + a[5] * a[3] * a[14] + a[13] * a[2] * a[7] - a[13] * a[3] * a[6];
    inv[6] = -a[0] * a[6] * a[15] + a[0] * a[7] * a[14] + a[4] * a[2] * a[15] - a[4] * a[3] * a[14] - a[12] * a[2] * a[7] + a[12] * a[3] * a[6];
    inv[10] = a[0] * a[5] * a[15] - a[0] * a[7] * a[13] - a[4] * a[1] * a[15] + a[4] * a[3] * a[13] + a[12] * a[1] * a[7] - a[12] * a[3] * a[5];
    inv[14] = -a[0] * a[5] * a[14] + a[0] * a[6] * a[13] + a[4] * a[1] * a[14] - a[4] * a[2] * a[13] - a[12] * a[1] * a[6] + a[12] * a[2] * a[5];
    inv[3] = -a[1] * a[6] * a[11] + a[1] * a[7] * a[10] + a[5] * a[2] * a[11] - a[5] * a[3] * a[10] - a[9] * a[2] * a[7] + a[9] * a[3] * a[6];
    inv[7] = a[0] * a[6] * a[11] - a[0] * a[7] * a[10] - a[4] * a[2] * a[11] + a[4] * a[3] * a[10] + a[8] * a[2] * a[7] - a[8] * a[3] * a[6];
    inv[11] = -a[0] * a[5] * a[11] + a[0] * a[7] * a[9] + a[4] * a[1] * a[11] - a[4] * a[3] * a[9] - a[8] * a[1] * a[7] + a[8] * a[3] * a[5];
    inv[15] = a[0] * a[5] * a[10] - a[0] * a[6] * a[9] - a[4] * a[1] * a[10] + a[4] * a[2] * a[9] + a[8] * a[1] * a[6] - a[8] * a[2] * a[5];
    let det = a[0] * inv[0] + a[1] * inv[4] + a[2] * inv[8] + a[3] * inv[12];
    det = 1 / det;
    return inv.map((v) => v * det);
  }
  function camOf(key) {
    const c = CAMS[key];
    if (!c) throw new Error('no camera for ' + key);
    if (!c.inv) c.inv = invert(c.vp);
    return c;
  }
  // world -> plate pixel
  function proj(c, p) {
    const r = mulVec(c.vp, p[0], p[1], p[2]);
    return [((r[0] + 1) / 2) * c.W, ((1 - r[1]) / 2) * c.H, r[3]];
  }
  // plate uv (0..1) on floor plane y -> world point
  function unprojectFloor(c, u, v, y = 0) {
    const nx = u * 2 - 1, ny = 1 - v * 2;
    const a = mulVec(c.inv, nx, ny, -1), b = mulVec(c.inv, nx, ny, 1);
    const t = (y - a[1]) / (b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t];
  }
  E.unprojectFloor = (key, u, v, y) => unprojectFloor(camOf(key), u, v, y);
  E.project = (key, p) => proj(camOf(key), p);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  // ---------------------------------------------------------------- data
  E.init = async function (data) {
    CAMS = data.cams; WORDS = data.words; AMP = data.amp; SHOTS = data.shots;
    SHOTS.sort((a, b) => a.t - b.t);
    for (let i = 0; i < SHOTS.length; i++) SHOTS[i].end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : data.duration;
    CHUNKS = buildChunks(WORDS);
    canvas = document.getElementById('c');
    ctx = canvas.getContext('2d');
    layer = document.createElement('canvas');
    layer.width = OW; layer.height = OH;
    lctx = layer.getContext('2d');
    await document.fonts.ready;
    return { shots: SHOTS.length, chunks: CHUNKS.length };
  };

  function shotViews(s) {
    const out = [];
    if (s.split) s.split.forEach((x) => out.push(...shotViews(x)));
    if (s.v) out.push(s.v);
    if (s.ov) for (const o of s.ov) if (o.v) out.push(o.v);
    return out;
  }
  function loadImg(src) {
    return new Promise((res) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  function blurred(img, px, scale) {
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    const g = c.getContext('2d');
    g.filter = `blur(${px}px)`;
    g.drawImage(img, -px * 2, -px * 2, c.width + px * 4, c.height + px * 4);
    return c;
  }
  // load the plates needed for frames [f0, f1)
  E.prepare = async function (f0, f1) {
    const t0 = f0 / FPS, t1 = f1 / FPS;
    const need = new Set();
    for (const s of SHOTS) if (s.end > t0 && s.t < t1) shotViews(s).forEach((v) => need.add(v));
    for (const k of Object.keys(plates)) if (!need.has(k)) delete plates[k];
    for (const k of need) {
      if (plates[k]) continue;
      const img = (await loadImg('../build/bg/' + k + '.jpg')) || (await loadImg('../build/bg/' + k + '.png'));
      if (!img) throw new Error('missing plate ' + k);
      const fg = CAMS[k] && CAMS[k].fg ? await loadImg('../build/bg/' + k + '.fg.png') : null;
      plates[k] = { img, fg, b1: blurred(img, 3, 0.5), b2: blurred(img, 7, 0.5), fgb: fg ? blurred(fg, 3, 0.5) : null };
    }
    return [...need];
  };

  // ---------------------------------------------------------------- timeline helpers
  function shotAt(t) {
    let lo = 0, hi = SHOTS.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (SHOTS[mid].t <= t) lo = mid; else hi = mid - 1;
    }
    return SHOTS[lo];
  }
  // value that can be constant or keyframed [[t, v], ...] (t relative to shot start)
  function kf(v, tl) {
    if (!Array.isArray(v) || !Array.isArray(v[0])) return v;
    let cur = v[0][1];
    for (const [t, val] of v) if (tl >= t) cur = val;
    return cur;
  }
  function ampAt(t) {
    const f = Math.round(t * FPS);
    let a = 0;
    for (let k = -2; k <= 2; k++) a += AMP[clamp(f + k, 0, AMP.length - 1)] || 0;
    return a / 5;
  }

  // ---------------------------------------------------------------- captions
  function buildChunks(words) {
    const out = [];
    let cur = [];
    const flush = () => { if (cur.length) out.push(cur); cur = []; };
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const prev = cur[cur.length - 1];
      if (prev && (w.s - prev.e > 0.45)) flush();
      const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
      if (cur.length >= 3 || len + w.w.length > 19) flush();
      cur.push(w);
      if (/[.?!]["”]?$/.test(w.w) || (/,$/.test(w.w) && cur.length >= 2)) flush();
    }
    flush();
    return out.map((c, i) => {
      const next = out[i + 1];
      const start = c[0].s;
      let end = c[c.length - 1].e + 0.25;
      if (next) end = next[0].s - start < 1.6 + (c[c.length - 1].e - start) ? Math.min(Math.max(end, next[0].s), next[0].s) : end;
      return { text: c.map((x) => x.w).join(' '), s: start, e: end };
    });
  }
  function drawCaption(t) {
    // binary search chunk
    let lo = 0, hi = CHUNKS.length - 1, idx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (CHUNKS[mid].s <= t) { idx = mid; lo = mid + 1; } else hi = mid - 1;
    }
    if (idx < 0) return;
    const c = CHUNKS[idx];
    if (t > c.e) return;
    const age = t - c.s;
    const pop = age < 0.08 ? 0.92 + (age / 0.08) * 0.08 : 1;
    ctx.save();
    ctx.translate(OW / 2, OH * 0.875);
    ctx.scale(pop, pop);
    ctx.font = '800 64px Montserrat';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.lineWidth = 11;
    ctx.strokeStyle = '#121218';
    ctx.strokeText(c.text, 0, 0);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.text, 0, 0);
    ctx.restore();
  }

  // ---------------------------------------------------------------- camera
  const SIZE = { fs: 0.78, ws: 0.5, ms: 1.3, mcu: 1.7, cu: 2.2, ecu: 3.0 };
  const HEADPOS = { ms: 0.14, mcu: 0.12, cu: 0.09, ecu: 0.05 };
  function charWorld(ch, key, tl) {
    // returns world foot position (with walk interpolation)
    if (ch.lie && !ch.w && !ch.at) return { w: ch.lie.head, walking: false, phase: 0 };
    const c = camOf(key);
    const toW = (p) => (p.length === 2 ? unprojectFloor(c, p[0], p[1], ch.y || 0) : p);
    let w = ch.w ? (ch.w.length === 2 ? [ch.w[0], ch.y || 0, ch.w[1]] : ch.w) : toW(ch.at);
    let walking = false, phase = 0;
    if (ch.walk) {
      const wk = ch.walk;
      const w2 = wk.w ? (wk.w.length === 2 ? [wk.w[0], ch.y || 0, wk.w[1]] : wk.w) : toW(wk.to);
      const t0 = wk.t0 || 0, t1 = wk.t1 || 2;
      const p = clamp((tl - t0) / (t1 - t0), 0, 1);
      const pe = wk.linear ? p : ease(p);
      const dist = Math.hypot(w2[0] - w[0], w2[2] - w[2]);
      w = [lerp(w[0], w2[0], pe), lerp(w[1], w2[1], pe), lerp(w[2], w2[2], pe)];
      walking = p > 0 && p < 1;
      phase = pe * dist * 5.2;
    }
    return { w, walking, phase };
  }
  function charScreen(ch, key, tl) {
    const c = camOf(key);
    if (ch.lie) {
      const a = proj(c, ch.lie.feet), b = proj(c, ch.lie.head);
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { x: a[0], y: a[1], s: (d / 1000) * (ch.sc || 1), depth: a[2], walking: false, phase: 0, headOff: 860, rot: Math.atan2(b[0] - a[0], -(b[1] - a[1])), head: [a[0] + (b[0] - a[0]) * 0.86, a[1] + (b[1] - a[1]) * 0.86] };
    }
    const { w, walking, phase } = charWorld(ch, key, tl);
    const hf = ch.h || HEIGHTS[ch.id] || 1;
    const foot = proj(c, w);
    const head = proj(c, [w[0], w[1] + 1.65 * hf, w[2]]);
    const hpx = Math.hypot(head[0] - foot[0], head[1] - foot[1]);
    const sitK = kf(ch.sit, tl);
    const seat = sitK ? (typeof sitK === 'number' ? sitK : 0.46) : 0;
    const headOff = sitK ? 860 - (420 - (seat / 1.65) * 1000) : 860;
    return { x: foot[0], y: foot[1], s: (hpx / 1000) * (ch.sc || 1), depth: foot[2], walking, phase, headOff };
  }
  const HEIGHTS = { you: 1.0, ava: 0.95, ivy: 0.95, ethan: 1.02 };

  function computeCam(s, tl, vw, vh) {
    const c = camOf(s.v);
    const cam = s.cam || {};
    const base = vw / c.W; // scale where plate width fits viewport width
    let z = 1, cx = c.W / 2, cy = c.H / 2;
    const dur = Math.max(0.01, (s.end || s.t + 3) - s.t);
    if (cam.on) {
      const ids = Array.isArray(cam.on) ? cam.on : [cam.on];
      const pts = ids.map((id) => {
        const ch = s.chars.find((x) => x.id === id);
        if (!ch) throw new Error('cam.on missing char ' + id + ' at ' + s.t);
        return charScreen(ch, s.v, cam.lockStart ? 0 : tl);
      });
      const size = SIZE[cam.size || 'ms'];
      const avgS = pts.reduce((a, p) => a + p.s, 0) / pts.length;
      // character height (1000 units) should be size * vh
      z = (size * vh) / (avgS * 1000 * base);
      if (ids.length > 1) {
        const xs = pts.map((p) => p.x);
        const span = (Math.max(...xs) - Math.min(...xs)) * base * z;
        if (span > vw * 0.55) z *= (vw * 0.55) / span;
      }
      const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
      const headY = pts.reduce((a, p) => a + (p.head ? p.head[1] : p.y - p.s * p.headOff), 0) / pts.length;
      const mxx = pts.reduce((a, p) => a + (p.head ? (p.x + p.head[0]) / 2 : p.x), 0) / pts.length;
      const footY = pts.reduce((a, p) => a + p.y, 0) / pts.length;
      const k = base * z;
      cx = (pts[0].head ? mxx : mx) - ((cam.dx || 0) * vw) / k;
      if (cam.part === 'feet') cy = footY - (vh * 0.18) / k;
      else if ((cam.size || 'ms') === 'fs' || cam.size === 'ws') cy = footY - (vh * (cam.size === 'ws' ? 0.4 : 0.44)) / k + ((cam.dy || 0) * vh) / k;
      else cy = headY + (vh * ((HEADPOS[cam.size || 'ms'] || 0.14) + (cam.dy || 0))) / k;
    } else {
      z = cam.z || 1;
      cx = (cam.u != null ? cam.u : 0.5) * c.W;
      cy = (cam.v != null ? cam.v : 0.5) * c.H;
    }
    // motion
    const p = ease(clamp(tl / dur, 0, 1));
    const mv = cam.move || 'in';
    const amt = cam.amt != null ? cam.amt : 0.06;
    if (mv === 'in') z *= 1 + amt * p;
    else if (mv === 'out') z *= 1 + amt * (1 - p);
    else if (mv === 'left') cx -= ((amt * 1.5 * vw) / (base * z)) * (p - 0.5);
    else if (mv === 'right') cx += ((amt * 1.5 * vw) / (base * z)) * (p - 0.5);
    else if (mv === 'up') cy -= ((amt * vh) / (base * z)) * (p - 0.5);
    else if (mv === 'down') cy += ((amt * vh) / (base * z)) * (p - 0.5);
    // shake
    if (cam.shake) {
      const sh = cam.shake * Math.max(0, 1 - tl / 0.6);
      cx += Math.sin(tl * 70) * sh * 30 / (base * z);
      cy += Math.cos(tl * 63) * sh * 20 / (base * z);
    }
    // gentle handheld drift
    cx += (Math.sin(tl * 0.7 + s.t) * 5) / (base * z);
    cy += (Math.cos(tl * 0.53 + s.t) * 4) / (base * z);
    // never show outside the plate
    z = Math.max(z, 1);
    const k = base * z;
    const hw = vw / 2 / k, hh = vh / 2 / k;
    cx = clamp(cx, hw, c.W - hw);
    cy = clamp(cy, hh, c.H - hh);
    return { k, cx, cy, z, base, vw, vh };
  }

  // ---------------------------------------------------------------- props (2D, in world space)
  const PROPS = {
    fries(g, s) {
      g.beginPath();
      g.moveTo(-60, -10); g.lineTo(60, -10); g.lineTo(45, 40); g.lineTo(-45, 40); g.closePath();
      g.fillStyle = '#c8302e'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1d2c'; g.stroke();
      for (let i = 0; i < 9; i++) {
        g.save(); g.translate(-40 + i * 10, -10); g.rotate((i - 4) * 0.09);
        g.fillStyle = '#f6c552'; g.fillRect(-4, -70 + (i % 3) * 12, 9, 70); g.strokeRect(-4, -70 + (i % 3) * 12, 9, 70);
        g.restore();
      }
    },
    pizzaBox(g) {
      g.fillStyle = '#d9b382'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-120, 0); g.lineTo(120, 0); g.lineTo(90, -40); g.lineTo(-90, -40); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(0, -20, 40, 10, 0, 0, 7); g.fill();
    },
    pizza(g) {
      g.fillStyle = '#e9b44c'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(0, 0, 110, 34, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#f2d16b'; g.beginPath(); g.ellipse(0, -3, 96, 27, 0, 0, 7); g.fill();
      g.fillStyle = '#c0392b';
      for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(-60 + i * 20, -6 + (i % 2) * 8, 10, 4, 0, 0, 7); g.fill(); }
    },
    coffee(g) {
      for (const dx of [-26, 26]) {
        g.save(); g.translate(dx, 0);
        g.beginPath(); g.moveTo(-18, -60); g.lineTo(18, -60); g.lineTo(14, 0); g.lineTo(-14, 0); g.closePath();
        g.fillStyle = '#f4ede2'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1d2c'; g.stroke();
        g.fillStyle = '#9a6a45'; g.fillRect(-16, -38, 32, 16);
        g.fillStyle = '#ffffff'; g.fillRect(-21, -70, 42, 11); g.strokeRect(-21, -70, 42, 11);
        g.restore();
      }
    },
    cup(g) {
      g.beginPath(); g.moveTo(-18, -60); g.lineTo(18, -60); g.lineTo(14, 0); g.lineTo(-14, 0); g.closePath();
      g.fillStyle = '#f4ede2'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1d2c'; g.stroke();
      g.fillStyle = '#9a6a45'; g.fillRect(-16, -38, 32, 16);
      g.fillStyle = '#ffffff'; g.fillRect(-21, -70, 42, 11); g.strokeRect(-21, -70, 42, 11);
    },
    sandwichBag(g) {
      g.fillStyle = '#c9a26b'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.rect(-50, -110, 100, 110); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-50, -110); g.lineTo(-40, -125); g.lineTo(40, -125); g.lineTo(50, -110); g.stroke();
    },
    garlicBread(g) {
      g.fillStyle = '#2b2b2b'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(0, 0, 120, 30, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#3a2a20';
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-60 + i * 40, -8, 22, 12, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(80,80,80,0.6)';
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-40 + i * 30, -60 - i * 12, 26, 16, 0, 0, 7); g.fill(); }
    },
    controller(g) {
      g.fillStyle = '#2f3240'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(0, 0, 60, 26, 0, 0, 7); g.fill(); g.stroke();
    },
    hoodieGray(g) {
      g.fillStyle = '#9aa0a8'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(0, 0, 90, 35, 0, 0, 7); g.fill(); g.stroke();
    },
    cerealMug(g) {
      g.beginPath(); g.rect(-30, -60, 60, 60); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1d2c'; g.stroke();
      g.fillStyle = '#e9b44c'; g.beginPath(); g.ellipse(0, -60, 28, 7, 0, 0, 7); g.fill();
    },
    chips(g) {
      g.fillStyle = '#e63946'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-45, 0); g.lineTo(-50, -110); g.lineTo(50, -110); g.lineTo(45, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffd166'; g.beginPath(); g.arc(0, -55, 24, 0, 7); g.fill();
    },
    monopoly(g) {
      g.fillStyle = '#cfe8d0'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-110, 0); g.lineTo(110, 0); g.lineTo(80, -40); g.lineTo(-80, -40); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c0392b'; g.fillRect(-20, -26, 40, 12);
      g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) g.fillRect(-90 + i * 32, -8, 22, 6);
    },
    slice(g) {
      g.fillStyle = '#f2d16b'; g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.lineTo(0, -80); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(-6, -22, 7, 0, 7); g.arc(8, -40, 6, 0, 7); g.fill();
    },
    cart(g) {
      g.strokeStyle = '#1c1d2c'; g.lineWidth = 5;
      g.fillStyle = '#9aa3ad'; g.fillRect(-120, -30, 240, 16); g.strokeRect(-120, -30, 240, 16);
      g.fillStyle = '#2b2b33'; for (const x of [-95, 95]) { g.beginPath(); g.arc(x, -6, 14, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(110, -30); g.lineTo(130, -190); g.stroke();
      g.fillStyle = '#c0463e'; g.fillRect(-105, -110, 150, 80); g.strokeRect(-105, -110, 150, 80);
      g.fillStyle = '#2f5d8a'; g.fillRect(-90, -165, 110, 55); g.strokeRect(-90, -165, 110, 55);
    },
    candleGlow(g) {
      const rg = g.createRadialGradient(0, -40, 4, 0, -40, 120);
      rg.addColorStop(0, 'rgba(255,190,90,0.5)'); rg.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = rg; g.fillRect(-140, -180, 280, 280);
    },
  };

  // ---------------------------------------------------------------- shot rendering
  function drawShot(s, t, vp) {
    const tl = t - s.t;
    const c = camOf(s.v);
    const P = plates[s.v];
    const C = computeCam(s, tl, vp.w, vp.h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(vp.x, vp.y, vp.w, vp.h);
    ctx.clip();
    ctx.translate(vp.x, vp.y);
    // background
    const sizeKey = s.cam && s.cam.size;
    let blur = s.blur != null ? s.blur : sizeKey === 'cu' || sizeKey === 'ecu' || sizeKey === 'mcu' ? 2 : sizeKey === 'ms' ? 1 : 0;
    const src = blur === 2 ? P.b2 : blur === 1 ? P.b1 : P.img;
    const sc = src.width / c.W;
    const sw = vp.w / C.k, sh = vp.h / C.k;
    ctx.imageSmoothingQuality = 'medium';
    ctx.drawImage(src, (C.cx - sw / 2) * sc, (C.cy - sh / 2) * sc, sw * sc, sh * sc, 0, 0, vp.w, vp.h);
    const toScreen = (x, y) => [(x - C.cx) * C.k + vp.w / 2, (y - C.cy) * C.k + vp.h / 2];

    // characters
    const chars = (s.chars || []).map((ch) => {
      const sc2 = charScreen(ch, s.v, tl);
      return { ch, sc: sc2 };
    });
    for (const it of chars) {
      const ch = it.ch;
      if (ch.look == null || kf(ch.face, tl) != null) continue;
      const lk = kf(ch.look, tl);
      if (lk == null) continue;
      let tx;
      if (typeof lk === 'string') { const o = chars.find((x) => x.ch.id === lk); if (!o) continue; tx = o.sc.x; }
      else tx = proj(c, lk.length === 2 ? [lk[0], 1.2, lk[1]] : lk)[0];
      const dx = tx - it.sc.x;
      it.face = clamp(dx / (it.sc.s * 520), -1, 1) * 0.62;
    }
    chars.sort((a, b) => (a.ch.z != null ? a.ch.z : -a.sc.depth) - (b.ch.z != null ? b.ch.z : -b.sc.depth));
    // world props behind characters
    drawProps(s, tl, C, toScreen, 'back');
    const speaker = kf(s.sp, tl);
    const amp = ampAt(t);
    const drawSet = (list) => {
      lctx.setTransform(1, 0, 0, 1, 0, 0);
      lctx.clearRect(0, 0, vp.w, vp.h);
      for (const { ch, sc: q, face: autoFace } of list) {
        if (ch.hideAt != null && tl >= ch.hideAt) continue;
        if (ch.showAt != null && tl < ch.showAt) continue;
        const [X, Y] = toScreen(q.x, q.y);
        const S = q.s * C.k;
        if (!ch.sit && !ch.noShadow && !ch.lie) {
          lctx.fillStyle = 'rgba(10,5,20,0.28)';
          lctx.beginPath();
          lctx.ellipse(X, Y, 140 * S, 26 * S, 0, 0, Math.PI * 2);
          lctx.fill();
        }
        const talking = ch.talk || (speaker && speaker === ch.id);
        const tv = talking ? clamp((amp - 0.12) / 0.55, 0, 1) : 0;
        const lwu = 6.5 / Math.pow(Math.max(1, S / 0.85), 0.45);
        const pose = {
          x: X, y: Y, s: S * (ch.flipX ? -1 : 1) * 1, t: t + (ch.seed || 0), seed: hashId(ch.id) + (ch.seed || 0),
          face: kf(ch.face, tl) != null ? kf(ch.face, tl) : autoFace || 0, back: kf(ch.back, tl), lean: kf(ch.lean, tl) || 0, tilt: kf(ch.tilt, tl) || 0,
          armL: animArm(kf(ch.armL, tl), tl, -1, talking), armR: animArm(kf(ch.armR, tl), tl, 1, talking),
          expr: kf(ch.expr, tl) || 'neutral', talk: tv, sit: kf(ch.sit, tl), hold: kf(ch.hold, tl),
          fx: kf(ch.fx, tl), walk: q.walking ? q.phase : null, lw: lwu, eyesClosed: kf(ch.eyesClosed, tl), flip: ch.flip,
        };
        let clipped = false;
        if (ch.clipAbove && (!ch.clipIn || s.v.split('.').pop() === ch.clipIn)) {
          const cp = proj(camOf(s.v), ch.clipAbove);
          const cy2 = toScreen(cp[0], cp[1])[1];
          lctx.save();
          lctx.beginPath();
          lctx.rect(0, 0, vp.w, cy2);
          lctx.clip();
          clipped = true;
        }
        if (ch.lie) {
          lctx.save();
          lctx.translate(X, Y);
          lctx.rotate(q.rot);
          pose.x = 0; pose.y = 0;
          G.drawCharacter(lctx, ch.spec || G.CAST[ch.id], pose);
          lctx.restore();
        } else if (ch.spec || G.CAST[ch.id]) {
          G.drawCharacter(lctx, ch.spec || G.CAST[ch.id], pose);
        } else if (ch.id.startsWith('x')) {
          G.drawCharacter(lctx, G.extraChar(parseInt(ch.id.slice(1)) || 1), pose);
        }
        if (clipped) lctx.restore();
      }
      const tint = s.tint !== undefined ? s.tint : TINTS[s.v.split('.').slice(0, 2).join('.')];
      if (tint) {
        lctx.globalCompositeOperation = 'source-atop';
        lctx.fillStyle = tint;
        lctx.fillRect(0, 0, vp.w, vp.h);
        lctx.globalCompositeOperation = 'source-over';
      }
      // characters stay flat-coloured: no light gradients over them
      ctx.drawImage(layer, 0, 0, vp.w, vp.h, 0, 0, vp.w, vp.h);
    };
    drawSet(chars.filter((x) => !x.ch.front));
    // foreground plate
    if (P.fg) {
      const fsrc = blur === 2 && P.fgb ? P.fgb : P.fg;
      const fsc = fsrc.width / c.W;
      ctx.drawImage(fsrc, (C.cx - sw / 2) * fsc, (C.cy - sh / 2) * fsc, sw * fsc, sh * fsc, 0, 0, vp.w, vp.h);
    }
    drawProps(s, tl, C, toScreen, 'front');
    if (s.screen) drawScreen(s, tl, C, toScreen);
    const fr = chars.filter((x) => x.ch.front);
    if (fr.length) drawSet(fr);
    // mirror reflection (bedroom mirror)
    if (s.mirror) drawMirror(s, tl, C, toScreen);
    ctx.restore();
  }
  function hashId(id) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return h; }
  function animArm(a, tl, side, talking) {
    if (a === 'waving') return tl * 6 % 2 < 1 ? 'wave' : 'waveB';
    if (a === 'gesture') {
      const k = Math.sin(tl * 3.1 + side) * 0.5 + 0.5;
      return { u: 30 + k * 18, f: 60 + k * 40 };
    }
    if (a === 'strum') return { u: 15, f: -60 + Math.sin(tl * 14) * 12 };
    if (a === 'game') return { u: 20, f: -118 + Math.sin(tl * 9 + side) * 6 };
    if (a === 'shake') return { u: 20 + Math.sin(tl * 30) * 3, f: -40 + Math.sin(tl * 31) * 4 };
    return a;
  }
  const TINTS = {
    'apartment.night': 'rgba(30,20,60,0.22)',
    'apartment.evening': 'rgba(120,60,20,0.12)',
    'apartment.dooropen': null,
    'bedroom.cody': 'rgba(20,30,90,0.30)',
    'bedroom.ethan': 'rgba(70,20,120,0.25)',
    'bedroom.ivy': 'rgba(90,20,30,0.25)',
    'car.night': 'rgba(10,20,70,0.38)',
    'rooftop.night': 'rgba(25,20,80,0.30)',
    'restaurant.evening': 'rgba(120,60,10,0.10)',
    'street.london': 'rgba(60,70,90,0.15)',
    'street.evening': 'rgba(90,40,80,0.15)',
  };
  function drawCharLight(g, light, tl, vp) {
    if (light === 'passing') {
      // street lights sweeping across the car interior
      const ph = (tl * 0.55) % 1;
      const x = lerp(-vp.w * 0.4, vp.w * 1.4, ph);
      const rg = g.createLinearGradient(x - 300, 0, x + 300, 0);
      rg.addColorStop(0, 'rgba(255,180,90,0)');
      rg.addColorStop(0.5, 'rgba(255,180,90,0.28)');
      rg.addColorStop(1, 'rgba(255,180,90,0)');
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = rg;
      g.fillRect(0, 0, vp.w, vp.h);
      g.globalCompositeOperation = 'source-over';
    } else if (light === 'warm') {
      g.globalCompositeOperation = 'source-atop';
      const rg = g.createRadialGradient(vp.w * 0.5, vp.h * 0.2, 50, vp.w * 0.5, vp.h * 0.3, vp.w * 0.7);
      rg.addColorStop(0, 'rgba(255,190,110,0.18)');
      rg.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, vp.w, vp.h);
      g.globalCompositeOperation = 'source-over';
    }
  }
  function drawProps(s, tl, C, toScreen, layerName) {
    if (!s.props) return;
    const c = camOf(s.v);
    for (const p of s.props) {
      if ((p.layer || 'back') !== layerName) continue;
      if (p.showAt != null && tl < p.showAt) continue;
      if (p.hideAt != null && tl >= p.hideAt) continue;
      const a = proj(c, p.w);
      const b = proj(c, [p.w[0], p.w[1] + 0.3, p.w[2]]);
      const scale = (Math.hypot(b[0] - a[0], b[1] - a[1]) / 180) * C.k * (p.s || 1);
      const [X, Y] = toScreen(a[0], a[1]);
      ctx.save();
      ctx.translate(X, Y);
      ctx.scale(scale, scale);
      if (p.rot) ctx.rotate(p.rot);
      PROPS[p.type](ctx, scale);
      ctx.restore();
    }
  }
  // video game image mapped onto the TV quad (world corners)
  function drawScreen(s, tl, C, toScreen) {
    const c = camOf(s.v);
    const q = s.screen.quad.map((p) => toScreen(...proj(c, p).slice(0, 2)));
    const minX = Math.min(...q.map((p) => p[0])), maxX = Math.max(...q.map((p) => p[0]));
    const minY = Math.min(...q.map((p) => p[1])), maxY = Math.max(...q.map((p) => p[1]));
    const w = maxX - minX, h = maxY - minY;
    ctx.save();
    ctx.beginPath();
    q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.clip();
    const g = ctx.createLinearGradient(0, minY, 0, maxY);
    g.addColorStop(0, '#3a7bd5'); g.addColorStop(0.5, '#9bd3ff'); g.addColorStop(0.5, '#3c3c46'); g.addColorStop(1, '#22222a');
    ctx.fillStyle = g;
    ctx.fillRect(minX, minY, w, h);
    // road
    ctx.fillStyle = '#55555f';
    ctx.beginPath();
    ctx.moveTo(minX + w * 0.45, minY + h * 0.5); ctx.lineTo(minX + w * 0.55, minY + h * 0.5); ctx.lineTo(minX + w * 0.95, maxY); ctx.lineTo(minX + w * 0.05, maxY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      const ph = ((tl * 1.5 + i / 5) % 1);
      const yy = minY + h * (0.5 + ph * ph * 0.5);
      ctx.fillRect(minX + w * 0.5 - w * 0.01 * (1 + ph * 3), yy, w * 0.02 * (1 + ph * 3), h * 0.02 * (1 + ph * 4));
    }
    const kind = s.screen.kind || 'race';
    if (kind === 'race') {
      for (const [col, off] of [['#e63946', -0.12], ['#2ec4b6', 0.12]]) {
        const bx = minX + w * (0.5 + off + Math.sin(tl * 2 + off * 10) * 0.05), by = minY + h * 0.82;
        ctx.fillStyle = col; ctx.fillRect(bx - w * 0.06, by - h * 0.06, w * 0.12, h * 0.1);
        ctx.fillStyle = '#111'; ctx.fillRect(bx - w * 0.065, by + h * 0.02, w * 0.03, h * 0.04); ctx.fillRect(bx + w * 0.035, by + h * 0.02, w * 0.03, h * 0.04);
      }
    } else if (kind === 'boss') {
      ctx.fillStyle = '#7b2cbf';
      ctx.beginPath(); ctx.arc(minX + w * 0.5, minY + h * 0.42, h * 0.22 * (1 + Math.sin(tl * 5) * 0.05), 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(minX + w * 0.43, minY + h * 0.36, w * 0.04, h * 0.05); ctx.fillRect(minX + w * 0.53, minY + h * 0.36, w * 0.04, h * 0.05);
      ctx.fillStyle = '#e63946'; ctx.fillRect(minX + w * 0.2, minY + h * 0.08, w * 0.6 * Math.max(0, 1 - tl / (s.screen.dur || 4)), h * 0.04);
    } else if (kind === 'win') {
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(minX, minY, w, h);
      ctx.fillStyle = '#ffd166'; ctx.font = `900 ${Math.round(h * 0.2)}px Montserrat`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('VICTORY!', minX + w / 2, minY + h / 2);
    } else if (kind === 'movie') {
      ctx.fillStyle = '#1b1b2f'; ctx.fillRect(minX, minY, w, h);
      ctx.fillStyle = '#e0a458'; ctx.beginPath(); ctx.arc(minX + w * 0.3, minY + h * 0.4, h * 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = '#5f9ea0'; ctx.fillRect(minX + w * 0.55, minY + h * 0.3, w * 0.2, h * 0.5);
    }
    // glare
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.moveTo(minX, minY); ctx.lineTo(minX + w * 0.4, minY); ctx.lineTo(minX, minY + h * 0.6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawMirror(s, tl, C, toScreen) {
    // s.mirror = { quad: [[x,y,z] x4 world corners], ch: {...char spec at world pos facing camera} }
    const c = camOf(s.v);
    const q = s.mirror.quad.map((p) => toScreen(...proj(c, p).slice(0, 2)));
    ctx.save();
    ctx.beginPath();
    q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = 'rgba(160,190,215,0.35)';
    ctx.fill();
    const m = s.mirror.ch;
    const sc = charScreen(m, s.v, tl);
    const [X, Y] = toScreen(sc.x, sc.y);
    const S = sc.s * C.k;
    G.drawCharacter(ctx, m.id, { x: X, y: Y, s: S, t: tl + 3, seed: 5, expr: kf(m.expr, tl), armL: animArm(kf(m.armL, tl), tl, -1), armR: animArm(kf(m.armR, tl), tl, 1), talk: m.talk ? clamp((ampAt(s.t + tl) - 0.12) / 0.55, 0, 1) : 0, lw: 5, face: m.face || 0 });
    ctx.fillStyle = 'rgba(200,225,245,0.22)';
    ctx.fillRect(0, 0, OW, OH);
    ctx.restore();
  }

  // ---------------------------------------------------------------- overlays
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function pill(text, tl, icon = 'clock') {
    const a = clamp(tl / 0.25, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '800 40px Montserrat';
    const w = ctx.measureText(text).width + 120;
    const x = 36, y = 30, h = 76;
    ctx.shadowColor = 'rgba(255,80,140,0.6)';
    ctx.shadowBlur = 14;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = 'rgba(28,18,34,0.88)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,120,170,0.85)';
    ctx.stroke();
    // icon
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 46, y + h / 2, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 46, y + h / 2 - 10);
    ctx.lineTo(x + 46, y + h / 2);
    ctx.lineTo(x + 54, y + h / 2 + 5);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 82, y + h / 2 + 2);
    ctx.restore();
  }
  function callCard(o, tl) {
    const a = clamp(tl / 0.25, 0, 1);
    const x = OW - 330, y = 170 - (1 - a) * 40, w = 250, h = 300;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 24;
    roundRect(ctx, x, y, w, h, 28);
    ctx.fillStyle = 'rgba(22,22,28,0.94)';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.stroke();
    // avatar
    const pulse = 1 + Math.sin(tl * 6) * 0.05;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 100, 62 * pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244,170,40,0.25)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 100, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#f4a428';
    ctx.fill();
    ctx.fillStyle = '#1b1b1f';
    ctx.font = '900 54px Montserrat';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.name[0], x + w / 2, y + 102);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px Montserrat';
    ctx.fillText(o.name.toUpperCase(), x + w / 2, y + 200);
    ctx.font = '700 22px Montserrat';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText(o.sub || 'calling…', x + w / 2, y + 234);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 268, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#2ecc71';
    ctx.fill();
    ctx.restore();
  }
  function phone(o, tl, t) {
    // phone mockup with messages / photo / facetime / stopwatch
    const inA = clamp(tl / 0.3, 0, 1);
    const pw = 470, ph = 900;
    const px = (o.x != null ? o.x : 0.5) * OW - pw / 2;
    const py = OH * 0.06 + (1 - ease(inA)) * 400;
    ctx.save();
    ctx.globalAlpha = inA;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    roundRect(ctx, px, py, pw, ph, 64);
    ctx.fillStyle = '#121216';
    ctx.fill();
    ctx.shadowBlur = 0;
    const sx = px + 18, sy = py + 18, sw = pw - 36, sh = ph - 36;
    roundRect(ctx, sx, sy, sw, sh, 48);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = o.kind === 'facetime' ? '#111' : '#f4f4f7';
    ctx.fillRect(sx, sy, sw, sh);
    if (o.kind === 'chat') {
      // header
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx, sy, sw, 140);
      ctx.fillStyle = '#e9e9ee';
      ctx.fillRect(sx, sy + 140, sw, 2);
      ctx.beginPath();
      ctx.arc(sx + sw / 2, sy + 70, 30, 0, Math.PI * 2);
      ctx.fillStyle = o.avatarColor || '#f4a428';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px Montserrat';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(o.title[0], sx + sw / 2, sy + 71);
      ctx.fillStyle = '#222';
      ctx.font = '800 22px Montserrat';
      ctx.fillText(o.title, sx + sw / 2, sy + 120);
      let y = sy + 175;
      for (const m of o.msgs) {
        if (m.at != null && tl < m.at) continue;
        const mine = m.from === 'me';
        ctx.font = '700 25px Montserrat';
        ctx.textAlign = 'left';
        if (m.typing) {
          const bx = sx + 24, bw = 110, bh = 56;
          roundRect(ctx, bx, y, bw, bh, 28);
          ctx.fillStyle = '#e5e5ea';
          ctx.fill();
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(bx + 30 + i * 25, y + 28 + Math.sin(tl * 8 + i) * 4, 8, 0, Math.PI * 2);
            ctx.fillStyle = '#8e8e93';
            ctx.fill();
          }
          y += bh + 18;
          continue;
        }
        if (m.photo) {
          const bw = sw * 0.72, bh = bw * 0.75;
          const bx = mine ? sx + sw - bw - 22 : sx + 22;
          roundRect(ctx, bx, y, bw, bh, 24);
          ctx.save();
          ctx.clip();
          const pimg = plates[m.photo];
          if (pimg) ctx.drawImage(pimg.img, bx, y, bw, bh);
          if (m.photoChars) for (const pc of m.photoChars) G.drawCharacter(ctx, pc.id, Object.assign({ x: bx + pc.u * bw, y: y + pc.v * bh, s: pc.s, t: 2, seed: 3, lw: 6 }, pc.pose));
          ctx.restore();
          y += bh + 10;
          if (m.text) {
            ctx.fillStyle = '#222';
            ctx.font = '800 26px Montserrat';
            ctx.fillText(m.text, bx + 6, y + 22);
            y += 50;
          }
          continue;
        }
        const lines = wrap(m.text, sw * 0.68);
        const bh = lines.length * 34 + 30;
        const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 40;
        const bx = mine ? sx + sw - bw - 22 : sx + 22;
        roundRect(ctx, bx, y, bw, bh, 26);
        ctx.fillStyle = mine ? '#2f80ff' : '#e5e5ea';
        ctx.fill();
        ctx.fillStyle = mine ? '#ffffff' : '#111';
        ctx.textBaseline = 'top';
        lines.forEach((l, i) => ctx.fillText(l, bx + 20, y + 16 + i * 34));
        y += bh + 16;
      }
    } else if (o.kind === 'facetime') {
      const P = plates[o.v];
      if (P) {
        const iw = P.b1.width, ih = P.b1.height, cw = (ih * sw) / sh;
        ctx.drawImage(P.b1, (iw - cw) / 2, 0, cw, ih, sx, sy, sw, sh);
      }
      G.drawCharacter(ctx, o.who, { x: sx + sw / 2, y: sy + sh * 0.42 + 860 * 1.1, s: 1.1, t, seed: 4, expr: kf(o.expr, tl) || 'neutral', talk: o.talk ? clamp((ampAt(t) - 0.12) / 0.55, 0, 1) : 0, lw: 5, armL: 'down', armR: 'down' });
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '800 30px Montserrat';
      ctx.textAlign = 'center';
      ctx.fillText(o.title || 'FaceTime', sx + sw / 2, sy + 70);
      roundRect(ctx, sx + sw - 140, sy + sh - 230, 110, 170, 18);
      ctx.fillStyle = '#333';
      ctx.fill();
    } else if (o.kind === 'stopwatch') {
      ctx.fillStyle = '#000';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 80px Montserrat';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const v = Math.min(o.value, (tl / 0.8) * o.value);
      ctx.fillText('00:' + String(Math.floor(v)).padStart(2, '0') + '.' + String(Math.floor((v % 1) * 100)).padStart(2, '0'), sx + sw / 2, sy + sh * 0.38);
      ctx.font = '700 32px Montserrat';
      ctx.fillStyle = '#ff9f0a';
      ctx.fillText('NEW RECORD', sx + sw / 2, sy + sh * 0.52);
    }
    ctx.restore();
    ctx.restore();
  }
  function wrap(text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // ---------------------------------------------------------------- global FX
  function dust(t, density = 1) {
    ctx.save();
    const n = Math.round(34 * density);
    for (let i = 0; i < n; i++) {
      const sp = 0.4 + hash(i) * 0.8;
      const x = ((hash(i * 3.1) * OW + Math.sin(t * 0.3 * sp + i) * 60 + t * 12 * (hash(i * 7) - 0.5)) % OW + OW) % OW;
      const y = ((hash(i * 5.7) * OH - t * 18 * sp) % OH + OH) % OH;
      const big = hash(i * 9.3) > 0.85;
      const r = big ? 6 + hash(i) * 7 : 1.6 + hash(i * 2) * 2.6;
      const a = (big ? 0.18 : 0.55) * (0.6 + 0.4 * Math.sin(t * 1.3 + i));
      if (big) {
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, `rgba(255,255,255,${a})`);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
      } else ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function rain(t) {
    ctx.save();
    ctx.strokeStyle = 'rgba(220,230,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 140; i++) {
      const x = (hash(i * 1.7) * OW + t * 120) % OW;
      const y = ((hash(i * 4.1) * OH + t * 1400 * (0.8 + hash(i) * 0.4)) % (OH + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 34);
      ctx.stroke();
    }
    ctx.restore();
  }
  let vignetteC = null;
  function vignette() {
    if (!vignetteC) {
      vignetteC = document.createElement('canvas');
      vignetteC.width = OW; vignetteC.height = OH;
      const g = vignetteC.getContext('2d');
      const rg = g.createRadialGradient(OW / 2, OH / 2, OH * 0.45, OW / 2, OH / 2, OH * 1.05);
      rg.addColorStop(0, 'rgba(0,0,0,0)');
      rg.addColorStop(1, 'rgba(0,0,0,0.42)');
      g.fillStyle = rg;
      g.fillRect(0, 0, OW, OH);
    }
    ctx.drawImage(vignetteC, 0, 0);
  }

  // ---------------------------------------------------------------- frame
  E.renderFrame = function (f) {
    const t = f / FPS;
    const s = shotAt(t);
    const tl = t - s.t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, OW, OH);
    if (s.split) {
      const n = s.split.length;
      s.split.forEach((sub, i) => {
        const ss = Object.assign({ t: s.t, end: s.end }, sub);
        drawShot(ss, t, { x: (OW / n) * i, y: 0, w: OW / n, h: OH });
      });
      ctx.fillStyle = '#ffffff';
      for (let i = 1; i < n; i++) ctx.fillRect((OW / n) * i - 4, 0, 8, OH);
      if (s.labels) s.labels.forEach((lab, i) => label(lab, (OW / n) * (i + 0.5), 92, tl));
    } else if (s.v) {
      drawShot(s, t, { x: 0, y: 0, w: OW, h: OH });
    }
    if (s.rain) rain(t);
    dust(t, s.dust != null ? s.dust : 1);
    vignette();
    if (s.ov) for (const o of s.ov) {
      const ot = tl - (o.at || 0);
      if (ot < 0 || (o.until != null && tl > o.until)) continue;
      if (o.type === 'pill') pill(o.text, ot);
      else if (o.type === 'call') callCard(o, ot);
      else if (o.type === 'phone') phone(o, ot, t);
      else if (o.type === 'flash') { ctx.fillStyle = `rgba(255,255,255,${clamp(1 - ot / 0.35, 0, 1)})`; ctx.fillRect(0, 0, OW, OH); }
      else if (o.type === 'label') label(o.text, OW / 2, 110, ot);
    }
    // fades
    const fadeIn = s.fadeIn || 0, fadeOut = s.fadeOut || 0;
    let black = 0;
    if (fadeIn && tl < fadeIn) black = 1 - tl / fadeIn;
    if (fadeOut && s.end - t < fadeOut) black = Math.max(black, 1 - (s.end - t) / fadeOut);
    if (black > 0) { ctx.fillStyle = `rgba(0,0,0,${black})`; ctx.fillRect(0, 0, OW, OH); }
    drawCaption(t);
  };
  function label(text, x, y, tl) {
    const a = clamp(tl / 0.2, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '900 56px Montserrat';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#121218';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  E.frameJPEG = function (f, q = 0.9) {
    E.renderFrame(f);
    return canvas.toDataURL('image/jpeg', q);
  };
  E.shotsInfo = () => SHOTS.map((s) => [s.t, s.v || (s.split ? 'split' : '')]);
})(window);
