import json, sys
from faster_whisper import WhisperModel
src, out, model_name = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else "small.en")
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=4)
import numpy as np
from scipy.io import wavfile
sr, a = wavfile.read(src)
audio = a.astype(np.float32) / 32768.0
segs, info = model.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False,
                              condition_on_previous_text=False)
words = []
for s in segs:
    for w in s.words:
        words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
    print(f"{s.start:7.2f} {s.text}", flush=True)
json.dump(words, open(out, "w"))
print("DONE", len(words))
