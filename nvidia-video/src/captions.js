// Word-synced captions built from the script + voiceover alignment.
(function () {
  const V = window.V;
  let chunks = null;
  const clean = s => s.replace(/\.\.\./g, '').replace(/^["'(]+|["'),.;:]+$/g, '').replace(/[.,;:]+$/, '');
  V.buildCaptions = function () {
    chunks = [];
    let cur = null;
    const W = V.words;
    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      const txt = clean(w.text);
      if (!txt) continue;
      const prev = W[i - 1];
      const gap = prev ? w.start - prev.end : 0;
      const prevEndsSentence = prev && /[.?!]["']?$|\.\.\.$/.test(prev.text);
      const prevComma = prev && /[,;:]$/.test(prev.text);
      const len = cur ? cur.words.reduce((a, x) => a + x.txt.length + 1, 0) : 0;
      if (!cur || prevEndsSentence || gap > 0.42 || cur.words.length >= 6 || len + txt.length > 30 || (prevComma && cur.words.length >= 3) || (prev && prev.line !== w.line)) {
        cur = { words: [] }; chunks.push(cur);
      }
      cur.words.push({ txt, start: w.start, end: w.end });
    }
    chunks.forEach((c, i) => {
      c.start = c.words[0].start - 0.05;
      const last = c.words[c.words.length - 1].end;
      const next = chunks[i + 1];
      c.end = next && next.words[0].start - last < 0.7 ? next.words[0].start - 0.05 : last + 0.35;
    });
  };
  V.drawCaptions = function (ctx, t) {
    if (!chunks) V.buildCaptions();
    let lo = 0, hi = chunks.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (chunks[m].start <= t) lo = m; else hi = m - 1; }
    const c = chunks[lo];
    if (!c || t < c.start || t >= c.end) return;
    const size = 58;
    ctx.save();
    ctx.font = '700 ' + size + 'px ' + V.F.bold;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const sp = size * 0.42;
    const widths = c.words.map(w => ctx.measureText(w.txt).width);
    const total = widths.reduce((a, b) => a + b, 0) + sp * (c.words.length - 1);
    let x = V.W / 2 - total / 2;
    const y = V.H - 78;
    const pop = V.ease.back(V.clamp((t - c.start) / 0.18));
    c.words.forEach((w, i) => {
      const active = t >= w.start - 0.03 && (i === c.words.length - 1 || t < c.words[i + 1].start - 0.03);
      const done = t >= w.start - 0.03;
      ctx.save();
      const cx = x + widths[i] / 2;
      const sc = (active ? 1.06 : 1) * (0.85 + 0.15 * pop);
      ctx.translate(cx, y); ctx.scale(sc, sc); ctx.translate(-cx, -y);
      ctx.lineJoin = 'round'; ctx.lineWidth = 13; ctx.strokeStyle = '#111';
      ctx.strokeText(w.txt, x, y);
      ctx.fillStyle = active ? '#ffd21f' : done ? '#ffffff' : '#ffffff';
      ctx.fillText(w.txt, x, y);
      ctx.restore();
      x += widths[i] + sp;
    });
    ctx.restore();
  };
})();
