# Voiceover: "What If You Wore 2,000-Pound Ankle Weights for 10 Years?"

Two scripts, each pasted one-to-one into ElevenLabs (Eleven v4):

| File | Spoken words | Characters | Approx. length |
|---|---|---|---|
| `part1_elevenlabs.txt` | 1,283 | ~7,200 | ~8 min |
| `part2_elevenlabs.txt` | 1,399 | ~8,000 | ~9 min |
| **Total** | **2,682** | | **~17 min** |

## How the scripts are formatted

- **Narration only.** No notes, no intro, no sign-off.
- **Chapter titles** sit in square brackets on their own line every 2 to 3 minutes
  (`[The Bull]`, `[The Basement]`, `[Nine Million Views]`, `[Learning to Walk]`, `[The Flood]`,
  `[Ten Years to the Minute]`, `[The Launch]`). They are not meant to be read aloud.
  If your voice reads them aloud in a test, delete those seven lines before generating.
- **Stress:** the one word to hit hardest is in CAPS (one or two per paragraph at most, never a whole sentence).
- **A blank line means a short pause.**
- **Audio tags:** only these 22 are used, lowercase, in square brackets:
  `[high pitch] [low pitch] [less expressive] [more expressive] [singing] [whispering] [surprise] [sadness]
  [relief] [pride] [longing] [fear] [enthusiasm] [elation] [disgust] [determination] [contentment]
  [confusion] [awe] [anger] [amusement] [affection]`
- Numbers are spelled out so the model reads them naturally.

## Suggested ElevenLabs settings

- Model: Eleven v4
- Stability: around 40 to 50 % (lower = more expressive tags, higher = steadier read)
- Similarity: around 75 %
- Generate a short test first (the first ~10 lines) to check the voice, the tags and the chapter titles.

## Syncing the video to your voiceover

The animation is timed to an estimated read speed. After you generate the two MP3s, put them in
`voiceover/` as `part1.mp3` and `part2.mp3`. The project can then align the picture to your
actual read (word timestamps) and re-render with the voice mixed under the music and SFX.
