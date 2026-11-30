// Shorthands used by the scene files.
export * from './elements.js';
export { C, FONTS } from './core.js';
export { SRC } from './sources.js';
import { mascot } from './elements.js';

export const GY = 900;                 // ground line for full-body characters
// mascot standing on the right, full body
export const meR = (o = {}) => mascot({ x: 1600, y: 930, s: .44, ...o });
export const meL = (o = {}) => mascot({ x: 330, y: 930, s: .44, ...o });
export const meC = (o = {}) => mascot({ x: 960, y: 930, s: .46, ...o });
// big head close-ups (reference-style peeks)
export const peekBR = (o = {}) => mascot({ x: 1560, y: 1720, s: 1.0, from: 'bottom', ...o });
export const peekBL = (o = {}) => mascot({ x: 380, y: 1720, s: 1.0, from: 'bottom', ...o });
export const closeUp = (o = {}) => mascot({ x: 960, y: 1640, s: 1.12, ...o });
