// Captions, floating dust, rain, colour grade and the little UI cards seen in the references.
(function () {
  const MP = globalThis.MP;
  const { W, H } = MP;

  // ---------------- captions ----------------
  MP.buildCaptions = (words) => {
    const chunks = [];
    let cur = null;
    for (let i = 0; i < words.length; i++) {
      const [w, s, e] = words[i];
      const prev = words[i - 1];
      const gap = prev ? s - prev[2] : 0;
      const prevEnds = prev && /[.?!,;:]$|-$/.test(prev[0]);
      const len = cur ? cur.text.length + 1 + w.length : 0;
      if (!cur || cur.n >= 3 || prevEnds || gap > 0.3 || len > 20) {
        if (cur) chunks.push(cur);
        cur = { text: w, s, e, n: 1 };
      } else { cur.text += ' ' + w; cur.e = e; cur.n++; }
    }
    if (cur) chunks.push(cur);
    for (let i = 0; i < chunks.length; i++) {
      const nx = chunks[i + 1];
      chunks[i].end = nx ? Math.min(nx.s, chunks[i].e + 0.6) : chunks[i].e + 0.8;
    }
    return chunks;
  };

  MP.drawCaption = (ctx, chunks, t) => {
    // binary search
    let lo = 0, hi = chunks.length - 1, c = null;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (chunks[m].s - 0.04 <= t) { c = chunks[m]; lo = m + 1; } else hi = m - 1; }
    if (!c || t > c.end) return;
    const age = t - c.s + 0.04;
    const k = MP.easeOut(age / 0.1);
    const size = 62;
    ctx.save();
    ctx.translate(W / 2, H * 0.865);
    const sc = 0.88 + 0.12 * k;
    ctx.scale(sc, sc);
    ctx.globalAlpha = MP.clamp(age / 0.06, 0, 1);
    ctx.font = `800 ${size}px Poppins`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillText(c.text, 3, 6);
    ctx.strokeStyle = '#0b0b0f'; ctx.lineWidth = 11; ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillText(c.text, 0, 0);
    ctx.restore();
  };

  // ---------------- floating particles ----------------
  // Like the references: little crisp white motes drifting slowly like snow, plus a few big soft
  // out-of-focus ones close to the camera. Nearer motes move more with the camera (parallax).
  const MOTES = [];
  { const r = MP.rng(4242); for (let i = 0; i < 64; i++) { const big = r() < 0.15; MOTES.push({ x: r(), y: r(), z: r(), big, ph: r() * 6.28, vx: (r() - 0.5) * 0.010, vy: 0.006 + r() * 0.012, sw: 0.006 + r() * 0.014, fr: 0.25 + r() * 0.5 }); } }
  MP.drawDust = (ctx, t, amt = 1, warm = false, cam = null) => {
    const n = Math.round(MOTES.length * MP.clamp(amt, 0, 1.5) / 1.5);
    const col = warm ? '255,241,218' : '255,255,255';
    ctx.save();
    for (let i = 0; i < n; i++) {
      const d = MOTES[i];
      let x = d.x + t * d.vx + Math.sin(t * d.fr + d.ph) * d.sw;
      let y = d.y + t * d.vy * (d.big ? 0.5 : 1) + Math.cos(t * d.fr * 0.8 + d.ph) * d.sw * 0.6;
      if (cam) { const par = 0.4 + d.z * (d.big ? 1.2 : 0.6); x -= (cam.px / W) * par; y -= (cam.py / H) * par; }
      x = (((x + 0.05) % 1.1) + 1.1) % 1.1 - 0.05; y = (((y + 0.05) % 1.1) + 1.1) % 1.1 - 0.05;
      let X = x * W, Y = y * H;
      if (cam) { X = W / 2 + (X - W / 2) * cam.z; Y = H / 2 + (Y - H / 2) * cam.z; }
      const tw = 0.78 + 0.22 * Math.sin(t * 1.7 + d.ph * 3);
      let r, a, g;
      if (d.big) {
        r = (13 + d.z * 17) * (cam ? cam.z : 1); a = (0.16 + 0.18 * d.z) * tw;
        g = ctx.createRadialGradient(X, Y, 0, X, Y, r);
        g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.6, `rgba(${col},${a * 0.7})`); g.addColorStop(1, `rgba(${col},0)`);
      } else {
        r = (3.2 + d.z * 4.6) * (cam ? cam.z : 1); a = (0.6 + 0.35 * d.z) * tw;
        g = ctx.createRadialGradient(X, Y, 0, X, Y, r);
        g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.85})`); g.addColorStop(1, `rgba(${col},0)`);
      }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, 7); ctx.fill();
    }
    ctx.restore();
  };

  // ---------------- light beams / haze ----------------
  // Soft shafts of light from a window or lamp above the frame (drawn small, blurred, then screened in).
  const BEAMS = new Map();
  MP.drawBeams = (ctx, t, b, makeCanvas, w = W, h = H) => {
    if (!makeCanvas) return;
    const key = `${b.x}|${b.ang ?? ''}|${b.n ?? 5}`;
    let cv = BEAMS.get(key);
    if (!cv) {
      const tmp = makeCanvas(480, 270), c = tmp.getContext('2d');
      const sx = b.x * 480, sy = -90, r = MP.rng(Math.round(b.x * 977) + 13);
      const base = b.ang ?? (b.x < 0.5 ? 0.42 : -0.42);
      const n = b.n ?? 5;
      for (let i = 0; i < n; i++) {
        const a0 = base + (i - (n - 1) / 2) * 0.12 + (r() - 0.5) * 0.05, w = 0.025 + r() * 0.04, len = 520;
        const g = c.createLinearGradient(sx, sy, sx + Math.sin(a0) * len, sy + Math.cos(a0) * len);
        const k = 0.45 + r() * 0.55;
        g.addColorStop(0, `rgba(255,247,228,${k})`); g.addColorStop(0.55, `rgba(255,247,228,${k * 0.35})`); g.addColorStop(1, 'rgba(255,247,228,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(sx, sy);
        c.lineTo(sx + Math.sin(a0 - w) * len, sy + Math.cos(a0 - w) * len); c.lineTo(sx + Math.sin(a0 + w) * len, sy + Math.cos(a0 + w) * len);
        c.closePath(); c.fill();
      }
      cv = makeCanvas(480, 270); const c2 = cv.getContext('2d');
      c2.filter = 'blur(7px)'; c2.drawImage(tmp, 0, 0); c2.filter = 'none';
      BEAMS.set(key, cv);
    }
    ctx.save(); ctx.globalCompositeOperation = w === W ? 'screen' : 'lighter';
    ctx.globalAlpha = MP.clamp(b.a * (0.82 + 0.18 * MP.noise1(t * 0.35 + b.x * 10)), 0, 1);
    ctx.drawImage(cv, 0, 0, w, h); ctx.restore();
  };

  // ---------------- rain ----------------
  const RAIN = [];
  { const r = MP.rng(777); for (let i = 0; i < 260; i++) RAIN.push({ x: r(), y: r(), z: r(), sp: 0.8 + r() * 0.6 }); }
  MP.drawRain = (ctx, t, amt = 1) => {
    ctx.save(); ctx.lineCap = 'round';
    for (const d of RAIN) {
      const len = 30 + d.z * 70, sp = (1.4 + d.z * 1.6) * d.sp;
      const y = ((d.y + t * sp) % 1.2) * H - 60;
      const x = ((d.x + t * 0.08 * sp) % 1) * W;
      ctx.strokeStyle = `rgba(200,215,240,${(0.12 + d.z * 0.3) * amt})`;
      ctx.lineWidth = 1 + d.z * 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * 0.12, y + len); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------------- grade / vignette ----------------
  MP.grade = (ctx, tint, vig = 0.55) => {
    if (tint) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vig})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };

  // ---------------- UI cards ----------------
  function card(ctx, x, y, w, h, r = 18, a = 0.82) {
    const p = MP.rrect(x, y, w, h, r);
    ctx.fillStyle = `rgba(18,18,24,${a})`; ctx.fill(p);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.stroke(p);
    return p;
  }
  function avatar(ctx, x, y, r, letter, col) {
    const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, MP.shade(col, 0.25)); g.addColorStop(1, MP.shade(col, -0.2));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a1a'; ctx.font = `800 ${r * 1.05}px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, x, y + r * 0.06);
  }
  MP.drawConfetti = (ctx, t, amt = 1) => {
    const cols = ['#ff4d6d', '#f5c542', '#2ecc71', '#3a7bd5', '#ffffff', '#c86bfa'];
    ctx.save();
    const n = Math.floor(90 * amt);
    for (let i = 0; i < n; i++) {
      const sp = 140 + MP.hash(i * 3.1) * 160, x0 = MP.hash(i * 7.3) * W;
      const y = ((MP.hash(i * 1.7) * (H + 200) + t * sp) % (H + 200)) - 100;
      const x = x0 + Math.sin(t * 2 + i) * 30;
      ctx.translate(x, y); ctx.rotate(t * 3 + i); ctx.scale(1, Math.abs(Math.sin(t * 4 + i)) + 0.2);
      ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-9, -5, 18, 10);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    ctx.restore();
  };
  MP.ui = {
    time(ctx, txt, age) {
      const a = MP.clamp(age / 0.25, 0, 1);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(40, 34);
      ctx.font = '800 30px Poppins';
      const w = ctx.measureText(txt).width + 86;
      card(ctx, 0, 0, w, 62, 16);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(34, 31, 13, 0, 7); ctx.moveTo(34, 31); ctx.lineTo(34, 23); ctx.moveTo(34, 31); ctx.lineTo(40, 34); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, 60, 33);
      ctx.restore();
    },
    call(ctx, name, letter, col, age, t) {
      const k = MP.back(age / 0.35);
      ctx.save(); ctx.translate(W - 300, 90); ctx.scale(k, k); ctx.globalAlpha = MP.clamp(age / 0.15, 0, 1);
      card(ctx, -130, 0, 260, 300, 26);
      const pul = 1 + 0.06 * Math.sin(t * 9);
      ctx.strokeStyle = MP.shade(col, 0.2); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 100, 62 * pul, 0, 7); ctx.stroke();
      avatar(ctx, 0, 100, 52, letter, col);
      ctx.fillStyle = '#fff'; ctx.font = '800 30px Poppins'; ctx.textAlign = 'center'; ctx.fillText(name.toUpperCase(), 0, 205);
      ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.arc(0, 255, 24, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 255, 10, 0.6, 2.5); ctx.stroke();
      ctx.restore();
    },
    texts(ctx, msgs, t0s, t, from = 'right') {
      ctx.save();
      let y = 40;
      msgs.forEach((m, i) => {
        const age = t - t0s[i]; if (age < 0) return;
        const k = MP.easeOut(age / 0.3);
        ctx.save();
        ctx.globalAlpha = k;
        ctx.font = '800 26px Poppins';
        const tw = Math.max(ctx.measureText(m.text).width, 120);
        const w = Math.min(tw + 110, 760), h = 92;
        const x = from === 'right' ? W - 40 - w + (1 - k) * 80 : 40 - (1 - k) * 80;
        card(ctx, x, y, w, h, 18, 0.86);
        avatar(ctx, x + 44, y + h / 2, 26, m.letter || m.name[0], m.col || '#f5a623');
        ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = '800 18px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(m.name.toUpperCase(), x + 82, y + 34);
        ctx.fillStyle = '#fff'; ctx.font = '800 26px Poppins'; ctx.fillText(m.text, x + 82, y + 70);
        ctx.restore();
        y += h + 14;
      });
      ctx.restore();
    },
    phoneScreen(ctx, title, msgs, t0s, t, opt = {}) { // big phone held in frame
      const cx = opt.x ?? W * 0.5, cy = opt.y ?? H * 0.55, s = opt.s ?? 1;
      ctx.save(); ctx.translate(cx, cy + Math.sin(t * 1.3) * 4); ctx.rotate(opt.rot ?? -0.04); ctx.scale(s, s);
      const body = MP.rrect(-230, -440, 460, 880, 56);
      MP.part(ctx, body, '#1b1c22', [-230, -440, 230, 440], { lw: 9, specA: 0.35 });
      const scr = MP.rrect(-205, -410, 410, 820, 38);
      const g = ctx.createLinearGradient(0, -410, 0, 410); g.addColorStop(0, '#16192a'); g.addColorStop(1, '#0d0f18');
      ctx.fillStyle = g; ctx.fill(scr);
      ctx.save(); ctx.clip(scr);
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(-205, -410, 410, 110);
      ctx.fillStyle = '#fff'; ctx.font = '800 36px Poppins'; ctx.textAlign = 'center'; ctx.fillText(title, 0, -338);
      let y = -260;
      msgs.forEach((m, i) => {
        const age = t - t0s[i]; if (age < 0) return;
        const k = MP.back(age / 0.3);
        ctx.font = '800 33px Poppins';
        const lines = wrap(ctx, m.text, 320);
        const bh = 30 + lines.length * 42, bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 44;
        const me = m.me;
        const x = me ? 185 - bw : -185;
        ctx.save(); ctx.translate(me ? x + bw : x, y); ctx.scale(k, k); ctx.translate(me ? -bw : 0, 0);
        const bp = MP.rrect(0, 0, bw, bh, 22);
        ctx.fillStyle = me ? '#2f7bf5' : '#3a3d4a'; ctx.fill(bp);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        lines.forEach((l, j) => ctx.fillText(l, 22, 16 + j * 42));
        ctx.restore();
        y += bh + 18;
      });
      if (opt.typing) { const ph = (t * 3) % 3; ctx.fillStyle = '#3a3d4a'; const bp = MP.rrect(-185, y, 110, 54, 22); ctx.fill(bp); for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.floor(ph) === i ? 1 : 0.4})`; ctx.beginPath(); ctx.arc(-155 + i * 25, y + 27, 7, 0, 7); ctx.fill(); } }
      if (opt.callTitle) { ctx.fillStyle = '#fff'; ctx.font = '800 40px Poppins'; ctx.textAlign = 'center'; ctx.fillText(opt.callTitle, 0, -40); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '800 28px Poppins'; ctx.fillText(opt.callSub || '', 0, 10); }
      ctx.restore();
      ctx.restore();
    },
    paper(ctx, lines, t, age, opt = {}) { // handwritten note / napkin close-up
      const k = MP.easeOut(age / 0.4);
      ctx.save(); ctx.translate(W / 2, H * 0.47 + (1 - k) * 60); ctx.rotate(opt.rot ?? -0.03); ctx.globalAlpha = k;
      const w = opt.w || 820, h = opt.h || 560;
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
      const p = MP.rrect(-w / 2, -h / 2, w, h, 8);
      ctx.fillStyle = opt.color || '#fffdf2'; ctx.fill(p);
      ctx.shadowColor = 'transparent';
      if (opt.lined !== false) { ctx.strokeStyle = 'rgba(80,120,200,0.3)'; ctx.lineWidth = 2; for (let y = -h / 2 + 90; y < h / 2 - 20; y += 62) { ctx.beginPath(); ctx.moveTo(-w / 2 + 30, y); ctx.lineTo(w / 2 - 30, y); ctx.stroke(); } }
      ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.stroke(p);
      ctx.fillStyle = opt.ink || '#1d2b55'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      lines.forEach((l, i) => { ctx.font = `700 ${l.size || 70}px Caveat`; ctx.fillText(l.text, l.x || 0, -h / 2 + 110 + i * (l.gap || 90)); });
      if (opt.heart) { ctx.save(); ctx.translate(w / 2 - 90, h / 2 - 80); ctx.scale(0.55, 0.55); MP.PROPS.heart(ctx, t, { color: '#e2384f' }); ctx.restore(); }
      ctx.restore();
    },
  };
  function wrap(ctx, text, maxw) {
    const words = text.split(' '); const lines = []; let cur = '';
    for (const w of words) { const tt = cur ? cur + ' ' + w : w; if (ctx.measureText(tt).width > maxw && cur) { lines.push(cur); cur = w; } else cur = tt; }
    if (cur) lines.push(cur); return lines;
  }
  MP.wrap = wrap;
})();
