"""Rough offline ASR with word times (pocketsphinx), chunked at silences."""
import json, sys, wave, subprocess, re
from pocketsphinx import Decoder
wav_path, out_path = sys.argv[1:3]
w = wave.open(wav_path); sr = w.getframerate(); audio = w.readframes(w.getnframes()); dur = w.getnframes() / sr
log = subprocess.run(['ffmpeg', '-i', wav_path, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = list(zip(starts, ends))
# chunk boundaries at silence midpoints, aiming ~15s chunks
cuts = [0.0]
for a, b in sil:
    mid = (a + b) / 2
    if mid - cuts[-1] > 12: cuts.append(mid)
cuts.append(dur)
dec = Decoder(samprate=sr)
words = []
for c0, c1 in zip(cuts, cuts[1:]):
    seg = audio[int(c0 * sr) * 2:int(c1 * sr) * 2]
    dec.start_utt(); dec.process_raw(seg, full_utt=True); dec.end_utt()
    for s in dec.seg():
        wd = re.sub(r'\(\d+\)$', '', s.word)
        if wd.startswith('<') or wd.startswith('['): continue
        words.append((wd, round(c0 + s.start_frame / 100, 3), round(c0 + (s.end_frame + 1) / 100, 3)))
json.dump(dict(words=words, sil=sil, cuts=cuts, dur=dur), open(out_path, 'w'))
print(len(words), 'words recognized;', len(sil), 'silences;', len(cuts) - 1, 'chunks')
print(' '.join(w[0] for w in words[:80]))
