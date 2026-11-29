# Run pocketsphinx ASR over the whole file in chunks split at silences; output word timings.
import wave, json, re, subprocess
from pocketsphinx import Decoder
src='vo16k.wav'
out=subprocess.run(['ffmpeg','-i',src,'-af','silencedetect=noise=-35dB:d=0.25','-f','null','-'],capture_output=True,text=True).stderr
sil=[]
for m in re.finditer(r'silence_start: ([\d.]+)', out): sil.append(['s',float(m.group(1))])
ends=[float(m.group(1)) for m in re.finditer(r'silence_end: ([\d.]+)', out)]
starts=[float(m.group(1)) for m in re.finditer(r'silence_start: ([\d.]+)', out)]
mids=[(a+b)/2 for a,b in zip(starts,ends)]
w=wave.open(src,'rb'); sr=w.getframerate(); N=w.getnframes(); total=N/sr
# chunk boundaries ~ every 20-35s at a silence midpoint
bounds=[0.0]
for m in mids:
    if m-bounds[-1]>=20: bounds.append(m)
bounds.append(total)
d=Decoder(samprate=sr)
words=[]
for a,b in zip(bounds[:-1],bounds[1:]):
    w.setpos(int(a*sr)); data=w.readframes(int((b-a)*sr))
    d.start_utt(); d.process_raw(data, full_utt=True); d.end_utt()
    for s in d.seg():
        if s.word in ('<s>','</s>','<sil>','[NOISE]') or s.word.startswith('++'): continue
        wd=re.sub(r'\(\d+\)$','',s.word)
        words.append({'w':wd,'s':round(a+s.start_frame/100,3),'e':round(a+(s.end_frame+1)/100,3)})
json.dump({'words':words,'silences':[[s,e] for s,e in zip(starts,ends)],'total':total},open('asr.json','w'))
print(len(words), total)
print(' '.join(x['w'] for x in words[:80]))
