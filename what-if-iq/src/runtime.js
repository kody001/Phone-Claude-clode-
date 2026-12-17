// Timeline runtime: resolves shots against narration timing, renders any frame deterministically.
import { W, H, Cam, makeCanvas, grade, clamp, lerp, ease, rr, text, C } from './engine.js';
import { Set3 } from './world.js';
import { ENVS } from './envs.js';
import { drawChar, drawDog, CAST, blinkAt } from './characters.js';
import { badge } from './props.js';
import { drift, walk, walkSpeed, STEP_HZ } from './anim.js';

const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

// ---------- cinematography (reference style) ----------
// Re-aim any shot camera: orbit around its target (3/4 angles into the room), lower/wider lens, tracking offset.
function targetOf(c) {
  if (c.tx !== undefined) return { tx: c.tx, ty: c.ty, tz: c.tz, dist: c.dist };
  const D = 4.5, y = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180;
  return { tx: c.x + Math.sin(y) * Math.cos(p) * D, ty: c.y - Math.sin(p) * D, tz: c.z + Math.cos(y) * Math.cos(p) * D, dist: D };
}
export function orbit(c, { dyaw = 0, dpitch = 0, kdist = 1, kfov = 1, dtx = 0, dtz = 0 } = {}) {
  const T = targetOf(c), yaw = c.yaw + dyaw, pitch = c.pitch + dpitch, dist = T.dist * kdist, fov = c.fov * kfov;
  const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
  const fx = Math.sin(y) * Math.cos(p), fy = -Math.sin(p), fz = Math.cos(y) * Math.cos(p);
  const tx = T.tx + dtx, tz = T.tz + dtz;
  return { x: tx - fx * dist, y: T.ty - fy * dist, z: tz - fz * dist, yaw, pitch, fov, roll: c.roll || 0, tx, ty: T.ty, tz, dist };
}
const STEP_T = 0.5 / STEP_HZ;
function pathAt(pts, t) {
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const a = pts[i - 1], b = pts[i], u = (t - a[0]) / (b[0] - a[0] || 1); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  const l = pts[pts.length - 1]; return [l[1], l[2]];
} // time between footfalls: walks end with the feet together

export function buildTimeline(shots, lines, timing) {
  const byId = new Map(timing.lines.map(l => [l.id, l]));
  const findLine = (prefix) => {
    const p = norm(prefix);
    const L = lines.find(l => norm(l.text).startsWith(p)) || lines.find(l => norm(l.text).includes(p));
    if (!L) throw new Error('No line matches: ' + prefix);
    return byId.get(L.id);
  };
  const out = shots.map((s, i) => {
    let start = 0;
    if (s.at !== undefined) {
      const L = findLine(s.at);
      let tt = L.start;
      if (s.word !== undefined && L.words) { const w = L.words[Math.min(s.word, L.words.length - 1)]; tt = w ? w.start : L.start; }
      else if (s.frac) tt = lerp(L.start, L.end, s.frac);
      start = tt + (s.off || 0);
    }
    if (i === 0) start = 0;
    return { ...s, idx: i, start };
  });
  for (let i = 1; i < out.length; i++) if (out[i].start <= out[i - 1].start + 0.25) out[i].start = out[i - 1].start + 0.25;
  let iq = null; for (const s of out) { if (s.iq !== undefined) iq = s.iq; else s.iq = iq; }
  for (let i = 0; i < out.length; i++) out[i].end = i + 1 < out.length ? out[i + 1].start : timing.duration;
  return out;
}

// helper bag handed to every shot's draw()
function helpers(ctx, cam, st) {
  const S = cam ? new Set3(ctx, cam) : null;
  const seedOf = w => (typeof w === 'string' ? w.length * 7 + w.charCodeAt(0) : 3);
  const placeBadge = (who, a, R, o) => {
    const iq = o.iq !== undefined ? o.iq : (who === 'cody' ? st.shot.iq : null);
    if (iq === null || iq === undefined || iq === false) return;
    const ba = o.badgeA ?? 1; if (ba <= 0) return;
    badge(ctx, a.top[0], a.top[1] - R * 0.3, iq, R, { glow: iq >= 1000 ? 1 : iq >= 300 ? 0.35 : 0, a: ba, ...(o.badge || {}) });
  };
  // Everyone in a shot acts toward each other: unless a shot says where to look, people turn to face
  // Cody (or Cody turns to whoever is talking / nearest), walkers look where they go.
  const roster = [];
  const autoYaw = (me) => {
    const p = me.p;
    if (p.view === 'back' || p.yaw !== undefined || p.look !== undefined || (p.gait && p.gait.dir) || p.lookAt === 'cam') return undefined;
    const sxOf = r => cam.proj(r.x, 1.2, r.z)[0];
    let tx = null;
    if (Array.isArray(p.lookAt)) tx = cam.proj(p.lookAt[0], p.lookAt[1] ?? 1.2, p.lookAt[2] ?? me.z)[0];
    else {
      const others = roster.filter(r => r !== me && !(r.p.noFace));
      if (!others.length) return undefined;
      const near = arr => arr.slice().sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
      let tgt = null;
      if (typeof p.lookAt === 'string') tgt = others.find(r => r.who === p.lookAt);
      if (!tgt && me.who !== 'cody') tgt = others.find(r => r.who === 'cody');
      if (!tgt) tgt = near(others.filter(r => r.p.mouth === 'talk' || r.p.talk > 0.05)) || near(others);
      if (!tgt) return undefined;
      tx = sxOf(tgt);
    }
    const dx = tx - sxOf(me);
    if (Math.abs(dx) < 12) return undefined;
    return Math.sign(dx) * clamp(0.42 + Math.abs(dx) / W * 0.6, 0.42, 0.72);
  };
  const plan = st.plan;
  let walkerSeen = false;
  const h = {
    S, cam, st,
    // world-space character, depth-sorted with any live props in the shot
    char(who, x, z, p = {}, o = {}) {
      const sp = typeof who === 'string' ? CAST[who] : who;
      const wname = typeof who === 'string' ? who : 'extra';
      if (plan && !walkerSeen && wname === plan.who && !p.gait && !p.sit && !p.kneel) {
        walkerSeen = true;
        const left = plan.tEnd - st.t;
        if (left > 0) {
          x = x - plan.dir * left * plan.speed * (plan.axis === 'x' ? 1 : 0);
          z = z - plan.dir * left * plan.speed * (plan.axis === 'z' ? 1 : 0);
          const { aL, aR, arms: _a, headRot, lean, ...keep } = p;
          p = { ...keep, ...walk(st.t, plan.axis === 'x' ? plan.dir : 0, plan.axis === 'z' && plan.dir < 0 ? { view: p.view } : {}), mouth: p.mouth === 'talk' ? 'talk' : (p.mouth || 'smile'), eyes: p.eyes === 'closed' ? 'open' : p.eyes };
          if (plan.axis === 'z') p.yaw = 0;
        }
      }
      const me = { who: wname, x, z, p }; roster.push(me);
      S.bill(x, o.y || 0, z, (c, sx, sy, sc) => {
        const R = (o.R || (who === 'maya' ? 0.25 : 0.31)) * sc;
        const ay = autoYaw(me); const pp = ay === undefined ? p : { ...p, yaw: ay };
        const a = drawChar(c, sp, sx, sy, R, { t: st.t, seed: seedOf(who) + Math.round(x * 7), blink: blinkAt(st.t + (o.seed || 0), seedOf(who)), ...pp });
        placeBadge(who, a, R, o);
        if (o.after) o.after(c, a, R, sc);
      });
    },
    // screen-space character (feet x,y; head radius R px)
    char2(who, x, y, R, p = {}, o = {}) {
      const sp = typeof who === 'string' ? CAST[who] : who;
      const a = drawChar(ctx, sp, x, y, R, { t: st.t, seed: seedOf(who) + Math.round(x / 97), blink: blinkAt(st.t + (o.seed || 0), seedOf(who)), ...p });
      placeBadge(who, a, R, o);
      return a;
    },
    dog(x, z, p = {}, o = {}) { S.bill(x, o.y || 0, z, (c, sx, sy, sc) => drawDog(c, sx, sy, (o.R || 0.2) * sc, { t: st.t, ...p })); },
    dog2(x, y, R, p = {}) { return drawDog(ctx, x, y, R, { t: st.t, ...p }); },
    proj: (x, y, z) => cam.proj(x, y, z),
  };
  return h;
}

export class Runtime {
  constructor(shots, lines, timing) {
    this.lines = lines; this.timing = timing;
    this.shots = buildTimeline(shots, lines, timing);
    this.duration = timing.duration;
    this.cache = { idx: -1, canvas: null, key: '' };
  }
  // camera for a shot at time st.t: the shot's framing, re-angled like the reference, tracking any walker
  camFor(shot, st, plan) {
    const base = typeof shot.cam === 'function' ? shot.cam(st) : shot.cam;
    if (shot.camLock) return base;
    const T = targetOf(base), cu = T.dist < 3.3, wide = T.dist > 4.6 || base.fov >= 56;
    let dyaw = 0;
    if (Math.abs(base.yaw) < 12 && !shot.flatCam) {
      const side = shot.camSide ?? this.sideOf(shot);
      const cap = { hallway: 6, busInside: 8, street: 16, porch: 14 }[shot.env] ?? 99;
      dyaw = side * Math.min(cap, cu ? 15 : wide ? 24 : 20);
    }
    const o = { dyaw, dpitch: cu ? -3 : 0, kdist: wide ? 0.9 : 1, kfov: cu ? 1.04 : wide ? 1.1 : 1.06 };
    if (plan) { const left = Math.max(0, plan.tEnd - st.t), k = 0.85 * left * plan.speed * plan.dir; if (plan.axis === 'x') o.dtx = -k; else o.dtz = -k * 0.5; }
    const tr = this.trackFor(shot);
    if (tr) { const [x, z] = pathAt(tr.pts, st.t); if (tr.axis === 'x') o.dtx = (shot.trackK ?? 0.75) * (x - tr.x0); else o.dtz = (shot.trackK ?? 0.6) * (z - tr.z0); }
    return orbit(base, o);
  }
  // alternate the camera side shot to shot within a scene (shot / reverse-shot)
  sideOf(shot) {
    if (shot._side !== undefined) return shot._side;
    let k = 0; for (let i = shot.idx; i >= 0 && this.shots[i].env === shot.env; i--) if (this.shots[i].cam) k++;
    return (shot._side = (k % 2 ? 1 : -1) * (shot.idx % 3 === 0 ? 0.7 : 1));
  }
  // dry-run a shot (tiny canvas) at time t and record every character placed in the 3D set
  dryRun(shot, t) {
    const d = shot.end - shot.start, rec = [];
    if (!this._dry) this._dry = makeCanvas(64, 36);
    const dctx = this._dry.getContext('2d');
    const st = { t, d, p: clamp(t / d), T: shot.start + t, shot };
    const base = typeof shot.cam === 'function' ? shot.cam(st) : shot.cam;
    const h = helpers(dctx, new Cam(base), st);
    h.char = (who, x, z, p = {}, o = {}) => rec.push({ who: typeof who === 'string' ? who : 'extra', x, z, y: o.y || 0, p });
    h.char2 = () => ({ head: [0, 0, 1], top: [0, 0], feet: [0, 0], hands: { L: [0, 0, 0], R: [0, 0, 0] } });
    if (shot.cast) for (const c of shot.cast) { const [who, x, z, p] = c; h.char(who, typeof x === 'function' ? x(st) : x, typeof z === 'function' ? z(st) : z, typeof p === 'function' ? p(st) : (p || {})); }
    if (shot.draw) shot.draw(dctx, st, h);
    return rec;
  }
  // a shot whose script already has someone walking: the camera travels with them (sampled path)
  trackFor(shot) {
    if (shot._track !== undefined) return shot._track;
    shot._track = null;
    const d = shot.end - shot.start;
    if (!shot.env || shot.camLock || shot.noTrack || typeof shot.cam === 'function' || d < 1.2) return null; // function cams already follow the action
    let samples;
    try { samples = Array.from({ length: 13 }, (_, i) => { const t = d * i / 12; return { t, rec: this.dryRun(shot, t) }; }); }
    catch (e) { if (process.env.DBG) console.error('track', shot.idx, e.message); return null; }
    const mid = samples[6].rec;
    const walkers = mid.filter(r => r.p.gait && r.who !== 'extra');
    const w = walkers.find(r => r.who === 'cody') || walkers[0];
    if (!w) return null;
    const pts = samples.map(s => { const r = s.rec.find(q => q.who === w.who); return r ? [s.t, r.x, r.z, r.y] : null; }).filter(Boolean);
    if (pts.length < 6) return null;
    const xs = pts.map(q => q[1]), zs = pts.map(q => q[2]);
    const spanX = Math.max(...xs) - Math.min(...xs), spanZ = Math.max(...zs) - Math.min(...zs);
    if (Math.max(spanX, spanZ) < 0.6) return null;
    const ys = pts.map(q => q[3]); if (Math.max(...ys) - Math.min(...ys) > 0.15) return null; // climbing stairs etc: keep the authored framing
    const ref = pts[Math.floor(pts.length / 2)];
    shot._track = { who: w.who, pts, axis: spanX >= spanZ ? 'x' : 'z', x0: ref[1], z0: ref[2] };
    return shot._track;
  }
  // dry-run a shot once to learn who is standing where, then decide whether someone walks into place
  planFor(shot) {
    if (shot._plan !== undefined) return shot._plan;
    shot._plan = null;
    const d = shot.end - shot.start;
    if (!shot.env || shot.noWalk || d < 2.6 || this.trackFor(shot)) return null;
    let rec;
    try { rec = this.dryRun(shot, Math.min(d * 0.6, d - 0.1)); }
    catch (e) { if (process.env.DBG) console.error("plan", shot.idx, e.message); return null; }
    const ok = r => !r.p.gait && !r.p.sit && !r.p.kneel && r.p.view !== 'back' && !r.p.noWalk;
    const cand = rec.find(r => r.who === 'cody' && ok(r)) || rec.find(r => r.who !== 'extra' && r.who !== 'cody' && ok(r));
    if (!cand) return null;
    if (rec.some(r => r.who === cand.who && r !== cand)) return null;
    const prev = this.shots[shot.idx - 1];
    const newScene = !prev || prev.env !== shot.env;
    if (!newScene && shot.idx % 2 === 1) return null; // within a scene, every other shot someone repositions
    const other = rec.find(r => r !== cand && r.p.view !== 'back');
    const dir = other ? (Math.sign(other.x - cand.x) || 1) : (shot.idx % 2 ? 1 : -1);
    const tEnd = Math.max(STEP_T * 2, Math.round(Math.min(newScene ? 2.6 : 1.6, d * 0.45) / STEP_T) * STEP_T);
    shot._plan = { who: cand.who, dir, tEnd, speed: walkSpeed(), axis: 'x' };
    return shot._plan;
  }
  shotAt(T) { let lo = 0, hi = this.shots.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.shots[m].start <= T) lo = m; else hi = m - 1; } return this.shots[lo]; }
  bgFor(shot, cam, st, extra = '') {
    const key = shot.idx + ':' + (shot.bgKey ? shot.bgKey(st) : '') + extra;
    if (this.cache.key === key) return this.cache.canvas;
    if (!this.cache.canvas) this.cache.canvas = makeCanvas(W, H);
    const c = this.cache.canvas, x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none';
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    const S = new Set3(x, cam);
    ENVS[shot.env](S, { clockVal: typeof shot.iq === 'number' ? shot.iq : 1, ...(typeof shot.envOpts === 'function' ? shot.envOpts(st) : shot.envOpts || {}) });
    S.flush();
    if (shot.soft) { const k = shot.soft; if (!this.small || this.small.k !== k) { this.small = makeCanvas(Math.ceil(W / k), Math.ceil(H / k)); this.small.k = k; } const sc = this.small.getContext('2d'); sc.imageSmoothingEnabled = true; sc.imageSmoothingQuality = 'high'; sc.drawImage(c, 0, 0, sc.canvas.width, sc.canvas.height); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(sc.canvas, 0, 0, W, H); }
    this.cache.key = key;
    return c;
  }
  render(ctx, T) {
    const shot = this.shotAt(T);
    const t = T - shot.start, d = shot.end - shot.start;
    const st = { t, d, p: clamp(t / d), T, shot };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#1a1030'; ctx.fillRect(0, 0, W, H);
    // 2D camera move
    const mv = typeof shot.move === 'function' ? shot.move(st) : drift(shot.move || 'default', st.p, d);
    const sh = shot.shake ? shot.shake(st) : [0, 0];
    ctx.translate(W / 2 + (mv.x || 0) + sh[0], H / 2 + (mv.y || 0) + sh[1]); ctx.scale(mv.z || 1, mv.z || 1); if (mv.r) ctx.rotate(mv.r); ctx.translate(-W / 2, -H / 2);
    let cam = null;
    if (shot.cam) {
      const plan = this.planFor(shot); st.plan = plan;
      cam = new Cam(this.camFor(shot, st, plan));
      if (shot.liveBg) { const S = new Set3(ctx, cam); ENVS[shot.env](S, { clockVal: typeof shot.iq === 'number' ? shot.iq : 1, ...(typeof shot.envOpts === 'function' ? shot.envOpts(st) : shot.envOpts || {}) }); S.flush(); }
      else ctx.drawImage(this.bgFor(shot, cam, st, (plan && st.t < plan.tEnd + 0.02) || this.trackFor(shot) ? 'w' + Math.round(st.t * 60) : ''), 0, 0);
    }
    const h = helpers(ctx, cam, st);
    if (shot.bg) shot.bg(ctx, st, h);
    if (shot.cast) for (const c of shot.cast) { const [who, x, z, p, o] = c; h.char(who, typeof x === 'function' ? x(st) : x, typeof z === 'function' ? z(st) : z, typeof p === 'function' ? p(st) : (p || {}), o || {}); }
    if (shot.draw) shot.draw(ctx, st, h);
    if (h.S) h.S.flush();
    ctx.restore();
    if (shot.ui) { ctx.save(); shot.ui(ctx, st, h); ctx.restore(); }
    grade(ctx, shot.grade || {});
    // flash / fade transitions
    const fin = shot.fadeIn ?? 0, fout = shot.fadeOut ?? 0;
    let a = 0; if (fin && t < fin) a = 1 - t / fin; if (fout && t > d - fout) a = Math.max(a, (t - (d - fout)) / fout);
    if (a > 0) { ctx.fillStyle = shot.fadeCol || '#0d0818'; ctx.globalAlpha = clamp(a); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    if (shot.flash && t < 0.25) { ctx.fillStyle = '#fff'; ctx.globalAlpha = 1 - t / 0.25; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
  // sound cue sheet
  cues() {
    const out = [];
    for (const s of this.shots) {
      if (s.cut !== false && s.idx > 0) out.push({ t: s.start, s: s.cutSfx || 'cut', v: 1 });
      for (const c of s.sfx || []) { const [tt, name, vol = 1, opt = {}] = c; let at = s.start; if (typeof tt === 'number') at = tt < 0 ? s.end + tt : s.start + tt; else if (typeof tt === 'string') { const m = /^d([\d.]+)(?:([+-])([\d.]+))?$/.exec(tt); if (m) at = s.start + (+m[1]) * (s.end - s.start) + (m[2] ? (m[2] === '+' ? 1 : -1) * (+m[3]) : 0); } out.push({ t: +at.toFixed(3), s: name, v: vol, ...opt }); }
    }
    return out.sort((a, b) => a.t - b.t);
  }
}

// reference-style label card (white rounded box, bold title + subtitle) top-left
export function label(ctx, title, sub, a = 1, x = 40, y = 40) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  const sc = lerp(0.85, 1, ease.outBack(clamp(a)));
  ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '700 46px Fredoka'; const w1 = ctx.measureText(title).width; ctx.font = '600 34px Fredoka'; const w2 = sub ? ctx.measureText(sub).width : 0;
  const w = Math.max(w1, w2) + 52, hh = sub ? 116 : 76;
  ctx.shadowColor = 'rgba(20,8,40,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  rr(ctx, 0, 0, w, hh, 18); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, title, 26, 40, { size: 46, color: C.ink, align: 'left' });
  if (sub) text(ctx, sub, 26, 86, { size: 34, color: '#6a5aa8', align: 'left', weight: '600' });
  ctx.restore();
}
