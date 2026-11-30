// Hand-drawn extra stickman characters (each look is unique).
(function () {
  const V = window.V;
  const K = { head: [0, -372], r: 58, sh: [0, -296], hip: [0, -150], l1: 72, l2: 72, legA: 80, legB: 80, lw: 6.5 };
  V.KRIG = K;
  // stick-figure poses that keep hands beside (never on) the face
  const KPOSES = {
    cheer: { L: [0.7, -0.72], R: [0.7, -0.72] }, celebrate: { L: [0.66, -0.74], R: [0.66, -0.74], jump: 1 },
    fists: { L: [0.62, -0.55, 'out'], R: [0.62, -0.55, 'out'] }, holdUp: { L: [0.13, 0.98], R: [0.6, -0.55, 'out'] },
    count: { L: [0.13, 0.98], R: [0.6, -0.5, 'out'] }, wave: { L: [0.13, 0.98], R: [0.62, -0.66, 'out'], wave: 'R' },
    kscratch: { L: [0.13, 0.98], R: [0.6, -0.84, 'out'], scratch: 1 }, kpanic: { L: [0.6, -0.8, 'out'], R: [0.6, -0.8, 'out'], shake: 1 },
    idle: { L: [0.16, 0.97], R: [0.16, 0.97] },
  };
  const KMAP = { cross: 'hips', think: 'kscratch', facepalm: 'shrug', scratch: 'kscratch', panic: 'kpanic' };
  // bare stick bodies (no shirt): arms leave the spine at an angle, raised arms stay well clear of the head
  const KPOSES_BARE = Object.assign({}, KPOSES, {
    __lim: 1.0,
    idle: { L: [0.45, 0.86], R: [0.45, 0.86] }, rest: { L: [0.45, 0.86], R: [0.45, 0.86] }, sad: { L: [0.32, 0.92], R: [0.32, 0.92] },
    cheer: { L: [0.86, -0.48], R: [0.86, -0.48] }, celebrate: { L: [0.86, -0.48], R: [0.86, -0.48], jump: 1 },
    fists: { L: [0.82, -0.34, 'out'], R: [0.82, -0.34, 'out'] }, holdUp: { L: [0.45, 0.86], R: [0.82, -0.36, 'out'] },
    count: { L: [0.45, 0.86], R: [0.82, -0.3, 'out'] }, wave: { L: [0.45, 0.86], R: [0.84, -0.42, 'out'], wave: 'R' },
    kscratch: { L: [0.45, 0.86], R: [0.86, -0.44, 'out'], scratch: 1 }, kpanic: { L: [0.86, -0.44, 'out'], R: [0.86, -0.44, 'out'], shake: 1 },
    hold: { L: [0.45, 0.86], R: [0.62, 0.5, 'down'] }, holdL: { L: [0.62, 0.5, 'down'], R: [0.45, 0.86] },
    give: { L: [0.45, 0.86], R: [0.86, 0.28, 'down'] }, giveL: { L: [0.86, 0.28, 'down'], R: [0.45, 0.86] },
    present: { L: [0.45, 0.86], R: [0.9, 0.12, 'down'] }, presentL: { L: [0.9, 0.12, 'down'], R: [0.45, 0.86] },
    stop: { L: [0.45, 0.86], R: [0.86, -0.2, 'down'] }, sign: { L: [0.62, -0.12, 'down'], R: [0.62, -0.12, 'down'] },
    shrug: { L: [0.72, 0.02, 'down'], R: [0.72, 0.02, 'down'] },
  });
  const KMAP_BARE = Object.assign({}, KMAP, { hips: 'idle' });
  const SK = { a: '#f6cfa8', b: '#eab386', c: '#cf9465', d: '#9a6440', e: '#6e4429', f: '#fde0c5' };

  function hair(ctx, h, col, cx, cy, r, seed) {
    const ink = V.C.ink;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (!h || h === 'bald') return;
    if (h === 'spiky') {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI + (i / 10) * Math.PI;
        const rr = r * (i % 2 ? 1.28 : 0.98);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr - 6]);
      }
      V.shape(ctx, pts.concat([[cx + r * 0.9, cy - 8], [cx - r * 0.9, cy - 8]]), { fill: col || '#1c1c1c', w: 4, step: 0, j: 2, seed, smooth: 0 });
    } else if (h === 'curly' || h === 'afro') {
      const big = h === 'afro' ? 1.35 : 1.12;
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * 0.95 + (i / 10) * Math.PI * 1.1;
        V.circ(ctx, cx + Math.cos(a) * r * 0.95 * big, cy + Math.sin(a) * r * 0.9 * big - (h === 'afro' ? 10 : 4), r * (h === 'afro' ? 0.42 : 0.3), { fill: col || '#7a7a7a', w: 3.5, seed: seed + i });
      }
    } else if (h === 'bob' || h === 'long') {
      const low = h === 'long' ? 1.6 : 0.9;
      const pts = [[cx - r * 1.12, cy + r * low], [cx - r * 1.2, cy - r * 0.2], [cx - r * 0.7, cy - r * 1.15], [cx + r * 0.3, cy - r * 1.22], [cx + r * 1.1, cy - r * 0.6], [cx + r * 1.2, cy + r * 0.3], [cx + r * 1.12, cy + r * low], [cx + r * 0.75, cy + r * low * 0.9], [cx + r * 0.78, cy - r * 0.35], [cx - r * 0.2, cy - r * 0.72], [cx - r * 0.78, cy - r * 0.3], [cx - r * 0.78, cy + r * low * 0.9]];
      V.shape(ctx, pts, { fill: col || '#f0c84a', w: 4, step: 0, j: 1, seed, smooth: 2 });
    } else if (h === 'side' || h === 'slick') {
      const pts = [[cx - r * 1.02, cy - r * 0.05], [cx - r * 1.0, cy - r * 0.7], [cx - r * 0.4, cy - r * 1.18], [cx + r * 0.5, cy - r * 1.15], [cx + r * 1.05, cy - r * 0.55], [cx + r * 1.0, cy - r * 0.1], [cx + r * 0.75, cy - r * 0.5], [cx - r * 0.1, cy - r * 0.62], [cx - r * 0.8, cy - r * 0.35]];
      V.shape(ctx, pts, { fill: col || '#2b2b2b', w: 4, step: 0, j: 1, seed, smooth: 2 });
      if (h === 'slick') { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy - r * 0.9); ctx.quadraticCurveTo(cx, cy - r * 1.05, cx + r * 0.5, cy - r * 0.85); ctx.stroke(); }
    } else if (h === 'bun') {
      V.circ(ctx, cx + r * 0.1, cy - r * 1.25, r * 0.38, { fill: col || '#5b3a1e', w: 4, seed });
      V.shape(ctx, [[cx - r * 1.0, cy - r * 0.1], [cx - r * 0.75, cy - r * 0.85], [cx, cy - r * 1.08], [cx + r * 0.75, cy - r * 0.85], [cx + r * 1.0, cy - r * 0.1], [cx + r * 0.6, cy - r * 0.55], [cx - r * 0.6, cy - r * 0.55]], { fill: col || '#5b3a1e', w: 4, step: 0, j: 1, seed, smooth: 2 });
    } else if (h === 'mohawk') {
      const pts = []; for (let i = 0; i <= 6; i++) { const x = cx - r * 0.25 + i * r * 0.08; pts.push([x, cy - r * (i % 2 ? 1.55 : 1.05)]); }
      V.shape(ctx, [[cx - r * 0.25, cy - r * 0.95]].concat(pts, [[cx + r * 0.25, cy - r * 0.95]]), { fill: col || '#e0457b', w: 4, step: 0, j: 1, seed, smooth: 0 });
    } else if (h === 'ponytail') {
      V.line(ctx, [[cx + r * 0.9, cy - r * 0.6], [cx + r * 1.6, cy - r * 0.1], [cx + r * 1.5, cy + r * 0.9]], { w: 18, c: col || '#a0522d', seed, j: 1 });
      V.shape(ctx, [[cx - r * 1.0, cy - r * 0.1], [cx - r * 0.75, cy - r * 0.85], [cx, cy - r * 1.1], [cx + r * 0.8, cy - r * 0.85], [cx + r * 1.0, cy - r * 0.2], [cx + r * 0.5, cy - r * 0.6], [cx - r * 0.5, cy - r * 0.6]], { fill: col || '#a0522d', w: 4, step: 0, j: 1, seed, smooth: 2 });
    } else if (h === 'gray') {
      for (const sx of [-1, 1]) V.shape(ctx, [[cx + sx * r * 0.98, cy + r * 0.2], [cx + sx * r * 1.12, cy - r * 0.45], [cx + sx * r * 0.65, cy - r * 0.8], [cx + sx * r * 0.75, cy - r * 0.2]], { fill: col || '#cfcfcf', w: 3.5, step: 0, j: 1, seed: seed + sx, smooth: 2 });
    }
  }
  function hat(ctx, kind, cx, cy, r, seed, col) {
    if (!kind) return;
    if (kind === 'tophat') {
      V.rect(ctx, cx - r * 0.65, cy - r * 2.15, r * 1.3, r * 1.25, { fill: '#202020', w: 4, seed });
      V.rect(ctx, cx - r * 0.65, cy - r * 1.2, r * 1.3, r * 0.22, { fill: col || '#b3262b', w: 0, seed });
      V.rect(ctx, cx - r * 1.05, cy - r * 0.98, r * 2.1, r * 0.16, { fill: '#202020', w: 4, seed: seed + 1 });
    } else if (kind === 'hardhat') {
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.45, r * 1.02, r * 0.85, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col || '#f4c20d'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = V.C.ink; ctx.stroke();
      V.rect(ctx, cx - r * 1.25, cy - r * 0.5, r * 2.5, r * 0.18, { fill: col || '#f4c20d', w: 4, seed });
      V.circ(ctx, cx, cy - r * 0.95, r * 0.2, { fill: '#fff7b0', w: 3, seed });
    } else if (kind === 'cap') {
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.45, r * 1.0, r * 0.75, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col || '#2f7fd1'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = V.C.ink; ctx.stroke();
      V.shape(ctx, [[cx + r * 0.2, cy - r * 0.5], [cx + r * 1.6, cy - r * 0.42], [cx + r * 1.5, cy - r * 0.28], [cx + r * 0.2, cy - r * 0.32]], { fill: col || '#2f7fd1', w: 4, step: 0, j: 0.5, seed });
    } else if (kind === 'chef') {
      V.shape(ctx, [[cx - r * 0.75, cy - r * 0.75], [cx - r * 0.95, cy - r * 1.6], [cx - r * 0.4, cy - r * 2.0], [cx + r * 0.2, cy - r * 1.85], [cx + r * 0.7, cy - r * 2.05], [cx + r * 1.0, cy - r * 1.5], [cx + r * 0.75, cy - r * 0.75]], { fill: '#fff', w: 4, step: 0, j: 1, seed, smooth: 2 });
    } else if (kind === 'beanie') {
      ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.35, r * 1.02, r * 0.95, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col || '#c0392b'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = V.C.ink; ctx.stroke();
      V.circ(ctx, cx, cy - r * 1.35, r * 0.18, { fill: col || '#c0392b', w: 3.5, seed });
    } else if (kind === 'headband') {
      V.rect(ctx, cx - r, cy - r * 0.68, r * 2, r * 0.28, { fill: col || '#c0392b', w: 3.5, seed });
    } else if (kind === 'crown') {
      V.shape(ctx, [[cx - r * 0.7, cy - r * 0.85], [cx - r * 0.75, cy - r * 1.5], [cx - r * 0.35, cy - r * 1.15], [cx, cy - r * 1.6], [cx + r * 0.35, cy - r * 1.15], [cx + r * 0.75, cy - r * 1.5], [cx + r * 0.7, cy - r * 0.85]], { fill: V.C.gold, w: 4, step: 0, j: 0.5, seed, smooth: 0 });
    }
  }
  function face(ctx, e, cx, cy, r, lt, t, seed, L) {
    const ink = V.C.ink;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = ink; ctx.fillStyle = ink;
    const ex = r * 0.34, ey = cy - r * 0.08;
    const wide = e === 'shocked' || e === 'scared' || e === 'fear';
    const bt = (t + seed * 0.29) % 3.7;
    const blink = bt < 0.12 && !wide;
    for (const sx of [-1, 1]) {
      const x = cx + sx * ex;
      if (wide) {
        ctx.beginPath(); ctx.ellipse(x, ey, r * 0.2, r * 0.22, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, ey + 2, r * 0.07, 0, 7); ctx.fillStyle = ink; ctx.fill();
      } else if (blink || e === 'happy2' || e === 'elated') {
        ctx.beginPath(); ctx.moveTo(x - r * 0.12, ey + 2); ctx.quadraticCurveTo(x, ey - r * 0.1, x + r * 0.12, ey + 2); ctx.lineWidth = 4; ctx.stroke();
      } else if (e === 'unimpressed' || e === 'smug') {
        ctx.beginPath(); ctx.ellipse(x, ey + 3, r * 0.08, r * 0.06, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - r * 0.13, ey - 2); ctx.lineTo(x + r * 0.13, ey - 2); ctx.lineWidth = 3.5; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.ellipse(x, ey, r * 0.085, r * 0.115, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(x + r * 0.03, ey - r * 0.04, r * 0.028, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = ink;
      }
      // brows
      let inner = 0, outer = 0, up = 0;
      if (e === 'angry' || e === 'determined') { inner = 7; outer = -4; }
      if (e === 'sad' || e === 'worried' || e === 'cry' || e === 'scared' || e === 'fear') { inner = -7; outer = 4; }
      if (e === 'surprised' || e === 'shocked') up = -9;
      if (e === 'confused' && sx < 0) up = -10;
      if (e === 'smug' && sx > 0) up = -8;
      if (e !== 'none') {
        ctx.beginPath(); ctx.moveTo(x - sx * r * 0.04 + sx * r * 0.2, ey - r * 0.3 + outer + up); ctx.lineTo(x - sx * r * 0.18, ey - r * 0.3 + inner + up);
        ctx.lineWidth = 4; ctx.strokeStyle = L.browC || ink; ctx.stroke(); ctx.strokeStyle = ink;
      }
    }
    if (L.glasses) {
      ctx.lineWidth = 3.5; ctx.strokeStyle = L.glasses === true ? '#222' : L.glasses;
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sx * ex, ey, r * 0.24, 0, 7); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(cx - ex + r * 0.24, ey); ctx.lineTo(cx + ex - r * 0.24, ey); ctx.stroke();
      ctx.strokeStyle = ink;
    }
    if (L.shades) {
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sx * ex, ey, r * 0.25, r * 0.16, 0, 0, 7); ctx.fillStyle = '#111'; ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(cx - ex, ey - 3); ctx.lineTo(cx + ex, ey - 3); ctx.lineWidth = 3.5; ctx.stroke();
    }
    // mouth
    const my = cy + r * 0.42; ctx.lineWidth = 4.5; ctx.fillStyle = '#5a1717';
    const env = window.ENVELOPE ? (ENVELOPE[Math.floor(t * 60)] || 0) : 0;
    const m = (e === 'talk' && env > 0.1) ? 'talk' : e;
    ctx.beginPath();
    if (m === 'happy' || m === 'happy2' || m === 'elated') { ctx.moveTo(cx - r * 0.32, my - 6); ctx.quadraticCurveTo(cx, my + r * 0.45, cx + r * 0.32, my - 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (m === 'sad' || m === 'cry') { ctx.moveTo(cx - r * 0.25, my + 6); ctx.quadraticCurveTo(cx, my - r * 0.22, cx + r * 0.25, my + 6); ctx.stroke(); }
    else if (m === 'surprised') { ctx.ellipse(cx, my + 2, r * 0.11, r * 0.15, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (m === 'shocked' || m === 'scared' || m === 'fear') { ctx.ellipse(cx, my + 4, r * 0.18, r * 0.24, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (m === 'angry') { ctx.moveTo(cx - r * 0.25, my + 5); ctx.quadraticCurveTo(cx, my - 8, cx + r * 0.25, my + 5); ctx.stroke(); }
    else if (m === 'worried' || m === 'confused') { for (let i = 0; i <= 12; i++) { const x = cx - r * 0.26 + i * r * 0.0433; const y = my + Math.sin(i * 1.1 + t * 3) * 3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    else if (m === 'neutral' || m === 'unimpressed' || m === 'determined') { ctx.moveTo(cx - r * 0.22, my); ctx.lineTo(cx + r * 0.22, my); ctx.stroke(); }
    else if (m === 'smug') { ctx.moveTo(cx - r * 0.22, my + 2); ctx.quadraticCurveTo(cx + r * 0.05, my + 8, cx + r * 0.28, my - 8); ctx.stroke(); }
    else if (m === 'talk') { ctx.ellipse(cx, my + 2, r * 0.17, r * (0.05 + env * 0.18), 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else { ctx.moveTo(cx - r * 0.3, my - 4); ctx.quadraticCurveTo(cx, my + r * 0.25, cx + r * 0.3, my - 4); ctx.stroke(); }
    if (L.mus) { V.shape(ctx, [[cx - r * 0.32, my - 6], [cx, my - 14], [cx + r * 0.32, my - 6], [cx + r * 0.2, my - 2], [cx, my - 8], [cx - r * 0.2, my - 2]], { fill: L.musC || '#3a2414', w: 2.5, step: 0, j: 0.4, seed, smooth: 1 }); }
    if (L.beard) {
      V.shape(ctx, [[cx - r * 0.92, cy + r * 0.05], [cx - r * 0.75, cy + r * 0.75], [cx, cy + r * 1.15], [cx + r * 0.75, cy + r * 0.75], [cx + r * 0.92, cy + r * 0.05], [cx + r * 0.55, cy + r * 0.55], [cx + r * 0.25, cy + r * 0.3], [cx - r * 0.25, cy + r * 0.3], [cx - r * 0.55, cy + r * 0.55]], { fill: L.beard === true ? '#4a2e1a' : L.beard, w: 3.5, step: 0, j: 0.6, seed, smooth: 2 });
    }
    if (e === 'cry' || e === 'sad') {
      const y = ey + 14 + (lt * 40) % 40; ctx.fillStyle = '#7cc8f5'; ctx.beginPath(); ctx.ellipse(cx - ex, y, 5, 8, 0, 0, 7); ctx.fill();
    }
    if (e === 'worried' || e === 'scared' || e === 'fear') {
      const y = cy - r * 0.5 + (lt * 25) % 25; ctx.beginPath(); ctx.moveTo(cx + r * 1.05, y - 14); ctx.quadraticCurveTo(cx + r * 1.2, y, cx + r * 1.05, y + 5); ctx.quadraticCurveTo(cx + r * 0.9, y, cx + r * 1.05, y - 14); ctx.fillStyle = '#7cc8f5'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#1d5f8c'; ctx.stroke();
    }
    if (L.cheeks) { ctx.fillStyle = 'rgba(240,110,110,0.35)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sx * r * 0.55, cy + r * 0.25, r * 0.13, 0, 7); ctx.fill(); } }
  }

  function torsoWear(ctx, L, sh, hip, seed) {
    const w = L.wide || 1;
    if (L.suit || L.jacket || L.dress || L.shirt) {
      const col = L.suit || L.jacket || L.dress || L.shirt;
      const top = sh[1] - 8, bot = L.dress ? hip[1] + 60 : hip[1] + 8;
      const tw = 32 * w, bw = (L.dress ? 70 : 34) * w;
      V.shape(ctx, [[-tw, top], [tw, top], [bw, bot], [-bw, bot]], { fill: col, w: 4.5, step: 30, j: 1, seed, smooth: 1 });
      if (L.suit) {
        V.shape(ctx, [[-12, top], [12, top], [0, top + 40]], { fill: '#fff', w: 3, step: 0, j: 0.3, seed, smooth: 0 });
        ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, top); ctx.lineTo(0, top + 80); ctx.lineTo(14, top); ctx.stroke();
      }
      if (L.jacket) { // zip + collar like a leather jacket
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(4, top + 10); ctx.lineTo(8, bot - 6); ctx.stroke();
        V.shape(ctx, [[-tw, top], [-6, top], [-20, top + 46]], { fill: L.jacket, w: 3.5, step: 0, j: 0.3, seed, smooth: 0 });
        V.shape(ctx, [[tw, top], [6, top], [20, top + 46]], { fill: L.jacket, w: 3.5, step: 0, j: 0.3, seed, smooth: 0 });
      }
    }
    if (L.tie) {
      const top = sh[1] - 4;
      V.shape(ctx, [[-7, top], [7, top], [10, top + 14], [0, top + (L.suit ? 70 : 110)], [-10, top + 14]], { fill: L.tie, w: 3.5, step: 0, j: 0.4, seed, smooth: 0 });
    }
    if (L.label) V.txt(ctx, L.label, 0, (sh[1] + hip[1]) / 2 + 6, { size: 30, font: V.F.bold, weight: 700, c: '#fff' });
  }

  V.drawStick = function (ctx, st, lt, t, el) {
    const L = el.look || {};
    const cur = st.cur, prev = st.prev;
    const s = st.s * (L.size || 1);
    let jump = 0;
    if (cur.pose === 'celebrate') jump = -Math.abs(Math.sin((t - cur.t) * 7)) * 40;
    const breath = Math.sin(t * 2.4 + el.seed) * 1.5;
    ctx.save();
    ctx.translate(st.x, st.y + jump * s);
    ctx.scale(s * (el.flip ? -1 : 1), s);
    const toLocal = (wx, wy) => [((wx - st.x) / s) * (el.flip ? -1 : 1), (wy - st.y) / s];
    const ink = L.ink || V.C.ink;
    const sh = [0, K.sh[1] + breath], hip = [0, K.hip[1] + breath * 0.3];
    const lw = K.lw;
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineCap = 'round';
    // legs
    const walking = st.moving || cur.walk || cur.pose === 'run';
    const ph = t * (cur.pose === 'run' ? 14 : 9);
    if (cur.pose === 'sit') {
      for (const side of [-1, 1]) { V.limb(ctx, [side * 6, hip[1]], [side * 10 + 70, hip[1] + 4], [side * 8 + 70, 0], lw, ink); }
    } else {
      [[-1, 0], [1, Math.PI]].forEach(([side, off]) => {
        let fx = side * 34, fy = 0;
        if (walking) { fx += Math.sin(ph + off) * 38; fy -= Math.max(0, Math.cos(ph + off)) * 26; }
        if (jump < -5) fy -= 18;
        const k = V.ik([side * 4, hip[1]], [fx, fy], K.legA, K.legB, side, 'out');
        V.limb(ctx, [side * 4, hip[1]], k.E, k.H, lw, ink);
        if (L.shoes) { ctx.beginPath(); ctx.ellipse(k.H[0] + side * 10, k.H[1] - 4, 16, 8, 0, 0, 7); ctx.fillStyle = L.shoes; ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = lw; }
      });
    }
    // torso
    V.line(ctx, [[0, K.head[1] + K.r - 4], [0, hip[1]]], { w: lw, c: ink, seed: el.seed, j: 0.8, step: 40 });
    torsoWear(ctx, L, sh, hip, el.seed);
    // arms: attached at the shoulders (shirt/jacket corners when clothed, the neck point of the spine otherwise)
    const clothed = !!(L.suit || L.jacket || L.dress || L.shirt);
    const tw = 32 * (L.wide || 1);
    const shoulder = clothed ? { L: [-tw + 5, sh[1] + 2], R: [tw - 5, sh[1] + 2] } : { L: [0, sh[1] + 30], R: [0, sh[1] + 30] };
    const A = K.l1 + K.l2;
    const MAPX = clothed ? KMAP : KMAP_BARE, TABLE = clothed ? KPOSES : KPOSES_BARE;
    const pn = (p) => MAPX[p] || p;
    const tgt = (s2) => (s2.tx !== undefined ? toLocal(s2.tx, s2.ty) : null);
    const arms = {};
    for (const w of ['L', 'R']) {
      const a = V.poseHand(pn(prev.pose), w, shoulder[w], A, tgt(prev), t, el.seed, TABLE);
      const b = V.poseHand(pn(cur.pose), w, shoulder[w], A, tgt(cur), t, el.seed, TABLE);
      const T = V.lerpPt(a.T, b.T, st.p);
      const k = V.ik(shoulder[w], T, K.l1, K.l2, w === 'L' ? -1 : 1, st.p > 0.5 ? b.mode : a.mode);
      arms[w] = { k, pointing: b.pointing && st.p > 0.6, dir: b.dir };
    }
    const drawArm = (w) => {
      const { k, pointing, dir } = arms[w];
      const S0 = shoulder[w];
      const sleeve = L.jacket || L.suit;
      const q = V.limb(ctx, S0, k.E, k.H, sleeve ? lw + 5 : lw, sleeve || ink);
      const ha = Math.atan2(k.H[1] - q[1], k.H[0] - q[0]);
      if (pointing && cur.stick) {
        ctx.beginPath(); ctx.moveTo(k.H[0], k.H[1]); ctx.lineTo(k.H[0] + dir[0] * 150, k.H[1] + dir[1] * 150);
        ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#6b4220'; ctx.stroke();
      }
      if (sleeve) { // hand continues out of the sleeve
        ctx.beginPath(); ctx.moveTo(k.H[0], k.H[1]); ctx.lineTo(k.H[0] + Math.cos(ha) * 13, k.H[1] + Math.sin(ha) * 13);
        ctx.lineCap = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = ink; ctx.stroke();
      }
      if (el.holdDraw && w === (el.holdHand || 'R')) el.holdDraw(ctx, k.H[0], k.H[1], lt, t);
      if (V.stickDebug) V.stickDebug.push({ name: el.name || '', S: S0, E: k.E, H: k.H, head: [K.head[0], K.head[1]], r: K.r, stick: pointing && cur.stick ? [k.H[0] + dir[0] * 150, k.H[1] + dir[1] * 150] : null });
    };
    // head
    const [hx, hy0] = K.head; const hy = hy0 + breath;
    ctx.save();
    ctx.translate(hx, hy + K.r); ctx.rotate(st.tilt + (pn(cur.pose) === 'kpanic' ? Math.sin(t * 25) * 0.04 : 0)); ctx.translate(-hx, -(hy + K.r));
    if (L.hairBack) hair(ctx, L.hairBack, L.hc, hx, hy, K.r, el.seed + 5);
    if (L.chip) {
      const r = K.r * 1.05;
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 6; ctx.lineCap = 'butt';
      for (let i = -2; i <= 2; i++) { const k = i * r * 0.36; ctx.beginPath(); ctx.moveTo(hx - r, hy + k); ctx.lineTo(hx - r - 14, hy + k); ctx.moveTo(hx + r, hy + k); ctx.lineTo(hx + r + 14, hy + k); ctx.moveTo(hx + k, hy - r); ctx.lineTo(hx + k, hy - r - 14); ctx.stroke(); }
      ctx.lineCap = 'round';
      V.rect(ctx, hx - r, hy - r, 2 * r, 2 * r, { fill: '#76b900', w: 5.5, seed: el.seed, j: 1 });
      V.rect(ctx, hx - r * 0.78, hy - r * 0.78, r * 1.56, r * 1.56, { fill: '#9ad13a', w: 3, seed: el.seed + 1, j: 0.8 });
      V.txt(ctx, 'NVIDIA', hx, hy + r * 0.66, { size: 19, font: V.F.bold, weight: 700, c: '#1d3d00' });
    } else
    V.circ(ctx, hx, hy, K.r, { fill: SK[L.skin] || L.skin || SK.a, w: 5.5, seed: el.seed, wob: 0.03 });
    face(ctx, cur.e, hx, hy, K.r, st.since, t, el.seed, L);
    hair(ctx, L.hair, L.hc, hx, hy, K.r, el.seed);
    hat(ctx, L.hat, hx, hy, K.r, el.seed + 3, L.hatC);
    ctx.restore();
    for (const w of ['L', 'R']) drawArm(w); // arms in front of body and head, so nothing hides them
    if (el.name) V.txt(ctx, el.name, 0, K.head[1] - K.r - (L.hat === 'tophat' ? 150 : 50), { size: el.nameSize || 44, font: V.F.bold, weight: 700, c: el.nameC || V.C.ink, stroke: '#fff', sw: 8 });
    ctx.restore();
  };
  V.K = function (o) {
    return V.E(Object.assign({ in: 'pop', x: 500, y: 1000, s: 1.25 }, o), function (ctx, lt, el, t) {
      const st = V.stateAt(el, t);
      V.drawStick(ctx, st, lt, t, el);
    }, (el, R) => V.resolveActs(el, R));
  };
})();
