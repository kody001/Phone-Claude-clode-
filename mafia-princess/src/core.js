// Shared helpers. Works in the browser (<script>) and in Node (require).
(function () {
  const MP = (globalThis.MP = globalThis.MP || {});

  MP.W = 1920;
  MP.H = 1080;
  MP.FPS = 60;
  MP.INK = '#161a2e'; // outline colour (dark navy like the references)

  MP.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  MP.lerp = (a, b, t) => a + (b - a) * t;
  MP.smooth = (t) => { t = MP.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  MP.easeOut = (t) => { t = MP.clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  MP.easeIn = (t) => { t = MP.clamp(t, 0, 1); return t * t * t; };
  MP.easeInOut = (t) => { t = MP.clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  MP.back = (t) => { t = MP.clamp(t, 0, 1); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

  // deterministic hash noise
  MP.hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  MP.noise1 = (x) => { const i = Math.floor(x), f = x - i; const u = f * f * (3 - 2 * f); return MP.lerp(MP.hash(i), MP.hash(i + 1), u) * 2 - 1; };
  MP.rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

  MP.hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  MP.rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
  MP.shade = (h, k) => { const [r, g, b] = MP.hex(h); const f = (c) => (k >= 0 ? c + (255 - c) * k : c * (1 + k)); return MP.rgb(f(r), f(g), f(b)); };

  // ---- glossy part: fill + light gradient + inner edge shadow + specular + outline
  // path: Path2D. box: [x0,y0,x1,y1] rough bounds for the gradient.
  // MP.MATTE (default on): the reference look - flat colour, soft shadow toward the lower-right and darker
  // inner edges, but no white highlight, specular sheen or gloss streaks.
  MP.MATTE = true;
  MP.part = (ctx, path, color, box, o = {}) => {
    const [x0, y0, x1, y1] = box;
    const w = x1 - x0, h = y1 - y0;
    ctx.fillStyle = color;
    ctx.fill(path);
    if (!o.flat && MP.MATTE) {
      ctx.save();
      ctx.clip(path);
      const g = ctx.createLinearGradient(x0, y0, x0 + w * 0.75, y1);
      g.addColorStop(0, 'rgba(12,18,60,0)');
      g.addColorStop(0.5, 'rgba(12,18,60,0)');
      g.addColorStop(1, `rgba(12,18,60,${Math.min(0.22, (o.lo ?? 0.3) * 0.75)})`);
      ctx.fillStyle = g;
      ctx.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
      const e = o.edge ?? Math.max(10, Math.min(w, h) * 0.16);
      ctx.strokeStyle = `rgba(16,20,70,${o.edgeA ?? 0.12})`;
      ctx.lineWidth = e * 2; ctx.stroke(path);
      ctx.lineWidth = e; ctx.stroke(path);
      ctx.restore();
    } else if (!o.flat) {
      ctx.save();
      ctx.clip(path);
      // soft light from top-left, shadow bottom-right
      const g = ctx.createLinearGradient(x0, y0, x0 + w * 0.75, y1);
      g.addColorStop(0, `rgba(255,255,255,${o.hi ?? 0.30})`);
      g.addColorStop(0.42, 'rgba(255,255,255,0)');
      g.addColorStop(1, `rgba(12,18,60,${o.lo ?? 0.30})`);
      ctx.fillStyle = g;
      ctx.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
      // inner edge shading (two passes -> soft falloff)
      const e = o.edge ?? Math.max(10, Math.min(w, h) * 0.16);
      ctx.strokeStyle = `rgba(16,20,70,${o.edgeA ?? 0.13})`;
      ctx.lineWidth = e * 2; ctx.stroke(path);
      ctx.lineWidth = e; ctx.stroke(path);
      // specular sheen
      if (o.spec !== false) {
        const sx = x0 + w * (o.sx ?? 0.3), sy = y0 + h * (o.sy ?? 0.22);
        const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w, h) * (o.sr ?? 0.38));
        rg.addColorStop(0, `rgba(255,255,255,${o.specA ?? 0.42})`);
        rg.addColorStop(0.5, `rgba(255,255,255,${(o.specA ?? 0.42) * 0.25})`);
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(x0 - 5, y0 - 5, w + 10, h + 10);
      }
      // glossy streak
      if (o.streak) {
        ctx.strokeStyle = `rgba(255,255,255,${o.streakA ?? 0.55})`;
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(3, w * 0.05);
        ctx.beginPath();
        ctx.moveTo(x0 + w * 0.18, y0 + h * 0.18);
        ctx.quadraticCurveTo(x0 + w * 0.14, y0 + h * 0.4, x0 + w * 0.2, y0 + h * 0.6);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (o.outline !== false) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.strokeStyle = o.ink || MP.INK;
      ctx.lineWidth = o.lw ?? 9;
      ctx.stroke(path);
    }
  };

  // capsule path between two points with radius r1 -> r2
  MP.capsule = (ax, ay, bx, by, r1, r2 = r1) => {
    const p = new Path2D();
    const ang = Math.atan2(by - ay, bx - ax);
    const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
    p.moveTo(ax + nx * r1, ay + ny * r1);
    p.lineTo(bx + nx * r2, by + ny * r2);
    p.arc(bx, by, r2, ang + Math.PI / 2, ang - Math.PI / 2, true);
    p.lineTo(ax - nx * r1, ay - ny * r1);
    p.arc(ax, ay, r1, ang - Math.PI / 2, ang + Math.PI / 2, true);
    p.closePath();
    return p;
  };

  MP.rrect = (x, y, w, h, r) => {
    const p = new Path2D();
    r = Math.min(r, w / 2, h / 2);
    p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
    p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath();
    return p;
  };

  MP.ellipse = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; };

  // two-bone IK. returns elbow point. side: +1 bend clockwise, -1 counter
  MP.ik = (sx, sy, hx, hy, l1, l2, side) => {
    let dx = hx - sx, dy = hy - sy;
    let d = Math.hypot(dx, dy);
    const maxd = l1 + l2 - 0.5;
    if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; hx = sx + dx; hy = sy + dy; }
    if (d < 1) d = 1;
    const a = Math.atan2(dy, dx);
    const c = MP.clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
    const b = Math.acos(c) * side;
    return [sx + Math.cos(a + b) * l1, sy + Math.sin(a + b) * l1, hx, hy];
  };
})();
