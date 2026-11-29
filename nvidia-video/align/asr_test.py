import sys, wave, time
from pocketsphinx import Decoder
w = wave.open(sys.argv[1], 'rb')
start=float(sys.argv[2]); dur=float(sys.argv[3])
sr=w.getframerate(); w.setpos(int(start*sr)); data=w.readframes(int(dur*sr))
d = Decoder(samprate=sr)
t=time.time()
d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
print("secs", time.time()-t)
print(d.hyp().hypstr if d.hyp() else None)
for s in d.seg():
    print(f"{start+s.start/100:.2f} {start+s.end/100:.2f} {s.word}")
