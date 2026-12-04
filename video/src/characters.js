// 2D character rig drawn with Canvas2D.
// Body style follows the reference videos: big round head, small dot eyes,
// a simple torso, tube arms with round hands, straight legs.
// Lines are stable (no boiling / jitter) on purpose.
(function (G) {
  'use strict';
  const OUT = '#1c1d2c';
  const TAU = Math.PI * 2;
  const rad = (d) => (d * Math.PI) / 180;

  // ---------- colour helpers ----------
  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }
  function shade(hex, amt) {
    // amt > 0 lighten, < 0 darken
    const [r, g, b] = hexToRgb(hex);
    if (amt >= 0) return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
    return rgbToHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  }
  G.shade = shade;

  // deterministic noise
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  // ---------- geometry constants (character space, feet at y = 0, height ~1000) ----------
  const HEAD_Y = -860, HEAD_R = 132;
  const SHOULDER_Y = -688, HIP_Y = -420;
  const UPPER = 150, FORE = 138, HAND_R = 25;

  // ---------- shape helpers ----------
  function rr(ctx, x, y, w, h, r) {
    if (h < 0) { y += h; h = -h; }
    if (w < 0) { x += w; w = -w; }
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function fillStroke(ctx, fill, lw) {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = OUT;
    ctx.stroke();
  }
  // soft painterly shading: gradient from light top-left to darker bottom-right
  function grad(ctx, x0, y0, x1, y1, base, l = 0.12, d = -0.14) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, shade(base, l));
    g.addColorStop(0.55, base);
    g.addColorStop(1, shade(base, d));
    return g;
  }
  // smooth closed curve through points (Catmull-Rom -> Bezier)
  function smoothPath(ctx, pts, closed = true, tension = 0.5) {
    const n = pts.length;
    ctx.moveTo(pts[0][0], pts[0][1]);
    const N = closed ? n : n - 1;
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const q0 = !closed && i === 0 ? p1 : p0;
      const q3 = !closed && i === N - 1 ? p2 : p3;
      const t = tension / 3;
      ctx.bezierCurveTo(
        p1[0] + (p2[0] - q0[0]) * t, p1[1] + (p2[1] - q0[1]) * t,
        p2[0] - (q3[0] - p1[0]) * t, p2[1] - (q3[1] - p1[1]) * t,
        p2[0], p2[1]
      );
    }
    if (closed) ctx.closePath();
  }

  // ---------- arm poses (absolute angles, 0 = down, 90 = outward, 180 = up, -90 = across body) ----------
  const ARM = {
    down: { u: 8, f: 4 },
    relaxed: { u: 12, f: 2 },
    hip: { u: 42, f: -70 },
    wave: { u: 120, f: 165 },
    waveB: { u: 118, f: 195 },
    point: { u: 85, f: 92 },
    pointUp: { u: 60, f: 160 },
    shrug: { u: 38, f: 105 },
    open: { u: 55, f: 70 },
    hugOpen: { u: 75, f: 55 },
    hugWrap: { u: 70, f: -40 },
    phone: { u: 118, f: 222 },
    face: { u: 30, f: 200 }, // hand to face (facepalm)
    chin: { u: 18, f: 196 }, // hand on chin / cheek
    scratch: { u: 130, f: 230 }, // scratching back of head
    cross: { u: 18, f: -95 }, // folded arms
    hold: { u: 22, f: -40 }, // holding something at waist in front
    holdUp: { u: 25, f: -130 }, // holding something at chest
    fist: { u: 120, f: 175 },
    present: { u: 30, f: 80 },
    guitarNeck: { u: 50, f: -50 },
    guitarStrum: { u: 15, f: -60 },
    controller: { u: 20, f: -120 },
    behind: { u: -8, f: -15 },
  };
  G.ARM = ARM;

  function armJoint(side, sx, sy, a) {
    const u = rad(a.u), f = rad(a.f);
    const ex = sx + side * Math.sin(u) * UPPER;
    const ey = sy + Math.cos(u) * UPPER;
    const hx = ex + side * Math.sin(f) * FORE;
    const hy = ey + Math.cos(f) * FORE;
    return { ex, ey, hx, hy };
  }

  // ---------- default characters ----------
  const CAST = {
    // The user's main character: blonde spiky hair, red open hoodie, white tee,
    // white star, headphones around the neck, red cargo pants, red/white sneakers.
    you: {
      skin: '#fde7d2', hair: { style: 'spiky', color: '#f4cd62' },
      top: { type: 'hoodieOpen', color: '#cf1b22', inner: '#ffffff', star: true }, headphones: true,
      legs: { type: 'cargo', color: '#c9181f' }, shoes: { color: '#cf1b22', sole: '#ffffff' },
      eye: 'oval', brow: '#b88a2c',
    },
    ava: {
      skin: '#fbe5d3', hair: { style: 'long', color: '#7b4a2e' },
      top: { type: 'cardigan', color: '#f2a7b8', inner: '#fffaf0' },
      legs: { type: 'jeans', color: '#8fb3d9' }, shoes: { color: '#ffffff', sole: '#e7e7e7' },
      eye: 'lash', brow: '#5a3320', cheeks: true,
    },
    ivy: {
      skin: '#fbe5d3', hair: { style: 'long', color: '#7b4a2e' },
      top: { type: 'jacket', color: '#2b2b33', inner: '#5a5f6e', print: 'bolt' },
      legs: { type: 'ripped', color: '#3c4a66' }, shoes: { color: '#1e1e24', sole: '#f2f2f2', boots: true },
      eye: 'lash', brow: '#5a3320', earring: true,
    },
    ethan: {
      skin: '#b57a52', hair: { style: 'curly', color: '#26201c' },
      top: { type: 'hoodie', color: '#3f9a55' }, glasses: true,
      legs: { type: 'pants', color: '#2f3447' }, shoes: { color: '#ffffff', sole: '#dddddd' },
      eye: 'dot', brow: '#1d1814',
    },
  };
  G.CAST = CAST;

  // generic extras (airport crowd, staff, etc.)
  function extra(seed) {
    const skins = ['#fde7d2', '#f6d2b8', '#d9a47c', '#b57a52', '#8a5a3b', '#fbe9dc'];
    const hairs = ['#2a2220', '#5b3a26', '#a8743f', '#e2c06a', '#7b2f1e', '#3b3b3b', '#8f8f8f'];
    const tops = ['#3d74c9', '#e0812f', '#5aa36a', '#c9474b', '#7a5bb5', '#e8c547', '#4fb3b3', '#f0f0f0', '#333a48'];
    const legs = ['#2f3447', '#4a5f86', '#7a6a55', '#1f1f24', '#8fb3d9'];
    const styles = ['short', 'short', 'bob', 'ponytail', 'buzz', 'bun', 'long2', 'curly'];
    const h = (k) => hash(seed * 13.7 + k);
    const pick = (arr, k) => arr[Math.floor(h(k) * arr.length) % arr.length];
    const style = pick(styles, 1);
    return {
      skin: pick(skins, 2), hair: { style, color: pick(hairs, 3) },
      top: { type: h(4) > 0.5 ? 'tee' : 'hoodie', color: pick(tops, 5) },
      legs: { type: h(6) > 0.7 ? 'skirt' : 'pants', color: pick(legs, 7) },
      shoes: { color: h(8) > 0.5 ? '#ffffff' : '#2b2b2b', sole: '#e9e9e9' },
      eye: style === 'long2' || style === 'ponytail' || style === 'bun' ? 'lash' : 'dot',
      brow: '#3a2a20', glasses: h(9) > 0.8,
    };
  }
  G.extraChar = extra;

  // ======================================================================
  // DRAW
  // pose = { x, y, s, face (-1..1 turn), back, lean, tilt, armL, armR, expr, talk,
  //          walk (phase or null), sit, hold:{l,r}, fx:[], t, id, blinkOff }
  // armL is the arm on the viewer's left.
  // ======================================================================
  function drawCharacter(ctx, spec, pose) {
    if (typeof spec === 'string') spec = CAST[spec];
    const t = pose.t || 0;
    const seed = pose.seed || 1;
    ctx.save();
    ctx.translate(pose.x, pose.y);
    const s = pose.s || 1;
    ctx.scale(pose.flip ? -s : s, s);
    const lw = pose.lw || 6.5;

    // idle motion
    const breathe = Math.sin(t * 2.1 + seed) * 0.5 + 0.5;
    let bob = 0, legPhase = null;
    if (pose.walk != null) {
      legPhase = pose.walk;
      bob = -Math.abs(Math.sin(legPhase)) * 14;
    }
    const sitting = !!pose.sit;
    const seatU = ((typeof pose.sit === 'number' ? pose.sit : 0.46) / 1.65) * 1000;
    const yOff = sitting ? -HIP_Y - seatU : 0;
    ctx.rotate(rad(pose.lean || 0) * 0.5);
    ctx.translate(0, bob + yOff);

    const face = Math.max(-1, Math.min(1, pose.face || 0));
    const back = !!pose.back;
    const armL = typeof pose.armL === 'string' ? ARM[pose.armL] : (pose.armL || ARM.down);
    const armR = typeof pose.armR === 'string' ? ARM[pose.armR] : (pose.armR || ARM.down);

    const torsoW = 210 * (1 - Math.abs(face) * 0.12);
    const shX = torsoW / 2 - 10;
    const sy = SHOULDER_Y - breathe * 3;

    // arm swing when walking
    let aL = armL, aR = armR;
    if (legPhase != null && pose.armL == null && pose.armR == null) {
      aL = { u: 8 + Math.sin(legPhase) * 14, f: 6 + Math.sin(legPhase) * 10 };
      aR = { u: 8 - Math.sin(legPhase) * 14, f: 6 - Math.sin(legPhase) * 10 };
    }
    const jL = armJoint(-1, -shX, sy + 12, aL);
    const jR = armJoint(1, shX, sy + 12, aR);

    // long hair behind body
    if (!back) drawHairBack(ctx, spec, face, lw, t, seed);

    // far arm behind torso when turned
    const farSide = face > 0.25 ? -1 : face < -0.25 ? 1 : 0;
    if (back) {
      drawArm(ctx, spec, -1, -shX, sy + 12, jL, lw, pose.hold && pose.hold.l, t);
      drawArm(ctx, spec, 1, shX, sy + 12, jR, lw, pose.hold && pose.hold.r, t);
    } else if (farSide === -1) drawArm(ctx, spec, -1, -shX, sy + 12, jL, lw, pose.hold && pose.hold.l, t);
    else if (farSide === 1) drawArm(ctx, spec, 1, shX, sy + 12, jR, lw, pose.hold && pose.hold.r, t);

    drawLegs(ctx, spec, legPhase, sitting, face, lw, back, -yOff);
    drawTorso(ctx, spec, torsoW, sy, face, lw, back, breathe);
    if (sitting && !back && lowSeat(-yOff)) drawCross(ctx, spec, face, lw);
    else if (sitting && !back && sitFront(face, back)) drawLap(ctx, spec, face, lw);
    if (back) {
      drawHead(ctx, spec, pose, face, lw, t, seed, true);
    } else {
      if (spec.headphones) drawHeadphones(ctx, sy, face, lw);
      if (farSide !== -1) drawArm(ctx, spec, -1, -shX, sy + 12, jL, lw, pose.hold && pose.hold.l, t);
      if (farSide !== 1) drawArm(ctx, spec, 1, shX, sy + 12, jR, lw, pose.hold && pose.hold.r, t);
      drawHead(ctx, spec, pose, face, lw, t, seed, false);
      // hands that go in front of the face (phone, facepalm) drawn again on top
      for (const [side, j, a, h] of [[-1, jL, aL, pose.hold && pose.hold.l], [1, jR, aR, pose.hold && pose.hold.r]]) {
        if (j.hy < HEAD_Y + HEAD_R * 0.9 && Math.abs(j.hx) < HEAD_R * 1.35 && a !== ARM.scratch) {
          drawArm(ctx, spec, side, side * shX, sy + 12, j, lw, h, t, true);
        }
      }
    }
    ctx.restore();
  }
  G.drawCharacter = drawCharacter;

  // ---------- legs ----------
  function drawLegs(ctx, spec, phase, sitting, face, lw, back, floorY) {
    const L = spec.legs || { type: 'pants', color: '#333' };
    const hipW = 92;
    const shoe = spec.shoes || { color: '#fff', sole: '#ddd' };
    if (sitting) { drawSitLegs(ctx, spec, L, shoe, face, lw, back, floorY); return; }
    for (const side of [-1, 1]) {
      let swing = 0;
      if (phase != null) swing = Math.sin(phase) * side * 18;
      const hx = side * hipW * 0.55 + face * 12;
      const top = HIP_Y + 10;
      const footX = hx + swing;
      const w = L.type === 'cargo' ? 86 : L.type === 'skirt' ? 34 : 70;
      const bw = L.type === 'cargo' ? 96 : L.type === 'skirt' ? 30 : 70;
      ctx.beginPath();
      if (L.type === 'skirt') {
        // bare legs (skin) under skirt
        ctx.moveTo(hx - w / 2, top);
        ctx.lineTo(footX - bw / 2, -40);
        ctx.lineTo(footX + bw / 2, -40);
        ctx.lineTo(hx + w / 2, top);
        ctx.closePath();
        fillStroke(ctx, spec.skin, lw);
      } else {
        ctx.moveTo(hx - w / 2, top - 20);
        ctx.lineTo(footX - bw / 2, -36);
        ctx.quadraticCurveTo(footX, -28, footX + bw / 2, -36);
        ctx.lineTo(hx + w / 2, top - 20);
        ctx.closePath();
        fillStroke(ctx, grad(ctx, hx - w, top, hx + w, -40, L.color, 0.1, -0.16), lw);
        // details
        ctx.lineWidth = lw * 0.6;
        ctx.strokeStyle = shade(L.color, -0.35);
        if (L.type === 'cargo') {
          // side pocket
          const px = hx + side * 18 + swing * 0.4;
          ctx.beginPath();
          rr(ctx, px - 26, -300, 52, 86, 8);
          ctx.fillStyle = shade(L.color, 0.06);
          ctx.fill();
          ctx.strokeStyle = OUT;
          ctx.lineWidth = lw * 0.7;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px - 26, -276);
          ctx.lineTo(px + 26, -276);
          ctx.stroke();
          // cuff
          ctx.beginPath();
          ctx.moveTo(footX - bw / 2 + 2, -66);
          ctx.lineTo(footX + bw / 2 - 2, -66);
          ctx.strokeStyle = shade(L.color, -0.3);
          ctx.stroke();
        } else if (L.type === 'ripped') {
          ctx.fillStyle = shade(spec.skin, -0.05);
          ctx.beginPath();
          ctx.ellipse(hx + swing * 0.5, -215, 22, 9, 0, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = '#e8ecf3';
          ctx.lineWidth = lw * 0.5;
          for (let k = -1; k <= 1; k++) {
            ctx.beginPath();
            ctx.moveTo(hx + swing * 0.5 - 20, -215 + k * 5);
            ctx.lineTo(hx + swing * 0.5 + 20, -215 + k * 5);
            ctx.stroke();
          }
        } else if (L.type === 'jeans') {
          ctx.beginPath();
          ctx.moveTo(hx + side * 30, top);
          ctx.lineTo(footX + side * 30, -40);
          ctx.stroke();
        }
      }
      drawShoe(ctx, shoe, footX, 0, side, lw, back);
    }
    // waistband / skirt
    if (!sitting) {
      ctx.beginPath();
      if (L.type === 'skirt') {
        ctx.moveTo(-100 + face * 10, HIP_Y - 30);
        ctx.lineTo(100 + face * 10, HIP_Y - 30);
        ctx.lineTo(125 + face * 10, HIP_Y + 140);
        ctx.lineTo(-125 + face * 10, HIP_Y + 140);
        ctx.closePath();
        fillStroke(ctx, grad(ctx, -120, HIP_Y, 120, HIP_Y + 140, L.color), lw);
      } else {
        rr(ctx, -98 + face * 10, HIP_Y - 40, 196, 60, 14);
        fillStroke(ctx, grad(ctx, -98, HIP_Y - 40, 98, HIP_Y + 20, L.color, 0.08, -0.12), lw);
      }
    }
  }

  // seated legs. Front view: lap + thighs toward camera are drawn after the torso
  // (drawLap); here only the shins and shoes. 3/4 / profile: bent leg, thigh
  // horizontal toward the facing side, shin down to the floor.
  function sitFront(face, back) { return back || Math.abs(face) < 0.15; }
  function capsule(ctx, x0, y0, x1, y1, r, fill, lw) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.strokeStyle = OUT; ctx.lineWidth = r * 2 + lw; ctx.stroke();
    ctx.strokeStyle = fill; ctx.lineWidth = r * 2 - lw; ctx.stroke();
    ctx.restore();
  }
  // seat lower than ~0.26 m (floor, car): cross-legged, drawn after the torso
  function lowSeat(floorY) { return floorY - HIP_Y < 160; }
  function drawCross(ctx, spec, face, lw) {
    const L = spec.legs || { type: 'pants', color: '#333' };
    const legC = L.type === 'skirt' ? spec.skin : L.color;
    const shoe = spec.shoes || { color: '#fff', sole: '#ddd' };
    const fx = face * 24;
    for (const side of [1, -1]) {
      const kx = side * 178 + fx, ky = HIP_Y + 46;
      capsule(ctx, side * 46 + fx, HIP_Y - 6, kx, ky, 50, shade(legC, 0.08), lw);
    }
    for (const side of [1, -1]) {
      const kx = side * 178 + fx, ky = HIP_Y + 46;
      const ex = -side * 64 + fx, ey = HIP_Y + 92;
      capsule(ctx, kx, ky, ex, ey, 42, shade(legC, side > 0 ? -0.06 : -0.14), lw);
      ctx.beginPath();
      ctx.ellipse(ex - side * 30, ey + 6, 40, 26, 0, 0, TAU);
      fillStroke(ctx, shoe.color, lw);
    }
    if (L.type === 'skirt') {
      ctx.beginPath();
      ctx.moveTo(-104 + fx, HIP_Y - 46); ctx.lineTo(104 + fx, HIP_Y - 46);
      ctx.lineTo(160 + fx, HIP_Y + 40); ctx.quadraticCurveTo(fx, HIP_Y + 70, -160 + fx, HIP_Y + 40);
      ctx.closePath();
      fillStroke(ctx, grad(ctx, -130, HIP_Y - 46, 130, HIP_Y + 60, L.color), lw);
    } else {
      ctx.beginPath();
      rr(ctx, -106 + fx, HIP_Y - 50, 212, 52, 22);
      fillStroke(ctx, grad(ctx, -106, HIP_Y - 50, 106, HIP_Y, L.color, 0.06, -0.1), lw);
    }
  }
  function drawSitLegs(ctx, spec, L, shoe, face, lw, back, floorY) {
    const legC = L.type === 'skirt' ? spec.skin : L.color;
    if (lowSeat(floorY) && !back) return; // drawCross after the torso
    if (sitFront(face, back)) {
      if (back) {
        ctx.beginPath();
        rr(ctx, -116 + face * 10, HIP_Y - 44, 232, 84, 30);
        fillStroke(ctx, grad(ctx, -116, HIP_Y - 44, 116, HIP_Y + 40, L.color), lw);
        return;
      }
      for (const side of [-1, 1]) {
        const kx = side * 80 + face * 40, ky = HIP_Y + 128;
        ctx.beginPath();
        rr(ctx, kx - 32, ky - 10, 64, floorY - ky - 8, 24);
        fillStroke(ctx, grad(ctx, kx - 32, ky, kx + 32, floorY, shade(legC, -0.3), 0.0, -0.12), lw);
        drawShoe(ctx, shoe, kx + side * 6, floorY, side, lw, false);
      }
      return;
    }
    const d = face > 0 ? 1 : -1, af = Math.abs(face);
    const reach = 150 + 150 * af;
    for (const far of [true, false]) {
      const o = far ? -d * 26 : d * 4;
      const sh = far ? -0.18 : 0;
      const hx = o, hy = HIP_Y - (far ? 4 : 0);
      const kx = d * reach + o, ky = HIP_Y + 26 - (far ? 4 : 0);
      const fx = kx - d * 18;
      // shin
      ctx.beginPath();
      rr(ctx, fx - 34, ky, 68, floorY - ky - 10, 26);
      fillStroke(ctx, grad(ctx, fx - 34, ky, fx + 34, floorY, shade(legC, sh - 0.08), 0.04, -0.16), lw);
      drawShoe(ctx, shoe, fx + d * 16, floorY, d, lw, false);
      // thigh (capsule from hip to knee)
      const r = 50;
      ctx.beginPath();
      ctx.moveTo(hx, hy - r);
      ctx.lineTo(kx - d * 8, ky - r);
      ctx.arc(kx - d * 8, ky, r, -Math.PI / 2, Math.PI / 2, d < 0);
      ctx.lineTo(hx, hy + r);
      ctx.closePath();
      fillStroke(ctx, grad(ctx, 0, hy - r, 0, ky + r, shade(legC, sh), 0.14, -0.12), lw);
      if (L.type === 'skirt' && !far) {
        ctx.beginPath();
        ctx.moveTo(-d * 100, HIP_Y - 40);
        ctx.lineTo(d * (reach * 0.72), ky - r - 8);
        ctx.lineTo(d * (reach * 0.8), ky + r + 14);
        ctx.lineTo(-d * 110, HIP_Y + 60);
        ctx.closePath();
        fillStroke(ctx, grad(ctx, -120, HIP_Y - 40, 120, HIP_Y + 60, L.color), lw);
      }
    }
    if (L.type !== 'skirt') {
      ctx.beginPath();
      rr(ctx, -100 + face * 10, HIP_Y - 44, 200, 84, 30);
      fillStroke(ctx, grad(ctx, -100, HIP_Y - 44, 100, HIP_Y + 40, L.color), lw);
    }
  }
  // front-view seated lap: pelvis + thighs coming toward the camera, knees.
  function drawLap(ctx, spec, face, lw) {
    const L = spec.legs || { type: 'pants', color: '#333' };
    const skirt = L.type === 'skirt';
    const legC = skirt ? spec.skin : L.color;
    const ky = HIP_Y + 128;
    for (const side of [-1, 1]) {
      const hx = side * 50 + face * 12, kx = side * 80 + face * 40;
      // shadow cast by the thigh onto the shin below the knee
      ctx.beginPath();
      ctx.ellipse(kx, ky + 46, 46, 22, 0, 0, TAU);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 52, HIP_Y - 26);
      ctx.lineTo(hx + 52, HIP_Y - 26);
      ctx.lineTo(kx + 66, ky - 6);
      ctx.quadraticCurveTo(kx + 64, ky + 42, kx, ky + 44);
      ctx.quadraticCurveTo(kx - 64, ky + 42, kx - 66, ky - 6);
      ctx.closePath();
      fillStroke(ctx, grad(ctx, 0, HIP_Y - 26, 0, ky + 44, legC, 0.26, -0.06), lw);
      // knee cap highlight
      ctx.beginPath();
      ctx.ellipse(kx, ky + 10, 40, 17, 0, 0, TAU);
      ctx.fillStyle = shade(legC, 0.24);
      ctx.fill();
    }
    if (skirt) {
      ctx.beginPath();
      ctx.moveTo(-104 + face * 10, HIP_Y - 46);
      ctx.lineTo(104 + face * 10, HIP_Y - 46);
      ctx.lineTo(138 + face * 30, HIP_Y + 70);
      ctx.quadraticCurveTo(face * 30, HIP_Y + 96, -138 + face * 30, HIP_Y + 70);
      ctx.closePath();
      fillStroke(ctx, grad(ctx, -130, HIP_Y - 46, 130, HIP_Y + 80, L.color), lw);
    } else {
      // crotch/pelvis band joining the thighs
      ctx.beginPath();
      rr(ctx, -106 + face * 10, HIP_Y - 50, 212, 46, 20);
      fillStroke(ctx, grad(ctx, -106, HIP_Y - 50, 106, HIP_Y, L.color, 0.06, -0.1), lw);
    }
  }

  function drawShoe(ctx, shoe, x, y, side, lw, back) {
    ctx.beginPath();
    if (shoe.boots) {
      rr(ctx, x - 40, y - 76, 80, 80, 22);
    } else {
      ctx.moveTo(x - 38, y - 4);
      ctx.lineTo(x - 36, y - 46);
      ctx.quadraticCurveTo(x, y - 62, x + 36, y - 46);
      ctx.lineTo(x + 40, y - 4);
      ctx.quadraticCurveTo(x, y + 6, x - 38, y - 4);
      ctx.closePath();
    }
    fillStroke(ctx, grad(ctx, x - 40, y - 60, x + 40, y, shoe.color, 0.12, -0.15), lw);
    // sole
    ctx.beginPath();
    rr(ctx, x - 42, y - 18, 84, 22, 9);
    fillStroke(ctx, shoe.sole, lw * 0.8);
    if (!back && !shoe.boots) {
      // white toe cap / laces
      ctx.beginPath();
      ctx.ellipse(x + side * 2, y - 24, 22, 10, 0, Math.PI, TAU);
      ctx.fillStyle = shoe.sole;
      ctx.fill();
      ctx.lineWidth = lw * 0.6;
      ctx.strokeStyle = OUT;
      ctx.stroke();
    }
  }

  // ---------- torso ----------
  function torsoPath(ctx, w, sy, face) {
    const top = sy - 14, bot = HIP_Y - 10;
    const fx = face * 8;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 26 + fx, top);
    ctx.lineTo(w / 2 - 26 + fx, top);
    ctx.quadraticCurveTo(w / 2 + fx, top, w / 2 + 2 + fx, top + 34);
    ctx.lineTo(w / 2 - 4 + fx, bot);
    ctx.quadraticCurveTo(fx, bot + 10, -w / 2 + 4 + fx, bot);
    ctx.lineTo(-w / 2 - 2 + fx, top + 34);
    ctx.quadraticCurveTo(-w / 2 + fx, top, -w / 2 + 26 + fx, top);
    ctx.closePath();
  }

  function drawTorso(ctx, spec, w, sy, face, lw, back, breathe) {
    const T = spec.top || { type: 'tee', color: '#eee' };
    const top = sy - 14, bot = HIP_Y - 10;
    const fx = face * 8;
    // hood behind the neck
    if (T.type === 'hoodieOpen' || T.type === 'hoodie') {
      ctx.beginPath();
      ctx.ellipse(fx * 0.5, top + 6, 92, 34, 0, 0, TAU);
      fillStroke(ctx, shade(T.color, -0.18), lw);
    }
    torsoPath(ctx, w, sy, face);
    fillStroke(ctx, grad(ctx, -w / 2, top, w / 2, bot, T.color, 0.12, -0.16), lw);
    if (back) {
      // seam line + hood on the back
      if (T.type === 'hoodieOpen' || T.type === 'hoodie') {
        ctx.beginPath();
        ctx.moveTo(-70 + fx, top + 4);
        ctx.quadraticCurveTo(fx, top + 120, 70 + fx, top + 4);
        ctx.closePath();
        fillStroke(ctx, shade(T.color, -0.1), lw);
      }
      hem(ctx, T, w, bot, fx, lw);
      return;
    }
    ctx.save();
    torsoPath(ctx, w, sy, face);
    ctx.clip();
    const cx = fx + face * 26;
    if (T.type === 'hoodieOpen' || T.type === 'jacket' || T.type === 'cardigan') {
      // inner shirt strip
      const iw = T.type === 'cardigan' ? 70 : 62;
      ctx.beginPath();
      ctx.moveTo(cx - iw / 2 - 6, top - 2);
      ctx.lineTo(cx + iw / 2 + 6, top - 2);
      ctx.lineTo(cx + iw / 2, bot + 20);
      ctx.lineTo(cx - iw / 2, bot + 20);
      ctx.closePath();
      ctx.fillStyle = grad(ctx, cx - iw, top, cx + iw, bot, T.inner || '#fff', 0.05, -0.08);
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = OUT;
      ctx.stroke();
      if (T.print === 'bolt') {
        ctx.beginPath();
        const bx = cx, by = top + 110;
        ctx.moveTo(bx + 8, by - 34);
        ctx.lineTo(bx - 14, by + 4);
        ctx.lineTo(bx + 2, by + 4);
        ctx.lineTo(bx - 8, by + 36);
        ctx.lineTo(bx + 16, by - 6);
        ctx.lineTo(bx, by - 6);
        ctx.closePath();
        ctx.fillStyle = '#f2d04b';
        ctx.fill();
        ctx.lineWidth = lw * 0.5;
        ctx.stroke();
      }
      if (T.type === 'cardigan') {
        // buttons
        ctx.fillStyle = '#ffffff';
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.arc(cx + iw / 2 + 12, top + 80 + k * 60, 7, 0, TAU);
          ctx.fill();
          ctx.lineWidth = lw * 0.5;
          ctx.stroke();
        }
      }
    }
    if (T.type === 'hoodie') {
      // front pocket + strings
      ctx.beginPath();
      rr(ctx, cx - 70, bot - 110, 140, 80, 26);
      ctx.fillStyle = shade(T.color, -0.06);
      ctx.fill();
      ctx.lineWidth = lw * 0.8;
      ctx.strokeStyle = OUT;
      ctx.stroke();
    }
    if (T.type === 'tee') {
      ctx.beginPath();
      ctx.arc(cx, top - 6, 34, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = lw * 0.8;
      ctx.strokeStyle = OUT;
      ctx.stroke();
    }
    // soft side shadow
    const sg = ctx.createLinearGradient(-w / 2 + fx, 0, w / 2 + fx, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(0.75, 'rgba(0,0,0,0)');
    sg.addColorStop(1, 'rgba(20,10,30,0.18)');
    ctx.fillStyle = sg;
    ctx.fillRect(-w, top - 20, w * 2, bot - top + 60);
    ctx.restore();

    if (T.type === 'hoodieOpen' || T.type === 'hoodie') {
      // drawstrings
      for (const k of [-1, 1]) {
        const x0 = cx + k * 26;
        ctx.beginPath();
        ctx.moveTo(x0, top + 6);
        ctx.lineTo(x0 + k * 2, top + 120 + (k > 0 ? 8 : 0));
        ctx.lineWidth = 12;
        ctx.strokeStyle = OUT;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.beginPath();
        rr(ctx, x0 + k * 2 - 8, top + 112 + (k > 0 ? 8 : 0), 16, 22, 3);
        fillStroke(ctx, '#ffffff', lw * 0.6);
      }
    }
    if (T.star) {
      // white star on the wearer's left chest (viewer's right)
      const stx = cx + 66 - Math.max(0, face) * 14, sty = top + 96;
      star(ctx, stx, sty, 17, 7.5);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    hem(ctx, T, w, bot, fx, lw);
  }
  function hem(ctx, T, w, bot, fx, lw) {
    if (T.type === 'tee') return;
    ctx.beginPath();
    rr(ctx, -w / 2 + 2 + fx, bot - 22, w - 4, 30, 10);
    fillStroke(ctx, shade(T.color, -0.1), lw);
  }
  function star(ctx, x, y, R, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad2 = i % 2 === 0 ? R : r;
      const px = x + Math.cos(a) * rad2, py = y + Math.sin(a) * rad2;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function drawHeadphones(ctx, sy, face, lw) {
    const y = sy - 6, fx = face * 10;
    // band around the back of the neck
    ctx.beginPath();
    ctx.ellipse(fx, y - 4, 62, 26, 0, Math.PI * 0.05, Math.PI * 0.95, true);
    ctx.lineWidth = 16;
    ctx.strokeStyle = OUT;
    ctx.stroke();
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#3a3b44';
    ctx.stroke();
    for (const k of [-1, 1]) {
      const x = fx + k * 58 + face * 6;
      ctx.beginPath();
      ctx.ellipse(x, y + 18, 26, 32, k * 0.25, 0, TAU);
      fillStroke(ctx, grad(ctx, x - 26, y, x + 26, y + 40, '#2d2e36', 0.18, -0.2), lw);
      ctx.beginPath();
      ctx.ellipse(x + k * 4, y + 18, 14, 19, k * 0.25, 0, TAU);
      ctx.fillStyle = '#4b4d59';
      ctx.fill();
    }
  }

  // ---------- arms ----------
  function drawArm(ctx, spec, side, sx, sy, j, lw, holdItem, t, onlyForearm) {
    const T = spec.top || { type: 'tee', color: '#eee' };
    const longSleeve = T.type !== 'tee';
    const sleeve = T.type === 'hoodieOpen' || T.type === 'hoodie' || T.type === 'jacket' || T.type === 'cardigan' ? T.color : T.color;
    const W = longSleeve ? 58 : 34;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const seg = (pts, width, color) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineWidth = width + lw * 2;
      ctx.strokeStyle = OUT;
      ctx.stroke();
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    // hold items drawn behind the hand
    if (holdItem) drawHeld(ctx, holdItem, j.hx, j.hy, side, lw, t, 'back');
    if (longSleeve) {
      const pts = onlyForearm ? [[j.ex, j.ey], [j.hx, j.hy]] : [[sx, sy], [j.ex, j.ey], [j.hx, j.hy]];
      seg(pts, W, sleeve);
      // highlight
      ctx.beginPath();
      ctx.moveTo(pts[0][0] - side * 8, pts[0][1] - 4);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] - side * 8, pts[i][1] - 4);
      ctx.lineWidth = W * 0.32;
      ctx.strokeStyle = shade(sleeve, 0.16);
      ctx.stroke();
      // cuff
      const dx = j.hx - j.ex, dy = j.hy - j.ey, L = Math.hypot(dx, dy) || 1;
      const cx = j.hx - (dx / L) * 22, cy = j.hy - (dy / L) * 22;
      ctx.beginPath();
      ctx.moveTo(cx - (dx / L) * 10, cy - (dy / L) * 10);
      ctx.lineTo(cx, cy);
      ctx.lineWidth = W + 4 + lw * 2;
      ctx.strokeStyle = OUT;
      ctx.stroke();
      ctx.lineWidth = W + 4;
      ctx.strokeStyle = shade(sleeve, -0.12);
      ctx.stroke();
    } else {
      // thin arm with puffy short sleeve
      seg(onlyForearm ? [[j.ex, j.ey], [j.hx, j.hy]] : [[sx, sy], [j.ex, j.ey], [j.hx, j.hy]], W, spec.skin);
      if (!onlyForearm) {
        const dx = j.ex - sx, dy = j.ey - sy, L = Math.hypot(dx, dy) || 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + (dx / L) * 70, sy + (dy / L) * 70);
        ctx.lineWidth = 78 + lw * 2;
        ctx.strokeStyle = OUT;
        ctx.stroke();
        ctx.lineWidth = 78;
        ctx.strokeStyle = T.color;
        ctx.stroke();
      }
    }
    // hand
    ctx.beginPath();
    ctx.arc(j.hx, j.hy, HAND_R, 0, TAU);
    fillStroke(ctx, grad(ctx, j.hx - HAND_R, j.hy - HAND_R, j.hx + HAND_R, j.hy + HAND_R, spec.skin, 0.1, -0.08), lw);
    if (holdItem) drawHeld(ctx, holdItem, j.hx, j.hy, side, lw, t, 'front');
  }

  // ---------- props held in hand ----------
  function drawHeld(ctx, item, x, y, side, lw, t, layer) {
    ctx.save();
    if (item === 'phone' && layer === 'front') {
      ctx.translate(x - side * 6, y - 24);
      ctx.rotate(side * -0.25);
      ctx.beginPath();
      rr(ctx, -20, -40, 40, 76, 9);
      fillStroke(ctx, '#2b2f3a', lw);
      ctx.beginPath();
      rr(ctx, -14, -33, 28, 62, 5);
      ctx.fillStyle = '#6fb6ff';
      ctx.fill();
    } else if (item === 'phoneLook' && layer === 'back') {
      ctx.translate(x, y - 46);
      ctx.beginPath();
      rr(ctx, -34, -60, 68, 118, 12);
      fillStroke(ctx, '#2b2f3a', lw);
      ctx.beginPath();
      rr(ctx, -26, -51, 52, 100, 7);
      ctx.fillStyle = '#7ec0ff';
      ctx.fill();
    } else if (item === 'coffee' && layer === 'front') {
      ctx.translate(x, y - 34);
      ctx.beginPath();
      ctx.moveTo(-24, -30);
      ctx.lineTo(24, -30);
      ctx.lineTo(18, 34);
      ctx.lineTo(-18, 34);
      ctx.closePath();
      fillStroke(ctx, '#f4ede2', lw);
      ctx.beginPath();
      rr(ctx, -27, -42, 54, 14, 5);
      fillStroke(ctx, '#ffffff', lw * 0.8);
      ctx.beginPath();
      rr(ctx, -21, -6, 42, 20, 3);
      ctx.fillStyle = '#9a6a45';
      ctx.fill();
    } else if (item === 'mug' && layer === 'front') {
      ctx.translate(x + side * 8, y - 30);
      ctx.beginPath();
      ctx.arc(side * 30, 0, 14, 0, TAU);
      ctx.lineWidth = 8 + lw;
      ctx.strokeStyle = OUT;
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.beginPath();
      rr(ctx, -28, -32, 56, 62, 10);
      fillStroke(ctx, '#ffffff', lw);
      ctx.beginPath();
      ctx.ellipse(0, -30, 24, 6, 0, 0, TAU);
      ctx.fillStyle = '#e9b44c';
      ctx.fill();
    } else if (item === 'suitcase' && layer === 'back') {
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 70);
      ctx.lineWidth = 10 + lw;
      ctx.strokeStyle = OUT;
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#9aa0a8';
      ctx.stroke();
      ctx.beginPath();
      rr(ctx, -80, 70, 160, 250, 22);
      fillStroke(ctx, grad(ctx, -80, 70, 80, 320, '#5a6bbd', 0.12, -0.18), lw);
      ctx.lineWidth = lw * 0.7;
      for (const k of [-40, 0, 40]) {
        ctx.beginPath();
        ctx.moveTo(k, 84);
        ctx.lineTo(k, 306);
        ctx.stroke();
      }
    } else if (item === 'guitar' && layer === 'back') {
      ctx.translate(x, y);
      ctx.rotate(side * -0.9);
      ctx.beginPath();
      rr(ctx, -14, -300, 28, 300, 6);
      fillStroke(ctx, '#3a2a20', lw);
      ctx.beginPath();
      ctx.moveTo(-60, 0);
      ctx.bezierCurveTo(-120, 40, -110, 170, -40, 170);
      ctx.lineTo(60, 170);
      ctx.bezierCurveTo(130, 170, 130, 40, 60, 10);
      ctx.closePath();
      fillStroke(ctx, grad(ctx, -100, 0, 100, 170, '#c2242b', 0.15, -0.2), lw);
      ctx.beginPath();
      ctx.arc(0, 80, 26, 0, TAU);
      ctx.fillStyle = '#1d1d22';
      ctx.fill();
    } else if (item === 'controller' && layer === 'front') {
      ctx.translate(x - side * 30, y - 10);
      ctx.beginPath();
      rr(ctx, -60, -26, 120, 52, 24);
      fillStroke(ctx, '#2f3240', lw);
      ctx.fillStyle = '#e8504c';
      ctx.beginPath();
      ctx.arc(32, -4, 7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5bc0eb';
      ctx.beginPath();
      ctx.arc(-32, -4, 7, 0, TAU);
      ctx.fill();
    } else if (item === 'bowl' && layer === 'front') {
      ctx.translate(x - side * 34, y - 6);
      ctx.beginPath();
      ctx.ellipse(0, 0, 70, 34, 0, 0, Math.PI);
      ctx.closePath();
      fillStroke(ctx, '#f3f3f3', lw);
    } else if (item === 'flowers' && layer === 'back') {
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(-30, 10);
      ctx.lineTo(30, 10);
      ctx.lineTo(10, 120);
      ctx.lineTo(-10, 120);
      ctx.closePath();
      fillStroke(ctx, '#7fc08a', lw);
      const cols = ['#f26d7d', '#ffd166', '#f7a8c4', '#ff8fab', '#ffffff'];
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-40 + i * 20, -20 - (i % 2) * 22, 22, 0, TAU);
        fillStroke(ctx, cols[i], lw * 0.7);
      }
    } else if (item === 'box' && layer === 'front') {
      ctx.translate(x - side * 60, y - 40);
      ctx.beginPath();
      rr(ctx, -80, -70, 160, 130, 8);
      fillStroke(ctx, '#c99a62', lw);
      ctx.beginPath();
      ctx.moveTo(-80, -40);
      ctx.lineTo(80, -40);
      ctx.lineWidth = lw * 0.6;
      ctx.stroke();
    } else if (item === 'ring' && layer === 'front') {
      ctx.translate(x - side * 6, y - 30);
      ctx.beginPath();
      rr(ctx, -30, -10, 60, 44, 8);
      fillStroke(ctx, '#7a1f3d', lw);
      ctx.beginPath();
      ctx.arc(0, -16, 15, 0, TAU);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#f1c94b';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -31, 6, 0, TAU);
      ctx.fill();
    } else if (item === 'card' && layer === 'front') {
      ctx.translate(x - side * 10, y - 30);
      ctx.rotate(side * 0.2);
      ctx.beginPath();
      rr(ctx, -44, -30, 88, 60, 6);
      fillStroke(ctx, '#fffdf5', lw);
    }
    ctx.restore();
  }

  // ---------- head ----------
  function drawHead(ctx, spec, pose, face, lw, t, seed, back) {
    const tilt = rad(pose.tilt || 0);
    const talkBob = (pose.talk || 0) * 4;
    ctx.save();
    ctx.translate(0, HEAD_Y + 110 - talkBob);
    ctx.rotate(tilt);
    ctx.translate(0, -110);
    // neck
    ctx.beginPath();
    rr(ctx, -24 + face * 8, 90, 48, 60, 16);
    fillStroke(ctx, shade(spec.skin, -0.08), lw);
    const cx = face * 6;
    if (back) {
      drawHairBackView(ctx, spec, cx, lw);
      ctx.restore();
      return;
    }
    // head circle
    ctx.beginPath();
    ctx.ellipse(cx, 0, HEAD_R, HEAD_R * 0.96, 0, 0, TAU);
    const hg = ctx.createRadialGradient(cx - 40, -50, 20, cx, 0, HEAD_R * 1.1);
    hg.addColorStop(0, shade(spec.skin, 0.25));
    hg.addColorStop(0.7, spec.skin);
    hg.addColorStop(1, shade(spec.skin, -0.12));
    fillStroke(ctx, hg, lw);
    drawFace(ctx, spec, pose, cx, face, lw, t, seed);
    drawHairFront(ctx, spec, cx, face, lw, pose.expr);
    if (spec.glasses) drawGlasses(ctx, cx, face, lw);
    if (spec.earring) {
      ctx.beginPath();
      ctx.arc(cx - HEAD_R * 0.92 + face * 20, 40, 7, 0, TAU);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#d9dde6';
      ctx.stroke();
    }
    drawFx(ctx, pose.fx || [], cx, t, lw);
    ctx.restore();
  }

  function eyeOpenAmount(pose, t, seed) {
    // blink every ~3.5s for 0.12s, deterministic
    const period = 3.4 + hash(seed) * 1.6;
    const ph = ((t + hash(seed + 3) * 3) % period);
    if (ph < 0.12) return Math.abs(ph - 0.06) / 0.06 * 0.9 + 0.1;
    return 1;
  }

  function drawFace(ctx, spec, pose, cx, face, lw, t, seed) {
    const expr = pose.expr || 'neutral';
    const ex = cx + face * HEAD_R * 0.42;
    const ey = 18;
    const sep = 44 * (1 - Math.abs(face) * 0.18);
    const open = pose.eyesClosed ? 0 : eyeOpenAmount(pose, t, seed);
    const talk = Math.max(0, Math.min(1, pose.talk || 0));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // cheeks
    if (spec.cheeks || expr === 'blush' || expr === 'happy' || expr === 'laugh' || expr === 'embarrassed' || expr === 'love') {
      ctx.fillStyle = expr === 'embarrassed' || expr === 'blush' || expr === 'love' ? 'rgba(240,90,110,0.45)' : 'rgba(240,120,130,0.25)';
      for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(ex + k * (sep + 26), ey + 34, 22, 11, 0, 0, TAU);
        ctx.fill();
      }
      if (expr === 'embarrassed') {
        ctx.strokeStyle = 'rgba(200,40,60,0.7)';
        ctx.lineWidth = 3;
        for (const k of [-1, 1]) for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(ex + k * (sep + 26) + i * 10 - 4, ey + 40);
          ctx.lineTo(ex + k * (sep + 26) + i * 10 + 4, ey + 28);
          ctx.stroke();
        }
      }
    }

    // eyebrows
    const browY = ey - 42;
    const brow = {
      neutral: [0, 0], smile: [0, 0], happy: [-4, 0], laugh: [-4, 0], surprised: [-14, 0], shocked: [-18, 0],
      worried: [-6, 0.35], sad: [-4, 0.4], angry: [6, -0.45], annoyed: [4, -0.15], bored: [2, 0], smug: [0, -0.2],
      smirk: [0, -0.15], embarrassed: [-4, 0.3], confused: [-8, 0.25], nervous: [-6, 0.35], deadpan: [4, 0],
      love: [-6, 0], determined: [4, -0.35], scared: [-12, 0.4], blush: [0, 0], suspicious: [4, -0.3],
    }[expr] || [0, 0];
    ctx.strokeStyle = spec.brow || OUT;
    ctx.lineWidth = 6;
    for (const k of [-1, 1]) {
      const bx = ex + k * sep;
      let by = browY + brow[0];
      let rot = brow[1] * k;
      if (expr === 'confused' && k === 1) { by -= 10; rot = -0.2; }
      if ((expr === 'smug' || expr === 'suspicious') && k === -1) { by -= 8; rot = 0.1; }
      ctx.beginPath();
      ctx.moveTo(bx - 16 * Math.cos(rot), by + 16 * Math.sin(rot) * -1 + (rot * 16));
      ctx.lineTo(bx + 16 * Math.cos(rot), by - (rot * 16));
      ctx.stroke();
    }

    // eyes
    ctx.fillStyle = '#16141c';
    ctx.strokeStyle = '#16141c';
    for (const k of [-1, 1]) {
      const x = ex + k * sep, y = ey;
      ctx.lineWidth = 5.5;
      if (expr === 'happy' || expr === 'laugh' || expr === 'love') {
        ctx.beginPath();
        ctx.arc(x, y + 6, 13, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        continue;
      }
      if (open < 0.3) {
        ctx.beginPath();
        ctx.moveTo(x - 12, y + 2);
        ctx.quadraticCurveTo(x, y + 8, x + 12, y + 2);
        ctx.stroke();
        continue;
      }
      if (expr === 'annoyed' || expr === 'bored' || expr === 'deadpan' || expr === 'smug' || expr === 'suspicious') {
        // half-lidded
        ctx.beginPath();
        ctx.ellipse(x, y + 4, 9, 9, 0, 0, Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 15, y + 2);
        ctx.lineTo(x + 15, y + (expr === 'smug' ? -1 : 2));
        ctx.lineWidth = 5;
        ctx.stroke();
        continue;
      }
      if (expr === 'shocked' || expr === 'scared') {
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, TAU);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = '#16141c';
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, TAU);
        ctx.fill();
        continue;
      }
      const big = expr === 'surprised' ? 1.15 : 1;
      if (spec.eye === 'dot') {
        ctx.beginPath();
        ctx.ellipse(x, y, 9 * big, 11 * big * open, 0, 0, TAU);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(x, y, 9.5 * big, 15 * big * open, 0, 0, TAU);
        ctx.fill();
      }
      // highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x + 3, y - 5 * open, 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#16141c';
      if (spec.eye === 'lash') {
        ctx.beginPath();
        ctx.moveTo(x + k * 8, y - 12 * open);
        ctx.lineTo(x + k * 17, y - 17 * open);
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
    }

    // mouth
    const mx = ex + face * 4, my = ey + 50;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#2a1a1e';
    const mouthOpen = talk > 0.08 ? talk : 0;
    const drawOpen = (w, h, smileCurve = 0) => {
      ctx.beginPath();
      ctx.moveTo(mx - w, my - smileCurve);
      ctx.quadraticCurveTo(mx, my - 4 + smileCurve * 0.3, mx + w, my - smileCurve);
      ctx.quadraticCurveTo(mx + w * 0.8, my + h, mx, my + h);
      ctx.quadraticCurveTo(mx - w * 0.8, my + h, mx - w, my - smileCurve);
      ctx.closePath();
      ctx.fillStyle = '#7a2632';
      ctx.fill();
      ctx.lineWidth = 4.5;
      ctx.stroke();
      // tongue
      if (h > 12) {
        ctx.save();
        ctx.clip();
        ctx.beginPath();
        ctx.ellipse(mx, my + h, w * 0.6, h * 0.45, 0, 0, TAU);
        ctx.fillStyle = '#e06a78';
        ctx.fill();
        ctx.restore();
      }
    };
    switch (expr) {
      case 'laugh':
      case 'happy':
        drawOpen(24, 26 + mouthOpen * 8, 2);
        break;
      case 'surprised':
      case 'shocked':
      case 'scared':
        ctx.beginPath();
        ctx.ellipse(mx, my + 6, 10 + mouthOpen * 4, 13 + mouthOpen * 6, 0, 0, TAU);
        ctx.fillStyle = '#7a2632';
        ctx.fill();
        ctx.stroke();
        break;
      default: {
        if (mouthOpen > 0) {
          const base = expr === 'smile' || expr === 'smirk' || expr === 'smug' || expr === 'love' ? 18 : 14;
          drawOpen(base, 6 + mouthOpen * 20, expr === 'sad' || expr === 'worried' ? -3 : 2);
        } else if (expr === 'smile' || expr === 'love' || expr === 'blush') {
          ctx.beginPath();
          ctx.arc(mx, my - 12, 18, Math.PI * 0.2, Math.PI * 0.8);
          ctx.stroke();
        } else if (expr === 'smirk' || expr === 'smug') {
          ctx.beginPath();
          ctx.moveTo(mx - 14, my + 2);
          ctx.quadraticCurveTo(mx + 4, my + 8, mx + 18, my - 6);
          ctx.stroke();
        } else if (expr === 'sad' || expr === 'worried' || expr === 'nervous' || expr === 'embarrassed') {
          ctx.beginPath();
          if (expr === 'nervous' || expr === 'embarrassed') {
            ctx.moveTo(mx - 16, my + 4);
            for (let i = 1; i <= 4; i++) ctx.lineTo(mx - 16 + i * 8, my + (i % 2 ? -2 : 4));
          } else {
            ctx.arc(mx, my + 14, 13, Math.PI * 1.2, Math.PI * 1.8);
          }
          ctx.stroke();
        } else if (expr === 'angry' || expr === 'determined') {
          ctx.beginPath();
          ctx.moveTo(mx - 14, my + 4);
          ctx.lineTo(mx + 14, my + 4);
          ctx.stroke();
        } else if (expr === 'confused') {
          ctx.beginPath();
          ctx.moveTo(mx - 12, my + 4);
          ctx.quadraticCurveTo(mx, my - 2, mx + 12, my + 6);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(mx - 9, my + 2);
          ctx.quadraticCurveTo(mx, my + 6, mx + 9, my + 2);
          ctx.stroke();
        }
      }
    }
  }

  function drawGlasses(ctx, cx, face, lw) {
    const ex = cx + face * HEAD_R * 0.42, ey = 18, sep = 44 * (1 - Math.abs(face) * 0.18);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#2a2320';
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(ex + k * sep, ey, 25, 0, TAU);
      ctx.fillStyle = 'rgba(200,230,255,0.18)';
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(ex - sep + 25, ey);
    ctx.quadraticCurveTo(ex, ey - 8, ex + sep - 25, ey);
    ctx.stroke();
  }

  function drawFx(ctx, fx, cx, t, lw) {
    for (const f of fx) {
      if (f === 'sweat') {
        const x = cx + 110, y = -60 + ((t * 30) % 20);
        ctx.beginPath();
        ctx.moveTo(x, y - 26);
        ctx.quadraticCurveTo(x + 16, y, x + 12, y + 8);
        ctx.arc(x, y + 6, 12, 0.2, Math.PI - 0.2);
        ctx.quadraticCurveTo(x - 16, y, x, y - 26);
        ctx.closePath();
        ctx.fillStyle = '#7cc7ff';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1f5f9a';
        ctx.stroke();
      } else if (f === 'excl') {
        // red "!!" like the user's character sheet
        ctx.save();
        ctx.translate(cx - 200, -90);
        ctx.fillStyle = '#d6232b';
        for (const dx of [0, 34]) {
          ctx.beginPath();
          rr(ctx, dx - 9, -50, 18, 62, 8);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(dx, 34, 10, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      } else if (f === 'pop') {
        // three red emphasis strokes
        ctx.save();
        ctx.translate(cx - 175, -120);
        ctx.fillStyle = '#d6232b';
        const bars = [[-30, -18, 0.9], [0, -36, 0.5], [26, -16, 0.15]];
        for (const [bx, by, a] of bars) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(-a);
          ctx.beginPath();
          rr(ctx, -7, -26, 14, 44, 6);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else if (f === 'scribble') {
        ctx.save();
        ctx.translate(cx - 190, -40);
        ctx.strokeStyle = '#5a1c1c';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const a = i * 0.9;
          const px = Math.cos(a) * 18 + i * 1.2, py = Math.sin(a) * 12 + i * 1.4;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      } else if (f === 'anger') {
        ctx.save();
        ctx.translate(cx + 100, -100);
        ctx.strokeStyle = '#e0313a';
        ctx.lineWidth = 7;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(6, 6);
          ctx.quadraticCurveTo(6, 22, 22, 22);
          ctx.stroke();
        }
        ctx.restore();
      } else if (f === 'hearts') {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.6 + i / 3) % 1;
          const x = cx + 120 + i * 30 - 30, y = -120 - ph * 120;
          ctx.save();
          ctx.globalAlpha = 1 - ph;
          ctx.translate(x, y);
          ctx.scale(0.9, 0.9);
          ctx.beginPath();
          ctx.moveTo(0, 12);
          ctx.bezierCurveTo(-26, -6, -12, -28, 0, -12);
          ctx.bezierCurveTo(12, -28, 26, -6, 0, 12);
          ctx.fillStyle = '#ff5c7a';
          ctx.fill();
          ctx.restore();
        }
      } else if (f === 'gloom') {
        ctx.strokeStyle = 'rgba(70,60,120,0.6)';
        ctx.lineWidth = 4;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(cx - 70 + i * 35, -150);
          ctx.lineTo(cx - 70 + i * 35, -60);
          ctx.stroke();
        }
      } else if (f === 'question') {
        ctx.save();
        ctx.translate(cx + 160, -130);
        ctx.font = '900 90px Montserrat, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 10;
        ctx.strokeText('?', 0, 0);
        ctx.fillText('?', 0, 0);
        ctx.restore();
      } else if (f === 'sparkle') {
        for (let i = 0; i < 3; i++) {
          const a = t * 2 + i * 2.1;
          const x = cx + Math.cos(i * 2.4) * 180, y = -40 + Math.sin(i * 2.4) * 140;
          const r = 14 + Math.sin(a) * 6;
          ctx.fillStyle = '#fff6b0';
          star(ctx, x, y, r, r * 0.35);
          ctx.fill();
        }
      } else if (f === 'tears') {
        const ex = cx, ey = 18;
        ctx.fillStyle = 'rgba(120,200,255,0.85)';
        for (const k of [-1, 1]) {
          const x = ex + k * 44, y = ey + 22 + ((t * 25) % 18);
          ctx.beginPath();
          ctx.ellipse(x, y, 6, 9, 0, 0, TAU);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(120,200,255,0.6)';
        ctx.lineWidth = 3;
        for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(ex + k * 30, ey + 16); ctx.lineTo(ex + k * 58, ey + 16); ctx.stroke(); }
      } else if (f === 'zzz') {
        ctx.save();
        ctx.font = '800 54px Montserrat, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = OUT;
        ctx.lineWidth = 8;
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.5 + i / 3) % 1;
          ctx.globalAlpha = 1 - ph;
          ctx.strokeText('z', cx + 140 + ph * 60, -110 - ph * 100);
          ctx.fillText('z', cx + 140 + ph * 60, -110 - ph * 100);
        }
        ctx.restore();
      }
    }
  }

  // ---------- hair ----------
  function hairCols(spec) {
    const c = spec.hair.color;
    return { base: c, dark: shade(c, -0.22), light: shade(c, 0.28), line: shade(c, -0.45) };
  }

  // spiky hair (main character): outer cloud of spikes + jagged bangs + side locks + ahoge
  function spikyPath(ctx, cx, face) {
    const R = HEAD_R;
    const off = face * 18;
    const pts = [];
    // outer silhouette from left side over the top to right side
    const n = 13;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (1.08 - (1.16 * i) / n); // ~194deg -> ~-14deg
      const tip = i % 2 === 1;
      const r = tip ? R * (1.3 + 0.06 * Math.sin(i * 2.3)) : R * 1.08;
      const aa = a + (tip ? 0.06 : 0);
      pts.push([cx + off * 0.4 + Math.cos(aa) * r, -R * 0.12 - Math.sin(aa) * r * 0.95]);
    }
    // right side lock hanging down
    pts.push([cx + R * 1.06 + off * 0.2, R * 0.22]);
    pts.push([cx + R * 0.98, R * 0.52]);
    pts.push([cx + R * 0.82 + off * 0.3, R * 0.12]);
    // bangs across the forehead (right -> left), jagged points
    const bangs = 7;
    const left = cx - R * 0.86 + off, right = cx + R * 0.8 + off;
    for (let i = 0; i <= bangs; i++) {
      const x = right - ((right - left) * i) / bangs;
      const tip = i % 2 === 1;
      const y = tip ? -R * 0.08 + (i === 3 ? R * 0.1 : 0) : -R * 0.42;
      pts.push([x + (tip ? -8 : 0), y]);
    }
    // left side lock
    pts.push([cx - R * 0.84 + off * 0.3, R * 0.14]);
    pts.push([cx - R * 1.0, R * 0.5]);
    pts.push([cx - R * 1.08 + off * 0.2, R * 0.2]);
    return pts;
  }

  function drawHairFront(ctx, spec, cx, face, lw, expr) {
    const st = spec.hair.style;
    const C = hairCols(spec);
    const R = HEAD_R;
    ctx.lineJoin = 'round';
    if (st === 'spiky') {
      const pts = spikyPath(ctx, cx, face);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      const g = ctx.createLinearGradient(cx, -R * 1.4, cx, R * 0.4);
      g.addColorStop(0, C.light);
      g.addColorStop(0.45, C.base);
      g.addColorStop(1, C.dark);
      fillStroke(ctx, g, lw);
      // strand lines
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = shade(C.base, -0.28);
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const x0 = cx - R * 0.7 + i * R * 0.3 + face * 18;
        ctx.beginPath();
        ctx.moveTo(x0 + 10, -R * 0.95);
        ctx.quadraticCurveTo(x0 - 6, -R * 0.6, x0 - 2 + (i % 2) * 10, -R * 0.3);
        ctx.stroke();
      }
      // highlight sheen
      ctx.fillStyle = 'rgba(255,255,230,0.35)';
      ctx.beginPath();
      ctx.ellipse(cx - R * 0.25 + face * 10, -R * 0.92, R * 0.5, R * 0.14, -0.15, 0, TAU);
      ctx.fill();
      ctx.restore();
      // ahoge (antenna strand)
      ctx.beginPath();
      const ax = cx + R * 0.05 + face * 10, ay = -R * 1.28;
      ctx.moveTo(ax - 12, ay + 14);
      ctx.quadraticCurveTo(ax - 30, ay - 50, ax + 18, ay - 70);
      ctx.quadraticCurveTo(ax - 6, ay - 40, ax + 14, ay + 12);
      ctx.closePath();
      fillStroke(ctx, C.base, lw * 0.85);
    } else if (st === 'long' || st === 'long2') {
      // top cap with a side part and swept bangs
      ctx.beginPath();
      const part = cx + R * 0.25 + face * 20;
      ctx.moveTo(cx - R * 1.06, R * 0.2);
      ctx.bezierCurveTo(cx - R * 1.2, -R * 0.8, cx - R * 0.6, -R * 1.18, part, -R * 1.08);
      ctx.bezierCurveTo(cx + R * 0.9, -R * 1.1, cx + R * 1.2, -R * 0.6, cx + R * 1.06, R * 0.2);
      // right front lock down the side
      ctx.bezierCurveTo(cx + R * 1.08, R * 0.6, cx + R * 1.0, R * 0.9, cx + R * 0.95, R * 1.2);
      ctx.lineTo(cx + R * 0.78, R * 1.05);
      ctx.bezierCurveTo(cx + R * 0.84, R * 0.6, cx + R * 0.82, R * 0.1, cx + R * 0.7, -R * 0.35);
      // swept bang from the part down to the left
      ctx.bezierCurveTo(cx + R * 0.4, -R * 0.55, cx, -R * 0.35, cx - R * 0.55 + face * 10, -R * 0.12);
      ctx.bezierCurveTo(cx - R * 0.7, -R * 0.05, cx - R * 0.8, R * 0.3, cx - R * 0.78, R * 1.05);
      ctx.lineTo(cx - R * 0.95, R * 1.2);
      ctx.bezierCurveTo(cx - R * 1.0, R * 0.9, cx - R * 1.08, R * 0.6, cx - R * 1.06, R * 0.2);
      ctx.closePath();
      const g = ctx.createLinearGradient(cx, -R * 1.2, cx, R * 1.2);
      g.addColorStop(0, C.light);
      g.addColorStop(0.35, C.base);
      g.addColorStop(1, C.dark);
      fillStroke(ctx, g, lw);
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = shade(C.base, -0.3);
      ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(part - 10 - i * 30, -R * 1.0);
        ctx.quadraticCurveTo(part - 60 - i * 40, -R * 0.7, cx - R * 0.6 - i * 6, -R * 0.1 + i * 30);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,240,220,0.28)';
      ctx.beginPath();
      ctx.ellipse(cx - R * 0.3, -R * 0.85, R * 0.45, R * 0.12, -0.3, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else if (st === 'curly') {
      ctx.beginPath();
      const bumps = 11;
      for (let i = 0; i <= bumps; i++) {
        const a = Math.PI * (1.05 - (1.1 * i) / bumps);
        const x = cx + Math.cos(a) * R * 1.02, y = -R * 0.15 - Math.sin(a) * R * 0.98;
        ctx.moveTo(x + 30, y);
        ctx.arc(x, y, 30, 0, TAU);
      }
      ctx.fillStyle = C.base;
      ctx.fill();
      ctx.lineWidth = lw;
      ctx.strokeStyle = OUT;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, -R * 0.55, R * 0.98, R * 0.5, 0, Math.PI, TAU);
      ctx.lineTo(cx + R * 0.98, -R * 0.4);
      ctx.quadraticCurveTo(cx, -R * 0.2, cx - R * 0.98, -R * 0.4);
      ctx.closePath();
      ctx.fill();
      // texture curls
      ctx.strokeStyle = C.light;
      ctx.lineWidth = 3;
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(cx - R * 0.8 + i * R * 0.2, -R * 0.7 - (i % 3) * 20, 9, 0, Math.PI * 1.4);
        ctx.stroke();
      }
    } else if (st === 'short' || st === 'buzz' || st === 'bob' || st === 'ponytail' || st === 'bun') {
      ctx.beginPath();
      if (st === 'buzz') {
        ctx.ellipse(cx, -R * 0.2, R * 1.02, R * 0.86, 0, Math.PI * 1.02, Math.PI * 1.98);
        ctx.quadraticCurveTo(cx, -R * 0.55, cx - R * 1.0, -R * 0.3);
      } else {
        const bottom = st === 'bob' ? R * 0.55 : 0;
        ctx.moveTo(cx - R * 1.06, bottom);
        ctx.bezierCurveTo(cx - R * 1.3, -R * 1.45, cx + R * 1.3, -R * 1.45, cx + R * 1.06, bottom);
        ctx.lineTo(cx + R * 0.86, bottom);
        ctx.lineTo(cx + R * 0.85, -R * 0.2);
        // fringe
        const k = 5;
        for (let i = 0; i <= k; i++) {
          const x = cx + R * 0.85 - (R * 1.7 * i) / k + face * 14;
          ctx.lineTo(x, i % 2 ? -R * 0.18 : -R * 0.42);
        }
        ctx.lineTo(cx - R * 0.86, bottom);
        ctx.closePath();
      }
      const g = ctx.createLinearGradient(cx, -R * 1.2, cx, R * 0.5);
      g.addColorStop(0, C.light);
      g.addColorStop(0.5, C.base);
      g.addColorStop(1, C.dark);
      fillStroke(ctx, g, lw);
      if (st === 'bun') {
        ctx.beginPath();
        ctx.arc(cx, -R * 1.2, R * 0.38, 0, TAU);
        fillStroke(ctx, C.base, lw);
      }
    }
  }

  function drawHairBack(ctx, spec, face, lw, t, seed) {
    const st = spec.hair.style;
    if (st !== 'long' && st !== 'long2' && st !== 'ponytail') return;
    const C = hairCols(spec);
    const R = HEAD_R;
    const sway = Math.sin(t * 1.3 + seed) * 4;
    ctx.save();
    ctx.translate(face * 6, HEAD_Y);
    ctx.beginPath();
    if (st === 'ponytail') {
      ctx.moveTo(R * 0.5, -R * 0.4);
      ctx.quadraticCurveTo(R * 1.6, -R * 0.2, R * 1.1 + sway, R * 1.3);
      ctx.quadraticCurveTo(R * 0.9, R * 0.6, R * 0.6, -R * 0.1);
      ctx.closePath();
    } else {
      const bot = st === 'long2' ? R * 1.9 : R * 2.25;
      const pts = [
        [-R * 1.08, -R * 0.4], [-R * 1.22, R * 0.6], [-R * 1.12 + sway, R * 1.2], [-R * 1.28 + sway, bot * 0.8],
        [-R * 1.05 + sway, bot], [-R * 0.4 + sway, bot * 0.92], [R * 0.4 + sway, bot * 0.92], [R * 1.05 + sway, bot],
        [R * 1.28 + sway, bot * 0.8], [R * 1.12 + sway, R * 1.2], [R * 1.22, R * 0.6], [R * 1.08, -R * 0.4],
        [0, -R * 1.15],
      ];
      smoothPath(ctx, pts, true, 0.9);
    }
    const g = ctx.createLinearGradient(0, -R, 0, R * 2.3);
    g.addColorStop(0, C.base);
    g.addColorStop(1, C.dark);
    fillStroke(ctx, g, lw);
    // wave lines
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = shade(C.base, -0.3);
    ctx.lineWidth = 4;
    for (const k of [-1, 1]) for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      const x = k * R * (0.95 + i * 0.18);
      ctx.moveTo(x, R * 0.4);
      ctx.bezierCurveTo(x + k * 18, R * 0.9, x - k * 18, R * 1.4, x + k * 6 + sway, R * 2.0);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawHairBackView(ctx, spec, cx, lw) {
    const C = hairCols(spec);
    const R = HEAD_R;
    const st = spec.hair.style;
    ctx.beginPath();
    if (st === 'spiky') {
      const n = 18;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU;
        const r = i % 2 ? R * 1.24 : R * 1.04;
        const x = cx + Math.cos(a) * r, y = -R * 0.05 + Math.sin(a) * r * 0.95;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (st === 'long' || st === 'long2') {
      const bot = R * 2.25;
      smoothPath(ctx, [[-R * 1.08, -R * 0.4], [-R * 1.2, R * 0.8], [-R * 1.15, bot], [0, bot * 0.95], [R * 1.15, bot], [R * 1.2, R * 0.8], [R * 1.08, -R * 0.4], [0, -R * 1.12]], true, 0.9);
    } else if (st === 'curly') {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        const x = cx + Math.cos(a) * R * 0.95, y = -R * 0.05 + Math.sin(a) * R * 0.9;
        ctx.moveTo(x + 32, y);
        ctx.arc(x, y, 32, 0, TAU);
      }
      ctx.ellipse(cx, -R * 0.05, R * 0.98, R * 0.92, 0, 0, TAU);
    } else {
      ctx.ellipse(cx, -R * 0.02, R * 1.04, R * 1.0, 0, 0, TAU);
    }
    const g = ctx.createLinearGradient(cx, -R * 1.2, cx, R);
    g.addColorStop(0, C.light);
    g.addColorStop(0.5, C.base);
    g.addColorStop(1, C.dark);
    fillStroke(ctx, g, lw);
    if (st === 'spiky') {
      ctx.strokeStyle = shade(C.base, -0.28);
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - R * 0.6 + i * R * 0.3, -R * 0.9);
        ctx.quadraticCurveTo(cx - R * 0.5 + i * R * 0.28, -R * 0.2, cx - R * 0.55 + i * R * 0.27, R * 0.6);
        ctx.stroke();
      }
    }
  }

  G.CharacterRig = { HEAD_Y, HEAD_R, SHOULDER_Y, HIP_Y, armJoint, rr, shade, OUT };
})(typeof window !== 'undefined' ? window : globalThis);
