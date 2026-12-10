// ---------------------------------------------------------------------------
// Scene engine: shots, camera, actors, captions, speech bubbles, cards, FX.
// Everything is a pure function of the frame number (deterministic render).
// ---------------------------------------------------------------------------
const DUR = 968.7, NF = Math.round(DUR * FPS);
const LS = i => LINES[i].s, LE = i => LINES[i].e;
const WS = (i, k) => LINES[i].words[Math.min(k, LINES[i].words.length - 1)].s;

// ---------- authoring helpers (used by shots.js) ----------
const SHOTS = [];
function S(at, bg, cam, A, o = {}) { SHOTS.push(Object.assign({ at, bg, cam, A: A || [] }, o)); }
const a = (w, x, y, s, o = {}) => Object.assign({ w, x, y, s }, o);
const p = (name, x, y, s = 1, o = {}) => Object.assign({ p: name, x, y, s }, o);

// reusable sets: same staging, different cameras (keeps continuity across cuts)
function SET(bg, A, O = []) { return { bg, A, O }; }
function SS(at, st, cam, over = {}, o = {}) {
  const A = st.A.map((x, i) => Object.assign({}, x, over[i] || {}));
  if (over.add) A.push(...over.add);
  S(at, o.bg || st.bg, cam, A, Object.assign({}, o, { O: st.O.concat(o.O || []) }));
}
function headC(ac) {
  const def = CH[ac.w], m = CHARMETA[def.head], B = BODY[def.body];
  const pn = typeof ac.p === 'string' ? ac.p : Array.isArray(ac.p) ? ac.p[0][1] : 'stand';
  const P = poseParams(pn); const sit = P.sit || 0, crouch = P.crouch || 0;
  const hs = m.scale * B.head * (ac.hs || 1);
  const legs = B.th * lerp(1, 0.32, sit) * lerp(1, 0.55, crouch) + B.sh * lerp(1, 0.75, crouch) + B.foot;
  const neckY = legs + B.torso + B.neck * (def.head === 'girl' ? 0.3 : 1);
  return [ac.x, ac.y - ac.s * (neckY + (m.neck[1] - m.head.y) * hs * 0.5)];
}
const cu = (ac, z = 2.4, dx = 0) => { const [x, y] = headC(ac); return [x + dx, y + 0.1 * H / z, z]; };
const ms = (ac, z = 1.6, dx = 0) => { const [x, y] = headC(ac); return [x + dx, y + 0.3 * H / z, z]; };
const two = (a1, a2, z = 1.4) => { const [x1, y1] = headC(a1), [x2, y2] = headC(a2); return [(x1 + x2) / 2, (y1 + y2) / 2 + 0.25 * H / z, z]; };
const held = (h, who = 'baby', s = 0.4, o = {}) => a(who, h.x + (h.f ? -1 : 1) * 12 * h.s / 0.62, h.y - h.s * 255 + 75 * h.s / 0.62, s, Object.assign({ p: 'baby', z: (h.z || 0) + 0.5, noShadow: 1 }, o));

// absolute time of a key: number = seconds after shot start; 'L12' line start; 'L12.3' word 3 of line 12; 'E12' line end
function absT(k, t0) {
  if (typeof k === 'number') return t0 + k;
  if (typeof k === 'string') {
    const m = /^([LE])(\d+)(?:\.(\d+))?([+-][\d.]+)?$/.exec(k);
    if (m) { const i = +m[2]; let v = m[1] === 'E' ? LE(i) : (m[3] !== undefined ? WS(i, +m[3]) : LS(i)); if (m[4]) v += parseFloat(m[4]); return v; }
  }
  return t0;
}
function atTime(at) {
  if (typeof at === 'number') return Math.max(0, LS(at) - 0.12);
  if (Array.isArray(at)) return WS(at[0], at[1]) - 0.08 + (at[2] || 0);
  if (at && at.t !== undefined) return at.t;
  return absT(at, 0) - 0.08;
}

// ---------- prepare ----------
let CAPS = [], BUBS = [], SFX = [];
const HELD = {
  phone: { upright: 1, dy: 46 }, sign: { upright: 1, dy: 60, s: 1.1 }, clipboard: { upright: 1, dy: 50 }, planner: { upright: 1, dy: 50 }, mug: { upright: 1, dy: 40 },
  cocoa: { upright: 1, dy: 40 }, balloon: { upright: 1, dy: 30 }, bottle: { upright: 1, dy: 40 }, paper: { upright: 1, dy: 50 }, contract: { upright: 1, dy: 50 },
  book: { upright: 1, dy: 60 }, gluestick: { upright: 1, dy: 30 }, lottery: { upright: 1, dy: 30 }, flashlight: { dy: 40 }, spoon: { dy: 30 }, fork: { dy: 30 },
  pencil: { upright: 1, dy: 30 }, pen: { dy: 30 }, testPaper: { upright: 1, dy: 50 }, box: { upright: 1, dy: 60, s: 0.8 }, cane: { upright: 1, dy: 20 }, gymbag: { upright: 1, dy: 10 }, daisies: { upright: 1, dy: 60 }, fridgeLetter: { upright: 1, dy: 50 },
};
function heldSpec(h) { if (!h) return null; if (typeof h === 'string') h = { p: h }; return Object.assign({}, HELD[h.p] || {}, h); }

function prepare() {
  SHOTS.forEach(s => { s.t0 = atTime(s.at); });
  SHOTS.sort((x, y) => x.t0 - y.t0);
  SHOTS[0].t0 = 0;
  SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR + 1; s.idx = i; });
  // per-actor resolved tracks
  for (const s of SHOTS) {
    s.A.forEach((ac, j) => {
      ac.seedN = (hash(j * 131 + s.idx * 7 + ac.w.length) * 1000) | 0;
      ac.Pk = keys(ac.p, s.t0, 'stand'); ac.Ek = keys(ac.e, s.t0, 'neutral');
      ac.hl = heldSpec(ac.hl); ac.hr = heldSpec(ac.hr);
      if (CH[ac.w] && CH[ac.w].prop === 'cane' && !ac.hr && !ac.nocane) ac.hr = heldSpec('cane');
      if (ac.mv) ac.mvK = ac.mv.map(k => [absT(k[0], s.t0), k[1], k[2]]);
    });
    (s.O || []).forEach(o => { if (o.mv) o.mvK = o.mv.map(k => [absT(k[0], s.t0), k[1], k[2]]); });
    (s.C || []).forEach(cd => { cd.ta = absT(cd.at ?? 0, s.t0); cd.tb = cd.to !== undefined ? absT(cd.to, s.t0) : s.t1; });
    for (const x of (s.sfx || [])) { const [name, k, vol] = Array.isArray(x) ? x : [x, 0, 1]; SFX.push({ t: absT(k, s.t0), name, vol: vol ?? 1 }); }
  }
  buildText();
}
function keys(v, t0, def) {
  if (v === undefined) return [[t0, def]];
  if (!Array.isArray(v)) return [[t0, v]];
  return v.map(k => [absT(k[0], t0), k[1]]);
}
function shotAt(t) { let lo = 0, hi = SHOTS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].t0 <= t) lo = m; else hi = m - 1; } return SHOTS[lo]; }

// ---------- captions & bubbles ----------
const isEmph = w => /[A-Z]{2,}/.test(w.replace(/[^A-Za-z]/g, '')) && w.replace(/[^A-Za-z]/g, '') === w.replace(/[^A-Za-z]/g, '').toUpperCase() && w.replace(/[^A-Za-z]/g, '').length > 1 && !/^(TV|I'm|OK)$/.test(w.replace(/[^A-Za-z']/g, ''));
function buildText() {
  CAPS = []; BUBS = [];
  for (const L of LINES) {
    let inQ = false; const ws = L.words.map(w => { const startQ = w.w.startsWith('"'); if (startQ) inQ = true; const q = inQ; if (w.w.replace(/[.,!?]+$/, '').endsWith('"') || w.w.endsWith('"')) inQ = false; return { w: w.w, s: w.s, e: w.e, q }; });
    const hasQ = ws.some(w => w.q);
    const sh = shotAt(L.s + 0.05);
    const spk = hasQ ? findSpeaker(L) : null;
    let quoteWords = [];
    if (spk) {
      quoteWords = ws.filter(w => w.q);
      const segs = []; let cur = [];
      ws.forEach(w => { if (w.q) cur.push(w); else if (cur.length) { segs.push(cur); cur = []; } }); if (cur.length) segs.push(cur);
      const txt = segs.map(sg => sg.map(w => w.w.replace(/"/g, '')).join(' ').replace(/,$/, '.')).join(' ');
      const spA = spk.j >= 0 ? SHOTS[spk.shot].A[spk.j] : null;
      BUBS.push({ think: !!(spA && spA.think), line: L.i, t0: quoteWords[0].s - 0.05, t1: Math.max(L.e + 0.5, quoteWords[quoteWords.length - 1].e + 0.9), txt, spk, words: quoteWords, shout: /[A-Z]{3,}/.test(txt.replace(/^I /, '')) || /!$/.test(txt) });
    }
    void sh;
    const cw = spk ? ws.filter(w => !w.q) : ws;
    // chunk
    let ch = [];
    const flush = () => { if (ch.length) { CAPS.push({ line: L.i, words: ch, t0: ch[0].s, t1: ch[ch.length - 1].e }); ch = []; } };
    for (let k = 0; k < cw.length; k++) {
      const w = cw[k]; ch.push(w);
      const len = ch.map(x => x.w).join(' ').length;
      const endP = /[.!?]["]?$/.test(w.w), comma = /[,;:]["]?$/.test(w.w);
      const gap = k + 1 < cw.length ? cw[k + 1].s - w.e : 0;
      if (endP || (comma && ch.length >= 2) || ch.length >= 4 || len > 22 || gap > 0.45) flush();
    }
    flush();
  }
  // extend each caption to the next one (no flicker), max +0.6s
  for (let i = 0; i < CAPS.length; i++) { const nx = CAPS[i + 1]; CAPS[i].t1 = Math.min(nx ? nx.t0 - 0.02 : CAPS[i].t1 + 0.6, CAPS[i].t1 + 0.6); }
}
function findSpeaker(L) {
  // the actor flagged spk in the shot that covers the quote
  const sh = shotAt(L.s + 0.1);
  const j = sh.A.findIndex(x => x.spk === true || x.spk === L.i || (Array.isArray(x.spk) && x.spk.includes(L.i)));
  if (j >= 0) return { shot: sh.idx, j };
  if (sh.bub) return { shot: sh.idx, j: -1, pos: sh.bub };
  return null;
}

// ---------- actor evaluation ----------
const POSEC = {}; function poseC(n) { return POSEC[n] || (POSEC[n] = poseParams(n)); }
const EXPC = {}; function exprC(n) { return EXPC[n] || (EXPC[n] = exprParams(n)); }
function trackAt(K, t, dur, blendFn, getter, ease = E.io) {
  let i = 0; while (i + 1 < K.length && K[i + 1][0] <= t) i++;
  const cur = getter(K[i][1]);
  if (i === 0 || t - K[i][0] >= dur) return cur;
  const prev = getter(K[i - 1][1]);
  return blendFn(prev, cur, ease((t - K[i][0]) / dur));
}
function blendExpr(x, y, u) { const o = {}; for (const k of EXPR_KEYS) o[k] = lerp(x[k], y[k], u); return o; }
const GEST = ['explain', 'stand', 'chest', 'shrug', 'explain', 'handUp', 'relaxed', 'point'];
const backE = u => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
function interpMv(K, t) {
  if (t <= K[0][0]) return [K[0][1], K[0][2], 0];
  for (let i = 0; i + 1 < K.length; i++) { const A_ = K[i], B_ = K[i + 1]; if (t < B_[0]) { const u = (t - A_[0]) / (B_[0] - A_[0]); const e = E.io(u); return [lerp(A_[1], B_[1], e), lerp(A_[2], B_[2], e), Math.hypot(B_[1] - A_[1], B_[2] - A_[2]) > 2 ? 1 : 0]; } }
  const L_ = K[K.length - 1]; return [L_[1], L_[2], 0];
}
function evalActor(ac, s, t, f) {
  const tt = t;
  let P = trackAt(ac.Pk, tt, ac.pd || 0.3, blendPose, poseC, backE);
  P = Object.assign({}, P, { aL: P.aL.slice(), aR: P.aR.slice(), lL: P.lL.slice(), lR: P.lR.slice() });
  if (ac.osc) for (const [k, i, amp, fr, ph] of ac.osc) { const v = Math.sin(t * fr + (ph || 0)) * amp; if (i === null) P[k] = (P[k] || 0) + v; else P[k][i] += v; }
  let Ex = Object.assign({}, trackAt(ac.Ek, tt, 0.2, blendExpr, exprC));
  const seed = ac.seedN;
  const talking = ac.talk && (ac.talk === true || (Array.isArray(ac.talk) ? ac.talk.some(i => t >= LS(i) - 0.05 && t <= LE(i) + 0.1) : (t >= LS(ac.talk) - 0.05 && t <= LE(ac.talk) + 0.1)));
  // auto gestures while talking (only when no explicit pose track)
  if (talking && ac.p === undefined && !ac.nog) {
    const win = 1.25, k = Math.floor((t + hash(seed) * 3) / win);
    const g1 = GEST[Math.floor(hash(k * 17 + seed) * GEST.length)], g0 = GEST[Math.floor(hash((k - 1) * 17 + seed) * GEST.length)];
    const u = backE(clamp(((t + hash(seed) * 3) - k * win) / 0.32, 0, 1));
    const gp = blendPose(poseC(g0), poseC(g1), u);
    P.aL = gp.aL; P.aR = gp.aR; P.hL = gp.hL; P.hR = gp.hR; P.headTilt += gp.headTilt;
  }
  // lip sync
  if (talking) {
    const amp = AMP[clamp(f, 0, AMP.length - 1)] || 0;
    const o = clamp((amp - 0.1) * 1.05, 0, 1);
    Ex.open = Math.max(Ex.open, o * 0.85); Ex.mw = Math.max(Ex.mw * 0.8, 0.72 + o * 0.25); Ex.teeth = Math.max(Ex.teeth, o > 0.5 ? 0.4 : 0);
  }
  if (ac.mouth !== undefined) Ex.open = ac.mouth;
  // position
  let x = ac.x, y = ac.y, moving = 0;
  if (ac.mvK) { const r = interpMv(ac.mvK, t); x = r[0]; y = r[1]; moving = r[2]; }
  // walk cycle
  let bob = 0, sway = 0;
  if ((ac.walk && moving) || ac.walkAlways) {
    const ph = t * (ac.walkRate || 7.5) + seed;
    const sn = Math.sin(ph);
    P.lL = [3 + Math.max(0, sn) * 14, -Math.max(0, sn) * 30]; P.lR = [3 + Math.max(0, -sn) * 14, -Math.max(0, -sn) * 30];
    bob = -Math.abs(Math.cos(ph)) * 10; sway = sn * 3;
    if (ac.p === undefined) { P.aL = [10 + sn * 10, 6 - sn * 14]; P.aR = [10 - sn * 10, 6 + sn * 14]; }
  }
  // idle life
  const idleLean = wob(t, 0.45, seed) * 1.6 + sway;
  let headTilt = wob(t, 0.38, seed + 5) * 2.5 + (ac.tilt || 0);
  if (talking) headTilt += Math.sin(t * 3.1 + seed) * 2.2;
  let look = ac.look;
  if (!look) look = [wob(t, 0.25, seed + 9) * 0.35, 0];
  // hop/bounce helper (e.g. bounced on knee, excited)
  if (ac.bounce) bob += -Math.abs(Math.sin(t * (ac.bounceRate || 9))) * ac.bounce;
  let alpha = 1; if (ac.fade) { alpha = clamp((t - absT(ac.fade[0], s.t0)) / ac.fade[1], 0, 1); if (ac.fade[1] < 0) alpha = 1 - clamp((t - absT(ac.fade[0], s.t0)) / -ac.fade[1], 0, 1); }
  let rot = (ac.rot || 0) + (ac.rock ? Math.sin(t * ac.rock[1]) * ac.rock[0] : 0); if (ac.rotK) rot = trackAt(keys(ac.rotK, s.t0, 0), t, 0.4, (p0, p1, u) => lerp(p0, p1, u), v => v);
  if (ac.shiver) { x += Math.sin(t * 40) * ac.shiver; }
  return { who: ac.w, x, y, s: ac.s, flip: ac.f, P, E: Ex, look, bob, lean: idleLean + (ac.lean || 0), headTilt, alpha: alpha * (ac.alpha ?? 1), holdL: ac.hl, holdR: ac.hr, earsRed: ac.earsRed, tie: ac.tie, acc: ac.acc, rot, sweatBig: ac.sweatBig, armsBehind: ac.behind, noShadow: ac.noShadow, headScale: ac.hs, headY: ac.headY, headX: ac.headX, seed, legs: ac.legs, flash: ac.flash, glow: ac.glow };
}
// approximate head geometry in world coords (for bubbles / labels)
function headGeom(ac, A) {
  const def = CH[ac.w], m = CHARMETA[def.head], B = BODY[def.body];
  const hs = m.scale * B.head * (ac.hs || 1);
  const sit = A.P.sit || 0, crouch = A.P.crouch || 0;
  const legs = B.th * lerp(1, 0.32, sit) * lerp(1, 0.55, crouch) + B.sh * lerp(1, 0.75, crouch) + B.foot;
  const neckY = legs + B.torso + B.neck * (def.head === 'girl' ? 0.3 : 1);
  const above = (m.neck[1] - m.head.y) * hs;
  return { x: A.x, top: A.y - A.s * (neckY + above), mid: A.y - A.s * (neckY + above * 0.5), r: A.s * above * 0.55 };
}

// ---------- camera ----------
function camAt(s, t) {
  const c = s.cam || [960, 540, 1];
  const u = clamp((t - s.t0) / Math.max(0.5, s.t1 - s.t0), 0, 1);
  let x, y, z;
  if (c.length >= 6) { const e = (s.camEase || E.io)(u); x = lerp(c[0], c[3], e); y = lerp(c[1], c[4], e); z = lerp(c[2], c[5], e); }
  else { x = c[0]; y = c[1]; z = c[2] * (1 + (s.still ? 0 : (s.push ?? 0.04)) * E.io(u)); }
  // snap-zoom on cut (editing style of the references)
  const dt = t - s.t0; if (!s.nopunch && dt < 0.3) z *= 1 + 0.035 * (1 - E.out(dt / 0.3));
  if (s.shake) { const k = typeof s.shake === 'number' ? s.shake : 8; const d = s.shakeT ? clamp(1 - (t - absT(s.shakeT, s.t0)) / 0.6, 0, 1) * (t >= absT(s.shakeT, s.t0) ? 1 : 0) : 1; x += wob(t, 14, 1) * k * d; y += wob(t, 14, 2) * k * d; }
  if (s.handheld !== false) { x += wob(t, 0.6, 3) * 4; y += wob(t, 0.5, 4) * 3; }
  z = Math.max(1, z);
  // keep inside the stage (+ background margin)
  const hw = W / 2 / z, hh = H / 2 / z, mg = 60;
  x = clamp(x, hw - mg, W - hw + mg); y = clamp(y, hh - mg, H - hh + mg);
  return { x, y, z };
}
function applyCam(c, cm) { c.translate(W / 2, H / 2); c.scale(cm.z, cm.z); c.translate(-cm.x, -cm.y); }
function toScreen(cm, x, y) { return [(x - cm.x) * cm.z + W / 2, (y - cm.y) * cm.z + H / 2]; }

// ---------- props in world ----------
function drawObj(c, o, s, t) {
  let x = o.x, y = o.y; if (o.mvK) { const r = interpMv(o.mvK, t); x = r[0]; y = r[1]; }
  let al = 1; if (o.fade) { const ta = absT(o.fade[0], s.t0); al = o.fade[1] > 0 ? clamp((t - ta) / o.fade[1], 0, 1) : 1 - clamp((t - ta) / -o.fade[1], 0, 1); }
  if (o.from !== undefined && t < absT(o.from, s.t0)) return;
  if (o.until !== undefined && t > absT(o.until, s.t0)) return;
  if (al <= 0) return;
  o._T = t; c.save(); c.globalAlpha *= al; c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.wob) c.rotate(Math.sin(t * 2.2) * o.wob); c.scale(o.f ? -o.s : o.s, o.s);
  if (o.shadow) groundShadow(c, 0, 0, o.shadow, 0.22);
  (PROP[o.p] || (() => { }))(c, t - s.t0, o);
  c.restore();
}

// ---------- FX ----------
const VIG = (() => { const cv = mkCanvas(W, H), c = cv.getContext('2d'); c.fillStyle = rg(c, W / 2, H / 2, H * 0.45, H * 1.05, [[0, 'rgba(10,5,25,0)'], [1, 'rgba(10,5,25,0.42)']]); c.fillRect(0, 0, W, H); return cv; })();
function snow(c, t, n = 160, heavy = 1) {
  for (let i = 0; i < n; i++) {
    const d = 0.4 + hash(i * 3 + 1) * 0.9, sp = 60 + d * 110;
    const x = ((hash(i * 7 + 2) * 2200 + Math.sin(t * 0.8 + i) * 30 * d + t * 25 * d) % 2100) - 90;
    const y = ((hash(i * 11 + 5) * 1300 + t * sp) % 1250) - 80;
    fillEll(c, x, y, 2.5 * d * heavy + 1, 2.5 * d * heavy + 1, `rgba(255,255,255,${0.5 + d * 0.35})`);
  }
}
function confetti(c, t, t0) {
  const cols = ['#EF5350', '#42A5F5', '#FFCA28', '#66BB6A', '#AB47BC', '#FF8A65'];
  for (let i = 0; i < 120; i++) {
    const x = hash(i * 5 + 1) * 1920 + Math.sin(t * 2 + i) * 40, y = -40 + ((hash(i * 9 + 3) * 1200 + (t - t0) * (180 + hash(i) * 160)) % 1200);
    c.save(); c.translate(x, y); c.rotate(t * 4 + i); fillRR(c, -9, -5, 18, 10, 2, cols[i % 6]); c.restore();
  }
}
function dust(c, t, col = 'rgba(255,240,210,0.5)') { for (let i = 0; i < 40; i++) { const x = (hash(i * 13) * 1920 + t * (8 + hash(i) * 10)) % 1920, y = (hash(i * 17) * 1080 + Math.sin(t * 0.5 + i) * 40) % 1080; fillEll(c, x, y, 2 + hash(i * 3) * 3, 2 + hash(i * 3) * 3, col); } }

// ---------- overlays: speech bubbles ----------
function wrapWords(c, txt, maxW) { const ws = txt.split(' '), lines = []; let cur = ''; for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (c.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; } if (cur) lines.push(cur); return lines; }
function drawBubble(c, b, t, ax, ay, side) {
  const age = t - b.t0, left = b.t1 - t;
  const sc = age < 0.22 ? backE(clamp(age / 0.22, 0, 1)) : left < 0.15 ? clamp(left / 0.15, 0, 1) : 1;
  if (sc <= 0) return;
  const size = 50;
  c.save(); c.font = `600 ${size}px Fredoka`;
  const lines = wrapWords(c, b.txt, 620);
  const tw = Math.max(...lines.map(l => c.measureText(l).width));
  const bw = tw + 70, bh = lines.length * size * 1.18 + 44;
  // place bubble above-and-beside the head
  let bx = ax + side * 80 - (side < 0 ? bw : 0), by = ay - bh - 60;
  if (by < 30) by = 30;
  bx = clamp(bx, 30, W - bw - 30);
  const tailX = clamp(ax + side * 20, bx + 40, bx + bw - 40), tailY = by + bh;
  c.translate(tailX, tailY); c.scale(sc, sc); c.translate(-tailX, -tailY);
  c.shadowColor = 'rgba(20,10,40,0.25)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
  c.fillStyle = '#FFFFFF'; c.strokeStyle = '#2A2140'; c.lineWidth = 5;
  if (b.think) {
    rr(c, bx, by, bw, bh, bh / 2); c.fill(); c.shadowColor = 'transparent'; c.stroke();
    for (let i = 0; i < 3; i++) { const r = 16 - i * 4, px = lerp(tailX, ax, (i + 1) / 4), py = lerp(tailY, ay, (i + 1) / 4) + 10; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke(); }
  } else if (b.shout) {
    c.beginPath(); const cx = bx + bw / 2, cy = by + bh / 2, n = 22;
    for (let i = 0; i <= n * 2; i++) { const an = i / (n * 2) * TAU, r = i % 2 ? 1 : 1.13; c.lineTo(cx + Math.cos(an) * (bw / 2 + 10) * r, cy + Math.sin(an) * (bh / 2 + 8) * r); }
    c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.stroke();
  } else {
    rr(c, bx, by, bw, bh, 34); c.fill(); c.shadowColor = 'transparent'; c.stroke();
  }
  // tail
  if (!b.think) {
  c.beginPath(); c.moveTo(tailX - 22, tailY - 4); c.lineTo(ax + side * 6, Math.min(ay - 8, tailY + 54)); c.lineTo(tailX + 14, tailY - 4); c.closePath(); c.fillStyle = '#fff'; c.fill();
  c.beginPath(); c.moveTo(tailX - 22, tailY); c.lineTo(ax + side * 6, Math.min(ay - 8, tailY + 54)); c.lineTo(tailX + 14, tailY); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(tailX - 19, tailY - 8, 31, 8);
  }
  // text (words light up as they're spoken)
  c.textAlign = 'left'; c.textBaseline = 'middle';
  let wi = 0;
  lines.forEach((ln, li) => {
    const lw = c.measureText(ln).width; let x = bx + (bw - lw) / 2; const y = by + 22 + size * 0.62 + li * size * 1.18;
    for (const w of ln.split(' ')) {
      const ww = b.words[Math.min(wi, b.words.length - 1)]; const spoken = t >= (ww ? ww.s - 0.03 : 0);
      c.fillStyle = spoken ? '#231942' : 'rgba(35,25,66,0.32)'; c.fillText(w, x, y); x += c.measureText(w + ' ').width; wi++;
    }
  });
  c.restore();
}

// ---------- overlays: captions ----------
let capIdx = 0;
function drawCaptions(c, t, s) {
  if (s.cap === false) return;
  // find active caption
  let cur = null; for (let i = Math.max(0, capIdx - 3); i < CAPS.length; i++) { const k = CAPS[i]; if (k.t0 - 0.05 <= t && t < k.t1) { cur = k; capIdx = i; break; } if (k.t0 > t + 1) break; }
  if (!cur) { for (let i = 0; i < CAPS.length; i++) { const k = CAPS[i]; if (k.t0 - 0.05 <= t && t < k.t1) { cur = k; capIdx = i; break; } } }
  if (!cur) return;
  const age = t - (cur.t0 - 0.05);
  const pop = backE(clamp(age / 0.16, 0, 1));
  const size = 70; c.save(); c.font = `700 ${size}px Fredoka`;
  const words = cur.words.map(w => ({ w: w.w.replace(/^"|"$/g, '').replace(/"([.,!?]?)$/, '$1'), s: w.s, e: w.e, emph: isEmph(w.w) }));
  const sp = c.measureText(' ').width;
  const widths = words.map(w => c.measureText(w.w).width * (w.emph ? 1.12 : 1));
  const total = widths.reduce((x, y) => x + y, 0) + sp * (words.length - 1);
  const y = (s.capY || 930) + Math.sin(t * 2.1) * 4;
  let x = W / 2 - total / 2;
  c.translate(W / 2, y); c.scale(pop, pop); c.translate(-W / 2, -y);
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  words.forEach((w, i) => {
    const active = t >= w.s - 0.04 && t < (words[i + 1] ? words[i + 1].s - 0.04 : cur.t1);
    const ws = (w.emph ? 1.12 : 1) * (active ? 1.08 : 1);
    const cx = x + widths[i] / 2;
    c.save(); c.translate(cx, y - (active ? 4 : 0)); c.scale(ws, ws);
    c.font = `700 ${size}px Fredoka`;
    const ww = c.measureText(w.w).width;
    c.fillStyle = 'rgba(20,10,40,0.45)'; c.fillText(w.w, -ww / 2 + 4, 7);
    c.strokeStyle = '#1D1238'; c.lineWidth = 13; c.strokeText(w.w, -ww / 2, 0);
    c.fillStyle = active ? '#FFE14F' : w.emph ? '#FF9F43' : '#FFFFFF'; c.fillText(w.w, -ww / 2, 0);
    c.restore();
    x += widths[i] + sp;
  });
  c.restore();
}

// ---------- overlays: cards ----------
function popIn(t, ta, d = 0.25) { return backE(clamp((t - ta) / d, 0, 1)); }
function outFade(t, tb, d = 0.2) { return clamp((tb - t) / d, 0, 1); }
function bigText(c, s, x, y, size, col = '#FFFFFF', stroke = '#1D1238', rot = 0) { text(c, s, x + 5, y + 8, { size, color: 'rgba(20,10,40,0.4)', font: 'Nunito', weight: 900, rot }); text(c, s, x, y, { size, color: col, stroke, sw: size * 0.16, font: 'Nunito', weight: 900, rot }); }
function phoneFrame(c, x, y, w, h) { c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 30; c.shadowOffsetY = 14; fillRR(c, x - w / 2, y - h / 2, w, h, 54, '#1C1F26'); c.restore(); fillRR(c, x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32, 40, '#FFFFFF'); fillRR(c, x - 60, y - h / 2 + 26, 120, 22, 11, '#1C1F26'); }
const CARD = {
  big(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 420); c.scale(sc, sc); c.rotate(d.rot || 0); bigText(c, d.t, 0, 0, d.size || 150, d.col || '#FFE14F'); if (d.s) bigText(c, d.s, 0, (d.size || 150) * 0.72, (d.size || 150) * 0.38, '#FFFFFF'); c.restore(); },
  stamp(c, d, t) { const age = t - d.ta; if (age < 0) return; const sc = age < 0.18 ? lerp(2.2, 1, E.in(age / 0.18)) : 1; const al = outFade(t, d.tb); c.save(); c.globalAlpha = al * (age < 0.18 ? age / 0.18 : 1); c.translate(d.x || W / 2, d.y || 420); c.rotate(d.rot ?? -0.18); c.scale(sc, sc); c.font = `900 ${d.size || 150}px Nunito`; const w = c.measureText(d.t).width; c.strokeStyle = d.col || '#E53935'; c.lineWidth = 14; rr(c, -w / 2 - 40, -(d.size || 150) * 0.66, w + 80, (d.size || 150) * 1.32, 20); c.stroke(); text(c, d.t, 0, 6, { size: d.size || 150, color: d.col || '#E53935', font: 'Nunito', weight: 900 }); c.restore(); },
  label(c, d, t, ctx2) { const A = ctx2.heads[d.a]; if (!A) return; const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; const [hx, hy] = A; const side = d.side || (hx < W / 2 ? 1 : -1); const x = clamp(hx + side * 260, 260, W - 260), y = clamp(hy - 40 + (d.dy || 0), 120, H - 220); c.save(); c.translate(x, y); c.scale(sc, sc); c.scale(1.35, 1.35); c.font = '900 52px Nunito'; const w = Math.max(c.measureText(d.t).width, d.s ? c.measureText(d.s).width * 0.66 : 0) + 60; c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 16; c.shadowOffsetY = 8; fillRR(c, -w / 2, -42, w, d.s ? 128 : 84, 18, d.col || '#FFE14F'); c.shadowColor = 'transparent'; text(c, d.t, 0, 0, { size: 52, color: '#1D1238', font: 'Nunito', weight: 900 }); if (d.s) text(c, d.s, 0, 56, { size: 34, color: '#1D1238', font: 'Fredoka', weight: 600 }); c.restore(); },
  list(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || 1380, d.y || 200); c.scale(sc, sc); const n = d.items.length; c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; fillRR(c, -330, -40, 660, n * 96 + 60, 26, 'rgba(255,255,255,0.96)'); c.shadowColor = 'transparent'; d.items.forEach((it, i) => { const ti = absT(it[2] ?? 0, d.ta); const u = popIn(t, ti, 0.2); if (u <= 0) return; c.save(); c.translate(0, 30 + i * 96); c.scale(u, u); text(c, it[0], -300, 0, { size: 42, color: '#333', font: 'Fredoka', weight: 600, align: 'left' }); text(c, it[1], 300, 0, { size: 52, color: '#2E7D32', font: 'Nunito', weight: 900, align: 'right' }); c.restore(); }); c.restore(); },
  compare(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(W / 2, d.y || 330); c.scale(sc, sc); for (const [k, side] of [[d.l, -1], [d.r, 1]]) { const u = side < 0 ? 1 : popIn(t, d.ta + (d.delay ?? 0.8), 0.25); if (u <= 0) continue; c.save(); c.translate(side * 340, 0); c.scale(u, u); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; fillRR(c, -270, -150, 540, 300, 30, side < 0 ? '#FFE14F' : '#7FD1FF'); c.shadowColor = 'transparent'; text(c, k[0], 0, -80, { size: 46, color: '#1D1238', font: 'Fredoka', weight: 700 }); text(c, k[1], 0, 30, { size: 110, color: '#1D1238', font: 'Nunito', weight: 900 }); if (k[2]) text(c, k[2], 0, 110, { size: 34, color: '#1D1238', font: 'Fredoka', weight: 600 }); c.restore(); } if (d.vs !== false) bigText(c, 'VS', 0, 0, 80, '#FFFFFF'); c.restore(); },
  count(c, d, t) { const u = clamp((t - d.ta) / (d.dur || 1.2), 0, 1); const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; const v = Math.round(lerp(d.from || 0, d.to, E.out(u))); const s = (d.pre || '') + v.toLocaleString('en-US') + (d.post || ''); c.save(); c.translate(d.x || W / 2, d.y || 400); c.scale(sc, sc); bigText(c, s, 0, 0, d.size || 150, d.col || '#FFE14F'); if (d.s) bigText(c, d.s, 0, (d.size || 150) * 0.75, (d.size || 150) * 0.36, '#FFFFFF'); c.restore(); },
  phone(c, d, t) {
    const sc = popIn(t, d.ta, 0.3) * outFade(t, d.tb); if (sc <= 0) return;
    const x = d.x || W / 2, y = d.y || 540, w = 470, h = 900;
    c.save(); c.translate(x, y + (1 - sc) * 300); c.scale(sc * (d.s || 0.95), sc * (d.s || 0.95)); c.translate(-x, -y);
    phoneFrame(c, x, y, w, h);
    const L = x - w / 2 + 40, R = x + w / 2 - 40, T = y - h / 2 + 80;
    const m = d.mode;
    if (m === 'views') {
      fillRR(c, L, T, R - L, 300, 16, '#2B2B33'); fillEll(c, (L + R) / 2, T + 150, 54, 54, 'rgba(255,255,255,0.85)'); fillPoly(c, [(L + R) / 2 - 16, T + 120, (L + R) / 2 - 16, T + 180, (L + R) / 2 + 30, T + 150], '#E53935');
      text(c, 'Baby answers fire exam', L, T + 340, { size: 30, color: '#111', font: 'Fredoka', weight: 700, align: 'left' }); text(c, 'questions?!', L, T + 378, { size: 30, color: '#111', font: 'Fredoka', weight: 700, align: 'left' });
      const u = clamp((t - d.ta) / (d.dur || 2), 0, 1); const v = Math.round(lerp(d.from || 0, d.to || 60000, E.out(u)));
      text(c, v.toLocaleString('en-US') + ' views', L, T + 440, { size: 40, color: '#E53935', font: 'Nunito', weight: 900, align: 'left' });
      for (let i = 0; i < 3; i++) { fillEll(c, L + 26, T + 530 + i * 70, 22, 22, ['#FFB74D', '#81C784', '#64B5F6'][i]); fillRR(c, L + 64, T + 516 + i * 70, 260 - i * 40, 14, 7, '#DDD'); fillRR(c, L + 64, T + 538 + i * 70, 180, 12, 6, '#EEE'); }
    } else if (m === 'comments') {
      text(c, 'Comments', L, T + 10, { size: 40, color: '#111', font: 'Fredoka', weight: 700, align: 'left' });
      const cm = d.items || [];
      cm.forEach((it, i) => { const u = popIn(t, d.ta + 0.3 + i * 0.4, 0.2); if (u <= 0) return; c.save(); c.translate(L, T + 90 + i * 150); c.scale(u, u); fillEll(c, 28, 28, 28, 28, ['#FFB74D', '#81C784', '#64B5F6', '#F06292'][i % 4]); text(c, it[0], 74, 12, { size: 24, color: '#777', font: 'Fredoka', weight: 600, align: 'left' }); const ls = wrapWords(c, it[1], 300); ls.forEach((ln, k) => text(c, ln, 74, 52 + k * 36, { size: 30, color: '#111', font: 'Fredoka', weight: it[2] ? 700 : 600, align: 'left' })); c.restore(); });
    } else if (m === 'calls') {
      text(c, 'Recents', L, T + 10, { size: 44, color: '#111', font: 'Fredoka', weight: 700, align: 'left' });
      const n = d.n || 9; for (let i = 0; i < n; i++) { const ti = d.ta + 0.2 + i * (d.gap || 0.22); if (t < ti) continue; const yy = T + 80 + i * 66; text(c, 'Tyler', L + 10, yy, { size: 36, color: '#111', font: 'Fredoka', weight: 600, align: 'left' }); text(c, 'outgoing', L + 10, yy + 26, { size: 20, color: '#999', font: 'Fredoka', weight: 600, align: 'left' }); text(c, 'No answer', R, yy + 6, { size: 26, color: '#E53935', font: 'Fredoka', weight: 600, align: 'right' }); line(c, L, yy + 44, R, yy + 44, '#EEE', 2); }
    } else if (m === 'news') {
      fillRR(c, L, T, R - L, 60, 10, '#C62828'); text(c, 'BREAKING', (L + R) / 2, T + 32, { size: 36, color: '#fff', font: 'Nunito', weight: 900 });
      const ls = d.lines || []; ls.forEach((ln, i) => { const u = popIn(t, d.ta + 0.3 + i * 0.5, 0.2); if (u <= 0) return; text(c, ln, L, T + 120 + i * 56, { size: 38, color: '#111', font: 'Nunito', weight: 900, align: 'left' }); });
      if (d.photo) { fillRR(c, L, T + 120 + ls.length * 56, R - L, 260, 14, '#CFD8DC'); fillEll(c, (L + R) / 2, T + 220 + ls.length * 56 + 40, 70, 80, '#B0BEC5'); }
    } else if (m === 'voicemail') {
      text(c, 'Voicemail', L, T + 10, { size: 44, color: '#111', font: 'Fredoka', weight: 700, align: 'left' });
      fillRR(c, L, T + 70, R - L, 150, 20, '#F2F2F7'); text(c, 'Keith (Producer)', L + 24, T + 115, { size: 34, color: '#111', font: 'Fredoka', weight: 700, align: 'left' }); text(c, '4:00', R - 24, T + 115, { size: 34, color: '#E53935', font: 'Nunito', weight: 900, align: 'right' });
      for (let i = 0; i < 40; i++) fillRR(c, L + 24 + i * 8.6, T + 180 - (8 + hash(i) * 30) / 2, 5, 8 + hash(i) * 30, 2, i / 40 < (t - d.ta) / 3 ? '#E53935' : '#BBB');
    } else if (m === 'video') {
      fillRR(c, L, T, R - L, 380, 16, '#1E1E24'); if (d.draw) d.draw(c, L, T, R - L, 380, t); text(c, d.title || '', L, T + 430, { size: 30, color: '#111', font: 'Fredoka', weight: 700, align: 'left' });
      if (d.views) text(c, d.views, L, T + 480, { size: 34, color: '#E53935', font: 'Nunito', weight: 900, align: 'left' });
    }
    c.restore();
  },
  note(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 420); c.rotate(-0.04); c.scale(sc, sc); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; fillRR(c, -360, -170, 720, 340, 6, '#FFF8C4'); c.shadowColor = 'transparent'; for (let i = 0; i < 5; i++) line(c, -330, -90 + i * 60, 330, -90 + i * 60, 'rgba(100,150,220,0.3)', 2); const ls = d.t.split('\n'); ls.forEach((ln, i) => text(c, ln, 0, -50 + i * 80, { size: 58, color: '#2B2B5A', font: 'Fredoka', weight: 600, rot: 0 })); c.restore(); },
  date(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 400); c.scale(sc, sc); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; fillRR(c, -200, -200, 400, 400, 30, '#FFFFFF'); c.shadowColor = 'transparent'; fillRR(c, -200, -200, 400, 110, 30, '#E53935'); c.fillStyle = '#E53935'; c.fillRect(-200, -120, 400, 30); text(c, d.m, 0, -138, { size: 64, color: '#fff', font: 'Nunito', weight: 900 }); text(c, d.d, 0, 60, { size: 190, color: '#1D1238', font: 'Nunito', weight: 900 }); c.restore(); },
  tvbug(c, d, t) { const al = clamp((t - d.ta) / 0.2, 0, 1) * outFade(t, d.tb); if (al <= 0) return; c.save(); c.globalAlpha = al; fillRR(c, 60, 50, 150, 60, 10, '#E53935'); text(c, 'LIVE', 135, 81, { size: 40, color: '#fff', font: 'Nunito', weight: 900 }); if (d.t) { const u = E.out(clamp((t - d.ta - 0.3) / 0.35, 0, 1)); c.save(); c.beginPath(); c.rect(80, 820, 1300 * u, 140); c.clip(); fillRR(c, 80, 830, 1300, 76, 8, d.col || '#1E3A8A'); text(c, d.t, 110, 869, { size: 48, color: '#fff', font: 'Nunito', weight: 900, align: 'left' }); if (d.s) { fillRR(c, 80, 906, 900, 50, 8, '#FFE14F'); text(c, d.s, 110, 932, { size: 34, color: '#1D1238', font: 'Fredoka', weight: 700, align: 'left' }); } c.restore(); } if (d.ch) text(c, d.ch, W - 130, 82, { size: 40, color: 'rgba(255,255,255,0.85)', font: 'Nunito', weight: 900 }); c.restore(); },
  clock(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 380); c.scale(sc, sc); fillRR(c, -260, -110, 520, 220, 30, '#14141C'); const v = d.flip && t > absT(d.flip[0], d.ta) ? d.flip[1] : d.t; text(c, v, 0, 6, { size: 150, color: '#FF3B30', font: 'Nunito', weight: 900 }); if (d.am) text(c, d.am, 210, -70, { size: 34, color: '#FF3B30', font: 'Nunito', weight: 900 }); c.restore(); },
  icon(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || 1500, d.y || 420); c.scale(sc * (d.s || 1), sc * (d.s || 1)); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; fillEll(c, 0, 0, 190, 190, d.bg || '#FFFFFF'); c.shadowColor = 'transparent'; c.save(); c.beginPath(); c.arc(0, 0, 180, 0, TAU); c.clip(); (ICON[d.i] || (() => { }))(c, t - d.ta); c.restore(); if (d.t) bigText(c, d.t, 0, 240, 52, '#FFFFFF'); c.restore(); },
  photo(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 420); c.rotate(d.rot || -0.05); c.scale(sc, sc); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 24; fillRR(c, -230, -270, 460, 540, 8, '#FAFAFA'); c.shadowColor = 'transparent'; c.save(); rr(c, -200, -240, 400, 400, 4); c.clip(); c.fillStyle = d.bgc || '#B3D4F0'; c.fillRect(-200, -240, 400, 400); if (d.who) { const P = poseC(d.pose || 'stand'), Ex = exprC(d.expr || 'happy'); drawActor(c, { who: d.who, x: 0, y: 330, s: d.as || 0.62, P, E: Ex, noShadow: true }, t); } c.restore(); text(c, d.t || '', 0, 210, { size: 42, color: '#333', font: 'Fredoka', weight: 700 }); c.restore(); },
  white(c, d, t) { const u = clamp((t - d.ta) / (d.dur || 0.5), 0, 1); c.save(); c.globalAlpha = d.rev ? u : 1 - u; c.fillStyle = d.col || '#fff'; c.fillRect(0, 0, W, H); c.restore(); },
  bars(c, d, t) { const u = E.io(clamp((t - d.ta) / 0.5, 0, 1)); fillRR(c, 0, 0, W, 110 * u, 0, '#000'); fillRR(c, 0, H - 110 * u, W, 110 * u, 0, '#000'); },
  ruler(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 250); c.scale(sc, sc); fillRR(c, -420, -50, 840, 100, 10, '#FFD54F'); for (let i = 0; i <= 24; i++) line(c, -400 + i * 33.3, -50, -400 + i * 33.3, -50 + (i % 2 ? 22 : 40), '#5D4037', 4); text(c, d.t || '8–12 INCHES', 0, 22, { size: 42, color: '#5D4037', font: 'Nunito', weight: 900 }); c.restore(); },
  checklist(c, d, t) { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || 1420, d.y || 300); c.scale(sc, sc); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 20; fillRR(c, -300, -80, 600, d.items.length * 100 + 100, 24, '#FFFFFF'); c.shadowColor = 'transparent'; if (d.title) text(c, d.title, 0, -30, { size: 42, color: '#1D1238', font: 'Nunito', weight: 900 }); d.items.forEach((it, i) => { const ti = absT(it[1] ?? 0, d.ta); const done = t >= ti; const yy = 50 + i * 100; fillRR(c, -260, yy - 30, 60, 60, 12, done ? '#43A047' : '#E0E0E0'); if (done) { c.strokeStyle = '#fff'; c.lineWidth = 10; c.beginPath(); c.moveTo(-248, yy); c.lineTo(-234, yy + 16); c.lineTo(-210, yy - 16); c.stroke(); } text(c, it[0], -170, yy, { size: 44, color: '#1D1238', font: 'Fredoka', weight: 600, align: 'left' }); if (it[2] && done) { c.save(); line(c, -180, yy, -180 + c.measureText(it[0]).width + 200, yy, '#E53935', 6); c.restore(); } }); c.restore(); },
};
CARD.crosshair = (c, d, t) => { const sc = popIn(t, d.ta) * outFade(t, d.tb); if (sc <= 0) return; c.save(); c.translate(d.x || W / 2, d.y || 540); c.scale(sc, sc); c.rotate((1 - sc) * 1.2); c.strokeStyle = '#FF3B30'; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 130, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.stroke(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) line(c, dx * 90, dy * 90, dx * 190, dy * 190, '#FF3B30', 10); c.restore(); };
const ICON = {
  hydrant(c) { c.translate(0, 150); PROP.hydrant(c, 0, {}); },
  blower(c) { fillRR(c, -120, -60, 200, 120, 40, '#FF7043'); fillRR(c, 60, -30, 120, 60, 20, '#455A64'); for (let i = 0; i < 4; i++) fillEll(c, 200 + i * 30, -40 + i * 26, 14, 8, 'rgba(160,200,255,0.8)'); },
  alarm(c) { fillEll(c, 0, 0, 120, 120, '#ECEFF1'); fillEll(c, 0, 0, 80, 80, '#CFD8DC'); fillEll(c, 50, -50, 16, 16, '#E53935'); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(229,57,53,0.7)'; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 140 + i * 30, -0.5, 0.5); c.stroke(); } },
  bowling(c) { fillRR(c, -14, 0, 28, 200, 10, '#E0B26A'); for (let i = 0; i < 6; i++) fillEll(c, (i % 2 ? 6 : -6), 30 + i * 30, 6, 3, '#C79A4A'); fillEll(c, 0, -70, 90, 90, '#3949AB'); for (const [x, y] of [[-20, -100], [10, -110], [-5, -80]]) fillEll(c, x, y, 10, 10, '#1A237E'); },
  broom(c) { fillRR(c, -10, -160, 20, 220, 6, '#8D6E63'); fillRR(c, -140, 50, 280, 50, 10, '#5D4037'); for (let i = 0; i < 18; i++) fillRR(c, -130 + i * 15, 96, 8, 60, 3, '#6D4C41'); },
  fridge(c) { fillRR(c, -90, -150, 180, 300, 20, '#E8EEF2'); line(c, -90, -40, 90, -40, '#B0BEC5', 6); c.fillStyle = 'rgba(255,250,200,0.8)'; c.fillRect(-80, -30, 160, 170); },
  oatmeal(c) { fillEll(c, 0, 40, 150, 60, '#90CAF9'); fillEll(c, 0, 10, 130, 40, '#F5DEB3'); fillRR(c, 40, -150, 18, 160, 8, '#B0BEC5'); },
  teeth(c) { fillRR(c, -140, -40, 280, 80, 30, '#FFFFFF'); for (let i = 1; i < 6; i++) line(c, -140 + i * 46, -40, -140 + i * 46, 40, '#DDD', 3); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * 0.8); fillRR(c, -4, -150, 8, 40, 4, '#FFE14F'); c.restore(); } },
  corn(c) { c.rotate(0.5); fillEll(c, 0, 0, 60, 150, '#FFD54F'); for (let r = 0; r < 8; r++) for (let k = 0; k < 3; k++) fillEll(c, -24 + k * 24, -120 + r * 32, 9, 12, '#FFB300'); fillPoly(c, [-60, 60, 0, 170, 60, 60], '#7CB342'); },
  flour(c) { fillRR(c, -100, -60, 200, 120, 20, '#B0BEC5'); for (let i = 0; i < 40; i++) fillEll(c, -90 + hash(i) * 180, 80 + hash(i * 3) * 100, 5, 5, '#FFFFFF'); },
  radio(c) { fillRR(c, -140, -80, 280, 160, 20, '#8D6E63'); fillEll(c, -60, 0, 50, 50, '#5D4037'); fillRR(c, 20, -40, 90, 30, 6, '#FFE082'); line(c, 60, -80, 120, -170, '#555', 6); },
  gum(c) { fillRR(c, -40, -130, 80, 260, 10, '#F48FB1'); fillRR(c, -40, -130, 80, 70, 10, '#FFFFFF'); },
  door(c) { fillRR(c, -90, -160, 180, 320, 8, '#8D6E63'); fillEll(c, 50, 10, 12, 12, '#FFD54F'); },
  pen(c) { c.rotate(0.6); fillRR(c, -12, -150, 24, 260, 8, '#1E88E5'); fillPoly(c, [-12, 110, 12, 110, 0, 150], '#333'); },
  bones(c) { for (let i = 0; i < 3; i++) { c.save(); c.rotate(-0.6 + i * 0.6); fillRR(c, -14, -110, 28, 220, 12, '#F5F0E1'); for (const y of [-110, 110]) { fillEll(c, -14, y, 22, 22, '#F5F0E1'); fillEll(c, 14, y, 22, 22, '#F5F0E1'); } c.restore(); } },
  heart(c) { heart(c, 0, 20, 110, '#E53935'); },
  snow(c, t) { c.fillStyle = '#9FB7D6'; c.fillRect(-200, -200, 400, 400); for (let i = 0; i < 30; i++) fillEll(c, -180 + hash(i) * 360, -180 + ((hash(i * 5) * 360 + t * 80) % 360), 6, 6, '#fff'); },
};

// ---------- frame ----------
let lastShot = -1;
function renderFrame(f) {
  const t = f / FPS, s = shotAt(t);
  const c = ctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const cm = camAt(s, t);
  c.save(); applyCam(c, cm);
  drawBg(c, s.bg || 'plain');
  // world items
  const items = [];
  (s.O || []).forEach(o => items.push({ z: o.z ?? -1, o }));
  s.A.forEach((ac, j) => items.push({ z: ac.z ?? 0, ac, j }));
  items.sort((x, y) => x.z - y.z);
  const heads = [];
  for (const it of items) {
    if (it.o) { drawObj(c, it.o, s, t); continue; }
    const ac = it.ac;
    if (ac.from !== undefined && t < absT(ac.from, s.t0)) continue;
    if (ac.until !== undefined && t > absT(ac.until, s.t0)) continue;
    if (ac.hide) continue;
    const A = evalActor(ac, s, t, f);
    drawActor(c, A, t);
    const hg = headGeom(ac, A); const [sx, sy] = toScreen(cm, hg.x, hg.top); const [, my] = toScreen(cm, hg.x, hg.mid);
    heads[it.j] = [sx, sy, my];
  }
  // world-space fx
  if (s.fx && s.fx.includes('flashlight')) { }
  c.restore();
  // screen-space fx
  const fx = s.fx || [];
  if (fx.includes('snow')) snow(c, t, 170, 1);
  if (fx.includes('snowLight')) snow(c, t, 70, 0.8);
  if (fx.includes('confetti')) confetti(c, t, s.t0);
  if (fx.includes('dust')) dust(c, t);
  if (s.notes !== undefined && heads[s.notes]) { const [hx, hy] = heads[s.notes]; for (let i = 0; i < 4; i++) { const u = ((t * 0.35 + i / 4) % 1); const nx = hx + 90 + Math.sin(u * 6 + i) * 40 + i * 20, ny = hy + 40 - u * 260; c.save(); c.globalAlpha = Math.sin(u * Math.PI); text(c, i % 2 ? '\u266A' : '\u266B', nx, ny, { size: 64, color: '#FFFFFF', stroke: '#5B3FA0', sw: 8, font: 'sans-serif' }); c.restore(); } }
  if (fx.includes('pov')) { c.fillStyle = rg(c, W / 2, H / 2, 220, 900, [[0, 'rgba(255,255,255,0)'], [0.55, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0.95)']]); c.fillRect(0, 0, W, H); }
  if (fx.includes('night')) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#B4B8E6'; c.fillRect(0, 0, W, H); c.restore(); }
  if (fx.includes('warm')) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,170,90,0.35)'; c.fillRect(0, 0, W, H); c.restore(); }
  if (fx.includes('flashback')) {
    c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = 0.72; c.fillStyle = '#8A6A4A'; c.fillRect(0, 0, W, H); c.restore();
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#E9D9C0'; c.fillRect(0, 0, W, H); c.restore();
    c.drawImage(VIG, 0, 0); c.drawImage(VIG, 0, 0);
    // film scratches
    for (let i = 0; i < 3; i++) { const k = Math.floor(t * 12) * 3 + i; if (hash(k) < 0.5) line(c, hash(k * 7) * W, 0, hash(k * 7) * W + 6, H, 'rgba(255,250,230,0.18)', 2); }
  }
  if (fx.includes('bright')) { const u = clamp((t - s.t0) / Math.max(0.3, s.t1 - s.t0), 0, 1); c.save(); c.fillStyle = rg(c, W / 2, H / 2, 50, 1100, [[0, `rgba(255,255,255,${0.6 + 0.4 * u})`], [1, `rgba(255,250,235,${0.2 + 0.7 * u})`]]); c.fillRect(0, 0, W, H); c.restore(); }
  if (fx.includes('tvframe')) { c.save(); c.strokeStyle = 'rgba(0,0,0,0.9)'; c.lineWidth = 40; rr(c, 20, 20, W - 40, H - 40, 50); c.stroke(); c.restore(); }
  // speech bubbles
  for (const b of BUBS) {
    if (t < b.t0 || t > b.t1) continue;
    if (b.spk.shot !== s.idx && !(SHOTS[b.spk.shot] && t < SHOTS[b.spk.shot].t1 + 0.0)) continue;
    let ax, ay, side;
    if (b.spk.shot === s.idx && b.spk.j >= 0 && heads[b.spk.j]) { const hd = heads[b.spk.j]; ax = hd[0]; ay = hd[1] + 30; side = hd[0] > W * 0.55 ? -1 : 1; }
    else if (b.spk.pos) { ax = b.spk.pos[0]; ay = b.spk.pos[1]; side = b.spk.pos[2] || 1; }
    else continue;
    drawBubble(c, b, t, ax, ay, side);
  }
  // cards
  for (const cd of (s.C || [])) { if (t < cd.ta || t > cd.tb) continue; (CARD[cd.k] || (() => { }))(c, cd, t, { heads }); }
  // global look: vignette + grain
  c.globalAlpha = fx.includes('flashback') ? 0.6 : 0.85; c.drawImage(VIG, 0, 0); c.globalAlpha = 1;
  const g = PAT.screenGrain, gx = -Math.floor(hash(s.idx * 13 + 1) * 256), gy = -Math.floor(hash(s.idx * 13 + 7) * 256);
  if (window.GRAIN) for (let y = gy; y < H; y += 256) for (let x = gx; x < W; x += 256) c.drawImage(g, x, y);
  // shot transition flashes
  const dt = t - s.t0;
  if (s.flash && dt < 0.35) { c.fillStyle = `rgba(255,255,255,${1 - dt / 0.35})`; c.fillRect(0, 0, W, H); }
  if (s.fadeIn && dt < s.fadeIn) { c.fillStyle = `rgba(0,0,0,${1 - dt / s.fadeIn})`; c.fillRect(0, 0, W, H); }
  if (s.fadeOut && s.t1 - t < s.fadeOut) { c.fillStyle = `rgba(0,0,0,${1 - (s.t1 - t) / s.fadeOut})`; c.fillRect(0, 0, W, H); }
  drawCaptions(c, t, s);
  lastShot = s.idx;
}
window.renderFrame = renderFrame;
