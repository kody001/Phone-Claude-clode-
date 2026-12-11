import json, sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=4)
raw = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
audio = np.frombuffer(raw, np.float32)
segs, info = m.transcribe(audio, word_timestamps=True, beam_size=5, vad_filter=False, condition_on_previous_text=False)
out = []
for s in segs:
    for w in s.words:
        out.append([w.word.strip(), round(w.start, 3), round(w.end, 3)])
    print(f'{s.end:8.1f} {s.text[:70]}', flush=True)
json.dump(out, open(sys.argv[2], 'w'))
print('DONE', len(out))
