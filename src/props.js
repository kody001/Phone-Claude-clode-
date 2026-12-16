// props.js — insert-shot props drawn in the reference's painted cel style (thick ink outline, two-tone
// shading, warm rim light) + the bull/calf. Inserts draw full-frame in screen space (1920x1080).
'use strict';
const INK = '#1b1520';

// ---------- painted backdrop for inserts ----------
function plate(x, c0, c1, o = {}) {
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = rgrad(x, o.cx || W * 0.45, o.cy || H * 0.42, 60, W * 0.8, [[0, c0], [1, c1]]); x.fillRect(0, 0, W, H);
  const tex = cached('plate' + (o.seed || 3), 960, 540, (cx) => brushTexture(cx, 0, 0, 960, 540, o.seed || 3, { n: 1800, size: 34, a: 0.09, cols: ['#ffffff', '#000000', '#c09080'] }));
  x.globalAlpha = 0.8; x.drawImage(tex, 0, 0, W, H); x.globalAlpha = 1;
  if (o.bokeh) { const R = rng(o.seed || 3); x.globalCompositeOperation = 'screen'; for (let i = 0; i < o.bokeh; i++) { const px = R() * W, py = R() * H, r = 20 + R() * 70; x.fillStyle = rgrad(x, px, py, 0, r, [[0, rgba(o.bokehCol || '#ffd8a0', 0.12 + R() * 0.12)], [1, 'rgba(0,0,0,0)']]); x.fillRect(px - r, py - r, r * 2, r * 2); } }
  x.restore();
}
// warm rim + soft key over a region (screen blend)
function glowSpot(x, X, Y, r, col, a) { x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = rgrad(x, X, Y, 0, r, [[0, rgba(col, a)], [1, 'rgba(0,0,0,0)']]); x.fillRect(X - r, Y - r, r * 2, r * 2); x.restore(); }
function cel(x, base, sh, lw, shadowFn) { // fill current path, clip, paint shadow shape, outline
  x.fillStyle = base; x.fill(); x.save(); x.clip(); if (shadowFn) { x.fillStyle = sh; shadowFn(); } x.restore(); x.lineWidth = lw; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
}

// ---------- the iron band ----------
// ring lying flat seen from above at an angle. r = outer radius px, h = wall height, k = ry/rx, th = wall thickness ratio
function drawIronBand(x, cx, cy, r, h, k = 0.42, o = {}) {
  const ri = r * (1 - (o.th || 0.2)), lw = o.lw || Math.max(2.5, r * 0.035);
  const glow = o.glow || 0;
  x.save(); x.lineJoin = 'round';
  // inside (dark) + back inner wall
  ell(x, cx, cy, ri, ri * k); x.fillStyle = '#0c0b10'; x.fill();
  x.save(); ell(x, cx, cy, ri, ri * k); x.clip();
  x.beginPath(); x.ellipse(cx, cy + h, ri, ri * k, 0, PI, TAU); x.lineTo(cx + ri, cy - 4000); x.lineTo(cx - ri, cy - 4000); x.closePath();
  x.fillStyle = lgrad(x, cx - ri, 0, cx + ri, 0, [[0, '#3c3f48'], [0.5, '#22242a'], [1, '#33363e']]); x.fill();
  if (o.date) { x.globalAlpha = 0.85; txt(x, o.date, cx, cy - ri * k * 0.55 + h * 0.5, { size: h * 0.32, font: FONTS.newsB, col: '#c8a46a', ls: 4 }); x.globalAlpha = 1; }
  x.restore();
  // outer wall (front half)
  x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx - r, cy + h); x.ellipse(cx, cy + h, r, r * k, 0, PI, 0, true); x.lineTo(cx + r, cy); x.ellipse(cx, cy, r, r * k, 0, 0, PI, false); x.closePath();
  x.fillStyle = lgrad(x, cx - r, 0, cx + r, 0, [[0, '#17181d'], [0.18, '#3a3d46'], [0.34, '#6e727c'], [0.42, '#454852'], [0.75, '#2a2c33'], [1, '#121317']]); x.fill();
  x.save(); x.clip();
  // brass trim lines + rivets
  for (const yy of [0.16, 0.84]) { x.beginPath(); x.ellipse(cx, cy + h * yy, r, r * k, 0, 0, PI); x.strokeStyle = '#b08a4a'; x.lineWidth = Math.max(2, h * 0.06); x.stroke(); }
  for (let i = 1; i < 12; i++) { const a = i / 12 * PI, px = cx + Math.cos(a) * r, py = cy + h * 0.5 + Math.sin(a) * r * k; const rr = h * 0.05 * (0.4 + Math.sin(a) * 0.6); circle(x, px, py, rr); x.fillStyle = '#8a8e98'; x.fill(); circle(x, px - rr * 0.3, py - rr * 0.3, rr * 0.4); x.fillStyle = '#d8dce4'; x.fill(); }
  // scratches
  const R = rng(o.seed || 5); x.strokeStyle = 'rgba(200,205,215,0.16)'; x.lineWidth = 1.2; for (let i = 0; i < 30; i++) { const a = R() * PI, px = cx + Math.cos(a) * r, py = cy + h * (0.25 + R() * 0.5) + Math.sin(a) * r * k; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - 0.5) * r * 0.2, py + (R() - 0.5) * 6); x.stroke(); }
  if (glow) { x.globalCompositeOperation = 'screen'; x.fillStyle = rgba('#ff7a2a', 0.35 * glow); x.fillRect(cx - r, cy - r, r * 2, r * 2 + h); }
  x.restore();
  x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx - r, cy + h); x.ellipse(cx, cy + h, r, r * k, 0, PI, 0, true); x.lineTo(cx + r, cy); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
  // top rim
  x.beginPath(); x.ellipse(cx, cy, r, r * k, 0, 0, TAU); x.ellipse(cx, cy, ri, ri * k, 0, 0, TAU, true);
  x.fillStyle = lgrad(x, cx - r, cy - r * k, cx + r, cy + r * k, [[0, '#5a5e68'], [0.35, '#9aa0aa'], [0.5, '#5c6069'], [1, '#2c2e35']]); x.fill('evenodd');
  x.lineWidth = lw; x.strokeStyle = INK; ell(x, cx, cy, r, r * k); x.stroke(); ell(x, cx, cy, ri, ri * k); x.stroke();
  // glowing seam (the hinge line)
  if (o.seam != null) { const a = o.seam; x.beginPath(); x.moveTo(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri * k); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * k); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * k + h); x.strokeStyle = glow ? '#ffb070' : '#0a0a0c'; x.lineWidth = lw * 0.8; x.stroke(); }
  if (glow) glowSpot(x, cx, cy + h * 0.5, r * 1.6, '#ff8a3a', 0.35 * glow);
  x.restore();
}
// half ring (open band) — top-down-ish C shape. a0..a1 arc, splay = rotation of the half
function drawHalfBand(x, cx, cy, r, w, a0, a1, o = {}) {
  x.save(); x.translate(cx, cy); x.scale(1, o.k || 0.5);
  x.beginPath(); x.arc(0, 0, r, a0, a1); x.arc(0, 0, r - w, a1, a0, true); x.closePath();
  x.fillStyle = lgrad(x, -r, -r, r, r, [[0, '#5a5e68'], [0.4, '#a0a6b0'], [0.6, '#4a4d56'], [1, '#202227']]); x.fill();
  x.lineWidth = (o.lw || 4) ; x.strokeStyle = INK; x.stroke();
  x.beginPath(); x.arc(0, 0, r - w * 0.2, a0 + 0.05, a1 - 0.05); x.strokeStyle = '#b08a4a'; x.lineWidth = w * 0.08; x.stroke();
  x.restore();
}

// ---------- BULL / CALF (side view, facing right). len = body length px, age 0 calf .. 1 bull ----------
const BOV_LEG = age => 0.34 + (1 - age) * 0.12;
const BOV_FOOT = age => 0.28 + BOV_LEG(age) + 0.03; // hoof bottom below the body origin, in body lengths
function drawBovine(x, X, Y, len, o = {}) {
  const age = o.age != null ? o.age : 1, k = len, t = o.t || 0, lw = Math.max(2.5, len * 0.012);
  const base = mix('#c08a5a', '#5a3424', age), sh = mix('#8a5a38', '#331c14', age), hi = mix('#e8b888', '#8a5a40', age);
  const head = 1 + (1 - age) * 0.35, legL = BOV_LEG(age), hump = age * 0.08, bulk = 0.85 + age * 0.15;
  const P = (px, py) => [X + px * k, Y + py * k];
  x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
  if (o.flip) { x.translate(X, 0); x.scale(-1, 1); x.translate(-X, 0); }
  const legSwing = o.walk ? Math.sin(t * 5) * 0.12 : 0, dangle = o.carried ? 0.25 : 0;
  // legs: [hipX, side(0 far,1 near), phase]
  const leg = (hx, near, ph, front) => {
    const sw = (o.walk ? Math.sin(t * 5 + ph) * 0.12 : 0) + (o.carried ? (front ? 0.18 : -0.18) : 0);
    const lk = o.carried ? 0.62 : 1; const top = P(hx, 0.28 * bulk), knee = P(hx + sw * 0.6 + (front ? 0.02 : -0.04), 0.28 + legL * 0.5 * lk), hoof = P(hx + sw + (o.carried ? (front ? -0.05 : 0.05) : 0), 0.28 + legL * lk);
    const c = near ? base : dk(base, 0.25);
    capsule(x, [top, knee, hoof], [0.085 * k * bulk, 0.04 * k, 0.034 * k]); x.fillStyle = c; x.fill(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
    ell(x, hoof[0], hoof[1] + 0.008 * k, 0.034 * k, 0.024 * k); x.fillStyle = '#2a2020'; x.fill(); x.stroke();
  };
  leg(0.3, 0, 1.6, 1); leg(-0.36, 0, 0, 0);
  // body
  const body = [P(-0.52, 0.02), P(-0.3, -0.06 * bulk), P(0.05, -0.05), P(0.26, -0.08 - hump), P(0.4, -0.04 - hump * 0.5), P(0.5, 0.02), P(0.46, 0.22), P(0.38, 0.36 * bulk), P(0.1, 0.4 * bulk), P(-0.25, 0.38 * bulk), P(-0.5, 0.3), P(-0.56, 0.14)];
  smooth(x, body, true, 0.45); x.fillStyle = base; x.fill();
  x.save(); smooth(x, body, true, 0.45); x.clip();
  x.fillStyle = sh; x.beginPath(); x.ellipse(X - 0.05 * k, Y + 0.42 * k, 0.65 * k, 0.2 * k, 0, 0, TAU); x.fill();
  x.fillStyle = hi; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(X + 0.05 * k, Y - 0.05 * k, 0.4 * k, 0.06 * k, -0.05, 0, TAU); x.fill(); x.globalAlpha = 1;
  if (age < 0.6) { x.fillStyle = 'rgba(245,235,220,0.8)'; blob(x, X - 0.2 * k, Y + 0.12 * k, 0.12 * k, 0.09 * k, 4); x.fill(); blob(x, X + 0.15 * k, Y + 0.05 * k, 0.08 * k, 0.07 * k, 7); x.fill(); }
  // muscle lines
  x.strokeStyle = rgba(INK, 0.5); x.lineWidth = lw * 0.6; x.beginPath(); x.moveTo(X + 0.18 * k, Y + 0.02 * k); x.quadraticCurveTo(X + 0.28 * k, Y + 0.18 * k, X + 0.22 * k, Y + 0.32 * k); x.stroke();
  x.beginPath(); x.moveTo(X - 0.32 * k, Y + 0.05 * k); x.quadraticCurveTo(X - 0.42 * k, Y + 0.18 * k, X - 0.36 * k, Y + 0.3 * k); x.stroke();
  x.restore();
  smooth(x, body, true, 0.45); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
  // tail
  x.beginPath(); x.moveTo(...P(-0.53, 0.04)); x.quadraticCurveTo(...P(-0.64 + Math.sin(t * 2) * 0.02, 0.2), ...P(-0.6 + Math.sin(t * 2.3) * 0.03, 0.42)); x.strokeStyle = INK; x.lineWidth = lw * 1.4; x.stroke();
  blob(x, ...P(-0.6 + Math.sin(t * 2.3) * 0.03, 0.45), 0.025 * k, 0.045 * k, 9); x.fillStyle = '#2a1a14'; x.fill();
  // near legs
  leg(0.22, 1, 0, 1); leg(-0.42, 1, 1.6, 0);
  // head
  const hs = 0.2 * head, hx = 0.55, hy = 0.08;
  const hd = [P(hx - 0.04, hy - 0.08), P(hx + hs * 0.6, hy - 0.1), P(hx + hs * 0.95, hy + hs * 0.55), P(hx + hs * 1.05, hy + hs * 0.95), P(hx + hs * 0.7, hy + hs * 1.1), P(hx + hs * 0.3, hy + hs * 0.8), P(hx - 0.06, hy + 0.14)];
  smooth(x, hd, true, 0.4); x.fillStyle = base; x.fill(); x.save(); smooth(x, hd, true, 0.4); x.clip(); x.fillStyle = sh; x.beginPath(); x.ellipse(...P(hx + hs * 0.5, hy + hs * 1.1), hs * k * 0.7, hs * k * 0.35, 0, 0, TAU); x.fill(); x.restore();
  smooth(x, hd, true, 0.4); x.lineWidth = lw; x.strokeStyle = INK; x.stroke();
  // muzzle + nostril + eye + ear
  ell(x, ...P(hx + hs * 0.85, hy + hs * 0.95), hs * k * 0.26, hs * k * 0.2); x.fillStyle = mix(base, '#d8a8a0', 0.45); x.fill(); x.lineWidth = lw * 0.7; x.stroke();
  circle(x, ...P(hx + hs * 0.92, hy + hs * 0.9), hs * k * 0.05); x.fillStyle = INK; x.fill();
  const eye = P(hx + hs * 0.42, hy + hs * 0.18); ell(x, eye[0], eye[1], hs * k * 0.1, hs * k * 0.08); x.fillStyle = '#120c0a'; x.fill(); circle(x, eye[0] + hs * k * 0.03, eye[1] - hs * k * 0.03, hs * k * 0.025); x.fillStyle = '#fff'; x.fill();
  const ear = [P(hx + 0.02, hy - 0.02), P(hx - 0.1, hy - 0.04), P(hx - 0.02, hy + 0.04)]; poly(x, ear); x.fillStyle = sh; x.fill(); x.lineWidth = lw * 0.8; x.strokeStyle = INK; x.stroke();
  if (age > 0.5) { // horns
    const hb = P(hx + 0.03, hy - 0.08); x.beginPath(); x.moveTo(hb[0], hb[1]); x.quadraticCurveTo(hb[0] + 0.02 * k, hb[1] - 0.12 * k * age, hb[0] + 0.12 * k * age, hb[1] - 0.16 * k * age); x.lineTo(hb[0] + 0.05 * k, hb[1] - 0.04 * k); x.closePath(); x.fillStyle = '#e8dcc0'; x.fill(); x.lineWidth = lw * 0.8; x.stroke();
  }
  if (o.nosering) { x.beginPath(); x.arc(...P(hx + hs * 0.9, hy + hs * 1.08), hs * k * 0.1, 0, PI); x.strokeStyle = '#c8a050'; x.lineWidth = lw; x.stroke(); }
  x.restore();
}

// ---------- letter (aged paper, grandfather's handwriting writes on) ----------
function drawLetter(x, X, Y, w, lines, prog, o = {}) {
  const h = w * 1.3;
  x.save(); x.translate(X, Y); x.rotate(o.rot || -0.03);
  x.fillStyle = 'rgba(10,6,14,0.35)'; x.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  x.beginPath(); x.moveTo(-w / 2, -h / 2); x.lineTo(w / 2, -h / 2 + 4); x.lineTo(w / 2 - 3, h / 2); x.lineTo(-w / 2 + 2, h / 2 - 3); x.closePath();
  x.fillStyle = vgrad(x, -h / 2, h / 2, [[0, '#f2e4c4'], [1, '#dcc49a']]); x.fill();
  x.save(); x.clip(); const tex = cached('paper', 512, 512, (cx) => brushTexture(cx, 0, 0, 512, 512, 8, { n: 900, size: 30, a: 0.08, cols: ['#8a6a3a', '#ffffff'] })); x.drawImage(tex, -w / 2, -h / 2, w, h);
  x.fillStyle = 'rgba(120,80,40,0.12)'; x.fillRect(-w / 2, -2, w, 4); // fold
  x.restore(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  const size = o.size || w * 0.085, lh = size * 1.25; let total = lines.reduce((a, s) => a + s.length, 0), acc = 0;
  lines.forEach((s, i) => { const a = acc / total, b = (acc + s.length) / total; acc += s.length; const p = clamp((prog - a) / Math.max(0.001, b - a));
    if (p > 0) chalkText(x, s, -w / 2 + w * 0.1, -h / 2 + h * 0.16 + i * lh, p, { size, font: FONTS.script, col: '#2a1c30', align: 'left', glow: 0 }); });
  x.restore();
}
// ---------- the crate: open lid, black foam, two bands, letter ----------
function insCrate(x, S, o = {}) {
  plate(x, '#3a2c3a', '#0c0810', { seed: 4, bokeh: 6 });
  S.L(0.9, (x) => {
    const cx = 960, cy = 560;
    // crate walls (top-down at an angle)
    x.save(); x.beginPath(); x.moveTo(cx - 760, cy - 330); x.lineTo(cx + 760, cy - 330); x.lineTo(cx + 860, cy + 420); x.lineTo(cx - 860, cy + 420); x.closePath();
    x.fillStyle = '#8a6a48'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.clip();
    for (let i = 0; i < 9; i++) { line(x, cx - 900, cy - 330 + i * 95, cx + 900, cy - 330 + i * 95, 3, rgba(INK, 0.5)); }
    x.restore();
    // foam
    x.beginPath(); x.moveTo(cx - 680, cy - 270); x.lineTo(cx + 680, cy - 270); x.lineTo(cx + 760, cy + 360); x.lineTo(cx - 760, cy + 360); x.closePath();
    x.fillStyle = '#16141a'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#000'; x.stroke();
    x.save(); x.clip(); speckle(x, cx - 800, cy - 300, 1600, 700, 9, 2600, '#3a3840', 0.5, 3); x.restore();
    // cut-outs + bands
    for (const s of [-1, 1]) {
      const bx = cx + s * 330, by = cy + 20;
      ell(x, bx, by + 30, 270, 120); x.fillStyle = '#060508'; x.fill();
      if (!o.empty) drawIronBand(x, bx, by - 20, 250, 90, 0.42, { seed: s + 3, glow: o.glow || 0, date: o.date && s > 0 ? o.date : null });
    }
    if (o.letter) { const lp = o.letter; x.save(); x.translate(cx, cy + 210 - (1 - lp) * 40); x.rotate(0.06); x.globalAlpha = lp; x.fillStyle = '#ecdcb8'; x.fillRect(-170, -95, 340, 200); x.lineWidth = 4; x.strokeStyle = INK; x.strokeRect(-170, -95, 340, 200);
      x.beginPath(); x.moveTo(-170, -95); x.lineTo(0, 20); x.lineTo(170, -95); x.strokeStyle = rgba(INK, 0.6); x.lineWidth = 3; x.stroke(); txt(x, 'Owen', 0, 60, { size: 54, font: FONTS.script, col: '#2a1c30' }); x.restore(); }
  });
  glowSpot(x, 600, 200, 900, '#ffb070', 0.12);
}
// engraved date on the inside of the band (macro)
function insEngrave(x, S, o = {}) {
  plate(x, '#1a1820', '#060508', { seed: 6 });
  S.L(1, (x) => {
    // curved inner wall of the band filling the frame
    x.save(); x.beginPath(); x.ellipse(960, -900, 1500, 1500, 0, 0, TAU); x.ellipse(960, -900, 1180, 1180, 0, 0, TAU, true);
    x.fillStyle = lgrad(x, 0, 280, 0, 600, [[0, '#3a3d46'], [0.4, '#7a7f8a'], [0.6, '#565a64'], [1, '#2a2c33']]); x.fill('evenodd'); x.clip('evenodd');
    const R = rng(3); x.strokeStyle = 'rgba(220,225,235,0.14)'; x.lineWidth = 1.5; for (let i = 0; i < 120; i++) { const px = R() * W, py = 250 + R() * 500; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 40 + R() * 120, py + (R() - 0.5) * 10); x.stroke(); }
    // engraving: dark cut + bright lower lip, reveals left→right
    const p = o.prog != null ? o.prog : clamp(S.t / 1.6);
    x.save(); x.beginPath(); x.rect(0, 0, 380 + p * 1300, H); x.clip();
    x.translate(960, 452); x.rotate(0.0);
    txt(x, o.text || 'OCT 9 · 2035', 0, 3, { size: 130, font: FONTS.newsB, col: 'rgba(240,230,210,0.35)', ls: 18 });
    txt(x, o.text || 'OCT 9 · 2035', 0, 0, { size: 130, font: FONTS.newsB, col: '#0e0d10', ls: 18 });
    x.restore();
    glowSpot(x, 380 + p * 1300, 452, 160, '#fff0c8', p < 1 ? 0.5 : 0);
    x.restore();
    x.beginPath(); x.ellipse(960, -900, 1180, 1180, 0, 0, TAU); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
    x.beginPath(); x.ellipse(960, -900, 1500, 1500, 0, 0, TAU); x.stroke();
  });
  glowSpot(x, 300, 200, 800, '#ffc890', 0.1);
}
// ---------- ankle close-up: band closes around Owen's ankle (side view) ----------
// close: 0 open .. 1 shut. pull: heel slam progress. bare: no shoe. calf: 0..1 thickness
function insAnkle(x, S, o = {}) {
  plate(x, o.bg0 || '#5a4a6a', o.bg1 || '#1a1424', { seed: 7, bokeh: 8 });
  S.L(0.6, (x) => { // floorboards
    x.fillStyle = '#7a5236'; x.fillRect(-200, 820, W + 400, 600); for (let i = 0; i < 10; i++) line(x, -200 + i * 260, 820, -400 + i * 300, 1300, 4, rgba(INK, 0.5)); line(x, -200, 822, W + 200, 822, 6, INK);
    if (o.split) { crackBurst(x, 980, 840, o.split, { n: 7, len: 420, flat: 0.25, lw: 7, seed: 4 }); }
  });
  S.L(1, (x) => {
    const cx = o.x || 960, foot = 800 + (o.drop || 0), calf = o.calf || 0;
    const sw = 120 + calf * 40;
    // shin (pale lavender-white skin like Owen)
    x.beginPath(); x.moveTo(cx - sw, -100); x.bezierCurveTo(cx - sw - 30 - calf * 60, 200, cx - sw * 0.8, 500, cx - 95, foot - 130); x.lineTo(cx + 95, foot - 130); x.bezierCurveTo(cx + sw * 0.85, 450, cx + sw + 10, 200, cx + sw - 10, -100); x.closePath();
    cel(x, OWEN_COL.skin, OWEN_COL.skinSh, 7, () => { const q = new Path2D(); q.moveTo(cx + 20, -100); q.bezierCurveTo(cx + 60, 300, cx + 40, 500, cx + 30, foot); q.lineTo(cx + 400, foot); q.lineTo(cx + 400, -100); q.closePath(); x.fill(q); });
    // rolled pant cuff
    x.beginPath(); x.moveTo(cx - sw - 50, -40); x.lineTo(cx + sw + 40, -40); x.lineTo(cx + sw + 30, 110); x.quadraticCurveTo(cx, 140, cx - sw - 40, 110); x.closePath(); cel(x, OWEN_COL.pants, OWEN_COL.pantsSh, 7, () => x.fillRect(cx + 30, -100, 400, 300));
    line(x, cx - sw - 40, 60, cx + sw + 30, 60, 4, OWEN_COL.pantsLn);
    // foot / sneaker
    if (!o.bare) { x.beginPath(); x.moveTo(cx - 120, foot - 150); x.lineTo(cx + 110, foot - 150); x.quadraticCurveTo(cx + 150, foot - 60, cx + 340, foot - 50); x.quadraticCurveTo(cx + 380, foot - 20, cx + 360, foot); x.lineTo(cx - 150, foot); x.quadraticCurveTo(cx - 170, foot - 80, cx - 120, foot - 150); x.closePath();
      cel(x, OWEN_COL.shoe, OWEN_COL.shoeSh, 7, () => x.fillRect(cx - 200, foot - 60, 600, 100)); x.fillStyle = OWEN_COL.sole; x.fillRect(cx - 150, foot - 22, 510, 22); line(x, cx - 150, foot - 22, cx + 360, foot - 22, 5, INK); }
    else { x.beginPath(); x.moveTo(cx - 100, foot - 150); x.lineTo(cx + 100, foot - 150); x.quadraticCurveTo(cx + 140, foot - 70, cx + 330, foot - 45); x.quadraticCurveTo(cx + 370, foot - 10, cx + 340, foot); x.lineTo(cx - 130, foot); x.quadraticCurveTo(cx - 150, foot - 80, cx - 100, foot - 150); x.closePath(); cel(x, OWEN_COL.skin, OWEN_COL.skinSh, 7, () => x.fillRect(cx - 200, foot - 50, 600, 100)); }
    // band: two halves closing (front view of a cylinder)
    const cl = o.close != null ? o.close : 1, by = foot - 250, bw = 150 + calf * 30, bh = 120;
    const halfs = cl >= 1 ? [[0, 0]] : [[-1, 1], [1, 1]];
    for (const [s] of halfs) {
      x.save();
      const off = cl >= 1 ? 0 : (1 - cl) * 230 * s, rot = cl >= 1 ? 0 : (1 - cl) * 0.5 * s;
      x.translate(cx + off, by); x.rotate(rot);
      x.beginPath();
      if (s === 0) { x.moveTo(-bw, -bh / 2); x.lineTo(bw, -bh / 2); x.lineTo(bw, bh / 2); x.lineTo(-bw, bh / 2); x.closePath(); }
      else if (s < 0) { x.moveTo(0, -bh / 2); x.lineTo(-bw, -bh / 2); x.quadraticCurveTo(-bw - 30, 0, -bw, bh / 2); x.lineTo(0, bh / 2); x.closePath(); }
      else { x.moveTo(0, -bh / 2); x.lineTo(bw, -bh / 2); x.quadraticCurveTo(bw + 30, 0, bw, bh / 2); x.lineTo(0, bh / 2); x.closePath(); }
      x.fillStyle = lgrad(x, -bw, 0, bw, 0, [[0, '#17181d'], [0.25, '#4a4e58'], [0.4, '#7e838e'], [0.5, '#4a4d56'], [1, '#121317']]); x.fill();
      x.save(); x.clip(); for (const yy of [-bh * 0.34, bh * 0.34]) line(x, -bw - 40, yy, bw + 40, yy, 7, '#b08a4a');
      for (let i = -3; i <= 3; i++) { circle(x, i * bw / 3.6, 0, 7); x.fillStyle = '#9a9ea8'; x.fill(); }
      if (o.glow) { x.fillStyle = rgba('#ff6a2a', 0.3 * o.glow); x.fillRect(-bw, -bh, bw * 2, bh * 2); }
      x.restore(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
      x.restore();
    }
    if (cl >= 1 && o.seam !== false) { line(x, cx, by - bh / 2, cx, by + bh / 2, 5, o.glow ? '#ffb070' : '#0a0a0c'); }
    if (o.glow) glowSpot(x, cx, by, 420, '#ff8a3a', 0.4 * o.glow);
    if (o.hand) { // Owen's big white hand pushing the half closed
      const hx = cx + (1 - cl) * 230 + bw + 40, hy = by;
      x.beginPath(); x.ellipse(hx + 90, hy, 120, 95, 0, 0, TAU); cel(x, OWEN_COL.skin, OWEN_COL.skinSh, 7, () => x.fillRect(hx + 60, hy, 300, 200));
      for (let i = 0; i < 4; i++) { capsule(x, [[hx + 20, hy - 60 + i * 38], [hx - 40, hy - 64 + i * 40]], [24, 21]); x.fillStyle = OWEN_COL.skin; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
    }
  });
}
// ---------- clocks ----------
function insClock(x, S, o = {}) { // bedside LED alarm clock
  plate(x, '#3a2a48', '#0c0814', { seed: 11, bokeh: 10, bokehCol: '#ff9a7a' });
  S.L(1, (x) => {
    const cx = 960, cy = 560;
    rrect(x, cx - 520, cy - 250, 1040, 470, 60); x.fillStyle = lgrad(x, 0, cy - 250, 0, cy + 220, [[0, '#3a3644'], [1, '#18161e']]); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    rrect(x, cx - 450, cy - 180, 900, 330, 30); x.fillStyle = '#0a0608'; x.fill();
    ledCounter(x, cx, cy - 15, '', o.time || '7:14', { size: 270, col: o.col || '#ff3a2a', panel: false });
    if (o.pm !== false) txt(x, 'PM', cx + 380, cy + 110, { size: 40, font: FONTS.mono, col: '#ff5a4a' });
    glowSpot(x, cx, cy, 700, o.col || '#ff3a2a', 0.18);
  });
}
function insWatch(x, S, o = {}) { // analog wristwatch, hands at h:m (minute may animate)
  plate(x, '#6a7a5a', '#1a2014', { seed: 12, bokeh: 12, bokehCol: '#fff0b0' });
  S.L(1, (x) => {
    const cx = 960, cy = 540, r = 330, m = o.m != null ? o.m : 14, hh = o.h != null ? o.h : 7;
    // wrist + strap
    x.beginPath(); x.moveTo(-100, cy - 260); x.quadraticCurveTo(960, cy - 320, W + 100, cy - 220); x.lineTo(W + 100, cy + 300); x.quadraticCurveTo(960, cy + 360, -100, cy + 280); x.closePath(); cel(x, '#b67650', '#8a5038', 8, () => x.fillRect(-100, cy + 120, W + 200, 300));
    rrect(x, cx - 200, cy - 420, 400, 840, 40); x.fillStyle = '#3a2a22'; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke();
    circle(x, cx, cy, r + 30); x.fillStyle = lgrad(x, cx - r, cy - r, cx + r, cy + r, [[0, '#f0d890'], [0.5, '#a07a30'], [1, '#f0d890']]); x.fill(); x.stroke();
    circle(x, cx, cy, r); x.fillStyle = '#f6f0e0'; x.fill(); x.stroke();
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, L = i % 5 ? 14 : 34; line(x, cx + Math.sin(a) * (r - 20), cy - Math.cos(a) * (r - 20), cx + Math.sin(a) * (r - 20 - L), cy - Math.cos(a) * (r - 20 - L), i % 5 ? 3 : 8, INK); }
    const ma = m / 60 * TAU, ha = (hh % 12 + m / 60) / 12 * TAU, sa = (o.s != null ? o.s : S.t * 6) / 60 * TAU;
    const hand = (a, L, w, col) => { x.save(); x.translate(cx, cy); x.rotate(a); x.beginPath(); x.moveTo(-w, 20); x.lineTo(0, -L); x.lineTo(w, 20); x.closePath(); x.fillStyle = col; x.fill(); x.restore(); };
    hand(ha, r * 0.5, 16, INK); hand(ma, r * 0.82, 11, INK); hand(sa, r * 0.88, 3, '#c8281a'); circle(x, cx, cy, 16); x.fillStyle = INK; x.fill();
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.ellipse(cx - 100, cy - 150, 200, 70, -0.5, 0, TAU); x.fill();
  });
}
// ---------- X-ray on a light box ----------
function insXray(x, S, o = {}) {
  plate(x, '#1a2a3a', '#04080c', { seed: 13 });
  S.L(1, (x) => {
    rrect(x, 260, 60, 1400, 960, 20); x.fillStyle = '#dfeeff'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    rrect(x, 300, 100, 1320, 880, 6); x.fillStyle = '#0a1420'; x.fill();
    x.save(); rrect(x, 300, 100, 1320, 880, 6); x.clip();
    const bone = (x0, y0, x1, y1, w) => { capsule(x, [[x0, y0], [x1, y1]], [w, w * 0.8]); x.fillStyle = 'rgba(200,230,255,0.75)'; x.fill(); capsule(x, [[x0, y0], [x1, y1]], [w * 0.55, w * 0.42]); x.fillStyle = 'rgba(120,170,220,0.6)'; x.fill(); };
    for (const s of [-1, 1]) { const cx = 960 + s * 230;
      // soft tissue
      capsule(x, [[cx, 60], [cx + s * 10, 560], [cx, 900]], [150, 120, 70]); x.fillStyle = 'rgba(90,140,200,0.22)'; x.fill();
      bone(cx, 40, cx + s * 8, 470, 52); circle(x, cx + s * 6, 500, 58); x.fillStyle = 'rgba(210,235,255,0.75)'; x.fill();
      bone(cx + s * 6, 540, cx, 860, 44); bone(cx + s * 40, 560, cx + s * 30, 850, 18);
      if (o.bruise) { x.globalCompositeOperation = 'screen'; for (const yy of [200, 480, 760]) { x.fillStyle = rgrad(x, cx, yy, 0, 120, [[0, rgba('#ff5a4a', 0.4 * o.bruise)], [1, 'rgba(0,0,0,0)']]); x.fillRect(cx - 140, yy - 140, 280, 280); } x.globalCompositeOperation = 'source-over'; }
      // the bands: solid white, no internal structure at all
      rrect(x, cx - 105, 830, 210, 95, 10); x.fillStyle = '#ffffff'; x.fill(); glowSpot(x, cx, 878, 200, '#ffffff', 0.4);
    }
    // scan line
    const sy = 100 + ((S.t * 300) % 900); x.fillStyle = 'rgba(160,220,255,0.12)'; x.fillRect(300, sy, 1320, 30);
    x.restore();
    txt(x, 'R', 340, 150, { size: 50, font: FONTS.bold, col: '#9ac8ff' });
  });
}
// ---------- freight scale (gauge) under a band ----------
function insScale(x, S, o = {}) {
  plate(x, '#4a4050', '#100c14', { seed: 14, bokeh: 6 });
  S.L(1, (x) => {
    const v = o.v != null ? o.v : 1;
    gauge(x, 960, 520, 400, v, { labels: ['0', '200', '400', '600', '800', '1000', '1200'], red: 0.85, unit: 'LB' });
  });
}
// ---------- hydraulic cutter / diamond saw on the band ----------
function insCutter(x, S, o = {}) {
  plate(x, '#3a3040', '#0c0a10', { seed: 15 });
  S.L(1, (x) => {
    drawIronBand(x, 960, 620, 360, 150, 0.36, { seed: 2 });
    const bite = o.bite != null ? o.bite : E.out(clamp(S.t / 0.8));
    const jaw = (s) => { x.save(); x.translate(1250, 470); x.rotate(-0.5 + s * (0.25 - bite * 0.2)); x.beginPath(); x.moveTo(0, 0); x.lineTo(-420, s * 40); x.lineTo(-520, s * 15); x.lineTo(-430, s * -10); x.lineTo(0, s * -40); x.closePath(); x.fillStyle = s > 0 ? '#c89a20' : '#d8aa30'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
      if (o.chip && s > 0) { x.beginPath(); x.moveTo(-520, s * 15); x.lineTo(-470, s * 30); x.lineTo(-490, s * -2); x.closePath(); x.fillStyle = '#0c0a10'; x.fill(); } x.restore(); };
    jaw(-1); jaw(1);
    x.save(); x.translate(1250, 470); x.rotate(-0.5); rrect(x, 0, -90, 700, 180, 40); x.fillStyle = '#2a2a30'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.restore();
    if (o.chip) burst(x, 840, 640, S.t - (o.chipAt || 0.8), { type: 'sparks', n: 50, speed: 900, life: 0.6, seed: 3 });
  });
}
function insSaw(x, S, o = {}) {
  plate(x, '#3a3040', '#0c0a10', { seed: 16 });
  S.L(1, (x) => {
    drawIronBand(x, 960, 680, 380, 150, 0.36, { seed: 4 });
    const br = o.shatter;
    const cx = 1080, cy = 380, r = 330;
    if (!br) {
      x.save(); x.translate(cx, cy); x.rotate(S.t * 40);
      circle(x, 0, 0, r); x.fillStyle = '#c8ccd4'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
      for (let i = 0; i < 24; i++) { x.rotate(TAU / 24); x.fillStyle = '#8a8e98'; x.fillRect(r - 26, -10, 26, 20); }
      circle(x, 0, 0, 60); x.fillStyle = '#4a4e58'; x.fill(); x.stroke();
      x.restore();
      x.fillStyle = 'rgba(255,255,255,0.2)'; x.beginPath(); x.ellipse(cx, cy, r, r, 0, 0, TAU); x.fill();
      burst(x, cx - 160, cy + 300, (S.t % 0.5), { type: 'sparks', n: 30, speed: 1100, life: 0.5, seed: Math.floor(S.t * 2) + 1, a0: 1.6, a1: 3.2, g: 700 });
      glowSpot(x, cx - 160, cy + 300, 260, '#ffb050', 0.5);
    } else {
      const R = rng(7), tt = S.t - (o.at || 0);
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, sp = 600 + R() * 900; const px = cx + Math.cos(a) * (sp * Math.max(0, tt)), py = cy + Math.sin(a) * (sp * Math.max(0, tt)) + 900 * tt * tt; x.save(); x.translate(px, py); x.rotate(a + tt * 8 * (R() - 0.5));
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, -0.22, 0.22); x.closePath(); x.fillStyle = '#c8ccd4'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.restore(); }
      burst(x, cx, cy, tt, { type: 'sparks', n: 80, speed: 1400, life: 0.7, seed: 9 });
    }
  });
}
// ---------- phones / screens ----------
function phoneFrame(x, cx, cy, w, fn, o = {}) {
  const h = w * 2.05;
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0);
  // hand behind
  if (o.hand !== false) { x.beginPath(); x.ellipse(-w * 0.1, h * 0.36, w * 0.7, h * 0.3, 0.2, 0, TAU); cel(x, o.skin || '#f1ddc8', o.skinSh || '#c9a894', 7, () => x.fillRect(-w, h * 0.4, w * 2, h)); }
  rrect(x, -w / 2, -h / 2, w, h, w * 0.12); x.fillStyle = '#16161c'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
  rrect(x, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, w * 0.08); x.save(); x.clip(); x.translate(-w / 2 + 16, -h / 2 + 16); fn(x, w - 32, h - 32); x.restore();
  if (o.hand !== false) for (let i = 0; i < 3; i++) { capsule(x, [[w * 0.5 + 10, -h * 0.05 + i * 70], [w * 0.36, -h * 0.03 + i * 70]], [26, 22]); x.fillStyle = o.skin || '#f1ddc8'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); }
  x.restore();
}
function insPhone(x, S, o = {}) {
  plate(x, o.bg0 || '#3a3050', o.bg1 || '#0a0812', { seed: 17, bokeh: 10, bokehCol: o.bokehCol || '#a0c0ff' });
  S.L(1, (x) => phoneFrame(x, 960, 560, 400, (x, w, h) => {
    const mode = o.mode || 'alarm';
    if (mode === 'alarm') { x.fillStyle = '#1a1030'; x.fillRect(0, 0, w, h); const pulse = 0.5 + 0.5 * Math.sin(S.t * 12); x.fillStyle = rgba('#ff5a4a', 0.25 * pulse); x.fillRect(0, 0, w, h);
      txt(x, o.time || '3:00', w / 2, h * 0.3, { size: 150, font: FONTS.bold, col: '#fff' }); txt(x, 'AM', w / 2, h * 0.42, { size: 48, font: FONTS.bold, col: '#ccd' }); txt(x, 'ROLL OWEN', w / 2, h * 0.55, { size: 44, font: FONTS.bold, col: '#ffd0c0' });
      txt(x, 'every 2 hours', w / 2, h * 0.62, { size: 36, font: FONTS.hand, col: '#aab' });
      circle(x, w / 2, h * 0.82, 70 + pulse * 10); x.fillStyle = '#e84a3a'; x.fill(); txt(x, 'STOP', w / 2, h * 0.82, { size: 40, font: FONTS.bold, col: '#fff' }); }
    else if (mode === 'video' || mode === 'views') {
      x.fillStyle = '#2a2430'; x.fillRect(0, 0, w, h);
      // what she films: Owen in the basement (simple painted plate + figure)
      x.fillStyle = lgrad(x, 0, 0, 0, h, [[0, '#6a6480'], [1, '#3a3446']]); x.fillRect(0, 0, w, h * 0.7);
      if (mode === 'views') { // the hole in the bedroom floor
        x.fillStyle = '#9a6a48'; x.fillRect(0, h * 0.35, w, h * 0.35); ell(x, w / 2, h * 0.5, w * 0.34, h * 0.08); x.fillStyle = '#0a0608'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
      } else { x.save(); drawOwen(x, { x: w / 2 + Math.sin(S.t) * 10, y: h * 0.62, s: 32, pose: 'walkA', expr: 'strain', outfit: 'tankRoll', calf: 0.6, t: S.t }); x.restore(); }
      x.fillStyle = '#111'; x.fillRect(0, h * 0.7, w, h * 0.3);
      if (mode === 'video') { circle(x, 40, 40, 12); x.fillStyle = Math.floor(S.t * 2) % 2 ? '#ff3a3a' : '#7a1a1a'; x.fill(); txt(x, 'REC ' + '0:' + String(Math.floor(S.t + 31)).padStart(2, '0'), 140, 42, { size: 34, font: FONTS.mono, col: '#fff' });
        if (o.replays) txt(x, '↻ ×' + o.replays, w / 2, h * 0.82, { size: 80, font: FONTS.bold, col: '#ffd890' }); }
      else { const n = Math.floor(o.views != null ? o.views : 9000000 * E.out3(clamp(S.t / 2.2)));
        txt(x, 'HOLE IN BEDROOM FLOOR??', 24, h * 0.75, { size: 30, font: FONTS.bold, col: '#fff', align: 'left' });
        txt(x, n.toLocaleString('en-US') + ' views', 24, h * 0.81, { size: 44, font: FONTS.bold, col: '#ffd060', align: 'left' });
        rrect(x, 24, h * 0.86, w - 48, 14, 7); x.fillStyle = '#444'; x.fill(); rrect(x, 24, h * 0.86, (w - 48) * 0.7, 14, 7); x.fillStyle = '#e84a3a'; x.fill(); }
    } else if (mode === 'msgs') {
      x.fillStyle = '#f4f2f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8d4e4'; x.fillRect(0, 0, w, 120); txt(x, 'Messages', w / 2, 60, { size: 44, font: FONTS.bold, col: '#222' });
      const names = ['Jake', 'Priya', 'Sam', 'Leo', 'Ava', 'Chris']; const fade = o.fade != null ? o.fade : clamp(S.t / S.d);
      names.forEach((n, i) => { const a = clamp(1 - fade * 1.6 + (5 - i) * 0.08); x.globalAlpha = 0.15 + a * 0.85; circle(x, 70, 190 + i * 140, 44); x.fillStyle = ['#e88a6a', '#6ab0e8', '#8ae86a', '#e8d06a', '#c86ae8', '#6ae8d0'][i]; x.fill();
        txt(x, n, 140, 170 + i * 140, { size: 40, font: FONTS.bold, col: '#222', align: 'left' }); txt(x, ['you ok??', 'miss u man', 'lol', 'hey', 'see u monday?', '...'][i], 140, 215 + i * 140, { size: 32, font: FONTS.hand, col: '#666', align: 'left' });
        txt(x, ['2y', '1y', '11mo', '10mo', '8mo', '7mo'][i], w - 30, 170 + i * 140, { size: 28, col: '#999', align: 'right' }); });
      x.globalAlpha = 1;
    }
  }, { rot: o.rot || -0.06, skin: o.skin, skinSh: o.skinSh }));
}
function insLaptop(x, S, o = {}) { // laptop balanced on a paint can, video class grid
  plate(x, '#4a4458', '#141018', { seed: 18, bokeh: 6 });
  S.L(1, (x) => {
    // paint can
    x.beginPath(); x.moveTo(700, 760); x.lineTo(700, 1100); x.lineTo(1220, 1100); x.lineTo(1220, 760); x.closePath(); cel(x, '#c8ccd4', '#8a8e98', 8, () => x.fillRect(1050, 700, 300, 500));
    ell(x, 960, 760, 260, 50); x.fillStyle = '#e8e8ee'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    x.fillStyle = '#5a9ad8'; x.fillRect(700, 860, 520, 140); line(x, 700, 860, 1220, 860, 5, INK); line(x, 700, 1000, 1220, 1000, 5, INK); txt(x, 'PAINT', 960, 930, { size: 60, font: FONTS.bold, col: '#fff' });
    // laptop
    x.beginPath(); x.moveTo(560, 760); x.lineTo(1360, 760); x.lineTo(1300, 700); x.lineTo(620, 700); x.closePath(); cel(x, '#9aa0ae', '#6a7080', 7);
    x.beginPath(); x.moveTo(640, 700); x.lineTo(1280, 700); x.lineTo(1320, 180); x.lineTo(600, 180); x.closePath(); x.fillStyle = '#2a2c34'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    x.save(); x.beginPath(); x.moveTo(660, 680); x.lineTo(1262, 680); x.lineTo(1296, 200); x.lineTo(624, 200); x.closePath(); x.clip();
    x.fillStyle = '#1c2230'; x.fillRect(600, 180, 720, 520);
    const cols = ['#e8a87a', '#8ab0e8', '#a8e88a', '#e8d08a', '#c8a0e8', '#e88a8a'];
    for (let i = 0; i < 6; i++) { const gx = 640 + (i % 3) * 215, gy = 215 + Math.floor(i / 3) * 210; x.fillStyle = '#3a4258'; x.fillRect(gx, gy, 200, 195); circle(x, gx + 100, gy + 85, 45); x.fillStyle = cols[i]; x.fill(); x.beginPath(); x.ellipse(gx + 100, gy + 200, 75, 60, 0, PI, TAU); x.fill(); if (i === 4 && o.owen) { x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(gx, gy, 200, 195); } }
    x.restore();
    glowSpot(x, 960, 440, 600, '#9ac8ff', 0.2);
  });
}
function insContract(x, S, o = {}) {
  plate(x, '#3a3440', '#0e0c12', { seed: 19, bokeh: 4 });
  S.L(1, (x) => {
    x.save(); x.translate(960, 560); x.rotate(-0.05);
    for (let q = 4; q >= 0; q--) { x.fillStyle = q ? '#e2ddd0' : '#f6f4ee'; x.fillRect(-420 + q * 10, -520 - q * 8, 840, 1080); x.lineWidth = 4; x.strokeStyle = INK; x.strokeRect(-420 + q * 10, -520 - q * 8, 840, 1080); }
    txt(x, 'ACQUISITION AGREEMENT', 0, -420, { size: 48, font: FONTS.newsB, col: '#222' });
    for (let i = 0; i < 9; i++) line(x, -340, -330 + i * 42, 340 - (i % 3) * 60, -330 + i * 42, 6, 'rgba(60,60,70,0.4)');
    const p = o.money != null ? o.money : clamp(S.t / 1.2);
    txt(x, '$' + Math.round(4000000 * E.out3(p)).toLocaleString('en-US'), 0, 90, { size: 120, font: FONTS.bold, col: '#1a3a1a' });
    for (let i = 0; i < 4; i++) line(x, -340, 220 + i * 42, 300, 220 + i * 42, 6, 'rgba(60,60,70,0.4)');
    line(x, -340, 440, 0, 440, 4, '#222'); txt(x, 'SIGNATURE', -170, 470, { size: 26, font: FONTS.bold, col: '#666' });
    txt(x, 'p. 1 of 30', 330, 490, { size: 28, font: FONTS.hand, col: '#666' });
    x.restore();
    // pen
    x.save(); x.translate(1300, 820); x.rotate(-0.7); rrect(x, -20, -260, 40, 420, 18); x.fillStyle = '#1a1a22'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#d8b050'; x.fillRect(-20, -150, 40, 14); x.restore();
  });
}
function insBoneScan(x, S, o = {}) { // doctor's tablet: shin bone cross-sections, before vs now
  plate(x, '#3a4a5a', '#0c1218', { seed: 20, bokeh: 6, bokehCol: '#bfe3e0' });
  S.L(1, (x) => {
    rrect(x, 330, 130, 1260, 840, 50); x.fillStyle = '#22242c'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke();
    rrect(x, 380, 180, 1160, 740, 16); x.fillStyle = '#0e1824'; x.fill();
    const sec = (cx, cy, r, thick, lab, p) => { circle(x, cx, cy, r * 1.35); x.fillStyle = 'rgba(80,120,170,0.25)'; x.fill(); circle(x, cx, cy, r); x.fillStyle = '#d8ecff'; x.fill(); circle(x, cx, cy, r * (1 - thick * p)); x.fillStyle = '#2a3a50'; x.fill(); txt(x, lab, cx, cy + r * 1.6, { size: 40, font: FONTS.bold, col: '#9ac8ff' }); };
    const p = o.prog != null ? o.prog : E.out3(clamp(S.t / 1.5));
    sec(700, 500, 130, 0.25, 'AGE 14', 1); sec(1220, 500, 130 + 50 * p, 0.25 + 0.5 * p, 'NOW', 1);
    txt(x, 'BONE DENSITY', 960, 250, { size: 54, font: FONTS.bold, col: '#e8f4ff' });
    if (o.twice) callout(x, 'RUN AGAIN?', 960, 820, S.t - o.twice, { size: 80, col: '#ffd060', font: FONTS.bold });
  });
}
function insForce(x, S, o = {}) { // force plate monitor: graph spikes to MAX then screen goes black
  plate(x, '#3a3a4a', '#0a0a10', { seed: 21 });
  S.L(1, (x) => {
    rrect(x, 300, 120, 1320, 820, 30); x.fillStyle = '#2a2a32'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke();
    rrect(x, 350, 170, 1220, 720, 10); x.fillStyle = '#0a1410'; x.fill();
    const blk = o.black != null ? S.t > o.black : false;
    if (!blk) {
      x.save(); rrect(x, 350, 170, 1220, 720, 10); x.clip();
      for (let i = 0; i < 10; i++) { line(x, 350, 230 + i * 70, 1570, 230 + i * 70, 1, 'rgba(90,255,140,0.12)'); }
      txt(x, 'FORCE (N)', 470, 210, { size: 34, font: FONTS.mono, col: '#5aff8a' });
      const pts = []; const jump = o.jump || 1.2;
      for (let i = 0; i <= 120; i++) { const tt = i / 120 * Math.max(0.01, S.t); const v = tt < jump ? 0.08 + Math.sin(tt * 9) * 0.01 : Math.min(1, 0.08 + (tt - jump) * 6); pts.push([380 + i * 9.5, 860 - v * 640]); }
      x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.strokeStyle = '#5aff8a'; x.lineWidth = 6; x.shadowColor = '#5aff8a'; x.shadowBlur = 16; x.stroke(); x.shadowBlur = 0;
      if (S.t > jump + 0.15) { const fl = Math.floor(S.t * 8) % 2; rrect(x, 1180, 200, 360, 110, 10); x.fillStyle = fl ? '#ff2a2a' : '#7a1010'; x.fill(); txt(x, 'MAX', 1360, 256, { size: 80, font: FONTS.bold, col: '#fff' }); }
      x.restore();
    } else { const k = clamp((S.t - o.black) / 0.12); x.fillStyle = rgba('#ffffff', (1 - k) * 0.6); rrect(x, 350, 170, 1220, 720, 10); x.fill(); }
  });
}
function insNews(x, S, o = {}) { // 1971 newspaper
  plate(x, '#5a4a3a', '#140e0a', { seed: 22, bokeh: 4 });
  S.L(1, (x) => {
    x.save(); x.translate(960, 540); x.rotate(-0.03);
    x.fillStyle = '#e4d8b8'; x.fillRect(-720, -600, 1440, 1300); x.lineWidth = 5; x.strokeStyle = INK; x.strokeRect(-720, -600, 1440, 1300);
    const tex = cached('newsTex', 512, 512, (cx) => brushTexture(cx, 0, 0, 512, 512, 23, { n: 900, size: 40, a: 0.12, cols: ['#8a6a3a', '#ffffff'] })); x.drawImage(tex, -720, -600, 1440, 1300);
    txt(x, 'THE MILLBROOK COURIER', 0, -510, { size: 90, font: FONTS.newsB, col: '#1a1614' }); line(x, -680, -450, 680, -450, 4, '#1a1614');
    txt(x, 'TUESDAY, JUNE 8, 1971', 0, -425, { size: 30, font: FONTS.news, col: '#1a1614' });
    // blurry photo: barn roof + figure mid-air
    x.save(); x.beginPath(); x.rect(-560, -380, 1120, 620); x.clip(); x.fillStyle = '#b8ae98'; x.fillRect(-560, -380, 1120, 620);
    x.filter = 'blur(3px) grayscale(1)';
    x.fillStyle = '#6a645a'; x.beginPath(); x.moveTo(-560, 240); x.lineTo(-560, 60); x.lineTo(-200, -60); x.lineTo(160, 60); x.lineTo(160, 240); x.closePath(); x.fill();
    x.fillStyle = '#4a463e'; x.fillRect(-480, 90, 120, 150);
    x.fillStyle = '#2a2622'; const fx = 260, fy = -220; x.beginPath(); x.ellipse(fx, fy - 70, 26, 30, 0, 0, TAU); x.fill(); capsule(x, [[fx, fy - 40], [fx + 6, fy + 60]], [34, 28]); x.fill();
    capsule(x, [[fx - 10, fy + 55], [fx - 50, fy + 120], [fx - 30, fy + 170]], [16, 14, 12]); x.fill(); capsule(x, [[fx + 14, fy + 55], [fx + 60, fy + 110], [fx + 80, fy + 160]], [16, 14, 12]); x.fill();
    capsule(x, [[fx - 20, fy - 30], [fx - 90, fy - 80]], [12, 10]); x.fill(); capsule(x, [[fx + 24, fy - 30], [fx + 100, fy - 70]], [12, 10]); x.fill();
    x.filter = 'none';
    if (o.ankles) { glowSpot(x, fx - 30, fy + 160, 70, '#ffffff', 0.5 * o.ankles); glowSpot(x, fx + 80, fy + 150, 70, '#ffffff', 0.5 * o.ankles); x.fillStyle = rgba('#f0e8d8', 0.9 * o.ankles); x.fillRect(fx - 46, fy + 145, 32, 9); x.fillRect(fx + 64, fy + 136, 32, 9); }
    x.restore(); x.lineWidth = 4; x.strokeStyle = '#1a1614'; x.strokeRect(-560, -380, 1120, 620);
    const hp = o.head != null ? o.head : 1;
    chalkText(x, "LOCAL MAN'S LEAP REMAINS UNEXPLAINED", 0, 320, hp, { size: 64, font: FONTS.newsB, col: '#1a1614', glow: 0 });
    for (let i = 0; i < 5; i++) { line(x, -680, 400 + i * 38, -40, 400 + i * 38, 5, 'rgba(30,26,22,0.45)'); line(x, 40, 400 + i * 38, 680, 400 + i * 38, 5, 'rgba(30,26,22,0.45)'); }
    x.restore();
  });
}
function insDiploma(x, S, o = {}) {
  plate(x, '#6a8a5a', '#1a2414', { seed: 24, bokeh: 14, bokehCol: '#fff0c0' });
  S.L(1, (x) => {
    x.save(); x.translate(960, 540); x.rotate(-0.04);
    x.fillStyle = '#f4ecd8'; x.fillRect(-640, -400, 1280, 800); x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(-640, -400, 1280, 800); x.strokeStyle = '#b08a4a'; x.lineWidth = 8; x.strokeRect(-600, -360, 1200, 720);
    txt(x, 'Millbrook High School', 0, -250, { size: 70, font: FONTS.newsB, col: '#2a2020' }); txt(x, 'hereby confers upon', 0, -150, { size: 44, font: FONTS.news, col: '#3a3030' });
    txt(x, 'Owen', 0, -30, { size: 150, font: FONTS.script, col: '#1a1430' }); txt(x, 'this Diploma', 0, 100, { size: 50, font: FONTS.news, col: '#3a3030' });
    circle(x, 420, 250, 80); x.fillStyle = '#b02a2a'; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); txt(x, '★', 420, 252, { size: 70, col: '#f0d080' });
    x.restore();
  });
}
// ---------- floor close-up: heel slides + pencil marks ----------
function insPencil(x, S, o = {}) {
  plate(x, '#5a5650', '#1a1816', { seed: 25 });
  S.L(1, (x) => {
    x.fillStyle = '#8b867c'; x.fillRect(-100, -100, W + 200, H + 200); speckle(x, -100, -100, W + 200, H + 200, 26, 3000, '#5a564e', 0.5, 4); speckle(x, -100, -100, W + 200, H + 200, 27, 1500, '#b8b2a6', 0.4, 3);
    const n = o.marks || 1, gap = o.gap || 26, base = 1250;
    for (let i = 0; i < n; i++) { const xx = base - i * gap; line(x, xx, 620, xx + 4, 860, i === n - 1 && o.fresh ? 6 : 4, rgba('#2a2430', 0.85)); }
    if (o.ruler) for (let i = 0; i < n; i += 10) txt(x, String(i / 10 + 1), base - i * gap, 900, { size: 30, font: FONTS.hand, col: 'rgba(40,36,48,0.7)' });
    const hx = base + 30 - (o.slide || 0) * gap; // heel + band (top-down)
    x.save(); x.translate(hx + 140, 420);
    rrect(x, -60, -500, 420, 470, 60); cel(x, OWEN_COL.pants, OWEN_COL.pantsSh, 8);
    rrect(x, -90, -40, 470, 230, 50); x.fillStyle = lgrad(x, 0, -40, 0, 190, [[0, '#6e727c'], [0.5, '#2a2c33'], [1, '#17181d']]); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); line(x, -90, 10, 380, 10, 7, '#b08a4a'); line(x, -90, 140, 380, 140, 7, '#b08a4a');
    x.beginPath(); x.ellipse(-60, 280, 130, 110, 0, 0, TAU); cel(x, OWEN_COL.shoe, OWEN_COL.shoeSh, 8);
    x.restore();
    if (o.pencil) { const pp = o.pencil; x.save(); x.translate(base - (n - 1) * gap + 10, 640 + (1 - pp) * 120); x.rotate(-0.5); rrect(x, -18, -360, 36, 360, 8); x.fillStyle = '#e8b820'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(-18, 0); x.lineTo(18, 0); x.lineTo(0, 50); x.closePath(); x.fillStyle = '#e8c8a0'; x.fill(); x.stroke();
      x.beginPath(); x.ellipse(0, -330, 110, 90, 0, 0, TAU); cel(x, '#b67650', '#8a5038', 7); x.restore(); }
  });
}
// toes wiggle (top-down bare feet with bands)
function insToes(x, S, o = {}) {
  plate(x, '#5a5650', '#1a1816', { seed: 28 });
  S.L(1, (x) => {
    x.fillStyle = '#8b867c'; x.fillRect(-100, -100, W + 200, H + 200); speckle(x, -100, -100, W + 200, H + 200, 29, 3000, '#5a564e', 0.5, 4);
    for (const s of [-1, 1]) { const cx = 960 + s * 300;
      rrect(x, cx - 170, -200, 340, 520, 60); cel(x, OWEN_COL.pants, OWEN_COL.pantsSh, 8);
      x.beginPath(); x.ellipse(cx, 640, 170, 260, 0, 0, TAU); cel(x, OWEN_COL.skin, OWEN_COL.skinSh, 8, () => x.fillRect(cx + s * 40, 300, 300 * s, 700));
      for (let i = 0; i < 5; i++) { const w = Math.sin(S.tc * 9 + i * 0.8) * 14 * (o.wiggle != null ? o.wiggle : 1); const tx = cx + (i - 2) * 62 * s * -1, ty = 880 - Math.abs(i - 1.5) * 14 + w; circle(x, tx, ty, i === (s < 0 ? 4 : 0) ? 40 : 30); cel(x, OWEN_COL.skin, OWEN_COL.skinSh, 7); }
      rrect(x, cx - 200, 260, 400, 200, 40); x.fillStyle = lgrad(x, 0, 260, 0, 460, [[0, '#6e727c'], [0.5, '#2a2c33'], [1, '#17181d']]); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); line(x, cx - 200, 300, cx + 200, 300, 7, '#b08a4a'); line(x, cx - 200, 420, cx + 200, 420, 7, '#b08a4a');
    }
  });
}
// tape measure around the calf with the number
function insTape(x, S, o = {}) {
  plate(x, '#5a4a6a', '#160e1e', { seed: 30, bokeh: 6 });
  S.L(1, (x) => {
    const cw = 330 + (o.calf || 0.5) * 120;
    x.beginPath(); x.moveTo(960 - cw * 0.7, -50); x.bezierCurveTo(960 - cw * 1.15, 300, 960 - cw, 650, 960 - cw * 0.45, 1150); x.lineTo(960 + cw * 0.45, 1150); x.bezierCurveTo(960 + cw * 0.9, 650, 960 + cw * 1.05, 300, 960 + cw * 0.7, -50); x.closePath();
    cel(x, OWEN_COL.skin, OWEN_COL.skinSh, 8, () => { const q = new Path2D(); q.ellipse(960 + cw * 0.8, 500, cw * 0.5, 800, 0, 0, TAU); x.fill(q); });
    x.strokeStyle = OWEN_COL.skinLn; x.lineWidth = 4; x.beginPath(); x.moveTo(960 - cw * 0.3, 150); x.quadraticCurveTo(960 - cw * 0.55, 420, 960 - cw * 0.3, 700); x.stroke(); x.beginPath(); x.moveTo(960 + cw * 0.25, 180); x.quadraticCurveTo(960 + cw * 0.45, 400, 960 + cw * 0.3, 650); x.stroke();
    // tape wraps around
    x.save(); x.beginPath(); x.moveTo(960 - cw * 1.05, 420); x.quadraticCurveTo(960, 520, 960 + cw * 1.02, 420); x.lineTo(960 + cw * 1.02, 500); x.quadraticCurveTo(960, 600, 960 - cw * 1.05, 500); x.closePath(); x.fillStyle = '#f2d23a'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); x.clip();
    for (let i = -30; i < 30; i++) { const xx = 960 + i * 30; line(x, xx, 440 + Math.abs(i) * 0.5, xx, 470, i % 2 ? 2 : 4, '#2a2010'); }
    x.restore();
    const lab = o.label || '17"'; callout(x, lab, 960, 330, S.t - 0.2, { size: 150, font: FONTS.bold, col: '#ffffff', rot: -0.05 });
  });
}
// "JUMP" sign / 5-ton bridge sign / ZOO sign close-ups
function insSign(x, S, o = {}) {
  plate(x, o.bg0 || '#6a8aa0', o.bg1 || '#1a2430', { seed: 31, bokeh: 10, bokehCol: '#fff0c0' });
  S.L(1, (x) => {
    x.save(); x.translate(960, 520); x.rotate(o.rot || -0.05 + Math.sin(S.t * 1.5) * 0.02);
    if (o.post) { x.fillStyle = '#7a5a3a'; x.fillRect(-25, 200, 50, 700); x.lineWidth = 6; x.strokeStyle = INK; x.strokeRect(-25, 200, 50, 700); }
    rrect(x, -560, -330, 1120, 560, 20); x.fillStyle = o.col || '#f4f0e2'; x.fill(); x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
    if (o.border) { rrect(x, -520, -290, 1040, 480, 14); x.lineWidth = 12; x.strokeStyle = o.border; x.stroke(); }
    (o.lines || ['JUMP']).forEach((s, i, A) => txt(x, s, 0, -50 + (i - (A.length - 1) / 2) * (o.lh || 180), { size: o.size || 260, font: o.font || FONTS.bold, col: o.ink || '#c82a2a' }));
    x.restore();
  });
}
// blood pressure monitor
function insBP(x, S, o = {}) {
  plate(x, '#4a5a6a', '#10161c', { seed: 32 });
  S.L(1, (x) => {
    rrect(x, 460, 150, 1000, 780, 40); x.fillStyle = '#e8e8ee'; x.fill(); x.lineWidth = 9; x.strokeStyle = INK; x.stroke();
    rrect(x, 530, 220, 860, 520, 20); x.fillStyle = '#0a100c'; x.fill();
    const v = Math.round(o.v != null ? o.v : 120 + (480 - 120) * E.out3(clamp(S.t / 1.4)));
    ledCounter(x, 960, 420, 'SYS', v, { size: 170, col: v > 300 ? '#ff3a2a' : '#5aff8a', panel: false });
    txt(x, 'mmHg', 1260, 640, { size: 50, font: FONTS.mono, col: '#5aff8a' });
    if (v > 300) { const fl = Math.floor(S.t * 6) % 2; circle(x, 600, 820, 30); x.fillStyle = fl ? '#ff3a2a' : '#6a1010'; x.fill(); }
  });
}
// six meals / calories counter
function insFood(x, S, o = {}) {
  plate(x, '#6a5a48', '#1a140e', { seed: 33, bokeh: 8, bokehCol: '#ffe0a0' });
  S.L(1, (x) => {
    const n = 6, p = clamp(S.t / Math.max(0.5, S.d * 0.7));
    for (let i = 0; i < n; i++) { const k = clamp(p * n - i); if (k <= 0) continue; const cx = 420 + (i % 3) * 540, cy = 330 + Math.floor(i / 3) * 420, sc = E.back(k);
      x.save(); x.translate(cx, cy); x.scale(sc, sc);
      ell(x, 0, 0, 220, 120); x.fillStyle = '#f2f0ea'; x.fill(); x.lineWidth = 7; x.strokeStyle = INK; x.stroke(); ell(x, 0, -6, 170, 88); x.strokeStyle = 'rgba(0,0,0,0.15)'; x.lineWidth = 3; x.stroke();
      const foods = [['#c8803a', '#e8b060'], ['#e8d0a0', '#8a5a3a'], ['#d84a3a', '#f0d070'], ['#7a4a2a', '#5aa04a'], ['#f0c040', '#e87a3a'], ['#a86a3a', '#e8e0c8']][i];
      blob(x, -40, -20, 90, 45, i * 7 + 1); x.fillStyle = foods[0]; x.fill(); x.lineWidth = 5; x.stroke(); blob(x, 60, -10, 70, 38, i * 7 + 3); x.fillStyle = foods[1]; x.fill(); x.stroke();
      x.restore(); }
    ledCounter(x, 960, 960, 'KCAL', Math.round(5000 * E.out(p)), { size: 70, col: '#ffb040' });
  });
}
// wall with Maya's measurements and Mom's 9 SEC
function insWall(x, S, o = {}) {
  plate(x, '#7a7a88', '#22222a', { seed: 34 });
  S.L(1, (x) => {
    x.fillStyle = '#8f909c'; x.fillRect(-100, -100, W + 200, H + 200);
    for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) { const bx = -100 + c * 420 + (r % 2) * 210, by = -60 + r * 150; rrect(x, bx, by, 410, 140, 6); x.fillStyle = mix('#8f909c', r % 2 ? '#7a7a88' : '#a0a2ac', 0.4); x.fill(); x.lineWidth = 4; x.strokeStyle = rgba('#3a3a48', 0.6); x.stroke(); }
    const items = o.items || [];
    items.forEach((it, i) => { const p = clamp((S.t - (it.at || 0)) / (it.dur || 0.8)); if (p <= 0) return; chalkText(x, it.s, it.x, it.y, p, { size: it.size || 110, font: FONTS.script, col: it.col || 'rgba(30,24,40,0.85)', glow: 0, rot: it.rot || -0.03 }); });
  });
}
// elevator panel close-up
function insElevPanel(x, S, o = {}) {
  plate(x, '#7a7aa0', '#1a1a2a', { seed: 35 });
  S.L(1, (x) => {
    rrect(x, 560, 80, 800, 920, 30); x.fillStyle = lgrad(x, 560, 0, 1360, 0, [[0, '#8a8c9c'], [0.5, '#c8cad8'], [1, '#8a8c9c']]); x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
    rrect(x, 660, 160, 600, 220, 16); x.fillStyle = '#0a0808'; x.fill();
    const over = o.over != null ? S.t > o.over : true, fl = Math.floor(S.t * 4) % 2;
    if (over) txt(x, 'OVERLOAD', 960, 270, { size: 110, font: FONTS.mono, col: fl ? '#ff3a2a' : '#7a1a1a' }); else txt(x, '1', 960, 270, { size: 150, font: FONTS.mono, col: '#5aff8a' });
    for (let i = 0; i < 6; i++) { const bx = 800 + (i % 2) * 320, by = 480 + Math.floor(i / 2) * 170; circle(x, bx, by, 60); x.fillStyle = '#d8d8e0'; x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke(); txt(x, String(i + 1), bx, by, { size: 50, font: FONTS.bold, col: '#2a2a30' }); }
    txt(x, 'CAPACITY 2,100 LB', 960, 960, { size: 46, font: FONTS.bold, col: '#2a2a30' });
  });
}
