import { createCanvas } from './node_host.mjs';
import { W, H, C, grade } from '../src/engine.js';
import { drawChar, CAST, drawDog } from '../src/characters.js';
import fs from 'fs';
const c = createCanvas(W, H), ctx = c.getContext('2d');
const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fb3a6'); g.addColorStop(0.62, '#7fa597'); g.addColorStop(0.62, '#c08a5a'); g.addColorStop(1, '#a8743f');
ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
const names = ['cody', 'maya', 'mom', 'grandpa', 'leo', 'grant', 'priya', 'host', 'west', 'lunch', 'driver', 'oldlady', 'suit', 'chem', 'coach'];
names.forEach((n, i) => {
  const x = 110 + (i % 8) * 240, y = i < 8 ? 520 : 1040, R = n === 'maya' ? 58 : 70;
  drawChar(ctx, n, x, y, R, { eyes: i % 3 === 0 ? 'smug' : 'open', mouth: ['smirk', 'smile', 'open', 'flat'][i % 4], brows: ['neutral', 'raised', 'skeptic', 'sad'][i % 4], aL: [12, 8], aR: i === 0 ? [150, 20] : [15, -100], hR: i === 0 ? 'wave' : 'open', crown: n === 'maya' });
});
drawDog(ctx, 1840, 1040, 60, { tongue: true });
grade(ctx);
fs.writeFileSync('build/test_chars.png', c.toBuffer('image/png'));
// big Cody close-up
const c2 = createCanvas(W, H), x2 = c2.getContext('2d');
x2.fillStyle = '#7fa597'; x2.fillRect(0, 0, W, H);
drawChar(x2, 'cody', 960, 1900, 300, { eyes: 'smug', mouth: 'smirk', brows: 'neutral', aL: [20, -110], aR: [20, -120], hL: 'open', hR: 'fist' });
grade(x2);
fs.writeFileSync('build/test_cody.png', c2.toBuffer('image/png'));
