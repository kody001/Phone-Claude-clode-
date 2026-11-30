import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';
import { loadAssets } from '../src/assets.js';
import { Mascot } from '../src/mascot.js';
const A = await loadAssets(loadImage, './', async p => JSON.parse(fs.readFileSync(p)));
const m = new Mascot(A.mascot);
const cv = createCanvas(1920, 1080), ctx = cv.getContext('2d');
ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1920, 1080);
const items = [['idle','smile'],['pointR','surprised'],['shrug','confused'],['hips','determined'],['think','skeptical'],['cheer','happy'],['facepalm','sad'],['stickR','talk']];
items.forEach(([pose, expr], i) => {
  const x = 140 + (i % 4) * 460, y = i < 4 ? 520 : 1060;
  m.draw(ctx, 1.0 + i * .37, { x, y, s: .3, poseKeys: [{ t: -9, pose }], faceKeys: [{ t: -9, expr }], stick: pose === 'stickR' ? { arm: 'R', len: 380 } : null, seed: i });
});
fs.writeFileSync(process.argv[2], cv.toBuffer('image/png'));
// reference: original image vs rest pose overlay
const cv2 = createCanvas(1374 * 2, 768), c2 = cv2.getContext('2d');
c2.fillStyle = '#fff'; c2.fillRect(0, 0, 2748, 768);
const src = await loadImage('assets/mascot_source.jpg'); c2.drawImage(src, 0, 0);
m.draw(c2, 0.5, { x: 1374 + 1392 / 2, y: 1528 / 2, s: .5, poseKeys: [{ t: -9, pose: 'idle' }], faceKeys: [{ t: -9, expr: 'smile' }], seed: 1 });
fs.writeFileSync(process.argv[3], cv2.toBuffer('image/png'));
