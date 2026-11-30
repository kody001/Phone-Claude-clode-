// Shared limb rigging: poses, IK, hands, acts timeline.
(function () {
  const V = window.V;

  // hand targets as [outward, down] fractions of full arm length; 'f' = draw in front, 'e' elbow mode
  V.POSES = {
    idle: { L: [0.13, 0.98], R: [0.12, 0.98] },
    rest: { L: [0.2, 0.95], R: [0.2, 0.95] },
    hips: { L: [0.03, 0.66, 'out'], R: [0.03, 0.66, 'out'] },
    shrug: { L: [0.62, 0.02, 'down'], R: [0.62, 0.02, 'down'] },
    cheer: { L: [0.42, -0.86], R: [0.42, -0.86] },
    fists: { L: [0.3, -0.62, 'out'], R: [0.3, -0.62, 'out'] },
    wave: { L: [0.13, 0.98], R: [0.5, -0.72, 'out'], wave: 'R' },
    think: { L: [0.03, 0.66, 'out'], R: [-0.4, -0.06, 'down'], fR: 1 },
    cross: { L: [-0.5, 0.36, 'down'], R: [-0.5, 0.36, 'down'], fL: 1, fR: 1 },
    facepalm: { L: [0.13, 0.98], R: [-0.28, -0.52, 'down'], fR: 1 },
    scratch: { L: [0.13, 0.98], R: [-0.02, -0.9, 'out'], fR: 1, scratch: 1 },
    panic: { L: [0.02, -0.8, 'out'], R: [0.02, -0.8, 'out'], fL: 1, fR: 1, shake: 1 },
    present: { L: [0.13, 0.98], R: [0.86, 0.12, 'down'] },
    presentL: { L: [0.86, 0.12, 'down'], R: [0.12, 0.98] },
    hold: { L: [0.13, 0.98], R: [0.5, 0.42, 'down'] },
    holdL: { L: [0.5, 0.42, 'down'], R: [0.12, 0.98] },
    holdUp: { L: [0.13, 0.98], R: [0.42, -0.62, 'out'] },
    sign: { L: [0.35, -0.2, 'down'], R: [0.35, -0.2, 'down'] },
    stop: { L: [0.13, 0.98], R: [0.75, -0.25, 'down'] },
    sad: { L: [0.04, 1.0], R: [0.04, 1.0] },
    point: { L: [0.13, 0.98], R: [0.12, 0.98], point: 1 },
    give: { L: [0.13, 0.98], R: [0.8, 0.3, 'down'] },
    giveL: { L: [0.8, 0.3, 'down'], R: [0.12, 0.98] },
    run: { L: [0.4, 0.5], R: [0.4, 0.5], run: 1 },
    celebrate: { L: [0.38, -0.88], R: [0.38, -0.88], jump: 1 },
    count: { L: [0.13, 0.98], R: [0.35, -0.55, 'out'] },
  };

  // two-bone IK; side -1 = screen-left arm. mode: 'out' (elbow outward) | 'down' (elbow lower)
  V.ik = function (S, T, l1, l2, side, mode) {
    let dx = T[0] - S[0], dy = T[1] - S[1];
    let d = Math.hypot(dx, dy);
    const maxd = (l1 + l2) * 0.998, mind = Math.abs(l1 - l2) + 1;
    if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
    if (d < mind) { dx *= mind / (d || 1); dy *= mind / (d || 1); d = mind; }
    const a = Math.atan2(dy, dx);
    const ca = V.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const al = Math.acos(ca);
    const e1 = [S[0] + Math.cos(a + al) * l1, S[1] + Math.sin(a + al) * l1];
    const e2 = [S[0] + Math.cos(a - al) * l1, S[1] + Math.sin(a - al) * l1];
    let E;
    if (mode === 'down') E = e1[1] > e2[1] ? e1 : e2;
    else E = side * e1[0] > side * e2[0] ? e1 : e2;
    return { E, H: [S[0] + dx, S[1] + dy] };
  };

  // smooth noodle limb S->E->H
  V.limb = function (ctx, S, E, H, w, c) {
    const cx = 2 * E[0] - (S[0] + H[0]) / 2, cy = 2 * E[1] - (S[1] + H[1]) / 2;
    const k = 0.55; // soften the bend
    const qx = V.lerp((S[0] + H[0]) / 2, cx, k), qy = V.lerp((S[1] + H[1]) / 2, cy, k);
    ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.quadraticCurveTo(qx, qy, H[0], H[1]);
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();
    return [qx, qy];
  };
  // mitten hand like the mascot (fingers + thumb fork)
  V.hand = function (ctx, from, H, size, side, w, c, style) {
    const ang = Math.atan2(H[1] - from[1], H[0] - from[0]);
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = 'round';
    if (style === 'none') return;
    const f = [H[0] + Math.cos(ang) * size, H[1] + Math.sin(ang) * size];
    const ta = ang - side * 0.75;
    const t = [H[0] + Math.cos(ta) * size * 0.85, H[1] + Math.sin(ta) * size * 0.85];
    ctx.beginPath(); ctx.moveTo(H[0], H[1]); ctx.lineTo(f[0], f[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(H[0] - Math.cos(ang) * size * 0.15, H[1] - Math.sin(ang) * size * 0.15); ctx.lineTo(t[0], t[1]); ctx.stroke();
    return f;
  };

  // acts: [{at, pose, e(expr), tx,ty (point target, world), x,y (move), d, talk, walk, look}]
  // returns interpolated state at time t
  V.resolveActs = function (el, R) {
    const acts = (el.acts || []).map(a => Object.assign({}, a, { t: R.t(a.at, el.t0) }));
    const base = { t: el.t0, pose: el.pose || 'idle', e: el.e || 'smile', tx: el.tx, ty: el.ty, x: el.x, y: el.y, s: el.s || 1, talk: el.talk || 0, walk: el.walk || 0, tilt: el.tilt || 0, stick: el.stick };
    const states = [base];
    let cur = base;
    for (const a of acts.sort((p, q) => p.t - q.t)) {
      const n = Object.assign({}, cur, a);
      states.push(n); cur = n;
    }
    el._states = states;
  };
  V.stateAt = function (el, t) {
    const S = el._states;
    let i = 0;
    while (i + 1 < S.length && S[i + 1].t <= t) i++;
    const cur = S[i], prev = S[Math.max(0, i - 1)];
    const d = cur.d || 0.28;
    const p = i === 0 ? 1 : V.ease.io(V.prog(t, cur.t, d));
    const mv = i === 0 ? 1 : V.ease.io(V.prog(t, cur.t, cur.md || 0.6));
    return {
      cur, prev, p,
      x: V.lerp(prev.x, cur.x, mv), y: V.lerp(prev.y, cur.y, mv), s: V.lerp(prev.s, cur.s, mv),
      tilt: V.lerp(prev.tilt || 0, cur.tilt || 0, p),
      rot: V.lerp(prev.rot || 0, cur.rot || 0, mv),
      moving: i > 0 && mv < 1 && (prev.x !== cur.x || prev.y !== cur.y),
      since: t - cur.t,
    };
  };
  // compute hand target in rig-local coords for pose name
  V.poseHand = function (poseName, which, S, A, tgtLocal, t, seed, table) {
    const P = (table && table[poseName]) || V.POSES[poseName] || V.POSES.idle;
    const side = which === 'L' ? -1 : 1;
    if (P.point && tgtLocal) {
      // choose arm on target side
      const useThis = (tgtLocal[0] < 0 ? 'L' : 'R') === which;
      if (useThis) {
        let dx = tgtLocal[0] - S[0], dy = tgtLocal[1] - S[1];
        let d = Math.hypot(dx, dy) || 1;
        if (table) { // never point (nearly) straight up: keep the arm clear of the head
          const ang = Math.atan2(dy, dx), up = -Math.PI / 2, lim = table.__lim || 0.75;
          const off = ang - up;
          if (dy < 0 && Math.abs(off) < lim) { const a2 = up + side * lim; dx = Math.cos(a2) * d; dy = Math.sin(a2) * d; }
        }
        return { T: [S[0] + (dx / d) * A * 0.97, S[1] + (dy / d) * A * 0.97], mode: 'down', pointing: true, dir: [dx / d, dy / d] };
      }
      const id = (table && table.idle) ? table.idle[which] : [0.13, 0.98];
      return { T: [S[0] + side * id[0] * A, S[1] + id[1] * A], mode: 'out' };
    }
    const h = P[which];
    let ox = h[0], oy = h[1];
    if (P.wave === which) { ox += Math.sin(t * 9 + seed) * 0.12; oy += Math.cos(t * 9 + seed) * 0.05; }
    if (P.scratch && which === 'R') { ox += Math.sin(t * 22) * 0.04; }
    if (P.shake) { ox += Math.sin(t * 30 + (which === 'L' ? 1 : 0)) * 0.02; }
    if (P.run) { const ph = Math.sin(t * 11 + (which === 'L' ? 0 : Math.PI)); ox = 0.3 + ph * 0.2; oy = 0.55 - Math.abs(ph) * 0.15; }
    return { T: [S[0] + side * ox * A, S[1] + oy * A], mode: h[2] || 'out', front: !!P['f' + which] };
  };
  V.lerpPt = (a, b, p) => [V.lerp(a[0], b[0], p), V.lerp(a[1], b[1], p)];
})();
