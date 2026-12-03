"""Whisper word timestamps for the voiceover -> JSON list of {w, s, e, p}.
    python3 tools/transcribe.py <wav16k> <out.json> [model]"""
import sys, wave, json, numpy as np
from faster_whisper import WhisperModel
wav, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else 'small.en'
m = WhisperModel(model, device='cpu', compute_type='int8', cpu_threads=4)
w = wave.open(wav); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
script = open(sys.argv[4]).read() if len(sys.argv) > 4 else None
segs, info = m.transcribe(a, word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=True,
                          initial_prompt='Anthropic IPO, SpaceX, Jay Ritter, VA Linux, Founders Fund, Morgan Stanley, Goldman Sachs.')
words = []
for s in segs:
    for x in s.words:
        words.append(dict(w=x.word, s=round(x.start, 3), e=round(x.end, 3), p=round(x.probability, 3)))
    print(f'{s.end:7.1f}s {s.text[:90]}', flush=True)
json.dump(words, open(out, 'w'))
print('words', len(words))
