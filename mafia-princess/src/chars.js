// 2D cut-out characters in the reference style (round heads, thick navy outline,
// tube arms, boxy clothes) with soft matte shading on every part.
// Cody (the hero) uses the user's own head art; everyone else is vector.
(function () {
  const MP = globalThis.MP;
  const { part, capsule, rrect, ellipse, ik, shade } = MP;

  // ---------- cast ----------
  const SK = { light: '#fbf1e8', pale: '#fdf6ef', tan: '#e9c39b', brown: '#a8714a', dark: '#7a4b2e' };
  MP.SK = SK;
  MP.CAST = {
    cody: { hero: true, skin: '#fbeee1', build: 1.1, outfit: { type: 'hoodie_zip', main: '#cf1f27', shirt: '#ffffff', pants: '#c8191f', shoes: 'sneakRed' }, headphones: true },
    val: { skin: SK.pale, girl: true, hair: { style: 'long', color: '#2b1c20' }, outfit: { type: 'sweater', main: '#f3e6d6', trim: '#7b1d2e', pants: '#26242f', shoes: '#f4f4f4' }, earrings: '#f0c14b' },
    val_pj: { skin: SK.pale, girl: true, hair: { style: 'long', color: '#2b1c20' }, outfit: { type: 'pajama', main: '#f6c9d6', pants: '#f3a9bf', dots: '#ffffff', socks: '#fff1f6' }, earrings: false },
    val_dress: { skin: SK.pale, girl: true, hair: { style: 'long', color: '#2b1c20' }, outfit: { type: 'dress', main: '#1d1b25', shoes: '#1a1a1a' }, earrings: '#f0c14b', necklace: true },
    dad: { skin: SK.light, adult: true, build: 1.12, hair: { style: 'slick', color: '#9ea2aa' }, brows: 'heavy', outfit: { type: 'suit', main: '#6e737d', shirt: '#f4f4f4', tie: '#2b2f3a', pants: '#5f646d', shoes: '#141414' } },
    tiny: { skin: SK.tan, adult: true, build: 1.55, tall: 1.18, hair: { style: 'bald' }, glasses: 'shades', earpiece: true, brows: 'heavy', outfit: { type: 'suit', main: '#18191f', shirt: '#f4f4f4', tie: '#0d0d10', pants: '#17181d', shoes: '#0b0b0b' } },
    guard1: { skin: SK.light, adult: true, build: 1.25, hair: { style: 'buzz', color: '#2a2522' }, glasses: 'shades', earpiece: true, outfit: { type: 'suit', main: '#16171c', shirt: '#f2f2f2', tie: '#0d0d10', pants: '#15161b', shoes: '#0b0b0b' } },
    guard2: { skin: SK.brown, adult: true, build: 1.25, hair: { style: 'buzz', color: '#14100e' }, glasses: 'shades', earpiece: true, outfit: { type: 'suit', main: '#16171c', shirt: '#f2f2f2', tie: '#0d0d10', pants: '#15161b', shoes: '#0b0b0b' } },
    jaden: { skin: SK.brown, hair: { style: 'curly', color: '#1c1412' }, glasses: 'round', outfit: { type: 'hoodie', main: '#2f8f5b', pants: '#2c3446', shoes: '#f0f0f0' } },
    jaden_pj: { skin: SK.brown, hair: { style: 'curly', color: '#1c1412' }, glasses: 'round', outfit: { type: 'tee', main: '#f2b632', pants: '#4a5670', shoes: '#f0f0f0' } },
    damien: { skin: SK.pale, hair: { style: 'quiff', color: '#7a4a24' }, brows: 'smug', outfit: { type: 'jacket', main: '#1f2a44', inner: '#f2efe8', pants: '#2a2a33', shoes: '#3a2416', gold: true } },
    oldman: { skin: SK.light, adult: true, build: 1.15, hair: { style: 'old', color: '#d9d9d9' }, mustache: '#cfcfcf', brows: 'heavy', outfit: { type: 'suit', main: '#2d2a33', shirt: '#f4f4f4', tie: '#6b1520', pants: '#29262e', shoes: '#141414' } },
    mom: { skin: SK.light, girl: true, adult: true, hair: { style: 'bun', color: '#6a4a33' }, outfit: { type: 'sweater', main: '#7aa6c9', trim: '#5c87ab', pants: '#3b3f52', shoes: '#efefef' } },
    boss: { skin: SK.tan, adult: true, build: 1.3, hair: { style: 'buzz', color: '#3a2a22' }, mustache: '#3a2a22', outfit: { type: 'apron', main: '#ffffff', apron: '#c0392b', pants: '#2c2c34', shoes: '#222' } },
    teacher: { skin: SK.light, adult: true, hair: { style: 'old', color: '#8a7a6a' }, glasses: 'round', outfit: { type: 'sweater', main: '#8a6d4a', trim: '#6d5437', pants: '#4a4a52', shoes: '#2a2a2a' } },
  };
  // background students
  const ST_HAIR = ['#2a1d16', '#6b4022', '#c99a4b', '#1b1b1b', '#9c4a24', '#3d2a1f'];
  const ST_TOP = ['#e86f2c', '#3f7dd6', '#4fae63', '#e0b23b', '#8d5bc2', '#d9435c', '#2fb3b3', '#f0f0f0'];
  const ST_STYLE = ['short', 'messy', 'long', 'bob', 'ponytail', 'curly', 'buzz', 'spiky'];
  const ST_SKIN = [SK.pale, SK.light, SK.tan, SK.brown, SK.dark, SK.light];
  for (let i = 0; i < 16; i++) {
    const r = MP.rng(1000 + i * 77);
    const st = ST_STYLE[Math.floor(r() * ST_STYLE.length)];
    MP.CAST['kid' + i] = {
      skin: ST_SKIN[Math.floor(r() * ST_SKIN.length)],
      girl: st === 'long' || st === 'bob' || st === 'ponytail',
      hair: { style: st, color: ST_HAIR[Math.floor(r() * ST_HAIR.length)] },
      outfit: { type: r() < 0.5 ? 'tee' : 'hoodie', main: ST_TOP[Math.floor(r() * ST_TOP.length)], pants: r() < 0.5 ? '#2f3b55' : '#3b3b42', shoes: '#efefef', stripes: r() < 0.25 },
    };
  }

  // outfit variants used by the storyboard
  const C0 = MP.CAST;
  const variant = (base, patch) => { const b = JSON.parse(JSON.stringify(C0[base])); const o = Object.assign({}, b.outfit, patch.outfit || {}); return Object.assign(b, patch, { outfit: o }); };
  C0.cody_tee = variant('cody', { outfit: { type: 'tee', main: '#ffffff', pants: '#c8191f', shoes: 'sneakRed', cargo: true } });
  C0.cody_jeans = variant('cody', { outfit: { pants: '#3d5f93', noCargo: true } });
  C0.cody_tee_jeans = variant('cody', { outfit: { type: 'tee', main: '#ffffff', pants: '#3d5f93', shoes: 'sneakRed' } });
  C0.cody_suit = variant('cody', { headphones: false, outfit: { type: 'suit', main: '#3a3f4c', shirt: '#ffffff', tie: '#9b1c27', pants: '#353a46', shoes: '#141414', short: true } });
  C0.val_hoodie = variant('val', { handColor: '#cf1f27', outfit: { type: 'hoodie_zip', main: '#cf1f27', shirt: '#f3e6d6', pants: '#26242f', shoes: '#f4f4f4', noCargo: true, long: true } });
  C0.val_dinner = variant('val', { necklace: true, outfit: { type: 'dress', main: '#7b1d2e', shoes: '#1a1a1a' } });
  C0.val_agent = variant('val', { glasses: 'shades', earpiece: true, outfit: { type: 'suit', main: '#141419', shirt: '#f2f2f2', tie: '#0d0d10', pants: '#141419', shoes: '#0b0b0b' } });
  C0.dad_shades = variant('dad', { glasses: 'shades' });
  C0.thug1 = variant('guard1', { skin: SK.tan, build: 1.45, tall: 1.1, earpiece: false, hair: { style: 'buzz', color: '#1d1714' }, outfit: { main: '#2c2d33', pants: '#26272c', tie: '#5c1018' } });
  C0.thug2 = variant('guard2', { skin: SK.light, build: 1.45, tall: 1.12, earpiece: false, hair: { style: 'bald' }, outfit: { main: '#2c2d33', pants: '#26272c', tie: '#5c1018' } });
  const G_SUIT = ['#1d1f27', '#2b2f3d', '#3a2f2a', '#23262e', '#4a4f5c'], G_DRESS = ['#7b1d2e', '#1d3b6b', '#2e6b4f', '#5b2a6e', '#b8862e', '#1a1a1a'];
  for (let i = 0; i < 14; i++) {
    const r = MP.rng(5000 + i * 31), girl = i % 2 === 1;
    const pick = (a) => a[Math.floor(r() * a.length)];
    C0['guest' + i] = girl
      ? { skin: pick(ST_SKIN), girl: true, adult: true, hair: { style: pick(['long', 'bun', 'bob', 'ponytail']), color: pick(ST_HAIR) }, earrings: '#f0c14b', necklace: r() < 0.5, outfit: { type: 'dress', main: pick(G_DRESS), shoes: '#141414' } }
      : { skin: pick(ST_SKIN), adult: true, build: 1.1 + r() * 0.2, hair: { style: pick(['slick', 'buzz', 'short', 'old', 'bald']), color: pick(ST_HAIR) }, mustache: r() < 0.3 ? '#3a2a22' : false, brows: 'heavy', glasses: r() < 0.2 ? 'shades' : false, outfit: { type: 'suit', main: pick(G_SUIT), shirt: '#f4f4f4', tie: pick(['#6b1520', '#0d0d10', '#1d3b6b']), pants: '#1f2026', shoes: '#141414' } };
  }

  // ---------- assets ----------
  MP.assets = MP.assets || {};
  // hero head art anchors (pixels in hero_head_flat.png)
  const HERO = { pivotX: 555, pivotY: 800, scale: 0.5 };
  const hp = (ax, ay) => [(ax - HERO.pivotX) * HERO.scale, -700 + (ay - HERO.pivotY) * HERO.scale];
  const HEROF = { eyeL: hp(537, 603), eyeR: hp(699, 609), mouth: hp(565, 714), eyeRx: 15 * HERO.scale, eyeRy: 42 * HERO.scale, faceC: hp(580, 600) };

  // ---------- poses (hand targets for the screen-left arm "L" and screen-right arm "R") ----------
  // coordinates: feet at (0,0), up is negative y. R targets are given directly (not mirrored).
  const P = {
    idle: { L: [-116, -388], R: [116, -388] },
    relaxed: { L: [-128, -420], R: [128, -420] },
    hips: { L: [-112, -455, 'out'], R: [112, -455, 'out'] },
    crossed: { L: [62, -560], R: [-62, -585], front: true },
    phoneL: { L: [-128, -830, 'down'], R: [116, -388] },
    phoneR: { L: [-116, -388], R: [128, -830, 'down'] },
    textR: { L: [-116, -388], R: [30, -600] },
    textBoth: { L: [-36, -590], R: [36, -590] },
    pointR: { L: [-116, -388], R: [360, -640] },
    pointL: { L: [-360, -640], R: [116, -388] },
    pointUpR: { L: [-116, -388], R: [190, -930] },
    pointMe: { L: [-116, -388], R: [0, -600] },
    waveR: { L: [-116, -388], R: [235, -900, 'out'] },
    scratchR: { L: [-116, -388], R: [62, -935, 'out'] },
    scratchL: { L: [-62, -935, 'out'], R: [116, -388] },
    chinR: { L: [-40, -560], R: [18, -712] },
    facepalm: { L: [-116, -388], R: [5, -790, 'out'] },
    shrug: { L: [-235, -640, 'in'], R: [235, -640, 'in'], shoulders: -14 },
    panic: { L: [-215, -985, 'out'], R: [215, -985, 'out'] },
    cheer: { L: [-190, -1000, 'out'], R: [190, -1000, 'out'] },
    hold: { L: [-60, -545], R: [60, -545] },
    carry: { L: [-78, -585], R: [78, -585] },
    offerR: { L: [-116, -388], R: [235, -600] },
    nervous: { L: [-28, -500], R: [28, -500] },
    fist: { L: [-116, -388], R: [120, -640] },
    grabL: { L: [-330, -600], R: [116, -388] },
    stopR: { L: [-116, -388], R: [270, -720] },
    earpiece: { L: [-116, -388], R: [-6, -765, 'down'] },
    sleeve: { L: [-116, -388], R: [30, -660] },
    handsUp: { L: [-200, -880, 'out'], R: [200, -880, 'out'] },
    thinking: { L: [40, -575], R: [15, -712] },
    behind: { L: [-95, -440], R: [95, -440], hidden: true },
    hug: { L: [-270, -700, 'in'], R: [-170, -668], front: true },
    salute: { L: [-116, -388], R: [70, -960, 'out'] },
    handR: { L: [-116, -388], R: [190, -470, 'down'] },
  };
  MP.POSES = P;

  function lerpPose(a, b, t) {
    const pa = P[a] || P.idle, pb = P[b] || P.idle;
    const m = (u, v) => [MP.lerp(u[0], v[0], t), MP.lerp(u[1], v[1], t), (t < 0.5 ? u : v)[2]];
    return { L: m(pa.L, pb.L), R: m(pa.R, pb.R), front: (t < 0.5 ? pa : pb).front, shoulders: MP.lerp(pa.shoulders || 0, pb.shoulders || 0, t), hidden: (t < 0.5 ? pa : pb).hidden };
  }

  // ---------- body pieces ----------
  function torsoPath(bw, top, bot, flare = 1) {
    const p = new Path2D();
    const sh = 108 * bw, bt = 116 * bw * flare;
    p.moveTo(-sh + 26, top);
    p.quadraticCurveTo(-sh - 4, top + 4, -sh - 6, top + 52);
    p.lineTo(-bt, bot - 14);
    p.quadraticCurveTo(-bt, bot, -bt + 16, bot);
    p.lineTo(bt - 16, bot);
    p.quadraticCurveTo(bt, bot, bt, bot - 14);
    p.lineTo(sh + 6, top + 52);
    p.quadraticCurveTo(sh + 4, top + 4, sh - 26, top);
    p.quadraticCurveTo(0, top - 10, -sh + 26, top);
    p.closePath();
    return p;
  }

  function star(cx, cy, r) {
    const p = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      i ? p.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : p.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    p.closePath();
    return p;
  }

  function drawLegs(ctx, d, st, bw, SD = 0) {
    const o = d.outfit;
    const hipY = -430 + SD, ankY = -36;
    const sw = st.walk ? Math.sin(st.walk * Math.PI * 2) * 0.32 : 0;
    const legs = [-1, 1];
    for (const s of legs) {
      const hx = s * 48 * bw;
      const ang = s * sw; // swing
      const len = hipY - ankY;
      const ax = hx + Math.sin(ang) * -len * 0.35 * s * s + (st.walk ? Math.sin(ang) * 120 : 0);
      const ay = ankY + (st.walk ? Math.max(0, Math.sin((st.walk + (s > 0 ? 0.5 : 0)) * Math.PI * 2)) * -26 : 0);
      const lx = ax + s * (o.type === 'dress' ? -4 : 4);
      const legColor = o.type === 'dress' ? d.skin : o.pants || '#333';
      const wTop = o.type === 'dress' ? 30 : 44 * Math.min(bw, 1.3);
      const wBot = o.type === 'dress' ? 24 : ((o.type === 'hoodie_zip' && !o.noCargo) || o.cargo ? 48 : 40) * Math.min(bw, 1.3);
      // shoe first (so pant cuff overlaps)
      drawShoe(ctx, d, lx, ay, s);
      const lp = capsule(hx, hipY, lx, ay - 26, wTop, wBot);
      part(ctx, lp, legColor, [hx - wTop, hipY, lx + wBot, ay], { hi: 0.22, lo: 0.32, sr: 0.3, streak: o.type !== 'dress' });
      if (SD) { // seated: thigh coming toward the camera, knee cap
        const kp = ellipse(hx + s * 4, hipY + 18, wTop * 1.18, 46);
        part(ctx, kp, legColor, [hx - wTop * 1.2, hipY - 28, hx + wTop * 1.2, hipY + 64], { hi: 0.3, lo: 0.25, sr: 0.5 });
      }
      if ((o.type === 'hoodie_zip' && !o.noCargo) || o.cargo) {
        // cargo pocket
        const px = hx + s * 24 - 18, py = -300;
        const pp = rrect(px, py, 40, 70, 6);
        part(ctx, pp, shade(o.pants, -0.08), [px, py, px + 40, py + 70], { lw: 6, spec: false, edge: 6 });
      }
      if (o.type === 'pajama' && o.dots) {
        ctx.save(); ctx.clip(lp); ctx.fillStyle = o.dots;
        for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(hx + ((k % 2) - 0.5) * 30, hipY + 40 + k * 50, 6, 0, 7); ctx.fill(); }
        ctx.restore();
      }
    }
  }

  function drawShoe(ctx, d, x, y, s) {
    const o = d.outfit;
    if (o.type === 'pajama') {
      const p = ellipse(x + s * 6, y - 22, 52, 32);
      part(ctx, p, o.socks || '#fff', [x - 52, y - 54, x + 58, y + 10], { lw: 7 });
      // fuzz
      ctx.save(); ctx.strokeStyle = 'rgba(200,150,170,0.6)'; ctx.lineWidth = 3;
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - 40 + k * 15, y - 50); ctx.lineTo(x - 36 + k * 15, y - 42); ctx.stroke(); }
      ctx.restore();
      return;
    }
    if (o.type === 'dress') {
      const p = rrect(x - 30 + s * 6, y - 30, 60, 30, 12);
      part(ctx, p, o.shoes || '#111', [x - 30, y - 30, x + 30, y], { lw: 7 });
      return;
    }
    if (o.shoes === 'sneakRed') {
      const p = new Path2D();
      p.moveTo(x - 44 + s * 4, y); p.lineTo(x - 44 + s * 4, y - 30); p.quadraticCurveTo(x - 30, y - 52, x + s * 10, y - 50);
      p.quadraticCurveTo(x + 50 + s * 8, y - 40, x + 52 + s * 6, y - 12); p.lineTo(x + 52 + s * 6, y); p.closePath();
      part(ctx, p, '#d42a2f', [x - 44, y - 52, x + 58, y], { lw: 7, sr: 0.4 });
      const sole = rrect(x - 48 + s * 4, y - 16, 104, 18, 8);
      part(ctx, sole, '#ffffff', [x - 48, y - 16, x + 56, y + 2], { lw: 7, spec: false, edge: 4 });
      ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 12, y - 44); ctx.lineTo(x + 18, y - 40); ctx.moveTo(x - 6, y - 34); ctx.lineTo(x + 24, y - 30); ctx.stroke(); ctx.restore();
      return;
    }
    const p = new Path2D();
    p.moveTo(x - 42 + s * 4, y); p.lineTo(x - 42 + s * 4, y - 26); p.quadraticCurveTo(x - 28, y - 46, x + s * 8, y - 44);
    p.quadraticCurveTo(x + 46 + s * 8, y - 36, x + 48 + s * 6, y - 10); p.lineTo(x + 48 + s * 6, y); p.closePath();
    part(ctx, p, o.shoes || '#eee', [x - 42, y - 46, x + 54, y], { lw: 7 });
  }

  function drawTorso(ctx, d, st, bw) {
    const o = d.outfit;
    const top = -712, bot = o.type === 'dress' ? -470 : -388;
    const tp = torsoPath(bw, top, bot, o.type === 'hoodie_zip' ? 1.04 : 1);
    const box = [-120 * bw, top, 120 * bw, bot];
    if (o.type === 'dress') {
      // skirt
      const sk = new Path2D();
      sk.moveTo(-100 * bw, -480); sk.lineTo(-150 * bw, -230); sk.quadraticCurveTo(0, -205, 150 * bw, -230); sk.lineTo(100 * bw, -480); sk.closePath();
      part(ctx, sk, o.main, [-150 * bw, -480, 150 * bw, -210], { streak: true, specA: 0.5 });
    }
    if (o.type === 'hoodie_zip') {
      // hood bunched behind neck
      const hood = ellipse(0, top + 4, 112 * bw, 40);
      part(ctx, hood, shade(o.main, -0.25), [-112 * bw, top - 36, 112 * bw, top + 44], { spec: false });
    }
    part(ctx, tp, o.main, box, { streak: true, sr: 0.42 });
    if (st.back) return; // seen from behind: plain back of the top
    ctx.save();
    ctx.clip(tp);
    ctx.lineJoin = 'round';
    if (o.type === 'hoodie_zip') {
      // open zip showing white tee
      const sh = new Path2D();
      sh.moveTo(-40, top - 2); sh.lineTo(-34, bot + 4); sh.lineTo(34, bot + 4); sh.lineTo(40, top - 2); sh.closePath();
      part(ctx, sh, o.shirt, [-40, top, 40, bot], { lw: 7, hi: 0.1, lo: 0.18, edge: 8 });
      // drawstrings
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 30, top + 18); ctx.lineTo(s * 33, top + 125); ctx.stroke(); }
      for (const s of [-1, 1]) { const tip = rrect(s * 33 - 9, top + 122, 18, 22, 4); part(ctx, tip, '#ffffff', [0, 0, 1, 1], { lw: 5, flat: true }); }
      ctx.strokeStyle = MP.INK; ctx.lineWidth = 3;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 26, top + 18); ctx.lineTo(s * 29, top + 120); ctx.stroke(); }
      // star logo
      const sp = star(64 * bw, top + 108, 22);
      ctx.fillStyle = '#ffffff'; ctx.fill(sp);
      // waistband
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(-140, bot - 30, 280, 30);
      ctx.strokeStyle = 'rgba(20,10,20,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-140, bot - 30); ctx.lineTo(140, bot - 30); ctx.stroke();
    } else if (o.type === 'suit') {
      const sh = new Path2D();
      sh.moveTo(-44, top - 4); sh.lineTo(0, top + 150); sh.lineTo(44, top - 4); sh.closePath();
      part(ctx, sh, o.shirt, [-44, top, 44, top + 150], { lw: 6, spec: false, edge: 6 });
      const tie = new Path2D();
      tie.moveTo(-10, top + 6); tie.lineTo(10, top + 6); tie.lineTo(16, top + 120); tie.lineTo(0, top + 146); tie.lineTo(-16, top + 120); tie.closePath();
      part(ctx, tie, o.tie, [-16, top, 16, top + 146], { lw: 5, edge: 4, specA: 0.5 });
      ctx.strokeStyle = MP.INK; ctx.lineWidth = 6;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 46, top); ctx.lineTo(s * 70, top + 60); ctx.lineTo(s * 20, top + 175); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, top + 160); ctx.lineTo(0, bot); ctx.stroke();
      ctx.fillStyle = MP.INK;
      for (const y of [top + 200, top + 250]) { ctx.beginPath(); ctx.arc(10, y, 6, 0, 7); ctx.fill(); }
      // pocket square
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-82 * bw, top + 92, 26, 8);
    } else if (o.type === 'sweater' || o.type === 'hoodie') {
      if (o.type === 'hoodie') {
        const hood = ellipse(0, top + 6, 100 * bw, 32);
        ctx.fillStyle = shade(o.main, -0.2); ctx.fill(hood); ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.stroke(hood);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 22, top + 20); ctx.lineTo(s * 24, top + 120); ctx.stroke(); }
        const pk = rrect(-70, bot - 120, 140, 76, 18);
        ctx.fillStyle = shade(o.main, -0.12); ctx.fill(pk); ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.stroke(pk);
      } else {
        const col = ellipse(0, top + 2, 46, 22);
        ctx.fillStyle = o.trim || shade(o.main, -0.2); ctx.fill(col); ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.stroke(col);
        ctx.fillStyle = o.trim || shade(o.main, -0.2);
        ctx.fillRect(-140, bot - 26, 280, 26);
        ctx.strokeStyle = MP.INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-140, bot - 26); ctx.lineTo(140, bot - 26); ctx.stroke();
        if (d.girl) { // little heart / cable knit hints
          ctx.strokeStyle = 'rgba(120,40,60,0.35)'; ctx.lineWidth = 4;
          for (const x of [-50, 0, 50]) { ctx.beginPath(); for (let y = top + 50; y < bot - 40; y += 24) { ctx.moveTo(x - 8, y); ctx.lineTo(x, y + 12); ctx.lineTo(x + 8, y); } ctx.stroke(); }
        }
      }
    } else if (o.type === 'tee' || o.type === 'pajama' || o.type === 'apron') {
      const col = ellipse(0, top + 2, 44, 20);
      ctx.fillStyle = shade(o.main, -0.15); ctx.fill(col); ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.stroke(col);
      if (o.stripes) { ctx.fillStyle = 'rgba(30,30,60,0.35)'; for (let y = top + 50; y < bot; y += 44) ctx.fillRect(-140, y, 280, 16); }
      if (o.type === 'pajama') { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(-70 + (k % 3) * 70, top + 60 + Math.floor(k / 3) * 90, 7, 0, 7); ctx.fill(); } }
      if (o.type === 'apron') {
        const ap = new Path2D(); ap.moveTo(-70, top + 70); ap.lineTo(70, top + 70); ap.lineTo(90, bot + 10); ap.lineTo(-90, bot + 10); ap.closePath();
        part(ctx, ap, o.apron, [-90, top + 70, 90, bot], { lw: 6 });
        ctx.strokeStyle = MP.INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, top + 70); ctx.lineTo(-40, top); ctx.moveTo(60, top + 70); ctx.lineTo(40, top); ctx.stroke();
      }
    } else if (o.type === 'jacket') {
      const inner = new Path2D(); inner.moveTo(-48, top); inner.lineTo(-40, bot + 4); inner.lineTo(40, bot + 4); inner.lineTo(48, top); inner.closePath();
      part(ctx, inner, o.inner, [-48, top, 48, bot], { lw: 6, spec: false, edge: 6 });
      ctx.strokeStyle = o.gold ? '#e2b84a' : '#aaa'; ctx.lineWidth = 5;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 46, top + 10); ctx.lineTo(s * 40, bot); ctx.stroke(); }
      const colL = new Path2D(); colL.moveTo(-50, top - 6); colL.lineTo(-95, top + 6); colL.lineTo(-60, top + 70); colL.closePath();
      const colR = new Path2D(); colR.moveTo(50, top - 6); colR.lineTo(95, top + 6); colR.lineTo(60, top + 70); colR.closePath();
      for (const c of [colL, colR]) part(ctx, c, shade(o.main, 0.12), [-95, top - 6, 95, top + 70], { lw: 6, edge: 5 });
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-140, bot - 24, 280, 24);
      if (o.gold) { ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.arc(-70 * bw, top + 140, 9, 0, 7); ctx.fill(); }
    } else if (o.type === 'dress') {
      ctx.fillStyle = d.skin; const nk = new Path2D(); nk.moveTo(-60, top - 4); nk.quadraticCurveTo(0, top + 90, 60, top - 4); nk.closePath(); ctx.fill(nk);
      ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.stroke(nk);
    }
    ctx.restore();
    // re-stroke outline over interior details
    ctx.strokeStyle = MP.INK; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(tp);
    if (d.necklace) { ctx.strokeStyle = '#f0c14b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, top - 10, 44, 0.35, Math.PI - 0.35); ctx.stroke(); ctx.fillStyle = '#f0c14b'; ctx.beginPath(); ctx.arc(0, top + 36, 7, 0, 7); ctx.fill(); }
  }

  function drawHeadphones(ctx, bw) {
    const top = -712;
    // band hanging round the neck
    ctx.strokeStyle = '#26262c'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.ellipse(0, top + 2, 70 * bw, 26, 0, 0, Math.PI); ctx.stroke();
    for (const s of [-1, 1]) {
      const cx = s * 60 * bw, cy = top + 34;
      const cup = ellipse(cx, cy, 30, 36, s * 0.25);
      part(ctx, cup, '#2f3038', [cx - 34, cy - 40, cx + 34, cy + 40], { hi: 0.35, specA: 0.55, sr: 0.5, lw: 8 });
      const inner = ellipse(cx + s * 9, cy, 15, 22, s * 0.25);
      ctx.fillStyle = '#4a4b55'; ctx.fill(inner); ctx.strokeStyle = MP.INK; ctx.lineWidth = 4; ctx.stroke(inner);
    }
  }

  function drawArm(ctx, d, st, side, target, bw, shoulders) {
    const o = d.outfit;
    const sx = side * 104 * bw, sy = -672 + (shoulders || 0);
    let [tx, ty, bend] = target;
    if (side * tx > 0) tx += side * (bw - 1) * 104;
    const l1 = 160, l2 = 155;
    const c1 = ik(sx, sy, tx, ty, l1, l2, 1), c2 = ik(sx, sy, tx, ty, l1, l2, -1);
    let pick;
    if (bend === 'in') pick = side * c1[0] < side * c2[0] ? c1 : c2;
    else if (bend === 'down') pick = c1[1] > c2[1] ? c1 : c2;
    else pick = side * c1[0] > side * c2[0] ? c1 : c2;
    const EX = pick[0], EY = pick[1], HX = pick[2], HY = pick[3];
    const sleeve = o.type === 'dress' ? d.skin : o.type === 'apron' || o.type === 'tee' || o.type === 'pajama' ? o.main : o.main;
    const forearm = o.type === 'tee' || o.type === 'apron' || o.type === 'dress' || o.short ? d.skin : sleeve;
    const r1 = o.type === 'dress' ? 22 : 30 * Math.min(bw, 1.35), r2 = o.type === 'dress' ? 19 : 27 * Math.min(bw, 1.35);
    const up = capsule(sx, sy, EX, EY, r1, r2 * 0.98);
    part(ctx, up, sleeve, [Math.min(sx, EX) - r1, Math.min(sy, EY) - r1, Math.max(sx, EX) + r1, Math.max(sy, EY) + r1], { hi: 0.3, sr: 0.45 });
    const fa = capsule(EX, EY, HX, HY, r2 * (forearm === d.skin ? 0.72 : 1), r2 * (forearm === d.skin ? 0.66 : 0.95));
    part(ctx, fa, forearm, [Math.min(EX, HX) - r2, Math.min(EY, HY) - r2, Math.max(EX, HX) + r2, Math.max(EY, HY) + r2], { hi: 0.3, sr: 0.45 });
    if (o.type === 'tee' || o.type === 'apron' || o.type === 'pajama') {
      // short sleeve end
      const mx = MP.lerp(sx, EX, 0.55), my = MP.lerp(sy, EY, 0.55);
      const up2 = capsule(sx, sy, mx, my, r1 * 1.05, r1 * 1.05);
      part(ctx, up2, sleeve, [mx - r1, my - r1, sx + r1, sy + r1], { spec: false });
    }
    if (o.short) {
      // sleeve stops around the elbow (cousin's 8th-grade suit) + white shirt cuff
      const ex2 = MP.lerp(EX, HX, 0.12), ey2 = MP.lerp(EY, HY, 0.12);
      const cuffS = capsule(EX, EY, ex2, ey2, r2 * 0.98, r2 * 0.98);
      part(ctx, cuffS, sleeve, [EX - r2, EY - r2, EX + r2, EY + r2], { spec: false, lw: 7 });
    }
    if (o.type === 'hoodie_zip' || o.type === 'hoodie') {
      // cuff
      const cx = MP.lerp(EX, HX, 0.86), cy = MP.lerp(EY, HY, 0.86);
      const cuff = capsule(cx, cy, MP.lerp(EX, HX, 0.97), MP.lerp(EY, HY, 0.97), r2 * 0.98, r2 * 0.98);
      part(ctx, cuff, shade(sleeve, -0.12), [cx - r2, cy - r2, cx + r2, cy + r2], { spec: false, lw: 7 });
    }
    // hand (round mitt)
    const hr = 27 * Math.min(bw, 1.3);
    const hand = ellipse(HX, HY, hr, hr * 1.05);
    part(ctx, hand, d.handColor || d.skin, [HX - hr, HY - hr, HX + hr, HY + hr], { hi: 0.35, specA: 0.5, sr: 0.55, lw: 8 });
    return [HX, HY];
  }

  // ---------- hair ----------
  function hairBack(ctx, h, R, t) {
    if (!h) return;
    const c = h.color;
    if (h.style === 'long') {
      const p = new Path2D();
      const sway = Math.sin(t * 1.3) * 4;
      p.moveTo(-R * 1.02, -R * 0.15);
      p.bezierCurveTo(-R * 1.5, R * 0.6, -R * 1.1 + sway, R * 1.5, -R * 1.5 + sway, R * 2.75);
      p.quadraticCurveTo(-R * 1.05, R * 2.95, -R * 0.6, R * 2.7);
      p.quadraticCurveTo(0, R * 2.95, R * 0.6, R * 2.7);
      p.quadraticCurveTo(R * 1.05, R * 2.95, R * 1.5 + sway, R * 2.75);
      p.bezierCurveTo(R * 1.1 + sway, R * 1.5, R * 1.5, R * 0.6, R * 1.02, -R * 0.15);
      p.arc(0, -R * 0.1, R * 1.05, 0, Math.PI, true);
      p.closePath();
      part(ctx, p, c, [-R * 1.45, -R * 1.2, R * 1.45, R * 2.5], { hi: 0.18, lo: 0.25, specA: 0.25 });
      // wave strands
      ctx.save(); ctx.clip(p);
      ctx.strokeStyle = MP.MATTE ? 'rgba(10,8,20,0.22)' : 'rgba(255,240,240,0.28)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        ctx.beginPath(); const x0 = s * R * (1.0 + k * 0.18);
        ctx.moveTo(x0, R * 0.3); ctx.bezierCurveTo(x0 + s * 20, R * 0.9, x0 - s * 24, R * 1.4, x0 + s * 12, R * 2.1); ctx.stroke();
      }
      ctx.restore();
    } else if (h.style === 'ponytail') {
      const p = ellipse(R * 0.95, R * 0.35, R * 0.35, R * 0.85, -0.35);
      part(ctx, p, c, [R * 0.6, -R * 0.5, R * 1.3, R * 1.2], {});
    } else if (h.style === 'bob') {
      const p = new Path2D(); p.arc(0, -R * 0.05, R * 1.12, Math.PI * 0.95, Math.PI * 0.05, false); p.lineTo(R * 1.12, R * 0.75); p.quadraticCurveTo(0, R * 0.95, -R * 1.12, R * 0.75); p.closePath();
      part(ctx, p, c, [-R * 1.12, -R * 1.2, R * 1.12, R * 0.9], {});
    } else if (h.style === 'bun') {
      const p = ellipse(0, -R * 1.12, R * 0.42, R * 0.36);
      part(ctx, p, c, [-R * 0.42, -R * 1.5, R * 0.42, -R * 0.76], { streak: true });
    }
  }

  function glossArc(ctx, clip, R, cy, a = 0.42) {
    if (MP.MATTE) return;
    ctx.save(); ctx.clip(clip);
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineCap = 'round';
    ctx.lineWidth = R * 0.09;
    ctx.setLineDash([R * 0.16, R * 0.09]);
    ctx.beginPath(); ctx.arc(0, cy, R * 0.78, Math.PI * 1.08, Math.PI * 1.62); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function hairFront(ctx, h, R, turn) {
    if (!h) return;
    const c = h.color, s = h.style;
    const tx = turn * R * 0.12;
    let p;
    if (s === 'long' || s === 'bob' || s === 'ponytail' || s === 'bun') {
      p = new Path2D();
      p.moveTo(-R * 1.06, R * 0.25);
      p.arc(tx, -R * 0.08, R * 1.08, Math.PI * 0.96, Math.PI * 2.04);
      p.lineTo(R * 1.06, R * 0.35);
      p.quadraticCurveTo(R * 0.82, -R * 0.18, R * 0.42 + tx, -R * 0.42);
      p.quadraticCurveTo(R * 0.05 + tx, -R * 0.2, -R * 0.2 + tx, -R * 0.38); // side part fringe
      p.quadraticCurveTo(-R * 0.6, -R * 0.25, -R * 0.8, R * 0.3);
      p.closePath();
      part(ctx, p, c, [-R * 1.1, -R * 1.2, R * 1.1, R * 0.4], { hi: 0.2, lo: 0.28, specA: 0.3 });
      glossArc(ctx, p, R, -R * 0.08, 0.38);
      if (s === 'bun') hairBack(ctx, h, R, 0);
    } else if (s === 'slick') {
      p = new Path2D();
      p.moveTo(-R * 1.04, R * 0.05);
      p.arc(0, 0, R * 1.04, Math.PI, Math.PI * 2);
      p.lineTo(R * 1.04, R * 0.05);
      p.quadraticCurveTo(R * 0.9, -R * 0.5, R * 0.3, -R * 0.62);
      p.quadraticCurveTo(-R * 0.5, -R * 0.7, -R * 0.92, -R * 0.35);
      p.lineTo(-R * 0.98, R * 0.1);
      p.closePath();
      part(ctx, p, c, [-R * 1.05, -R * 1.05, R * 1.05, R * 0.1], { hi: 0.3, specA: 0.45 });
      ctx.save(); ctx.clip(p); ctx.strokeStyle = MP.MATTE ? 'rgba(10,8,20,0.25)' : 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4;
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-R * 0.7 + k * R * 0.35, -R * 0.7); ctx.quadraticCurveTo(-R * 0.5 + k * R * 0.35, -R * 0.95, -R * 0.1 + k * R * 0.35, -R * 0.98); ctx.stroke(); }
      ctx.restore();
    } else if (s === 'buzz' || s === 'short') {
      p = new Path2D();
      const low = s === 'short' ? -R * 0.35 : -R * 0.45;
      p.moveTo(-R * 1.02, -R * 0.1);
      p.arc(0, 0, R * 1.03, Math.PI * 1.03, Math.PI * 1.97);
      p.quadraticCurveTo(R * 0.6, low - 10, 0, low);
      p.quadraticCurveTo(-R * 0.6, low - 10, -R * 1.02, -R * 0.1);
      p.closePath();
      part(ctx, p, c, [-R, -R * 1.05, R, low], { hi: 0.25, specA: 0.35 });
      if (s === 'short') glossArc(ctx, p, R, 0, 0.3);
    } else if (s === 'curly') {
      p = new Path2D();
      const n = 11;
      p.moveTo(-R * 1.05, R * 0.05);
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + (i / n) * Math.PI;
        const rr = R * 1.18;
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr - R * 0.05;
        p.arc(x, y, R * 0.24, a - Math.PI * 0.6, a + Math.PI * 0.6);
      }
      p.lineTo(R * 1.0, R * 0.0);
      p.quadraticCurveTo(R * 0.5, -R * 0.55, 0, -R * 0.55);
      p.quadraticCurveTo(-R * 0.5, -R * 0.55, -R * 1.0, R * 0.0);
      p.closePath();
      part(ctx, p, c, [-R * 1.4, -R * 1.5, R * 1.4, R * 0.1], { hi: 0.2, specA: 0.3 });
      ctx.save(); ctx.clip(p); ctx.strokeStyle = MP.MATTE ? 'rgba(10,8,20,0.2)' : 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4;
      for (let i = 0; i < 14; i++) { const a = Math.PI * (1.05 + i * 0.065); ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95 - 10, 12, 0, Math.PI * 1.3); ctx.stroke(); }
      ctx.restore();
    } else if (s === 'quiff') {
      p = new Path2D();
      p.moveTo(-R * 1.03, R * 0.0);
      p.arc(0, 0, R * 1.03, Math.PI, Math.PI * 1.55);
      p.bezierCurveTo(R * 0.1, -R * 1.45, R * 0.9, -R * 1.5, R * 1.15, -R * 0.95);
      p.quadraticCurveTo(R * 1.1, -R * 0.4, R * 1.03, R * 0.0);
      p.quadraticCurveTo(R * 0.85, -R * 0.5, R * 0.45, -R * 0.6);
      p.quadraticCurveTo(-R * 0.3, -R * 0.42, -R * 0.75, -R * 0.55);
      p.quadraticCurveTo(-R * 0.95, -R * 0.3, -R * 1.03, R * 0.0);
      p.closePath();
      part(ctx, p, c, [-R * 1.05, -R * 1.5, R * 1.15, R * 0.05], { hi: 0.3, specA: 0.5, streak: true });
      glossArc(ctx, p, R, -R * 0.15, 0.45);
    } else if (s === 'messy' || s === 'spiky') {
      p = new Path2D();
      p.moveTo(-R * 1.05, R * 0.1);
      const spikes = s === 'spiky' ? 9 : 7;
      for (let i = 0; i <= spikes; i++) {
        const a = Math.PI * (1.0 + i / spikes);
        const r1 = R * (s === 'spiky' ? 1.35 : 1.18), r0 = R * 1.0;
        const am = a - Math.PI / spikes / 2;
        p.lineTo(Math.cos(am) * r0, Math.sin(am) * r0);
        p.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      }
      p.lineTo(R * 1.05, R * 0.1);
      p.quadraticCurveTo(R * 0.7, -R * 0.45, R * 0.3, -R * 0.3);
      p.lineTo(R * 0.1, -R * 0.55); p.lineTo(-R * 0.15, -R * 0.3); p.lineTo(-R * 0.4, -R * 0.5);
      p.quadraticCurveTo(-R * 0.8, -R * 0.4, -R * 1.05, R * 0.1);
      p.closePath();
      part(ctx, p, c, [-R * 1.35, -R * 1.4, R * 1.35, R * 0.1], { hi: 0.25, specA: 0.35 });
      glossArc(ctx, p, R, 0, 0.32);
    } else if (s === 'old') {
      for (const sd of [-1, 1]) {
        const q = new Path2D();
        q.moveTo(sd * R * 0.98, R * 0.15); q.quadraticCurveTo(sd * R * 1.15, -R * 0.4, sd * R * 0.7, -R * 0.75);
        q.quadraticCurveTo(sd * R * 0.75, -R * 0.3, sd * R * 0.8, R * 0.2); q.closePath();
        part(ctx, q, c, [-R * 1.15, -R * 0.8, R * 1.15, R * 0.2], { spec: false });
      }
    }
  }

  // ---------- face ----------
  function blinkAmount(t, seed) {
    const period = 3.1 + (seed % 7) * 0.23;
    const ph = ((t + seed * 0.37) % period) / period;
    const w = 0.045;
    if (ph < w) return Math.sin((ph / w) * Math.PI);
    return 0;
  }

  function drawEye(ctx, x, y, rx, ry, type, side, look, blink, lw) {
    ctx.save();
    ctx.fillStyle = '#17171f'; ctx.strokeStyle = '#17171f'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lx = look[0] * rx * 0.6, ly = look[1] * ry * 0.3;
    if (type === 'closed' || blink > 0.85) {
      ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - rx * 1.5, y + 2); ctx.quadraticCurveTo(x, y + ry * 0.45, x + rx * 1.5, y + 2); ctx.stroke();
    } else if (type === 'happy') {
      ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - rx * 1.6, y + ry * 0.3); ctx.quadraticCurveTo(x, y - ry * 0.9, x + rx * 1.6, y + ry * 0.3); ctx.stroke();
    } else if (type === 'squint') {
      ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - side * rx * 1.5, y - ry * 0.5); ctx.lineTo(x + side * rx * 1.2, y); ctx.lineTo(x - side * rx * 1.5, y + ry * 0.5); ctx.stroke();
    } else if (type === 'wide' || type === 'shock') {
      const R = Math.max(rx, ry) * (type === 'shock' ? 1.0 : 0.9);
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = lw * 0.6;
      ctx.beginPath(); ctx.ellipse(x, y, R * 0.95, R, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#17171f'; ctx.beginPath(); ctx.arc(x + lx * 0.6, y + ly, R * (type === 'shock' ? 0.22 : 0.38), 0, 7); ctx.fill();
    } else {
      let h = ry * (1 - blink);
      ctx.beginPath(); ctx.ellipse(x + lx, y + ly, rx, Math.max(h, 2), 0, 0, 7); ctx.fill();
      // highlight
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(x + lx + rx * 0.3, y + ly - ry * 0.38, rx * 0.36, ry * 0.2, 0, 0, 7); ctx.fill();
      if (type === 'half' || type === 'smug' || type === 'bored' || type === 'angry' || type === 'sad') {
        // eyelid line cutting the top
        ctx.fillStyle = ctx.__skin || '#fbeee1';
        ctx.beginPath();
        if (type === 'angry') { ctx.moveTo(x - rx * 2, y - ry * 1.4); ctx.lineTo(x + rx * 2, y - ry * 1.4); ctx.lineTo(x + rx * 2, y - ry * (0.15 + side * 0.35)); ctx.lineTo(x - rx * 2, y - ry * (0.15 - side * 0.35)); }
        else if (type === 'sad') { ctx.moveTo(x - rx * 2, y - ry * 1.4); ctx.lineTo(x + rx * 2, y - ry * 1.4); ctx.lineTo(x + rx * 2, y - ry * (0.35 - side * 0.3)); ctx.lineTo(x - rx * 2, y - ry * (0.35 + side * 0.3)); }
        else { ctx.rect(x - rx * 2, y - ry * 1.4, rx * 4, ry * (type === 'bored' ? 1.35 : 1.15)); }
        ctx.closePath(); ctx.fill();
        ctx.lineWidth = lw * 0.8; ctx.strokeStyle = '#17171f';
        ctx.beginPath();
        if (type === 'angry') { ctx.moveTo(x - rx * 1.6, y - ry * (0.15 - side * 0.3)); ctx.lineTo(x + rx * 1.6, y - ry * (0.15 + side * 0.3)); }
        else if (type === 'sad') { ctx.moveTo(x - rx * 1.6, y - ry * (0.35 + side * 0.25)); ctx.lineTo(x + rx * 1.6, y - ry * (0.35 - side * 0.25)); }
        else { const yy = y - ry * 1.4 + ry * (type === 'bored' ? 1.35 : 1.15); ctx.moveTo(x - rx * 1.7, yy); ctx.lineTo(x + rx * 1.7, yy); }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawMouth(ctx, x, y, w, type, open, lw, skin) {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2a1418'; ctx.lineWidth = lw;
    const o = MP.clamp(open, 0, 1);
    if (o > 0.08 || type === 'open' || type === 'gasp' || type === 'o' || type === 'grin' || type === 'yell') {
      let ow = w, oh = w * 0.35 + w * 0.75 * o;
      if (type === 'o') { ow = w * 0.42; oh = w * 0.5; }
      if (type === 'gasp') { ow = w * 0.6; oh = w * 0.85; }
      if (type === 'yell') { ow = w * 1.1; oh = w * 1.1; }
      if (type === 'grin') { ow = w * 1.15; oh = Math.max(oh, w * 0.6); }
      const p = new Path2D();
      if (type === 'grin' || type === 'open' || type === 'yell') {
        p.moveTo(x - ow / 2, y - oh * 0.25); p.quadraticCurveTo(x, y - oh * 0.32, x + ow / 2, y - oh * 0.25);
        p.quadraticCurveTo(x + ow * 0.45, y + oh * 0.85, x, y + oh * 0.8); p.quadraticCurveTo(x - ow * 0.45, y + oh * 0.85, x - ow / 2, y - oh * 0.25);
      } else { p.ellipse(x, y + oh * 0.2, ow / 2, oh / 2, 0, 0, 7); }
      ctx.fillStyle = '#7a1f2b'; ctx.fill(p);
      ctx.save(); ctx.clip(p);
      ctx.fillStyle = '#f07c8c'; ctx.beginPath(); ctx.ellipse(x, y + oh * 0.75, ow * 0.32, oh * 0.32, 0, 0, 7); ctx.fill();
      if (type === 'grin') { ctx.fillStyle = '#fff'; ctx.fillRect(x - ow / 2, y - oh * 0.35, ow, oh * 0.28); }
      ctx.restore();
      ctx.stroke(p);
    } else if (type === 'smile') {
      ctx.beginPath(); ctx.moveTo(x - w * 0.45, y - w * 0.08); ctx.quadraticCurveTo(x, y + w * 0.3, x + w * 0.45, y - w * 0.08); ctx.stroke();
    } else if (type === 'smirk') {
      ctx.beginPath(); ctx.moveTo(x - w * 0.35, y + w * 0.06); ctx.quadraticCurveTo(x + w * 0.1, y + w * 0.12, x + w * 0.45, y - w * 0.15); ctx.stroke();
    } else if (type === 'frown') {
      ctx.beginPath(); ctx.moveTo(x - w * 0.4, y + w * 0.12); ctx.quadraticCurveTo(x, y - w * 0.18, x + w * 0.4, y + w * 0.12); ctx.stroke();
    } else if (type === 'wobble') {
      ctx.beginPath(); ctx.moveTo(x - w * 0.5, y);
      for (let i = 1; i <= 6; i++) ctx.lineTo(x - w * 0.5 + (i * w) / 6, y + (i % 2 ? -1 : 1) * w * 0.09);
      ctx.stroke();
    } else if (type === 'teeth') {
      const p = rrect(x - w * 0.55, y - w * 0.18, w * 1.1, w * 0.36, w * 0.12);
      ctx.fillStyle = '#fff'; ctx.fill(p); ctx.stroke(p);
      ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y); ctx.lineTo(x + w * 0.55, y);
      for (let i = 1; i < 5; i++) { ctx.moveTo(x - w * 0.55 + (i * w * 1.1) / 5, y - w * 0.18); ctx.lineTo(x - w * 0.55 + (i * w * 1.1) / 5, y + w * 0.18); }
      ctx.stroke();
    } else { // flat
      ctx.beginPath(); ctx.moveTo(x - w * 0.3, y); ctx.lineTo(x + w * 0.3, y); ctx.stroke();
    }
    ctx.restore();
  }

  // expression presets: [eyes, mouth]
  const EXPR = {
    neutral: ['normal', 'flat'], smile: ['normal', 'smile'], happy: ['happy', 'grin'], laugh: ['happy', 'open'],
    smug: ['half', 'smirk'], bored: ['bored', 'flat'], shock: ['shock', 'gasp'], surprised: ['wide', 'o'], gasp: ['wide', 'gasp'],
    nervous: ['normal', 'wobble'], worried: ['sad', 'wobble'], sad: ['sad', 'frown'], angry: ['angry', 'frown'], stern: ['angry', 'flat'],
    grimace: ['wide', 'teeth'], awkward: ['normal', 'teeth'], yell: ['angry', 'yell'], blank: ['normal', 'flat'], sly: ['half', 'smile'],
    eyesclosed: ['closed', 'smile'], dreamy: ['happy', 'smile'], scared: ['shock', 'wobble'], deadpan: ['bored', 'flat'], squint: ['squint', 'grin'],
  };
  MP.EXPR = EXPR;

  function drawFace(ctx, d, st, t, cx, cy, R, isHero) {
    const ex = EXPR[st.expr || 'neutral'] || EXPR.neutral;
    const eyeT = st.eyes || ex[0], mouthT = st.mouth || ex[1];
    const blink = eyeT === 'normal' || eyeT === 'half' ? blinkAmount(t, d._seed || 1) : 0;
    const look = st.look || [0, 0];
    ctx.__skin = d.skin;
    const lw = isHero ? 4.5 : 6;
    let eL, eR, mP, rx, ry, mw;
    if (isHero) {
      eL = HEROF.eyeL; eR = HEROF.eyeR; mP = HEROF.mouth; rx = HEROF.eyeRx; ry = HEROF.eyeRy; mw = 36;
    } else {
      const turn = st.turn || 0;
      const sp = R * 0.34 * (1 - Math.abs(turn) * 0.15);
      const ox = turn * R * 0.32;
      eL = [cx + ox - sp, cy - R * 0.02]; eR = [cx + ox + sp, cy - R * 0.02]; mP = [cx + ox * 1.1, cy + R * 0.42];
      rx = R * 0.09; ry = R * 0.175; mw = R * 0.34;
    }
    if (d.glasses === 'shades' && !st.noShades) {
      // sunglasses cover eyes
      const gy = eL[1] - 2;
      const gp = new Path2D();
      gp.moveTo(eL[0] - R * 0.3, gy - R * 0.14); gp.lineTo(eL[0] + R * 0.2, gy - R * 0.14); gp.quadraticCurveTo(eL[0] + R * 0.2, gy + R * 0.2, eL[0] - R * 0.05, gy + R * 0.2); gp.quadraticCurveTo(eL[0] - R * 0.3, gy + R * 0.2, eL[0] - R * 0.3, gy - R * 0.14);
      gp.moveTo(eR[0] - R * 0.2, gy - R * 0.14); gp.lineTo(eR[0] + R * 0.3, gy - R * 0.14); gp.quadraticCurveTo(eR[0] + R * 0.3, gy + R * 0.2, eR[0] + R * 0.05, gy + R * 0.2); gp.quadraticCurveTo(eR[0] - R * 0.2, gy + R * 0.2, eR[0] - R * 0.2, gy - R * 0.14);
      part(ctx, gp, '#101016', [eL[0] - R * 0.3, gy - R * 0.14, eR[0] + R * 0.3, gy + R * 0.2], { hi: 0.15, specA: 0.7, sr: 0.25, sx: 0.25, sy: 0.3, lw: 5, edge: 3 });
      ctx.strokeStyle = '#101016'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(eL[0] + R * 0.2, gy - R * 0.1); ctx.lineTo(eR[0] - R * 0.2, gy - R * 0.1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(eL[0] - R * 0.18, gy - R * 0.06); ctx.lineTo(eL[0] - R * 0.08, gy + R * 0.08); ctx.moveTo(eR[0] - R * 0.08, gy - R * 0.06); ctx.lineTo(eR[0] + R * 0.02, gy + R * 0.08); ctx.stroke();
      if (eyeT === 'angry' || d.brows === 'heavy') {
        ctx.strokeStyle = '#17171f'; ctx.lineWidth = 7; ctx.beginPath();
        ctx.moveTo(eL[0] - R * 0.25, gy - R * 0.24); ctx.lineTo(eL[0] + R * 0.15, gy - R * (eyeT === 'angry' ? 0.14 : 0.22));
        ctx.moveTo(eR[0] + R * 0.25, gy - R * 0.24); ctx.lineTo(eR[0] - R * 0.15, gy - R * (eyeT === 'angry' ? 0.14 : 0.22)); ctx.stroke();
      }
    } else {
      drawEye(ctx, eL[0], eL[1], rx, ry, eyeT, -1, look, blink, lw);
      drawEye(ctx, eR[0], eR[1], rx, ry, eyeT, 1, look, blink, lw);
      if (d.girl && !isHero && eyeT !== 'closed' && eyeT !== 'happy') {
        ctx.strokeStyle = '#17171f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(eL[0] - rx * 1.2, eL[1] - ry * 0.75); ctx.lineTo(eL[0] - rx * 2.1, eL[1] - ry * 1.05); ctx.moveTo(eR[0] + rx * 1.2, eR[1] - ry * 0.75); ctx.lineTo(eR[0] + rx * 2.1, eR[1] - ry * 1.05); ctx.stroke();
      }
      // brows
      if (!isHero && (d.brows || eyeT === 'angry' || eyeT === 'sad' || eyeT === 'wide' || eyeT === 'shock')) {
        ctx.strokeStyle = '#17171f'; ctx.lineWidth = d.brows === 'heavy' ? 8 : 5; ctx.lineCap = 'round';
        const by = eL[1] - ry * 1.55;
        ctx.beginPath();
        if (eyeT === 'angry' || (d.brows === 'heavy' && eyeT !== 'sad' && eyeT !== 'wide' && eyeT !== 'shock')) {
          const k = eyeT === 'angry' ? 1 : 0.4;
          ctx.moveTo(eL[0] - rx * 2.2, by - 6 * k); ctx.lineTo(eL[0] + rx * 1.6, by + 10 * k);
          ctx.moveTo(eR[0] + rx * 2.2, by - 6 * k); ctx.lineTo(eR[0] - rx * 1.6, by + 10 * k);
        } else if (eyeT === 'sad') {
          ctx.moveTo(eL[0] - rx * 2.0, by + 8); ctx.lineTo(eL[0] + rx * 1.6, by - 6);
          ctx.moveTo(eR[0] + rx * 2.0, by + 8); ctx.lineTo(eR[0] - rx * 1.6, by - 6);
        } else if (d.brows === 'smug') {
          ctx.moveTo(eL[0] - rx * 2, by + 2); ctx.quadraticCurveTo(eL[0], by - 8, eL[0] + rx * 1.6, by + 2);
          ctx.moveTo(eR[0] - rx * 1.6, by - 8); ctx.quadraticCurveTo(eR[0], by - 16, eR[0] + rx * 2, by - 6);
        } else {
          ctx.moveTo(eL[0] - rx * 1.8, by - 4); ctx.quadraticCurveTo(eL[0], by - 12, eL[0] + rx * 1.8, by - 4);
          ctx.moveTo(eR[0] - rx * 1.8, by - 4); ctx.quadraticCurveTo(eR[0], by - 12, eR[0] + rx * 1.8, by - 4);
        }
        ctx.stroke();
      }
      if (d.glasses === 'round') {
        ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(eL[0], eL[1], R * 0.21, 0, 7); ctx.moveTo(eR[0] + R * 0.21, eR[1]); ctx.arc(eR[0], eR[1], R * 0.21, 0, 7);
        ctx.moveTo(eL[0] + R * 0.21, eL[1]); ctx.lineTo(eR[0] - R * 0.21, eR[1]); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(eL[0], eL[1], R * 0.15, 3.6, 4.4); ctx.moveTo(eR[0] + R * 0.15 * Math.cos(3.6), eR[1] + R * 0.15 * Math.sin(3.6)); ctx.arc(eR[0], eR[1], R * 0.15, 3.6, 4.4); ctx.stroke();
      }
    }
    if (d.mustache) {
      const mp = new Path2D(); const mx = mP[0], my = mP[1] - R * 0.14;
      mp.moveTo(mx, my - 6); mp.quadraticCurveTo(mx - R * 0.25, my - 14, mx - R * 0.32, my + 10); mp.quadraticCurveTo(mx - R * 0.15, my + 2, mx, my + 6);
      mp.quadraticCurveTo(mx + R * 0.15, my + 2, mx + R * 0.32, my + 10); mp.quadraticCurveTo(mx + R * 0.25, my - 14, mx, my - 6);
      part(ctx, mp, d.mustache, [mx - R * 0.32, my - 14, mx + R * 0.32, my + 10], { lw: 4, edge: 3 });
    }
    // mouth (talk overrides)
    const talk = st.talk || 0;
    let mt = mouthT;
    if (talk > 0.1 && (mt === 'flat' || mt === 'smile' || mt === 'smirk' || mt === 'frown' || mt === 'wobble')) mt = 'open';
    drawMouth(ctx, mP[0], mP[1], mw, mt, talk > 0.1 ? 0.2 + talk * 0.8 : mt === 'open' ? 0.5 : 0, isHero ? 4.5 : 5.5, d.skin);
    if (d.girl && !isHero && mt !== 'open' && mt !== 'gasp' && mt !== 'grin' && mt !== 'yell' && mt !== 'o') {
      ctx.fillStyle = 'rgba(214,80,110,0.35)'; ctx.beginPath(); ctx.ellipse(mP[0], mP[1] + 2, mw * 0.3, mw * 0.1, 0, 0, 7); ctx.fill();
    }
  }

  // ---------- emotes ----------
  function drawEmotes(ctx, st, cx, cy, R, t) {
    const em = st.emote; if (!em) return;
    const list = Array.isArray(em) ? em : [em];
    for (const e of list) {
      ctx.save();
      if (e === 'sweat') {
        const x = cx + R * 0.95, y = cy - R * 0.55 + ((t * 30) % 20);
        const p = new Path2D(); p.moveTo(x, y - 26); p.quadraticCurveTo(x + 18, y + 2, x, y + 14); p.quadraticCurveTo(x - 18, y + 2, x, y - 26);
        part(ctx, p, '#7cc7ff', [x - 18, y - 26, x + 18, y + 14], { lw: 4, edge: 3, specA: 0.9 });
      } else if (e === 'blush') {
        ctx.fillStyle = 'rgba(255,110,130,0.45)';
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * R * 0.48, cy + R * 0.28, R * 0.16, R * 0.08, 0, 0, 7); ctx.fill(); }
        ctx.strokeStyle = 'rgba(220,60,90,0.6)'; ctx.lineWidth = 3;
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx + s * R * 0.4 + k * 9 - 9, cy + R * 0.33); ctx.lineTo(cx + s * R * 0.4 + k * 9 - 3, cy + R * 0.22); ctx.stroke(); }
      } else if (e === 'marks' || e === 'alert') {
        const x = cx - R * 1.25, y = cy - R * 0.8;
        ctx.strokeStyle = '#d8232a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        const k = 0.8 + 0.2 * Math.sin(t * 20);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26 * k, y - 22 * k); ctx.moveTo(x - 8, y + 26); ctx.lineTo(x - 42 * k, y + 22); ctx.moveTo(x + 14, y - 12); ctx.lineTo(x + 10, y - 44 * k); ctx.stroke();
      } else if (e === 'exclaim') {
        ctx.fillStyle = '#d8232a'; ctx.font = `900 ${R * 0.9}px Poppins`; ctx.textAlign = 'center';
        ctx.fillText('!!', cx - R * 1.3, cy - R * 0.5);
      } else if (e === 'question') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = MP.INK; ctx.lineWidth = 8; ctx.font = `900 ${R * 0.9}px Poppins`; ctx.textAlign = 'center';
        ctx.strokeText('?', cx + R * 1.2, cy - R * 0.7); ctx.fillText('?', cx + R * 1.2, cy - R * 0.7);
      } else if (e === 'squiggle') {
        ctx.strokeStyle = '#4a1a1f'; ctx.lineWidth = 5; ctx.beginPath();
        const x = cx - R * 1.35, y = cy - R * 0.9;
        for (let i = 0; i < 7; i++) { ctx.lineTo(x + i * 9 + Math.sin(t * 9) * 2, y + (i % 2 ? 30 : 0) + i * 4); }
        ctx.stroke();
      } else if (e === 'anger') {
        const x = cx + R * 0.7, y = cy - R * 0.85; ctx.strokeStyle = '#e0262d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, y + Math.sin(a) * 18, 12, a + Math.PI * 0.6, a + Math.PI * 1.4); ctx.stroke(); }
      } else if (e === 'shocklines') {
        ctx.strokeStyle = MP.INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + (i * Math.PI * 0.9) / 6; const r0 = R * 1.35, r1 = R * (1.65 + 0.08 * Math.sin(t * 30 + i)); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
      } else if (e === 'hearts') {
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.6 + i / 3) % 1; const x = cx + (i - 1) * R * 0.7 + Math.sin(ph * 6 + i) * 10, y = cy - R * 1.2 - ph * R * 0.9;
          ctx.globalAlpha = 1 - ph; ctx.fillStyle = '#ff4d6d';
          ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.bezierCurveTo(x - 26, y - 8, x - 10, y - 26, x, y - 12); ctx.bezierCurveTo(x + 10, y - 26, x + 26, y - 8, x, y + 12); ctx.fill();
        }
      } else if (e === 'gloom') {
        ctx.strokeStyle = 'rgba(70,70,120,0.6)'; ctx.lineWidth = 5;
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx - R * 0.6 + i * R * 0.3, cy - R * 1.1); ctx.lineTo(cx - R * 0.6 + i * R * 0.3, cy - R * 0.55); ctx.stroke(); }
      } else if (e === 'tear') {
        const y = cy + R * 0.15 + ((t * 60) % 40);
        ctx.fillStyle = '#7cc7ff'; ctx.beginPath(); ctx.ellipse(cx - R * 0.35, y, 7, 11, 0, 0, 7); ctx.fill();
      } else if (e === 'sparkle') {
        ctx.fillStyle = '#fff6c2';
        for (let i = 0; i < 3; i++) { const x = cx + (i - 1) * R * 1.0, y = cy - R * 1.25 + (i % 2) * 30; const k = 10 + 6 * Math.sin(t * 6 + i * 2); ctx.beginPath(); ctx.moveTo(x, y - k * 2); ctx.lineTo(x + k * 0.5, y - k * 0.5); ctx.lineTo(x + k * 2, y); ctx.lineTo(x + k * 0.5, y + k * 0.5); ctx.lineTo(x, y + k * 2); ctx.lineTo(x - k * 0.5, y + k * 0.5); ctx.lineTo(x - k * 2, y); ctx.lineTo(x - k * 0.5, y - k * 0.5); ctx.fill(); }
      }
      ctx.restore();
    }
  }

  // ---------- main draw ----------
  // st: { x, y, s (pixels per 1000 units), flip, pose, pose2, poseT, expr, eyes, mouth, talk, look, turn, walk, emote, hold, back, bob }
  MP.drawChar = function (ctx, id, st, t) {
    const d = typeof id === 'string' ? MP.CAST[id] : id;
    if (!d) return;
    if (!d._seed) d._seed = 1 + ((typeof id === 'string' ? id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) : 7) % 97);
    const bw = d.build || 1;
    const tall = (d.tall || 1) * (d.adult ? 1.06 : 1);
    ctx.save();
    ctx.translate(st.x, st.y);
    const sc = (st.s || 600) / 1000;
    ctx.scale(sc * (st.flip ? -1 : 1), sc);
    if (st.rot) ctx.rotate(st.rot);
    // breathing / bob
    const breath = Math.sin(t * 2.2 + d._seed) * 4;
    const bob = (st.walk ? -Math.abs(Math.sin(st.walk * Math.PI * 2)) * 18 : 0) + (st.hop || 0);
    ctx.translate(0, bob);
    if (tall !== 1) ctx.scale(1, tall);
    // soft contact shadow
    if (!st.noShadow) {
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 190 * bw);
      g.addColorStop(0, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0 - bob, 190 * bw, 34, 0, 0, 7); ctx.fill();
    }
    const pose = st.pose2 ? lerpPose(st.pose || 'idle', st.pose2, MP.easeInOut(st.poseT || 0)) : lerpPose(st.pose || 'idle', st.pose || 'idle', 0);
    // walking arm swing when idle
    if (st.walk && (st.pose || 'idle') === 'idle') {
      const sw = Math.sin(st.walk * Math.PI * 2) * 60;
      pose.L = [pose.L[0] - 10, pose.L[1] - 10, 0]; pose.L[0] += sw * 0.4; pose.L[1] -= Math.abs(sw) * 0.2;
      pose.R = [pose.R[0] + 10, pose.R[1] - 10, 0]; pose.R[0] -= sw * 0.4; pose.R[1] -= Math.abs(sw) * 0.2;
    }
    const R = 135;
    const headY = -852 + breath * 0.5;
    const isHero = !!d.hero;
    const turn = st.turn || 0;
    const back = !!st.back;

    // back hair
    const SD = st.sit ? 125 : 0;
    if (!isHero && !back) { ctx.save(); ctx.translate(turn * R * 0.12, headY + SD); hairBack(ctx, d.hair, R, t); ctx.restore(); }

    // lower body unless cropped
    if (!st.bust) drawLegs(ctx, d, st, bw, SD);
    ctx.save(); ctx.translate(0, SD);
    ctx.save(); ctx.translate(0, breath * 0.3);
    drawTorso(ctx, d, st, bw);
    if (d.headphones) drawHeadphones(ctx, bw);
    ctx.restore();

    // arms behind head layer (normal)
    const handPos = {};
    const front = (tgt) => tgt[1] < -690; // hand above shoulders -> draw after head
    const armsLater = [];
    for (const [side, key] of [[-1, 'L'], [1, 'R']]) {
      const tgt = pose[key];
      if (pose.hidden) continue;
      if (front(tgt) || pose.front) armsLater.push([side, key, tgt]);
      else handPos[key] = drawArm(ctx, d, st, side, tgt, bw, pose.shoulders);
    }
    // neck
    const neck = rrect(-24, -742, 48, 50, 10);
    part(ctx, neck, d.skin, [-24, -742, 24, -692], { lw: 7, spec: false, edge: 6, lo: 0.4 });
    if (d.headphones) { // band over neck front
      ctx.strokeStyle = '#26262c'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(0, -708, 66 * bw, 22, 0, 0.15, Math.PI - 0.15); ctx.stroke();
    }

    // head
    if (isHero) {
      const img = MP.assets[back ? 'heroBack' : 'heroHead'] || MP.assets.heroHead;
      if (img) {
        ctx.save();
        ctx.translate(0, breath * 0.5 + 2);
        if (st.headTilt) ctx.rotate(st.headTilt);
        const s = HERO.scale;
        ctx.drawImage(img, -HERO.pivotX * s, -700 - HERO.pivotY * s, img.width * s, img.height * s);
        if (!back) drawFace(ctx, d, st, t, 0, 0, R, true);
        drawEmotes(ctx, st, HEROF.faceC[0], HEROF.faceC[1], R, t);
        ctx.restore();
      }
    } else {
      ctx.save();
      ctx.translate(0, headY);
      if (st.headTilt) ctx.rotate(st.headTilt);
      const face = ellipse(0, 0, R * 1.0, R * 0.98);
      if (d.earrings && !back) { ctx.fillStyle = d.earrings; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.98, R * 0.35, 9, 0, 7); ctx.fill(); ctx.strokeStyle = MP.INK; ctx.lineWidth = 3; ctx.stroke(); } }
      part(ctx, face, d.skin, [-R, -R, R, R], { hi: 0.35, lo: 0.26, sx: 0.32, sy: 0.28, sr: 0.5, specA: 0.5, edge: R * 0.2, edgeA: 0.1 });
      if (d.hair && d.hair.style === 'bald' && !MP.MATTE) {
        ctx.save(); ctx.clip(face); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, R * 0.78, Math.PI * 1.2, Math.PI * 1.45); ctx.stroke(); ctx.restore();
      }
      if (back) {
        const bp = ellipse(0, -4, R * 1.04, R * 1.02);
        if (d.hair && d.hair.style !== 'bald') part(ctx, bp, d.hair.color, [-R, -R, R, R], { hi: 0.2, specA: 0.3 });
        if (d.hair && d.hair.style === 'long') { ctx.save(); ctx.translate(0, 0); hairBack(ctx, d.hair, R, t); ctx.restore(); }
      } else {
        drawFace(ctx, d, st, t, 0, 0, R, false);
        hairFront(ctx, d.hair, R, turn);
        if (d.earpiece) { ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-R * 0.98, R * 0.05); ctx.bezierCurveTo(-R * 1.15, R * 0.4, -R * 0.95, R * 0.7, -R * 1.05, R * 1.1); ctx.stroke(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-R * 0.98, R * 0.05, 9, 0, 7); ctx.fill(); }
      }
      drawEmotes(ctx, st, 0, 0, R, t);
      ctx.restore();
    }

    for (const [side, key, tgt] of armsLater) handPos[key] = drawArm(ctx, d, st, side, tgt, bw, pose.shoulders);

    // held props
    if (st.hold && MP.drawProp) {
      for (const k of Object.keys(st.hold)) {
        const hp = handPos[k] || (k === 'both' && handPos.L && handPos.R ? [(handPos.L[0] + handPos.R[0]) / 2, (handPos.L[1] + handPos.R[1]) / 2] : null);
        if (hp) MP.drawProp(ctx, st.hold[k], hp[0], hp[1], t, k);
      }
    }
    ctx.restore();
    ctx.restore();
  };
})();
