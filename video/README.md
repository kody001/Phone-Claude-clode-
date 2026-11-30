# OpenAI's Debt — 2D stickman finance video

HTML/JS scene engine that renders the narrated video to a 1920×1080, 60 fps MP4.

- `preview.html` – scrub/play the scenes in a browser (serve this folder over http, e.g. `npx serve`).
- `render_all.sh` – renders the full MP4 in parallel and adds the voiceover (`out/final.mp4`). No music, no SFX.
- `src/` – engine (`engine.js`), mascot rig (`mascot.js`), stickmen (`stick.js`), props, elements, scenes (`scenes_a/b/c.js`), news sources (`sources.js`).
- `assets/mascot/` – the channel mascot cut directly from the original image (head + suit pixels unchanged; limbs drawn live).
- `data/words.json` – word-level timing of the voiceover (forced alignment), used for scene sync and captions.
- `tools/` – alignment + mascot-cutting scripts.

News clippings are re-typeset from real headlines (outlet + date shown); logos come from Wikimedia Commons.
