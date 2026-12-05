#!/usr/bin/env python3
"""Synthesizes the low background score, ambience (rain, crowd) and low SFX, and mixes them under the voice-over.

usage: python make_audio.py <vo_full.wav> <out_mix.wav>
Reads audio/cues.json (made by export_cues.js). Everything is generated here: no sample libraries.
"""
import json, os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(11)

# --------------------------------------------------------------------------------------------- helpers
def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)

def tt(n):
    return np.arange(n) / SR

def fade(y, a=0.005, r=0.03):
    n = len(y); na = min(n, int(a * SR)); nr = min(n, int(r * SR))
    if na: y[:na] *= np.linspace(0, 1, na)
    if nr: y[-nr:] *= np.linspace(1, 0, nr)
    return y

def lp(y, fc, order=2):
    b, a = signal.butter(order, min(fc, SR * 0.45) / (SR / 2), 'low'); return signal.lfilter(b, a, y)

def hp(y, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), 'high'); return signal.lfilter(b, a, y)

def bp(y, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi, SR * 0.45) / (SR / 2)], 'band'); return signal.lfilter(b, a, y)

def noise(n):
    return rng.uniform(-1, 1, n)

def pan(y, p):  # p in [-1, 1]
    l = np.cos((p + 1) * np.pi / 4); r = np.sin((p + 1) * np.pi / 4)
    return np.stack([y * l, y * r], 1)

def add(buf, y, at):
    i = int(round(at * SR))
    if i >= len(buf): return
    if i < 0: y = y[-i:]; i = 0
    m = min(len(y), len(buf) - i)
    buf[i:i + m] += y[:m]

def expenv(n, rate):
    return np.exp(-rate * tt(n))

# --------------------------------------------------------------------------------------------- instruments
def pluck(f, dur, bright=0.55, decay=0.995):
    n = int(dur * SR); N = max(2, int(round(SR / f)))
    exc = lp(noise(N + 64), 1500 + 7000 * bright)[64:]
    x = np.zeros(n); x[:N] = exc
    a = np.zeros(N + 2); a[0] = 1; a[N] = -decay * 0.5; a[N + 1] = -decay * 0.5
    y = signal.lfilter([1.0], a, x)
    return fade(y / (np.max(np.abs(y)) + 1e-9), 0.002, 0.05)

def keys(f, dur, vel=1.0):
    n = int(dur * SR); t = tt(n); y = np.zeros(n)
    soft = (220.0 / max(f, 80)) ** 0.35
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0003 * k * k)
        if fk > 15000: break
        y += (1 / k ** 1.5) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-(0.9 + 0.8 * k) * t / soft)
    y *= np.minimum(1, t / 0.006)
    return fade(y * vel / 1.6, 0.003, 0.08)

def bell(f, dur):
    n = int(dur * SR); t = tt(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-3 * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-6 * t) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-10 * t)
    return fade(y * np.minimum(1, t / 0.002), 0.002, 0.05)

def saw(f, t, ph=0.0):
    return 2 * ((f * t + ph) % 1.0) - 1

def pad(freqs, dur, fc=1400, att=0.6, rel=0.8):
    n = int((dur + rel) * SR); t = tt(n); y = np.zeros(n)
    for f in freqs:
        for d in (-0.08, 0.0, 0.07):
            y += saw(f * 2 ** (d / 12), t, rng.uniform())
    y = lp(lp(y, fc), fc * 1.4)
    env = np.minimum(1, t / att) * np.where(t < dur, 1.0, np.exp(-(t - dur) * 5 / rel))
    return y * env / (3 * len(freqs))

def strings_stac(freqs, dur=0.16):
    n = int((dur + 0.12) * SR); t = tt(n); y = np.zeros(n)
    for f in freqs:
        for d in (-0.06, 0.06): y += saw(f * 2 ** (d / 12), t, rng.uniform())
    y = lp(y, 2200)
    env = np.minimum(1, t / 0.012) * np.where(t < dur, 1.0, np.exp(-(t - dur) * 30))
    return y * env / (2 * len(freqs))

def bass(f, dur, pluckish=True):
    n = int(dur * SR); t = tt(n)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t)
    env = np.exp(-2.2 * t) if pluckish else np.ones(n)
    return fade(y * env * np.minimum(1, t / 0.008), 0.004, 0.06)

def kick(v=1.0):
    n = int(0.35 * SR); t = tt(n)
    f = 45 + 80 * np.exp(-t * 28)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return y * v

def hat(v=1.0, open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    return hp(noise(n), 7000) * expenv(n, 18 if open_ else 70) * 0.5 * v

def shaker(v=1.0):
    n = int(0.09 * SR); t = tt(n)
    return bp(noise(n), 4000, 11000) * np.sin(np.pi * t / t[-1]) ** 2 * 0.5 * v

def brush(v=1.0):
    n = int(0.22 * SR)
    return bp(noise(n), 1500, 7000) * expenv(n, 16) * 0.6 * v

def snare(v=1.0):
    n = int(0.25 * SR); t = tt(n)
    return (0.5 * bp(noise(n), 1200, 9000) * np.exp(-t * 18) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25)) * v

def timp(f=73.4, v=1.0):
    n = int(1.6 * SR); t = tt(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) + 0.4 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 4) + 0.3 * lp(noise(n), 400) * np.exp(-t * 20)
    return y * v

# --------------------------------------------------------------------------------------------- composition
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11], 'sus': [0, 5, 7], 'm9': [0, 3, 7, 10, 14], 'add9': [0, 4, 7, 14], 'dim': [0, 3, 6]}

def chord(name, octave=4):
    root = name[:2] if len(name) > 1 and name[1] in '#b' else name[:1]
    q = name[len(root):]
    r = 12 * (octave + 1) + NOTE[root]
    return r, [r + i for i in QUAL[q]]

def scale_notes(key_root, minor):
    steps = [0, 2, 3, 5, 7, 8, 10] if minor else [0, 2, 4, 5, 7, 9, 11]
    return sorted({12 * o + key_root + s for o in range(3, 8) for s in steps})

class Track:
    def __init__(self, seconds):
        self.n = int(seconds * SR); self.buf = np.zeros((self.n, 2))
    def put(self, y, at, p=0.0, g=1.0):
        if y.ndim == 1: y = pan(y, p)
        idx = int(round(at * SR)) % self.n  # loops wrap around seamlessly
        m = min(len(y), self.n - idx)
        self.buf[idx:idx + m] += y[:m] * g
        if m < len(y): self.buf[:len(y) - m] += y[m:] * g

def melody_line(r, prog, key_root, minor, beats_per_bar, pattern, oct_lo=72, oct_hi=86, rest=0.2):
    sc = [m for m in scale_notes(key_root, minor) if oct_lo <= m <= oct_hi]
    cur = sc[len(sc) // 2]; out = []
    for bi, ch in enumerate(prog):
        _, tones = chord(ch, 5)
        ctones = [m for m in sc if (m % 12) in {x % 12 for x in tones}]
        for (pos, dur) in pattern:
            if r.random() < rest and pos > 0: continue
            if pos == 0 or r.random() < 0.55:
                cur = min(ctones, key=lambda m: abs(m - cur) + r.random() * 4)
            else:
                i = sc.index(min(sc, key=lambda m: abs(m - cur)))
                cur = sc[max(0, min(len(sc) - 1, i + r.choice([-1, 1, 1, -2, 2])))]
            out.append((bi * beats_per_bar + pos, dur, cur))
    return out

def render_mood(name):
    import random; R = random.Random(name)
    spec = MOODS[name]
    bpm, bpb = spec['bpm'], spec.get('bpb', 4)
    prog = spec['prog']
    beat = 60.0 / bpm; bars = len(prog)
    seconds = bars * bpb * beat
    T = Track(seconds)
    kr, minor = spec['key']
    style = spec['style']
    for bi, ch in enumerate(prog):
        b0 = bi * bpb * beat
        root, tones = chord(ch, 3)
        _, mid = chord(ch, 4)
        if style in ('oompah', 'triumph'):
            for k in range(bpb):
                if k % 2 == 0: T.put(bass(mtof(root - 12 + (7 if k == 2 else 0)), beat * 0.9), b0 + k * beat, 0, 0.55)
                else:
                    for j, m in enumerate(mid[:3]): T.put(pluck(mtof(m), beat * 0.9, 0.45, 0.993), b0 + k * beat + j * 0.008, -0.3 + 0.3 * j, 0.2)
            for k in range(bpb * 2): T.put(shaker(0.5 if k % 2 else 0.8), b0 + k * beat / 2, 0.4, 0.35)
            if style == 'triumph':
                T.put(pad([mtof(m) for m in mid], bpb * beat * 0.98, 1800), b0, 0, 0.45)
                for k in range(bpb):
                    T.put(kick(0.9), b0 + k * beat, 0, 0.5 if k % 2 == 0 else 0.0)
                    if k % 2 == 1: T.put(snare(0.6), b0 + k * beat, 0.1, 0.35)
        elif style == 'waltz':
            T.put(bass(mtof(root - 12), beat * 1.0), b0, 0, 0.55)
            for k in (1, 2):
                for j, m in enumerate(mid[:3]): T.put(keys(mtof(m), beat * 0.8, 0.8), b0 + k * beat + j * 0.006, -0.2 + 0.2 * j, 0.22)
            T.put(pad([mtof(m + 12) for m in mid[:3]], bpb * beat * 0.98, 2200, 0.4, 0.6), b0, 0, 0.35)
        elif style == 'tense':
            T.put(pad([mtof(root - 12), mtof(root - 5)], bpb * beat, 700, 0.8, 1.0), b0, 0, 0.7)
            for k in range(bpb * 2):
                T.put(strings_stac([mtof(m) for m in mid[:3]], 0.12), b0 + k * beat / 2, -0.2 if k % 2 else 0.2, 0.35 if k % 2 else 0.5)
            if bi % 2 == 0: T.put(timp(mtof(root - 12), 0.8), b0, 0, 0.45)
            T.put(pluck(mtof(root), beat * 2, 0.3, 0.99), b0 + beat * 2.5, 0.3, 0.25)
        elif style in ('warm', 'sad', 'flash', 'night'):
            T.put(pad([mtof(m) for m in mid], bpb * beat * 0.99, 1100 if style != 'flash' else 2500, 1.0, 1.4), b0, 0, 0.42)
            T.put(bass(mtof(root - 12), bpb * beat * 0.95, pluckish=False) * expenv(int(bpb * beat * 0.95 * SR), 0.9), b0, 0, 0.35)
            arp = mid + [mid[0] + 12, mid[1] + 12]
            steps = bpb * 2
            for k in range(steps):
                if style == 'sad' and k % 2: continue
                m = arp[(k * (2 if style == 'night' else 1)) % len(arp)]
                ins = bell(mtof(m + 12), 1.2) * 0.5 if style == 'flash' else keys(mtof(m), beat * 1.6, 0.9)
                T.put(ins, b0 + k * beat / 2, -0.4 + 0.8 * (k / steps), 0.3)
            if style == 'night':
                for k in range(bpb):
                    T.put(kick(0.7), b0 + k * beat, 0, 0.35 if k in (0, 2) else 0)
                    T.put(hat(0.6), b0 + k * beat + beat / 2, 0.3, 0.3)
                    if k in (1, 3): T.put(brush(0.7), b0 + k * beat, -0.1, 0.3)
        elif style == 'drive':
            for k in range(bpb * 2): T.put(bass(mtof(root - 12), beat * 0.45), b0 + k * beat / 2, 0, 0.45)
            T.put(pad([mtof(m) for m in mid], bpb * beat * 0.98, 1600), b0, 0, 0.45)
            for k in range(bpb):
                T.put(kick(0.9), b0 + k * beat, 0, 0.5)
                T.put(hat(0.7), b0 + k * beat + beat / 2, 0.3, 0.3)
                if k in (1, 3): T.put(snare(0.5), b0 + k * beat, 0, 0.3)
    # melody
    if spec.get('mel'):
        pat = spec['mel']
        line = melody_line(R, prog, kr, minor, bpb, pat, *spec.get('mel_range', (72, 86)), rest=spec.get('rest', 0.2))
        for (pos, dur, m) in line:
            at = pos * beat
            if spec['mel_ins'] == 'mandolin':  # tremolo pluck
                k = 0
                while k * beat / 4 < dur * beat * 0.95:
                    T.put(pluck(mtof(m), beat / 3, 0.7, 0.99), at + k * beat / 4, 0.25, 0.22 if k else 0.3); k += 1
            elif spec['mel_ins'] == 'pizz':
                T.put(pluck(mtof(m), dur * beat * 1.2, 0.6, 0.994), at, 0.25, 0.32)
            elif spec['mel_ins'] == 'keys':
                T.put(keys(mtof(m), dur * beat * 1.8, 1.0), at, 0.2, 0.32)
            elif spec['mel_ins'] == 'bell':
                T.put(bell(mtof(m), 1.5), at, 0.3, 0.2)
    # circular reverb so the loop stays seamless
    y = T.buf
    ir_n = int(1.8 * SR)
    ir = np.stack([noise(ir_n), noise(ir_n)], 1) * expenv(ir_n, 3.6)[:, None]
    ir[:int(0.012 * SR)] = 0
    ir = np.stack([lp(ir[:, 0], 5000), lp(ir[:, 1], 5000)], 1)
    ir /= np.sqrt(np.sum(ir ** 2, 0, keepdims=True)) * 6
    N = len(y)
    wet = np.zeros_like(y)
    for c in range(2):
        h = np.zeros(N); m = min(N, ir_n); h[:m] = ir[:m, c]
        wet[:, c] = np.real(np.fft.ifft(np.fft.fft(y[:, c]) * np.fft.fft(h)))
    y = y + wet * spec.get('wet', 0.8)
    y = hp(y.T, 40).T
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)  # normalized RMS = 1

EIGHTHS = [(0, 1), (1, 0.5), (1.5, 0.5), (2, 1), (3, 1)]
MOODS = {
    'light': dict(bpm=112, key=(0, False), prog=['C', 'Am', 'F', 'G7', 'C', 'E7', 'Am', 'G', 'F', 'G', 'Em', 'Am', 'Dm', 'G7', 'C', 'C'], style='oompah', mel=[(0, 1), (1, 0.5), (1.5, 0.5), (2, 1.5), (3.5, 0.5)], mel_ins='pizz', mel_range=(72, 84), rest=0.25),
    'night': dict(bpm=78, key=(2, True), prog=['Dm9', 'Bbmaj7', 'Gm7', 'A7', 'Dm9', 'Bbmaj7', 'Gm7', 'Asus'], style='night', mel=None, wet=1.0),
    'tense': dict(bpm=96, key=(2, True), prog=['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'Bb', 'A7'], style='tense', mel=None, wet=0.7),
    'flash': dict(bpm=70, key=(0, False), prog=['Cmaj7', 'Fmaj7', 'Am7', 'G'], style='flash', mel=None, wet=1.2),
    'warm': dict(bpm=72, key=(5, False), prog=['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C'], style='warm', mel=[(0, 2), (2, 1), (3, 1)], mel_ins='keys', mel_range=(69, 81), rest=0.35, wet=1.0),
    'sad': dict(bpm=64, key=(9, True), prog=['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E'], style='sad', mel=[(0, 2), (2, 2)], mel_ins='keys', mel_range=(69, 81), rest=0.3, wet=1.1),
    'drive': dict(bpm=100, key=(9, True), prog=['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'E'], style='drive', mel=[(0, 2), (2, 1), (3, 1)], mel_ins='pizz', mel_range=(69, 81), rest=0.3),
    'party': dict(bpm=138, bpb=3, key=(10, False), prog=['Bb', 'Gm', 'Eb', 'F', 'Bb', 'Gm', 'Cm', 'F7'], style='waltz', mel=[(0, 2), (2, 1)], mel_ins='mandolin', mel_range=(70, 82), rest=0.15),
    'triumph': dict(bpm=116, key=(0, False), prog=['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'], style='triumph', mel=[(0, 1.5), (1.5, 0.5), (2, 2)], mel_ins='mandolin', mel_range=(72, 84), rest=0.1),
}
MOOD_GAIN = {'light': 1.0, 'night': 0.9, 'tense': 0.95, 'flash': 0.8, 'warm': 0.85, 'sad': 0.8, 'drive': 0.95, 'party': 0.9, 'triumph': 1.0}

# --------------------------------------------------------------------------------------------- SFX (short, synthesized)
def env_ar(n, a, r):
    t = tt(n); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))

def sweep_bp(n, f0, f1, q=3.0):
    """noise through a bandpass whose centre glides f0 -> f1 (block-wise)"""
    x = noise(n); y = np.zeros(n); B = 512
    zi = None
    for i in range(0, n, B):
        fc = f0 + (f1 - f0) * (i / n)
        bw = fc / q
        b, a = signal.butter(2, [max(30, fc - bw / 2) / (SR / 2), min(SR * 0.45, fc + bw / 2) / (SR / 2)], 'band')
        if zi is None: zi = signal.lfilter_zi(b, a) * 0
        y[i:i + B], zi = signal.lfilter(b, a, x[i:i + B], zi=zi)
    return y

def tone_glide(n, f0, f1, wave='sin'):
    f = np.linspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if wave == 'sin' else signal.square(ph) * 0.5

def S_whoosh(d=0.45, f0=500, f1=2600):
    n = int(d * SR); t = tt(n); return sweep_bp(n, f0, f1, 2.0) * np.sin(np.pi * t / t[-1]) ** 1.5 * 2.2
def S_swoosh(): return S_whoosh(0.22, 1200, 4000)
def S_pop():
    n = int(0.09 * SR); return tone_glide(n, 900, 380) * env_ar(n, 0.002, 0.03)
def S_hit():
    n = int(0.5 * SR); t = tt(n)
    return np.sin(2 * np.pi * np.cumsum(50 + 120 * np.exp(-t * 20)) / SR) * np.exp(-t * 7) + 0.5 * lp(noise(n), 2500) * np.exp(-t * 25)
def S_boom():
    n = int(2.0 * SR); t = tt(n)
    return np.sin(2 * np.pi * np.cumsum(35 + 40 * np.exp(-t * 6)) / SR) * np.exp(-t * 2) + 0.3 * lp(noise(n), 200) * np.exp(-t * 3)
def S_sting():
    n = int(2.2 * SR); y = np.zeros(n)
    for m in (38, 50, 53, 57, 62):
        f = mtof(m); t = tt(n)
        for d in (-0.08, 0.08): y += saw(f * 2 ** (d / 12), t, rng.uniform())
    y = lp(y, 1800) * np.minimum(1, tt(n) / 0.01) * np.exp(-tt(n) * 1.6) / 10
    tp = timp(mtof(38), 1.0); y[:len(tp)] += 0.8 * tp
    return y
def S_knock():
    n = int(0.12 * SR); t = tt(n)
    return (np.sin(2 * np.pi * 190 * t) * 0.8 + bp(noise(n), 300, 2500) * 0.6) * np.exp(-t * 45)
def S_slam():
    return S_hit() * 1.2 + np.concatenate([np.zeros(int(0.02 * SR)), S_knock()[:int(0.1 * SR)]] + [np.zeros(int(0.38 * SR))])[:int(0.5 * SR)]
def S_thud(): return S_hit()[:int(0.35 * SR)] * 0.9
def S_creak(d=0.7, f0=320, f1=480):
    n = int(d * SR); t = tt(n)
    f = f0 + (f1 - f0) * t / d + 30 * np.sin(2 * np.pi * 9 * t)
    y = saw(1, np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t) ** 2)
    return bp(y, 400, 3000) * np.sin(np.pi * t / d) * 0.6
def S_door():
    y = S_creak(0.6); k = S_knock() * 0.6
    out = np.zeros(int(0.75 * SR)); out[:len(y)] += y; add(out, k, 0.6); return out
def S_gate():
    y = S_creak(1.6, 140, 260) * 1.2; out = np.zeros(int(2.0 * SR)); out[:len(y)] += y
    n = int(0.5 * SR); t = tt(n)
    clank = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (6 + i * 3)) for i, f in enumerate((310, 734, 1290, 2100))) * 0.4
    add(out, clank, 1.5); return out
def S_car():
    n = int(3.0 * SR); t = tt(n); f = 38 + 14 * np.minimum(1, t / 1.5)
    y = lp(saw(1, np.cumsum(f) / SR) + 0.6 * saw(1, np.cumsum(f * 2.01) / SR), 300)
    return y * np.minimum(1, t / 0.4) * np.minimum(1, (3.0 - t) / 1.2) * 0.8
def S_brake():
    n = int(0.6 * SR); t = tt(n)
    return np.sin(2 * np.pi * np.cumsum(2300 + 60 * np.sin(2 * np.pi * 30 * t)) / SR) * np.sin(np.pi * t / t[-1]) * 0.25 + lp(noise(n), 900) * 0.3 * np.exp(-t * 3)
def S_window():
    n = int(0.9 * SR); t = tt(n)
    return lp(saw(1, np.cumsum(220 + 20 * t) / SR), 900) * np.sin(np.pi * t / t[-1]) ** 0.5 * 0.4
def S_cardoor():
    y = S_hit()[:int(0.3 * SR)] * 0.8; k = S_knock(); y[:len(k)] += 0.5 * k
    return y
def S_ring():
    n = int(1.6 * SR); t = tt(n)
    y = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.5 * (np.sin(2 * np.pi * 20 * t) > -0.2)
    gate = ((t % 0.8) < 0.5).astype(float)
    return y * gate * 0.5
def S_buzz():
    n = int(0.9 * SR); t = tt(n)
    return np.sign(np.sin(2 * np.pi * 160 * t)) * 0.25 * lp(np.ones(n), 50) * (((t % 0.45) < 0.3).astype(float))
def S_ding():
    n = int(0.7 * SR); t = tt(n)
    return (np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 6) + 0.6 * np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t * 7) * (t > 0.09)) * 0.6
def S_beep():
    n = int(0.45 * SR); return np.sin(2 * np.pi * 1000 * tt(n)) * 0.4 * fade(np.ones(n), 0.01, 0.02)
def S_gulp():
    n = int(0.25 * SR); t = tt(n)
    return tone_glide(n, 260, 120) * np.sin(np.pi * t / t[-1]) ** 2 * 0.7
def S_crash():
    n = int(0.8 * SR); t = tt(n)
    y = bp(noise(n), 1500, 9000) * np.exp(-t * 6) * 0.7
    for f in (2400, 3300, 4100, 5200): y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * 9) * 0.15
    th = S_thud(); y[:len(th)] += 0.5 * th
    return y
def S_crunch():
    n = int(0.45 * SR); y = np.zeros(n)
    for i in range(14): add(y, bp(noise(int(0.02 * SR)), 1500, 6000) * 0.6, rng.uniform(0, 0.42))
    return y
def S_cough():
    out = np.zeros(int(0.6 * SR))
    for at in (0.0, 0.25):
        n = int(0.16 * SR); add(out, bp(noise(n), 300, 2500) * env_ar(n, 0.005, 0.05), at)
    return out
def S_tap():
    n = int(0.25 * SR); t = tt(n); return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18) + lp(noise(n), 1200) * np.exp(-t * 40) * 0.5)
def S_bell():
    n = int(1.4 * SR); t = tt(n); y = np.zeros(n)
    for at in (0, 0.12):
        add(y, sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((2093, 3), (3135, 4), (4699, 6))) / 3, at)
    return y * 0.5
def S_heart():
    out = np.zeros(int(0.6 * SR))
    for at, v in ((0, 1.0), (0.18, 0.7)):
        n = int(0.2 * SR); t = tt(n); add(out, np.sin(2 * np.pi * 55 * t) * np.exp(-t * 20) * v, at)
    return out
def S_tick():
    n = int(0.03 * SR); return bp(noise(n), 2500, 6000) * env_ar(n, 0.001, 0.006) * 0.8
def S_sparkle():
    out = np.zeros(int(0.9 * SR))
    for i, m in enumerate((88, 91, 95, 100, 103)): add(out, bell(mtof(m), 0.6) * 0.25, i * 0.05)
    return out
def S_camera():
    out = np.zeros(int(0.5 * SR))
    for at in (0, 0.07): add(out, S_tick() * 1.2, at)
    n = int(0.35 * SR); add(out, np.sin(2 * np.pi * np.cumsum(np.linspace(2000, 6000, n)) / SR) * 0.06 * np.exp(-tt(n) * 6), 0.1); return out
def S_coo():
    n = int(0.6 * SR); t = tt(n)
    return np.sin(2 * np.pi * np.cumsum(380 + 60 * np.sin(2 * np.pi * 7 * t)) / SR) * np.sin(np.pi * t / t[-1]) * 0.5
def S_zap():
    n = int(0.5 * SR); t = tt(n)
    return bp(saw(1, np.cumsum(100 + 50 * rng.uniform(-1, 1, n)) / SR) + 0.5 * noise(n), 500, 6000) * np.exp(-t * 4) * 0.5
def S_blink():
    n = int(0.06 * SR); return np.sin(2 * np.pi * 2200 * tt(n)) * env_ar(n, 0.001, 0.012) * 0.4
def S_murmur(d=3.0):
    n = int(d * SR); y = np.zeros(n)
    for k in range(6):
        f = rng.uniform(250, 900)
        am = lp(np.abs(noise(n)), 5) ; am = am / (am.max() + 1e-9)
        y += bp(noise(n), f * 0.7, f * 1.4) * am
    t = tt(n); return y * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.8) * 0.6
def S_steps():
    out = np.zeros(int(1.6 * SR))
    for i in range(4): n = int(0.08 * SR); add(out, lp(noise(n), 700) * env_ar(n, 0.002, 0.02) * 0.8, i * 0.38)
    return out
def S_grab():
    n = int(0.22 * SR); return bp(noise(n), 1500, 6000) * np.sin(np.pi * tt(n) / tt(n)[-1]) * 0.4
def S_scratch():
    n = int(0.45 * SR); t = tt(n); return sweep_bp(n, 3000, 300, 4.0) * np.sin(np.pi * t / t[-1]) * 2.0
def S_squeak():
    n = int(0.22 * SR); t = tt(n); return np.sin(2 * np.pi * np.cumsum(900 + 500 * np.sin(np.pi * t / t[-1])) / SR) * np.sin(np.pi * t / t[-1]) * 0.25
def S_siren():
    n = int(0.9 * SR); t = tt(n); return np.sin(2 * np.pi * np.cumsum(750 + 250 * np.sin(2 * np.pi * 2.2 * t)) / SR) * np.sin(np.pi * t / t[-1]) * 0.25
def S_clink():
    n = int(0.5 * SR); t = tt(n); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 12) for f in (3100, 4430, 5900)) * 0.2
def S_snort():
    n = int(0.22 * SR); return bp(noise(n), 200, 900) * np.sin(np.pi * tt(n) / tt(n)[-1]) * 0.7
def S_boop():
    n = int(0.1 * SR); return tone_glide(n, 500, 700) * env_ar(n, 0.003, 0.04) * 0.6
def S_cricket():
    out = np.zeros(int(1.8 * SR))
    for i in range(6):
        n = int(0.06 * SR); t = tt(n); add(out, np.sin(2 * np.pi * 4500 * t) * (np.sin(2 * np.pi * 60 * t) > 0) * 0.15, 0.1 + i * 0.27)
    return out
def S_breath():
    n = int(0.8 * SR); t = tt(n); return bp(noise(n), 500, 3000) * np.sin(np.pi * t / t[-1]) ** 2 * 0.35
def S_slide():
    n = int(1.0 * SR); t = tt(n); return bp(noise(n), 2000, 8000) * np.sin(np.pi * t / t[-1]) * 0.3
def S_drop():
    n = int(0.7 * SR); t = tt(n); return tone_glide(n, 1100, 180) * np.sin(np.pi * t / t[-1]) * 0.35
def S_whisper(d=1.6):
    n = int(d * SR); t = tt(n); am = lp(np.abs(noise(n)), 8); am /= am.max()
    return hp(noise(n), 2500) * am * np.sin(np.pi * t / t[-1]) * 0.5
def S_gasp():
    n = int(0.8 * SR); t = tt(n); return S_murmur(0.8) * 0.6 + bp(noise(n), 800, 4000) * np.exp(-t * 4) * np.minimum(1, t / 0.05) * 0.4
def S_cheer(d=2.6):
    n = int(d * SR); t = tt(n)
    return (S_murmur(d) * 1.2 + bp(noise(n), 1000, 5000) * 0.35) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 1.2)
def S_chuckle():
    out = np.zeros(int(1.0 * SR))
    for i in range(4): n = int(0.09 * SR); add(out, bp(noise(n), 400, 1800) * np.sin(np.pi * tt(n) / tt(n)[-1]) * 0.4, i * 0.16)
    return out
def S_band():
    n = int(2.6 * SR); t = tt(n); y = np.zeros(n)
    for i in range(16): add(y, snare(0.5)[:int(0.12 * SR)], i * 0.07)
    for at, ms in ((1.15, (60, 64, 67, 72)), (1.6, (62, 65, 69, 74)), (2.0, (64, 67, 72, 76))):
        k = np.zeros(int(0.55 * SR))
        for m in ms: k += saw(mtof(m), tt(len(k)), rng.uniform())
        add(y, lp(k, 2500) * env_ar(len(k), 0.02, 0.25) * 0.15, at)
    return y
def S_click():
    n = int(0.04 * SR); return bp(noise(n), 1500, 6000) * env_ar(n, 0.001, 0.008)
def S_type():
    out = np.zeros(int(1.2 * SR))
    for i in range(9): add(out, S_click() * rng.uniform(0.4, 0.9), i * 0.12 + rng.uniform(0, 0.04))
    return out
def S_pat():
    out = np.zeros(int(0.5 * SR))
    for at in (0, 0.22): n = int(0.06 * SR); add(out, lp(noise(n), 1500) * env_ar(n, 0.001, 0.015), at)
    return out
def S_thunder():
    n = int(4.0 * SR); t = tt(n); am = lp(np.abs(noise(n)), 6); am /= am.max()
    return lp(noise(n), 180) * am * np.minimum(1, t / 0.3) * np.exp(-t * 0.9) * 2.5
def S_kiss(): return S_sparkle() * 0.8
def S_none(): return np.zeros(10)

SFX = {
    'whoosh': (S_whoosh, 0.5), 'swoosh': (S_swoosh, 0.35), 'pop': (S_pop, 0.32), 'hit': (S_hit, 0.55), 'boom': (S_boom, 0.6), 'sting': (S_sting, 0.5),
    'knock': (S_knock, 0.5), 'slam': (S_slam, 0.55), 'thud': (S_thud, 0.5), 'door': (S_door, 0.4), 'gate': (S_gate, 0.45), 'car': (S_car, 0.4),
    'brake': (S_brake, 0.3), 'window': (S_window, 0.3), 'cardoor': (S_cardoor, 0.45), 'ring': (S_ring, 0.25), 'buzz': (S_buzz, 0.35), 'ding': (S_ding, 0.28),
    'beep': (S_beep, 0.22), 'gulp': (S_gulp, 0.4), 'crash': (S_crash, 0.45), 'crunch': (S_crunch, 0.3), 'cough': (S_cough, 0.3), 'tap': (S_tap, 0.45),
    'bell': (S_bell, 0.3), 'heart': (S_heart, 0.6), 'tick': (S_tick, 0.25), 'sparkle': (S_sparkle, 0.3), 'camera': (S_camera, 0.35), 'coo': (S_coo, 0.3),
    'zap': (S_zap, 0.35), 'blink': (S_blink, 0.25), 'murmur': (S_murmur, 0.35), 'steps': (S_steps, 0.35), 'grab': (S_grab, 0.35), 'scratch': (S_scratch, 0.35),
    'squeak': (S_squeak, 0.3), 'siren': (S_siren, 0.25), 'clink': (S_clink, 0.3), 'snort': (S_snort, 0.3), 'boop': (S_boop, 0.3), 'cricket': (S_cricket, 0.3),
    'breath': (S_breath, 0.3), 'slide': (S_slide, 0.3), 'drop': (S_drop, 0.35), 'whisper': (S_whisper, 0.3), 'gasp': (S_gasp, 0.4), 'cheer': (S_cheer, 0.4),
    'chuckle': (S_chuckle, 0.3), 'band': (S_band, 0.35), 'click': (S_click, 0.35), 'type': (S_type, 0.3), 'pat': (S_pat, 0.35), 'thunder': (S_thunder, 0.45),
    'kiss': (S_kiss, 0.3), 'ha': (S_none, 0), 'crowd': (S_none, 0),
}

# --------------------------------------------------------------------------------------------- build
def main():
    vo_path, out_path = sys.argv[1], sys.argv[2]
    cues = json.load(open(os.path.join(HERE, 'cues.json')))
    D = cues['duration']; N = int(D * SR)
    sr0, vo = wavfile.read(vo_path)
    assert sr0 == SR
    vo = vo.astype(np.float64) / 32768.0
    if vo.ndim == 1: vo = np.stack([vo, vo], 1)
    V = np.zeros((N, 2), np.float32); V[:min(N, len(vo))] = vo[:N]; del vo

    # voice envelope for ducking
    mono = np.abs(V).mean(1)
    win = int(0.05 * SR)
    rms = np.sqrt(np.convolve(mono ** 2, np.ones(win) / win, 'same'))
    active = np.clip((rms - 0.01) / 0.05, 0, 1)
    # smooth: fast attack, slow release (block-wise)
    blk = 480; a = active[::blk].copy(); s = np.zeros_like(a); v = 0
    for i, x in enumerate(a):
        v = x if x > v else v + (x - v) * 0.06
        s[i] = v
    duck = np.interp(np.arange(N), np.arange(len(s)) * blk, s)

    # ---- music
    print('rendering music moods...')
    loops = {m: render_mood(m) for m in MOODS}
    M = np.zeros((N, 2), np.float32)
    segs = cues['music']
    XF = 1.5
    for i, sg in enumerate(segs):
        t0 = sg['t']; t1 = segs[i + 1]['t'] if i + 1 < len(segs) else D
        if sg['mood'] == 'stop': continue
        L = loops[sg['mood']]
        a0 = max(0, int((t0 - (0.2 if i else 0)) * SR)); a1 = min(N, int((t1 + XF) * SR))
        n = a1 - a0
        reps = int(np.ceil(n / len(L))) + 1
        y = np.tile(L, (reps, 1))[:n] * MOOD_GAIN[sg['mood']]
        g = np.ones(n)
        fi = min(n, int((1.2 if i else 2.5) * SR)); g[:fi] *= np.linspace(0, 1, fi) ** 1.5
        nxt = segs[i + 1]['mood'] if i + 1 < len(segs) else None
        fo = min(n, int((0.35 if nxt == 'stop' else XF) * SR))
        if t1 >= D - 0.01: fo = min(n, int(4.0 * SR))
        g[-fo:] *= np.linspace(1, 0, fo) ** 1.5
        if nxt == 'stop':  # cut before the silence (end of this segment)
            cut = int((t1 + 0.1) * SR) - a0
            if 0 < cut < n: g[cut:] = 0; fo2 = min(cut, int(0.35 * SR)); g[cut - fo2:cut] *= np.linspace(1, 0, fo2)
        M[a0:a1] += y * g[:, None]
    MUSIC_RMS = 10 ** (-33.0 / 20)  # well under the voice (VO is ~ -19 dB RMS)
    M *= MUSIC_RMS * (1 - 0.4 * duck)[:, None]

    # ---- ambience
    print('ambience...')
    A = np.zeros((N, 2), np.float32)
    def lane(segs_, key='v'):
        g = np.zeros(N)
        for sg in segs_:
            g[int(sg['t0'] * SR):int(sg['t1'] * SR)] = sg[key]
        k = int(0.6 * SR); return np.convolve(g, np.ones(k) / k, 'same')
    rain_g = lane(cues['rain'])
    if rain_g.max() > 0:
        rn = np.stack([lp(hp(noise(N), 400), 7000), lp(hp(noise(N), 400), 7000)], 1) * 0.6
        drops = np.zeros(N)
        idx = rng.integers(0, N, int(D * 40)); drops[idx] = rng.uniform(0.2, 1, len(idx))
        drops = bp(drops, 1500, 7000) * 3
        rn += np.stack([drops, np.roll(drops, 900)], 1)
        A += rn * (rain_g * 10 ** (-38 / 20) / 0.25)[:, None]
    crowd_g = lane(cues['crowd'])
    if crowd_g.max() > 0:
        base = S_murmur(20.0)
        cr = np.tile(base, int(np.ceil(N / len(base))) + 1)[:N]
        cr2 = np.roll(cr, int(7.3 * SR))
        A += np.stack([cr, cr2], 1) * (crowd_g * 10 ** (-40 / 20) / 0.2)[:, None] * (1 - 0.3 * duck)[:, None]

    # ---- sfx
    print('sfx...', len(cues['sfx']))
    F = np.zeros((N, 2), np.float32); cache = {}
    SFX_PEAK = 10 ** (-17.0 / 20)  # low: peaks ~17 dB below full scale
    for ev in cues['sfx']:
        fn, g = SFX.get(ev['type'], (S_none, 0))
        if g == 0: continue
        if ev['type'] not in cache or ev['type'] in ('crunch', 'murmur', 'whisper', 'gasp', 'cheer', 'type'):
            y = np.asarray(fn(), dtype=np.float64)
            y = y / (np.max(np.abs(y)) + 1e-9)
            cache[ev['type']] = y
        y = cache[ev['type']] * g * SFX_PEAK / 0.45
        add(F, pan(y, rng.uniform(-0.25, 0.25)), ev['t'])
    F *= (1 - 0.25 * duck)[:, None]

    mix = V + M + A + F
    # gentle soft-clip limiter
    pk = np.max(np.abs(mix))
    print('peak before limit', round(20 * np.log10(pk), 2), 'dB')
    lim = 0.97
    mix = np.where(np.abs(mix) > 0.8, np.sign(mix) * (0.8 + (lim - 0.8) * np.tanh((np.abs(mix) - 0.8) / (lim - 0.8))), mix)
    fadeN = int(1.5 * SR); mix[-fadeN:] *= np.linspace(1, 0, fadeN)[:, None]
    wavfile.write(out_path, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    # stems for inspection
    for nm, b in (('music', M), ('sfx', F), ('amb', A)):
        wavfile.write(out_path.replace('.wav', '_' + nm + '.wav'), SR, (np.clip(b * 4, -1, 1) * 32767).astype(np.int16))
    print('wrote', out_path)

if __name__ == '__main__':
    main()
