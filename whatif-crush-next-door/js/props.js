/* 2D props drawn in background-image coordinates (move with the camera). */
(function (G) {
  'use strict';
  const OUT = '#1d2244';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function fs(ctx, fill, lw) { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = lw; ctx.stroke(); }
  function box(ctx, w, h, label, lw, kind) {
    const col = kind === 'pizza' ? '#e9d2a8' : '#c9965c';
    rr(ctx, -w / 2, -h, w, h, 4); fs(ctx, col, lw);
    ctx.fillStyle = kind === 'pizza' ? '#d14b3a' : '#b07f48';
    if (kind === 'pizza') { ctx.font = `800 ${h * 0.34}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('PIZZA', 0, -h / 2); }
    else ctx.fillRect(-w / 2 + lw, -h, w - lw * 2, h * 0.16);
    if (label) {
      ctx.save(); ctx.translate(0, -h * 0.45); ctx.rotate(-0.06);
      ctx.fillStyle = '#c62828'; ctx.font = `800 ${h * 0.3}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0);
      ctx.strokeStyle = '#c62828'; ctx.lineWidth = lw; ctx.strokeRect(-w * 0.42, -h * 0.2, w * 0.84, h * 0.4);
      ctx.restore();
    }
  }
  function hoodie(ctx, s) {
    ctx.save(); ctx.scale(s, s);
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -20); ctx.quadraticCurveTo(0, -34, 10, -32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-44, -6); ctx.lineTo(44, -6); ctx.lineTo(0, -20); ctx.closePath(); ctx.strokeStyle = '#555'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, -6); ctx.lineTo(40, -6); ctx.lineTo(48, 110); ctx.lineTo(-48, 110); ctx.closePath(); fs(ctx, '#d1222e', 3);
    ctx.beginPath(); ctx.moveTo(-40, -4); ctx.lineTo(-62, 90); ctx.lineTo(-48, 96); ctx.lineTo(-34, 30); ctx.closePath(); fs(ctx, '#c01d28', 3);
    ctx.beginPath(); ctx.moveTo(40, -4); ctx.lineTo(62, 90); ctx.lineTo(48, 96); ctx.lineTo(34, 30); ctx.closePath(); fs(ctx, '#c01d28', 3);
    ctx.fillStyle = '#fff'; ctx.fillRect(-8, -6, 16, 116);
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9; ctx.lineTo(24 + Math.cos(a) * r, 22 + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const PROPS = {
    draw(ctx, pr, lt, t, cam) {
      if (pr.t0 != null && t < pr.t0) return;
      if (pr.t1 != null && t > pr.t1) return;
      const { tx, ty, z } = cam;
      ctx.save();
      ctx.translate(tx + pr.x * z, ty + pr.y * z);
      const s = (pr.s || 1) * z;
      ctx.scale(s, s);
      if (pr.rot) ctx.rotate(pr.rot);
      const lw = 3;
      switch (pr.type) {
        case 'box': box(ctx, pr.w || 120, pr.h || 90, pr.label, lw, pr.kind); break;
        case 'stack': // stack of pizza boxes
          for (let i = 0; i < (pr.n || 8); i++) { ctx.save(); ctx.translate(Math.sin(i * 2.1) * 6, -i * 20); rr(ctx, -80, -20, 160, 20, 3); fs(ctx, i % 2 ? '#e9d2a8' : '#e2c89a', lw); ctx.fillStyle = '#d14b3a'; ctx.fillRect(-30, -14, 60, 8); ctx.restore(); }
          break;
        case 'hoodies':
          ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-300, -40); ctx.lineTo(300, -40); ctx.stroke();
          for (let i = 0; i < 4; i++) { const k = clamp((lt - i * 0.25) / 0.2, 0, 1); if (k <= 0) continue; ctx.save(); ctx.translate(-210 + i * 140, -6 + (1 - k) * -30); ctx.globalAlpha = k; hoodie(ctx, 1); ctx.restore(); }
          break;
        case 'fly': { // object flying along an arc between p0 and p1 over [f0,f1] seconds of shot time
          const u = clamp((lt - pr.f0) / (pr.f1 - pr.f0), 0, 1);
          ctx.restore(); ctx.save();
          const x = lerp(pr.p0[0], pr.p1[0], u), y = lerp(pr.p0[1], pr.p1[1], u) - Math.sin(u * Math.PI) * (pr.arc || 200);
          ctx.translate(tx + x * z, ty + y * z); ctx.scale(s, s); ctx.rotate(u * 14);
          rr(ctx, -6, -8, 12, 52, 4); fs(ctx, '#8b5cf6', 3);
          ctx.beginPath(); ctx.ellipse(0, -22, 17, 21, 0, 0, Math.PI * 2); fs(ctx, '#a78bfa', 3);
          break;
        }
        case 'signFloor':
          ctx.rotate(-0.08); rr(ctx, -150, -90, 300, 180, 6); fs(ctx, '#ffffff', lw);
          ctx.fillStyle = '#1b1b22'; ctx.font = '800 30px Poppins'; ctx.textAlign = 'center';
          (pr.text || '').split('\n').forEach((l, i, a) => ctx.fillText(l, 0, (i - (a.length - 1) / 2) * 38 + 10));
          for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#ffd84a', '#ff7ab8', '#7ad8ff', '#b8ff7a'][i % 4]; ctx.beginPath(); ctx.arc(-140 + G.E.hash(i) * 280, -80 + G.E.hash(i + 50) * 160, 2.5, 0, 6.283); ctx.fill(); }
          { // little hairbrush doodle in the corner
            ctx.save(); ctx.translate(108, 52); ctx.rotate(-0.6); ctx.strokeStyle = '#7b4dd6'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.ellipse(0, -14, 13, 17, 0, 0, 6.283); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(0, 34); ctx.stroke();
            ctx.fillStyle = '#7b4dd6'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-5 + (k % 2) * 10, -24 + Math.floor(k / 2) * 9, 1.8, 0, 6.283); ctx.fill(); }
            ctx.restore();
          }
          if (pr.crush) { ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(-20, 10); ctx.lineTo(150, -20); ctx.moveTo(-60, 90); ctx.lineTo(10, 10); ctx.stroke(); }
          break;
        case 'curtainGap': { // dark curtains covering the frame except a glowing vertical gap
          ctx.restore(); ctx.save();
          const W = 1920, H = 1080, gx = pr.gx || 960, gw = pr.gw || 70;
          const g1 = ctx.createLinearGradient(0, 0, gx, 0); g1.addColorStop(0, '#0d1424'); g1.addColorStop(1, '#1d2b48');
          ctx.fillStyle = g1; ctx.fillRect(0, 0, gx - gw / 2, H);
          const g2 = ctx.createLinearGradient(gx, 0, W, 0); g2.addColorStop(0, '#1d2b48'); g2.addColorStop(1, '#0d1424');
          ctx.fillStyle = g2; ctx.fillRect(gx + gw / 2, 0, W, H);
          ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 10;
          for (let x = 40; x < W; x += 90) { if (Math.abs(x - gx) < gw) continue; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(x) * 10, H); ctx.stroke(); }
          break;
        }
        case 'glow': { // warm lit room behind a window: rect = [x, y, w, h] in background pixels
          const [gx, gy, gw, gh] = pr.rect, k = pr.fade ? clamp((pr.t0 != null ? t - pr.t0 : lt) / pr.fade, 0, 1) : 1;
          ctx.globalAlpha = k;
          const g = ctx.createLinearGradient(0, gy, 0, gy + gh); g.addColorStop(0, '#f2c68f'); g.addColorStop(1, '#9a6644');
          ctx.fillStyle = g; ctx.fillRect(gx, gy, gw, gh);
          const r = ctx.createRadialGradient(gx + gw * 0.5, gy + gh * 0.15, 10, gx + gw * 0.5, gy + gh * 0.15, gw * 0.7);
          r.addColorStop(0, 'rgba(255,236,190,0.9)'); r.addColorStop(1, 'rgba(255,236,190,0)');
          ctx.fillStyle = r; ctx.fillRect(gx, gy, gw, gh);
          ctx.fillStyle = 'rgba(80,50,40,0.35)'; ctx.fillRect(gx + gw * 0.62, gy + gh * 0.3, gw * 0.22, gh * 0.4); // picture frame
          break;
        }
        case 'dark': { ctx.restore(); ctx.save(); ctx.fillStyle = `rgba(0,0,8,${pr.a || 0.75})`; ctx.fillRect(0, 0, 1920, 1080); break; }
        case 'heartburst': {
          const u = clamp(lt / 1.2, 0, 1);
          for (let i = 0; i < 14; i++) {
            const a = i / 14 * 6.283, r = u * 420;
            ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r * 0.7); ctx.globalAlpha = 1 - u; ctx.scale(2.2, 2.2);
            ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-9, -1, -5, -9, 0, -3.5); ctx.bezierCurveTo(5, -9, 9, -1, 0, 6); fs(ctx, '#ff4f86', 1.2); ctx.restore();
          }
          break;
        }
      }
      ctx.restore();
    },
  };
  G.PROPS = PROPS;
})(window);
