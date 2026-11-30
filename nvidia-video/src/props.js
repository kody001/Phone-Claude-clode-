// Hand-drawn props, text, marks and charts.
(function () {
  const V = window.V;
  const C = V.C, ink = C.ink;
  const P = (V.PROPS = {});
  const T = (ctx, s, x, y, o) => V.txt(ctx, s, x, y, o);
  const bold = (size, c, extra) => Object.assign({ size, font: V.F.bold, weight: 700, c: c || ink }, extra || {});

  P.moneybag = (ctx, o) => {
    const c = o.c || '#7cbf5a', d = o.d || '#2f6b2a';
    V.shape(ctx, [[-30, -95], [-55, -125], [-20, -112], [0, -130], [20, -112], [55, -125], [30, -95]], { fill: c, w: 5, step: 0, j: 0.5, seed: o.seed });
    V.shape(ctx, [[-35, -92], [-95, -20], [-100, 50], [-60, 95], [60, 95], [100, 50], [95, -20], [35, -92]], { fill: c, w: 5.5, step: 0, j: 0.8, seed: o.seed + 1, smooth: 2 });
    V.line(ctx, [[-38, -92], [38, -92]], { w: 9, c: d, step: 0, j: 0 });
    T(ctx, o.text || '$', 0, 15, bold(110, d));
  };
  P.cash = (ctx, o) => {
    for (let i = 0; i < (o.n || 4); i++) {
      const y = -i * 16;
      V.rect(ctx, -120, y - 45, 240, 90, { fill: '#8fd18a', w: 4.5, seed: o.seed + i, j: 1 });
      V.circ(ctx, 0, y, 26, { fill: '#b9e6b4', w: 3, seed: o.seed + i });
      T(ctx, '$', 0, y + 2, bold(40, C.moneyD));
    }
  };
  P.bill = (ctx, o) => { V.rect(ctx, -110, -48, 220, 96, { fill: '#8fd18a', w: 4.5, seed: o.seed }); V.circ(ctx, 0, 0, 28, { fill: '#b9e6b4', w: 3, seed: o.seed }); T(ctx, '$', 0, 2, bold(44, C.moneyD)); };
  P.dollar = (ctx, o) => T(ctx, '$', 0, 0, bold(o.size || 200, o.c || C.green, { stroke: ink, sw: 10 }));
  P.coin = (ctx, o) => { V.circ(ctx, 0, 0, 60, { fill: C.gold, w: 5, seed: o.seed }); V.circ(ctx, 0, 0, 42, { fill: 0, w: 3, seed: o.seed + 1 }); T(ctx, '$', 0, 3, bold(56, '#9a6b00')); };
  P.chip = (ctx, o) => {
    const s = 95;
    ctx.strokeStyle = ink; ctx.lineWidth = 5;
    for (let i = -3; i <= 3; i++) {
      const k = i * 24;
      for (const [x1, y1, x2, y2] of [[k, -s, k, -s - 26], [k, s, k, s + 26], [-s, k, -s - 26, k], [s, k, s + 26, k]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 7; ctx.stroke(); }
    }
    V.rect(ctx, -s, -s, 2 * s, 2 * s, { fill: o.c || '#2f5f3a', w: 6, seed: o.seed });
    V.rect(ctx, -55, -55, 110, 110, { fill: '#4a4f57', w: 4, seed: o.seed + 1 });
    T(ctx, o.label || 'GPU', 0, 3, bold(o.label && o.label.length > 4 ? 30 : 40, '#9be15d'));
  };
  P.server = (ctx, o) => {
    V.rect(ctx, -70, -150, 140, 300, { fill: '#3d434c', w: 5, seed: o.seed });
    for (let i = 0; i < 6; i++) {
      V.rect(ctx, -55, -135 + i * 47, 110, 36, { fill: '#59616c', w: 3, seed: o.seed + i, j: 0.5 });
      ctx.fillStyle = ((i + Math.floor((o.t || 0) * 4)) % 3) ? '#7CFC00' : '#1f6f1f';
      ctx.beginPath(); ctx.arc(-38, -117 + i * 47, 5, 0, 7); ctx.fill();
    }
  };
  P.datacenter = (ctx, o) => {
    V.rect(ctx, -230, -120, 460, 240, { fill: '#c9ced6', w: 6, seed: o.seed });
    for (let i = 0; i < 3; i++) V.rect(ctx, -190 + i * 140, -165, 100, 45, { fill: '#9aa1ab', w: 4.5, seed: o.seed + i });
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(-140 + i * 140, -142); ctx.rotate((o.t || 0) * 6); ctx.strokeStyle = ink; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.rotate(2.09); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -17); ctx.stroke(); } ctx.restore(); }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) V.rect(ctx, -200 + c * 68, -85 + r * 70, 48, 44, { fill: '#5b6b7d', w: 3.5, seed: o.seed + r * 9 + c, j: 0.6 });
    V.rect(ctx, -30, 65, 60, 55, { fill: '#6f7782', w: 4, seed: o.seed + 50 });
    if (o.label) T(ctx, o.label, 0, -205, bold(50, ink, { stroke: '#fff', sw: 8 }));
  };
  P.bank = (ctx, o) => {
    V.shape(ctx, [[-180, -110], [0, -200], [180, -110]], { fill: '#e6e2d8', w: 6, step: 0, j: 1, seed: o.seed, smooth: 0 });
    V.rect(ctx, -170, -110, 340, 28, { fill: '#d8d3c6', w: 5, seed: o.seed + 1 });
    for (let i = 0; i < 4; i++) V.rect(ctx, -140 + i * 82, -82, 36, 170, { fill: '#efece4', w: 5, seed: o.seed + i + 2 });
    V.rect(ctx, -195, 88, 390, 30, { fill: '#cfc9bb', w: 5, seed: o.seed + 9 });
    T(ctx, o.label || 'BANK', 0, -140, bold(o.label && o.label.length > 6 ? 30 : 40));
  };
  P.house = (ctx, o) => {
    V.rect(ctx, -110, -60, 220, 160, { fill: o.c || '#f1d5a5', w: 5.5, seed: o.seed });
    V.shape(ctx, [[-135, -55], [0, -160], [135, -55]], { fill: o.roof || '#c0392b', w: 5.5, step: 0, j: 1, seed: o.seed + 1, smooth: 0 });
    V.rect(ctx, -25, 20, 50, 80, { fill: '#8a5a2b', w: 4.5, seed: o.seed + 2 });
    V.rect(ctx, -90, -25, 45, 40, { fill: '#9fd3f5', w: 4, seed: o.seed + 3 }); V.rect(ctx, 45, -25, 45, 40, { fill: '#9fd3f5', w: 4, seed: o.seed + 4 });
  };
  P.tower = (ctx, o) => {
    const w = o.w || 170, h = o.h || 380;
    V.rect(ctx, -w / 2, -h / 2, w, h, { fill: o.c || '#5d6d7e', w: 6, seed: o.seed });
    const cols = Math.max(2, Math.floor(w / 50)), rows = Math.floor((h - 60) / 50);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) V.rect(ctx, -w / 2 + 18 + c * ((w - 36) / cols), -h / 2 + 50 + r * 50, (w - 36) / cols - 14, 30, { fill: '#cfe8ff', w: 3, seed: o.seed + r * 7 + c, j: 0.5 });
    if (o.label) { V.rrect(ctx, -w / 2 - 20, -h / 2 - 70, w + 40, 62, 12, { fill: o.lc || '#fff', w: 5 }); T(ctx, o.label, 0, -h / 2 - 39, bold(o.ls || 40, o.ltc || ink)); }
  };
  P.factory = (ctx, o) => {
    V.shape(ctx, [[-200, 100], [-200, -40], [-130, -90], [-130, -40], [-60, -90], [-60, -40], [10, -90], [10, -40], [200, -40], [200, 100]], { fill: '#a0522d', w: 5.5, step: 0, j: 1, seed: o.seed, smooth: 0 });
    for (const x of [60, 130]) { V.rect(ctx, x, -170, 40, 130, { fill: '#8b4a2b', w: 5, seed: o.seed + x }); for (let i = 0; i < 3; i++) { const yy = -200 - i * 45 - ((o.t || 0) * 30) % 45; V.circ(ctx, x + 20 + i * 12, yy, 22 + i * 6, { fill: '#9b9b9b', w: 4, seed: o.seed + x + i }); } }
    for (let i = 0; i < 4; i++) V.rect(ctx, -170 + i * 85, 0, 45, 40, { fill: '#f5d76e', w: 4, seed: o.seed + i });
    if (o.label) T(ctx, o.label, 0, 130, bold(42));
  };
  P.paper = (ctx, o) => {
    const w = o.w || 230, h = o.h || 300;
    V.shape(ctx, [[-w / 2, -h / 2], [w / 2 - 40, -h / 2], [w / 2, -h / 2 + 40], [w / 2, h / 2], [-w / 2, h / 2]], { fill: o.fill || '#fffdf3', w: 5, step: 50, j: 1, seed: o.seed });
    V.line(ctx, [[w / 2 - 40, -h / 2], [w / 2 - 40, -h / 2 + 40], [w / 2, -h / 2 + 40]], { w: 4, step: 0, j: 0.5 });
    if (o.title) T(ctx, o.title, 0, -h / 2 + 50, bold(o.ts || 40, o.tc || C.red));
    const r = V.rng(o.seed);
    for (let i = 0; i < (o.lines || 5); i++) {
      const y = -h / 2 + 105 + i * 34; const x1 = -w / 2 + 28, x2 = w / 2 - 28 - r() * 50;
      ctx.beginPath(); for (let k = 0; k <= 12; k++) { const x = x1 + (x2 - x1) * k / 12; const yy = y + Math.sin(k * 1.7 + i) * 4; k ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#555'; ctx.stroke();
    }
    if (o.sign) { ctx.beginPath(); ctx.moveTo(-w / 2 + 40, h / 2 - 40); ctx.bezierCurveTo(-30, h / 2 - 90, 10, h / 2 - 10, 60, h / 2 - 55); ctx.lineWidth = 4; ctx.strokeStyle = '#1d3f8c'; ctx.stroke(); }
    if (o.stamp) { ctx.save(); ctx.translate(0, 30); ctx.rotate(-0.25); V.rrect(ctx, -w * 0.42, -32, w * 0.84, 64, 8, { fill: 0, w: 6, c: o.stampC || C.red }); T(ctx, o.stamp, 0, 2, bold(o.ss || 44, o.stampC || C.red)); ctx.restore(); }
  };
  P.check = (ctx, o) => {
    V.rect(ctx, -200, -85, 400, 170, { fill: '#d9f2d0', w: 5, seed: o.seed });
    T(ctx, o.to || 'PAY TO', -120, -45, bold(28, '#335'));
    V.rect(ctx, 40, -66, 135, 46, { fill: '#fff', w: 3.5, seed: o.seed + 1 });
    T(ctx, o.amt || '$$$', 107, -42, bold(o.amt && o.amt.length > 6 ? 26 : 32, C.moneyD));
    ctx.beginPath(); ctx.moveTo(-170, 10); ctx.lineTo(170, 10); ctx.moveTo(30, 55); ctx.lineTo(170, 55); ctx.lineWidth = 3; ctx.strokeStyle = '#555'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(45, 50); ctx.bezierCurveTo(70, 20, 90, 70, 150, 35); ctx.lineWidth = 3.5; ctx.strokeStyle = '#1d3f8c'; ctx.stroke();
  };
  P.receipt = (ctx, o, lt) => {
    const n = o.rows || 6, h = 70 + n * 44 + 90;
    const pts = [[-110, -h / 2]]; for (let i = 0; i <= 10; i++) pts.push([-110 + i * 22, h / 2 + (i % 2 ? 0 : 14)]);
    V.shape(ctx, [[-110, -h / 2], [110, -h / 2]].concat(pts.slice(1).reverse()), { fill: '#fff', w: 5, step: 0, j: 0.6, seed: o.seed, smooth: 0 });
    T(ctx, o.title || 'TAB', 0, -h / 2 + 40, bold(44, ink));
    for (let i = 0; i < n; i++) { const y = -h / 2 + 95 + i * 44; T(ctx, '- - - - - - -', -40, y, { size: 26, c: '#666' }); T(ctx, o.vals ? o.vals[i] || '' : '$', 70, y, bold(28, '#333')); }
    if (o.total) { ctx.beginPath(); ctx.moveTo(-90, h / 2 - 60); ctx.lineTo(90, h / 2 - 60); ctx.lineWidth = 3; ctx.strokeStyle = ink; ctx.stroke(); T(ctx, o.total, 0, h / 2 - 28, bold(36, C.red)); }
  };
  P.board = (ctx, o, lt) => {
    const w = o.w || 640, h = o.h || 380;
    V.rect(ctx, -w / 2 - 22, -h / 2 - 22, w + 44, h + 44, { fill: C.wood, w: 6, seed: o.seed });
    V.rect(ctx, -w / 2, -h / 2, w, h, { fill: C.board, w: 5, seed: o.seed + 1 });
    if (o.text) T(ctx, o.text, 0, 0, { size: o.size || 78, font: V.F.chalk, c: '#f4f4ee', reveal: o.write === false ? 1 : V.clamp((lt - 0.25) / (o.wd || 0.9)), lh: 1.15 });
  };
  P.bubble = (ctx, o) => {
    const w = o.w || 360, h = o.h || 170, tx = o.tail || -1;
    const pts = V.ellPts(0, 0, w / 2, h / 2, o.seed, 0.03, 30);
    V.shape(ctx, pts, { fill: '#fff', w: 5, step: 0, j: 0, smooth: 1 });
    V.shape(ctx, [[tx * w * 0.12, h * 0.38], [tx * w * 0.42, h * 0.78], [tx * w * 0.26, h * 0.33]], { fill: '#fff', w: 5, step: 0, j: 0, smooth: 0 });
    ctx.beginPath(); ctx.moveTo(tx * w * 0.1, h * 0.36); ctx.lineTo(tx * w * 0.28, h * 0.3); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke();
    T(ctx, o.text || '', 0, 0, { size: o.size || 50, font: V.F.hand, c: o.tc || ink, lh: 1.05 });
  };
  P.thought = (ctx, o) => {
    const w = o.w || 380, h = o.h || 200;
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; V.circ(ctx, Math.cos(a) * w * 0.38, Math.sin(a) * h * 0.36, h * 0.3, { fill: '#fff', w: 5, seed: o.seed + i }); }
    V.ell(ctx, 0, 0, w * 0.42, h * 0.38, { fill: '#fff', w: 0, seed: o.seed });
    V.circ(ctx, -w * 0.3, h * 0.65, 18, { fill: '#fff', w: 4.5, seed: o.seed }); V.circ(ctx, -w * 0.42, h * 0.85, 10, { fill: '#fff', w: 4, seed: o.seed });
    T(ctx, o.text || '', 0, 0, { size: o.size || 48, c: ink, lh: 1.05 });
  };
  P.zig = (ctx, o, lt) => { // zigzag trend arrow (green up / red down)
    const up = o.dir !== 'down';
    const pts = up ? [[-170, 110], [-80, 20], [-40, 50], [60, -60], [90, -30], [170, -120]] : [[-170, -120], [-90, -30], [-50, -60], [50, 40], [80, 10], [170, 110]];
    V.arrow(ctx, pts, { c: o.c || (up ? C.green : C.red), w: 13, p: V.ease.out(V.clamp(lt / (o.dd || 0.6))), head: 42 });
  };
  P.chain = (ctx, o) => {
    for (let i = 0; i < 4; i++) V.ell(ctx, -150 + i * 34, -10 + (i % 2) * 6, 20, 13, { fill: 0, w: 6, seed: o.seed + i });
    V.circ(ctx, 40, 20, 80, { fill: '#3a3a3a', w: 6, seed: o.seed });
    T(ctx, o.text || 'DEBT', 40, 22, bold(38, '#fff'));
  };
  P.lock = (ctx, o) => {
    ctx.beginPath(); ctx.arc(0, -40, 50, Math.PI, 0); ctx.lineWidth = 16; ctx.strokeStyle = '#555'; ctx.stroke();
    V.rect(ctx, -75, -40, 150, 120, { fill: C.gold, w: 6, seed: o.seed });
    V.circ(ctx, 0, 10, 14, { fill: ink, w: 0 });
  };
  P.calendar = (ctx, o) => {
    V.rect(ctx, -110, -110, 220, 220, { fill: '#fff', w: 5.5, seed: o.seed });
    V.rect(ctx, -110, -110, 220, 60, { fill: C.red, w: 5.5, seed: o.seed + 1 });
    T(ctx, o.month || 'NOV', 0, -79, bold(40, '#fff'));
    T(ctx, o.day || '20', 0, 30, bold(100, ink));
  };
  P.clock = (ctx, o, lt) => {
    V.circ(ctx, 0, 0, 100, { fill: '#fff', w: 6, seed: o.seed });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 82, Math.sin(a) * 82); ctx.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke(); }
    const a1 = (o.spin || 1) * lt * 3, a2 = a1 / 12;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a1) * 70, -Math.cos(a1) * 70); ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a2) * 45, -Math.cos(a2) * 45); ctx.lineWidth = 8; ctx.stroke();
  };
  P.hourglass = (ctx, o, lt) => {
    V.rect(ctx, -80, -130, 160, 20, { fill: C.wood, w: 5, seed: o.seed }); V.rect(ctx, -80, 110, 160, 20, { fill: C.wood, w: 5, seed: o.seed + 1 });
    V.shape(ctx, [[-60, -110], [60, -110], [8, 0], [60, 110], [-60, 110], [-8, 0]], { fill: '#e8f6ff', w: 5, step: 0, j: 0.5, seed: o.seed, smooth: 0 });
    const k = V.clamp(lt / 4);
    ctx.fillStyle = '#e6b84a';
    ctx.beginPath(); ctx.moveTo(-50 + 42 * k, -100 + 90 * k); ctx.lineTo(50 - 42 * k, -100 + 90 * k); ctx.lineTo(6, -4); ctx.lineTo(-6, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-50, 104); ctx.lineTo(50, 104); ctx.lineTo(50 - 40 * (1 - k), 104 - 80 * k); ctx.lineTo(-50 + 40 * (1 - k), 104 - 80 * k); ctx.fill();
  };
  P.magnifier = (ctx, o) => { V.line(ctx, [[60, 60], [150, 150]], { w: 22, c: C.wood, step: 0, j: 0 }); V.circ(ctx, 0, 0, 85, { fill: 'rgba(200,235,255,0.6)', w: 10, seed: o.seed }); };
  P.fire = (ctx, o, lt) => {
    const f = (sc, col, ph) => { const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; const k = i % 2 ? 1 : 0.62; const fl = 1 + Math.sin(lt * 9 + i + ph) * 0.08; pts.push([Math.cos(a) * 90 * sc * (i % 2 ? 0.95 : 0.7), Math.sin(a) * 160 * sc * k * fl]); } pts.push([90 * sc, 40 * sc], [0, 90 * sc], [-90 * sc, 40 * sc]); V.shape(ctx, pts, { fill: col, w: 4.5, step: 0, j: 0, smooth: 2 }); };
    f(1, '#f39c12', 0); f(0.62, '#f1c40f', 2);
  };
  P.crack = (ctx, o, lt) => { V.line(ctx, o.pts || [[-30, -260], [20, -150], [-25, -60], [30, 30], [-20, 120], [25, 240]], { w: o.w || 12, c: ink, step: 0, j: 0, smooth: 0, p: V.ease.out(V.clamp(lt / 0.5)) }); };
  P.boom = (ctx, o, lt) => {
    const pts = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; const r = (i % 2 ? 100 : 165) * (o.k || 1); pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.8]); }
    V.shape(ctx, pts, { fill: o.c || C.yellow, w: 6, step: 0, j: 3, seed: o.seed, smooth: 0 });
    T(ctx, o.text || 'BOOM', 0, 4, bold(o.size || 64, o.tc || C.red));
  };
  P.sign = (ctx, o) => {
    V.line(ctx, [[0, 0], [0, 190]], { w: 16, c: C.wood, step: 0, j: 0 });
    const w = o.w || 300; V.rect(ctx, -w / 2, -80, w, 110, { fill: o.c || '#e9c88f', w: 6, seed: o.seed });
    T(ctx, o.text || '', 0, -24, bold(o.size || 56, o.tc || ink));
  };
  P.tag = (ctx, o) => {
    ctx.save(); ctx.rotate(-0.4);
    V.shape(ctx, [[-110, -55], [80, -55], [130, 0], [80, 55], [-110, 55]], { fill: o.c || '#ffe14d', w: 6, step: 0, j: 0.6, seed: o.seed, smooth: 0 });
    V.circ(ctx, 85, 0, 10, { fill: '#fff', w: 4 });
    T(ctx, o.text || '$$$', -15, 3, bold(o.size || 58, o.tc || C.red)); ctx.restore();
  };
  P.badge = (ctx, o) => { // company wordmark card (text, not a real logo)
    ctx.font = '700 ' + (o.size || 64) + 'px ' + V.F.bold;
    const w = Math.max(ctx.measureText(o.text || '').width + 70, o.minW || 0), h = (o.size || 64) * 1.55;
    V.rrect(ctx, -w / 2, -h / 2, w, h, 18, { fill: o.c || '#fff', w: 5 });
    T(ctx, o.text || '', 0, 4, bold(o.size || 64, o.tc || ink));
  };
  P.percent = (ctx, o) => { V.circ(ctx, 0, 0, 75, { fill: '#e8743b', w: 5.5, seed: o.seed }); T(ctx, '%', 0, 4, bold(90, '#fff3d6')); };
  P.phone = (ctx, o) => { V.rrect(ctx, -75, -150, 150, 300, 26, { fill: '#222', w: 5 }); V.rrect(ctx, -62, -128, 124, 250, 12, { fill: o.scr || '#bfe3ff', w: 0 }); if (o.text) T(ctx, o.text, 0, 0, bold(34, ink)); };
  P.car = (ctx, o) => {
    V.shape(ctx, [[-200, 40], [-200, -20], [-120, -30], [-70, -100], [80, -100], [130, -30], [200, -20], [200, 40]], { fill: o.c || '#e74c3c', w: 6, step: 0, j: 1, seed: o.seed, smooth: 1 });
    V.rect(ctx, -55, -85, 60, 50, { fill: '#bfe3ff', w: 4, seed: o.seed }); V.rect(ctx, 20, -85, 60, 50, { fill: '#bfe3ff', w: 4, seed: o.seed + 1 });
    for (const x of [-120, 120]) { V.circ(ctx, x, 45, 42, { fill: '#333', w: 5, seed: o.seed + x }); V.circ(ctx, x, 45, 15, { fill: '#bbb', w: 3 }); }
  };
  P.shovel = (ctx, o) => {
    V.line(ctx, [[0, -200], [0, 80]], { w: 14, c: C.wood, step: 0, j: 0 });
    V.line(ctx, [[-30, -200], [30, -200]], { w: 14, c: C.wood, step: 0, j: 0 });
    V.shape(ctx, [[-50, 70], [50, 70], [45, 160], [0, 210], [-45, 160]], { fill: '#9aa3ad', w: 5.5, step: 0, j: 0.6, seed: o.seed, smooth: 1 });
  };
  P.pickaxe = (ctx, o) => {
    V.line(ctx, [[0, -130], [0, 160]], { w: 14, c: C.wood, step: 0, j: 0 });
    V.shape(ctx, [[-150, -90], [-60, -150], [60, -150], [150, -90], [60, -120], [-60, -120]], { fill: '#9aa3ad', w: 5, step: 0, j: 0.5, seed: o.seed, smooth: 1 });
  };
  P.gold = (ctx, o) => { V.shape(ctx, [[-60, 20], [-40, -30], [10, -45], [55, -15], [60, 30], [0, 45]], { fill: C.gold, w: 5, step: 0, j: 1, seed: o.seed, smooth: 1 }); ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.arc(-10, -15, 8, 0, 7); ctx.fill(); };
  P.minecart = (ctx, o) => {
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(-80 + i * 40, -70 - (i % 2) * 15); ctx.scale(0.6, 0.6); P.gold(ctx, { seed: o.seed + i }); ctx.restore(); }
    V.shape(ctx, [[-160, -60], [160, -60], [130, 60], [-130, 60]], { fill: '#7a7f86', w: 6, step: 0, j: 1, seed: o.seed, smooth: 0 });
    for (const x of [-80, 80]) V.circ(ctx, x, 75, 30, { fill: '#333', w: 5, seed: o.seed + x });
    if (o.label) T(ctx, o.label, 0, 0, bold(40, '#fff'));
  };
  P.ball = (ctx, o, lt) => { ctx.save(); ctx.rotate(lt * 4); V.circ(ctx, 0, 0, 55, { fill: '#fff', w: 5, seed: o.seed }); ctx.fillStyle = ink; ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); } ctx.fill(); ctx.restore(); };
  P.goal = (ctx, o) => {
    V.line(ctx, [[-220, 150], [-220, -110], [220, -110], [220, 150]], { w: 12, c: '#fff', step: 0, j: 0 });
    V.line(ctx, [[-220, 150], [-220, -110], [220, -110], [220, 150]], { w: 4, c: ink, step: 0, j: 0 });
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; for (let x = -200; x < 220; x += 30) { ctx.beginPath(); ctx.moveTo(x, -105); ctx.lineTo(x, 150); ctx.stroke(); } for (let y = -80; y < 150; y += 30) { ctx.beginPath(); ctx.moveTo(-215, y); ctx.lineTo(215, y); ctx.stroke(); }
  };
  P.leaguetable = (ctx, o, lt) => {
    const rows = o.rows || ['1  City  78', '2  United  74', '3  Rovers  70', '...', '17  Town  31', '18  US  29', '19  Albion  27', '20  Wanderers  22'];
    const w = 460, rh = 52, h = rows.length * rh + 70;
    V.rect(ctx, -w / 2, -h / 2, w, h, { fill: '#fff', w: 5.5, seed: o.seed });
    T(ctx, o.title || 'LEAGUE TABLE', 0, -h / 2 + 34, bold(38));
    rows.forEach((r, i) => {
      const y = -h / 2 + 80 + i * rh;
      if (i >= rows.length - 3) { ctx.fillStyle = 'rgba(214,40,40,' + (0.18 + (o.hl === i ? 0.3 : 0)) + ')'; ctx.fillRect(-w / 2 + 8, y - rh / 2 + 4, w - 16, rh - 6); }
      if (o.hl === i) { V.rect(ctx, -w / 2 + 6, y - rh / 2 + 2, w - 12, rh - 2, { fill: 0, w: 5, c: C.red, seed: o.seed + 3 }); }
      T(ctx, r, -w / 2 + 30, y + 2, { size: 34, align: 'left', c: ink });
    });
  };
  P.scoreboard = (ctx, o) => { V.rect(ctx, -200, -80, 400, 160, { fill: '#1d1d1d', w: 6, seed: o.seed }); T(ctx, o.text || '1 - 1', 0, -5, bold(90, '#ffd21f')); T(ctx, o.sub || "90'", 0, 58, bold(30, '#fff')); };
  P.laptop = (ctx, o) => {
    V.shape(ctx, [[-170, -140], [170, -140], [170, 70], [-170, 70]], { fill: '#444', w: 5, step: 0, j: 0.5, seed: o.seed, smooth: 0 });
    V.rect(ctx, -150, -122, 300, 175, { fill: o.scr || '#e8f4ff', w: 0, seed: o.seed });
    V.shape(ctx, [[-210, 70], [210, 70], [235, 100], [-235, 100]], { fill: '#666', w: 5, step: 0, j: 0.5, seed: o.seed + 1, smooth: 0 });
    if (o.text) T(ctx, o.text, 0, -35, bold(o.size || 44, o.tc || ink));
  };
  P.podium = (ctx, o) => { V.shape(ctx, [[-120, -120], [120, -120], [95, 140], [-95, 140]], { fill: o.c || '#8a5a2b', w: 6, step: 0, j: 1, seed: o.seed, smooth: 0 }); V.rect(ctx, -140, -150, 280, 34, { fill: '#6b4220', w: 5, seed: o.seed + 1 }); T(ctx, o.text || 'CEO', 0, 0, bold(o.size || 64, '#ffe9b0')); };
  P.newspaper = (ctx, o) => {
    V.rect(ctx, -230, -160, 460, 320, { fill: '#f4f1e8', w: 5, seed: o.seed });
    T(ctx, o.name || 'THE DAILY', 0, -125, { size: 34, font: V.F.bold, weight: 700, c: '#333' });
    ctx.beginPath(); ctx.moveTo(-210, -100); ctx.lineTo(210, -100); ctx.lineWidth = 3; ctx.strokeStyle = '#333'; ctx.stroke();
    T(ctx, o.text || 'HEADLINE', 0, -40, bold(o.size || 52, ink, { lh: 1.0 }));
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-200, 40 + i * 28); ctx.lineTo(i % 2 ? 150 : 200, 40 + i * 28); ctx.lineWidth = 4; ctx.strokeStyle = '#999'; ctx.stroke(); }
  };
  P.box = (ctx, o) => { V.rect(ctx, -90, -70, 180, 140, { fill: '#d4a86a', w: 5.5, seed: o.seed }); V.line(ctx, [[-90, -30], [90, -30]], { w: 4, step: 0, j: 0.5 }); V.rect(ctx, -20, -70, 40, 40, { fill: '#e8c79a', w: 3.5, seed: o.seed + 1 }); if (o.text) T(ctx, o.text, 0, 25, bold(o.size || 34)); };
  P.ram = (ctx, o) => { V.rect(ctx, -170, -45, 340, 90, { fill: '#2e7d4f', w: 5, seed: o.seed }); for (let i = 0; i < 5; i++) V.rect(ctx, -150 + i * 62, -28, 46, 40, { fill: '#222', w: 3, seed: o.seed + i }); for (let i = 0; i < 16; i++) { ctx.fillStyle = C.gold; ctx.fillRect(-160 + i * 20, 32, 12, 13); } if (o.text) T(ctx, o.text, 0, -80, bold(42)); };
  P.gavel = (ctx, o) => { ctx.save(); ctx.rotate(-0.6); V.line(ctx, [[0, 0], [0, 200]], { w: 16, c: C.wood, step: 0, j: 0 }); V.rect(ctx, -80, -40, 160, 70, { fill: '#8a5a2b', w: 6, seed: o.seed }); ctx.restore(); V.rect(ctx, -60, 190, 160, 30, { fill: '#6b4220', w: 5, seed: o.seed + 1 }); };
  P.shield = (ctx, o) => { V.shape(ctx, [[-90, -110], [0, -140], [90, -110], [80, 20], [0, 130], [-80, 20]], { fill: o.c || '#3b82c4', w: 6, step: 0, j: 0.8, seed: o.seed, smooth: 1 }); T(ctx, o.text || '✓', 0, -5, bold(o.size || 90, '#fff')); };
  P.trophy = (ctx, o) => { V.shape(ctx, [[-80, -110], [80, -110], [60, 0], [0, 30], [-60, 0]], { fill: C.gold, w: 5.5, step: 0, j: 0.5, seed: o.seed, smooth: 1 }); V.rect(ctx, -12, 30, 24, 60, { fill: C.gold, w: 4.5, seed: o.seed }); V.rect(ctx, -60, 90, 120, 30, { fill: '#6b4220', w: 5, seed: o.seed }); };
  P.scale = (ctx, o, lt) => {
    const tilt = (o.tilt || 0.25) * V.ease.out(V.clamp(lt / 0.8));
    V.line(ctx, [[0, -150], [0, 140]], { w: 12, c: '#7a5c2e', step: 0, j: 0 }); V.rect(ctx, -90, 140, 180, 26, { fill: '#7a5c2e', w: 5, seed: o.seed });
    ctx.save(); ctx.translate(0, -150); ctx.rotate(tilt);
    V.line(ctx, [[-200, 0], [200, 0]], { w: 10, c: '#7a5c2e', step: 0, j: 0 });
    for (const sx of [-1, 1]) { ctx.save(); ctx.translate(sx * 190, 0); ctx.rotate(-tilt); V.line(ctx, [[0, 0], [-60, 110]], { w: 3, step: 0, j: 0 }); V.line(ctx, [[0, 0], [60, 110]], { w: 3, step: 0, j: 0 }); ctx.beginPath(); ctx.ellipse(0, 115, 80, 22, 0, 0, Math.PI); ctx.fillStyle = '#c9a227'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke(); T(ctx, sx < 0 ? (o.l || '') : (o.r || ''), 0, 80, bold(34)); ctx.restore(); }
    ctx.restore();
  };
  P.door = (ctx, o) => { V.rect(ctx, -80, -170, 160, 340, { fill: '#a0703c', w: 6, seed: o.seed }); V.circ(ctx, 50, 0, 10, { fill: C.gold, w: 3 }); T(ctx, o.text || 'EXIT', 0, -210, bold(50, C.red)); };
  P.cross = (ctx, o, lt) => { // big red X drawn on
    const p = V.clamp(lt / 0.4), s = o.size || 160;
    V.line(ctx, [[-s, -s], [s, s]], { w: o.w || 22, c: o.c || C.red, step: 0, j: 0, p: V.ease.out(V.clamp(p * 2)) });
    V.line(ctx, [[s, -s], [-s, s]], { w: o.w || 22, c: o.c || C.red, step: 0, j: 0, p: V.ease.out(V.clamp(p * 2 - 1)) });
  };
  P.check2 = (ctx, o, lt) => { V.line(ctx, [[-90, 0], [-25, 70], [110, -90]], { w: o.w || 24, c: o.c || C.green, step: 0, j: 0, p: V.ease.out(V.clamp(lt / 0.4)) }); };
  P.ring = (ctx, o, lt) => { // hand-drawn circle around something
    const rx = o.rx || 200, ry = o.ry || 90; const pts = []; const r = V.rng(o.seed);
    for (let i = 0; i <= 40; i++) { const a = -0.6 + (i / 40) * 6.9; const k = 1 + (r() - 0.5) * 0.05; pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
    V.line(ctx, pts, { w: o.w || 9, c: o.c || C.red, step: 0, j: 0, smooth: 1, p: V.ease.out(V.clamp(lt / 0.5)) });
  };
  P.arrowP = (ctx, o, lt) => V.arrow(ctx, o.pts, { c: o.c || C.red, w: o.w || 10, p: V.ease.out(V.clamp(lt / (o.dd || 0.45))), smooth: 2, step: 0, head: o.head || 36 });
  P.stars = (ctx, o, lt) => { for (let i = 0; i < 5; i++) { const a = lt * 2.5 + i * 1.256, x = Math.cos(a) * 70, y = Math.sin(a) * 25; ctx.save(); ctx.translate(x, y); ctx.rotate(a * 2); ctx.fillStyle = C.gold; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 17; ctx.lineTo(Math.cos(k * Math.PI / 5) * r, Math.sin(k * Math.PI / 5) * r); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = ink; ctx.stroke(); ctx.restore(); } };
  P.china = (ctx, o) => { V.rect(ctx, -150, -100, 300, 200, { fill: '#de2910', w: 5.5, seed: o.seed }); ctx.fillStyle = '#ffde00'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34; const a = k * Math.PI / 5 - Math.PI / 2; ctx.lineTo(-90 + Math.cos(a) * r, -45 + Math.sin(a) * r); } ctx.fill(); T(ctx, o.text || 'CHINA', 25, 50, bold(44, '#ffde00')); };
  P.globe = (ctx, o) => { V.circ(ctx, 0, 0, 110, { fill: '#8fd0f5', w: 6, seed: o.seed }); V.shape(ctx, [[-60, -60], [-10, -80], [20, -40], [-20, 0], [-60, -20]], { fill: '#6cc36a', w: 4, step: 0, j: 0.5, seed: o.seed + 1 }); V.shape(ctx, [[20, 20], [70, 0], [80, 50], [40, 80]], { fill: '#6cc36a', w: 4, step: 0, j: 0.5, seed: o.seed + 2 }); };
  P.pie = (ctx, o, lt) => { const f = (o.f || 0.33) * V.ease.out(V.clamp(lt / 0.7)); V.circ(ctx, 0, 0, 120, { fill: o.bg || '#dfe6ee', w: 6, seed: o.seed }); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 117, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); ctx.closePath(); ctx.fillStyle = o.c || C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = ink; ctx.stroke(); };
  P.iou = (ctx, o) => P.paper(ctx, Object.assign({ title: 'IOU', w: 220, h: 260, lines: 3, sign: true }, o));
  P.contract = (ctx, o) => P.paper(ctx, Object.assign({ title: 'CONTRACT', ts: 36, w: 240, h: 310, lines: 4, sign: true, tc: '#1d3f8c' }, o));
  P.loan = (ctx, o) => P.paper(ctx, Object.assign({ title: 'LOAN', w: 230, h: 300, lines: 4, sign: true }, o));
  P.ticker = (ctx, o) => {
    V.rrect(ctx, -230, -80, 460, 160, 20, { fill: '#111', w: 5 });
    T(ctx, o.sym || 'NVDA', -110, -20, bold(56, '#fff'));
    const up = o.up; if (o.pct !== '') T(ctx, (up ? '▲ ' : '▼ ') + (o.pct || '14%'), 95, -18, bold(52, up ? '#4cd964' : '#ff4d4d'));
    if (o.price) T(ctx, o.price, 0, 42, bold(44, '#ddd'));
  };
  P.warn = (ctx, o) => { V.shape(ctx, [[0, -130], [140, 110], [-140, 110]], { fill: C.yellow, w: 7, step: 0, j: 0.5, seed: o.seed, smooth: 0 }); T(ctx, '!', 0, 25, bold(150, ink)); };
  P.stamp = (ctx, o, lt) => { const s = 1 + 0.6 * (1 - V.ease.out(V.clamp(lt / 0.25))); ctx.save(); ctx.scale(s, s); ctx.rotate(-0.2); V.rrect(ctx, -o.w / 2 || -170, -55, o.w || 340, 110, 10, { fill: 'rgba(255,255,255,0.6)', w: 8, c: o.c || C.red }); T(ctx, o.text || 'DENIED', 0, 3, bold(o.size || 76, o.c || C.red)); ctx.restore(); };
  P.mine = (ctx, o) => { V.shape(ctx, [[-250, 140], [-170, -40], [-60, -110], [60, -110], [170, -40], [250, 140]], { fill: '#8d6e4c', w: 6, step: 0, j: 2, seed: o.seed, smooth: 1 }); ctx.beginPath(); ctx.moveTo(-80, 140); ctx.lineTo(-80, 20); ctx.quadraticCurveTo(0, -60, 80, 20); ctx.lineTo(80, 140); ctx.closePath(); ctx.fillStyle = '#2b2118'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ink; ctx.stroke(); V.line(ctx, [[-95, 140], [-95, 10], [0, -55], [95, 10], [95, 140]], { w: 14, c: C.wood, step: 0, j: 0, smooth: 1 }); if (o.label) T(ctx, o.label, 0, -150, bold(44, ink, { stroke: '#fff', sw: 8 })); };
  P.land = (ctx, o) => { V.shape(ctx, [[-260, 40], [-200, -20], [200, -30], [270, 40], [200, 80], [-200, 90]], { fill: '#9fd17a', w: 6, step: 0, j: 2, seed: o.seed, smooth: 2 }); V.line(ctx, [[-200, 20], [200, 10]], { w: 4, c: '#5c8f3a', step: 30, j: 2 }); if (o.label) { V.line(ctx, [[150, 10], [150, -110]], { w: 7, step: 0, j: 0 }); V.shape(ctx, [[150, -110], [230, -90], [150, -70]], { fill: C.red, w: 4, step: 0, j: 0, smooth: 0 }); T(ctx, o.label, -20, -60, bold(44)); } };
  P.plate = (ctx, o) => { V.ell(ctx, 0, 0, 120, 40, { fill: '#fff', w: 5, seed: o.seed }); V.ell(ctx, 0, -18, 70, 35, { fill: '#c0662d', w: 4.5, seed: o.seed + 1 }); V.ell(ctx, -15, -30, 25, 12, { fill: '#5aa64a', w: 3, seed: o.seed + 2 }); };
  P.counter = (ctx, o) => { V.rect(ctx, -330, -40, 660, 140, { fill: '#b98b5a', w: 6, seed: o.seed }); V.rect(ctx, -350, -60, 700, 30, { fill: '#8a5a2b', w: 6, seed: o.seed + 1 }); };

  P.bomb = (ctx, o, lt) => {
    V.circ(ctx, 0, 20, 85, { fill: '#2b2b2b', w: 6, seed: o.seed });
    V.rect(ctx, -22, -78, 44, 30, { fill: '#555', w: 5, seed: o.seed });
    V.line(ctx, [[0, -80], [20, -120], [50, -130]], { w: 6, c: '#8a5a2b', step: 0, j: 0, smooth: 2 });
    const f = 1 + Math.sin(lt * 30) * 0.25; ctx.fillStyle = '#ffb000'; ctx.beginPath(); ctx.arc(52, -132, 13 * f, 0, 7); ctx.fill(); ctx.fillStyle = '#fff36b'; ctx.beginPath(); ctx.arc(52, -132, 6 * f, 0, 7); ctx.fill();
    T(ctx, o.text || 'RISK', 0, 25, bold(o.size || 40, '#fff'));
  };
  P.megaphone = (ctx, o) => { V.shape(ctx, [[-90, -25], [60, -80], [60, 80], [-90, 25]], { fill: '#e74c3c', w: 6, step: 0, j: 0.6, seed: o.seed, smooth: 0 }); V.rect(ctx, -120, -28, 34, 56, { fill: '#c0392b', w: 5, seed: o.seed }); V.rect(ctx, -70, 25, 24, 60, { fill: '#7f8c8d', w: 5, seed: o.seed }); for (let i = 0; i < 3; i++) V.line(ctx, [[95 + i * 30, -60 - i * 15], [95 + i * 30, 60 + i * 15]], { w: 6, c: ink, step: 0, j: 0, smooth: 0 }); };
  P.card = (ctx, o) => { V.rrect(ctx, -170, -105, 340, 210, 22, { fill: o.c || '#1f2a44', w: 6 }); V.rrect(ctx, -135, -45, 60, 45, 8, { fill: C.gold, w: 4 }); T(ctx, o.text || 'CREDIT', 0, 55, bold(o.size || 38, '#fff')); T(ctx, '**** 4242', 60, -20, bold(28, '#cfd8ff')); };
  P.piggy = (ctx, o) => { V.ell(ctx, 0, 0, 140, 105, { fill: '#f7a8c4', w: 6, seed: o.seed }); V.ell(ctx, 130, -10, 32, 38, { fill: '#f48fb1', w: 5, seed: o.seed + 1 }); ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(80, -40, 8, 0, 7); ctx.fill(); for (const x of [-80, -30, 40, 85]) V.rect(ctx, x - 14, 80, 28, 50, { fill: '#f7a8c4', w: 5, seed: o.seed + x }); V.rect(ctx, -30, -112, 60, 14, { fill: ink, w: 0 }); T(ctx, o.text || '401(k)', -20, 10, bold(o.size || 46, '#7a1f45')); };
  P.ballot = (ctx, o) => { V.rect(ctx, -120, -60, 240, 170, { fill: '#e8eef7', w: 6, seed: o.seed }); V.rect(ctx, -60, -66, 120, 14, { fill: ink, w: 0 }); P.paper(ctx, { w: 90, h: 110, lines: 2, seed: o.seed, title: '✓', tc: C.blue, ts: 40 }); ctx.save(); ctx.translate(0, 0); ctx.restore(); T(ctx, o.text || 'VOTE', 0, 60, bold(54, '#1d3f8c')); };
  P.cone = (ctx, o) => { V.shape(ctx, [[-20, -120], [20, -120], [70, 90], [-70, 90]], { fill: '#f57c00', w: 6, step: 0, j: 0.6, seed: o.seed, smooth: 0 }); V.rect(ctx, -45, -20, 90, 30, { fill: '#fff', w: 0, seed: o.seed }); V.rect(ctx, -95, 90, 190, 30, { fill: '#e65100', w: 6, seed: o.seed }); };
  P.domino = (ctx, o, lt) => {
    const labels = o.labels || ['A', 'B', 'C', 'D']; const n = labels.length;
    labels.forEach((lab, i) => {
      const fall = o.fall ? V.ease.in(V.clamp((lt - (o.fallAt || 0) - i * 0.25) / 0.35)) : 0;
      ctx.save(); ctx.translate(-((n - 1) * 170) / 2 + i * 170 + 45, 160); ctx.rotate(fall * 1.25);
      V.rect(ctx, -45, -260, 90, 260, { fill: '#fdfdfd', w: 6, seed: o.seed + i });
      T(ctx, lab, 0, -130, bold(o.size || 32, ink, { rot: -Math.PI / 2 })); ctx.restore();
    });
  };
  P.screen = (ctx, o) => { V.rect(ctx, -300, -190, 600, 360, { fill: '#1b1b1b', w: 6, seed: o.seed }); V.rect(ctx, -270, -165, 540, 310, { fill: o.scr || '#f4ecd8', w: 0, seed: o.seed }); T(ctx, o.text || '', 0, -10, bold(o.size || 70, o.tc || ink, { lh: 1.05 })); V.line(ctx, [[-60, 170], [-90, 260]], { w: 8, step: 0, j: 0 }); V.line(ctx, [[60, 170], [90, 260]], { w: 8, step: 0, j: 0 }); };
  P.iceberg = (ctx, o) => { ctx.fillStyle = '#d7f0ff'; ctx.fillRect(-500, -260, 1000, 260); ctx.fillStyle = '#2f6fb0'; ctx.fillRect(-500, 0, 1000, 420); V.shape(ctx, [[-120, 0], [-60, -150], [0, -210], [50, -130], [110, 0]], { fill: '#fff', w: 6, step: 0, j: 1, seed: o.seed, smooth: 1 }); V.shape(ctx, [[-120, 0], [110, 0], [240, 140], [160, 330], [-40, 410], [-230, 260], [-260, 110]], { fill: 'rgba(170,215,245,0.65)', w: 6, step: 0, j: 1, seed: o.seed + 1, smooth: 1 }); V.line(ctx, [[-500, 0], [500, 0]], { w: 6, step: 60, j: 3 }); };
  P.brace = (ctx, o) => { const h = o.h || 200; V.line(ctx, [[0, -h / 2], [24, -h / 2 + 20], [24, -20], [44, 0], [24, 20], [24, h / 2 - 20], [0, h / 2]], { w: 7, c: o.c || C.red, step: 0, j: 0, smooth: 2 }); if (o.text) T(ctx, o.text, 70, 0, bold(o.size || 54, o.c || C.red, { align: 'left' })); };
  P.weeks = (ctx, o, lt) => { const n = o.n || 7; for (let i = 0; i < n; i++) { const p = V.ease.out(V.clamp((lt - 0.15 - i * (o.gap || 0.28)) / 0.3)); if (p <= 0) continue; const h = (90 + i * 22) * p; const x = -((n - 1) * 95) / 2 + i * 95; V.rect(ctx, x - 32, -150, 64, h, { fill: C.red, w: 5, seed: o.seed + i }); T(ctx, 'W' + (i + 1), x, -185, bold(34, '#555')); } };
  P.tvq = (ctx, o) => { V.circ(ctx, 0, 0, 120, { fill: '#fff', w: 6, seed: o.seed }); T(ctx, o.text || '?', 0, 6, bold(o.size || 150, o.c || C.blue)); };

  // generic element for a prop: V.P('moneybag', {x,y,s, at, in, bob, rot})
  V.P = function (kind, o = {}) {
    return V.E(Object.assign({ s: 1 }, o), function (ctx, lt, el, t) {
      ctx.translate(el.x || 0, el.y || 0);
      if (el.vx || el.vy || el.g) ctx.translate((el.vx || 0) * lt, (el.vy || 0) * lt + 0.5 * (el.g || 0) * lt * lt);
      if (el.spin) ctx.rotate(Math.sin(lt * 2 + el.seed) * el.spin);
      if (el.rotv) ctx.rotate(el.rotv * lt);
      if (el.grow) { const g = 1 + el.grow * lt; ctx.scale(g, g); }
      ctx.scale(el.s * (el.flip ? -1 : 1), el.s);
      if (el.flip) ctx.scale(-1, 1);
      const o2 = Object.assign({}, el, { t, seed: el.seed });
      (P[kind] || (() => T(ctx, '?' + kind, 0, 0, {})))(ctx, o2, lt, t);
    });
  };
  // text element; o: size, c, font, stroke, sw, write (typewriter), align
  V.T = function (str, o = {}) {
    return V.E(Object.assign({ x: 960, y: 540, in: 'pop' }, o), function (ctx, lt, el) {
      const reveal = el.write ? V.clamp(lt / (el.wd || Math.max(0.35, str.length * 0.04))) : undefined;
      V.txt(ctx, str, el.x, el.y, { size: el.size || 90, c: el.c || ink, font: el.font || V.F.bold, weight: el.weight === undefined ? 700 : el.weight, stroke: el.stroke === undefined ? '#fff' : el.stroke, sw: el.sw || 12, reveal, align: el.align, lh: el.lh });
      if (el.under) { const w = V.measure(ctx, str.split('\n')[0], el.size || 90, el.font || V.F.bold) * 0.5; V.line(ctx, [[el.x - w, el.y + (el.size || 90) * 0.55], [el.x + w, el.y + (el.size || 90) * 0.5]], { w: 8, c: el.under, step: 30, j: 2, p: V.ease.out(V.clamp((lt - 0.2) / 0.4)), seed: el.seed }); }
    });
  };
  // counting number: V.N(from, to, {fmt})
  V.N = function (a, b, o = {}) {
    return V.E(Object.assign({ x: 960, y: 540, in: 'pop' }, o), function (ctx, lt, el) {
      const p = V.ease.out(V.clamp(lt / (el.cd || 1.0)));
      const v = V.lerp(a, b, p);
      const s = (el.pre || '') + (el.dec ? v.toFixed(el.dec) : Math.round(v).toLocaleString('en-US')) + (el.suf || '');
      V.txt(ctx, s, el.x, el.y, { size: el.size || 120, c: el.c || ink, font: V.F.bold, weight: 700, stroke: '#fff', sw: 14 });
    });
  };
  // free draw element
  V.Draw = function (fn, o = {}) { return V.E(Object.assign({ in: 'none' }, o), function (ctx, lt, el, t) { fn(ctx, lt, el, t); }); };
  // white flash/background panel
  V.Rect = function (o) { return V.E(Object.assign({ in: 'none' }, o), function (ctx, lt, el) { ctx.fillStyle = el.fill || '#fff'; ctx.fillRect(el.rx, el.ry, el.rw, el.rh); }); };
  // image element (assets)
  V.I = function (key, o = {}) {
    return V.E(Object.assign({ x: 960, y: 540, in: 'pop' }, o), function (ctx, lt, el) {
      const im = V.img[key]; if (!im) return;
      const w = el.w || im.width, h = w * im.height / im.width;
      if (el.shadow !== false) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 8; ctx.fillStyle = '#fff'; ctx.fillRect(el.x - w / 2, el.y - h / 2, w, h); ctx.restore(); }
      ctx.drawImage(im, el.x - w / 2, el.y - h / 2, w, h);
    });
  };
})();
