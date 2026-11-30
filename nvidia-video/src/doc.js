// Screenshot / document viewer with synced highlights, plus charts.
(function () {
  const V = window.V;
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const cache = {};
  // rects (per text line) for a phrase inside a doc
  V.docRects = function (id, phrase, nth = 0) {
    const key = id + '|' + phrase + '|' + nth;
    if (cache[key]) return cache[key];
    const D = DOCS[id];
    const W = D.words.map(w => norm(w[0]));
    const toks = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    let found = -1, count = 0;
    for (let i = 0; i < W.length && found < 0; i++) {
      let ok = true, j = i;
      for (let k = 0; k < toks.length; k++, j++) {
        while (j < W.length && !W[j]) j++;
        if (j >= W.length || W[j] !== toks[k]) { ok = false; break; }
      }
      if (ok) { if (count === nth) found = i; count++; }
    }
    if (found < 0) { console.warn('doc phrase not found', id, phrase); cache[key] = []; return []; }
    const rects = [];
    let j = found, k = 0;
    while (k < toks.length && j < W.length) {
      if (!W[j]) { j++; continue; }
      const [, x, y, w, h] = D.words[j];
      const last = rects[rects.length - 1];
      if (last && Math.abs(last.y - y) < h * 0.5 && x >= last.x) { last.w = x + w - last.x; last.h = Math.max(last.h, h); }
      else rects.push({ x, y, w, h });
      j++; k++;
    }
    cache[key] = rects;
    return rects;
  };
  V.docPhraseCenter = function (id, phrase, nth) {
    const r = V.docRects(id, phrase, nth);
    if (!r.length) return null;
    const x0 = Math.min(...r.map(a => a.x)), x1 = Math.max(...r.map(a => a.x + a.w));
    const y0 = Math.min(...r.map(a => a.y)), y1 = Math.max(...r.map(a => a.y + a.h));
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  };
  const HL = { y: 'rgba(255,224,0,0.55)', o: 'rgba(255,145,20,0.5)', g: 'rgba(60,225,110,0.5)', p: 'rgba(240,80,220,0.42)', b: 'rgba(70,190,255,0.45)' };

  // V.D(id, {x,y,w, view:[{at, y|q, x, z}], hl:[{q, at, end, c, nth}], marks:[{q, at, kind:'box'|'ring'|'under', c}]})
  V.D = function (id, o = {}) {
    return V.E(Object.assign({ x: 960, y: 540, w: 1400, in: 'up', inDist: 1200, inDur: 0.35 }, o), function (ctx, lt, el, t) {
      const im = V.img['doc_' + id];
      const D = DOCS[id];
      if (!im) return;
      const DW = D.w, DH = Math.min(D.h, im.height);
      const base = el.w / DW;
      // view interpolation
      const K = el._views;
      let v = K[0];
      let cur = { y: v.y, x: v.x, z: v.z };
      for (let i = 1; i < K.length; i++) {
        const k = K[i]; if (t <= k.t) break;
        const p = V.ease.io(V.prog(t, k.t, k.d));
        cur = { y: V.lerp(cur.y, k.y, p), x: V.lerp(cur.x, k.x, p), z: V.lerp(cur.z, k.z, p) };
      }
      const s = base * cur.z;
      ctx.save();
      ctx.translate(el.x, el.y); ctx.scale(s, s); ctx.translate(-cur.x, -cur.y);
      // page with shadow
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 40 / s; ctx.shadowOffsetY = 10 / s;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, DW, DH); ctx.restore();
      ctx.drawImage(im, 0, 0, DW, DH, 0, 0, DW, DH);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2 / s; ctx.strokeRect(0, 0, DW, DH);
      // highlights (multiply so text stays dark)
      ctx.globalCompositeOperation = 'multiply';
      for (const h of el._hl) {
        if (t < h.t0) continue;
        const p = V.clamp((t - h.t0) / Math.max(0.2, h.t1 - h.t0));
        const total = h.rects.reduce((a, r) => a + r.w, 0);
        let rem = total * p;
        ctx.fillStyle = HL[h.c] || h.c || HL.y;
        for (const r of h.rects) {
          if (rem <= 0) break;
          const w = Math.min(r.w, rem); rem -= w;
          const pad = r.h * 0.12;
          ctx.fillRect(r.x - pad, r.y - pad * 0.6, w + pad * 2, r.h + pad * 1.2);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      for (const m of el._marks) {
        if (t < m.t0) continue;
        const lt2 = t - m.t0; const c = m.c || V.C.red;
        const b = m.box; const pad = 10;
        if (m.kind === 'box') { const p = V.ease.out(V.clamp(lt2 / 0.4)); ctx.save(); ctx.globalAlpha = p; V.rect(ctx, b.x - b.w / 2 - pad * 2, b.y - b.h / 2 - pad, b.w + pad * 4, b.h + pad * 2, { fill: 0, w: 7 / Math.min(1, s), c, seed: 4, j: 2 }); ctx.restore(); }
        else if (m.kind === 'ring') { ctx.save(); ctx.translate(b.x, b.y); V.PROPS.ring(ctx, { rx: b.w / 2 + 40, ry: b.h / 2 + 30, c, w: 8 / Math.min(1, s), seed: 9 }, lt2); ctx.restore(); }
        else if (m.kind === 'under') { V.line(ctx, [[b.x - b.w / 2, b.y + b.h / 2 + 8], [b.x + b.w / 2, b.y + b.h / 2 + 6]], { w: 7 / Math.min(1, s), c, step: 40, j: 2, p: V.ease.out(V.clamp(lt2 / 0.5)) }); }
      }
      ctx.restore();
    }, function prep(el, R) {
      const D = DOCS[id];
      const base = el.w / D.w;
      const isPdf = id.startsWith('cfo');
      const views = (el.view || [{ at: null }]).map(v => {
        const z = isPdf ? Math.min(v.z || 1, 1.3) : (v.z || 1); const s = base * z;
        let y = v.y, x = v.x;
        if (v.q) { const c = V.docPhraseCenter(id, v.q, v.nth || 0); if (c) { y = c.y + (v.dy || 0); if (v.qx !== false && !isPdf) x = c.x + (v.dx || 0); } }
        if (y === undefined) y = (V.H / 2 - (el.top || 60)) / s + (v.top || 0); // top of page near top of screen
        if (x === undefined) x = D.w / 2;
        // keep the page filling the frame horizontally when zoomed
        const halfVis = (el.w / 2) / z / base;
        if (D.w > 2 * halfVis) x = V.clamp(x, halfVis - 20 / s, D.w - halfVis + 20 / s); else x = D.w / 2;
        return { t: R.t(v.at, el.t0), y, x, z, d: v.d || 0.8 };
      });
      views.sort((a, b) => a.t - b.t);
      el._views = views;
      el._hl = (el.hl || []).map(h => {
        const t0 = R.t(h.at, el.t0);
        const t1 = h.end ? R.tEnd(h.end) : t0 + (h.dur || 0.9);
        return { rects: V.docRects(id, h.q, h.nth || 0), t0, t1, c: h.c || 'y' };
      });
      el._marks = (el.marks || []).map(m => ({ box: V.docPhraseCenter(id, m.q, m.nth || 0) || { x: 0, y: 0, w: 10, h: 10 }, t0: R.t(m.at, el.t0), kind: m.kind || 'box', c: m.c }));
    });
  };

  // ---------- charts ----------
  // line chart: V.Chart({x,y,w,h, pts:[[xLabel, v]], min, max, c, at, dd, marks:{i:'label'}, ref:{v,label}, fmt})
  V.Chart = function (o) {
    return V.E(Object.assign({ x: 960, y: 520, w: 1200, h: 560, in: 'fade' }, o), function (ctx, lt, el, t) {
      const { x, y, w, h } = el; const x0 = x - w / 2, y0 = y - h / 2;
      const ink = V.C.ink;
      V.line(ctx, [[x0, y0 - 20], [x0, y0 + h], [x0 + w + 20, y0 + h]], { w: 6, step: 50, j: 1.5, seed: el.seed });
      const n = el.pts.length, min = el.min, max = el.max;
      const P = el.pts.map((p, i) => [x0 + 40 + (i / (n - 1)) * (w - 80), y0 + h - ((p[1] - min) / (max - min)) * h]);
      if (el.ref) { const ry = y0 + h - ((el.ref.v - min) / (max - min)) * h; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(x0, ry); ctx.lineTo(x0 + w, ry); ctx.lineWidth = 4; ctx.strokeStyle = '#888'; ctx.stroke(); ctx.setLineDash([]); V.txt(ctx, el.ref.label, x0 + w - 10, ry - 28, { size: 36, align: 'right', c: '#666' }); }
      let drawn, lastIdx;
      if (el._ats) {
        drawn = [P[0]]; lastIdx = 0;
        for (let i = 1; i < n; i++) {
          const f = V.ease.io(V.clamp((t - el._ats[i]) / (el.seg || 0.5)));
          if (f <= 0) break;
          drawn.push(V.lerpPt(P[i - 1], P[i], f));
          if (f >= 1) lastIdx = i; else break;
        }
      } else {
        const p = V.clamp((lt - 0.2) / (el.dd || 2.5));
        drawn = V.partial(P, V.ease.io(p));
        lastIdx = Math.floor(V.ease.io(p) * (n - 1) + 1e-6);
      }
      if (el.fillBelow) { ctx.beginPath(); ctx.moveTo(drawn[0][0], y0 + h); drawn.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(drawn[drawn.length - 1][0], y0 + h); ctx.closePath(); ctx.fillStyle = el.fillBelow; ctx.fill(); }
      if (drawn.length > 1) V.line(ctx, drawn, { w: 9, c: el.c || V.C.red, step: 0, j: 0, smooth: 0 });
      el.pts.forEach((pt, i) => {
        if (i > lastIdx) return;
        if (el.labels !== false && (pt[0] || pt[2])) V.txt(ctx, pt[0], P[i][0], y0 + h + 40, { size: 34, c: '#444' });
        if (pt[2]) {
          ctx.beginPath(); ctx.arc(P[i][0], P[i][1], 11, 0, 7); ctx.fillStyle = el.c || V.C.red; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ink; ctx.stroke();
          V.txt(ctx, pt[2], P[i][0] + (pt[3] || 0), P[i][1] + (pt[4] || -50), { size: 42, font: V.F.bold, weight: 700, c: pt[5] || ink, stroke: '#fff', sw: 10 });
        }
      });
      if (el.title) V.txt(ctx, el.title, x0 + 10, y0 - 50, { size: 50, align: 'left', font: V.F.bold, weight: 700 });
    }, (el, R) => { if (el.ats) el._ats = el.ats.map(a => (a === null || a === undefined ? el.t0 : R.t(a))); });
  };
  V._chartPrep = 1;
  // bars: V.Bars({x,y,w,h, bars:[{label, v, c, txt, at}], max})
  V.Bars = function (o) {
    return V.E(Object.assign({ x: 960, y: 560, w: 1100, h: 520, in: 'none' }, o), function (ctx, lt, el, t) {
      const { x, y, w, h } = el; const x0 = x - w / 2, base = y + h / 2;
      V.line(ctx, [[x0 - 20, base], [x0 + w + 20, base]], { w: 6, step: 50, j: 1.5, seed: el.seed });
      const n = el.bars.length, bw = (w / n) * 0.55;
      el.bars.forEach((b, i) => {
        const t0 = b._t; if (t < t0) return;
        const p = V.ease.out(V.clamp((t - t0) / 0.7));
        const bh = (b.v / el.max) * h * p;
        const cx = x0 + (i + 0.5) * (w / n);
        V.rect(ctx, cx - bw / 2, base - bh, bw, bh, { fill: b.c || V.C.green, w: 5.5, seed: el.seed + i, j: 1 });
        V.txt(ctx, b.label, cx, base + 45, { size: el.ls || 40, c: '#333' });
        if (b.v < 0 && p > 0.6) { V.txt(ctx, b.txt || '', cx, base - bh + 48, { size: el.vs || 60, font: V.F.bold, weight: 700, c: b.tc || V.C.ink, stroke: '#fff', sw: 10 }); return; }
        if (p > 0.6) V.txt(ctx, b.txt || '', cx, base - bh - 48, { size: el.vs || 60, font: V.F.bold, weight: 700, c: b.tc || V.C.ink, stroke: '#fff', sw: 10 });
      });
      if (el.title) V.txt(ctx, el.title, x, y - h / 2 - 70, { size: 54, font: V.F.bold, weight: 700 });
    }, (el, R) => { el.bars.forEach(b => { b._t = R.t(b.at, el.t0); }); });
  };
})();
