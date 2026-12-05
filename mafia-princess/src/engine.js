// Frame compositor: resolves the storyboard against the voice-over timing and draws any frame t.
(function () {
  const MP = globalThis.MP;
  const { W, H } = MP;

  const norm = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/'/g, '');

  // ---------- storyboard resolution ----------
  MP.prepare = function (story, words, env, meta, duration) {
    const nw = words.map((w) => norm(w[0]));
    let ptr = 0;
    const find = (phrase, from, label) => {
      const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
      for (let i = from; i < nw.length; i++) {
        let ok = true;
        for (let k = 0; k < toks.length; k++) if (nw[i + k] !== toks[k]) { ok = false; break; }
        if (ok) return i;
      }
      throw new Error(`cue not found: "${phrase}" (${label}) after word ${from} "${words[from] && words[from][0]}"`);
    };
    const shots = [];
    story.forEach((sh, idx) => {
      const s = Object.assign({}, sh);
      if (s.cue !== undefined) {
        const i = find(s.cue, ptr, 'shot ' + idx);
        s.wi = i; ptr = i + 1;
        s.t0 = idx === 0 ? 0 : Math.max(0, words[i][1] - 0.08);
      } else if (s.after !== undefined) {
        s.t0 = shots[shots.length - 1].t0 + s.after; s.wi = ptr;
      } else throw new Error('shot without cue ' + idx);
      // inner cues
      const inner = (o) => {
        if (o && typeof o.cue === 'string') { const j = find(o.cue, s.wi, 'inner ' + idx + ' ' + o.cue); o.t = words[j][1] - 0.05 + (o.off || 0); }
      };
      (s.chars || []).forEach((c) => { (c.keys || []).forEach(inner); if (c.move) inner(c.move); });
      (s.ui || []).forEach((u) => { inner(u); (u.msgs || []).forEach(inner); });
      (s.camKeys || []).forEach(inner);
      (s.sfx || []).forEach(inner);
      (s.props || []).forEach((p) => { if (p.show) inner(p.show); if (p.move) inner(p.move); });
      shots.push(s);
    });
    for (let i = 0; i < shots.length; i++) shots[i].t1 = i + 1 < shots.length ? shots[i + 1].t0 : duration;
    autoCamera(shots);
    autoOTS(shots);
    MP.SHOTS = shots;
    MP.ENV = env;
    MP.META = meta;
    MP.CAPS = MP.buildCaptions(words);
    MP.DURATION = duration;
    return shots;
  };

  // ---------- reference-style camera ----------
  // Every shot keeps moving: slow push-ins / pull-outs, drifts and pans, tilts, and in about a third of the
  // shots a slight Dutch angle that levels out (more often, and stronger, in tense scenes).
  function autoCamera(shots) {
    let mood = 'light';
    shots.forEach((s, i) => {
      if (s.music) mood = s.music;
      const h1 = MP.hash(i * 3.17 + 0.5), h2 = MP.hash(i * 5.91 + 1.3), h3 = MP.hash(i * 7.77 + 2.1);
      const cs = s.chars || [];
      const close = cs.some((c) => c.at === 'cu' || c.at === 'mcu' || c.at === 'ms');
      const A = {};
      if (!s.cam && !s.pan) {
        const k = Math.floor(h1 * (close ? 5 : 6));
        if (close) {
          if (k <= 1) A.cam = [1.02, 1.12];
          else if (k === 2) A.cam = [1.12, 1.03];
          else { const sg = k === 3 ? 1 : -1; A.cam = [1.07, 1.1]; A.pan = [-0.014 * sg, 0.004, 0.014 * sg, -0.004]; }
        } else {
          if (k <= 1) { const sg = k === 0 ? 1 : -1; A.cam = [1.09, 1.11]; A.pan = [-0.032 * sg, 0, 0.032 * sg, 0]; }
          else if (k === 2) { A.cam = [1.09, 1.11]; A.pan = [0, -0.028, 0, 0.022]; }
          else if (k === 3) { A.cam = [1.09, 1.11]; A.pan = [0, 0.024, 0, -0.022]; }
          else if (k === 4) A.cam = [1.02, 1.13];
          else A.cam = [1.13, 1.03];
        }
      }
      if (s.roll === undefined && !s.mono) {
        const tense = mood === 'tense' || mood === 'drive';
        if (h2 < (tense ? 0.55 : 0.33)) { const mag = (tense ? 1.6 : 0.9) + h3 * (tense ? 1.3 : 1.0); const sg = MP.hash(i * 1.7) < 0.5 ? -1 : 1; A.roll = [sg * mag, sg * mag * 0.3]; }
      }
      s.auto = A;
    });
  }

  // Over-the-shoulder framing (the references cut dialogue this way): a single speaker in close-up gets the
  // person they are talking to in the foreground, seen from behind, big and out of focus at the frame edge.
  const person = (id) => id.split('_')[0];
  const extra = (id) => /^(guest|kid|thug|guard)/.test(id);
  function autoOTS(shots) {
    shots.forEach((s, i) => {
      if (s.ots === false || s.mono || !s.bg || !s.chars || s.chars.length !== 1) return;
      const c = s.chars[0];
      if (!(c.at === 'mcu' || c.at === 'cu') || c.p || c.w || c.move || c.enter || c.front || c.hold || c.from !== undefined || (s.props && s.props.length)) return;
      const fam = s.bg.split('_')[0];
      let partner = null;
      for (const d of [-1, 1, -2, 2, -3, 3]) {
        const o = shots[i + d];
        if (!o || !o.bg || o.bg.split('_')[0] !== fam) continue;
        const pc = (o.chars || []).find((x) => person(x.id) !== person(c.id) && !extra(x.id));
        if (pc) { partner = pc.id; break; }
      }
      if (!partner || (s.ots !== true && MP.hash(i * 9.13 + 4.2) > 0.6)) return;
      const cx = c.x ?? 0.5, lookX = c.look ? c.look[0] : 0;
      const side = cx < 0.47 ? 1 : cx > 0.53 ? -1 : lookX > 0.1 ? 1 : lookX < -0.1 ? -1 : MP.hash(i * 2.3) < 0.5 ? 1 : -1;
      const nc = Object.assign({}, c);
      if (Math.abs(cx - 0.5) < 0.09) nc.x = 0.5 - side * 0.09;
      if (!c.look && !c.turn) nc.look = [side * 0.55, 0];
      s.chars = [nc];
      s.ots = { id: partner, side, at: c.at };
    });
  }

  MP.shotAt = (t) => {
    const S = MP.SHOTS; let lo = 0, hi = S.length - 1, r = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (S[m].t0 <= t) { r = m; lo = m + 1; } else hi = m - 1; }
    return r;
  };

  // images needed by a shot (so the renderer can preload)
  MP.shotImages = (s) => {
    const out = [];
    if (s.bg) {
      const b = s.blur ?? defaultBlur(s);
      out.push(bgKey(s.bg, b));
      if (MP.META[s.bg] && MP.META[s.bg].fg && s.fg !== false) out.push(s.bg + '_fg');
    }
    return out;
  };
  const bgKey = (bg, b) => (b ? `${bg}_b${b}` : bg);
  function defaultBlur(s) {
    const cs = s.chars || [];
    if (cs.some((c) => c.at === 'cu' || c.at === 'mcu')) return 2;
    if (cs.some((c) => c.at === 'ms')) return 1;
    return 0;
  }

  // ---------- set look ----------
  const LOOK = {
    hall: { tint: 'rgba(255,214,160,0.25)', dust: 1.1, beam: { x: 0.1, a: 0.16 } }, class: { tint: 'rgba(255,214,160,0.25)', dust: 1.1, beam: { x: 0.88, a: 0.16 } },
    cafe: { tint: 'rgba(255,214,160,0.25)', dust: 1, beam: { x: 0.18, a: 0.14 } },
    lab: { tint: 'rgba(200,230,255,0.2)', dust: 1.1, beam: { x: 0.12, a: 0.13 } }, library: { tint: 'rgba(255,200,140,0.3)', dust: 1.3, beam: { x: 0.82, a: 0.18 } },
    lot: { tint: 'rgba(255,170,100,0.3)', dust: 0.8, beam: { x: 0.9, a: 0.1, ang: -0.6 } },
    pizza: { tint: 'rgba(255,190,130,0.28)', dust: 1, beam: { x: 0.85, a: 0.12 } }, pizza_night: { tint: 'rgba(255,170,110,0.3)', dust: 0.9 },
    road: { tint: 'rgba(70,100,170,0.35)', rain: 1, dust: 0.35 }, carint: { tint: 'rgba(70,100,170,0.35)', rain: 0.9, dust: 0.35 }, gate: { tint: 'rgba(70,100,170,0.35)', rain: 1, dust: 0.35 },
    mansion: { tint: 'rgba(70,100,170,0.3)', rain: 1, dust: 0.35 }, mansion_open: { tint: 'rgba(70,100,170,0.3)', rain: 1, dust: 0.35 }, mansion_party: { tint: 'rgba(90,110,170,0.3)', dust: 0.8 },
    foyer: { tint: 'rgba(255,190,120,0.3)', dust: 1.1, beam: { x: 0.5, a: 0.13, ang: 0.15 } }, dining: { tint: 'rgba(255,170,100,0.32)', dust: 1.1, beam: { x: 0.5, a: 0.11, ang: -0.1, n: 4 } },
    office: { tint: 'rgba(255,160,90,0.32)', dust: 1.2, beam: { x: 0.85, a: 0.15 } },
    ballroom: { tint: 'rgba(255,200,140,0.28)', dust: 1.2, beam: { x: 0.3, a: 0.14 } }, bedroom: { tint: 'rgba(90,120,200,0.3)', dust: 0.9 },
    bedroom_day: { tint: 'rgba(255,214,160,0.25)', dust: 1.1, beam: { x: 0.2, a: 0.16 } },
    jaden: { tint: 'rgba(200,160,255,0.22)', dust: 1, beam: { x: 0.2, a: 0.1 } }, porch: { tint: 'rgba(70,100,170,0.35)', dust: 0.6 }, pext: { tint: 'rgba(80,90,170,0.32)', dust: 0.6 },
  };
  const lookFor = (bg) => { if (!bg) return {}; const parts = bg.split('_'); for (let i = parts.length - 1; i > 0; i--) { const k = parts.slice(0, i).join('_'); if (LOOK[k]) return LOOK[k]; } return LOOK[parts[0]] || {}; };

  // ---------- placement ----------
  const PRESET = { cu: [2.15, 2.2], mcu: [1.5, 1.64], ms: [1.0, 1.15], knee: [0.8, 1.0], full: [0.6, 0.93], far: [0.35, 0.8] };
  function project(meta, x, y, z) {
    const e = meta.vp;
    const cx = e[0] * x + e[4] * y + e[8] * z + e[12];
    const cy = e[1] * x + e[5] * y + e[9] * z + e[13];
    const cw = e[3] * x + e[7] * y + e[11] * z + e[15];
    const nx = cx / cw, ny = cy / cw;
    // bg image drawn cover-fitted into 1920x1080
    return [(nx * 0.5 + 0.5) * W, (1 - (ny * 0.5 + 0.5)) * H];
  }
  function placeChar(c, s, lt, tAbs) {
    let x, y, sc;
    let wpos = c.w;
    if (c.move && c.move.toW && c.w) {
      const st = c.move.t !== undefined ? c.move.t - s.t0 : c.move.delay || 0;
      const k = MP.easeInOut((lt - st) / (c.move.d || 1));
      wpos = [MP.lerp(c.w[0], c.move.toW[0], k), MP.lerp(c.w[1], c.move.toW[1], k), MP.lerp(c.w[2] || 0, c.move.toW[2] ?? (c.w[2] || 0), k)];
    }
    if (wpos && MP.META[s.bg]) {
      const m = MP.META[s.bg];
      const y0 = wpos[2] || 0;
      const p0 = project(m, wpos[0], y0, wpos[1]);
      const p1 = project(m, wpos[0], y0 + 1.7, wpos[1]);
      x = p0[0]; y = p0[1]; sc = Math.max(10, p0[1] - p1[1]) * (c.scale || 1);
    } else if (c.p) {
      x = c.p[0] * W; y = c.p[1] * H; sc = c.p[2] * H;
    } else {
      const pr = PRESET[c.at || 'ms'];
      x = (c.x ?? 0.5) * W; y = (c.y ?? pr[1]) * H; sc = pr[0] * H * (c.scale || 1);
      const d = MP.CAST[c.id];
      if (d && c.y === undefined && (c.at === 'cu' || c.at === 'mcu' || c.at === 'ms' || !c.at)) {
        const tall = (d.tall || 1) * (d.adult ? 1.06 : 1);
        y += (tall - 1) * 0.86 * sc;
      }
    }
    // screen-space move
    if (c.move && !c.move.toW) {
      const st = c.move.t !== undefined ? c.move.t - s.t0 : c.move.delay || 0;
      const k = (c.move.ease || MP.easeInOut)((lt - st) / (c.move.d || 1));
      if (c.move.to) { x = MP.lerp(x, c.move.to[0] * W, k); if (c.move.to[1] !== undefined) y = MP.lerp(y, c.move.to[1] * H, k); }
      if (c.move.dx) x += c.move.dx * W * k;
      if (c.move.dy) y += c.move.dy * H * k;
    }
    if (c.enter) {
      const k = MP.easeOut((lt - (c.enterAt || 0)) / (c.enterD || 0.5));
      const off = c.enter === 'left' ? -0.6 * W : c.enter === 'right' ? 0.6 * W : 0;
      const offY = c.enter === 'bottom' ? 0.8 * H : 0;
      x += off * (1 - k); y += offY * (1 - k);
    }
    return [x, y, sc];
  }

  function charState(c, s, lt, t, frame) {
    const st = { sit: c.sit, pose: c.pose, expr: c.expr, eyes: c.eyes, mouth: c.mouth, flip: c.flip, turn: c.turn, emote: c.emote, hold: c.hold, back: c.back, look: c.look, headTilt: c.tilt, bust: c.bust, noShadow: c.noShadow || (c.at && c.at !== 'full' && c.at !== 'far') };
    let say = c.say;
    for (const k of c.keys || []) {
      const kt = k.t !== undefined ? k.t - s.t0 : k.at || 0;
      if (lt >= kt) {
        if (k.pose && k.pose !== st.pose) { st.pose2 = k.pose; st.poseT = MP.clamp((lt - kt) / 0.35, 0, 1); if (st.poseT >= 1) { st.pose = k.pose; st.pose2 = null; } }
        for (const f of ['expr', 'eyes', 'mouth', 'flip', 'turn', 'emote', 'hold', 'back', 'look', 'sit']) if (k[f] !== undefined) st[f] = k[f];
        if (k.tilt !== undefined) st.headTilt = k.tilt;
        if (k.say !== undefined) say = k.say;
        if (k.hop) st.hop = -Math.sin(MP.clamp((lt - kt) / 0.3, 0, 1) * Math.PI) * k.hop;
        if (k.shake) st.rot = Math.sin(lt * 50) * 0.02 * MP.clamp(1 - (lt - kt) / 0.6, 0, 1);
      }
    }
    if (c.pose2 && st.pose2 === undefined) { const k0 = c.poseAt || 0; st.pose2 = c.pose2; st.poseT = MP.clamp((lt - k0) / 0.35, 0, 1); }
    if (say) { const e = MP.ENV[frame] || 0; st.talk = e > 0.12 ? MP.clamp(e * 1.25, 0, 1) * (0.75 + 0.25 * Math.sin(t * 31)) : 0; }
    if (c.walk || (c.move && c.move.walk)) {
      const st0 = c.move && c.move.t !== undefined ? c.move.t - s.t0 : (c.move && c.move.delay) || 0;
      const moving = !c.move || (lt >= st0 && lt <= st0 + (c.move.d || 1));
      if (moving) st.walk = lt * 1.6;
    }
    if (c.shake) st.rot = Math.sin(lt * 45) * 0.012;
    return st;
  }

  // ---------- main ----------
  let bloomA = null, bloomB = null, bloomC = null, otsC = null, otsB = null, fullC = null;
  MP.renderFrame = function (ctx, t, getImg, makeCanvas) {
    const frame = Math.round(t * MP.FPS);
    const si = MP.shotAt(t);
    const s = MP.SHOTS[si];
    const lt = t - s.t0, dur = s.t1 - s.t0;
    const look = lookFor(s.bg);
    ctx.save();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);

    // camera
    const A = s.auto || {};
    const cam = s.cam || A.cam || [1.0, 1.06];
    const kk = MP.easeInOut(lt / Math.max(dur, 0.01));
    let z = MP.lerp(cam[0], cam[1], kk);
    let px = 0, py = 0;
    const pan = s.pan || A.pan;
    if (pan) { px = MP.lerp(pan[0], pan[2], kk) * W; py = MP.lerp(pan[1], pan[3], kk) * H; }
    const rl = s.roll || A.roll;
    let roll = (rl ? MP.lerp(rl[0], rl[1], kk) * Math.PI / 180 : 0) + MP.noise1(t * 0.33 + 5) * 0.0022;
    const cover = 1.015 * (Math.cos(Math.abs(roll)) + (W / H) * Math.sin(Math.abs(roll)));
    for (const ck of s.camKeys || []) { const kt = (ck.t ?? 0) - s.t0; if (lt >= kt) z *= 1 + (ck.z - 1) * MP.easeOut((lt - kt) / (ck.d || 0.18)); }
    let shx = 0, shy = 0;
    const shake = s.shake || 0;
    if (shake) { shx = MP.noise1(t * 9) * shake; shy = MP.noise1(t * 9 + 50) * shake; }
    // subtle handheld drift (reference camera always breathes a little)
    shx += MP.noise1(t * 0.6 + 11) * 6; shy += MP.noise1(t * 0.5 + 77) * 4;
    const camTo = (c, k, par = 1) => { c.translate(W / 2 + shx * par, H / 2 + shy * par); if (roll) c.rotate(roll); const zz = (1 + (z - 1) * k) * cover; c.scale(zz, zz); c.translate(-W / 2 - px * par, -H / 2 - py * par); };
    const camT = (k, par = 1) => camTo(ctx, k, par);

    // background
    const blur = s.blur ?? defaultBlur(s);
    if (s.bg) {
      const img = getImg(bgKey(s.bg, blur)) || getImg(s.bg);
      if (img) { ctx.save(); camT(0.85, 0.85); const fx = s.flipBg ? -1 : 1; if (fx < 0) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.drawImage(img, 0, 0, W, H); ctx.restore(); }
    } else if (s.sky) {
      const g = ctx.createLinearGradient(0, 0, 0, H); s.sky.forEach((c, i) => g.addColorStop(i / (s.sky.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    if (s.drawBack) { ctx.save(); camT(0.9); s.drawBack(ctx, t, lt, s); ctx.restore(); }

    // characters (sorted by depth)
    const placed = (s.chars || []).map((c) => { const [x, y, sc] = placeChar(c, s, lt, t); return { c, x, y, sc }; });
    placed.sort((a, b) => (a.c.z ?? a.y) - (b.c.z ?? b.y));
    ctx.save(); camT(1);
    for (const p of s.props || []) if (p.layer === 'back') drawShotProp(ctx, p, s, lt, t);
    const drawPlaced = (front) => {
      for (const p of placed) {
        if (!!p.c.front !== front) continue;
        if (p.c.from !== undefined && lt < p.c.from) continue;
        if (p.c.until !== undefined && lt > p.c.until) continue;
        const st = charState(p.c, s, lt, t, frame);
        st.x = p.x; st.y = p.y; st.s = p.sc;
        if (p.c.alpha !== undefined) ctx.globalAlpha = p.c.alpha;
        MP.drawChar(ctx, p.c.id, st, t);
        ctx.globalAlpha = 1;
      }
    };
    drawPlaced(false);
    for (const p of s.props || []) if (!p.layer) drawShotProp(ctx, p, s, lt, t);
    ctx.restore();

    // foreground occluder layer
    if (s.bg && s.fg !== false && MP.META[s.bg] && MP.META[s.bg].fg) {
      const fg = getImg(s.bg + '_fg');
      if (fg) { ctx.save(); camT(0.85, 0.85); ctx.drawImage(fg, 0, 0, W, H); ctx.restore(); }
    }
    ctx.save(); camT(1);
    drawPlaced(true);
    for (const p of s.props || []) if (p.layer === 'front') drawShotProp(ctx, p, s, lt, t);
    ctx.restore();
    // over-the-shoulder foreground person: drawn small (cheap, naturally soft) then blurred up to full size
    if (s.ots && makeCanvas) {
      if (!otsC) otsC = makeCanvas(640, 360);
      const o = otsC.getContext('2d');
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 640, 360); o.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
      camTo(o, 1.1, 1.3);
      const d = MP.CAST[s.ots.id] || {}; const tall = (d.tall || 1) * (d.adult ? 1.06 : 1);
      const sc = 1.85 * H * (s.ots.at === 'cu' ? 1.1 : 1);
      const ox = (0.5 + s.ots.side * 0.43) * W, oy = 1.98 * H + (tall - 1) * 0.86 * sc;
      MP.drawChar(o, s.ots.id, { x: ox, y: oy + Math.sin(t * 1.1) * 4, s: sc, back: true, noShadow: true, bust: true, flip: s.ots.side < 0, pose: 'idle' }, t);
      if (!otsB) otsB = makeCanvas(640, 360);
      const ob = otsB.getContext('2d'); ob.globalCompositeOperation = 'copy'; ob.filter = 'blur(3px) brightness(0.92)'; ob.drawImage(otsC, 0, 0); ob.filter = 'none';
      ctx.drawImage(otsB, 0, 0, W, H);
    }
    if (s.confetti) MP.drawConfetti(ctx, t, s.confetti);
    if (s.drawFront) { ctx.save(); s.drawFront(ctx, t, lt, s); ctx.restore(); }

    // atmosphere: light shafts, rain, floating particles
    const beam = s.beam === undefined ? look.beam : s.beam;
    const rain = s.rain ?? look.rain ?? 0;
    if (rain) MP.drawRain(ctx, t, rain);
    const dust = s.dust ?? look.dust ?? 0.8;
    if (dust) MP.drawDust(ctx, t, dust, !!look.warm, { px: px + shx, py: py + shy, z: 1 + (z - 1) * 0.5 });

    // light contrast: soft-light the frame over itself (deeper shadows, brighter highlights)
    if (makeCanvas && s.contrast !== 0) {
      if (!fullC) fullC = makeCanvas(W, H);
      const f = fullC.getContext('2d'); f.globalCompositeOperation = 'copy'; f.drawImage(ctx.canvas, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = s.contrast ?? 0.4; ctx.drawImage(fullC, 0, 0); ctx.restore();
    }
    // bloom + wide haze around bright areas (lights, windows, white surfaces)
    if (makeCanvas && s.bloom !== false) {
      if (!bloomA) { bloomA = makeCanvas(240, 135); bloomB = makeCanvas(480, 270); bloomC = makeCanvas(96, 54); }
      const a = bloomA.getContext('2d'), b = bloomB.getContext('2d'), c3 = bloomC.getContext('2d');
      b.globalCompositeOperation = 'copy'; b.drawImage(ctx.canvas, 0, 0, 480, 270);
      b.globalCompositeOperation = 'multiply'; b.drawImage(bloomB, 0, 0); b.drawImage(bloomB, 0, 0);
      a.globalCompositeOperation = 'copy'; a.drawImage(bloomB, 0, 0, 240, 135);
      c3.globalCompositeOperation = 'copy'; c3.drawImage(bloomA, 0, 0, 96, 54);
      // tight glow + wide haze + light shafts are combined at low resolution, then screened in once
      const bA = s.bloomA ?? 0.32;
      a.globalCompositeOperation = 'copy'; a.globalAlpha = bA; a.drawImage(bloomB, 0, 0, 240, 135);
      a.globalCompositeOperation = 'lighter'; a.globalAlpha = bA * 0.9; a.drawImage(bloomC, 0, 0, 240, 135);
      if (beam) MP.drawBeams(a, t, beam, makeCanvas, 240, 135);
      a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(bloomA, 0, 0, W, H); ctx.restore();
    } else if (beam) MP.drawBeams(ctx, t, beam, makeCanvas);
    MP.grade(ctx, s.tint ?? look.tint, s.vig ?? 0.5);
    if (s.mono) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,0.85)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = 'rgba(255,190,120,0.6)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }

    // UI overlays
    for (const u of s.ui || []) drawUI(ctx, u, s, lt, t);
    if (s.drawUI) { ctx.save(); s.drawUI(ctx, t, lt, s); ctx.restore(); }

    // transitions
    if (s.fadeIn) { const k = 1 - MP.clamp(lt / s.fadeIn, 0, 1); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); } }
    if (s.fadeOut) { const k = MP.clamp((lt - (dur - s.fadeOut)) / s.fadeOut, 0, 1); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); } }
    if (s.flash) { const k = 1 - MP.clamp(lt / 0.35, 0, 1); if (k > 0) { ctx.fillStyle = `rgba(255,255,255,${k * 0.85})`; ctx.fillRect(0, 0, W, H); } }
    if (s.whip) { const k = 1 - MP.clamp(lt / 0.22, 0, 1); if (k > 0) { ctx.save(); ctx.globalAlpha = k * 0.6; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } }

    // captions
    if (s.caps !== false) MP.drawCaption(ctx, MP.CAPS, t);
    ctx.restore();
  };

  function drawShotProp(ctx, p, s, lt, t) {
    if (p.show) { const st = p.show.t !== undefined ? p.show.t - s.t0 : 0; if (lt < st) return; }
    if (p.until !== undefined && lt > p.until) return;
    let x = p.p[0] * W, y = p.p[1] * H;
    if (p.move) { const k = MP.easeInOut((lt - (p.move.t !== undefined ? p.move.t - s.t0 : p.move.delay || 0)) / (p.move.d || 1)); x = MP.lerp(x, p.move.to[0] * W, k); y = MP.lerp(y, p.move.to[1] * H, k); }
    ctx.save(); ctx.translate(x, y); const sc = (p.p[2] || 1); ctx.scale(sc, sc); if (p.rot) ctx.rotate(p.rot);
    MP.drawProp(ctx, p, 0, 0, t);
    ctx.restore();
  }

  function drawUI(ctx, u, s, lt, t) {
    const st = u.t !== undefined ? u.t - s.t0 : u.at || 0;
    const age = lt - st;
    if (age < 0) return;
    if (u.until !== undefined && lt > u.until) return;
    if (u.type === 'time') MP.ui.time(ctx, u.text, age);
    else if (u.type === 'call') MP.ui.call(ctx, u.name, u.letter || u.name[0], u.col || '#f5a623', age, t);
    else if (u.type === 'texts') MP.ui.texts(ctx, u.msgs, u.msgs.map((m) => (m.t !== undefined ? m.t - s.t0 : m.at || 0)).map((x) => x + s.t0), t, u.from);
    else if (u.type === 'phone') MP.ui.phoneScreen(ctx, u.title, u.msgs || [], (u.msgs || []).map((m) => (m.t !== undefined ? m.t : s.t0 + (m.at || 0))), t, u);
    else if (u.type === 'paper') MP.ui.paper(ctx, u.lines, t, age, u);
    else if (u.type === 'title') {
      const k = MP.easeOut(age / 0.4);
      ctx.save(); ctx.globalAlpha = k * (u.until !== undefined ? MP.clamp((u.until - lt) / 0.3, 0, 1) : 1); ctx.translate(W / 2, u.y ?? H * 0.42); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
      ctx.font = `900 ${u.size || 96}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = 16; ctx.strokeText(u.text, 0, 0); ctx.fillStyle = u.color || '#fff'; ctx.fillText(u.text, 0, 0);
      if (u.sub) { ctx.font = '800 44px Poppins'; ctx.lineWidth = 10; ctx.strokeText(u.sub, 0, 90); ctx.fillStyle = '#ffd35a'; ctx.fillText(u.sub, 0, 90); }
      ctx.restore();
    } else if (u.type === 'subscribe') {
      const k = MP.back(age / 0.4);
      ctx.save(); ctx.translate(W / 2, H * 0.72); ctx.scale(k, k);
      const clicked = age > 1.2;
      const p = MP.rrect(-230, -62, 460, 124, 62);
      ctx.fillStyle = clicked ? '#3a3a3f' : '#e62117'; ctx.fill(p); ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = 7; ctx.stroke(p);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(MP.rrect(-210, -52, 420, 40, 20));
      ctx.fillStyle = '#fff'; ctx.font = '900 56px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(clicked ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 4);
      // bell
      ctx.translate(310, 0); const bk = clicked ? 1 + 0.08 * Math.sin(age * 25) * Math.max(0, 1.8 - age) : 1; ctx.scale(bk, bk);
      const bell = new Path2D(); bell.moveTo(-34, 24); bell.quadraticCurveTo(-30, -40, 0, -42); bell.quadraticCurveTo(30, -40, 34, 24); bell.closePath();
      MP.part(ctx, bell, '#f5c542', [-34, -42, 34, 24], { lw: 6 }); ctx.fillStyle = '#f5c542'; ctx.beginPath(); ctx.arc(0, 32, 10, 0, 7); ctx.fill(); ctx.stroke();
      // cursor
      if (age > 0.6) { const ck = MP.easeOut((age - 0.6) / 0.5); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(W / 2 + 160 - 60 * ck, H * 0.72 + 200 - 170 * ck);
        const cp = new Path2D(); cp.moveTo(0, 0); cp.lineTo(0, 70); cp.lineTo(18, 54); cp.lineTo(32, 84); cp.lineTo(44, 78); cp.lineTo(30, 50); cp.lineTo(54, 50); cp.closePath();
        ctx.fillStyle = '#fff'; ctx.fill(cp); ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.stroke(cp); }
      ctx.restore();
    } else if (u.type === 'label') { // floating label (e.g. "TINY")
      const k = MP.back(age / 0.35);
      ctx.save(); ctx.translate(u.x * W, u.y * H); ctx.scale(k, k); ctx.rotate(u.rot || -0.04);
      ctx.font = `900 ${u.size || 54}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const w = ctx.measureText(u.text).width + 50; const p = MP.rrect(-w / 2, -44, w, 88, 18);
      ctx.fillStyle = u.bg || '#d8232a'; ctx.fill(p); ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = 6; ctx.stroke(p);
      ctx.fillStyle = '#fff'; ctx.fillText(u.text, 0, 4); ctx.restore();
    }
  }
})();
