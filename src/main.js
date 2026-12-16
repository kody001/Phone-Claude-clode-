// main.js — boot: fonts, timeline, render API (used by index.html player and tools/render.js)
'use strict';
const APP = { ready: false, canvas: null, x: null }; window.APP = APP;
async function boot(canvas, timing) {
  APP.canvas = canvas; APP.x = canvas.getContext('2d', { alpha: false });
  const faces = [['PatrickHand', 'PatrickHand-Regular.ttf'], ['Caveat', 'Caveat.ttf'], ['Oswald', 'Oswald.ttf'], ['OldStandard', 'OldStandard-Regular.ttf'], ['OldStandardB', 'OldStandard-Bold.ttf'], ['ShareTechMono', 'ShareTechMono-Regular.ttf']];
  const base = document.querySelector('meta[name=assets]')?.content || 'assets/';
  await Promise.all(faces.map(async ([n, f]) => { const ff = new FontFace(n, `url(${base}fonts/${f})`); await ff.load(); document.fonts.add(ff); }));
  postInit();
  buildTimeline(timing || window.TIMING || null);
  APP.ready = true;
  return TL.total;
}
function drawAt(f) { renderFrame(APP.x, f); }
window.RENDER = {
  boot: async (timing) => boot(document.getElementById('c'), timing),
  total: () => TL.total,
  frames: () => Math.ceil(TL.total * FPS),
  frame: (f, q) => { drawAt(f); cacheTrim(14); return APP.canvas.toDataURL('image/jpeg', q || 0.92); },
  cues: () => collectCues(),
  shots: () => TL.shots.map(s => ({ beat: s.beat.id, start: +s.start.toFixed(3), dur: +s.dur.toFixed(3) })),
};
