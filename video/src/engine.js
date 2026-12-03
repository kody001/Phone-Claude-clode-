// Scene engine: a storyboard is a list of scenes (start anchor + elements). Every element
// knows when it appears (`at`), optionally when it leaves (`out`), how it enters (`anim`)
// and how to draw itself at time t. Everything is a pure function of t, so any frame can
// be rendered in any order (needed for parallel rendering).
import { W, H, T, timing, clamp, lerp, ease, prog, images, noise1 } from './core.js';
import * as D from './draw.js';
import * as P from './props.js';
import { drawMascot, blendArm, blendExpr, blinkAt, ARM, LEG } from './mascot.js';
import { drawStick } from './stick.js';

export const missing = [];
export const A = (x) => {
  if (x == null) return null;
  if (typeof x === 'number') return x;
  try { return T(x); } catch (e) {
    missing.push(x + ' (' + e.message + ')');
    const m = /^L(\d+)/.exec(x);
    try { return m ? T('L' + m[1]) : 0; } catch { return 0; }
  }
};

// ---------------- voice activity / lip-sync ----------------
export const audio = { env: [], speakers: {} };   // speakers: 1-based line -> speaker id ('N' = narrator)
export function lineIndexAt(t) {
  const L = timing.lines;
  let lo = 0, hi = L.length - 1, best = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (L[m].s <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return best;
}
export function speakerAt(t) {
  const i = lineIndexAt(t);
  if (i < 0) return null;
  const L = timing.lines[i];
  if (t > L.e + 0.08) return null;
  return audio.speakers[i + 1] || 'N';
}
export function level(t) {
  const e = audio.env; if (!e.length) return 0;
  const f = t * 60, i = Math.floor(f);
  const v = Math.max(e[i] || 0, (e[i + 1] || 0) * 0.7, (e[i - 1] || 0) * 0.7);
  return clamp((v - 0.08) / 0.6);
}
export function talkOf(who, t) { return speakerAt(t) === who ? level(t) : 0; }

// ---------------- element plumbing ----------------
const OUT_DUR = 0.22;
function el(o, draw) {
  return { at: A(o.at ?? 0), out: A(o.out), anim: o.anim ?? 'pop', dur: o.dur ?? 0.38, x: o.x ?? W / 2, y: o.y ?? H / 2, draw, o };
}
function renderEl(ctx, e, t) {
  if (t < e.at) return;
  if (e.out != null && t > e.out + OUT_DUR) return;
  const lt = t - e.at;
  let k = 1, alpha = 1, sx = 1, dx = 0, dy = 0, rot = 0;
  const a = e.anim;
  if (a === 'pop') { const p = clamp(lt / e.dur); k = p; sx = ease.outBack(p); alpha = clamp(p * 3); }
  else if (a === 'fade') { k = clamp(lt / e.dur); alpha = k; }
  else if (a === 'slideL') { k = ease.out(clamp(lt / e.dur)); dx = -(1 - k) * (W * 0.75); }
  else if (a === 'slideR') { k = ease.out(clamp(lt / e.dur)); dx = (1 - k) * (W * 0.75); }
  else if (a === 'slideU') { k = ease.out(clamp(lt / e.dur)); dy = (1 - k) * (H * 0.9); }
  else if (a === 'slideD') { k = ease.out(clamp(lt / e.dur)); dy = -(1 - k) * (H * 0.9); }
  else if (a === 'drop') { const p = clamp(lt / e.dur); k = p; dy = -(1 - ease.outElastic(p)) * 260; alpha = clamp(p * 4); }
  else if (a === 'spin') { const p = clamp(lt / e.dur); k = p; sx = ease.outBack(p); rot = (1 - p) * -1.2; alpha = clamp(p * 3); }
  else if (a === 'draw' || a === 'none') { k = 1; }
  if (e.out != null && t > e.out) {
    const q = clamp((t - e.out) / OUT_DUR);
    if (e.o.outAnim === 'slideL') dx -= ease.in(q) * W; else if (e.o.outAnim === 'slideR') dx += ease.in(q) * W;
    else if (e.o.outAnim === 'fade') alpha *= 1 - q; else { sx *= 1 - ease.in(q); alpha *= 1 - q; }
  }
  if (alpha <= 0.001 || sx <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  if (dx || dy) ctx.translate(dx, dy);
  if (sx !== 1 || rot) { ctx.translate(e.x, e.y); ctx.rotate(rot); ctx.scale(sx, sx); ctx.translate(-e.x, -e.y); }
  e.draw(ctx, t, lt, k);
  ctx.restore();
}

// ---------------- keyframe tracks ----------------
// keys: [[anchor, {...}], ...] -> sorted [{t, v}]
function track(keys) { return (keys || []).map(([a, v]) => ({ t: A(a), v })).sort((p, q) => p.t - q.t); }
function keyAt(tr, t) {
  let i = -1;
  for (let j = 0; j < tr.length; j++) if (tr[j].t <= t) i = j; else break;
  return i;
}
// value of a numeric property, eased between the key that set it and the previous value
function numAt(tr, t, prop, def, dur = 0.5, e = ease.inOut) {
  let prev = def, cur = def, tc = -1e9, d = dur;
  for (const k of tr) {
    if (k.t > t) break;
    if (k.v[prop] !== undefined) { prev = lerpFrom(prev, cur, tc, k.t, d, e); cur = k.v[prop]; tc = k.t; d = k.v.mv ?? dur; }
  }
  return lerpFrom(prev, cur, tc, t, d, e);
}
function lerpFrom(prev, cur, tc, t, d, e) {
  if (typeof cur !== 'number' || typeof prev !== 'number') return cur;
  return lerp(prev, cur, e(clamp((t - tc) / d)));
}
// discrete property with blend factor: returns {a: previous value, b: current value, k}
function discAt(tr, t, prop, def, dur = 0.28) {
  let prev = def, cur = def, tc = -1e9, first = true;
  for (const k of tr) {
    if (k.t > t) break;
    if (k.v[prop] !== undefined) { prev = first ? k.v[prop] : cur; cur = k.v[prop]; tc = k.t; first = false; }
  }
  return { a: prev, b: cur, k: ease.inOut(clamp((t - tc) / dur)), since: t - tc };
}
function moving(tr, t, props = ['x', 'y'], dur = 0.5) {
  for (const k of tr) if (k.t <= t && t < k.t + (k.v.mv ?? dur) && props.some(p => k.v[p] !== undefined)) return true;
  return false;
}

// ---------------- the mascot ----------------
// o: {x, y, s, at, anim, keys: [[anchor, {l, r, legs, e, tilt, lean, x, y, s, jump, look}]], stick: 'l'|'r', flip}
export function M(o = {}) {
  const tr = track([[o.at ?? 0, { l: 'relax', r: 'relax', e: 'neutral', ...(o.pose || {}) }], ...(o.keys || [])]);
  const seed = o.seed || 'elon';
  const e = el({ anim: 'pop', ...o }, (ctx, t, lt) => {
    const x = numAt(tr, t, 'x', o.x ?? W / 2), y = numAt(tr, t, 'y', o.y ?? 1000), s = numAt(tr, t, 's', o.s ?? 0.85);
    const al = discAt(tr, t, 'l', 'relax', 0.3), ar = discAt(tr, t, 'r', 'relax', 0.3);
    const ex = discAt(tr, t, 'e', 'neutral', 0.2);
    let legs = {};
    const walk = moving(tr, t, ['x']);
    if (walk) { const ph = Math.sin(t * 2 * Math.PI * 1.7); legs = { l: { u: 20 * ph, l: -8 - 10 * Math.max(0, ph) }, r: { u: -20 * ph, l: -8 - 10 * Math.max(0, -ph) } }; }
    else { const lg = discAt(tr, t, 'legs', 'stand').b; legs = typeof lg === 'string' ? (lg === 'wide' ? { l: 'wide', r: 'wide' } : { l: lg, r: lg }) : lg; }
    const jumpK = discAt(tr, t, 'jump', 0);
    const jump = jumpK.b ? Math.max(0, Math.sin(clamp(jumpK.since / 0.5) * Math.PI)) * jumpK.b : 0;
    const bounce = walk ? Math.abs(Math.sin(t * 2 * Math.PI * 1.7)) * 6 : 0;
    const talk = talkOf(o.who || 'N', t);
    const stickSide = discAt(tr, t, 'stick', o.stick || null).b;
    drawMascot(ctx, {
      x, y, s, t, seed,
      arms: { l: blendArm(al.a, al.b, al.k, 'l'), r: blendArm(ar.a, ar.b, ar.k, 'r') },
      legs, expr: blendExpr(ex.a, ex.b, ex.k),
      tilt: numAt(tr, t, 'tilt', 0, 0.35), lean: numAt(tr, t, 'lean', 0, 0.35) + (walk ? 3 : 0),
      talking: talk > 0.02 || speakerAt(t) === (o.who || 'N'), talk,
      blink: blinkAt(t, seed), stick: stickSide, stickLen: o.stickLen, jump: jump + bounce, flipX: o.flip,
      hold: o.hold,
    });
  });
  e.x = o.x ?? W / 2; e.y = o.y ?? 1000;
  return e;
}

// ---------------- other stick characters ----------------
export const SP = {     // stick arm presets [upper, forearm] in degrees from straight down, + = towards screen-right
  rest: [[-18, -6], [18, 6]], wave: [[-18, -6], [150, 25]], pointR: [[-18, -6], [88, 0]], pointL: [[-88, 0], [18, 6]],
  shrug: [[-62, -78], [62, 78]], hips: [[-55, 100], [55, -100]], raise: [[-150, -10], [150, 10]], thinkR: [[-18, -6], [28, 178]],
  thinkL: [[-28, -178], [18, 6]], facepalm: [[-18, -6], [12, 188]], offerR: [[-18, -6], [62, -22]], offerL: [[-62, 22], [18, 6]],
  stop: [[-18, -6], [70, 70]], cheer: [[-130, -20], [130, 20]], hold: [[-40, 60], [40, -60]], fist: [[-18, -6], [120, 60]],
  armsOut: [[-75, 0], [75, 0]], phoneR: [[-18, -6], [25, 140]], cry: [[-28, -170], [28, 170]],
};
// cfg: stick look (see stick.js). o: {x,y,s,at,anim,flip, keys: [[anchor, {arms:'preset'|[[..],[..]], e, x, y, s, tilt, lean, look, jump}]], who}
export function St(cfg, o = {}) {
  const tr = track([[o.at ?? 0, { arms: 'rest', e: 'neutral', ...(o.pose || {}) }], ...(o.keys || [])]);
  const e = el({ anim: 'pop', ...o }, (ctx, t) => {
    const x = numAt(tr, t, 'x', o.x ?? W / 2), y = numAt(tr, t, 'y', o.y ?? 1000), s = numAt(tr, t, 's', o.s ?? 1.6);
    const ar = discAt(tr, t, 'arms', 'rest', 0.25);
    const pa = typeof ar.a === 'string' ? SP[ar.a] : ar.a, pb = typeof ar.b === 'string' ? SP[ar.b] : ar.b;
    const mix = (p, q) => [lerp(p[0], q[0], ar.k), lerp(p[1], q[1], ar.k)];
    let armL = mix(pa[0], pb[0]), armR = mix(pa[1], pb[1]);
    if (ar.b === 'wave') armR = [armR[0], armR[1] + Math.sin(t * 9) * 18];
    const walk = moving(tr, t, ['x']);
    const ph = Math.sin(t * 2 * Math.PI * 1.8);
    const legs = walk ? { legL: [-22 * ph, 10], legR: [22 * ph, -10] } : {};
    const exd = discAt(tr, t, 'e', 'neutral');
    const jk = discAt(tr, t, 'jump', 0);
    const jump = jk.b ? Math.max(0, Math.sin(clamp(jk.since / 0.45) * Math.PI)) * jk.b : 0;
    const who = cfg.id;
    const talk = talkOf(who, t);
    drawStick(ctx, cfg, {
      x, y, s, t, armL, armR, ...legs, expr: exd.b, talk, look: numAt(tr, t, 'look', o.look ?? 0, 0.3),
      tilt: numAt(tr, t, 'tilt', 0, 0.3), lean: numAt(tr, t, 'lean', 0, 0.3) + (walk ? 4 : 0), blink: blinkAt(t, who),
      jump: jump + (walk ? Math.abs(ph) * 5 : 0), flip: o.flip, hold: o.hold,
    });
  });
  e.x = o.x ?? W / 2; e.y = (o.y ?? 1000) - 160 * (o.s ?? 1.6);
  return e;
}

// ---------------- screenshots of real pages ----------------
export const SHOTS = {};       // id -> capture json (with highlight line rects in image px)
// o: {at, box:[x,y,w,h], keys:[[anchor,{f:'top'|'h0'|[x,y], z}]], hl:[[i, anchor, color?, secsPerLine?]], ring:[[i, anchor]], shadow}
export function Shot(id, o = {}) {
  const box = o.box || [260, 70, 1400, 940];
  const tr = track([[o.at ?? 0, { f: o.f ?? 'top', z: o.z ?? 1 }], ...(o.keys || [])]);
  const e = el({ anim: 'pop', dur: 0.42, x: box[0] + box[2] / 2, y: box[1] + box[3] / 2, ...o }, (ctx, t) => {
    const J = SHOTS[id], img = images['shot_' + id];
    if (!J || !img) { D.text(ctx, 'missing ' + id, W / 2, H / 2, { color: 'red' }); return; }
    const [bx, by, bw, bh] = box;
    const base = Math.min(bw / img.width, o.fitH ? bh / img.height : 1e9);
    const focus = (f) => {
      if (Array.isArray(f)) return f;
      if (f === 'top') return [img.width / 2, 0];
      if (f === 'mid') return [img.width / 2, img.height / 2];
      const m = /^h(\d+)(?:\.(\d+))?$/.exec(f);
      if (m) {
        const L = J.highlights[+m[1]].lines;
        const sel = m[2] !== undefined ? [L[+m[2]]] : L;
        const x0 = Math.min(...sel.map(l => l.x)), x1 = Math.max(...sel.map(l => l.x + l.w));
        const y0 = Math.min(...sel.map(l => l.y)), y1 = Math.max(...sel.map(l => l.y + l.h));
        return [(x0 + x1) / 2, (y0 + y1) / 2];
      }
      return [img.width / 2, 0];
    };
    // eased focus + zoom
    const fk = discAt(tr, t, 'f', 'top', tr.find(k => k.t <= t && k.v.mv)?.v.mv ?? 0.9);
    const fa = focus(fk.a), fb = focus(fk.b);
    const fx = lerp(fa[0], fb[0], fk.k), fy = lerp(fa[1], fb[1], fk.k);
    // never zoom so far that the highlighted sentence gets cut off at the sides
    const zcap = (f) => {
      const m = typeof f === 'string' && /^h(\d+)/.exec(f);
      if (!m || !J.highlights[+m[1]]) return 99;
      const Ls = J.highlights[+m[1]].lines, x0 = Math.min(...Ls.map(l => l.x)), x1 = Math.max(...Ls.map(l => l.x + l.w));
      return (bw * 0.94) / ((x1 - x0) * base);
    };
    const z = o.nocap ? numAt(tr, t, 'z', o.z ?? 1, 0.9) : Math.min(numAt(tr, t, 'z', o.z ?? 1, 0.9), Math.max(1, lerp(zcap(fk.a), zcap(fk.b), fk.k)));
    const sc = base * z;
    const dw = img.width * sc, dh = img.height * sc;
    // place focus at box centre, but never show empty space past the image edges
    let ox = bx + bw / 2 - fx * sc, oy = by + bh / 2 - fy * sc;
    if (fk.b === 'top' || (typeof fk.a === 'string' && fk.a === 'top' && fk.k < 1 && false)) {}
    ox = dw <= bw ? bx + (bw - dw) / 2 : clamp(ox, bx + bw - dw, bx);
    oy = dh <= bh ? by + (o.valign === 'top' ? 0 : (bh - dh) / 2) : clamp(oy, by + bh - dh, by);
    const vx = Math.max(bx, ox), vy = Math.max(by, oy), vw = Math.min(bx + bw, ox + dw) - vx, vh = Math.min(by + bh, oy + dh) - vy;
    // card
    if (o.shadow !== false) D.shadowed(ctx, () => { ctx.fillStyle = '#fff'; ctx.fillRect(vx, vy, vw, vh); }, { blur: 26, oy: 8, color: 'rgba(0,0,0,0.18)' });
    ctx.save();
    ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip();
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, ox, oy, dw, dh);
    ctx.translate(ox, oy); ctx.scale(sc, sc);
    for (const [i, at, color, spl] of o.hl || []) {
      const ta = A(at); if (t < ta) continue;
      const h = J.highlights[i]; if (!h) continue;
      const per = spl ?? 0.55;
      h.lines.forEach((l, j) => {
        const p = clamp((t - ta - j * per) / per);
        if (p > 0) D.highlight(ctx, l.x - 3, l.y + l.h * 0.06, l.w + 6, l.h * 0.92, p, color || D.COL.hlYellow, id + i + j);
      });
    }
    ctx.restore();
    // red marker rings / underlines (drawn in screen space so line width stays constant)
    for (const [i, at, kind] of o.ring || []) {
      const ta = A(at); if (t < ta) continue;
      const L = J.highlights[i].lines;
      const x0 = Math.min(...L.map(l => l.x)) * sc + ox, x1 = Math.max(...L.map(l => l.x + l.w)) * sc + ox;
      const y0 = Math.min(...L.map(l => l.y)) * sc + oy, y1 = Math.max(...L.map(l => l.y + l.h)) * sc + oy;
      const p = ease.out(clamp((t - ta) / 0.5));
      if (kind === 'under') D.linePartial(ctx, [[x0, y1 + 4], [x1, y1 + 2]], p, { w: 6, color: D.COL.red, seed: id + 'u' + i });
      else D.linePartial(ctx, D.ellipsePts((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + 26, (y1 - y0) / 2 + 20, id + 'r' + i, 0.05, 48), p, { w: 6, color: D.COL.red, seed: id + 'rr' + i });
    }
    if (o.border !== false) { ctx.save(); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; ctx.strokeRect(vx, vy, vw, vh); ctx.restore(); }
  });
  return e;
}

// ---------------- text, props, logos, bubbles, arrows ----------------
// o: {x,y,size,color,font,anim:'pop'|'type'|'fade',rot,stroke,strokeW,maxW, typeDur}
export function Txt(str, o = {}) {
  const e = el(o, (ctx, t, lt) => {
    let s = str;
    if (o.anim === 'type') { const n = Math.floor(clamp(lt / (o.typeDur ?? Math.max(0.3, str.length * 0.045))) * str.length); s = str.slice(0, n); }
    if (o.count) {   // count-up: {from, to, fmt, dur}
      const c = o.count, p = ease.out(clamp(lt / (c.dur ?? 1.2)));
      s = c.fmt(lerp(c.from, c.to, p));
    }
    D.text(ctx, s, o.x ?? W / 2, o.y ?? H / 2, { size: o.size ?? 90, font: o.font ?? D.FONT.marker, color: o.color ?? D.INK, rot: o.rot ?? 0, stroke: o.stroke ?? null, strokeW: o.strokeW ?? 10, maxW: o.maxW ?? 0, align: o.align ?? 'center' });
  });
  if (o.anim === 'type') e.anim = 'none';
  return e;
}
// prop from props.js by name; o: {x,y,s,rot,bob, ...propOptions}
export function Pr(name, o = {}) {
  const fn = P[name];
  return el(o, (ctx, t, lt) => {
    const bob = o.bob ? Math.sin((t + (o.x || 0) * 0.01) * 2.4) * o.bob : 0;
    fn(ctx, o.x ?? W / 2, (o.y ?? H / 2) + bob, o.s ?? 1, { ...o, t: lt });
  });
}
export function Logo(name, o = {}) {
  return el(o, (ctx) => {
    const im = images['logo_' + name]; if (!im) return;
    const h = o.h ?? 120, w = o.w ?? (im.width / im.height) * h;
    const ww = Math.min(w, o.maxW ?? 1e9), hh = ww / w * h;
    ctx.drawImage(im, (o.x ?? W / 2) - ww / 2, (o.y ?? H / 2) - hh / 2, ww, hh);
  });
}
// speech bubble with text. o: {x,y (bubble centre), tx,ty (tail tip), size, maxW, thought, color}
export function Bub(str, o = {}) {
  return el({ ...o, x: o.tx ?? o.x, y: o.ty ?? o.y }, (ctx) => {
    const size = o.size ?? 52, font = o.font ?? D.FONT.hand;
    ctx.save(); ctx.font = `${size}px ${font}`;
    const lines = D.wrap(ctx, str, o.maxW ?? 520); ctx.restore();
    const tw = Math.max(...lines.map(l => D.measure(ctx, l, size, font)));
    const w = tw + size * 1.3, h = lines.length * size * 1.12 + size * 0.9;
    const x = o.x ?? W / 2, y = o.y ?? 300;
    D.bubble(ctx, x - w / 2, y - h / 2, w, h, o.tx ?? x, o.ty ?? y + h, { seed: 'bb' + str.length + (o.seed || ''), thought: o.thought });
    lines.forEach((l, i) => D.text(ctx, l, x, y - (lines.length - 1) * size * 0.56 + i * size * 1.12, { size, font, color: o.color ?? D.INK }));
  });
}
export function Arr(x1, y1, x2, y2, o = {}) {
  return el({ anim: 'none', ...o }, (ctx, t, lt) => D.arrow(ctx, x1, y1, x2, y2, { p: ease.out(clamp(lt / (o.drawDur ?? 0.45))), color: o.color ?? D.COL.red, w: o.w ?? 8, bend: o.bend ?? 0.12, seed: o.seed ?? ('ar' + x1 + y2) }));
}
// free-form element: fn(ctx, t, lt, k)
export function Fx(fn, o = {}) { return el({ anim: 'none', ...o }, fn); }

// ---------------- charts ----------------
// price chart: o: {box:[x,y,w,h], min, max, pts:[[anchor, value, label, labelPos('above'|'below')]], ref:{v, label}, color, title, xLabels}
export function Chart(o) {
  const [bx, by, bw, bh] = o.box;
  const pts = o.pts.map(([a, v, lab, pos], i) => ({ t: A(a), v, lab, pos, x: bx + 40 + (bw - 80) * (o.pts.length === 1 ? 0.5 : i / (o.pts.length - 1)) }));
  const Y = v => by + bh - 30 - (v - o.min) / (o.max - o.min) * (bh - 80);
  return el({ anim: 'fade', dur: 0.3, ...o, at: o.at ?? o.pts[0][0] }, (ctx, t) => {
    // axes
    D.line(ctx, [[bx, by], [bx, by + bh], [bx + bw, by + bh]], { w: 6, seed: 'ax' + bx });
    if (o.title) D.text(ctx, o.title, bx + bw / 2, by - 36, { size: 54, font: D.FONT.marker });
    if (o.ref) {
      const ry = Y(o.ref.v);
      ctx.save(); ctx.setLineDash([18, 14]); D.line(ctx, [[bx, ry], [bx + bw, ry]], { w: 4, color: D.COL.gray, seed: 'rf', amp: 0 }); ctx.restore();
      D.text(ctx, o.ref.label, bx + 24, ry + 32, { size: 40, color: D.COL.gray, align: 'left' });
    }
    const col = o.color ?? D.COL.green;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]; if (t < p.t) break;
      if (i > 0) {
        const q = pts[i - 1], seg = ease.inOut(clamp((t - p.t) / 0.55));
        const c = p.v >= q.v ? D.COL.green : D.COL.red;
        D.linePartial(ctx, [[q.x, Y(q.v)], [lerp(q.x, p.x, 0.5), lerp(Y(q.v), Y(p.v), 0.5) + (i % 2 ? 6 : -6)], [p.x, Y(p.v)]], seg, { w: 9, color: o.color ?? c, seed: 'cl' + i });
        if (seg < 1) continue;
      }
      const k = ease.outBack(clamp((t - p.t - (i ? 0.5 : 0)) / 0.3));
      D.circle(ctx, p.x, Y(p.v), 11 * k, { fill: D.INK, w: 0 });
      if (p.lab) D.text(ctx, p.lab, p.x, Y(p.v) + (p.pos === 'below' ? 62 : -58), { size: 58 * k, font: D.FONT.marker, color: o.labelColor ?? D.INK });
    }
    if (o.xLabels) o.xLabels.forEach((s, i) => D.text(ctx, s, pts[i].x, by + bh + 40, { size: 38, color: D.COL.gray }));
  });
}
// bar chart: o: {box, bars:[[anchor, value, label, color, valueLabel]], max}
export function Bars(o) {
  const [bx, by, bw, bh] = o.box;
  const n = o.bars.length, gap = bw / n;
  return el({ anim: 'fade', dur: 0.25, ...o, at: o.at ?? o.bars[0][0] }, (ctx, t) => {
    D.line(ctx, [[bx - 10, by + bh], [bx + bw + 10, by + bh]], { w: 6, seed: 'bx' + bx });
    o.bars.forEach(([a, v, lab, col, vl], i) => {
      const ta = A(a); if (t < ta) return;
      const p = ease.out(clamp((t - ta) / 0.7));
      const h = (v / o.max) * (bh - 70) * p, w = gap * 0.56, x = bx + gap * i + (gap - w) / 2;
      if (h > 2) D.rect(ctx, x, by + bh - h, w, h, { fill: col ?? D.COL.green, w: 5, r: 4, seed: 'bar' + i + lab });
      D.text(ctx, lab, x + w / 2, by + bh + 42, { size: o.labelSize ?? 44, font: D.FONT.hand });
      if (vl && p > 0.3) D.text(ctx, vl, x + w / 2, by + bh - h - 40, { size: o.valueSize ?? 60, font: D.FONT.marker, alpha: clamp((p - 0.3) * 3) });
    });
  });
}

// ---------------- scenes ----------------
// scene(startAnchor, [elements], {cam:[[anchor,{x,y,z}]], drift, bg})
export function scene(start, els, o = {}) {
  return { start, els, o };
}
export function buildScenes(list) {
  const out = list.map(s => ({ t0: A(s.start), els: s.els.flat().filter(Boolean), o: s.o, cam: track(s.o.cam) }));
  out.sort((a, b) => a.t0 - b.t0);
  for (let i = 0; i < out.length; i++) out[i].t1 = i + 1 < out.length ? out[i + 1].t0 : timing.duration + 1;
  return out;
}
export function drawScene(ctx, sc, t) {
  ctx.fillStyle = sc.o.bg || '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  const lt = t - sc.t0, dur = sc.t1 - sc.t0;
  let cx = numAt(sc.cam, t, 'x', W / 2, 0.8), cy = numAt(sc.cam, t, 'y', H / 2, 0.8), z = numAt(sc.cam, t, 'z', 1, 0.8);
  if (sc.o.drift) z *= 1 + sc.o.drift * clamp(lt / Math.max(1, dur));
  if (sc.o.shake) { const n = noise1('sh' + sc.t0); const a = sc.o.shake * Math.max(0, 1 - lt / 0.6); cx += n(t * 40) * a; cy += n(t * 40 + 7) * a; }
  if (z !== 1 || cx !== W / 2 || cy !== H / 2) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); }
  for (const e of sc.els) renderEl(ctx, e, t);
  ctx.restore();
}
export { D, P, ARM, LEG };
