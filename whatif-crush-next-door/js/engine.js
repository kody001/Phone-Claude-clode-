/* Scene engine: 3D-rendered backgrounds + 2D cut-out characters + captions + particles.
   Everything is a pure function of time so frames can be rendered in any order / in parallel. */
(function (G) {
  'use strict';
  const W = 1920, H = 1080, FPS = 60;
  const E = { W, H, FPS, img: {}, blurCache: {} };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  E.hash = hash;

  // ---------- assets ----------
  function loadImg(src) {
    return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => { console.log('missing ' + src); res(null); }; im.src = src; });
  }
  E.load = async function (names) {
    const jobs = [];
    for (const n of names) {
      jobs.push(loadImg('assets/bg/' + n + '.jpg').then(im => E.img[n] = im));
      if (G.CAMS && G.CAMS[n] && G.CAMS[n].fg) jobs.push(loadImg('assets/bg/' + n + '_fg.png').then(im => E.img[n + '_fg'] = im));
    }
    await Promise.all(jobs);
    if (document.fonts) await document.fonts.ready;
  };
  function blurred(name, r) {
    const key = name + '@' + r;
    if (E.blurCache[key]) return E.blurCache[key];
    const src = E.img[name];
    if (!src) return null;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.filter = `blur(${r}px)`;
    x.drawImage(src, -r * 2, -r * 2, W + r * 4, H + r * 4);
    E.blurCache[key] = c;
    return c;
  }

  // ---------- 3D projection (Blender camera json) ----------
  function project(cam, p) {
    const R = cam.rot, d = [p[0] - cam.loc[0], p[1] - cam.loc[1], p[2] - cam.loc[2]];
    const xc = d[0] * R[0][0] + d[1] * R[1][0] + d[2] * R[2][0];
    const yc = d[0] * R[0][1] + d[1] * R[1][1] + d[2] * R[2][1];
    const zc = d[0] * R[0][2] + d[1] * R[1][2] + d[2] * R[2][2];
    const f = cam.lens / cam.sensor * W;
    const z = Math.max(0.05, -zc);
    return [W / 2 + f * xc / z, H / 2 - f * yc / z, z];
  }
  E.project = project;
  const HEIGHT_UNITS = 500; // character art height (feet -> top of hair) in units

  // ---------- word / caption timing ----------
  let WORDS = [], CHUNKS = [];
  E.initWords = function (words) {
    WORDS = words.map(([w, s, e, p]) => ({ w, s, e, p }));
    // quoted (spoken dialogue) flags
    let inQ = false;
    for (const wd of WORDS) {
      const opens = /^["“]/.test(wd.w), closes = /["”][.,!?]*$/.test(wd.w) || /["”]$/.test(wd.w.replace(/[.,!?:]+$/, ''));
      if (opens) inQ = true;
      wd.q = inQ;
      if (closes && (wd.w.length > 1 || !opens)) inQ = false;
    }
    // caption chunks: up to 3 words / 20 chars, break after punctuation
    CHUNKS = [];
    let cur = [];
    const flush = () => { if (cur.length) { CHUNKS.push({ words: cur, s: cur[0].s }); cur = []; } };
    WORDS.forEach((wd, i) => {
      if (wd.p) flush();
      const text = cur.map(x => x.w).join(' ');
      if (cur.length >= 3 || (text.length + wd.w.length > 19 && cur.length)) flush();
      cur.push(wd);
      if (/[.!?]["”]?$/.test(wd.w) || (/[,:;]["”]?$/.test(wd.w) && cur.length >= 2)) flush();
    });
    flush();
    for (let i = 0; i < CHUNKS.length; i++) {
      const c = CHUNKS[i], nx = CHUNKS[i + 1];
      const lastEnd = c.words[c.words.length - 1].e;
      c.e = nx ? Math.min(nx.s, lastEnd + 0.6) : lastEnd + 0.8;
      c.text = c.words.map(x => x.w).join(' ');
    }
    E.WORDS = WORDS; E.CHUNKS = CHUNKS;
  };
  E.wordAt = function (t) {
    let lo = 0, hi = WORDS.length - 1, ans = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (WORDS[m].s <= t) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
  };
  // find time of a phrase at/after time t0
  E.cue = function (phrase, fromT = 0) {
    const toks = phrase.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/).filter(Boolean);
    const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
    let start = Math.max(0, E.wordAt(fromT - 0.01));
    for (let i = start; i < WORDS.length; i++) {
      let ok = true;
      for (let k = 0; k < toks.length; k++) { if (!WORDS[i + k] || norm(WORDS[i + k].w) !== toks[k]) { ok = false; break; } }
      if (ok) return WORDS[i].s;
    }
    throw new Error('cue not found: ' + phrase + ' after ' + fromT);
  };

  // ---------- particles (floating dust motes like the reference) ----------
  function drawParticles(ctx, t, opt) {
    // tiny white dots drifting down slowly, like light snow
    const n = Math.min(opt.n || 46, 60), base = opt.alpha == null ? 0.7 : opt.alpha;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < n; i++) {
      const sp = 0.012 + hash(i * 3.1) * 0.02;          // fall speed (frame heights per second)
      let y = (hash(i * 1.3) + t * sp) % 1;
      let x = (hash(i * 7.7) + Math.sin(t * (0.35 + hash(i * 9.1) * 0.4) + i * 1.7) * 0.008 + t * 0.002) % 1; if (x < 0) x += 1;
      const r = 1.1 + hash(i * 5.3) * 1.4;
      const tw = 0.55 + 0.45 * Math.abs(Math.sin(t * (0.5 + hash(i) * 1.2) + i));
      ctx.globalAlpha = Math.min(1, base * 0.95 * tw);
      ctx.beginPath(); ctx.arc(x * W, y * H, r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- grading overlays (precomputed) ----------
  let vignette = null, grain = null;
  function prepFx() {
    vignette = document.createElement('canvas'); vignette.width = W; vignette.height = H;
    const v = vignette.getContext('2d');
    const g = v.createRadialGradient(W / 2, H / 2, H * 0.38, W / 2, H / 2, H * 1.05);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.42)');
    v.fillStyle = g; v.fillRect(0, 0, W, H);
    grain = document.createElement('canvas'); grain.width = 512; grain.height = 512;
    const gx = grain.getContext('2d'); const id = gx.createImageData(512, 512);
    for (let i = 0; i < id.data.length; i += 4) { const n = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 255; }
    gx.putImageData(id, 0, 0);
  }

  // ---------- captions ----------
  function drawCaption(ctx, t) {
    let lo = 0, hi = CHUNKS.length - 1, idx = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (CHUNKS[m].s <= t) { idx = m; lo = m + 1; } else hi = m - 1; }
    if (idx < 0) return;
    const c = CHUNKS[idx];
    if (t > c.e) return;
    const age = t - c.s;
    const k = age < 0.09 ? lerp(0.82, 1, easeOut(age / 0.09)) : 1;
    ctx.save();
    ctx.translate(W / 2, 958);
    ctx.scale(k, k);
    ctx.font = '700 60px Poppins';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 11; ctx.strokeText(c.text, 0, 0);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#fff'; ctx.fillText(c.text, 0, 0);
    ctx.restore();
  }

  // ---------- UI overlays ----------
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function drawClock(ctx, text, a) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = '700 34px Poppins';
    const w = ctx.measureText(text).width + 96;
    rr(ctx, 36, 34, w, 64, 16); ctx.fillStyle = 'rgba(28,24,40,0.88)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(76, 66, 15, 0, 6.283); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(76, 66); ctx.lineTo(76, 57); ctx.moveTo(76, 66); ctx.lineTo(83, 70); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(text, 104, 67);
    ctx.restore();
  }
  function avatar(ctx, x, y, r, letter, col) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = '#1b1b22'; ctx.font = `800 ${r * 1.1}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, x, y + 2);
    ctx.textAlign = 'left';
  }
  function drawCall(ctx, o, lt) {
    const a = clamp(lt / 0.25, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    const x = W - 330, y = 70, w = 250, h = 290;
    ctx.translate(0, (1 - easeOut(a)) * -30);
    rr(ctx, x, y, w, h, 26); ctx.fillStyle = 'rgba(24,22,34,0.94)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 3; ctx.stroke();
    avatar(ctx, x + w / 2, y + 90, 50, o.name[0], o.color || '#f7a531');
    ctx.fillStyle = '#fff'; ctx.font = '800 32px Poppins'; ctx.textAlign = 'center'; ctx.fillText(o.name.toUpperCase(), x + w / 2, y + 185);
    ctx.font = '600 20px Poppins'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(o.sub || 'calling...', x + w / 2, y + 214);
    const pul = 1 + Math.sin(lt * 8) * 0.06;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 252, 22 * pul, 0, 6.283); ctx.fillStyle = '#2ecc71'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 20px Poppins'; ctx.fillText('✆', x + w / 2, y + 260);
    ctx.restore();
  }
  function drawTexts(ctx, o, t) {
    // o.msgs = [[absTime, name, text], ...]
    const shown = o.msgs.filter(m => m[0] <= t);
    shown.forEach((m, i) => {
      const age = t - m[0];
      const a = clamp(age / 0.2, 0, 1);
      const x = W - 520, y = 40 + i * 92;
      ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - easeOut(a)) * 60, 0);
      rr(ctx, x, y, 480, 78, 18); ctx.fillStyle = 'rgba(26,24,36,0.92)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();
      avatar(ctx, x + 40, y + 39, 22, m[1][0], m[3] || '#f7a531');
      ctx.fillStyle = '#ffb347'; ctx.font = '800 18px Poppins'; ctx.textBaseline = 'alphabetic'; ctx.fillText(m[1].toUpperCase(), x + 76, y + 32);
      ctx.fillStyle = '#fff'; ctx.font = '700 22px Poppins'; ctx.fillText(m[2], x + 76, y + 60);
      ctx.restore();
    });
  }
  function drawLabel(ctx, o, lt) { // big centered title text (e.g. "2 HOURS LATER")
    const a = clamp(lt / 0.2, 0, 1) * clamp((o.dur - lt) / 0.2, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `800 ${o.size || 64}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const y = o.y || 140;
    ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 12; ctx.strokeText(o.text, W / 2, y);
    ctx.fillStyle = o.color || '#ffd54a'; ctx.fillText(o.text, W / 2, y);
    ctx.restore();
  }
  function drawPhone(ctx, o, lt) { // full phone screen insert with messages
    const a = clamp(lt / 0.2, 0, 1);
    ctx.save(); ctx.globalAlpha = a;
    const pw = 460, ph = 860, x = W / 2 - pw / 2 + (o.dx || 0), y = H / 2 - ph / 2 + (1 - easeOut(a)) * 80;
    rr(ctx, x - 16, y - 16, pw + 32, ph + 32, 60); ctx.fillStyle = '#16161c'; ctx.fill(); ctx.strokeStyle = CH.OUT; ctx.lineWidth = 6; ctx.stroke();
    rr(ctx, x, y, pw, ph, 46); ctx.fillStyle = '#f4f2f8'; ctx.fill();
    ctx.fillStyle = '#e9e6f2'; ctx.fillRect(x, y + 40, pw, 90);
    avatar(ctx, x + 60, y + 86, 30, o.name[0], o.color || '#1f9e8f');
    ctx.fillStyle = '#22202c'; ctx.font = '800 30px Poppins'; ctx.textBaseline = 'middle'; ctx.fillText(o.name, x + 104, y + 88);
    let yy = y + 170;
    for (const m of o.msgs) {
      if (m[0] > o.t) continue;
      const me = m[1] === 'me';
      ctx.font = '600 32px Poppins';
      const tw = Math.min(380, ctx.measureText(m[2]).width) + 44;
      const bx = me ? x + pw - tw - 24 : x + 24;
      const age = o.t - m[0];
      const k = clamp(age / 0.15, 0, 1);
      ctx.save(); ctx.globalAlpha = a * k;
      rr(ctx, bx, yy, tw, 70, 30); ctx.fillStyle = me ? '#3b82f6' : '#dcd8e6'; ctx.fill();
      ctx.fillStyle = me ? '#fff' : '#1d1b26'; ctx.fillText(m[2], bx + 22, yy + 36);
      ctx.restore();
      yy += 88;
    }
    ctx.restore();
  }

  function drawLoading(ctx, o, lt, dur) {
    const a = clamp(lt / 0.2, 0, 1);
    const p = lerp(o.p0 || 0, o.p1 == null ? 1 : o.p1, clamp(lt / Math.max(0.1, dur * 0.85), 0, 1));
    ctx.save(); ctx.globalAlpha = a;
    const w = 520, h = 46, x = W / 2 - w / 2 + (o.dx || 0), y = o.y || 170;
    ctx.font = '800 34px Poppins'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 9; ctx.strokeText(o.text || 'LOADING...', x + w / 2, y - 22);
    ctx.fillStyle = '#fff'; ctx.fillText(o.text || 'LOADING...', x + w / 2, y - 22);
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(20,20,30,0.85)'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    rr(ctx, x + 7, y + 7, (w - 14) * p, h - 14, 9); ctx.fillStyle = '#4ade80'; ctx.fill();
    ctx.font = '800 22px Poppins'; ctx.fillStyle = '#fff'; ctx.fillText(Math.round(p * 100) + '%', x + w / 2, y + 31);
    ctx.restore();
  }
  function drawSubscribe(ctx, o, lt) {
    const a = clamp(lt / 0.25, 0, 1);
    const k = lt < 0.3 ? easeOut(lt / 0.3) : (lt > 1.2 && lt < 1.45 ? 0.92 : 1);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, o.y || 800); ctx.scale(k, k);
    const clicked = lt > 1.3;
    rr(ctx, -210, -50, 420, 100, 22); ctx.fillStyle = clicked ? '#606070' : '#e62117'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '800 44px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(clicked ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 4);
    if (lt > 0.6) { // cursor
      const cx = lerp(260, 60, clamp((lt - 0.6) / 0.6, 0, 1)), cy = lerp(120, 20, clamp((lt - 0.6) / 0.6, 0, 1));
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 46); ctx.lineTo(cx + 12, cy + 34); ctx.lineTo(cx + 24, cy + 56); ctx.lineTo(cx + 32, cy + 52); ctx.lineTo(cx + 20, cy + 30); ctx.lineTo(cx + 36, cy + 30); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- actor evaluation ----------
  const NUMERIC = new Set(['x', 'y', 's', 'yaw', 'tilt', 'lean', 'bob', 'blush', 'alpha', 'headScale', 'talkGain']);
  function evalActor(a, lt, absT, shotT0) {
    const p = Object.assign({}, a);
    delete p.k;
    if (a.k) {
      for (const [kt, props] of a.k) {
        const ktAbs = kt; // absolute seconds (resolved by the shot builder)
        const dt = absT - ktAbs;
        if (dt < 0) break;
        for (const key in props) {
          if (key === 'w' || key === 'scr') {
            const from = p[key], to = props[key];
            const u = clamp(dt / (props.dur || 0.35), 0, 1), e = ease(u);
            if (from && Array.isArray(from)) p[key] = to.map((v, i) => lerp(from[i] == null ? v : from[i], v, e));
            else p[key] = to;
            if (props.walk && u < 1) { p.legs = 'walk'; p.phase = dt * 9; }
          } else if (NUMERIC.has(key) && typeof p[key] === 'number') {
            const u = clamp(dt / (props.dur || 0.3), 0, 1);
            p[key] = lerp(p[key], props[key], ease(u));
          } else if (key !== 'dur' && key !== 'walk') p[key] = props[key];
        }
      }
    }
    return p;
  }

  // ---------- main frame ----------
  let SH = [];
  E.setShots = function (shots) { SH = shots; };
  function shotAt(t) {
    let lo = 0, hi = SH.length - 1, ans = 0;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (SH[m].t0 <= t) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
  }
  E.shotAt = t => SH[shotAt(t)];
  let ENV = null;
  E.setEnv = e => ENV = e;
  function voiceLevel(t) {
    if (!ENV) return 0;
    const i = Math.floor(t * 100);
    return (ENV[i] || 0) / 99;
  }

  function camAt(sh, u) {
    const c0 = sh.cam[0], c1 = sh.cam[1] || sh.cam[0];
    const e = sh.camEase === 'linear' ? u : ease(u);
    return { z: lerp(c0[0], c1[0], e), cx: lerp(c0[1], c1[1], e), cy: lerp(c0[2], c1[2], e) };
  }

  // ---------- character glitch (RGB split + sliced bodies + jitter) ----------
  let layer = null, tintR = null, tintC = null;
  function mkCanvas() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  function layerCtx() {
    if (!layer) { layer = mkCanvas(); tintR = mkCanvas(); tintC = mkCanvas(); }
    const c = layer.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
    return c;
  }
  function tinted(dst, col) {
    const c = dst.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    c.drawImage(layer, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
    return dst;
  }
  function drawGlitch(ctx, t, k) {
    const gf = Math.floor(t * 30);                        // the glitch pattern changes every 2 frames
    const amp = Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * 0.6 + 0.4;
    const jx = (hash(gf * 3.3) - 0.5) * 18 * amp, jy = (hash(gf * 5.1) - 0.5) * 6 * amp;
    const sp = (6 + hash(gf * 2.7) * 10) * amp;           // RGB split distance
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.85; ctx.drawImage(tinted(tintR, '#ff2a55'), jx - sp, jy);
    ctx.drawImage(tinted(tintC, '#22e6ff'), jx + sp, jy);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = hash(gf * 11.7) < 0.18 ? 0.55 : 1;   // the odd flicker frame
    // body cut into horizontal bands that slide sideways
    let y = 0, b = 0;
    while (y < H) {
      const h = 18 + Math.floor(hash(gf * 7.1 + b * 1.37) * 90);
      const big = hash(gf * 1.9 + b * 3.1) > 0.62;
      const dx = (hash(gf * 4.3 + b * 2.3) - 0.5) * (big ? 90 : 10) * amp;
      ctx.drawImage(layer, 0, y, W, h, dx + jx, y + jy, W, h);
      y += h; b++;
    }
    ctx.restore();
  }

  // one 3D-background scene with its actors, occluders and props (also used for each half of a split screen)
  function drawScene(ctx, sh, t) {
    const lt = t - sh.t0, dur = sh.t1 - sh.t0, u = clamp(lt / dur, 0, 1);
    const cam = camAt(sh, u);
    // punch-in at cut
    let z = cam.z;
    if (sh.punch !== false && lt < 0.18) z *= lerp(1.035, 1, easeOut(lt / 0.18));
    let shx = 0, shy = 0;
    if (sh.shake) {
      const [s0, s1, amp] = sh.shake;
      if (lt >= s0 && lt <= s1) { const k = 1 - (lt - s0) / (s1 - s0); shx = (hash(Math.floor(t * 60)) - 0.5) * amp * k; shy = (hash(Math.floor(t * 60) + 7) - 0.5) * amp * k; }
    }
    // the background must always fill the frame: never zoom out past 1, keep room for shake, clamp the pan
    z = Math.max(z, sh.shake ? 1 + sh.shake[2] * 1.2 / H : 1);
    const tx = clamp(W / 2 - cam.cx * W * z + shx, W - W * z, 0), ty = clamp(H / 2 - cam.cy * H * z + shy, H - H * z, 0);
    const camData = G.CAMS && G.CAMS[sh.bg];

    ctx.save();
    // background
    const bgImg = sh.blur ? blurred(sh.bg, sh.blur) : E.img[sh.bg];
    if (bgImg) ctx.drawImage(bgImg, tx, ty, W * z, H * z);
    // 2D layers that sit behind the actors (e.g. a lit room seen through a window)
    for (const pr of sh.under || []) G.PROPS && G.PROPS.draw(ctx, pr, lt, t, { tx, ty, z });
    if (sh.dim) { ctx.fillStyle = `rgba(5,8,20,${sh.dim})`; ctx.fillRect(0, 0, W, H); }

    // actors
    const acts = (sh.actors || []).map(a => {
      const p = evalActor(a, lt, t, sh.t0);
      let x, y, s, depth = 0;
      if (p.w && camData) {
        const wz = p.w[2] || 0;
        const f = project(camData, [p.w[0], p.w[1], wz]);
        const hd = project(camData, [p.w[0], p.w[1], wz + 1.7]);
        x = f[0]; y = f[1]; s = (f[1] - hd[1]) / HEIGHT_UNITS * (p.size || 1); depth = f[2];
        if (p.dy) y += p.dy * s;
      } else if (p.scr) { x = p.scr[0]; y = p.scr[1]; s = p.scr[2]; depth = p.depth || 0; }
      else { x = p.x || W / 2; y = p.y || H; s = p.s || 1; }
      const P = Object.assign({}, p, { x: tx + x * z, y: ty + y * z, s: s * z, depth });
      // idle life: blink, sway
      const seed = (a.id || 'a').length * 3.7 + (a.seed || 0);
      if (P.blink == null) { const bp = (t * 0.33 + seed * 0.17) % 1; P.blink = bp < 0.035 ? 1 : 0; }
      P.seed = seed;
      P.tilt = (P.tilt || 0) + Math.sin(t * 1.1 + seed) * 0.018;
      if (P.dance) { const ph = t * 7.5 + seed; P.bob = (P.bob || 0) - Math.abs(Math.sin(ph)) * 14 * (P.dance === true ? 1 : P.dance); P.tilt += Math.sin(ph / 2) * 0.1; P.lean = (P.lean || 0) + Math.sin(ph / 2) * 0.05; }
      if (P.shiver) P.x += (hash(Math.floor(t * 40) + seed) - 0.5) * 5 * P.shiver;
      if (P.hop) P.bob = (P.bob || 0) - Math.abs(Math.sin(t * 9)) * 10;
      // lip sync: speaker's mouth follows the voice while quoted dialogue is read
      const wi = E.wordAt(t);
      const wd = WORDS[wi];
      const spk = typeof p.talk === 'boolean' ? p.talk : (sh.speaker === a.id);
      if (spk && wd && wd.q && t <= wd.e + 0.12) P.talk = clamp(voiceLevel(t) * 1.6 * (p.talkGain || 1), 0, 1);
      else if (typeof P.talk !== 'number') P.talk = 0;
      return P;
    });
    acts.sort((a, b) => (b.depth || 0) - (a.depth || 0) || (a.zi || 0) - (b.zi || 0));
    // characters glitch once in a while (sh.glitch = [start, length] in shot seconds)
    const gl = sh.glitch && acts.length && lt >= sh.glitch[0] && lt < sh.glitch[0] + sh.glitch[1];
    const actx = gl ? layerCtx() : ctx;
    for (const P of acts) {
      if (P.hidden) continue;
      if (P.clip) { actx.save(); actx.beginPath(); actx.rect(tx + P.clip[0] * z, ty + P.clip[1] * z, P.clip[2] * z, P.clip[3] * z); actx.clip(); }
      CH.draw(actx, P.who || P.id, P, t);
      if (P.clip) actx.restore();
    }
    if (gl) drawGlitch(ctx, t, (lt - sh.glitch[0]) / sh.glitch[1]);
    // foreground occluders (window frames, walls, tables) from the 3D render
    const fgImg = E.img[sh.bg + '_fg'];
    if (fgImg && (sh.blur ? sh.fg === true : sh.fg !== false)) {   // close-ups (blurred bg) are overlays: no occluders
      if (sh.blur) { ctx.save(); ctx.filter = `blur(${sh.blur}px)`; ctx.drawImage(fgImg, tx, ty, W * z, H * z); ctx.restore(); }
      else ctx.drawImage(fgImg, tx, ty, W * z, H * z);
    }
    for (const pr of sh.props || []) G.PROPS && G.PROPS.draw(ctx, pr, lt, t, { tx, ty, z });
    // custom 2D foreground items (e.g. pizza boxes stack) via callback
    if (sh.draw) sh.draw(ctx, lt, t, { tx, ty, z, u });

    if (sh.tint) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = sh.tint; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    ctx.restore();
  }
  const splitCv = [];
  function splitCanvas(k) {
    if (!splitCv[k]) { splitCv[k] = document.createElement('canvas'); splitCv[k].width = W; splitCv[k].height = H; }
    return splitCv[k];
  }

  E.draw = function (ctx, t) {
    if (!vignette) prepFx();
    const si = shotAt(t), sh = SH[si];
    const lt = t - sh.t0;
    ctx.save();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    if (sh.split) {
      // split screen: the middle half of each sub-scene, side by side, with a divider
      for (let k = 0; k < 2; k++) {
        const sub = Object.assign({ t0: sh.t0, t1: sh.t1, speaker: sh.speaker }, sh.split[k]);
        const oc = splitCanvas(k), octx = oc.getContext('2d');
        octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, W, H);
        drawScene(octx, sub, t);
        const sl = lt < 0.35 ? (1 - easeOut(lt / 0.35)) * (k ? 1 : -1) * W / 2 : 0;
        ctx.drawImage(oc, W / 4, 0, W / 2, H, k * W / 2 + sl, 0, W / 2, H);
      }
      ctx.fillStyle = '#1d2244'; ctx.fillRect(W / 2 - 8, 0, 16, H);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(W / 2 - 4, 0, 8, H);
    } else drawScene(ctx, sh, t);

    // grade + particles
    drawParticles(ctx, t, sh.particles || {});
    ctx.drawImage(vignette, 0, 0);
    // fine paper grain, fixed for the length of a shot (keeps the video easy to compress)
    ctx.save(); ctx.globalAlpha = 0.035; ctx.globalCompositeOperation = 'overlay';
    const gxo = Math.floor(hash(si + 0.5) * 512), gyo = Math.floor(hash(si + 3.5) * 512);
    for (let gx = -gxo; gx < W; gx += 512) for (let gy = -gyo; gy < H; gy += 512) ctx.drawImage(grain, gx, gy);
    ctx.restore();

    // overlays
    for (const o of sh.ui || []) {
      const ot = o.t0 == null ? sh.t0 : o.t0;
      const olt = t - ot;
      if (olt < 0 || (o.t1 != null && t > o.t1)) continue;
      if (o.type === 'clock') drawClock(ctx, o.text, clamp(olt / 0.2, 0, 1));
      else if (o.type === 'call') drawCall(ctx, o, olt);
      else if (o.type === 'texts') drawTexts(ctx, o, t);
      else if (o.type === 'label') drawLabel(ctx, Object.assign({ dur: (o.t1 || sh.t1) - ot }, o), olt);
      else if (o.type === 'phone') drawPhone(ctx, Object.assign({}, o, { t }), olt);
      else if (o.type === 'loading') drawLoading(ctx, o, olt, (o.t1 || sh.t1) - ot);
      else if (o.type === 'subscribe') drawSubscribe(ctx, o, olt);
    }
    // fades
    const fin = sh.fadeIn || 0, fout = sh.fadeOut || 0;
    let fa = 0;
    if (fin && lt < fin) fa = 1 - lt / fin;
    if (fout && sh.t1 - t < fout) fa = Math.max(fa, 1 - (sh.t1 - t) / fout);
    if (sh.flash && lt < sh.flash) { ctx.fillStyle = `rgba(255,255,255,${1 - lt / sh.flash})`; ctx.fillRect(0, 0, W, H); }
    if (fa > 0) { ctx.fillStyle = `rgba(0,0,0,${fa})`; ctx.fillRect(0, 0, W, H); }
    drawCaption(ctx, t);
    ctx.restore();
  };

  G.E = E;
})(window);
