// The channel mascot, drawn ONLY from the original artwork: body/head sprite, original arm sprites (upper arm + forearm with
// the untouched hand) rotated at the shoulder/elbow, and the original eye/brow/mouth sprites. Expressions move/scale those
// sprites; a few extra mouth shapes are drawn on the face when an expression needs one.
'use strict';
const Mascot = (() => {
  const R = window.RIG;
  const SPR = R.sprites;
  const S = { L: R.shoulderL, R: R.shoulderR }, E = { L: R.elbowL, R: R.elbowR }, HND = { L: R.handL, R: R.handR };
  const LU = { L: Math.hypot(E.L[0] - S.L[0], E.L[1] - S.L[1]), R: Math.hypot(E.R[0] - S.R[0], E.R[1] - S.R[1]) };
  const LL = { L: Math.hypot(HND.L[0] - E.L[0], HND.L[1] - E.L[1]), R: Math.hypot(HND.R[0] - E.R[0], HND.R[1] - E.R[1]) };
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const RW = R.size[0], RH = R.size[1];
  const CX = RW / 2;

  // hand targets in rig coordinates (body centre x≈159, chin y≈290, chest y≈400, hips y≈530)
  const POSES = {
    idle: { L: null, R: null },
    shrug: { L: [-30, 300, 'out'], R: [348, 300, 'out'] },
    armsUp: { L: [-35, 120, 'out'], R: [355, 120, 'out'] },
    think: { L: null, R: [192, 296, 'out'] },
    thinkL: { L: [126, 296, 'out'], R: null },
    hold: { L: [118, 452, 'out'], R: [200, 452, 'out'] },
    holdUp: { L: [96, 330, 'out'], R: [222, 330, 'out'] },
    facepalm: { L: null, R: [172, 176, 'out'] },
    hips: { L: [80, 492, 'out'], R: [238, 492, 'out'] },
    explainR: { L: null, R: [330, 410, 'out'] },
    explainL: { L: [-12, 410, 'out'], R: null },
    explain2: { L: [-12, 410, 'out'], R: [330, 410, 'out'] },
    cross: { L: [214, 440, 'out'], R: [104, 440, 'out'] },
    headGrab: { L: [40, 150, 'out'], R: [278, 150, 'out'] },
    waveR: { L: null, R: [338, 170, 'out'] },
    fistUp: { L: null, R: [300, 230, 'out'] },
    count: { L: null, R: [300, 300, 'out'] },
    stop: { L: null, R: [330, 330, 'out'] },
  };

  const EXPR = {
    neutral: {},
    happy: { brow: { dy: -3 }, mouth: 'smileOpen' },
    amused: { brow: { dy: -4, tilt: -3 }, mouth: 'grin' },
    laugh: { brow: { dy: -5, tilt: -4 }, eyes: 'happy', mouth: 'grin' },
    surprise: { brow: { dy: -10 }, eyes: 'wide', eyeScale: 1.16, mouth: 'O' },
    shock: { brow: { dy: -13 }, eyes: 'wide', eyeScale: 1.26, mouth: 'bigO' },
    awe: { brow: { dy: -7, tilt: -4 }, eyes: 'wide', eyeScale: 1.1, mouth: 'smallO' },
    confused: { browL: { dy: -9, rot: -8 }, browR: { dy: 1, rot: -6 }, mouth: 'wavy' },
    disgust: { brow: { dy: 3, tilt: 11 }, eyes: 'squint', mouth: 'disgust' },
    angry: { brow: { dy: 5, tilt: 17 }, mouth: 'shout' },
    mad: { brow: { dy: 5, tilt: 15 }, mouth: 'frown' },
    fear: { brow: { dy: -7, tilt: -15 }, eyes: 'wide', eyeScale: 1.12, mouth: 'grimace', sweat: true },
    determined: { brow: { dy: 3, tilt: 10 }, mouth: 'flatSmile' },
    sad: { brow: { dy: -2, tilt: -12 }, mouth: 'frown' },
    serious: { brow: { dy: 2, tilt: 3 }, mouth: 'flat' },
    smirk: { browL: { dy: -7, rot: -4 }, browR: { dy: 1 }, mouth: 'smirk' },
    skeptic: { browL: { dy: 2, rot: 6 }, browR: { dy: -9, rot: 4 }, mouth: 'flat' },
    worried: { brow: { dy: -4, tilt: -10 }, mouth: 'wavy' },
  };

  function solveArm(side, T, bend = 'out') {
    const s = S[side], e0 = E[side], h0 = HND[side];
    const lu = LU[side], ll = LL[side];
    let d = Math.hypot(T[0] - s[0], T[1] - s[1]);
    d = clamp(d, Math.abs(lu - ll) + 4, lu + ll - 1.5);
    const phi = Math.atan2(T[1] - s[1], T[0] - s[0]);
    const a = Math.acos(clamp((lu * lu + d * d - ll * ll) / (2 * lu * d), -1, 1));
    const c1 = [s[0] + lu * Math.cos(phi + a), s[1] + lu * Math.sin(phi + a)];
    const c2 = [s[0] + lu * Math.cos(phi - a), s[1] + lu * Math.sin(phi - a)];
    let e;
    if (bend === 'out') e = side === 'L' ? (c1[0] < c2[0] ? c1 : c2) : (c1[0] > c2[0] ? c1 : c2);
    else if (bend === 'down') e = c1[1] > c2[1] ? c1 : c2;
    else e = side === 'L' ? (c1[0] > c2[0] ? c1 : c2) : (c1[0] < c2[0] ? c1 : c2);
    const h = [s[0] + d * Math.cos(phi), s[1] + d * Math.sin(phi)];
    const ts = ang(s, e) - ang(s, e0);
    const te = ang(e, h) - ang(e0, h0) - ts;
    return [ts, te];
  }
  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  // arm angles for a pose. pose may be a name, or {L:[x,y,bend]|null, R:...}; point:{side, x, y (rig coords)}
  function armAngles(pose, side, t) {
    if (!pose) return [0, 0];
    let p = typeof pose === 'string' ? POSES[pose] : pose;
    if (!p) return [0, 0];
    let tgt = p[side];
    if (!tgt) return [0, 0];
    tgt = tgt.slice();
    if (p.wave === side || (pose === 'waveR' && side === 'R')) tgt[0] += Math.sin(t * 9) * 26;
    const [a, b] = solveArm(side, tgt, tgt[2] || 'out');
    return [wrap(a), wrap(b)];
  }

  function drawArm(ctx, side, ts, te) {
    const s = S[side], e = E[side];
    const up = SPR['arm' + side + '_up'], lo = SPR['arm' + side + '_lo'];
    ctx.save();
    ctx.translate(s[0], s[1]); ctx.rotate(ts); ctx.translate(-s[0], -s[1]);
    ctx.drawImage(IMG['arm' + side + '_up'], up.x, up.y, up.w, up.h);
    ctx.save();
    ctx.translate(e[0], e[1]); ctx.rotate(te); ctx.translate(-e[0], -e[1]);
    ctx.drawImage(IMG['arm' + side + '_lo'], lo.x, lo.y, lo.w, lo.h);
    ctx.restore();
    if (Math.abs(te) > 0.02) { ctx.beginPath(); ctx.arc(e[0], e[1], R.armWidth * 0.5, 0, Math.PI * 2); ctx.fillStyle = R.armColor; ctx.fill(); }
    ctx.restore();
  }

  function drawFeature(ctx, key, { dx = 0, dy = 0, rot = 0, sc = 1 } = {}) {
    const m = SPR[key];
    ctx.save();
    ctx.translate(m.cx + dx, m.cy + dy); ctx.rotate(rot * Math.PI / 180); ctx.scale(sc, sc); ctx.translate(-m.cx, -m.cy);
    ctx.drawImage(IMG['feat_' + key], m.x, m.y, m.w, m.h);
    ctx.restore();
  }

  const LC = R.lineColor, MOUTH_IN = '#5a1717', TONGUE = '#d4626a';
  function mouthPath(ctx, type) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = LC;
    const fillStroke = (fc) => { ctx.fillStyle = fc; ctx.fill(); ctx.stroke(); };
    switch (type) {
      case 'grin': case 'smileOpen': {
        const deep = type === 'grin' ? 30 : 20;
        ctx.beginPath(); ctx.moveTo(121, 231); ctx.quadraticCurveTo(159, 241, 197, 230); ctx.quadraticCurveTo(160, 231 + deep * 2, 121, 231); ctx.closePath();
        ctx.fillStyle = MOUTH_IN; ctx.fill();
        ctx.save(); ctx.clip();
        ctx.fillStyle = '#fff'; ctx.fillRect(110, 225, 100, type === 'grin' ? 17 : 13);
        ctx.fillStyle = TONGUE; ctx.beginPath(); ctx.ellipse(160, 232 + deep, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(121, 231); ctx.quadraticCurveTo(159, 241, 197, 230); ctx.quadraticCurveTo(160, 231 + deep * 2, 121, 231); ctx.closePath(); ctx.stroke();
        break; }
      case 'O': ctx.beginPath(); ctx.ellipse(159, 246, 14, 18, 0, 0, Math.PI * 2); fillStroke(MOUTH_IN); break;
      case 'bigO': ctx.beginPath(); ctx.ellipse(159, 248, 19, 24, 0, 0, Math.PI * 2); fillStroke(MOUTH_IN); break;
      case 'smallO': ctx.beginPath(); ctx.ellipse(159, 244, 9, 11, 0, 0, Math.PI * 2); fillStroke(MOUTH_IN); break;
      case 'frown': ctx.beginPath(); ctx.moveTo(129, 251); ctx.quadraticCurveTo(159, 229, 189, 251); ctx.stroke(); break;
      case 'flat': ctx.beginPath(); ctx.moveTo(131, 240); ctx.quadraticCurveTo(159, 242, 187, 239); ctx.stroke(); break;
      case 'flatSmile': ctx.beginPath(); ctx.moveTo(127, 236); ctx.quadraticCurveTo(159, 246, 191, 235); ctx.stroke(); break;
      case 'wavy': ctx.beginPath(); for (let i = 0; i <= 24; i++) { const x = 131 + i * 2.4, y = 241 + Math.sin(i / 24 * Math.PI * 3) * 4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); break;
      case 'smirk': ctx.beginPath(); ctx.moveTo(128, 239); ctx.quadraticCurveTo(162, 247, 195, 227); ctx.stroke(); break;
      case 'disgust': ctx.beginPath(); ctx.moveTo(127, 248); ctx.quadraticCurveTo(145, 238, 160, 243); ctx.quadraticCurveTo(178, 248, 192, 233); ctx.stroke(); break;
      case 'grimace': {
        ctx.beginPath(); ctx.roundRect(124, 231, 70, 24, 9); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(126, 243); ctx.lineTo(192, 243); for (let x = 136; x < 190; x += 11) { ctx.moveTo(x, 232); ctx.lineTo(x, 254); } ctx.lineWidth = 2; ctx.stroke(); break; }
      case 'shout': {
        ctx.beginPath(); ctx.moveTo(122, 236); ctx.lineTo(196, 236); ctx.quadraticCurveTo(190, 272, 159, 274); ctx.quadraticCurveTo(128, 272, 122, 236); ctx.closePath();
        ctx.fillStyle = MOUTH_IN; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(115, 230, 90, 12); ctx.fillStyle = TONGUE; ctx.beginPath(); ctx.ellipse(159, 270, 20, 9, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.stroke(); break; }
    }
  }
  function eyeClosed(ctx, key, happy) {
    const m = SPR[key]; ctx.lineWidth = 3.4; ctx.strokeStyle = LC; ctx.lineCap = 'round';
    ctx.beginPath();
    if (happy) { ctx.moveTo(m.cx - 15, m.cy + 4); ctx.quadraticCurveTo(m.cx, m.cy - 10, m.cx + 15, m.cy + 4); }
    else { ctx.moveTo(m.cx - 16, m.cy + 1); ctx.quadraticCurveTo(m.cx, m.cy + 8, m.cx + 16, m.cy + 1); }
    ctx.stroke();
  }

  // Shift the original pupils inside the eye opening (look = [-1..1, -1..1] direction), keeping lids on top.
  const LOOK = { maxDx: 6.0, maxDy: 2.0 };
  function drawEyeLook(ctx, key, sc, look) {
    drawFeature(ctx, key, { sc });
    const W_ = IMG[key + '_white'], P_ = IMG[key + '_pupil'], M_ = IMG[key + '_mask'];
    if (!look || !W_ || !P_ || !M_) return;
    const m = SPR[key];
    const off = document.createElement('canvas'); off.width = m.w * 4; off.height = m.h * 4; const o = off.getContext('2d');
    o.scale(4, 4); o.drawImage(W_, 0, 0, m.w, m.h);
    o.drawImage(P_, look[0] * LOOK.maxDx, look[1] * LOOK.maxDy, m.w, m.h);
    o.globalCompositeOperation = 'destination-in'; o.drawImage(M_, 0, 0, m.w, m.h);
    ctx.save(); ctx.translate(m.cx, m.cy); ctx.scale(sc, sc); ctx.translate(-m.cx, -m.cy); ctx.drawImage(off, m.x, m.y, m.w, m.h); ctx.restore();
  }
  function drawFace(ctx, exprName, t, seed, look) {
    const ex = EXPR[exprName] || EXPR.neutral;
    // blinking (deterministic): ~every 3.5s
    const period = 3.3 + rnd(seed) * 1.6; const ph = (t + rnd(seed + 3) * period) % period;
    const blinking = ph < 0.11 && ex.eyes !== 'happy';
    const b = ex.brow || {};
    const bl = { dy: (ex.browL?.dy ?? b.dy ?? 0) + (blinking ? 1.5 : 0), rot: ex.browL?.rot ?? (b.tilt || 0) };
    const br = { dy: (ex.browR?.dy ?? b.dy ?? 0) + (blinking ? 1.5 : 0), rot: ex.browR?.rot ?? -(b.tilt || 0) };
    // eyes
    if (blinking || ex.eyes === 'happy') { eyeClosed(ctx, 'eyeL', ex.eyes === 'happy'); eyeClosed(ctx, 'eyeR', ex.eyes === 'happy'); }
    else if (ex.eyes === 'squint') {
      for (const k of ['eyeL', 'eyeR']) { const m = SPR[k]; ctx.save(); ctx.beginPath(); ctx.rect(m.x, m.cy - 3, m.w, m.h); ctx.clip(); drawFeature(ctx, k); ctx.restore();
        ctx.beginPath(); ctx.moveTo(m.cx - 18, m.cy - 2); ctx.lineTo(m.cx + 18, m.cy - 3); ctx.lineWidth = 3.4; ctx.strokeStyle = LC; ctx.stroke(); }
    } else { const sc = ex.eyeScale || 1; drawEyeLook(ctx, 'eyeL', sc, look); drawEyeLook(ctx, 'eyeR', sc, look); }
    drawFeature(ctx, 'browL', { dy: bl.dy, rot: bl.rot });
    drawFeature(ctx, 'browR', { dy: br.dy, rot: br.rot });
    if (!ex.mouth) drawFeature(ctx, 'mouth'); else mouthPath(ctx, ex.mouth);
    if (ex.sweat) { ctx.save(); ctx.translate(248, 120 + (t * 30) % 20); ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(12, 4, 0, 10); ctx.quadraticCurveTo(-12, 4, 0, -16); ctx.fillStyle = '#7fd0ff'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1d5f8a'; ctx.stroke(); ctx.restore(); }
  }

  // o: {x, y (feet baseline), s, pose, expr, lean (deg), seed, stick: [x,y] world point for a pointer stick in the right hand}
  function draw(ctx, t, o) {
    const s = o.s || 1;
    ctx.save();
    ctx.translate(o.x, o.y);
    const breathe = 1 + 0.006 * Math.sin(t * 2.1 + (o.seed || 0));
    ctx.rotate((o.lean || 0) * Math.PI / 180);
    ctx.scale(s, s * breathe);
    ctx.translate(-CX, -RH);
    // pose may change over time; o.poseFn(t) overrides
    const pose = o.poseFn ? o.poseFn(t) : o.pose;
    const blend = o.blendFn ? o.blendFn(t) : 1;
    const prev = o.prevPose;
    const A = {};
    for (const side of ['L', 'R']) {
      let p = armAngles(pose, side, t);
      if (prev !== undefined && blend < 1) { const q = armAngles(prev, side, t); p = [lerp(q[0], p[0], blend), lerp(q[1], p[1], blend)]; }
      A[side] = p;
    }
    const exprName = o.exprFn ? o.exprFn(t) : (o.expr || 'neutral');
    if (!o.noBody) {
      if (o.turn) ctx.drawImage(bodyTurned(t, o, exprName), 0, 0, RW, RH);
      else { ctx.drawImage(IMG.mascotBody, 0, 0, RW, RH); drawFace(ctx, exprName, t, o.seed || 1, o.look); if (o.faceFx) o.faceFx(ctx); }
    }
    if (o.noArms) { ctx.restore(); return; }
    drawArm(ctx, 'L', A.L[0], A.L[1]);
    drawArm(ctx, 'R', A.R[0], A.R[1]);
    if (o.stick) {
      // pointer stick held in a hand, reaching toward a world point (like the narrator in the reference videos)
      const side = o.stickSide || 'R';
      const hp = handPos(side, A[side][0], A[side][1]);
      const tp = toRig(o, o.stick[0], o.stick[1]);
      const d = Math.hypot(tp[0] - hp[0], tp[1] - hp[1]);
      const len = Math.min(d - 4, o.stickLen || 420);
      const ux = (tp[0] - hp[0]) / d, uy = (tp[1] - hp[1]) / d;
      ctx.beginPath(); ctx.moveTo(hp[0] - ux * 22, hp[1] - uy * 22); ctx.lineTo(hp[0] + ux * len, hp[1] + uy * len);
      ctx.lineWidth = 5; ctx.strokeStyle = '#2a1b12'; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  }
  // Head turn (o.turn radians, + = toward screen-right): the head of the original drawing is treated as a cylinder and
  // re-projected — face/nose/eyes slide toward the turn, the near side foreshortens, the far side widens, the outline stays
  // put, and the effect fades out down the neck so the body is untouched.
  function bodyTurned(t, o, exprName) {
    const k = 2, th = o.turn;
    const cv = document.createElement('canvas'); cv.width = RW * k; cv.height = RH * k; const g = cv.getContext('2d');
    g.scale(k, k); g.drawImage(IMG.mascotBody, 0, 0, RW, RH); drawFace(g, exprName, t, o.seed || 1, o.look); if (o.faceFx) o.faceFx(g);
    const src = g.getImageData(0, 0, cv.width, cv.height), out = g.createImageData(cv.width, cv.height);
    const S_ = src.data, D = out.data, Wd = cv.width, HP = Math.PI / 2;
    const cx = 159 * k, R = 112 * k, y1 = 278 * k, y2 = 326 * k;
    for (let y = 0; y < cv.height; y++) {
      const w = y >= y2 ? 0 : y <= y1 ? 1 : (y2 - y) / (y2 - y1), tt = th * w;
      for (let x = 0; x < Wd; x++) {
        const u = x - cx; let sx = x;
        if (tt !== 0 && Math.abs(u) < R) {
          const a1 = Math.asin(u / R);
          const a = a1 <= tt ? -HP + (a1 + HP) * HP / (tt + HP) : (a1 - tt) * HP / (HP - tt);
          sx = cx + R * Math.sin(a);
        }
        const x0 = Math.max(0, Math.floor(sx)), f = sx - Math.floor(sx), x1 = Math.min(Wd - 1, x0 + 1);
        const i = (y * Wd + x) * 4, i0 = (y * Wd + x0) * 4, i1 = (y * Wd + x1) * 4;
        D[i] = S_[i0] * (1 - f) + S_[i1] * f; D[i + 1] = S_[i0 + 1] * (1 - f) + S_[i1 + 1] * f; D[i + 2] = S_[i0 + 2] * (1 - f) + S_[i1 + 2] * f; D[i + 3] = S_[i0 + 3] * (1 - f) + S_[i1 + 3] * f;
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(out, 0, 0); return cv;
  }
  function handPos(side, ts, te) {
    const s = S[side], e = E[side], h = HND[side];
    const rot = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
    const e2 = rot(e, s, ts); const h1 = rot(h, e, te); return rot(h1, s, ts);
  }
  // world <-> rig coordinate helpers for pointing
  function toRig(o, wx, wy) { const s = o.s || 1; return [(wx - o.x) / s + CX, (wy - o.y) / s + RH]; }
  function toWorld(o, rx, ry) { const s = o.s || 1; return [o.x + (rx - CX) * s, o.y + (ry - RH) * s]; }
  // a pose that points one arm at a world position
  function pointAt(o, side, wx, wy, reach = 1) {
    const [rx, ry] = toRig(o, wx, wy); const sh = S[side];
    const a = Math.atan2(ry - sh[1], rx - sh[0]); const L = (LU[side] + LL[side] - 6) * reach;
    const p = { L: null, R: null }; p[side] = [sh[0] + L * Math.cos(a), sh[1] + L * Math.sin(a), 'down'];
    return p;
  }
  return { draw, POSES, EXPR, pointAt, toRig, toWorld, handPos, RW, RH, CX, armAngles, S, E, HND };
})();
