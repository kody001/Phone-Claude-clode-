// Hand-drawn, intentionally imperfect stick figures for every character other than the mascot. Each preset gets its own
// look (hair, skin, glasses, ties, robes, jackets...) so nobody repeats.
'use strict';
const Stick = (() => {
  const SKIN = ['#f6c9a3', '#efc19b', '#d9a477', '#c58c5c', '#a8724a', '#8a5a3a'];
  const CHAR = {
    ding: { skin: '#efc59c', hair: 'messy', hairCol: '#151515', glasses: 'rect', badge: true, shirt: '#9fb9d6' },
    coworker: { skin: '#f6c9a3', hair: 'curly', hairCol: '#d9692b', tie: '#3aa655' },
    security: { skin: '#c58c5c', hair: 'cap', hairCol: '#22324a', shirt: '#31415e', text: 'SECURITY', textCol: '#fff', textSize: 15 },
    judge: { skin: '#f3c7a0', hair: 'sides', hairCol: '#9a9a9a', robe: true, glasses: 'round' },
    fbi: { skin: '#d9a477', hair: 'flat', hairCol: '#2a1d14', sunglasses: true, shirt: '#1d2c4f', text: 'FBI', textCol: '#ffd43b', textSize: 30 },
    fbi2: { skin: '#f6c9a3', hair: 'buzz', hairCol: '#6b4a2b', sunglasses: true, shirt: '#1d2c4f', text: 'FBI', textCol: '#ffd43b', textSize: 30 },
    prosecutor: { skin: '#f6c9a3', hair: 'sidepart', hairCol: '#5a3a22', tie: '#2a6fdb', suit: '#3b3f46' },
    prosecutor2: { skin: '#a8724a', hair: 'bun', hairCol: '#1d1410', suit: '#5b2a3a', earrings: true },
    lawyer: { skin: '#f3c7a0', hair: 'bald', hairCol: '#a5a5a5', glasses: 'rect', tie: '#c0392b', suit: '#6a6f78' },
    investor: { skin: '#e8b88f', hair: 'slick', hairCol: '#222', tie: '#e0b100', suit: '#2e3a2e' },
    investor2: { skin: '#f0c49e', hair: 'spiky', hairCol: '#3a2a1a', tie: '#8e44ad', suit: '#2b2b38', glasses: 'round' },
    ceo: { skin: '#efc59c', hair: 'spiky', hairCol: '#111', tie: '#8e44ad' },
    garland: { skin: '#f5cfb0', hair: 'white', hairCol: '#e8e8e8', tie: '#2b4c9b', suit: '#2f3440', glasses: 'none' },
    figliuzzi: { skin: '#f3c7a0', hair: 'bald', hairCol: '#555', mustache: '#4b3a2a', tie: '#1f6f8b', suit: '#3a3f4a' },
    selman: { skin: '#f6d0b0', hair: 'sides', hairCol: '#cfcfcf', beard: '#cfcfcf', glasses: 'round', shirt: '#8b5e3c' },
    rozhavsky: { skin: '#f3c7a0', hair: 'buzz', hairCol: '#3d2b1f', tie: '#7a1f1f', suit: '#1d2c4f' },
    eisenberg: { skin: '#f6c9a3', hair: 'white', hairCol: '#b9b9b9', glasses: 'rect', tie: '#24507a', suit: '#33363d' },
    manager: { skin: '#d9a477', hair: 'bun', hairCol: '#2b1a10', glasses: 'cat', shirt: '#c2185b' },
    teacher: { skin: '#f6c9a3', hair: 'long', hairCol: '#8b4513', glasses: 'round', shirt: '#6a1b9a' },
    friend: { skin: '#c58c5c', hair: 'cap', hairCol: '#e53935', shirt: '#43a047' },
    kid: { skin: '#f6c9a3', hair: 'pigtails', hairCol: '#e0a030', shirt: '#29b6f6', small: true },
    son: { skin: '#efc59c', hair: 'messy', hairCol: '#151515', shirt: '#ffb300', small: true },
    spokes: { skin: '#efc59c', hair: 'sidepart', hairCol: '#111', tie: '#b71c1c', suit: '#2f2f35', glasses: 'rect' },
    juror1: { skin: '#f6c9a3', hair: 'long', hairCol: '#e6c25a', shirt: '#ef5350' },
    juror2: { skin: '#8a5a3a', hair: 'buzz', hairCol: '#111', shirt: '#5c6bc0' },
    juror3: { skin: '#d9a477', hair: 'bun', hairCol: '#5a3a22', shirt: '#26a69a', glasses: 'round' },
    juror4: { skin: '#efc19b', hair: 'bald', hairCol: '#777', shirt: '#ffa726', mustache: '#777' },
    juror5: { skin: '#c58c5c', hair: 'curly', hairCol: '#1d1410', shirt: '#ab47bc' },
    juror6: { skin: '#f6c9a3', hair: 'sidepart', hairCol: '#a0522d', shirt: '#9ccc65' },
    student: { skin: '#f0c49e', hair: 'spiky', hairCol: '#5a3a22', shirt: '#ff7043' },
    guard2: { skin: '#a8724a', hair: 'cap', hairCol: '#22324a', shirt: '#31415e', text: 'SECURITY', textCol: '#fff', textSize: 15 },
    shadow: { skin: '#3a3a3a', hair: 'flat', hairCol: '#111', sunglasses: true, shirt: '#222' },
    guard3: { skin: '#f0c49e', hair: 'cap', hairCol: '#22324a', shirt: '#31415e', text: 'SECURITY', textCol: '#fff', textSize: 15 },
    engineer: { skin: '#d9a477', hair: 'curly', hairCol: '#2b1a10', shirt: '#80cbc4', glasses: 'round', badge: true },
    engineer2: { skin: '#f6c9a3', hair: 'long', hairCol: '#c0392b', shirt: '#ffcc80', badge: true },
    engineer3: { skin: '#8a5a3a', hair: 'buzz', hairCol: '#111', shirt: '#b39ddb', badge: true },
  };

  // pose: arm hand targets relative to shoulder (x right, y down), in figure units; legs: 'stand' | 'walk' | 'sit' | 'run'
  const POSE = {
    idle: { L: [-38, 112], R: [38, 112] },
    wave: { L: [-38, 112], R: [70, -80], wave: 'R' },
    point: { L: [-38, 112], R: [130, -10] },
    pointL: { L: [-130, -10], R: [38, 112] },
    pointUp: { L: [-38, 112], R: [80, -90] },
    shrug: { L: [-80, -30], R: [80, -30] },
    armsUp: { L: [-70, -110], R: [70, -110] },
    hips: { L: [-55, 70, 'out'], R: [55, 70, 'out'] },
    hold: { L: [-30, 60], R: [30, 60] },
    holdOut: { L: [-20, 40], R: [95, 30] },
    holdUp: { L: [-60, -40], R: [60, -40] },
    think: { L: [-38, 112], R: [12, -60, 'out'] },
    type: { L: [40, 70], R: [85, 70] },
    phone: { L: [-38, 112], R: [30, -62, 'out'] },
    present: { L: [-38, 112], R: [120, 30] },
    gavel: { L: [-38, 112], R: [100, -60] },
    gavelDown: { L: [-38, 112], R: [120, 50] },
    cover: { L: [-20, -60, 'out'], R: [20, -60, 'out'] },
    run: { L: [-70, 40], R: [70, -20] },
    shake: { L: [-38, 112], R: [110, 40] },
    salute: { L: [-38, 112], R: [30, -85, 'out'] },
    cross: { L: [40, 40], R: [-40, 40] },
    present2: { L: [-110, 20], R: [110, 20] },
    stop: { L: [-38, 112], R: [105, -35] },
  };
  const FACE = {
    neutral: { mouth: 'smile' }, happy: { mouth: 'grin' }, sad: { mouth: 'frown', brows: 'sad' }, surprise: { mouth: 'O', brows: 'up', eyes: 'big' },
    angry: { mouth: 'frown', brows: 'angry' }, worried: { mouth: 'wavy', brows: 'sad' }, smug: { mouth: 'smirk', brows: 'one' }, flat: { mouth: 'flat' },
    scared: { mouth: 'grimace', brows: 'sad', eyes: 'big' }, sneaky: { mouth: 'smirk', eyes: 'side', brows: 'angry' }, shout: { mouth: 'shout', brows: 'angry' },
    nervous: { mouth: 'grimace', brows: 'sad', sweat: true }, laugh: { mouth: 'grin', eyes: 'closed' }, think: { mouth: 'flat', brows: 'one', eyes: 'up' },
  };

  function ik(sh, tgt, l1, l2, bendOut = 1) {
    let dx = tgt[0] - sh[0], dy = tgt[1] - sh[1]; let d = Math.hypot(dx, dy);
    d = clamp(d, 8, l1 + l2 - 1);
    const a = Math.atan2(dy, dx); const c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    const e = [sh[0] + l1 * Math.cos(a + c * bendOut), sh[1] + l1 * Math.sin(a + c * bendOut)];
    const h = [sh[0] + d * Math.cos(a), sh[1] + d * Math.sin(a)];
    return [e, h];
  }

  function drawHair(ctx, c, r, seed) {
    const col = c.hairCol;
    const capPts = (top = 1.12, side = 0.25) => { const p = []; for (let i = 0; i <= 14; i++) { const a = Math.PI + i / 14 * Math.PI; p.push([Math.cos(a) * r * 1.04, Math.sin(a) * r * top - (i % 2 ? 0 : 0)]); } p.push([r * 1.0, -r * side]); p.push([-r * 1.0, -r * side]); return p; };
    switch (c.hair) {
      case 'messy': {
        hPoly(ctx, capPts(1.14, 0.18), { fillc: col, line: 4, seed, amp: 2 });
        for (let i = 0; i < 6; i++) { const a = Math.PI * (1.12 + i * 0.15); hLine(ctx, [[Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95], [Math.cos(a) * r * 1.16 + 4, Math.sin(a) * r * 1.16 - 3]], { line: 7, col, seed: seed + i }); }
        break; }
      case 'spiky': for (let i = 0; i < 12; i++) { const a = Math.PI * (1.08 + i * 0.075); hLine(ctx, [[Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.85], [Math.cos(a) * r * 1.22 + (i % 3 - 1) * 5, Math.sin(a) * r * 1.22 - 5]], { line: 6.5, col, seed: seed + i * 3 }); } break;
      case 'curly': for (let i = 0; i < 11; i++) { const a = Math.PI * (0.95 + i * 0.11); hEllipse(ctx, Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.0, r * 0.3, r * 0.28, { fillc: col, line: 3.5, seed: seed + i }); } break;
      case 'bald': hLine(ctx, [[-r * 0.98, -r * 0.1], [-r * 0.9, r * 0.25]], { line: 6, col, seed }); hLine(ctx, [[r * 0.98, -r * 0.1], [r * 0.9, r * 0.25]], { line: 6, col, seed: seed + 2 }); break;
      case 'sides': hPoly(ctx, [[-r * 1.02, -r * 0.35], [-r * 0.8, -r * 0.55], [-r * 0.7, r * 0.2], [-r * 1.0, r * 0.15]], { fillc: col, line: 3.5, seed }); hPoly(ctx, [[r * 1.02, -r * 0.35], [r * 0.8, -r * 0.55], [r * 0.7, r * 0.2], [r * 1.0, r * 0.15]], { fillc: col, line: 3.5, seed: seed + 1 }); break;
      case 'sidepart': hPoly(ctx, capPts(1.1, 0.3), { fillc: col, line: 4, seed }); hLine(ctx, [[-r * 0.35, -r * 1.05], [-r * 0.2, -r * 0.6]], { line: 3, col: '#00000055', seed }); break;
      case 'slick': hPoly(ctx, capPts(1.08, 0.4), { fillc: col, line: 4, seed }); hLine(ctx, [[-r * 0.6, -r * 0.75], [r * 0.6, -r * 0.85]], { line: 2.5, col: '#ffffff55', seed }); break;
      case 'flat': hPoly(ctx, [[-r * 0.98, -r * 0.25], [-r * 0.9, -r * 1.12], [r * 0.9, -r * 1.12], [r * 0.98, -r * 0.25]], { fillc: col, line: 4, seed }); break;
      case 'buzz': hPoly(ctx, capPts(1.04, 0.45), { fillc: col, line: 3.5, seed }); break;
      case 'white': for (let i = 0; i < 8; i++) { const a = Math.PI * (1.0 + i * 0.14); hEllipse(ctx, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.32, r * 0.24, { fillc: col, line: 3, seed: seed + i }); } break;
      case 'bun': hPoly(ctx, capPts(1.1, 0.2), { fillc: col, line: 4, seed }); hEllipse(ctx, 0, -r * 1.28, r * 0.38, r * 0.3, { fillc: col, line: 4, seed: seed + 3 }); break;
      case 'long': hPoly(ctx, [...capPts(1.12, -0.6).slice(0, 15), [r * 1.15, r * 0.9], [r * 0.82, r * 0.9], [r * 0.8, -r * 0.4], [-r * 0.8, -r * 0.4], [-r * 0.82, r * 0.9], [-r * 1.15, r * 0.9]], { fillc: col, line: 4, seed, amp: 1.2 }); break;
      case 'pigtails': hPoly(ctx, capPts(1.1, 0.25), { fillc: col, line: 4, seed }); hEllipse(ctx, -r * 1.25, -r * 0.1, r * 0.3, r * 0.42, { fillc: col, line: 4, seed: seed + 1 }); hEllipse(ctx, r * 1.25, -r * 0.1, r * 0.3, r * 0.42, { fillc: col, line: 4, seed: seed + 2 }); break;
      case 'cap': hPoly(ctx, capPts(1.08, 0.3), { fillc: col, line: 4, seed }); hPoly(ctx, [[r * 0.2, -r * 0.38], [r * 1.5, -r * 0.3], [r * 1.45, -r * 0.18], [r * 0.2, -r * 0.2]], { fillc: col, line: 4, seed: seed + 5 }); break;
    }
  }

  function drawFace(ctx, c, r, face, t, seed, flip) {
    const f = FACE[face] || FACE.neutral;
    const ex = 0.33 * r, ey = -0.08 * r;
    const blink = ((t + rnd(seed) * 4) % (3.6 + rnd(seed + 1))) < 0.1;
    // eyes
    for (const sx of [-1, 1]) {
      const x = sx * ex;
      if (c.sunglasses) continue;
      if (f.eyes === 'closed' || blink) { hLine(ctx, [[x - 8, ey], [x + 8, ey]], { line: 4, seed: seed + sx }); continue; }
      if (f.eyes === 'big') { hEllipse(ctx, x, ey, 11, 13, { fillc: '#fff', line: 3.5, seed: seed + sx }); ctx.beginPath(); ctx.arc(x, ey + 2, 5, 0, 7); fill(ctx, INK); continue; }
      const off = f.eyes === 'side' ? 5 : 0, offy = f.eyes === 'up' ? -4 : 0;
      ctx.beginPath(); ctx.ellipse(x + off, ey + offy, 5.6, 6.8, 0, 0, 7); fill(ctx, INK);
    }
    // brows
    const by = ey - 17;
    if (f.brows === 'angry') { hLine(ctx, [[-ex - 12, by - 6], [-ex + 10, by + 3]], { line: 4.5, seed }); hLine(ctx, [[ex + 12, by - 6], [ex - 10, by + 3]], { line: 4.5, seed: seed + 1 }); }
    else if (f.brows === 'sad') { hLine(ctx, [[-ex - 12, by + 3], [-ex + 10, by - 6]], { line: 4.5, seed }); hLine(ctx, [[ex + 12, by + 3], [ex - 10, by - 6]], { line: 4.5, seed: seed + 1 }); }
    else if (f.brows === 'up') { hLine(ctx, [[-ex - 11, by - 8], [-ex + 10, by - 10]], { line: 4.5, seed }); hLine(ctx, [[ex - 10, by - 10], [ex + 11, by - 8]], { line: 4.5, seed: seed + 1 }); }
    else if (f.brows === 'one') { hLine(ctx, [[ex - 10, by - 9], [ex + 11, by - 6]], { line: 4.5, seed: seed + 1 }); }
    // glasses
    if (c.glasses && c.glasses !== 'none') {
      ctx.lineWidth = 3.5; ctx.strokeStyle = INK;
      for (const sx of [-1, 1]) { ctx.beginPath(); if (c.glasses === 'rect') ctx.roundRect(sx * ex - 15, ey - 11, 30, 22, 4); else if (c.glasses === 'cat') { ctx.ellipse(sx * ex, ey, 16, 11, sx * -0.2, 0, 7); } else ctx.arc(sx * ex, ey, 14, 0, 7); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-ex + 15, ey - 2); ctx.lineTo(ex - 15, ey - 2); ctx.stroke();
      if (c.glasses === 'cat') { ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2; }
    }
    if (c.sunglasses) { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sx * ex - 17, ey - 10, 34, 19, 7); fill(ctx, '#111'); } hLine(ctx, [[-ex, ey - 3], [ex, ey - 3]], { line: 4, seed }); }
    // mouth
    const my = 0.42 * r;
    ctx.lineWidth = 4.2; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    switch (f.mouth) {
      case 'smile': ctx.beginPath(); ctx.moveTo(-r * 0.28, my - 4); ctx.quadraticCurveTo(0, my + 12, r * 0.28, my - 4); ctx.stroke(); break;
      case 'grin': ctx.beginPath(); ctx.moveTo(-r * 0.34, my - 6); ctx.quadraticCurveTo(0, my + 30, r * 0.34, my - 6); ctx.closePath(); fill(ctx, '#7a1f1f'); ctx.stroke(); break;
      case 'frown': ctx.beginPath(); ctx.moveTo(-r * 0.26, my + 8); ctx.quadraticCurveTo(0, my - 10, r * 0.26, my + 8); ctx.stroke(); break;
      case 'O': ctx.beginPath(); ctx.ellipse(0, my + 4, 10, 13, 0, 0, 7); fill(ctx, '#7a1f1f'); ctx.stroke(); break;
      case 'flat': ctx.beginPath(); ctx.moveTo(-r * 0.22, my + 2); ctx.lineTo(r * 0.22, my + 1); ctx.stroke(); break;
      case 'wavy': ctx.beginPath(); for (let i = 0; i <= 12; i++) { const x = -r * 0.25 + i * r * 0.5 / 12, y = my + Math.sin(i / 12 * Math.PI * 3) * 3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); break;
      case 'smirk': ctx.beginPath(); ctx.moveTo(-r * 0.22, my + 2); ctx.quadraticCurveTo(r * 0.05, my + 8, r * 0.3, my - 8); ctx.stroke(); break;
      case 'grimace': ctx.beginPath(); ctx.roundRect(-r * 0.3, my - 6, r * 0.6, 16, 5); fill(ctx, '#fff'); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * 0.3, my + 2); ctx.lineTo(r * 0.3, my + 2); ctx.lineWidth = 2; ctx.stroke(); break;
      case 'shout': ctx.beginPath(); ctx.ellipse(0, my + 6, 15, 12, 0, 0, 7); fill(ctx, '#7a1f1f'); ctx.stroke(); break;
    }
    if (c.mustache) { ctx.beginPath(); ctx.moveTo(-r * 0.3, my - 6); ctx.quadraticCurveTo(0, my - 20, r * 0.3, my - 6); ctx.quadraticCurveTo(0, my - 10, -r * 0.3, my - 6); fill(ctx, c.mustache); }
    if (f.sweat) { ctx.save(); ctx.translate(r * 0.85, -r * 0.4 + (t * 25) % 18); ctx.beginPath(); ctx.moveTo(0, -12); ctx.quadraticCurveTo(9, 4, 0, 8); ctx.quadraticCurveTo(-9, 4, 0, -12); fill(ctx, '#7fd0ff'); ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
  }

  // o: {who, x, y(feet), s, pose, face, flip, legs:'stand'|'walk'|'run'|'sit', t0 (for walk phase), seed}
  function draw(ctx, t, o) {
    const c = CHAR[o.who] || CHAR.ding;
    const seed = o.seed || strSeed(o.who || 'x');
    const s = (o.s || 1) * (c.small ? 0.62 : 1);
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * (o.flip ? -1 : 1), s); if (o.rot) ctx.rotate(o.rot);
    const legH = 150, bodyH = 165, r = 60;
    const bob = (o.legs === 'walk' || o.legs === 'run') ? Math.abs(Math.sin(t * (o.legs === 'run' ? 14 : 9))) * -8 : Math.sin(t * 2 + seed) * 1.5;
    const hip = [0, -legH + bob], neck = [0, -legH - bodyH + bob], sh = [0, -legH - bodyH + 26 + bob];
    const head = [0, neck[1] - r + 8];
    const LW = 7, col = INK;
    // legs
    let fL = [-34, 0], fR = [34, 0], kL = [-20, -legH / 2], kR = [20, -legH / 2];
    if (o.legs === 'walk' || o.legs === 'run') { const ph = t * (o.legs === 'run' ? 14 : 9); const amp = o.legs === 'run' ? 55 : 34; fL = [Math.sin(ph) * amp, -Math.max(0, Math.cos(ph)) * 14]; fR = [-Math.sin(ph) * amp, -Math.max(0, -Math.cos(ph)) * 14]; kL = [fL[0] * 0.5 + 8, -legH / 2]; kR = [fR[0] * 0.5 + 8, -legH / 2]; }
    if (o.legs === 'sit') { fL = [60, -10]; fR = [80, -10]; kL = [70, -legH + 10]; kR = [90, -legH + 10]; }
    if (c.robe) {
      hPoly(ctx, [[-28, sh[1] - 6], [28, sh[1] - 6], [62, -12], [-62, -12]], { fillc: '#1b1b1f', line: 5, seed });
      hLine(ctx, [[-22, -12], [-26, 0]], { line: LW, seed }); hLine(ctx, [[22, -12], [26, 0]], { line: LW, seed: seed + 1 });
    } else {
      hLine(ctx, [hip, kL, fL], { line: LW, seed: seed + 11 }); hLine(ctx, [hip, kR, fR], { line: LW, seed: seed + 12 });
      // shoes
      hLine(ctx, [fL, [fL[0] - 16, fL[1]]], { line: LW + 1, seed }); hLine(ctx, [fR, [fR[0] + 16, fR[1]]], { line: LW + 1, seed: seed + 2 });
      // body
      if (c.suit || c.shirt) {
        const sc = c.suit || c.shirt;
        hPoly(ctx, [[-30, sh[1] - 4], [30, sh[1] - 4], [26, hip[1] + 6], [-26, hip[1] + 6]], { fillc: sc, line: 5, seed: seed + 4, amp: 1.5 });
        if (c.text) { ctx.save(); if (o.flip) ctx.scale(-1, 1); hText(ctx, c.text, 0, (sh[1] + hip[1]) / 2 - 10, { size: c.textSize || 24, col: c.textCol, font: FONT_CAP, weight: 900 }); ctx.restore(); }
      } else hLine(ctx, [neck, hip], { line: LW, seed: seed + 13 });
      if (c.tie) { hPoly(ctx, [[-6, neck[1] + 4], [6, neck[1] + 4], [10, neck[1] + 70], [0, neck[1] + 84], [-10, neck[1] + 70]], { fillc: c.tie, line: 3.5, seed: seed + 5 }); }
      if (c.suit) { hLine(ctx, [[-10, neck[1] + 4], [-22, neck[1] + 46]], { line: 3, col: '#00000066', seed }); hLine(ctx, [[10, neck[1] + 4], [22, neck[1] + 46]], { line: 3, col: '#00000066', seed: seed + 1 }); }
    }
    // arms
    const P = typeof o.pose === 'object' ? o.pose : (POSE[o.pose || 'idle'] || POSE.idle);
    const sl = [-6, sh[1]], sr = [6, sh[1]];
    for (const [side, sp, sgn] of [['L', sl, 1], ['R', sr, -1]]) {
      let tg = P[side]; let tx = tg[0], ty = tg[1];
      if (P.wave === side) tx += Math.sin(t * 10) * 18;
      const [e, h] = ik(sp, [sp[0] + tx, sp[1] + ty], 72, 66, tg[2] === 'out' ? -sgn : sgn);
      hLine(ctx, [sp, e, h], { line: LW, seed: seed + (side === 'L' ? 21 : 22) });
      // little mitten hand
      ctx.beginPath(); ctx.arc(h[0], h[1], 6.5, 0, 7); fill(ctx, INK);
      if (side === 'R') o._hand = h; else o._handL = h;
    }
    if (c.robe) { hLine(ctx, [[-14, neck[1] + 2], [0, neck[1] + 22], [14, neck[1] + 2]], { line: 3.5, col: '#fff', seed }); }
    if (c.badge) {
      hLine(ctx, [[-14, neck[1]], [0, neck[1] + 58], [14, neck[1]]], { line: 3, col: '#1a73e8', seed: seed + 7 });
      hRound(ctx, -14, neck[1] + 56, 28, 36, 4, { fillc: '#fff', line: 3, seed: seed + 8 });
      ctx.fillStyle = '#4285f4'; ctx.fillRect(-10, neck[1] + 62, 7, 7); ctx.fillStyle = '#ea4335'; ctx.fillRect(-2, neck[1] + 62, 7, 7); ctx.fillStyle = '#fbbc05'; ctx.fillRect(-10, neck[1] + 71, 7, 7); ctx.fillStyle = '#34a853'; ctx.fillRect(-2, neck[1] + 71, 7, 7);
    }
    // held item in right hand
    if (o.held && o._hand) { ctx.save(); ctx.translate(o._hand[0], o._hand[1]); const hs = o.heldScale ?? 0.55; ctx.scale((o.flip ? -1 : 1) * hs, hs); Props.draw(ctx, o.held, t, o.heldOpts || {}); ctx.restore(); }
    // head
    ctx.save(); ctx.translate(head[0], head[1]); if (o.headTilt) ctx.rotate(o.headTilt);
    if (c.hair === 'long') drawHair(ctx, c, r, seed); // long hair goes behind
    hEllipse(ctx, 0, 0, r, r * 1.02, { fillc: c.skin, line: 5.5, seed: seed + 30, amp: 1.6 });
    if (c.beard) { ctx.beginPath(); ctx.moveTo(-r * 0.85, r * 0.15); ctx.quadraticCurveTo(0, r * 1.45, r * 0.85, r * 0.15); ctx.quadraticCurveTo(0, r * 0.75, -r * 0.85, r * 0.15); fill(ctx, c.beard); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    if (c.earrings) { ctx.beginPath(); ctx.arc(-r * 0.98, r * 0.25, 5, 0, 7); ctx.arc(r * 0.98, r * 0.25, 5, 0, 7); fill(ctx, '#f1c40f'); }
    if (c.hair !== 'long') drawHair(ctx, c, r, seed);
    ctx.save(); if (o.flip) ctx.scale(1, 1);
    drawFace(ctx, c, r, o.faceFn ? o.faceFn(t) : (o.face || 'neutral'), t, seed, o.flip);
    ctx.restore();
    ctx.restore();
    ctx.restore();
  }
  return { draw, CHAR, POSE, FACE };
})();
