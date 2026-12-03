// Loads everything and exposes renderFrame(ctx, t). Used by index.html (preview) and render.html (export).
import { W, H, setTiming, timing, loadImage, images } from './core.js';
import { loadMascot } from './mascot.js';
import { audio, SHOTS, buildScenes, drawScene } from './engine.js';
import { story, SPEAKERS } from './story.js';
import { caps, drawCaptions } from './captions.js';

export let scenes = [];
export const settings = { captions: true };
const j = async (u) => (await fetch(u)).json();

export async function init(base = './') {
  const fams = ['Patrick Hand', 'Caveat Brush', 'Kalam', 'Gochi Hand', 'Inter'];
  await Promise.all(fams.map(f => document.fonts.load(`40px "${f}"`)));
  await Promise.all(fams.map(f => document.fonts.load(`bold 40px "${f}"`)));
  setTiming(await j(base + 'data/timing.json'));
  audio.env = await j(base + 'data/envelope.json');
  caps.list = await j(base + 'data/captions.json');
  Object.assign(audio.speakers, SPEAKERS);
  await loadMascot(base + 'assets/mascot/', loadImage);
  const logos = ['alphabet', 'amazon', 'amd', 'anthropic', 'cerebras', 'creditsuisse', 'facebook', 'facebook_f', 'goldman', 'google', 'microsoft', 'morganstanley', 'nasdaq', 'nvidia', 'nyse', 'robinhood', 'schwab', 'sec', 'spacex', 'uf'];
  await Promise.all(logos.map(l => loadImage('logo_' + l, base + 'assets/logos/' + l + '.png').catch(() => console.warn('logo', l))));
  const shotIds = await j(base + 'assets/shots/index.json');
  await Promise.all(shotIds.map(async id => {
    SHOTS[id] = await j(base + 'assets/shots/' + id + '.json');
    await loadImage('shot_' + id, base + 'assets/shots/' + id + '.png');
  }));
  scenes = buildScenes(story());
  return { duration: timing.duration, scenes: scenes.length };
}

export function sceneAt(t) {
  let lo = 0, hi = scenes.length - 1, best = 0;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (scenes[m].t0 <= t) { best = m; lo = m + 1; } else hi = m - 1; }
  return scenes[best];
}
export function renderFrame(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const sc = sceneAt(t);
  if (sc) drawScene(ctx, sc, t);
  if (settings.captions) drawCaptions(ctx, t);
}
