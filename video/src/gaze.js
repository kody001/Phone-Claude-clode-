// Attention: who each character (and animal) looks at, frame by frame.
// Listeners turn their head and eyes to whoever is talking; speakers look at the one they answer; a sound draws the eyes;
// when nothing happens they glance at each other (or, alone, between the room and the camera), like the reference.
import { W, clamp, hash } from './lib.js';
import { CAST } from './cast.js';
import { faceOf } from './dsl.js';

const HANG = 2.2, ANTIC = 0.2;
let segVal = null;
const P = (i, s) => hash(i * 12.9898 + s * 78.233);
const sv = (a, p, lt) => segVal(a.segs[p] || [], lt, a.base[p]);

export function prepGaze(sh, words, sv0) {
  segVal = sv0;
  sh.gz = sh.actors.filter((a) => (CAST[a.k] || a.k.startsWith('a:')) && !a.screen);
  sh.byId = {}; for (const a of sh.actors) if (a.id) sh.byId[a.id] = a;
  for (const a of sh.gz) {
    a.isP = !!CAST[a.k];
    const talkAt = (lt) => { let v = a.talk; if (a.says) for (const [tt, x] of a.says) if (lt >= tt) v = x; return v; };
    const iv = [];
    for (const w of words) if (w.q) {
      const s = w.s - sh.t0 - 0.05, e = w.e - sh.t0 + 0.18;
      if (!talkAt((w.s + w.e) / 2 - sh.t0)) continue;
      const L = iv[iv.length - 1]; if (L && s - L[1] < 0.9) L[1] = e; else iv.push([s, e]);
    }
    a.spk = iv;
  }
  sh.qiv = []; for (const w of words) if (w.q) { const s0 = w.s - sh.t0 - 0.05, e = w.e - sh.t0 + 0.18, L = sh.qiv[sh.qiv.length - 1]; if (L && s0 - L[1] < 0.9) L[1] = e; else sh.qiv.push([s0, e]); }
  sh.snd = (sh.fx || []).filter((f) => f.k === 'waves' || f.k === 'notes' || f.k === 'voices')
    .map((f) => ({ f, a: f.at !== undefined ? sh.tm(f.at) : 0, b: f.until !== undefined ? sh.tm(f.until) : 1e9 }));
}

function facePos(b, lt) {
  const x = sv(b, 'x', lt), y = sv(b, 'y', lt), s = sv(b, 's', lt), [fx, fy] = faceOf({ k: b.k, x, y, s });
  let dx = 0, dy = 0;
  if (b.isP) { const sit = sv(b, 'sit', lt), kn = sv(b, 'kneel', lt), hg = y - fy; dy = sit > 1.5 ? hg * 0.42 : sit * hg * 0.14 + kn * hg * 0.28; }
  else { const pose = b.opt?.pose; if (pose === 'side' || pose === 'walk' || pose === 'run' || pose === 'lie') dx = (sv(b, 'flip', lt) > 0.5 ? -1 : 1) * 110 * s; }
  return [fx + dx, fy + dy, s, y];
}
const alive = (b, lt) => sv(b, 'alpha', lt) > 0.15;
const big = (b) => !/^a:(ant|fly|bee|mosquito|spider|cockroach|rabbitToy)/.test(b.k);
// close-ups: where is the partner this character was talking with in the neighbouring shots of the same scene (screen side)?
export function linkScenes(SH) {
  SH.forEach((sh, i) => {
    for (const a of sh.gz) {
      a.off = null;
      for (let d = 1; d <= 8 && !a.off; d++) for (const j of [i - d, i + d]) {
        const o = SH[j]; if (!o || o.bg !== sh.bg || a.off) continue;
        const mid = (o.t1 - o.t0) * 0.5, me = o.gz.find((b) => b.k === a.k); if (!me) continue;
        const mp = facePos(me, mid), others = o.gz.filter((b) => b !== me && big(b) && alive(b, mid)); if (!others.length) continue;
        const pick = others.find((b) => b.spk.length) || others.sort((p, q) => Math.abs(facePos(p, mid)[0] - mp[0]) - Math.abs(facePos(q, mid)[0] - mp[0]))[0];
        const pp = facePos(pick, mid), dx = pp[0] - mp[0];
        if (Math.abs(dx) < 30) continue;
        a.off = { side: Math.sign(dx), dy: clamp((pp[1] - mp[1]) / (420 * mp[2]), -1, 1) };
      }
    }
  });
}
const offLook = (a) => ({ turn: a.off.side * 0.8, pitch: a.off.dy * 0.85, look: [a.off.side * 0.9, clamp(a.off.dy * 1.4, -1, 1)], why: 'off' });
const inQ = (sh, lt) => sh.qiv.some(([s, e]) => lt >= s - ANTIC && lt <= e + HANG);
function lastSpk(b, lt) { let best = -1e9; for (const [s, e] of b.spk) if (lt >= s - ANTIC && lt <= e + HANG) best = Math.max(best, s); return best; }
const nowSpk = (b, lt) => b.spk.some(([s, e]) => lt >= s && lt <= e);
const CAM = { turn: 0, pitch: 0, look: [0, 0], why: 'cam' };
function toward(me, p, why) {
  const s = Math.max(0.2, me[2]), dx = p[0] - me[0], dy = p[1] - me[1];
  // a strong neck turn toward someone beside you; the head drops to look down at a dog or a child, lifts to look up at a parent or a bird
  return { turn: clamp(dx / (300 * s), -1, 1), pitch: clamp(dy / (420 * s), -1, 1) * 0.85, look: [clamp(dx / (200 * s), -1, 1), clamp(dy / (380 * s), -1, 1)], why };
}

function target(a, lt, sh) {
  const me = facePos(a, lt);
  // 1. the shot says where to look
  let g = a.gaze; if (a.gazes) for (const [tt, v] of a.gazes) if (lt >= tt) g = v;
  if (g !== undefined && g !== 'auto') {
    if (g === 'cam') return CAM;
    if (typeof g === 'number') return { turn: g, pitch: 0, look: [clamp(g * 1.4, -1, 1), 0], why: 'set' };
    if (Array.isArray(g)) return toward(me, g, 'set');
    const b = sh.byId[g]; if (b) return toward(me, facePos(b, lt), 'set');
  }
  const fl = sv(a, 'face', lt).look;
  if (fl) return { turn: clamp(fl[0], -1, 1) * 0.85, pitch: clamp(fl[1] ?? 0, -1, 1) * 0.7, look: fl, why: 'set' };
  // 2. someone is talking (or just finished): look at them; the speaker looks back at whoever spoke last
  let best = null, bs = -1e8;
  for (const b of sh.gz) if (b !== a && alive(b, lt)) { const s = lastSpk(b, lt); if (s > bs) { bs = s; best = b; } }
  if (best) return toward(me, facePos(best, lt), 'spk');
  const others = sh.gz.filter((b) => b !== a && alive(b, lt) && big(b));
  const near = others.map((b) => [b, facePos(b, lt)]).sort((p, q) => Math.abs(p[1][0] - me[0]) - Math.abs(q[1][0] - me[0]));
  if (lastSpk(a, lt) > -1e8 && near.length) return toward(me, near[0][1], 'talk');
  // the partner is out of frame (shot / reverse shot): talk and listen toward their side, not into the lens
  if (!near.length && a.off && inQ(sh, lt)) return offLook(a);
  // 3. walking: eyes on the way ahead
  for (const [w0, w1, , x0, x1] of a.walks || []) if (lt >= w0 && lt <= w1 && Math.abs(x1 - x0) > 40) { const d = Math.sign(x1 - x0); return { turn: d * 0.6, pitch: 0.12, look: [d * 0.8, 0.15], why: 'walk' }; }
  // 4. a sound: the eyes go to where it comes from
  for (const s of sh.snd) if (lt >= s.a && lt <= s.b) {
    const f = s.f;
    if (f.k !== 'voices') return toward(me, [f.x ?? 900, f.y ?? 500], 'snd');
    const n = f.n ?? 10, i = Math.floor((lt - s.a + a.seed) / 2.1) % n, ph = ((lt - s.a) * (f.sp ?? 0.35) + P(i, 1)) % 1;
    return toward(me, [(f.x0 ?? 80) + P(i, 2) * ((f.x1 ?? W - 80) - (f.x0 ?? 80)), (f.y1 ?? 720) - ph * ((f.y1 ?? 720) - (f.y0 ?? 120))], 'snd');
  }
  // 5. a point of interest in the shot
  const per = 2.4 + hash(a.seed * 3.1) * 1.6, seg = Math.floor((Math.max(lt, 1.2) + a.seed * 5) / per), r = hash(seg * 3.7 + a.seed * 11);
  if (sh.focus && r < 0.75) return sh.focus === 'cam' ? CAM : toward(me, Array.isArray(sh.focus) ? sh.focus : facePos(sh.byId[sh.focus], lt), 'focus');
  // 6. idle: glance at each other (someone at a similar depth), now and then at the camera
  const peers = near.filter(([b, p]) => Math.abs(p[3] - me[3]) < 190 * Math.max(me[2], 0.5));
  if (peers.length) {
    if (r < 0.62) return toward(me, peers[0][1], 'idle');
    if (r < 0.85 || !a.isP) { const hum = !a.isP && peers.find(([b]) => b.isP); return toward(me, (hum || peers[1] || peers[0])[1], 'idle'); }
    return CAM;
  }
  if (a.off) { if (r < 0.62) return offLook(a); if (r < 0.82) return CAM; }
  // alone: between the room and the camera
  const dir = me[0] < 900 ? 1 : me[0] > 1020 ? -1 : hash(a.seed * 7) < 0.5 ? -1 : 1;
  if (r < 0.3) return CAM;
  if (r < 0.58) return { turn: dir * 0.7, pitch: 0.05, look: [dir * 0.9, 0.1], why: 'alone' };
  if (r < 0.8) return { turn: -dir * 0.4, pitch: -0.5, look: [-dir * 0.6, -0.8], why: 'alone' }; // up and away, thinking
  return { turn: dir * 0.35, pitch: 0.55, look: [dir * 0.5, 0.8], why: 'alone' }; // down, to the side
}

// smoothed: the head follows over ~0.4 s (an S-curve, slightly behind), the eyes lead over ~0.15 s
export function applyGaze(sh, lt, st) {
  for (const [a, S] of st) {
    if (!a.isP && !a.k.startsWith('a:')) continue;
    if (a.screen || a.gaze === 'off') continue;
    const win = (wn, n) => { let w = 0, tn = 0, pt = 0, lx = 0, ly = 0, last = null; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, k = Math.sin(Math.PI * u) ** 2, g = target(a, Math.max(0, lt - u * wn), sh); w += k; tn += k * g.turn; pt += k * (g.pitch ?? 0); lx += k * g.look[0]; ly += k * g.look[1]; if (!i) last = g; } return [tn / w, pt / w, lx / w, ly / w, last]; };
    const [tn, pt] = win(0.42, 12), [, , lx, ly, now] = win(0.16, 5);
    const f = S.flip ? -1 : 1;
    S.turn = tn * f; S.pitch = pt; S.tilt += S.turn * 0.05; S.gzWhy = now?.why;
    S.face = { ...S.face, look: [lx * f, ly] };
    if (ly > 0.2) S.face.lid = Math.max(S.face.lid ?? 0, (ly - 0.2) * 0.45);
    if (ly < -0.3) S.face.brow = (S.face.brow ?? 0) + (-ly - 0.3) * 0.5;
    // listening: small nods now and then; talking: the head moves with the voice
    if (now && now.why === 'spk' && !S.talking) {
      const per = 2.7, k = Math.floor((lt + a.seed * 2) / per), u = ((lt + a.seed * 2) % per) / 0.5;
      if (hash(k + a.seed) > 0.4 && u < 1) { const b = Math.sin(Math.PI * u); S.pitch += 0.35 * b; S.headY = (S.headY ?? 0) + 4 * b; S.tilt += 0.02 * b * (S.turn >= 0 ? 1 : -1); }
    }
    if (S.talking) { const e = S.talking; S.tilt += Math.sin(S.t * 3.7 + a.seed) * 0.035 * e; S.pitch += Math.sin(S.t * 2.9 + a.seed * 2) * 0.12 * e; S.headY = (S.headY ?? 0) + e * 4; S.face.brow = (S.face.brow ?? 0) + clamp(e - 0.45, 0, 0.4) * 0.6; }
  }
}
