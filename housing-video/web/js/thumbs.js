'use strict';
// YouTube thumbnails (rendered on the 1920x1080 canvas, exported at 1280x720).
// Style: bold serif headline top-left, small chart title, clean red trend line with pink fill,
// red serif year labels, and the channel mascot in place of the stick man.

const SERIF = '"Liberation Serif", "DejaVu Serif", serif';
function headline(lines, x, y, size) {
  return draw({}, ctx => {
    ctx.save(); ctx.fillStyle = '#111'; ctx.font = `700 ${size}px ${SERIF}`; ctx.textBaseline = 'alphabetic';
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * 1.02));
    ctx.restore();
  });
}
// o: {x,y,w,h, pts:[[year,val]], y0,y1, redFrom, title, labels:[{yr,text,dx,dy,size,c}], flat:{v,label}}
function trend(o) {
  return draw({}, ctx => {
    const X = yr => o.x + ((yr - o.pts[0][0]) / (o.pts[o.pts.length - 1][0] - o.pts[0][0])) * o.w;
    const Y = v => o.y + o.h - ((v - o.y0) / (o.y1 - o.y0)) * o.h;
    ctx.save();
    // chart title
    ctx.fillStyle = '#111'; ctx.font = `700 ${o.tsize || 34}px Inter, "DejaVu Sans", sans-serif`;
    ctx.fillText(o.title, o.x - 10, o.y - 40);
    // baseline + faint grid
    ctx.strokeStyle = '#d6d6d6'; ctx.lineWidth = 2;
    for (let i = 0; i <= 3; i++) { const yy = o.y + (o.h * i) / 3; ctx.beginPath(); ctx.moveTo(o.x, yy); ctx.lineTo(o.x + o.w, yy); ctx.stroke(); }
    if (o.flat) {
      ctx.setLineDash([16, 12]); ctx.strokeStyle = '#8c8c8c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(o.x, Y(o.flat.v)); ctx.lineTo(o.x + o.w, Y(o.flat.v)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#444'; ctx.font = `700 46px ${SERIF}`; ctx.fillText(o.flat.label, o.x + o.w - (o.flat.lx || 330), Y(o.flat.v) + 52);
    }
    // smooth path helper (monotone-ish via midpoints)
    const path = pts => { ctx.moveTo(X(pts[0][0]), Y(pts[0][1])); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; const mx = (X(a[0]) + X(b[0])) / 2; ctx.bezierCurveTo(mx, Y(a[1]), mx, Y(b[1]), X(b[0]), Y(b[1])); } };
    const grey = o.pts.filter(p => p[0] <= o.redFrom), red = o.pts.filter(p => p[0] >= o.redFrom);
    // pink fill under the red section
    ctx.beginPath(); path(red); ctx.lineTo(X(red[red.length - 1][0]), o.y + o.h); ctx.lineTo(X(red[0][0]), o.y + o.h); ctx.closePath();
    const g = ctx.createLinearGradient(0, o.y, 0, o.y + o.h); g.addColorStop(0, 'rgba(232,80,80,0.42)'); g.addColorStop(1, 'rgba(232,80,80,0.08)');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); path(grey); ctx.strokeStyle = '#9b9b9b'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); path(red); ctx.strokeStyle = '#d81e1e'; ctx.lineWidth = 9; ctx.stroke();
    const end = o.pts[o.pts.length - 1];
    ctx.beginPath(); ctx.arc(X(end[0]), Y(end[1]), 12, 0, 7); ctx.fillStyle = '#d81e1e'; ctx.fill();
    for (const l of o.labels || []) {
      const p = o.pts.find(q => q[0] === l.yr) || end;
      ctx.fillStyle = l.c || '#c41919'; ctx.font = `700 ${l.size || 64}px ${SERIF}`; ctx.textAlign = 'center';
      ctx.fillText(l.text, X(p[0]) + (l.dx || 0), Y(p[1]) + (l.dy || -30));
    }
    ctx.restore();
  });
}
function usMap(o) {
  // simplified contiguous-US silhouette (0..100 x 0..60), drawn as a character with eyes
  const P = [[2, 3], [22, 4], [40, 5], [52, 5], [55, 9], [60, 9], [63, 13], [67, 11], [72, 13], [78, 10], [84, 7], [89, 3], [93, 7], [88, 12], [85, 15], [86, 19], [82, 20], [81, 25],
    [83, 31], [79, 37], [76, 42], [76, 47], [79, 54], [78, 58], [74, 55], [72, 48], [67, 45], [62, 46], [63, 49], [58, 48], [53, 48], [49, 54], [47, 58], [43, 52], [39, 46], [34, 44],
    [24, 44], [14, 41], [9, 35], [5, 27], [3, 18], [1, 10]];
  return el(Object.assign({ enter: 'none' }, o), (ctx) => {
    const k = 6;
    shape(ctx, P.map(([x, y]) => [x * k - 50 * k, y * k - 30 * k]), { fill: '#3f9b47', w: 6, c: '#1f4a23', seed: 9, amp: 1.2 });
    for (const [ex, mood] of [[-50, 0], [10, 0]]) {
      circ(ctx, ex, -20, 26, 30, { fill: '#fff', w: 5, seed: ex + 99 });
      dot(ctx, ex + (o.look || 6), -14, 10);
    }
    if (o.worried) { line(ctx, -78, -64, -30, -56, { w: 6 }); line(ctx, 38, -64, -8, -56, { w: 6, seed: 4 }); }
    rline(ctx, [[-40, 60], [-20, 52], [0, 60]], { w: 6 });
    line(ctx, -120, 150, -130, 230, { w: 6 }); line(ctx, 60, 150, 70, 230, { w: 6, seed: 3 });
  });
}

const THUMBS = {
  // 1: home sales at the lowest since 2010
  thumb1() {
    return [{ start: 0, end: 100, cam: { z0: 1, z1: 1 }, els: [
      headline(['Nobody Can', 'Leave.'], 70, 175, 132),
      trend({ x: 820, y: 330, w: 1000, h: 560, y0: 3.3, y1: 7.4, redFrom: 2021, title: 'Existing Home Sales Sink to Lowest Since 2010',
        pts: [[2005, 7.08], [2007, 5.65], [2008, 4.9], [2010, 4.19], [2012, 4.66], [2014, 4.94], [2016, 5.45], [2018, 5.34], [2020, 5.64], [2021, 6.12], [2022, 5.03], [2023, 4.09], [2024, 4.06], [2026, 3.75]],
        labels: [{ yr: 2010, text: '2010', dy: 80 }, { yr: 2026, text: '2026', dx: -40, dy: -70 }] }),
      pr('house', 1210, 800, 0.8, { enter: 'none' }), pr('lock', 1210, 860, 0.55, { enter: 'none' }),
      mascot({ x: 380, y: 1290, s: 1.25, pose: 'up', face: 'shock', enter: 'none' }),
    ] }];
  },
  // 2: record equity, yet trapped
  thumb2() {
    return [{ start: 0, end: 100, cam: { z0: 1, z1: 1 }, els: [
      headline(['Rich But', 'Trapped.'], 70, 175, 132),
      trend({ x: 820, y: 330, w: 1000, h: 560, y0: 5, y1: 19, redFrom: 2019, title: 'U.S. Home Equity Hits a Record $17.5 Trillion',
        pts: [[2011, 6.2], [2013, 8.1], [2015, 9.6], [2017, 10.9], [2019, 12.0], [2020, 13.0], [2021, 15.6], [2022, 16.9], [2023, 16.4], [2024, 17.0], [2026, 17.5]],
        labels: [{ yr: 2026, text: '2026', dx: -30, dy: -50 }] }),
      usMap({ x: 1150, y: 730, s: 0.62, worried: 1, look: 10 }),
      pr('lock', 1245, 790, 0.5, { enter: 'none' }),
      mascot({ x: 360, y: 1290, s: 1.25, pose: 'pointR', face: 'worried', enter: 'none' }),
    ] }];
  },
  // 3: today's rate vs the rate owners locked in
  thumb3() {
    return [{ start: 0, end: 100, cam: { z0: 1, z1: 1 }, els: [
      headline(['The Exit', 'Is Locked.'], 70, 175, 132),
      trend({ x: 820, y: 330, w: 1000, h: 560, y0: 1.5, y1: 8.5, redFrom: 2021, title: "Today's Mortgage Rate vs. What Owners Locked In",
        pts: [[2016, 3.7], [2017, 4.0], [2018, 4.6], [2019, 3.9], [2020, 3.1], [2021, 2.96], [2022, 5.3], [2023, 6.8], [2024, 6.7], [2025, 6.3], [2026, 7.28]],
        flat: { v: 3, label: 'Locked in: 3%', lx: 300 },
        labels: [{ yr: 2026, text: '7.28%', dx: -60, dy: -36 }, { yr: 2021, text: '2021', dy: 80 }] }),
      pr('cage', 1020, 470, 0.6, { inner: 'house', enter: 'none' }),
      mascot({ x: 380, y: 1290, s: 1.25, pose: 'stickR', face: 'determined', enter: 'none' }),
    ] }];
  },
};
Object.assign(TESTS, THUMBS);
