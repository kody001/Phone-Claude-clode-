// Full storyboard = the three parts, one or more scenes per script line.
import { partA } from './story_a.js';
export { SPEAKERS } from './kit.js';
let parts = [partA];
try { parts.push((await import('./story_b.js')).partB); } catch (e) { console.warn('story_b', e.message); }
try { parts.push((await import('./story_c.js')).partC); } catch (e) { console.warn('story_c', e.message); }
export const story = () => parts.flatMap(p => p());
