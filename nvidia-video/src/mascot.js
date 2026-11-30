// The channel mascot: the uploaded artwork itself (body/head/legs untouched).
// Only his ORIGINAL arms (cut out with his hands) are rotated at the shoulder and elbow,
// so the arms always stay joined to his body and his face is never redrawn.
(function () {
  const V = window.V;
  const R = window.MASCOT_RIG;
  const ORIGIN = [698, 765];          // ground point between the feet (rig space = original image pixels)
  const CENTER_X = 698;               // body centre, used to choose which arm points
  const arm = {};
  for (const s of ['L', 'R']) {
    const a = R[s];
    const l1 = Math.hypot(a.E0[0] - a.P0[0], a.E0[1] - a.P0[1]);
    const l2 = Math.hypot(a.W0[0] - a.E0[0], a.W0[1] - a.E0[1]);
    arm[s] = Object.assign({}, a, { l1, l2, A: l1 + l2,
      t1: Math.atan2(a.E0[1] - a.P0[1], a.E0[0] - a.P0[0]), t2: Math.atan2(a.W0[1] - a.E0[1], a.W0[0] - a.E0[0]) });
  }
  V.MRIG = { origin: ORIGIN, arm };
  // facial "expressions" are shown only with symbols beside his head (never drawn on his face)
  const ACCENT = { surprised: 'excl', shocked: 'excl', fear: 'excl+sweat', worried: 'sweat', confused: 'quest', thinking: 'quest', elated: 'sparkle' };
  const MAP_POSE = { cross: 'hips', think: 'holdUp', facepalm: 'shrug', scratch: 'mscratch', panic: 'mpanic' };
  // extra mascot-only poses (hand targets as fractions of arm length from the shoulder joint)
  const LOCAL = {
    mscratch: { L: [0.13, 0.98], R: [0.3, -0.84, 'out'], scratch: 1 },
    mpanic: { L: [0.26, -0.84, 'out'], R: [0.26, -0.84, 'out'] },
  };
  const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  // angles (upper, lower) for one arm in a given state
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
      const d = Math.atan2(T[1] - a.P0[1], T[0] - a.P0[0]);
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
    // upper arm (original pixels)
    ctx.save(); ctx.translate(a.P0[0], a.P0[1]); ctx.rotate(du); ctx.translate(-a.P0[0], -a.P0[1]);
    ctx.drawImage(V.img['m_arm' + side + '_up'], a.up[0], a.up[1]); ctx.restore();
    // joints: round caps in the arm's own colour, only once the arm has moved (idle stays pixel-exact)
    const r = a.width / 2 - 0.5;
    const capA = V.clamp(Math.abs(du) / 0.08);
    if (capA > 0) { ctx.save(); ctx.globalAlpha *= capA; ctx.fillStyle = a.color; ctx.beginPath(); ctx.arc(a.P0[0], a.P0[1] + 1, r, 0, 7); ctx.fill(); ctx.restore(); }
    if (stick) { // pointer stick held in the hand, drawn under the hand
      const dx = Math.cos(ang.l), dy = Math.sin(ang.l);
      ctx.beginPath(); ctx.moveTo(Wp[0] - dx * 10, Wp[1] - dy * 10); ctx.lineTo(Wp[0] + dx * 190, Wp[1] + dy * 190);
      ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#6b4220'; ctx.stroke();
    }
    // forearm + hand (original pixels)
    ctx.save(); ctx.translate(E[0], E[1]); ctx.rotate(dl); ctx.translate(-a.E0[0], -a.E0[1]);
    ctx.drawImage(V.img['m_arm' + side + '_lo'], a.lo[0], a.lo[1]); ctx.restore();
    const capB = V.clamp((Math.abs(du) + Math.abs(dl)) / 0.08);
    if (capB > 0) { ctx.save(); ctx.globalAlpha *= capB; ctx.fillStyle = a.color; ctx.beginPath(); ctx.arc(E[0], E[1], r, 0, 7); ctx.fill(); ctx.restore(); }
    if (el.holdDraw && side === (el.holdHand || 'R')) el.holdDraw(ctx, Wp[0], Wp[1] + 12, lt, t);
    if (V.mascotDebug) V.mascotDebug.push({ side, P: a.P0, E, W: Wp, stick: stick ? [Wp[0] + Math.cos(ang.l) * 190, Wp[1] + Math.sin(ang.l) * 190] : null, moved: Math.abs(du) + Math.abs(dl) > 0.02 });
  }
  function accent(ctx, kind, lt) {
    if (!kind) return;
    for (const k of kind.split('+')) {
      if (k === 'excl' || k === 'quest') {
        const s = V.ease.back(V.clamp(lt / 0.3));
        ctx.save(); ctx.translate(865, 150); ctx.scale(s, s); ctx.rotate(0.15 + (k === 'quest' ? Math.sin(lt * 3) * 0.06 : 0));
        V.txt(ctx, k === 'excl' ? '!' : '?', 0, 0, { size: 110, font: V.F.bold, weight: 700, c: k === 'excl' ? V.C.red : V.C.blue, stroke: '#fff', sw: 10 });
        ctx.restore();
      } else if (k === 'sweat') {
        const y = 230 + (lt * 25) % 30;
        ctx.beginPath(); ctx.moveTo(850, y - 18); ctx.quadraticCurveTo(861, y, 850, y + 6); ctx.quadraticCurveTo(839, y, 850, y - 18);
        ctx.fillStyle = '#7cc8f5'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1d5f8c'; ctx.stroke();
      } else if (k === 'sparkle') {
        for (let i = 0; i < 4; i++) {
          const ang = Math.PI * (1.08 + i * 0.28) + Math.sin(lt * 2 + i) * 0.05;
          const x = 698 + Math.cos(ang) * 190, y = 250 + Math.sin(ang) * 175;
          ctx.save(); ctx.translate(x, y); ctx.rotate(lt * 2 + i); ctx.fillStyle = V.C.gold;
          ctx.beginPath(); for (let q = 0; q < 8; q++) { const rr = q % 2 ? 6 : 18; ctx.lineTo(Math.cos(q * Math.PI / 4) * rr, Math.sin(q * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
        }
      }
    }
  }
  V.drawMascot = function (ctx, st, lt, t, el) {
    const cur = st.cur, prev = st.prev, s = st.s;
    let jump = 0;
    if ((MAP_POSE[cur.pose] || cur.pose) === 'celebrate') jump = -Math.abs(Math.sin((t - cur.t) * 7)) * 45;
    ctx.save();
    ctx.translate(st.x, st.y + jump * s);
    ctx.scale(s, s);
    ctx.translate(-ORIGIN[0], -ORIGIN[1]);
    const toLocal = (wx, wy) => [(wx - st.x) / s + ORIGIN[0], (wy - st.y) / s + ORIGIN[1]];
    ctx.drawImage(V.img.m_body, R.body[0], R.body[1]);           // body, head and legs: original artwork
    for (const side of ['L', 'R']) {
      const A0 = armAngles(side, prev, t, el, toLocal);
      const A1 = armAngles(side, cur, t, el, toLocal);
      const p = st.p;
      const ang = { u: A0.u + angDiff(A0.u, A1.u) * p, l: A0.l + angDiff(A0.l, A1.l) * p };
      const stick = A1.pointing && p > 0.6 && cur.stick !== false;
      drawArm(ctx, side, ang, el, lt, t, stick);
    }
    accent(ctx, ACCENT[cur.e], st.since);
    ctx.restore();
  };
  V.M = function (o) {
    return V.E(Object.assign({ in: 'none', x: 1450, y: 1010, s: 0.95 }, o), function (ctx, lt, el, t) {
      V.drawMascot(ctx, V.stateAt(el, t), lt, t, el);
    }, (el, R2) => V.resolveActs(el, R2));
  };
  V.mascotImages = [['m_body', 'assets/mascot/body.png'], ['m_armL_up', 'assets/mascot/armL_up.png'], ['m_armL_lo', 'assets/mascot/armL_lo.png'],
    ['m_armR_up', 'assets/mascot/armR_up.png'], ['m_armR_lo', 'assets/mascot/armR_lo.png']];
})();
