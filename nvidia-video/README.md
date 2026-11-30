# Nvidia's Tab: 2D stickman finance video

A hand-drawn, stickman-style explainer built as HTML/JS canvas scenes. Each shot is timed word by word to the voiceover (`assets/voiceover.mp3`) and rendered to a 1920×1080, 60 fps MP4.

## Layout
- `index.html`: open it through a local web server to preview with audio, scrub the timeline, or render frames.
- `src/core.js`: shot timeline, phrase-based timing, camera.
- `src/draw.js`: hand-drawn drawing helpers.
- `src/rig.js`: poses and arm/leg rigging.
- `src/mascot.js`: the channel mascot. It uses the uploaded artwork unchanged; only the limbs and facial expressions are animated.
- `src/stick.js`: the other stickman characters.
- `src/props.js`: props, text and charts.
- `src/doc.js`: article screenshots with highlights that sweep along as the narration reads them.
- `src/captions.js`: word-synced captions.
- `src/scenes_*.js`: the 188 shots, written in script order.
- `data/timings.js`: word timings from forced alignment (`tools/normalize.py` + `tools/align.py`, using pocketsphinx).
- `tools/render.js`: headless Chromium → ffmpeg renderer.

## Render
```
node tools/render.js video 3 24          # 3 workers, 24 segments -> work/segs/
ffmpeg -f concat -safe 0 -i work/segs/list.txt -i assets/voiceover.mp3 \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/nvidia_tab.mp4
```
To re-render specific segments after an edit: `node tools/render.js video 3 24 only=5,6`

## Sources shown on screen
- NVIDIA newsroom: Q3 FY2027 results (Nov 17, 2026); Board reinstates Jensen Huang (Nov 23, 2026); partnership with Apollo, BlackRock, Blackstone, Brookfield, Goldman Sachs and KKR (Aug 10, 2026)
- NVIDIA CFO Commentary, Q3 FY2027 (pages 1, 3 and 4)
- The Motley Fool: "Nvidia Stock Plunge Wipes Out Nearly $500 Billion in One Day as SEC Reportedly Probes Its Accounting" (Nov 20, 2026)
- NBC News: "Nvidia loses nearly $600 billion in market value…" (Jan 27, 2025)
- Fortune/Bloomberg: "Nvidia taps Wall Street for $500 billion funding commitment" (Aug 11, 2026)
- TradingKey: "BofA Says Market Overestimates Risks of Nvidia's AI Ecosystem Investment" (Aug 18, 2026)
- Leverage Shares: "Nvidia and the Anthropic IPO: The $26 Billion Placement" (Nov 13, 2026)
- eWeek: "Vendor Financing Backfires" (Apr 23, 2001)
