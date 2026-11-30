"""Forced-align the voiceover to the script with pocketsphinx (offline). Output word timings."""
import json, sys, wave, os, time
from pocketsphinx import Decoder, get_model_path
tokens_path, wav_path, out_path = sys.argv[1:4]
toks = json.load(open(tokens_path))
extra = {'pim': 'P IH M'}
mp = get_model_path()
dict_path = os.path.join(os.path.dirname(out_path), 'custom.dict')
with open(os.path.join(mp, 'en-us', 'cmudict-en-us.dict')) as f, open(dict_path, 'w') as g:
    g.write(f.read())
    for w, p in extra.items(): g.write(f'{w} {p}\n')
w = wave.open(wav_path); sr = w.getframerate(); audio = w.readframes(w.getnframes())
spoken = [s for t in toks for s in t['spoken']]
t0 = time.time()
dec = Decoder(samprate=sr, dict=dict_path, bestpath=False, beam=1e-60, wbeam=1e-40, pbeam=1e-60, maxhmmpf=-1)
dec.set_align_text(' '.join(spoken))
dec.start_utt(); dec.process_raw(audio, full_utt=True); dec.end_utt()
segs = [(s.word, s.start_frame / 100.0, (s.end_frame + 1) / 100.0) for s in dec.seg()]
print('decode secs', round(time.time() - t0, 1), 'segs', len(segs))
words = [(wd, a, b) for wd, a, b in segs if wd not in ('<s>', '</s>', '<sil>', '[NOISE]', '(NULL)')]
print('aligned words', len(words), 'expected', len(spoken))
json.dump(dict(words=words, sil=[(a, b) for wd, a, b in segs if wd == '<sil>']), open(out_path, 'w'))
