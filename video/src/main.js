// Engine: timeline of shots -> frames. window.OP is the capture API used by tools/render.mjs.
import { W, H, FPS, clamp, lerp, ease, wob, hash, rgba, TAU } from './lib.js';
import { loadAssets } from './assets.js';
import { drawChar, POSE, FACE, blendFace, RIG, STYLE } from './chars.js';
import { CAST } from './cast.js';
import { drawAnimal } from './animals.js';
import { drawProp, HOLD } from './props.js';
import { bgCanvas, BG } from './bgs.js';
import { drawFx } from './fx.js';
import { drawOverlay } from './overlays.js';
import { buildCaptions, drawCaptions } from './captions.js';
import { buildShots } from './shots.js';
import { prepGaze, applyGaze, linkScenes } from './gaze.js';

const cv = document.getElementById('cv'), CTX = cv.getContext('2d');
let ctx = CTX; // swapped to a layer while an actor with a neon rim (a.glow) is drawn
const OP = (window.OP = { ready: false });
let SHOTS = [], WORDS = [], LINES = [], ENV = [], CAPS = [], DUR = 0;
const QS = new URLSearchParams(location.search);

function at(t) { // binary search shot index
  let lo = 0, hi = SHOTS.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].t0 <= t) lo = m; else hi = m - 1; }
  return lo;
}
const envAt = (t) => { const i = clamp(Math.round(t * FPS), 0, ENV.length - 1); return ENV[i] || 0; };
function quotedNow(t) {
  let lo = 0, hi = WORDS.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (WORDS[m].s <= t) lo = m; else hi = m - 1; }
  const w = WORDS[lo]; return w && w.q && t <= w.e + 0.18 && t >= w.s - 0.05;
}

// ---------- keyframe evaluation ----------
function segVal(segs, lt, base) {
  let v = base;
  for (const g of segs) {
    if (lt < g.t) break;
    const u = g.d > 0 ? clamp((lt - g.t) / g.d) : 1, e = (ease[g.e] || ease.io)(u);
    v = g.blend(g.from, g.to, e);
  }
  return v;
}
const num = (a, b, t) => lerp(a, b, t);
const arr2 = (a, b, t) => a.map((p, i) => p.map((v, j) => lerp(v, b[i][j], t)));
function prepActor(a, shot) {
  const K = a.k;
  a.seed = a.seed ?? hash((a.id || K).length * 13.1 + (a.x || 0) * 0.01) * 10;
  const segs = {}; const cur = {
    x: a.x ?? 960, y: a.y ?? 980, s: a.s ?? 0.6, rot: a.rot ?? 0, alpha: a.alpha ?? 1, tilt: a.tilt ?? 0, lean: a.lean ?? 0, sit: a.sit ?? 0, kneel: a.kneel ?? 0,
    arms: a.arms || (POSE[a.pose || 'stand'] || POSE.stand).arms, face: typeof a.face === 'object' ? a.face : FACE[a.face || 'neutral'] || {}, flip: a.flip ? 1 : 0,
  };
  a.base = { ...cur };
  const add = (p, t, d, to, e, blend) => { (segs[p] = segs[p] || []).push({ t, d, from: cur[p], to, e, blend }); cur[p] = to; };
  const kfs = (a.kf || []).map((k) => [shot.tm(k[0]), k[1]]).sort((p, q) => p[0] - q[0]);
  a.walks = [];
  for (const [t, ch] of kfs) {
    const d = ch.d ?? 0.35, e = ch.e ?? 'io';
    for (const p of ['x', 'y', 's', 'rot', 'alpha', 'tilt', 'lean', 'sit', 'kneel', 'flip']) if (ch[p] !== undefined) add(p, t, p === 'flip' ? 0 : d, ch[p], e, num);
    if (ch.pose) { add('arms', t, ch.pd ?? 0.22, (POSE[ch.pose] || POSE.stand).arms, 'io', arr2); (a.poseT = a.poseT || []).push([t, ch.pose]); }
    if (ch.arms) { add('arms', t, ch.pd ?? 0.22, ch.arms, 'io', arr2); (a.poseT = a.poseT || []).push([t, null]); }
    if (ch.face) add('face', t, ch.fd ?? 0.16, typeof ch.face === 'object' ? ch.face : FACE[ch.face] || {}, 'io', blendFace);
    if (ch.walk) { const [tx, ty] = ch.walk, dd = ch.d ?? 1.2; a.walks.push([t, t + dd, ch.run ? 1 : 0, cur.x, tx, cur.y, ty ?? cur.y]); add('x', t, dd, tx, 'lin', num); if (ty !== undefined) add('y', t, dd, ty, 'lin', num); }
    if (ch.anim !== undefined) (a.anims = a.anims || []).push([t, ch.anim]);
    if (ch.say !== undefined) (a.says = a.says || []).push([t, ch.say]);
    if (ch.set) (a.sets = a.sets || []).push([t, ch.set]);
    if (ch.gaze !== undefined) (a.gazes = a.gazes || []).push([t, ch.gaze]);
  }
  a.segs = segs;
}
function stateOf(a, lt, t, shot) {
  const S = {}, K = a.k;
  for (const p of ['x', 'y', 's', 'rot', 'alpha', 'tilt', 'lean', 'sit', 'kneel', 'flip']) S[p] = segVal(a.segs[p] || [], lt, a.base[p]);
  S.arms = segVal(a.segs.arms || [], lt, a.base.arms); S.face = { ...segVal(a.segs.face || [], lt, a.base.face) };
  let anim = a.anim; if (a.anims) for (const [tt, v] of a.anims) if (lt >= tt) anim = v;
  let extra = {}; if (a.sets) for (const [tt, v] of a.sets) if (lt >= tt) extra = { ...extra, ...v };
  Object.assign(S, a.opt || {}, extra);
  S.flip = S.flip > 0.5; S.t = t; S.lt = lt;
  const sd = a.seed;
  // idle life
  S.bob = Math.sin(t * 2.3 + sd) * 3; S.tilt += wob(t, 0.35, sd) * 0.035;
  S.arms = S.arms.map((A, i) => [A[0] + Math.sin(t * 1.7 + sd + i) * 0.025, A[1] + Math.sin(t * 1.9 + sd + i * 2) * 0.03]);
  // walking: the rig plants the feet against the real ground speed (see walkPose in chars.js)
  for (const [w0, w1, run, x0, x1, y0, y1] of a.walks) if (lt >= w0 && lt <= w1 + 0.22) {
    const dx = x1 - x0, dy = y1 - y0, dur = Math.max(w1 - w0, 0.05);
    const side = Math.abs(dx) >= Math.abs(dy) * 0.7;
    S.walk = { u: lt - w0, dur, v: Math.max(Math.hypot(dx, dy) / dur, 60), dir: side ? Math.sign(dx || 1) * (S.flip ? -1 : 1) : 0, run };
    if (lt <= w1) { S.walking = true; S.ph = (lt - w0) * (run ? 11 : 7.5); }
    if (K.startsWith('a:') && lt <= w1 && (S.pose === undefined || S.pose === 'stand' || S.pose === 'side')) S.pose = run ? 'run' : 'walk';
  }
  if (anim === 'walk' || anim === 'run') { S.walk = { u: lt, dur: 1e9, v: a.speed ?? (anim === 'run' ? 900 : 320), dir: a.dir ?? 1, run: anim === 'run' }; S.walking = true; }
  S.keepArms = a.keepArms;
  // procedural anims
  if (anim === 'shake') { S.x += Math.sin(t * 60) * 3; S.tilt += Math.sin(t * 47) * 0.02; }
  if (anim === 'tremble') { S.x += Math.sin(t * 70) * 1.6; }
  if (anim === 'bounce') { S.bob -= Math.abs(Math.sin(t * 7)) * 40; }
  if (anim === 'jump') { S.bob -= Math.abs(Math.sin(t * 5)) * 80; }
  if (anim === 'nod') { S.tilt += Math.sin(t * 9) * 0.06; S.headY = Math.abs(Math.sin(t * 9)) * 8; }
  if (anim === 'headshake') { S.tilt += Math.sin(t * 13) * 0.1; }
  if (anim === 'wave') { const i = 1; S.arms = S.arms.map((A, k) => (k === i ? [A[0], A[1] + Math.sin(t * 13) * 0.35] : A)); }
  if (anim === 'gesture') { S.arms = S.arms.map((A, k) => [A[0] + Math.sin(t * 4.5 + k * 2) * 0.12, A[1] + Math.sin(t * 5 + k) * 0.35]); }
  if (anim === 'sway') { S.lean += Math.sin(t * 1.6 + sd) * 0.05; }
  if (anim === 'chew') { S.face.mouth = (S.face.mouth || 0) + Math.max(0, Math.sin(t * 13)) * 0.22; }
  if (anim === 'sob') { S.bob += Math.abs(Math.sin(t * 9)) * 5; S.tilt += Math.sin(t * 9) * 0.02; }
  // blink
  const per = 3.2 + (sd % 1.6), ph = (t + sd * 3.7) % per;
  S.blink = ph < 0.11 || S.face.closed;
  // talking: mouth follows the voice on quoted words
  let talk = a.talk; if (a.says) for (const [tt, v] of a.says) if (lt >= tt) talk = v;
  if (talk && quotedNow(t)) { const e = envAt(t); S.face.mouth = Math.max(S.face.mouth || 0, clamp((e - 0.08) * 1.25, 0, 0.95)); S.talking = e; }
  return S;
}

// ---------- shots ----------
function prepShot(sh) {
  const words = WORDS.filter((w) => w.line >= sh.l0 && w.line <= sh.l1);
  sh.tm = (m) => {
    if (typeof m === 'number') return m <= 1.0001 && !sh.abs ? m * (sh.t1 - sh.t0) : m;
    if (m[0] === '+') return +m.slice(1);
    if (m[0] === '-') return sh.t1 - sh.t0 - +m.slice(1);
    if (m.startsWith('w:')) { let [wd, n] = m.slice(2).split('#'); n = +(n || 1); wd = wd.toLowerCase(); let c = 0; const end = wd.endsWith('>'); if (end) wd = wd.slice(0, -1);
      for (const w of words) if (w.w.toLowerCase().replace(/[^a-z0-9$]/g, '').startsWith(wd.replace(/[^a-z0-9$]/g, '')) && ++c === n) return (end ? w.e : w.s) - sh.t0;
      console.error('marker not found', m, sh.l0); return 0; }
    if (m.startsWith('L')) { const li = +m.slice(1); return LINES[li].s - sh.t0; }
    return 0;
  };
  for (const a of sh.actors) prepActor(a, sh);
  prepGaze(sh, words, segVal);
  sh.overs = (sh.over || []).map((o) => ({ ...o, t: o.at !== undefined ? sh.tm(o.at) : 0, te: o.until !== undefined ? sh.tm(o.until) : 1e9 }));
  sh.sfxT = (sh.sfx || []).map(([n, m, v]) => [n, sh.t0 + sh.tm(m), v ?? 1]);
}
function camAt(sh, lt) {
  const c = sh.cam, u = clamp(lt / (sh.t1 - sh.t0)), e = (ease[c.e || 'sine'])(u);
  let [x, y, z] = c.a.map((v, i) => lerp(v, c.b[i], e));
  if (c.keys) { for (const [tt, v, d] of c.keys) { const k = sh.tm(tt); if (lt >= k) { const uu = ease.io(clamp((lt - k) / (d || 0.6))); x = lerp(x, v[0], uu); y = lerp(y, v[1], uu); z = lerp(z, v[2], uu); } } }
  const hh = c.hand ?? 1; x += wob(lt, 0.4, 1) * 5 * hh; y += wob(lt, 0.33, 2) * 4 * hh;
  if (c.shake) { const sk = typeof c.shake === 'number' ? c.shake : 1; x += Math.sin(lt * 53) * 9 * sk; y += Math.cos(lt * 61) * 7 * sk; }
  if (c.shakeAt) for (const [tt, amt, d] of c.shakeAt) { const k = sh.tm(tt); if (lt >= k && lt < k + (d || 0.6)) { const f = 1 - (lt - k) / (d || 0.6); x += Math.sin(lt * 57) * 16 * amt * f; y += Math.cos(lt * 63) * 12 * amt * f; } }
  if (!c.free) { z = Math.max(z, 1); const hw = W / (2 * z), hh = H / (2 * z); x = clamp(x, hw, W - hw); y = clamp(y, hh, H - hh); }
  return [x, y, z];
}
function drawActor(a, S) {
  if (S.alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = clamp(S.alpha);
  if (S.rot) { ctx.translate(S.x, S.y); ctx.rotate(S.rot); ctx.translate(-S.x, -S.y); }
  const k = a.k;
  if (S.hold) { const h = {}; for (const sd of ['L', 'R']) { const v = S.hold[sd]; if (v) h[sd] = Array.isArray(v) ? HOLD(v[0], { ...v[1], t: S.t }) : HOLD(v, { t: S.t }); } S.hold = h; }
  if (CAST[k]) a.out = drawChar(ctx, CAST[k], S);
  else if (k.startsWith('a:')) drawAnimal(ctx, k.slice(2), S, a);
  else if (k.startsWith('p:')) drawProp(ctx, k.slice(2), S, a);
  ctx.restore();
}
function drawShot(sh, t) {
  const lt = t - sh.t0;
  const [cx, cy, cz] = camAt(sh, lt);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(cz, 0, 0, cz, W / 2 - cx * cz, H / 2 - cy * cz);
  const B = BG[sh.bg] || BG.plain;
  const img = bgCanvas(sh.bg, sh.bgo, sh.blur);
  ctx.drawImage(img, 0, 0, W, H);
  if (B.anim) B.anim(ctx, t, sh.bgo || {}, lt);
  if (sh.under) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); sh.under(ctx, sh); ctx.restore(); } // thumbnails: grade and lights behind the actors
  // actors (by layer, then y)
  const st = sh.actors.map((a) => [a, stateOf(a, lt, t, sh)]);
  applyGaze(sh, lt, st);
  st.sort((p, q) => (p[0].z ?? 0) - (q[0].z ?? 0) || (p[0].z === undefined && q[0].z === undefined ? p[1].y - q[1].y : 0));
  for (const [a, S] of st) if (!a.screen) { if (a.glow) glowActor(a, S); else drawActor(a, S); }
  if (B.front) B.front(ctx, t, sh.bgo || {}, lt);
  for (const f of sh.fx || []) drawFx(ctx, f, t, lt, sh);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const [a, S] of st) if (a.screen) drawActor(a, S);
  // grade + vignette
  const gr = sh.grade ?? B.grade;
  if (gr) { ctx.save(); ctx.globalCompositeOperation = gr.mode || 'soft-light'; ctx.fillStyle = gr.c; ctx.globalAlpha = gr.a ?? 0.35; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (sh.dark) { ctx.fillStyle = `rgba(8,4,20,${sh.dark})`; ctx.fillRect(0, 0, W, H); }
  vignette(sh.vig ?? B.vig ?? 0.5);
  for (const o of sh.overs) if (lt >= o.t && lt < o.te) {
    // name tags (and any overlay with world: true) are pinned to the set, so they follow the camera
    const oo = (o.k === 'name' && o.world !== false) || o.world ? { ...o, x: (o.x - cx) * cz + W / 2, y: (o.y - cy) * cz + H / 2 } : o;
    drawOverlay(ctx, oo, lt - o.t, t, sh);
  }
}
// thumbnail look (a.glow): the actor goes on its own layer, then is laid down with a coloured halo, a dark outline,
// a neon rim light on its edges and optional depth-of-field blur. glow: [colour, blur, passes] or
// { c, blur, n, line, lw, rim, rimD: [dx, dy], rimA, dof }
let LAY = null, SIL = null;
const layer = (c) => { if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); return c; };
function glowActor(a, S) {
  LAY = layer(LAY); const L = LAY.getContext('2d'); L.setTransform(CTX.getTransform());
  ctx = L; drawActor(a, S); ctx = CTX;
  const g = a.glow, o = Array.isArray(g) ? { c: g[0], blur: g[1], n: g[2] } : g;
  let src = LAY;
  if (o.dof) { const d = layer(); const x = d.getContext('2d'); x.filter = `blur(${o.dof}px)`; x.drawImage(LAY, 0, 0); src = d; }
  CTX.save(); CTX.setTransform(1, 0, 0, 1, 0, 0);
  if (o.c) { CTX.shadowColor = o.c; CTX.shadowBlur = o.blur ?? 34; for (let i = 0; i < (o.n ?? 2); i++) CTX.drawImage(src, 0, 0); CTX.shadowBlur = 0; CTX.shadowColor = 'transparent'; }
  const tint = (col) => { SIL = layer(SIL); const x = SIL.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W, H); return SIL; };
  const ring = (col, lw) => { const s2 = tint(col); for (let k = 0; k < 20; k++) { const an = (k / 20) * Math.PI * 2; CTX.drawImage(s2, Math.cos(an) * lw, Math.sin(an) * lw); } };
  if (o.neon) { CTX.shadowColor = o.neon; CTX.shadowBlur = 14; ring(o.neon, (o.lw ?? 5) + (o.nw ?? 5)); CTX.shadowBlur = 0; CTX.shadowColor = 'transparent'; } // neon outline outside the ink line
  if (o.line) ring(o.line, o.lw ?? 5);
  CTX.drawImage(src, 0, 0);
  if (o.rim) { // light catching the edges: the silhouette minus itself shifted away from the light
    const r = tint(o.rim), x = r.getContext('2d'); const [dx, dy] = o.rimD ?? [10, 6]; x.globalCompositeOperation = 'destination-out'; x.drawImage(src, dx, dy); x.globalCompositeOperation = 'source-over';
    CTX.globalCompositeOperation = 'screen'; CTX.globalAlpha = o.rimA ?? 0.9; CTX.filter = 'blur(2px)'; CTX.drawImage(r, 0, 0); CTX.filter = 'none'; CTX.globalAlpha = 1; CTX.globalCompositeOperation = 'source-over';
  }
  CTX.restore();
}
let VIG = null;
function vignette(a) {
  if (!VIG) { VIG = document.createElement('canvas'); VIG.width = W; VIG.height = H; const v = VIG.getContext('2d'), g = v.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(10,4,24,0)'); g.addColorStop(1, 'rgba(10,4,24,1)'); v.fillStyle = g; v.fillRect(0, 0, W, H); }
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(VIG, 0, 0); ctx.restore();
}
function draw(t) {
  t = clamp(t, 0, DUR - 1e-3);
  const i = at(t), sh = SHOTS[i];
  drawShot(sh, t);
  // transitions
  const lt = t - sh.t0, td = sh.tr === 'dip' ? 0.28 : sh.tr === 'flash' ? 0.25 : 0;
  if (sh.tr === 'dip' && lt < td) { ctx.fillStyle = `rgba(6,3,14,${1 - lt / td})`; ctx.fillRect(0, 0, W, H); }
  if (sh.tr === 'flash' && lt < td) { ctx.fillStyle = `rgba(255,250,240,${(1 - lt / td) * 0.85})`; ctx.fillRect(0, 0, W, H); }
  const nx = SHOTS[i + 1];
  if (nx && nx.tr === 'dip' && nx.t0 - t < 0.28) { ctx.fillStyle = `rgba(6,3,14,${1 - (nx.t0 - t) / 0.28})`; ctx.fillRect(0, 0, W, H); }
  if (sh.fadeOut && sh.t1 - t < sh.fadeOut) { ctx.fillStyle = `rgba(0,0,0,${1 - (sh.t1 - t) / sh.fadeOut})`; ctx.fillRect(0, 0, W, H); }
}

async function boot() {
  try {
    const f = new FontFace('Inter', 'url(assets/Inter-Black.otf)', { weight: '900' }); await f.load(); document.fonts.add(f);
    await loadAssets();
    WORDS = await (await fetch('data/words.json')).json(); LINES = await (await fetch('data/lines.json')).json(); ENV = await (await fetch('data/env.json')).json();
    DUR = LINES[LINES.length - 1].e + 2.2;
    SHOTS = buildShots(LINES, WORDS, DUR);
    for (const s of SHOTS) prepShot(s);
    linkScenes(SHOTS);
    CAPS = buildCaptions(WORDS);
    OP.ready = true;
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
}
OP.duration = () => DUR;
OP.draw = (t) => { draw(t); return true; };
OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
OP.shots = () => SHOTS.map((s, i) => ({ id: i, at: s.t0, end: s.t1, note: `${s.bg} L${s.l0}-${s.l1}` }));
OP.captions = () => CAPS.map((c) => ({ s: c.s, e: c.e, text: c.words.map((w) => w.w).join(' ') }));
OP.cues = () => { const out = []; for (const s of SHOTS) for (const [n, t, v] of s.sfxT) out.push({ n, t: +t.toFixed(3), v }); return out; };
OP.bgs = () => Object.keys(BG);
OP.gaze = (t) => { const sh = SHOTS[at(t)], lt = t - sh.t0, st = sh.actors.map((a) => [a, stateOf(a, lt, t, sh)]); applyGaze(sh, lt, st);
  return { l0: sh.l0, bg: sh.bg, a: st.filter(([a]) => a.spk).map(([a, S]) => ({ k: a.k, x: Math.round(S.x), s: +S.s.toFixed(2), why: S.gzWhy, turn: +(S.turn ?? 0).toFixed(2), pitch: +(S.pitch ?? 0).toFixed(2), talk: !!S.talking })) }; };
// a still from a shot that is not in the film (thumbnails: src/thumbs.js); lt = seconds into the shot
OP.still = async (name, toon = false) => {
  const { THUMBS, fonts } = await import('./thumbs.js'); await fonts(); const T = THUMBS[name];
  if (toon) { await loadAssets('assets/chars_toon/'); STYLE.bigEyes = true; } // flat 2D finish of the same images (tools/toon.py) + big cartoon eyes for Cody
  const sh = { l0: -1, l1: -1, actors: [], ...T.shot, t0: 0, t1: 1e4, abs: true };
  sh.actors = sh.actors.filter(Boolean); prepShot(sh); drawShot(sh, T.at ?? 2);
  if (T.post) { ctx.setTransform(1, 0, 0, 1, 0, 0); T.post(ctx, sh); }
  return cv.toDataURL('image/png');
};
boot();
// interactive preview: ?t=12.5 or play
if (!QS.has('capture')) {
  const wait = setInterval(() => { if (!OP.ready) return; clearInterval(wait); let t = +(QS.get('t') || 0); const t0 = performance.now() - t * 1000; const loop = () => { draw((performance.now() - t0) / 1000); requestAnimationFrame(loop); }; if (QS.has('play')) loop(); else draw(t); window.DONE = true; }, 50);
}
