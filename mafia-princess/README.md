# What If Your CRUSH Was a MAFIA PRINCESS?

A 2D/3D "what if" video built as HTML/JS scenes and rendered to MP4 at 1920x1080 and 60 fps. Glossy 2D cartoon characters are composited over 3D-rendered sets.

## Layout

| Path | What it holds |
|---|---|
| `src/` | Scene code shared by the browser preview and the renderer. |
| `src/core.js` | Helpers and the glossy-part shading. |
| `src/chars.js` | Characters and poses. |
| `src/props.js` | Props. |
| `src/overlays.js` | Captions, phone and UI cards, confetti. |
| `src/engine.js` | Shot timing, camera, layering, bloom and grade. |
| `src/story.js` | The storyboard. Each shot starts on a phrase from the voiceover. |
| `src/words.json`, `src/env.json` | Word timings and mouth envelope taken from the voiceover. |
| `env/` | Three.js sets. `render_sets.js` renders them to `assets/bg/`. |
| `audio/` | `export_cues.js` writes the music, SFX and ambience cues. `make_audio.py` synthesizes the low music bed and SFX and mixes them under the VO. |
| `assets/` | Set images, fonts, the hero head, the voiceover and the final mix (`mix.m4a`). |
| `render.js` | Draws every frame in Node with `@napi-rs/canvas` and pipes them to ffmpeg. |
| `index.html` | Live preview in the browser. Serve the folder over HTTP to use it. |

## Rendering

```sh
npm install
node render.js --out out/video_noaudio.mp4               # full 1080p60, no audio
ffmpeg -i out/video_noaudio.mp4 -i assets/audio/mix.m4a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/video.mp4
```

For a partial render, `--start`/`--end` take seconds.
