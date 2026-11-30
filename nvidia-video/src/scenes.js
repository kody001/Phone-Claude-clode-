// Scene assembly: shared helpers + the four parts of the script, in order.
window.buildScenes = function (V) {
  const C = V.C;
  const L = {
    jensen: { hair: 'slick', hc: '#1d1d1d', jacket: '#1b1b1b', skin: 'b' },
    kress: { hair: 'bob', hc: '#e3cf98', skin: 'a', glasses: true, suit: '#33415c' },
    nv: { chip: true, tie: '#76b900' },
    analyst1: { hair: 'side', hc: '#3b2a1a', glasses: true, suit: '#2c3e50', tie: '#c0392b', skin: 'a' },
    analyst2: { hair: 'bald', skin: 'c', mus: true, suit: '#4a4a4a', tie: '#2e86c1' },
    analyst3: { hair: 'bun', hc: '#1c1c1c', skin: 'd', glasses: '#8e44ad', suit: '#5b2c6f' },
    banker: { hat: 'tophat', hair: 'bald', mus: true, suit: '#1c1c1c', tie: '#b3262b', skin: 'a' },
    neo1: { hat: 'cap', hatC: '#2f7fd1', hair: 'spiky', skin: 'b', shirt: '#2f7fd1', label: '' },
    neo2: { hair: 'curly', hc: '#6b3e1e', skin: 'd', shirt: '#8e44ad' },
    openai: { hair: 'ponytail', hc: '#2b2b2b', skin: 'a', shirt: '#10a37f', glasses: true },
    guy: { hair: 'spiky', skin: 'a', tie: '#2e9e44' },
  };
  const hold = (kind, sc, dx = 0, dy = 0, extra = {}) => (ctx, x, y, lt, t) => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.scale(sc, sc); V.PROPS[kind](ctx, Object.assign({ seed: 7, t }, extra), lt, t); ctx.restore(); };
  // recurring "THE TRANSLATION" chalkboard
  const TB = (body, at, o = {}) => V.E(Object.assign({ x: 760, y: 450, in: 'pop' }, o), (ctx, lt, el, t) => {
    ctx.translate(el.x, el.y);
    V.PROPS.board(ctx, { w: 1120, h: 600, seed: el.seed }, lt);
    V.txt(ctx, 'THE TRANSLATION:', 0, -215, { size: 76, font: V.F.chalk, c: '#ffe066', reveal: V.clamp(lt / 0.45) });
    const p = V.clamp((t - el._bt) / (el.wd || Math.max(0.6, body.length * 0.03)));
    V.txt(ctx, body, 0, 55, { size: el.size || 66, font: V.F.chalk, c: '#f4f4ee', reveal: p, lh: 1.18 });
  }, (el, R) => { el._bt = R.t(at); });
  const H = { C, L, hold, TB };
  window.PART_A(V, H);
  window.PART_B(V, H);
  window.PART_C(V, H);
  window.PART_D(V, H);
};
