// Hand props and standalone 2D objects, drawn with the same glossy outline style.
(function () {
  const MP = globalThis.MP;
  const { part, rrect, ellipse, capsule, shade } = MP;

  const P = {};
  // all props are drawn around (0,0) in character units (~ a hand is 55 units wide)
  P.phone = (ctx, t, o = {}) => {
    ctx.rotate(o.rot ?? -0.15);
    const body = rrect(-34, -62, 68, 124, 14);
    part(ctx, body, '#1b1c22', [-34, -62, 34, 62], { lw: 6, specA: 0.6, sr: 0.5 });
    const scr = rrect(-27, -52, 54, 104, 8);
    ctx.fillStyle = o.screen || '#3a7bd5'; ctx.fill(scr);
    ctx.save(); ctx.clip(scr); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-27, -52); ctx.lineTo(10, -52); ctx.lineTo(-27, 10); ctx.fill(); ctx.restore();
  };
  P.pizzaBox = (ctx, t, o = {}) => {
    const n = o.n || 1, h = 16;
    for (let i = n - 1; i >= 0; i--) {
      const y = -i * (h - 2);
      const p = rrect(-120, y - h, 240, h, 4);
      part(ctx, p, '#e2c38f', [-120, y - h, 120, y], { lw: 5, spec: false, edge: 4 });
      ctx.fillStyle = 'rgba(184,42,42,0.9)'; ctx.fillRect(-30, y - h + 4, 60, 6);
    }
    if (o.top !== false) {
      const y = -n * (h - 2);
      const top = new Path2D(); top.moveTo(-120, y); top.lineTo(-96, y - 26); top.lineTo(96, y - 26); top.lineTo(120, y); top.closePath();
      part(ctx, top, '#ecd3a6', [-120, y - 26, 120, y], { lw: 5, edge: 4, specA: 0.5 });
      ctx.fillStyle = '#c0392b'; ctx.font = '900 16px Poppins'; ctx.textAlign = 'center'; ctx.fillText('BIG SLICE', 0, y - 7);
    }
  };
  P.pizzaStack = (ctx, t, o = {}) => P.pizzaBox(ctx, t, { n: o.n || 12 });
  P.envelope = (ctx, t, o = {}) => {
    ctx.rotate(o.rot ?? -0.1);
    const p = rrect(-80, -50, 160, 100, 6);
    part(ctx, p, '#e9dfc9', [-80, -50, 80, 50], { lw: 6, specA: 0.5 });
    ctx.strokeStyle = MP.INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-80, -50); ctx.lineTo(0, 8); ctx.lineTo(80, -50); ctx.stroke();
    // thick side
    const side = rrect(-80, 44, 160, 18, 4); part(ctx, side, '#d6c9ad', [-80, 44, 80, 62], { lw: 5, spec: false });
    ctx.fillStyle = '#5a8a4a'; ctx.fillRect(-60, 47, 120, 5);
  };
  P.hoodie = (ctx, t, o = {}) => { // folded red hoodie
    const p = rrect(-110, -45, 220, 90, 20);
    part(ctx, p, '#cf1f27', [-110, -45, 110, 45], { lw: 7, streak: true });
    ctx.strokeStyle = 'rgba(80,0,0,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-110, -5); ctx.quadraticCurveTo(0, 10, 110, -5); ctx.stroke();
    ctx.fillStyle = '#fff'; const s = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 9 : 20; i ? s.lineTo(60 + Math.cos(a) * r, -18 + Math.sin(a) * r) : s.moveTo(60 + Math.cos(a) * r, -18 + Math.sin(a) * r); } s.closePath(); ctx.fill(s);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -40); ctx.lineTo(-36, 10); ctx.moveTo(-10, -40); ctx.lineTo(-12, 12); ctx.stroke();
  };
  P.note = (ctx, t, o = {}) => {
    ctx.rotate(o.rot ?? 0.06);
    const p = rrect(-70, -55, 140, 110, 4);
    part(ctx, p, '#fffbe8', [-70, -55, 70, 55], { lw: 5, spec: false, edge: 4 });
    ctx.strokeStyle = 'rgba(80,120,200,0.4)'; ctx.lineWidth = 2; for (let y = -30; y < 50; y += 16) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(60, y); ctx.stroke(); }
  };
  P.napkin = (ctx, t, o = {}) => {
    const p = rrect(-80, -80, 160, 160, 6);
    part(ctx, p, '#ffffff', [-80, -80, 80, 80], { lw: 5, spec: false, edge: 5 });
  };
  P.mic = (ctx, t, o = {}) => {
    ctx.rotate(o.rot ?? -0.4);
    const h = capsule(0, 0, 0, 90, 12, 9); part(ctx, h, '#26262c', [-12, 0, 12, 90], { lw: 5 });
    const b = ellipse(0, -18, 24, 28); part(ctx, b, '#8c8f98', [-24, -46, 24, 10], { lw: 5, specA: 0.7 });
    ctx.strokeStyle = 'rgba(30,30,40,0.5)'; ctx.lineWidth = 2; for (let i = -16; i <= 16; i += 8) { ctx.beginPath(); ctx.moveTo(i, -42); ctx.lineTo(i, 6); ctx.stroke(); }
  };
  P.ring = (ctx, t, o = {}) => {
    const bx = rrect(-34, -10, 68, 40, 8); part(ctx, bx, '#2a1530', [-34, -10, 34, 30], { lw: 5 });
    const lid = rrect(-34, -44, 68, 30, 8); part(ctx, lid, '#3b1f44', [-34, -44, 34, -14], { lw: 5 });
    ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -2, 13, 0, 7); ctx.stroke();
    const d = new Path2D(); d.moveTo(0, -30); d.lineTo(11, -18); d.lineTo(0, -10); d.lineTo(-11, -18); d.closePath();
    part(ctx, d, '#d9f4ff', [-11, -30, 11, -10], { lw: 3, specA: 1, edge: 2 });
    const k = 0.5 + 0.5 * Math.sin(t * 6); ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.beginPath(); ctx.arc(8, -28, 4, 0, 7); ctx.fill();
  };
  P.wine = (ctx, t, o = {}) => {
    const g = new Path2D(); g.moveTo(-22, -60); g.quadraticCurveTo(-24, -15, 0, -10); g.quadraticCurveTo(24, -15, 22, -60); g.closePath();
    ctx.fillStyle = 'rgba(120,10,30,0.9)'; ctx.beginPath(); ctx.moveTo(-21, -42); ctx.quadraticCurveTo(-20, -14, 0, -11); ctx.quadraticCurveTo(20, -14, 21, -42); ctx.fill();
    ctx.strokeStyle = MP.INK; ctx.lineWidth = 4; ctx.stroke(g);
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 30); ctx.moveTo(-18, 32); ctx.lineTo(18, 32); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(-14, -52); ctx.lineTo(-14, -30); ctx.stroke();
  };
  P.ketchup = (ctx, t, o = {}) => {
    const b = rrect(-20, -70, 40, 90, 12); part(ctx, b, '#d62828', [-20, -70, 20, 20], { lw: 5, streak: true });
    const c = rrect(-12, -92, 24, 24, 5); part(ctx, c, '#f2f2f2', [-12, -92, 12, -68], { lw: 5 });
  };
  P.fries = (ctx, t, o = {}) => {
    ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = MP.INK; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) { const x = -26 + i * 7.5, h = 40 + (i % 3) * 10; ctx.fillRect(x, -h - 10, 7, h); ctx.strokeRect(x, -h - 10, 7, h); }
    const b = new Path2D(); b.moveTo(-34, -24); b.lineTo(34, -24); b.lineTo(26, 30); b.lineTo(-26, 30); b.closePath();
    part(ctx, b, '#d62828', [-34, -24, 34, 30], { lw: 5 });
  };
  P.knots = (ctx, t, o = {}) => {
    const b = rrect(-60, -40, 120, 70, 8); part(ctx, b, '#ffffff', [-60, -40, 60, 30], { lw: 5 });
    for (let i = 0; i < 3; i++) { const k = ellipse(-30 + i * 30, -46, 18, 12); part(ctx, k, '#e4b464', [-48 + i * 30, -58, -12 + i * 30, -34], { lw: 4, specA: 0.5 }); }
    ctx.fillStyle = '#c0392b'; ctx.font = '900 14px Poppins'; ctx.textAlign = 'center'; ctx.fillText('KNOTS', 0, 4);
  };
  P.bowl = (ctx, t, o = {}) => {
    const b = new Path2D(); b.moveTo(-50, -20); b.quadraticCurveTo(-46, 30, 0, 32); b.quadraticCurveTo(46, 30, 50, -20); b.closePath();
    part(ctx, b, '#f4f4f4', [-50, -20, 50, 32], { lw: 5 });
    ctx.fillStyle = '#e8b84a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-36 + i * 9, -22 - (i % 2) * 5, 6, 0, 7); ctx.fill(); }
  };
  P.pencil = (ctx, t, o = {}) => {
    ctx.rotate(o.rot ?? 0.5);
    const b = rrect(-70, -9, 120, 18, 3); part(ctx, b, '#f2c14e', [-70, -9, 50, 9], { lw: 4, spec: false });
    const tip = new Path2D(); tip.moveTo(50, -9); tip.lineTo(78, 0); tip.lineTo(50, 9); tip.closePath(); part(ctx, tip, '#f3d9b0', [50, -9, 78, 9], { lw: 4, spec: false });
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(70, -3); ctx.lineTo(78, 0); ctx.lineTo(70, 3); ctx.fill();
    const er = rrect(-84, -9, 16, 18, 3); part(ctx, er, '#f07c8c', [-84, -9, -68, 9], { lw: 4, spec: false });
  };
  P.fork = (ctx, t, o = {}) => {
    ctx.strokeStyle = '#cfd3d8'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke();
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 8, -80); ctx.lineTo(i * 8, -105); ctx.stroke(); }
  };
  P.pigeon = (ctx, t, o = {}) => { // government drone pigeon (imagination)
    const bob = Math.sin(t * 8) * 4;
    ctx.translate(0, bob);
    const body = ellipse(0, 0, 90, 60); part(ctx, body, '#8a93a6', [-90, -60, 90, 60], { streak: true });
    const head = ellipse(70, -55, 38, 36); part(ctx, head, '#7c86a0', [32, -91, 108, -19], {});
    const neck = ellipse(52, -22, 30, 22); ctx.fillStyle = 'rgba(90,170,140,0.65)'; ctx.fill(neck);
    const beak = new Path2D(); beak.moveTo(104, -60); beak.lineTo(128, -54); beak.lineTo(104, -48); beak.closePath(); part(ctx, beak, '#e7b14a', [104, -60, 128, -48], { lw: 4, spec: false });
    ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(84, -62, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(86, -64, 3, 0, 7); ctx.fill();
    const wing = ellipse(-15, -5, 60, 34, -0.2); part(ctx, wing, '#6f7890', [-75, -39, 45, 29], {});
    // antenna + propeller
    ctx.strokeStyle = MP.INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(66, -90); ctx.lineTo(66, -130); ctx.stroke();
    ctx.fillStyle = '#ff3030'; ctx.beginPath(); ctx.arc(66, -134, 7 + 3 * Math.sin(t * 12), 0, 7); ctx.fill();
    ctx.save(); ctx.translate(-10, -70); ctx.scale(1, 0.25); ctx.rotate(t * 30); ctx.fillStyle = 'rgba(40,40,50,0.6)'; ctx.fillRect(-70, -6, 140, 12); ctx.restore();
    ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-10, -60); ctx.lineTo(-10, -72); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#e7a14a'; ctx.beginPath(); ctx.moveTo(-10, 55); ctx.lineTo(-14, 80); ctx.moveTo(20, 55); ctx.lineTo(22, 80); ctx.stroke();
  };
  P.flag = (ctx, t, o = {}) => {
    ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -320); ctx.stroke();
    const cols = o.cols || ['#2a4fa0', '#ffffff', '#c0263a'];
    for (let i = 0; i < 3; i++) { const w = Math.sin(t * 3 + i) * 6; const p = new Path2D(); p.moveTo(4, -310 + i * 40); p.quadraticCurveTo(60, -318 + i * 40 + w, 130, -310 + i * 40); p.lineTo(130, -270 + i * 40); p.quadraticCurveTo(60, -278 + i * 40 + w, 4, -270 + i * 40); p.closePath(); part(ctx, p, cols[i], [4, -318 + i * 40, 130, -270 + i * 40], { lw: 4, edge: 4 }); }
  };
  P.camera = (ctx, t, o = {}) => { // paparazzi camera with flash
    const b = rrect(-50, -32, 100, 64, 10); part(ctx, b, '#26262c', [-50, -32, 50, 32], { lw: 5 });
    const l = ellipse(0, 0, 22, 22); part(ctx, l, '#4a5a7a', [-22, -22, 22, 22], { lw: 4, specA: 0.9 });
    if (Math.sin(t * 9 + (o.ph || 0)) > 0.85) { const g = ctx.createRadialGradient(0, -40, 0, 0, -40, 160); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-160, -200, 320, 320); }
  };
  P.heart = (ctx, t, o = {}) => {
    const p = new Path2D(); p.moveTo(0, 30); p.bezierCurveTo(-60, -10, -30, -60, 0, -28); p.bezierCurveTo(30, -60, 60, -10, 0, 30);
    part(ctx, p, o.color || '#ff4d6d', [-60, -60, 60, 30], { lw: 5, specA: 0.7 });
  };
  P.suitcase = (ctx, t, o = {}) => { const b = rrect(-70, -50, 140, 100, 10); part(ctx, b, '#3b2416', [-70, -50, 70, 50], {}); };
  P.cactus = (ctx, t, o = {}) => {
    const body = capsule(0, 0, 0, -220, 46, 46); part(ctx, body, '#3f9a4a', [-46, -266, 46, 46], { lw: 7, streak: true });
    const a1 = new Path2D(); a1.moveTo(-40, -90); a1.lineTo(-90, -90); a1.quadraticCurveTo(-110, -90, -110, -110); a1.lineTo(-110, -170); a1.arc(-90, -170, 20, Math.PI, 0); a1.lineTo(-70, -120); a1.lineTo(-40, -120); a1.closePath();
    part(ctx, a1, '#3f9a4a', [-110, -190, -40, -90], { lw: 7 });
    const a2 = new Path2D(); a2.moveTo(40, -130); a2.lineTo(90, -130); a2.quadraticCurveTo(110, -130, 110, -150); a2.lineTo(110, -190); a2.arc(90, -190, 20, 0, Math.PI, true); a2.lineTo(70, -160); a2.lineTo(40, -160); a2.closePath();
    part(ctx, a2, '#3f9a4a', [40, -210, 110, -130], { lw: 7 });
    ctx.strokeStyle = '#f6f1d0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { const y = -240 + i * 17, x = (i % 2 ? -1 : 1) * 46; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x * 1.28, y - 6); ctx.stroke(); }
    const pot = new Path2D(); pot.moveTo(-70, 0); pot.lineTo(70, 0); pot.lineTo(55, 90); pot.lineTo(-55, 90); pot.closePath();
    part(ctx, pot, '#c8693a', [-70, 0, 70, 90], { lw: 7 });
  };
  P.book = (ctx, t, o = {}) => { ctx.rotate(o.rot ?? 0.1); const p = rrect(-50, -66, 100, 132, 6); part(ctx, p, o.color || '#2f6fb5', [-50, -66, 50, 66], { lw: 6 }); ctx.fillStyle = '#f4ecd8'; ctx.fillRect(38, -60, 8, 120); };
  P.glass = (ctx, t, o = {}) => { const p = new Path2D(); p.moveTo(-26, -70); p.lineTo(26, -70); p.lineTo(20, 40); p.lineTo(-20, 40); p.closePath(); ctx.fillStyle = 'rgba(200,230,255,0.45)'; ctx.fill(p); ctx.strokeStyle = MP.INK; ctx.lineWidth = 5; ctx.stroke(p); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-14, -60, 6, 80); };
  P.slice = (ctx, t, o = {}) => { const p = new Path2D(); p.moveTo(0, 60); p.lineTo(-55, -50); p.quadraticCurveTo(0, -75, 55, -50); p.closePath(); part(ctx, p, '#f2c14e', [-55, -75, 55, 60], { lw: 6 }); ctx.fillStyle = '#c0392b'; for (const [x, y] of [[-15, -30], [18, -20], [0, 15]]) { ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); } ctx.fillStyle = '#d9a55a'; ctx.beginPath(); ctx.moveTo(-55, -50); ctx.quadraticCurveTo(0, -75, 55, -50); ctx.lineTo(50, -40); ctx.quadraticCurveTo(0, -62, -50, -40); ctx.fill(); };
  MP.PROPS = P;

  MP.drawProp = (ctx, name, x, y, t, hand, o = {}) => {
    const spec = typeof name === 'string' ? { type: name } : name;
    const fn = P[spec.type]; if (!fn) return;
    ctx.save(); ctx.translate(x + (spec.dx || 0), y + (spec.dy || 0));
    if (spec.s) ctx.scale(spec.s, spec.s);
    if (hand === 'L' && spec.mirror) ctx.scale(-1, 1);
    fn(ctx, t, Object.assign({}, spec, o));
    ctx.restore();
  };
})();
