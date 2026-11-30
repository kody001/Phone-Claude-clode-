// Asset manifest + loader (works with browser Image or @napi-rs/canvas loadImage)
export const MASCOT_FILES = ['head_full', 'head_base', 'torso', 'brow_l', 'brow_r', 'mouth'];
export async function loadAssets(loadImage, base, readJSON, extra = {}) {
  const A = { mascot: {}, img: {} };
  A.mascot.rig = await readJSON(base + 'assets/mascot/rig.json');
  await Promise.all(MASCOT_FILES.map(async k => { A.mascot[k] = await loadImage(base + 'assets/mascot/' + k + '.png'); }));
  A.words = (await readJSON(base + 'data/words.json')).words;
  await Promise.all(Object.entries(extra).map(async ([k, p]) => { try { A.img[k] = await loadImage(base + p); } catch (e) { console.error('asset fail', k, p, e.message); } }));
  return A;
}
