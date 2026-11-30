import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import { drawStick, CHARS } from '../src/stick.js';
for (const f of fs.readdirSync('assets/fonts')) GlobalFonts.registerFromPath('assets/fonts/' + f);
const logos = {};
for (const f of fs.readdirSync('assets/logos')) { try { logos[f.split('.')[0]] = await loadImage(fs.readFileSync('assets/logos/' + f)); } catch (e) { console.log('logo fail', f, e.message); } }
console.log('logos', Object.entries(logos).map(([k, v]) => k + ':' + v.width + 'x' + v.height).join(' '));
const names = Object.keys(CHARS);
const cv = createCanvas(1920, 1080), ctx = cv.getContext('2d');
ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1920, 1080);
const exprs = ['smile','happy','talk','surprised','shock','sad','worried','angry','skeptical','confused','determined','awe','smug','fear','laugh','money'];
const poses = ['idle','pointR','shrug','hips','think','cheer','cross','scared','waveR','hold'];
names.forEach((n, i) => {
  const col = i % 11, row = Math.floor(i / 11);
  drawStick(ctx, 1 + i * .3, { x: 90 + col * 172, y: 330 + row * 360, s: .62, char: n, poseKeys: [{ t: -9, pose: poses[i % poses.length] }], faceKeys: [{ t: -9, expr: exprs[i % exprs.length] }], label: n, labelSize: 26 }, logos);
});
fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
