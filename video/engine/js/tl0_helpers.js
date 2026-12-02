// Shared shot-building helpers for the timeline files.
'use strict';
const TLH = (() => {
  const { M, C, PR, TX, FN, DOC } = Scene;
  // mascot holding a pointer stick toward a world point (uses the arm on that side)
  const MS = (x, s, tgt, o = {}) => {
    const side = tgt[0] < x ? 'L' : 'R';
    return M({ x, s, pose: { pointAt: tgt, side, reach: o.reach || 0.7 }, stick: tgt, stickSide: side, stickLen: o.stickLen || 300, enter: side === 'L' ? 'right' : 'left', ...o });
  };
  // mascot peeking up from the bottom edge (close-up)
  const MP = (x, o = {}) => M({ x, y: H + 330, s: 1.35, enter: 'bottom', dist: 700, ...o });
  // article screenshot + mascot with pointer
  const DOCM = (key, hl, o = {}) => [
    DOC(key, { x: o.dx ?? 800, y: o.dy ?? 470, box: o.box || [1460, 880], hl, cam: o.cam }),
    o.noMascot ? null : MS(o.mx ?? 1700, o.ms ?? 0.95, o.tgt || [1200, 470], { expr: o.expr || 'neutral', seq: o.seq, enter: o.menter || 'right' }),
  ];
  const CAL = (month, day, year, o = {}) => PR('calendar', { s: 1.7, opts: { month, day, year }, ...o });
  // red "string" between two points (conspiracy-board style), drawn on at time t0
  const STRING = (a, b, o = {}) => FN((c, t, p, e) => { const q = ease.out(prog(t, e.t0, 0.4)); if (q <= 0) return; hLine(c, [a, [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]], { line: 5, col: '#d62828', seed: 7 }); }, o);
  return { MS, MP, DOCM, CAL, STRING };
})();
