"""Final mix: narration + SFX (from build/cues.json) + procedural music bed with ducking -> build/mix_raw.wav"""
import json, sys, time, numpy as np
from scipy import signal
from scipy.io import wavfile
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from synth import SR
import sfx_lib, music

B = __file__.rsplit('/', 2)[0] + '/build/'
narr_path = sys.argv[1] if len(sys.argv) > 1 else B + 'narration_guide.wav'
cues = json.load(open(B + 'cues.json')); T = cues['duration']; N = int(T * SR)
t0 = time.time()

# ---- narration ----
sr, x = wavfile.read(narr_path)
x = x.astype(np.float64) / (32768.0 if x.dtype == np.int16 else 1.0)
if x.ndim == 2: x = x.mean(1)
if sr != SR:
    g = np.gcd(sr, SR); x = signal.resample_poly(x, SR // g, sr // g)
narr = np.zeros(N); narr[: min(N, len(x))] = x[:N]
voiced = np.abs(narr) > 0.02
rms = np.sqrt((narr[voiced] ** 2).mean()) if voiced.any() else 0.1
narr *= 0.11 / rms
# gentle presence: high-pass rumble
narr = signal.sosfilt(signal.butter(2, 70, 'hp', fs=SR, output='sos'), narr)
print('narration ready', round(time.time() - t0, 1))

# ---- ducking envelope (speech -> music down ~7 dB) ----
hop = int(0.02 * SR); fr = np.sqrt(np.add.reduceat(narr ** 2, np.arange(0, N, hop)) / hop)
act = np.clip((20 * np.log10(fr + 1e-9) + 42) / 12, 0, 1)
sm = np.zeros_like(act); a_att, a_rel = 1 - np.exp(-1 / 3), 1 - np.exp(-1 / 30)
for i in range(1, len(act)):
    sm[i] = sm[i - 1] + (a_att if act[i] > sm[i - 1] else a_rel) * (act[i] - sm[i - 1])
duck = 10 ** (-7 * sm / 20); duck = np.interp(np.arange(N), np.arange(len(duck)) * hop, duck)

# ---- music ----
mus = music.bed([(m['t'], m['m']) for m in cues['music']], T)
mus[-int(2.0 * SR):] *= np.linspace(1, 0, int(2.0 * SR))[:, None]
print('music ready', round(time.time() - t0, 1))

# ---- SFX ----
GAIN = {'boom': 0.7, 'boom_bright': 0.65, 'record_stop': 0.8, 'bus_leave': 0.8, 'wobble': 0.85, 'tick': 2.0, 'click_small': 2.0, 'clock_tick': 2.0, 'button': 1.8, 'counter': 1.6, 'rummage': 1.8,
        'flicker': 1.6, 'pickup': 1.6, 'clip': 1.5, 'clock_fast': 1.6, 'delete': 1.6, 'layer_tv': 3.0, 'type': 1.4, 'scribble': 1.3}
sfx = np.zeros((N + 10 * SR, 2)); cache = {}; cnt = {}
times = sorted(c['t'] for c in cues['sfx'] if c['s'] != 'cut')
skipped = 0
for c in cues['sfx']:
    name, t, v, du = c['s'], c['t'], c.get('v', 1) or 1, c.get('dur')
    if t < 0 or t >= T: continue
    if name == 'cut':
        i = np.searchsorted(times, t)
        near = min([abs(times[j] - t) for j in (i - 1, i) if 0 <= j < len(times)] or [9])
        if near < 0.15: skipped += 1; continue
        v = 0.55
    nvar = 6 if name in ('pop', 'cut', 'tick', 'step') else 2
    k = cnt.get(name, 0); cnt[name] = k + 1
    key = (name, du, k % nvar)
    if key not in cache: cache[key] = sfx_lib.make(name, du)
    y = cache[key] * v * GAIN.get(name, 1.0); s = int(t * SR); e = min(len(sfx), s + len(y)); sfx[s:e] += y[: e - s]
sfx = sfx[:N] * 0.42
a = np.abs(sfx); th = 0.32
sfx = np.where(a > th, np.sign(sfx) * (th + (1 - th) * np.tanh((a - th) / (1 - th))), sfx)  # soft-knee SFX bus limiter
print('sfx ready', len(cache), 'variants, cuts skipped', skipped, round(time.time() - t0, 1))

mix = narr[:, None] * 1.0 + mus * 0.30 * duck[:, None] + sfx
fo = int(1.0 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
pk = np.abs(mix).max(); print('peak', round(float(pk), 3))
if pk > 0.98: mix *= 0.98 / pk
wavfile.write(B + 'mix_raw.wav', SR, mix.astype(np.float32))
print('wrote mix_raw.wav', round(time.time() - t0, 1))
