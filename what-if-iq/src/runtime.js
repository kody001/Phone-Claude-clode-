// Timeline runtime: resolves shots against narration timing, renders any frame deterministically.
import { W, H, Cam, makeCanvas, grade, clamp, lerp, ease, rr, text, C } from './engine.js';
import { Set3 } from './world.js';
import { ENVS } from './envs.js';
import { drawChar, drawDog, CAST, blinkAt } from './characters.js';
import { badge } from './props.js';
import { drift } from './anim.js';

const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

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
  const h = {
    S, cam, st,
    // world-space character, depth-sorted with any live props in the shot
    char(who, x, z, p = {}, o = {}) {
      const sp = typeof who === 'string' ? CAST[who] : who;
      S.bill(x, o.y || 0, z, (c, sx, sy, sc) => {
        const R = (o.R || (who === 'maya' ? 0.25 : 0.31)) * sc;
        const a = drawChar(c, sp, sx, sy, R, { t: st.t, blink: blinkAt(st.t + (o.seed || 0), seedOf(who)), ...p });
        placeBadge(who, a, R, o);
        if (o.after) o.after(c, a, R, sc);
      });
    },
    // screen-space character (feet x,y; head radius R px)
    char2(who, x, y, R, p = {}, o = {}) {
      const sp = typeof who === 'string' ? CAST[who] : who;
      const a = drawChar(ctx, sp, x, y, R, { t: st.t, blink: blinkAt(st.t + (o.seed || 0), seedOf(who)), ...p });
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
  shotAt(T) { let lo = 0, hi = this.shots.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.shots[m].start <= T) lo = m; else hi = m - 1; } return this.shots[lo]; }
  bgFor(shot, cam, st) {
    const key = shot.idx + ':' + (shot.bgKey ? shot.bgKey(st) : '');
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
      cam = new Cam(typeof shot.cam === 'function' ? shot.cam(st) : shot.cam);
      if (shot.liveBg) { const S = new Set3(ctx, cam); ENVS[shot.env](S, { clockVal: typeof shot.iq === 'number' ? shot.iq : 1, ...(typeof shot.envOpts === 'function' ? shot.envOpts(st) : shot.envOpts || {}) }); S.flush(); }
      else ctx.drawImage(this.bgFor(shot, cam, st), 0, 0);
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
