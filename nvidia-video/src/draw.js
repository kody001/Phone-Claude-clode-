// Hand-drawn drawing primitives.
(function () {
  const V = window.V;
  V.F = { hand: '"Patrick Hand"', bold: '"Kalam"', chalk: '"Gochi Hand"', script: '"Caveat"' };
  V.C = {
    ink: '#141414', green: '#2e9e44', dgreen: '#1f7a33', red: '#d62828', dred: '#a61b1b', yellow: '#ffd21f',
    orange: '#f08a24', blue: '#2f7fd1', lblue: '#a9d6f5', purple: '#7d4cc2', gray: '#8a8f98', lgray: '#d9dce1',
    brown: '#8a5a2b', skin: '#f3c39b', paper: '#fffdf6', nv: '#76b900', gold: '#f2b705', board: '#2f6b3a', wood: '#7a4a24',
    money: '#5fb35a', moneyD: '#2f7d32', hlY: 'rgba(255,230,0,0.55)', hlO: 'rgba(255,150,30,0.5)', hlG: 'rgba(80,230,120,0.5)', hlP: 'rgba(240,90,220,0.45)', hlB: 'rgba(90,200,255,0.5)',
  };

  function chaikin(pts, it, closed) {
    let p = pts;
    for (let k = 0; k < it; k++) {
      const out = [];
      const n = p.length;
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const a = p[i], b = p[(i + 1) % n];
        out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]);
        out.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      if (!closed) { out.unshift(p[0]); out.push(p[n - 1]); }
      p = out;
    }
    return p;
  }
  V.chaikin = chaikin;
  function jitter(pts, seed, j) {
    if (!j) return pts;
    const r = V.rng(seed);
    return pts.map(([x, y]) => [x + (r() - 0.5) * 2 * j, y + (r() - 0.5) * 2 * j]);
  }
  // densify straight segments so jitter makes wobbly lines
  function densify(pts, step) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(L / step));
      for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    return out;
  }
  V.densify = densify;
  function partial(pts, p) {
    if (p >= 1) return pts;
    if (p <= 0) return [pts[0]];
    let total = 0; const L = [0];
    for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(total); }
    const target = total * p; const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (L[i] <= target) out.push(pts[i]);
      else { const f = (target - L[i - 1]) / (L[i] - L[i - 1] || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]); break; }
    }
    return out;
  }
  V.partial = partial;
  function trace(ctx, pts, closed) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
  }
  V.trace = trace;
  // open stroke through points (smoothed); o: w,c,seed,j,p,smooth,step
  V.line = function (ctx, pts, o = {}) {
    let P = o.step === 0 ? pts : densify(pts, o.step || 40);
    P = jitter(P, o.seed || 1, o.j === undefined ? 1.2 : o.j);
    P = chaikin(P, o.smooth === undefined ? 2 : o.smooth, false);
    P = partial(P, o.p === undefined ? 1 : o.p);
    if (P.length < 2) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = o.c || V.C.ink; ctx.lineWidth = o.w || 5;
    trace(ctx, P, false); ctx.stroke();
    return P;
  };
  // closed shape; o: fill, c (stroke), w, seed, j, smooth
  V.shape = function (ctx, pts, o = {}) {
    let P = o.step === 0 ? pts : densify(pts.concat([pts[0]]), o.step || 40).slice(0, -1);
    P = jitter(P, o.seed || 1, o.j === undefined ? 1.2 : o.j);
    P = chaikin(P, o.smooth === undefined ? 1 : o.smooth, true);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    trace(ctx, P, true);
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    if (o.w !== 0) { ctx.strokeStyle = o.c || V.C.ink; ctx.lineWidth = o.w || 5; ctx.stroke(); }
  };
  V.ellPts = function (x, y, rx, ry, seed, wob = 0.035, n = 28) {
    const r = V.rng(seed); const ph = r() * 6.28; const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + Math.sin(a * 2 + ph) * wob + (r() - 0.5) * wob * 0.6;
      pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]);
    }
    return pts;
  };
  V.ell = function (ctx, x, y, rx, ry, o = {}) {
    V.shape(ctx, V.ellPts(x, y, rx, ry, o.seed || 3, o.wob === undefined ? 0.03 : o.wob), Object.assign({ step: 0, j: 0, smooth: 1 }, o));
  };
  V.circ = (ctx, x, y, r, o) => V.ell(ctx, x, y, r, r, o);
  V.rect = function (ctx, x, y, w, h, o = {}) {
    V.shape(ctx, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ step: 60, j: 1.5, smooth: 1 }, o));
  };
  V.rrect = function (ctx, x, y, w, h, r, o = {}) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
    if (o.w !== 0) { ctx.lineWidth = o.w || 5; ctx.strokeStyle = o.c || V.C.ink; ctx.stroke(); }
  };
  // text; o: size,font,c,align,base,stroke,sw,reveal,maxW,lh,weight,rot
  V.txt = function (ctx, str, x, y, o = {}) {
    const size = o.size || 60;
    ctx.font = (o.weight || '') + ' ' + size + 'px ' + (o.font || V.F.hand);
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.base || 'middle';
    const lines = String(str).split('\n');
    const lh = (o.lh || 1.1) * size;
    let total = lines.reduce((a, l) => a + l.length, 0);
    let shown = o.reveal === undefined ? total : Math.floor(total * V.clamp(o.reveal));
    const y0 = y - ((lines.length - 1) * lh) / 2;
    ctx.save();
    if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); ctx.translate(-x, -y); }
    lines.forEach((l, i) => {
      const s = l.slice(0, Math.max(0, shown)); shown -= l.length;
      if (!s) return;
      const yy = y0 + i * lh;
      if (o.stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = o.sw || size * 0.16; ctx.strokeStyle = o.stroke; ctx.strokeText(s, x, yy); }
      ctx.fillStyle = o.c || V.C.ink; ctx.fillText(s, x, yy);
    });
    ctx.restore();
  };
  V.measure = function (ctx, str, size, font) {
    ctx.font = size + 'px ' + (font || V.F.hand);
    return ctx.measureText(str).width;
  };
  // arrow along points with head at end
  V.arrow = function (ctx, pts, o = {}) {
    const P = V.line(ctx, pts, Object.assign({ w: 8, smooth: o.smooth === undefined ? 0 : o.smooth, step: o.step === undefined ? 0 : o.step, j: o.j === undefined ? 0 : o.j }, o));
    if (!P || P.length < 2 || (o.p !== undefined && o.p < 0.98)) return;
    const a = P[P.length - 1], b = P[Math.max(0, P.length - 3)];
    const ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
    const hs = o.head || (o.w || 8) * 4;
    ctx.beginPath();
    ctx.moveTo(a[0] + Math.cos(ang + 2.55) * hs, a[1] + Math.sin(ang + 2.55) * hs);
    ctx.lineTo(a[0], a[1]);
    ctx.lineTo(a[0] + Math.cos(ang - 2.55) * hs, a[1] + Math.sin(ang - 2.55) * hs);
    ctx.lineWidth = o.w || 8; ctx.strokeStyle = o.c || V.C.ink; ctx.stroke();
  };
})();
