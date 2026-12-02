// Timeline engine: shots are anchored to words in the voiceover (from the forced alignment), elements animate in at
// spoken words, and renderFrame(t) draws any moment deterministically.
'use strict';
const Scene = (() => {
  const WORDS = window.WORDS;
  const norm = s => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'$%]/g, '');
  const WN = WORDS.map(w => norm(w.text));
  const errors = [];

  function find(phrase, from = 0) {
    const toks = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    for (let i = Math.max(0, from); i < WN.length; i++) {
      let ok = true; for (let k = 0; k < toks.length; k++) if (WN[i + k] !== toks[k]) { ok = false; break; }
      if (ok) return i;
    }
    return -1;
  }

  const shots = [];
  let cursor = 0;
  // shot(anchorPhrase, elements, opts)
  function shot(anchor, els, opts = {}) {
    let idx = typeof anchor === 'number' ? anchor : find(anchor, cursor);
    if (idx < 0) { errors.push('shot anchor not found: ' + anchor + ' (after word ' + cursor + ' "' + WORDS[cursor].text + '")'); idx = cursor; }
    cursor = idx;
    const start = idx === 0 ? 0 : Math.max(0, WORDS[idx].start - (opts.lead ?? 0.08));
    const sh = { anchor, idx, start, els: [], opts };
    // resolve element times
    for (const e of els.flat()) {
      if (!e) continue;
      e.t0 = resolve(e.at, idx, start);
      if (e.until !== undefined) e.t1 = resolve(e.until, idx, start);
      if (e.seq) e.seq = e.seq.map(([at, v]) => [resolve(at, idx, start), v]);
      if (e.hl) e.hl = e.hl.map(h => ({ ...h, ta: resolve(h.at, idx, start), tb: h.to !== undefined ? resolveEnd(h.to, idx) : null }));
      sh.els.push(e);
    }
    shots.push(sh);
    return sh;
  }
  function resolve(at, idx, start) {
    if (at === undefined || at === null) return start;
    if (typeof at === 'number') return start + at;
    const m = String(at).match(/^(.*?)([+-]\d*\.?\d+)?$/);
    const phrase = m[1].trim(), off = m[2] ? parseFloat(m[2]) : 0;
    const i = find(phrase, idx);
    if (i < 0) { errors.push('at not found: "' + at + '" in shot at word ' + idx + ' "' + WORDS[idx].text + '"'); return start; }
    return WORDS[i].start + off;
  }
  // end of the last word of a phrase
  function resolveEnd(phrase, idx) {
    if (typeof phrase === 'number') return phrase;
    const toks = String(phrase).split(/\s+/).filter(Boolean);
    const i = find(phrase, idx);
    if (i < 0) { errors.push('to not found: ' + phrase); return WORDS[idx].end + 2; }
    return WORDS[i + toks.length - 1].end;
  }
  function finalize(total) {
    for (let i = 0; i < shots.length; i++) shots[i].end = i + 1 < shots.length ? shots[i + 1].start : total;
    for (const sh of shots) for (const e of sh.els) if (e.hl) for (const h of e.hl) if (h.tb === null) h.tb = h.ta + (h.dur || 1.6);
  }

  // ---------- element constructors
  const enterFx = (e, t, ctx) => {
    const type = e.enter || 'pop'; const dur = e.edur || (type === 'pop' ? 0.38 : 0.5);
    const p = prog(t, e.t0, dur);
    let dx = 0, dy = 0, sc = 1, al = 1;
    switch (type) {
      case 'pop': sc = ease.back(p) * 0.92 + 0.08 * p; al = clamp(p * 4); break;
      case 'fade': al = ease.out(p); break;
      case 'left': dx = -(1 - ease.out(p)) * (e.dist || 1100); break;
      case 'right': dx = (1 - ease.out(p)) * (e.dist || 1100); break;
      case 'bottom': dy = (1 - ease.out(p)) * (e.dist || 800); break;
      case 'top': dy = -(1 - ease.out(p)) * (e.dist || 800); break;
      case 'drop': dy = -(1 - ease.elastic(p)) * 500; al = clamp(p * 5); break;
      case 'grow': sc = ease.out(p); break;
      case 'none': break;
    }
    return { dx, dy, sc, al, p };
  };
  function base(o) { return Object.assign({ x: W / 2, y: H / 2, s: 1, rot: 0, z: 0 }, o); }

  function drawEl(ctx, e, t) {
    if (t < e.t0 - 1e-6) return;
    if (e.t1 !== undefined && t >= e.t1) return;
    const fx = enterFx(e, t, ctx);
    ctx.save();
    ctx.globalAlpha *= fx.al * (e.alpha ?? 1);
    let x = e.x + fx.dx, y = e.y + fx.dy;
    if (e.move) { const mp = ease.inOut(prog(t, resolveMaybe(e.move.at, e), e.move.dur || 1)); x = lerp(x, e.move.x ?? e.x, mp); y = lerp(y, e.move.y ?? e.y, mp); }
    if (e.bob) y += Math.sin((t - e.t0) * (e.bobSpeed || 2.4)) * e.bob;
    if (e.float) { x += Math.sin(t * 0.9 + e.x) * e.float; y += Math.cos(t * 1.1 + e.y) * e.float; }
    ctx.translate(x, y);
    let rot = e.rot || 0; if (e.spin) rot += (t - e.t0) * e.spin; if (e.wiggle) rot += Math.sin(t * 8) * e.wiggle;
    ctx.rotate(rot);
    const pulse = e.pulse ? 1 + Math.sin((t - e.t0) * 6) * e.pulse : 1;
    let gs = 1; if (e.growTo) gs = lerp(1, e.growTo, ease.inOut(prog(t, e.t0 + (e.growAt || 0), e.growDur || 1.2)));
    ctx.scale(fx.sc * pulse * gs, fx.sc * pulse * gs);
    e.render(ctx, t, fx.p);
    ctx.restore();
  }
  function resolveMaybe(at, e) { return typeof at === 'number' ? e.t0 + at : (at ?? e.t0); }

  // Mascot (the channel character). seq: [[at, {pose, expr, stick}], ...]
  function M(o = {}) {
    const e = base({ x: 1500, y: H + 4, s: 1.05, enter: 'right', ...o });
    e.render = (ctx, t) => {
      let pose = e.pose || 'idle', expr = e.expr || 'neutral', prevPose, blend = 1, stick = e.stick, poseT = e.t0;
      if (e.seq) for (const [ts, v] of e.seq) if (t >= ts) { if (v.pose !== undefined) { prevPose = pose; pose = v.pose; poseT = ts; } if (v.expr) expr = v.expr; if (v.stick !== undefined) stick = v.stick; }
      blend = ease.inOut(prog(t, poseT, 0.28));
      const resolvePose = p => (p && p.pointAt) ? Mascot.pointAt({ x: e.x, y: e.y, s: e.s }, p.side || 'R', p.pointAt[0], p.pointAt[1], p.reach || 1) : p;
      // drawn in local space (element translate already applied) -> pass x=0,y=0 but keep pointing maths in world space
      Mascot.draw(ctx, t, { x: 0, y: 0, s: e.s, pose: resolvePose(pose), prevPose: prevPose === undefined ? undefined : resolvePose(prevPose), blendFn: () => blend, expr, lean: e.lean, seed: e.seed || 3, stick: stick ? [stick[0] - e.x, stick[1] - e.y] : null, stickSide: e.stickSide, stickLen: e.stickLen });
    };
    return e;
  }
  // Stick character. seq: [[at, {pose, face, legs}], ...]
  function C(who, o = {}) {
    const e = base({ who, y: H - 40, s: 1, enter: 'pop', ...o });
    e.render = (ctx, t) => {
      let pose = e.pose || 'idle', face = e.face || 'neutral', legs = e.legs, held = e.held;
      if (e.seq) for (const [ts, v] of e.seq) if (t >= ts) { if (v.pose) pose = v.pose; if (v.face) face = v.face; if (v.legs !== undefined) legs = v.legs; if (v.held !== undefined) held = v.held; }
      let dx = 0; if (e.walk) { dx = (t - e.t0) * e.walk; }
      ctx.translate(dx, 0);
      Stick.draw(ctx, t, { who: e.who, x: 0, y: 0, s: e.s, pose, face, legs, flip: e.flip, held, heldOpts: e.heldOpts, heldScale: e.heldScale, seed: e.seed, headTilt: e.headTilt });
    };
    return e;
  }
  function PR(name, o = {}) { const e = base({ enter: 'pop', ...o }); e.render = (ctx, t, p) => { ctx.scale(e.s, e.s); Props.draw(ctx, name, t, typeof e.opts === 'function' ? e.opts(t) : (e.opts || {})); }; return e; }
  function TX(text, o = {}) {
    const e = base({ enter: o.write ? 'none' : 'pop', size: 70, col: INK, ...o }); e.y = Math.min(e.y, 900);
    e.render = (ctx, t) => { const str = typeof text === 'function' ? text(t) : text; if (e.write) hTextP(ctx, str, 0, 0, prog(t, e.t0, e.wdur || 0.6), e); else hText(ctx, str, 0, 0, e); };
    return e;
  }
  function FN(fn, o = {}) { const e = base({ enter: 'none', x: 0, y: 0, ...o }); e.render = (ctx, t, p) => fn(ctx, t, p, e); return e; }
  function ARW(a, b, o = {}) { const e = base({ enter: 'none', x: 0, y: 0, ...o }); e.render = (ctx, t) => hArrowP(ctx, a, b, ease.out(prog(t, e.t0, e.dur || 0.45)), e); return e; }
  function LOOP(cx, cy, rx, ry, o = {}) { const e = base({ enter: 'none', x: 0, y: 0, ...o }); e.render = (ctx, t) => hLoop(ctx, cx, cy, rx, ry, ease.out(prog(t, e.t0, e.dur || 0.55)), e); return e; }
  function COUNT(from, to, fmt, o = {}) {
    const e = base({ enter: 'pop', size: 120, col: INK, font: FONT_MARK, ...o });
    e.render = (ctx, t) => { const p = ease.out(prog(t, e.t0 + (e.delay || 0), e.dur || 1.2)); hText(ctx, fmt(lerp(from, to, p)), 0, 0, e); };
    return e;
  }

  // Article screenshot with animated highlighter. hl: [{i (quote index), at, to (phrase whose end finishes the sweep) | dur, col}]
  // cam: {z0, z1, f0:[fx,fy] (fraction of image), f1:[..]} ; box: [w,h] display box
  const HL = { yellow: '#ffe600', pink: '#ff7ad9', green: '#5ef08c', cyan: '#6fe3ff', orange: '#ffad33' };
  function DOC(key, o = {}) {
    const e = base({ enter: 'fade', edur: 0.25, box: [1560, 860], ...o, key });
    const cap = window.SHOTS[key];
    if (!cap) { errors.push('missing doc ' + key); }
    e.render = (ctx, t) => {
      const im = IMG['shot_' + key]; if (!im || !cap) return;
      const k = cap.dsf, iw = cap.w * k, ih = cap.h * k;
      const fit = Math.min(e.box[0] / iw, e.box[1] / ih);
      // camera: focus on first highlight by default
      let fFocus = [0.5, 0.5];
      const hi = e.hl && e.hl.length ? cap.highlights[e.hl[0].i || 0] : null;
      if (hi && hi.rects.length) { const r0 = hi.rects[0], r1 = hi.rects[hi.rects.length - 1]; fFocus = [clamp((Math.min(r0[0], r1[0]) + Math.max(r0[0] + r0[2], r1[0] + r1[2])) / 2 / cap.w, 0.3, 0.7), ((r0[1] + r1[1] + r1[3]) / 2) / cap.h]; }
      const cam = e.cam || {};
      const z0 = cam.z0 ?? 1.0, z1 = cam.z1 ?? 1.35;
      const f0 = cam.f0 || [0.5, lerp(0.5, fFocus[1], 0.5)], f1 = cam.f1 || fFocus;
      const sh = e.shotEnd ?? (e.t0 + 4);
      const cp = ease.inOut(prog(t, e.t0, Math.max(0.5, (cam.dur || (sh - e.t0)))));
      const z = lerp(z0, z1, cp), fx = lerp(f0[0], f1[0], cp), fy = lerp(f0[1], f1[1], cp);
      const sc = fit * z;
      // keep the focus point near the centre of the box, but don't show beyond image edges more than needed
      let ox = -fx * iw * sc, oy = -fy * ih * sc;
      const halfW = e.box[0] / 2, halfH = e.box[1] / 2;
      if (iw * sc > e.box[0]) ox = clamp(ox, halfW - iw * sc, -halfW); else ox = -iw * sc / 2;
      if (ih * sc > e.box[1]) oy = clamp(oy, halfH - ih * sc, -halfH); else oy = -ih * sc / 2;
      ctx.save();
      if (e.clip !== false) { ctx.beginPath(); ctx.rect(-halfW - 2, -halfH - 2, e.box[0] + 4, e.box[1] + 4); ctx.clip(); }
      ctx.translate(ox, oy); ctx.scale(sc, sc);
      ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 18 / sc;
      ctx.drawImage(im, 0, 0, iw, ih);
      ctx.shadowBlur = 0;
      if (e.border !== false) { ctx.lineWidth = 2 / sc; ctx.strokeStyle = '#d0d0d0'; ctx.strokeRect(0, 0, iw, ih); }
      // highlights
      for (const h of (e.hl || [])) {
        const q = cap.highlights[h.i || 0]; if (!q) continue;
        const p = clamp((t - h.ta) / Math.max(0.2, h.tb - h.ta));
        if (p <= 0) continue;
        const total = q.rects.reduce((a, r) => a + r[2], 0); let left = p * total;
        for (const r of q.rects) {
          if (left <= 0) break; const w = Math.min(r[2], left); left -= w;
          const pad = 2;
          if (cap.style === 'underline' || h.style === 'underline') { ctx.fillStyle = h.col ? (HL[h.col] || h.col) : '#ff3b30'; ctx.fillRect(r[0] * k, (r[1] + r[3] - 3) * k, w * k, 7 * k); }
          else { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = HL[h.col || 'yellow'] || h.col; ctx.fillRect((r[0] - pad) * k, (r[1] + 1) * k, (w + pad * 2) * k, (r[3] - 1) * k); ctx.globalCompositeOperation = 'source-over'; }
        }
      }
      ctx.restore();
    };
    return e;
  }
  function IMGE(key, o = {}) { const e = base({ enter: 'pop', w: 300, ...o }); e.render = (ctx) => { const im = IMG[key]; if (!im) return; const w = e.w, h = e.h || w * im.height / im.width; if (e.frame) { ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); } ctx.drawImage(im, -w / 2, -h / 2, w, h); }; return e; }

  // ---------- captions
  const capChunks = [];
  function buildCaptions() {
    let cur = [];
    const flush = () => { if (cur.length) capChunks.push(cur); cur = []; };
    for (let i = 0; i < WORDS.length; i++) {
      const w = WORDS[i];
      const txt = w.text.replace(/[“”"…]/g, '').replace(/\.\.\.$/, '');
      if (!txt) continue;
      const prev = cur[cur.length - 1];
      const len = cur.reduce((a, c) => a + c.txt.length + 1, 0);
      if (cur.length && (cur.length >= 6 || len + txt.length > 30 || (prev && (/[.?!…,;:]["”]?$/.test(prev.raw) || WORDS[i].start - prev.end > 0.42)) || w.line !== prev.line)) flush();
      cur.push({ txt, raw: w.text, start: w.start, end: w.end, line: w.line });
    }
    flush();
    for (let i = 0; i < capChunks.length; i++) {
      const c = capChunks[i]; c.t0 = c[0].start - 0.05; const nx = capChunks[i + 1];
      c.t1 = nx ? Math.min(nx[0].start - 0.05, c[c.length - 1].end + 0.6) : c[c.length - 1].end + 0.8;
    }
  }
  function drawCaptions(ctx, t) {
    if (!Scene.captions) return;
    // binary search
    let lo = 0, hi = capChunks.length - 1, f = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (capChunks[m].t0 <= t) { f = m; lo = m + 1; } else hi = m - 1; }
    if (f < 0) return; const c = capChunks[f]; if (t > c.t1) return;
    const size = 54; ctx.save(); ctx.font = `900 ${size}px ${FONT_CAP}`; ctx.textBaseline = 'middle';
    const words = c.map(w => ({ ...w, disp: w.txt })); const sp = size * 0.28;
    const widths = words.map(w => ctx.measureText(w.disp).width); const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let x = W / 2 - total / 2; const y = H - 72;
    const pin = clamp((t - c.t0) / 0.12); ctx.globalAlpha = pin;
    words.forEach((w, i) => {
      const active = t >= w.start - 0.03 && (t < (words[i + 1] ? words[i + 1].start - 0.03 : c.t1));
      if (active) { ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.roundRect(x - 10, y - size * 0.62, widths[i] + 20, size * 1.22, 12); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); }
      ctx.lineJoin = 'round'; ctx.lineWidth = active ? 0 : 11; ctx.strokeStyle = '#fff'; if (!active) ctx.strokeText(w.disp, x, y + 2);
      ctx.fillStyle = INK; ctx.fillText(w.disp, x, y + 2);
      x += widths[i] + sp;
    });
    ctx.restore();
  }

  // ---------- render
  function shotAt(t) { let lo = 0, hi = shots.length - 1, f = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (shots[m].start <= t) { f = m; lo = m + 1; } else hi = m - 1; } return shots[f]; }
  function renderFrame(ctx, t) {
    const sh = shotAt(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.fillStyle = sh.opts.bg || '#ffffff'; ctx.fillRect(0, 0, W, H);
    ctx.save();
    const o = sh.opts;
    if (o.zoom) { const p = ease.inOut(prog(t, sh.start, sh.end - sh.start)); const z = lerp(o.zoom[0], o.zoom[1], p); const fx = o.focus ? o.focus[0] : W / 2, fy = o.focus ? o.focus[1] : H / 2; ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); }
    if (o.shake) { const k = Math.max(0, 1 - (t - sh.start) / 0.5) * o.shake; ctx.translate(Math.sin(t * 80) * k, Math.cos(t * 67) * k); }
    if (o.bgDraw) o.bgDraw(ctx, t);
    for (const e of sh.els) { if (e.key && e.shotEnd === undefined) e.shotEnd = sh.end; drawEl(ctx, e, t); }
    ctx.restore();
    drawCaptions(ctx, t);
  }
  return { shot, find, finalize, M, C, PR, TX, FN, ARW, LOOP, COUNT, DOC, IMGE, renderFrame, shots, errors, buildCaptions, captions: true, WORDS };
})();
