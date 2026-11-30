// Full timeline assembly
import { Timeline } from './engine.js';
import { partA } from './scenes_a.js';
let partB = null, partC = null;
try { partB = (await import('./scenes_b.js')).partB; } catch (e) { if (!/Cannot find module|Failed to fetch|ERR_MODULE_NOT_FOUND/.test(e.message)) throw e; }
try { partC = (await import('./scenes_c.js')).partC; } catch (e) { if (!/Cannot find module|Failed to fetch|ERR_MODULE_NOT_FOUND/.test(e.message)) throw e; }
const LOGOS = ['oracle', 'openai', 'softbank', 'coreweave', 'nvidia', 'amazon', 'pimco', 'hsbc', 'ing', 'ft', 'cnbc', 'meta', 'alphabet', 'vw', 'toyota', 'att', 'x', 'usmap'];
export const ASSET_FILES = Object.fromEntries(LOGOS.map(k => [k, `assets/logos/${k}.svg`]));
export function buildTimeline(words, dur) {
  const tl = new Timeline(words, dur);
  partA(tl); if (partB) partB(tl); if (partC) partC(tl);
  tl.finalize();
  return tl;
}
