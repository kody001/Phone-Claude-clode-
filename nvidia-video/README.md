# Nvidia Lost China AND Its CEO. Why the Stock Might Still Win

2D hand-drawn stickman finance video, built as HTML/JS canvas scenes and rendered to 1080p60 MP4.

- `script.txt`: narration script
- `assets/`: voiceover, channel mascot (original art + rig layers cut from it), fonts
- `align/`: word-level timing of the voiceover (`timing.json`) and the mascot rig extractor
- `src/index.html`: open through any local web server to preview with the voiceover (play/seek)
- `src/engine.js`, `icons.js`, `kit.js`: drawing engine, mascot rig, stickmen, captions
- `src/scenes1-3.js`: every shot, keyed to words in the voiceover
- `render/render.js`: `node render.js all 4 ../out/video.mp4` renders the full video (Playwright + ffmpeg)
