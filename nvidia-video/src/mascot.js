// The channel mascot: the uploaded artwork itself.
// - Body, head and legs are the original pixels; his ORIGINAL arms/hands are rotated at shoulder + elbow.
// - Expressions only touch the brow / mouth areas (feathered clean-skin patches) and redraw those
//   features in the artwork's own colours and line weights. Default face = untouched original.
// - Placements copy the reference stickman: lean in from an edge, pop up from the bottom,
//   head peeking from a side or corner, or standing full-body; with pop-in entrances and idle motion.
(function () {
  const V = window.V;
  const R = window.MASCOT_RIG, FACE = window.MASCOT_FACES;
  const ORIGIN = [698, 765];           // ground point between the feet (rig space = original image pixels)
  const HEAD = [700, 262];             // head centre in rig space
  const CENTER_X = 698;
  const COL = { brow: '#61391f', lip: '#462517', mouth: '#5a1d15', tongue: '#d77a70', eyeLine: '#2a1a12' };
  const arm = {};
  for (const s of ['L', 'R']) {
    const a = R[s];
    const l1 = Math.hypot(a.E0[0] - a.P0[0], a.E0[1] - a.P0[1]);
    const l2 = Math.hypot(a.W0[0] - a.E0[0], a.W0[1] - a.E0[1]);
    arm[s] = Object.assign({}, a, { l1, l2, A: l1 + l2,
      t1: Math.atan2(a.E0[1] - a.P0[1], a.E0[0] - a.P0[0]), t2: Math.atan2(a.W0[1] - a.E0[1], a.W0[0] - a.E0[0]) });
  }
  V.MRIG = { origin: ORIGIN, arm };

  // ---------------- expressions ----------------
  const EXPR = {
    smile: {}, talk: {}, talkHappy: { brows: 'raised' }, talkSerious: { brows: 'low', mouth: 'flat' },
    neutral: { mouth: 'flat' }, happy: { brows: 'raised', mouth: 'grin' }, elated: { brows: 'raised', mouth: 'grin', accent: 'sparkle' },
    sad: { brows: 'worried', mouth: 'frown' }, worried: { brows: 'worried', mouth: 'wavy', accent: 'sweat' },
    surprised: { brows: 'raised', mouth: 'o', accent: 'excl' }, shocked: { brows: 'raised', mouth: 'open', eyes: 'wide', accent: 'excl' },
    fear: { brows: 'worried', mouth: 'open', eyes: 'wide', accent: 'sweat' }, angry: { brows: 'angry', mouth: 'grit' },
    determined: { brows: 'angry', mouth: 'firm' }, confused: { brows: 'confused', mouth: 'wavy', accent: 'quest' },
    thinking: { brows: 'confused', mouth: 'smirk', accent: 'quest' }, smug: { brows: 'smug' }, amused: { brows: 'smug', mouth: 'smirk' },
    low: { brows: 'low', mouth: 'flat' }, frown: { brows: 'low', mouth: 'frown' }, unimpressed: { brows: 'low', mouth: 'flat' },
  };
  V.MEXPR = EXPR;
  function patch(ctx, name) {
    const im = V.img['m_face_' + name];
    if (im) ctx.drawImage(im, FACE[name][0], FACE[name][1]);
  }
  // tapered brow along a quadratic curve; thin at the outer end, full at the inner end (like the artwork)
  function brow(ctx, O, C, I) {
    const N = 26, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, u = 1 - s;
      const x = u * u * O[0] + 2 * u * s * C[0] + s * s * I[0], y = u * u * O[1] + 2 * u * s * C[1] + s * s * I[1];
      const dx = 2 * u * (C[0] - O[0]) + 2 * s * (I[0] - C[0]), dy = 2 * u * (C[1] - O[1]) + 2 * s * (I[1] - C[1]);
      const L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const th = 2.2 + 6.4 * Math.pow(Math.sin(Math.min(1, s * 1.15) * Math.PI / 2), 0.8) * (s > 0.93 ? 1 - (s - 0.93) * 6 : 1);
      top.push([x + nx * th / 2, y + ny * th / 2]); bot.push([x - nx * th / 2, y - ny * th / 2]);
    }
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    top.forEach(p => ctx.lineTo(p[0], p[1])); bot.reverse().forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = COL.brow; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = COL.brow; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function brows(ctx, kind) {
    // base geometry traced from the artwork
    const base = { L: { O: [633, 258], C: [651, 242], I: [676, 253] }, R: { O: [758, 258], C: [740, 242], I: [715, 253] } };
    const off = { raised: [-8, -8, 3], angry: [7, -3, 0], worried: [-8, 4, 2], low: [3, 3, -2], smug: null, confused: null }[kind] || [0, 0, 0];
    const per = { L: off, R: off };
    if (kind === 'smug') { per.L = [0, 0, 0]; per.R = [-9, -9, 4]; }
    if (kind === 'confused') { per.L = [-9, -9, 4]; per.R = [5, 1, -1]; }
    for (const s of ['L', 'R']) {
      const g = base[s], [dIn, dOut, arch] = per[s];
      brow(ctx, [g.O[0], g.O[1] + dOut], [g.C[0], g.C[1] + (dIn + dOut) / 2 - arch], [g.I[0], g.I[1] + dIn]);
    }
  }
  function lowerLip(ctx, y) { ctx.beginPath(); ctx.moveTo(685, y); ctx.quadraticCurveTo(697, y + 2.5, 709, y - 0.5); ctx.lineWidth = 2.4; ctx.strokeStyle = COL.lip; ctx.stroke(); }
  function mouth(ctx, kind, t) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = COL.lip; ctx.lineWidth = 3.1;
    const stroke = (f) => { ctx.beginPath(); f(); ctx.stroke(); };
    if (kind === 'flat') { stroke(() => { ctx.moveTo(672, 349); ctx.quadraticCurveTo(698, 351, 724, 347.5); }); lowerLip(ctx, 358); }
    else if (kind === 'firm') { stroke(() => { ctx.moveTo(674, 351); ctx.quadraticCurveTo(698, 346, 722, 351); }); lowerLip(ctx, 359); }
    else if (kind === 'frown') { stroke(() => { ctx.moveTo(670, 357); ctx.quadraticCurveTo(698, 340, 726, 357); }); lowerLip(ctx, 365); }
    else if (kind === 'smirk') {
      stroke(() => { ctx.moveTo(672, 350); ctx.quadraticCurveTo(704, 354, 731, 340); });
      stroke(() => { ctx.lineWidth = 2.4; ctx.moveTo(733, 333); ctx.quadraticCurveTo(738, 339, 735, 345); }); lowerLip(ctx, 359);
    } else if (kind === 'wavy') {
      stroke(() => { for (let i = 0; i <= 24; i++) { const x = 671 + i * 2.2, y = 350 + Math.sin(i * 0.78) * 2.3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }); lowerLip(ctx, 359);
    } else if (kind === 'grin' || kind === 'o' || kind === 'open') {
      const path = () => {
        ctx.beginPath();
        if (kind === 'grin') { ctx.moveTo(659, 345); ctx.quadraticCurveTo(698, 354, 736, 338); ctx.quadraticCurveTo(722, 382, 694, 381); ctx.quadraticCurveTo(666, 378, 659, 345); }
        else if (kind === 'o') { ctx.ellipse(698, 356, 10.5, 13, 0, 0, Math.PI * 2); }
        else { ctx.moveTo(679, 343); ctx.quadraticCurveTo(698, 339, 717, 343); ctx.quadraticCurveTo(724, 366, 714, 380); ctx.quadraticCurveTo(698, 388, 682, 380); ctx.quadraticCurveTo(672, 366, 679, 343); }
        ctx.closePath();
      };
      ctx.save(); path(); ctx.fillStyle = COL.mouth; ctx.fill(); ctx.clip();
      ctx.fillStyle = COL.tongue; ctx.beginPath(); ctx.ellipse(698, kind === 'grin' ? 380 : kind === 'o' ? 368 : 386, kind === 'o' ? 9 : 19, kind === 'o' ? 6 : 10, 0, 0, 7); ctx.fill();
      if (kind !== 'o') {
        ctx.fillStyle = '#fbf6ee'; ctx.beginPath();
        if (kind === 'grin') { ctx.moveTo(650, 336); ctx.quadraticCurveTo(698, 348, 745, 330); ctx.lineTo(745, 350); ctx.quadraticCurveTo(698, 364, 650, 354); ctx.closePath(); }
        else { ctx.moveTo(670, 336); ctx.lineTo(726, 336); ctx.lineTo(726, 350); ctx.quadraticCurveTo(698, 353, 670, 350); ctx.closePath(); }
        ctx.fill();
      }
      ctx.restore();
      path(); ctx.lineWidth = 3; ctx.strokeStyle = COL.lip; ctx.stroke();   // outline the mouth itself (not the teeth)
      if (kind === 'grin') { stroke(() => { ctx.lineWidth = 2.4; ctx.moveTo(654, 340); ctx.quadraticCurveTo(657, 346, 655, 352); }); stroke(() => { ctx.lineWidth = 2.4; ctx.moveTo(739, 331); ctx.quadraticCurveTo(743, 337, 740, 343); }); }
    } else if (kind === 'grit') {
      ctx.save(); ctx.beginPath(); V.rrect(ctx, 673, 342, 50, 16, 7, { fill: '#fbf6ee', w: 0 }); ctx.restore();
      V.rrect(ctx, 673, 342, 50, 16, 7, { fill: 0, c: COL.lip, w: 2.8 });
      ctx.lineWidth = 1.6; stroke(() => { ctx.moveTo(675, 350); ctx.lineTo(721, 350); for (let i = 1; i < 5; i++) { ctx.moveTo(673 + i * 10, 343); ctx.lineTo(673 + i * 10, 357); } });
    }
  }
  function wideEyes(ctx) {
    for (const [x, y] of [[659, 272], [731, 272]]) {
      ctx.beginPath(); ctx.ellipse(x, y, 17.5, 12.5, 0, 0, 7); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.lineWidth = 2.6; ctx.strokeStyle = COL.eyeLine; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y + 0.5, 5.6, 0, 7); ctx.fillStyle = '#111'; ctx.fill();
      ctx.beginPath(); ctx.arc(x + 1.8, y - 1.6, 1.6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    }
  }
  function face(ctx, e, t) {
    const X = EXPR[e] || EXPR.smile;
    if (X.brows && X.mouth) patch(ctx, 'nofeat'); else if (X.brows) patch(ctx, 'nobrows'); else if (X.mouth) patch(ctx, 'nomouth');
    if (X.brows) brows(ctx, X.brows);
    if (X.mouth) mouth(ctx, X.mouth, t);
    if (X.eyes === 'wide') wideEyes(ctx);
    return X.accent;
  }
  function accent(ctx, kind, lt) {
    if (!kind) return;
    for (const k of kind.split('+')) {
      if (k === 'excl' || k === 'quest') {
        const s = V.ease.back(V.clamp(lt / 0.3));
        ctx.save(); ctx.translate(868, 140); ctx.scale(s, s); ctx.rotate(0.15 + (k === 'quest' ? Math.sin(lt * 3) * 0.06 : 0));
        V.txt(ctx, k === 'excl' ? '!' : '?', 0, 0, { size: 110, font: V.F.bold, weight: 700, c: k === 'excl' ? V.C.red : V.C.blue, stroke: '#fff', sw: 10 });
        ctx.restore();
      } else if (k === 'sweat') {
        const y = 228 + (lt * 25) % 30;
        ctx.beginPath(); ctx.moveTo(852, y - 18); ctx.quadraticCurveTo(863, y, 852, y + 6); ctx.quadraticCurveTo(841, y, 852, y - 18);
        ctx.fillStyle = '#7cc8f5'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1d5f8c'; ctx.stroke();
      } else if (k === 'sparkle') {
        for (let i = 0; i < 4; i++) {
          const ang = Math.PI * (1.08 + i * 0.28) + Math.sin(lt * 2 + i) * 0.05;
          const x = 698 + Math.cos(ang) * 195, y = 250 + Math.sin(ang) * 180;
          ctx.save(); ctx.translate(x, y); ctx.rotate(lt * 2 + i); ctx.fillStyle = V.C.gold;
          ctx.beginPath(); for (let q = 0; q < 8; q++) { const rr = q % 2 ? 6 : 18; ctx.lineTo(Math.cos(q * Math.PI / 4) * rr, Math.sin(q * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
        }
      }
    }
  }

  // ---------------- arms (original pieces) ----------------
  const MAP_POSE = { cross: 'hips', think: 'holdUp', facepalm: 'shrug', scratch: 'mscratch', panic: 'mpanic' };
  const LOCAL = {
    mscratch: { L: [0.13, 0.98], R: [0.3, -0.84, 'out'], scratch: 1 },
    mpanic: { L: [0.26, -0.84, 'out'], R: [0.26, -0.84, 'out'] },
  };
  const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  function armAngles(side, st, t, el, toLocal) {
    const a = arm[side];
    const poseName = MAP_POSE[st.pose] || st.pose;
    if (poseName === 'idle' || poseName === 'rest' || poseName === 'sad' || !poseName) return { u: a.t1, l: a.t2 };
    const sgn = side === 'L' ? -1 : 1;
    const P = LOCAL[poseName] || V.POSES[poseName] || V.POSES.idle;
    if (P.point && st.tx !== undefined) {
      const T = toLocal(st.tx, st.ty);
      const useThis = (T[0] < CENTER_X ? 'L' : 'R') === side;
      if (!useThis) return { u: a.t1, l: a.t2 };
      let d = Math.atan2(T[1] - a.P0[1], T[0] - a.P0[0]);
      const up = -Math.PI / 2, lim = 0.55; // keep the arm (and stick) clear of the head
      if (Math.abs(angDiff(up, d)) < lim) d = up + sgn * lim;
      return { u: d, l: d, pointing: true };
    }
    const h = P[side] || [0.13, 0.98];
    let ox = h[0], oy = h[1];
    if (P.wave === side) { ox += Math.sin(t * 9 + el.seed) * 0.1; oy += Math.cos(t * 9 + el.seed) * 0.04; }
    if (P.scratch && side === 'R') ox += Math.sin(t * 22) * 0.03;
    if (poseName === 'mpanic') ox += Math.sin(t * 30 + (side === 'L' ? 1 : 0)) * 0.015;
    const T = [a.P0[0] + sgn * ox * a.A, a.P0[1] + oy * a.A];
    const k = V.ik(a.P0, T, a.l1, a.l2, sgn, h[2] || 'out');
    return { u: Math.atan2(k.E[1] - a.P0[1], k.E[0] - a.P0[0]), l: Math.atan2(k.H[1] - k.E[1], k.H[0] - k.E[0]) };
  }
  function drawArm(ctx, side, ang, el, lt, t, stick) {
    const a = arm[side];
    const du = angDiff(a.t1, ang.u), dl = angDiff(a.t2, ang.l);
    const E = [a.P0[0] + Math.cos(ang.u) * a.l1, a.P0[1] + Math.sin(ang.u) * a.l1];
    const Wp = [E[0] + Math.cos(ang.l) * a.l2, E[1] + Math.sin(ang.l) * a.l2];
    ctx.save(); ctx.translate(a.P0[0], a.P0[1]); ctx.rotate(du); ctx.translate(-a.P0[0], -a.P0[1]);
    ctx.drawImage(V.img['m_arm' + side + '_up'], a.up[0], a.up[1]); ctx.restore();
    const r = a.width / 2 - 0.5;
    const capA = V.clamp(Math.abs(du) / 0.08);
    if (capA > 0) { ctx.save(); ctx.globalAlpha *= capA; ctx.fillStyle = a.color; ctx.beginPath(); ctx.arc(a.P0[0], a.P0[1] + 1, r, 0, 7); ctx.fill(); ctx.restore(); }
    if (stick) {
      const dx = Math.cos(ang.l), dy = Math.sin(ang.l);
      ctx.beginPath(); ctx.moveTo(Wp[0] - dx * 10, Wp[1] - dy * 10); ctx.lineTo(Wp[0] + dx * 190, Wp[1] + dy * 190);
      ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#6b4220'; ctx.stroke();
    }
    ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(dl); ctx.translate(-a.E0[0], -a.E0[1]);
    ctx.drawImage(V.img['m_arm' + side + '_lo'], a.lo[0], a.lo[1]); ctx.restore();
    const capB = V.clamp((Math.abs(du) + Math.abs(dl)) / 0.08);
    if (capB > 0) { ctx.save(); ctx.globalAlpha *= capB; ctx.fillStyle = a.color; ctx.beginPath(); ctx.arc(E[0], E[1], r, 0, 7); ctx.fill(); ctx.restore(); }
    if (el.holdDraw && side === (el.holdHand || 'R')) el.holdDraw(ctx, Wp[0], Wp[1] + 12, lt, t);
    if (V.mascotDebug) V.mascotDebug.push({ side, P: a.P0, E, W: Wp, stick: stick ? [Wp[0] + Math.cos(ang.l) * 190, Wp[1] + Math.sin(ang.l) * 190] : null, moved: Math.abs(du) + Math.abs(dl) > 0.02 });
  }

  // ---------------- placements (like the reference stickman) ----------------
  // hx,hy = where his head centre goes on screen; enter = how he pops in
  const FRAMES = {
    peekR: { hx: 1700, hy: 600, s: 1.32, rot: -0.22, enter: 'right' },
    peekL: { hx: 220, hy: 600, s: 1.32, rot: 0.22, enter: 'left' },
    popBR: { hx: 1620, hy: 650, s: 1.42, rot: -0.04, enter: 'up' },
    popBL: { hx: 300, hy: 650, s: 1.42, rot: 0.04, enter: 'up' },
    popBC: { hx: 960, hy: 650, s: 1.42, rot: 0, enter: 'up' },
    headR: { hx: 1795, hy: 690, s: 1.42, rot: -0.46, enter: 'right' },
    headL: { hx: 125, hy: 690, s: 1.42, rot: 0.46, enter: 'left' },
    headBR: { hx: 1715, hy: 905, s: 1.42, rot: -0.2, enter: 'up' },
    headBL: { hx: 205, hy: 905, s: 1.42, rot: 0.2, enter: 'up' },
  };
  V.MFRAMES = FRAMES;
  function placement(st) {
    const F = FRAMES[st.frame];
    if (!F) return null;
    const s = st.fs || F.s, rot = st.frot !== undefined ? st.frot : F.rot;
    const hx = st.hx !== undefined ? st.hx : F.hx, hy = st.hy !== undefined ? st.hy : F.hy;
    const vx = (HEAD[0] - ORIGIN[0]) * s, vy = (HEAD[1] - ORIGIN[1]) * s;
    const rx = vx * Math.cos(rot) - vy * Math.sin(rot), ry = vx * Math.sin(rot) + vy * Math.cos(rot);
    return { x: hx - rx, y: hy - ry, s, rot };
  }

  V.drawMascot = function (ctx, st, lt, t, el) {
    const cur = st.cur, prev = st.prev, s = st.s;
    let rot = st.rot || 0;
    let jump = 0;
    if ((MAP_POSE[cur.pose] || cur.pose) === 'celebrate') jump = -Math.abs(Math.sin((t - cur.t) * 7)) * 45;
    // pop-in entrance (with a little overshoot) when he first appears
    let dx = 0, dy = 0;
    const enter = el.enter || 'none';
    if (enter !== 'none' && lt < 0.6) {
      const e = 1 - V.ease.back(V.clamp(lt / 0.42));
      if (enter === 'right') dx = e * 700; else if (enter === 'left') dx = -e * 700; else if (enter === 'up') dy = e * 760;
    }
    // idle life: slow sway and breathing bob
    const framed = !!FRAMES[cur.frame];
    rot += Math.sin(t * 1.15 + el.seed) * (framed ? 0.016 : 0.006);
    const bob = Math.sin(t * 2.2 + el.seed) * (framed ? 5 : 1.5);
    const X = st.x + dx, Y = st.y + dy + bob + jump * s;
    ctx.save();
    ctx.translate(X, Y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-ORIGIN[0], -ORIGIN[1]);
    const cr = Math.cos(-rot), sr = Math.sin(-rot);
    const toLocal = (wx, wy) => { const px = wx - X, py = wy - Y; return [(px * cr - py * sr) / s + ORIGIN[0], (px * sr + py * cr) / s + ORIGIN[1]]; };
    ctx.drawImage(V.img.m_body, R.body[0], R.body[1]);           // body, head and legs: original artwork
    const acc = face(ctx, cur.e, t);
    for (const side of ['L', 'R']) {
      const A0 = armAngles(side, prev, t, el, toLocal);
      const A1 = armAngles(side, cur, t, el, toLocal);
      const p = st.p;
      const ang = { u: A0.u + angDiff(A0.u, A1.u) * p, l: A0.l + angDiff(A0.l, A1.l) * p };
      drawArm(ctx, side, ang, el, lt, t, A1.pointing && p > 0.6 && cur.stick !== false);
    }
    accent(ctx, acc, st.since);
    ctx.restore();
  };

  V.M = function (o) {
    return V.E(Object.assign({ in: 'none', x: 1450, y: 1010, s: 0.95 }, o), function (ctx, lt, el, t) {
      V.drawMascot(ctx, V.stateAt(el, t), lt, t, el);
    }, (el, R2, shot) => {
      const idx = V.shots.indexOf(shot);
      const D = (window.MASCOT_DIRECT || {})[idx];
      if (D) {
        const acts = (el.acts || []).concat(D.acts || []);
        Object.assign(el, D, { acts });
        if (D.frame && FRAMES[D.frame] && el.enter === undefined) el.enter = FRAMES[D.frame].enter;
        // longer shots: he moves to another spot partway through
        const dur = shot.end - shot.start;
        const ALT = { peekR: 'headBR', popBR: 'headR', headR: 'popBR', headBR: 'peekR', peekL: 'headBL', popBL: 'headL', headL: 'popBL', headBL: 'peekL' };
        if (D.frame && ALT[D.frame] && dur > 7.5 && D.move !== false) el.acts.push({ at: dur * 0.55, frame: ALT[D.frame], md: 0.55 });
      }
      el.rot0 = el.rot || 0; el.rot = 0;   // rotation is handled inside drawMascot
      V.resolveActs(el, R2);
      for (const st of el._states) {
        if (st.frame === undefined) st.frame = el.frame;
        const P = placement(st);
        if (P) Object.assign(st, P); else st.rot = st.rot !== undefined ? st.rot : el.rot0;
      }
    });
  };
  V.mascotImages = [['m_body', 'assets/mascot/body.png'], ['m_armL_up', 'assets/mascot/armL_up.png'], ['m_armL_lo', 'assets/mascot/armL_lo.png'],
    ['m_armR_up', 'assets/mascot/armR_up.png'], ['m_armR_lo', 'assets/mascot/armR_lo.png'],
    ['m_face_nomouth', 'assets/mascot/face_nomouth.png'], ['m_face_nobrows', 'assets/mascot/face_nobrows.png'], ['m_face_nofeat', 'assets/mascot/face_nofeat.png']];
})();
