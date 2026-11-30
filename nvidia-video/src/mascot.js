// The channel mascot (uploaded artwork, unchanged) with rigged limbs + expressions.
(function () {
  const V = window.V;
  const RIG = {
    origin: [700, 765], neck: [700, 396], sL: [613, 418], sR: [788, 418], hL: [664, 628], hR: [733, 628],
    l1: 108, l2: 121, legA: 62, legB: 62, lw: 7.5, line: '#0d1424',
    head: [585, 110], torso: [585, 375],
    eyeL: [659, 272], eyeR: [731, 272], mouth: [698, 347],
    brow: '#5a3820', lip: '#3b1d14', skin: '#e8b694',
  };
  V.MRIG = RIG;
  const EXPR = { // [head variant, brows, mouth, eyes, extra]
    smile: ['head'], talk: ['head_nomouth', null, 'talk'], neutral: ['head_nomouth', null, 'flat'],
    happy: ['head_nomouth', null, 'D'], elated: ['head_nofeat', 'raised', 'D', 'happy', 'sparkle'],
    sad: ['head_nofeat', 'worried', 'frown', null, 'tear'], worried: ['head_nofeat', 'worried', 'wavy', null, 'sweat'],
    surprised: ['head_nofeat', 'raised', 'O', null, 'excl'], shocked: ['head_nofeat', 'raised', 'big', 'wide', 'excl'],
    angry: ['head_nofeat', 'angry', 'grit'], determined: ['head_nofeat', 'angry', 'firm'],
    confused: ['head_nofeat', 'confused', 'wavy', null, 'quest'], smug: ['head_nobrows', 'smug'],
    amused: ['head_nobrows', 'smug', null, 'happy'], low: ['head_nofeat', 'low', 'flat'],
    fear: ['head_nofeat', 'worried', 'scream', 'wide', 'sweat'], frown: ['head_nofeat', 'low', 'frown'],
    thinking: ['head_nofeat', 'confused', 'smirk'], unimpressed: ['head_nofeat', 'low', 'flat', 'half'],
    talkHappy: ['head_nomouth', 'raised', 'talk'], talkSerious: ['head_nofeat', 'low', 'talk'],
  };
  V.MEXPR = EXPR;

  function brows(ctx, kind, p) {
    // base geometry (inner end / ctrl / outer end), offsets by kind
    const off = { raised: [-10, -10], angry: [8, -3], worried: [-9, 5], low: [3, 3], confused: null, smug: null }[kind] || [0, 0];
    const draw = (o, i, c, dyIn, dyOut) => {
      ctx.beginPath();
      ctx.moveTo(o[0], o[1] + dyOut);
      ctx.quadraticCurveTo(c[0], c[1] + (dyIn + dyOut) / 2 - (kind === 'raised' ? 4 : 0), i[0], i[1] + dyIn);
      ctx.lineWidth = 6.5; ctx.strokeStyle = RIG.brow; ctx.lineCap = 'round'; ctx.stroke();
    };
    let L = off, Rr = off;
    if (kind === 'confused') { L = [-12, -12]; Rr = [6, 0]; }
    if (kind === 'smug') { L = [0, 0]; Rr = [-12, -9]; }
    L = [L[0] * p, L[1] * p]; Rr = [Rr[0] * p, Rr[1] * p];
    draw([632, 258], [676, 252], [651, 243], L[0], L[1]);
    draw([761, 258], [715, 252], [740, 243], Rr[0], Rr[1]);
  }
  function mouth(ctx, kind, env, t) {
    const [mx, my] = RIG.mouth;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = RIG.lip; ctx.lineWidth = 4.5;
    const dark = '#5a1717';
    if (kind === 'flat') { ctx.beginPath(); ctx.moveTo(mx - 25, my); ctx.quadraticCurveTo(mx, my + 1.5, mx + 25, my - 1); ctx.stroke(); }
    else if (kind === 'firm') { ctx.beginPath(); ctx.moveTo(mx - 24, my + 2); ctx.quadraticCurveTo(mx, my - 3, mx + 24, my + 2); ctx.stroke(); }
    else if (kind === 'frown') { ctx.beginPath(); ctx.moveTo(mx - 27, my + 9); ctx.quadraticCurveTo(mx, my - 11, mx + 27, my + 9); ctx.stroke(); }
    else if (kind === 'smirk') { ctx.beginPath(); ctx.moveTo(mx - 24, my + 3); ctx.quadraticCurveTo(mx + 4, my + 6, mx + 28, my - 8); ctx.stroke(); }
    else if (kind === 'wavy') {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const x = mx - 26 + i * 2.6; const y = my + 2 + Math.sin(i * 0.9 + t * 3) * 3.2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    } else if (kind === 'O') {
      ctx.beginPath(); ctx.ellipse(mx, my + 4, 11, 14, 0, 0, 7); ctx.fillStyle = dark; ctx.fill(); ctx.stroke();
    } else if (kind === 'big' || kind === 'scream') {
      const ry = kind === 'big' ? 22 : 19, rx = kind === 'big' ? 17 : 22;
      ctx.beginPath(); ctx.ellipse(mx, my + 7, rx, ry, 0, 0, 7); ctx.fillStyle = dark; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#e07a7a'; ctx.beginPath(); ctx.ellipse(mx, my + 7 + ry * 0.85, rx * 0.8, ry * 0.45, 0, 0, 7); ctx.fill();
      if (kind === 'scream') { ctx.fillStyle = '#fff'; ctx.fillRect(mx - rx, my + 7 - ry, rx * 2, ry * 0.45); }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(mx, my + 7, rx, ry, 0, 0, 7); ctx.stroke();
    } else if (kind === 'D') {
      ctx.beginPath(); ctx.moveTo(mx - 34, my - 6); ctx.quadraticCurveTo(mx, my - 2, mx + 34, my - 8);
      ctx.quadraticCurveTo(mx + 8, my + 34, mx - 34, my - 6); ctx.closePath();
      ctx.fillStyle = dark; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 40, my - 12, 80, 13); ctx.fillStyle = '#e07a7a'; ctx.beginPath(); ctx.ellipse(mx, my + 22, 18, 9, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.stroke();
    } else if (kind === 'grit') {
      V.rrect(ctx, mx - 26, my - 7, 52, 17, 6, { fill: '#fff', c: RIG.lip, w: 4 });
      ctx.beginPath(); ctx.moveTo(mx - 24, my + 1.5); ctx.lineTo(mx + 24, my + 1.5); ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(mx + i * 9, my - 6); ctx.lineTo(mx + i * 9, my + 9); ctx.stroke(); }
    } else if (kind === 'talk') {
      const o = V.clamp(env);
      if (o < 0.08) { ctx.beginPath(); ctx.moveTo(mx - 24, my - 1); ctx.quadraticCurveTo(mx, my + 5, mx + 24, my - 2); ctx.stroke(); }
      else {
        const rx = 15 + o * 7, ry = 3 + o * 13;
        ctx.beginPath(); ctx.ellipse(mx, my + 3, rx, ry, 0, 0, 7); ctx.fillStyle = dark; ctx.fill();
        if (ry > 8) { ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - rx, my + 3 - ry, rx * 2, 5); ctx.restore(); }
        ctx.beginPath(); ctx.ellipse(mx, my + 3, rx, ry, 0, 0, 7); ctx.stroke();
      }
    }
  }
  function skinPatch(ctx, x, y, rx, ry) {
    ctx.save(); ctx.filter = 'blur(1.5px)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = RIG.skin; ctx.fill(); ctx.restore();
  }
  function eyes(ctx, kind, blink) {
    const E = [RIG.eyeL, RIG.eyeR];
    if (kind === 'wide') {
      for (const [x, y] of E) {
        ctx.beginPath(); ctx.ellipse(x + 1, y, 20, 15, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#2a1a12'; ctx.stroke();
        ctx.beginPath(); ctx.arc(x + 1, y + 1, 5.5, 0, 7); ctx.fillStyle = '#111'; ctx.fill();
      }
    }
    if (kind === 'happy' || blink) {
      for (const [x, y] of E) {
        skinPatch(ctx, x + 1, y, 23, 13);
        ctx.beginPath();
        if (kind === 'happy') { ctx.moveTo(x - 15, y + 5); ctx.quadraticCurveTo(x, y - 9, x + 16, y + 5); }
        else { ctx.moveTo(x - 16, y + 1); ctx.quadraticCurveTo(x, y + 7, x + 16, y + 1); }
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#2a1a12'; ctx.lineCap = 'round'; ctx.stroke();
      }
    } else if (kind === 'half') {
      for (const [x, y] of E) {
        ctx.save(); ctx.beginPath(); ctx.rect(x - 24, y - 16, 48, 13); ctx.clip(); skinPatch(ctx, x + 1, y - 3, 23, 12); ctx.restore();
        ctx.beginPath(); ctx.moveTo(x - 17, y - 3); ctx.lineTo(x + 17, y - 3); ctx.lineWidth = 3.5; ctx.strokeStyle = '#2a1a12'; ctx.stroke();
      }
    }
  }
  function extra(ctx, kind, lt) {
    if (kind === 'sweat') {
      const y = 228 + (lt * 25) % 30;
      ctx.beginPath(); ctx.moveTo(785, y - 18); ctx.quadraticCurveTo(796, y, 785, y + 6); ctx.quadraticCurveTo(774, y, 785, y - 18);
      ctx.fillStyle = '#7cc8f5'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1d5f8c'; ctx.stroke();
    } else if (kind === 'tear') {
      const y = 292 + (lt * 30) % 40;
      ctx.beginPath(); ctx.moveTo(668, y - 12); ctx.quadraticCurveTo(676, y, 668, y + 5); ctx.quadraticCurveTo(660, y, 668, y - 12);
      ctx.fillStyle = '#7cc8f5'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1d5f8c'; ctx.stroke();
    } else if (kind === 'excl') {
      const s = V.ease.back(V.clamp(lt / 0.3));
      ctx.save(); ctx.translate(835, 150); ctx.scale(s, s); ctx.rotate(0.18);
      V.txt(ctx, '!', 0, 0, { size: 110, font: V.F.bold, weight: 700, c: V.C.red, stroke: '#fff', sw: 10 }); ctx.restore();
    } else if (kind === 'quest') {
      const s = V.ease.back(V.clamp(lt / 0.3));
      ctx.save(); ctx.translate(840, 150); ctx.scale(s, s); ctx.rotate(0.15 + Math.sin(lt * 3) * 0.06);
      V.txt(ctx, '?', 0, 0, { size: 110, font: V.F.bold, weight: 700, c: V.C.blue, stroke: '#fff', sw: 10 }); ctx.restore();
    } else if (kind === 'sparkle') {
      for (let i = 0; i < 3; i++) {
        const a = lt * 2 + i * 2.1, x = 700 + Math.cos(a) * 150, y = 210 + Math.sin(a) * 120;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = V.C.gold;
        ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 6 : 18; ctx.lineTo(Math.cos(k * Math.PI / 4) * r, Math.sin(k * Math.PI / 4) * r); } ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
  }

  V.drawMascot = function (ctx, st, lt, t, el) {
    const cur = st.cur, prev = st.prev;
    const s = st.s;
    const breath = Math.sin(t * 2.3 + el.seed) * 1.6;
    let jump = 0;
    if (cur.pose === 'celebrate') jump = -Math.abs(Math.sin((t - cur.t) * 7)) * 45;
    ctx.save();
    ctx.translate(st.x, st.y + jump * s);
    ctx.scale(s, s);
    ctx.translate(-RIG.origin[0], -RIG.origin[1]);
    const toLocal = (wx, wy) => [(wx - st.x) / s + RIG.origin[0], (wy - st.y) / s + RIG.origin[1]];
    // ---- legs
    const walking = st.moving || cur.walk;
    const ph = t * 9;
    const legs = [[RIG.hL, [657, 752], -1], [RIG.hR, [739, 752], 1]];
    ctx.strokeStyle = RIG.line; ctx.lineWidth = RIG.lw; ctx.lineCap = 'round';
    legs.forEach(([H, F, side], i) => {
      let fx = F[0], fy = F[1];
      if (walking) { const q = Math.sin(ph + i * Math.PI); fx += q * 26; fy -= Math.max(0, Math.cos(ph + i * Math.PI)) * 22; }
      if (jump < -5) { fy -= 14; fx -= side * 6; }
      const k = V.ik(H, [fx, fy], RIG.legA, RIG.legB, side, 'out');
      V.limb(ctx, [H[0], H[1]], k.E, k.H, RIG.lw, RIG.line);
      ctx.beginPath(); ctx.moveTo(k.H[0], k.H[1]); ctx.lineTo(k.H[0] + side * 30, k.H[1] + 6); ctx.lineWidth = RIG.lw + 1; ctx.stroke(); ctx.lineWidth = RIG.lw;
    });
    // ---- torso
    ctx.drawImage(V.img.m_torso, RIG.torso[0], RIG.torso[1] + breath * 0.5);
    // ---- arms
    const sh = { L: [RIG.sL[0], RIG.sL[1] + breath * 0.5], R: [RIG.sR[0], RIG.sR[1] + breath * 0.5] };
    const A = RIG.l1 + RIG.l2;
    const tgt = (st2) => (st2.tx !== undefined ? toLocal(st2.tx, st2.ty) : null);
    const arms = {};
    for (const w of ['L', 'R']) {
      const a = V.poseHand(prev.pose, w, sh[w], A, tgt(prev), t, el.seed);
      const b = V.poseHand(cur.pose, w, sh[w], A, tgt(cur), t, el.seed);
      const T = V.lerpPt(a.T, b.T, st.p);
      const k = V.ik(sh[w], T, RIG.l1, RIG.l2, w === 'L' ? -1 : 1, st.p > 0.5 ? b.mode : a.mode);
      arms[w] = { k, front: st.p > 0.5 ? b.front : a.front, pointing: b.pointing && st.p > 0.6, dir: b.dir };
    }
    const drawArm = (w) => {
      const { k, pointing, dir, front } = arms[w];
      if (front) V.limb(ctx, sh[w], k.E, k.H, RIG.lw + 7, '#ffffff');
      const q = V.limb(ctx, sh[w], k.E, k.H, RIG.lw, RIG.line);
      if (pointing && cur.stick !== false) {
        ctx.beginPath(); ctx.moveTo(k.H[0] - dir[0] * 12, k.H[1] - dir[1] * 12); ctx.lineTo(k.H[0] + dir[0] * 175, k.H[1] + dir[1] * 175);
        ctx.lineWidth = 5.5; ctx.strokeStyle = '#6b4220'; ctx.stroke();
      }
      V.hand(ctx, q, k.H, 13, w === 'L' ? -1 : 1, RIG.lw, RIG.line);
      if (el.holdDraw && w === (el.holdHand || 'R')) el.holdDraw(ctx, k.H[0], k.H[1], lt, t);
    };
    for (const w of ['L', 'R']) if (!arms[w].front) drawArm(w);
    // ---- head
    const ex = EXPR[cur.e] || EXPR.smile;
    ctx.save();
    ctx.translate(RIG.neck[0], RIG.neck[1] + breath);
    let tilt = st.tilt + (cur.pose === 'panic' ? Math.sin(t * 25) * 0.03 : 0);
    if (cur.e === 'talk' || cur.e === 'talkHappy' || cur.e === 'talkSerious') tilt += Math.sin(t * 3.1) * 0.015;
    ctx.rotate(tilt);
    ctx.translate(-RIG.neck[0], -RIG.neck[1]);
    ctx.drawImage(V.img['m_' + ex[0]], RIG.head[0], RIG.head[1]);
    const fi = Math.floor(t * 60);
    const env = window.ENVELOPE ? (ENVELOPE[fi] || 0) : 0;
    const bt = (t + el.seed * 0.37) % 4.1;
    const blink = bt < 0.13 && ex[3] !== 'wide' && ex[3] !== 'happy';
    if (ex[1]) brows(ctx, ex[1], 1);
    if (ex[2]) mouth(ctx, ex[2], env, t);
    eyes(ctx, ex[3], blink);
    if (ex[4]) extra(ctx, ex[4], st.since);
    ctx.restore();
    for (const w of ['L', 'R']) if (arms[w].front) drawArm(w);
    ctx.restore();
  };

  // element factory
  V.M = function (o) {
    return V.E(Object.assign({ in: 'none', x: 1450, y: 1010, s: 0.95 }, o), function (ctx, lt, el, t) {
      const st = V.stateAt(el, t);
      V.drawMascot(ctx, st, lt, t, el);
    }, (el, R) => V.resolveActs(el, R));
  };
  V.mascotImages = [
    ['m_torso', 'assets/mascot/torso.png'], ['m_head', 'assets/mascot/head.png'], ['m_head_nomouth', 'assets/mascot/head_nomouth.png'],
    ['m_head_nobrows', 'assets/mascot/head_nobrows.png'], ['m_head_nofeat', 'assets/mascot/head_nofeat.png'],
    ['m_head_noeyes', 'assets/mascot/head_noeyes.png'], ['m_head_blank', 'assets/mascot/head_blank.png'],
  ];
})();
