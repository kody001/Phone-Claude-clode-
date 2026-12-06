# What If Your CRUSH Moved In NEXT DOOR and Her Window Faced YOURS?

An 18-minute "what if" video built as HTML/JS scenes: 3D-rendered backgrounds (Blender),
2D cut-out characters drawn on a canvas, word-timed captions, floating particles, a low
lo-fi music bed and low sound effects under the voiceover.

## Preview in a browser

Serve this folder with any static server and open `index.html`:

```
python3 -m http.server 8000      # then open http://localhost:8000
```

The player has play/pause and a seek bar. `?t=300` starts at 5:00.

## Files

| Path | What it is |
| --- | --- |
| `script.txt` | The narration script, which is also the caption source |
| `js/shots.js` | Shot list: one entry per cut, timed by cue phrases from the narration |
| `js/characters.js` | Character rig: Cody, Lily, Marcus, Mom, Mr. Parker, Jake and extras, plus outfits, expressions, poses and signs |
| `js/engine.js` | Scene engine: camera moves, split screen, captions, particles and UI overlays |
| `js/props.js` | 2D props (boxes, signs, flying hairbrush, glows) |
| `js/data/` | Word timings, voice envelope (lip sync) and 3D camera data |
| `assets/bg/` | Rendered backgrounds, plus `_fg.png` occluder layers |
| `assets/audio/mix.m4a` | Final mix (voice + music + SFX) |
| `tools/blender/` | Procedural 3D sets (`neighborhood.py`, `interiors.py`) |
| `tools/audio.py` | Synthesizes the music bed and SFX, then mixes with the voice |
| `tools/render_all.sh` | Renders the 1080p60 MP4 plus a 720p60 phone version |

## Re-rendering

```
node tools/export_cues.js . cues.json
python3 tools/audio.py voice.mp3 cues.json assets/audio
tools/render_all.sh 4 assets/audio/mix.m4a output
```
