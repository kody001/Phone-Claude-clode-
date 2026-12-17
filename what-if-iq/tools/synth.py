"""Procedural SFX + instruments (numpy/scipy). All functions return float32 mono or stereo arrays at SR."""
import numpy as np
from scipy import signal

SR = 48000
RNG = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env_ad(n, a=0.005, d=None, curve=4.0):
    a_n = max(1, int(a * SR)); x = np.ones(n)
    x[:a_n] = np.linspace(0, 1, a_n)
    rest = n - a_n
    if rest > 0:
        x[a_n:] = np.exp(-curve * np.linspace(0, 1, rest)) if d is None else np.exp(-np.arange(rest) / (d * SR))
    return x


def fade(x, fi=0.003, fo=0.01):
    n = len(x); a = min(n, int(fi * SR)); b = min(n, int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x


def noise(d, color='white'):
    n = int(d * SR); w = RNG.standard_normal(n)
    if color == 'white': return w
    f = np.fft.rfft(w); fr = np.fft.rfftfreq(n, 1 / SR); fr[0] = fr[1]
    f /= np.sqrt(fr) if color == 'pink' else fr
    x = np.fft.irfft(f, n); return x / (np.abs(x).max() + 1e-9)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [max(20, lo), min(SR / 2 - 100, hi)], 'bandpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def lp(x, f, order=2):
    sos = signal.butter(order, min(SR / 2 - 100, f), 'lowpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def hp(x, f, order=2):
    sos = signal.butter(order, max(20, f), 'highpass', fs=SR, output='sos'); return signal.sosfilt(sos, x)


def osc(freq, d, kind='sine', phase=0.0):
    n = int(d * SR); f = np.broadcast_to(np.asarray(freq, dtype=float), (n,)) if np.ndim(freq) == 0 else np.asarray(freq)[:n]
    ph = 2 * np.pi * np.cumsum(f) / SR + phase
    if kind == 'sine': return np.sin(ph)
    if kind == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == 'saw': return 2 * ((ph / (2 * np.pi)) % 1) - 1
    if kind == 'square': return np.sign(np.sin(ph))
    raise ValueError(kind)


def glide(f0, f1, d, curve='exp'):
    n = int(d * SR); u = np.linspace(0, 1, n)
    return f0 * (f1 / f0) ** u if curve == 'exp' else f0 + (f1 - f0) * u


def norm(x, peak=0.9):
    m = np.abs(x).max(); return x * (peak / m) if m > 0 else x


def pan(x, p=0.0):
    """p in [-1, 1] -> stereo (equal power)."""
    a = (p + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)], 1)


def widen(x, ms=0.012, amt=0.5):
    d = int(ms * SR); y = np.concatenate([np.zeros(d), x])[:len(x)]
    return np.stack([x, x * (1 - amt) + y * amt], 1)


_IR = {}


def reverb(x, size=1.4, wet=0.25, damp=5000, seed=3):
    key = (size, damp, seed)
    if key not in _IR:
        r = np.random.default_rng(seed); n = int(size * SR); tt = np.arange(n) / SR
        irs = []
        for ch in range(2):
            ir = r.standard_normal(n) * np.exp(-tt * 6.9 / size); ir = lp(ir, damp, 1); ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR)); irs.append(ir / np.sqrt((ir ** 2).sum()))
        _IR[key] = irs
    irs = _IR[key]
    if x.ndim == 1: x = np.stack([x, x], 1)
    out = np.zeros((len(x) + len(irs[0]) - 1, 2))
    for ch in range(2):
        out[:, ch] = signal.fftconvolve(x[:, ch], irs[ch])
    dry = np.zeros_like(out); dry[: len(x)] = x
    return dry * (1 - wet * 0.5) + out * wet


# ---------------- instruments ----------------
def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def pluck(f, d=1.2, bright=1.0, decay=1.0):
    tt = t_(d); x = np.zeros_like(tt)
    for h in range(1, 14):
        fh = f * h * (1 + 0.0004 * h * h)
        if fh > SR / 2 - 500: break
        amp = (1 / h) * (0.9 ** (h / bright)); dec = (0.9 + h * 0.55) / decay
        x += amp * np.sin(2 * np.pi * fh * tt + RNG.uniform(0, 6.28)) * np.exp(-tt * dec * 2.2)
    x *= env_ad(len(tt), 0.002, None, 0.1)
    return fade(x, 0.001, 0.05)


def bell(f, d=2.0, partials=((1, 1, 1.0), (2.0, 0.5, 1.8), (3.0, 0.25, 2.8), (4.16, 0.18, 4.0), (5.43, 0.1, 6.0))):
    tt = t_(d); x = np.zeros_like(tt)
    for r, a, dc in partials:
        if f * r > SR / 2 - 500: continue
        x += a * np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * dc * 2.0 / d * 1.5)
    x *= env_ad(len(tt), 0.001, None, 0.01)
    return fade(x, 0.0005, 0.05)


def celesta(f, d=1.5):
    return bell(f, d, ((1, 1, 1.4), (2, 0.35, 2.5), (3, 0.12, 4), (4, 0.06, 6)))


def glock(f, d=1.8):
    return bell(f, d, ((1, 1, 1.0), (2.76, 0.4, 2.2), (5.4, 0.2, 4.0), (8.9, 0.08, 6.0)))


def piano(f, d=2.0, vel=0.8):
    tt = t_(d); x = np.zeros_like(tt)
    for h in range(1, 10):
        fh = f * h * np.sqrt(1 + 0.0003 * h * h)
        if fh > SR / 2 - 500: break
        x += (vel ** (h * 0.3)) / h ** 1.1 * np.sin(2 * np.pi * fh * tt) * np.exp(-tt * (1.2 + 0.7 * h) * (1.0 if f < 400 else 1.4))
    x += lp(RNG.standard_normal(len(tt)), 3000) * np.exp(-tt * 60) * 0.06
    x *= env_ad(len(tt), 0.002, None, 0.05)
    return fade(x, 0.001, 0.08)


def pad(f, d, bright=1200, detune=0.006):
    tt = t_(d); x = np.zeros_like(tt)
    for k, dt in enumerate([-detune, 0, detune]):
        x += osc(f * (1 + dt), d, 'saw', phase=k * 1.7)
    x = lp(x, bright, 2) / 3
    a = min(0.6, d * 0.3); x *= np.clip(np.minimum(tt / a, (d - tt) / a), 0, 1)
    return x


def bass(f, d=0.5):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) + 0.1 * osc(f, d, 'tri')
    x *= env_ad(len(tt), 0.004, None, 2.5)
    return fade(x, 0.002, 0.03)


def kick(d=0.35):
    tt = t_(d); f = 110 * np.exp(-tt * 28) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)


def shaker(d=0.08):
    return hp(noise(d), 6000) * env_ad(int(d * SR), 0.004, None, 6)


def clap(d=0.2):
    x = np.zeros(int(d * SR))
    for o in (0, 0.011, 0.022):
        b = bp(noise(d - o), 900, 3500) * env_ad(int((d - o) * SR), 0.001, None, 30 if o < 0.02 else 12)
        s0 = int(o * SR); m = min(len(b), len(x) - s0); x[s0:s0 + m] += b[:m]
    return x


# ---------------- voices (formant synthesis) ----------------
VOWELS = {'a': (800, 1150, 2900), 'e': (400, 2000, 2550), 'i': (300, 2300, 3000), 'o': (450, 800, 2830), 'u': (325, 700, 2530), 'm': (250, 1200, 2200), 'h': (700, 1200, 2600)}


def voice(f0, d, vowel='a', breath=0.15, jitter=0.01):
    n = int(d * SR); f = (np.full(n, f0) if np.ndim(f0) == 0 else np.asarray(f0)[:n]) * (1 + jitter * lp(RNG.standard_normal(n), 8))
    src = osc(f, d, 'saw') * 0.6 + breath * RNG.standard_normal(n)
    F = VOWELS[vowel]; y = np.zeros(n)
    for k, fc in enumerate(F):
        y += bp(src, fc * 0.88, fc * 1.12, 2) * (1.0, 0.6, 0.3)[k]
    return y


def laugh(f0=220, n=4, rate=6.5, vowel='a', amp=1.0):
    syl = 1 / rate; out = np.zeros(int((n * syl + 0.3) * SR))
    for i in range(n):
        dd = syl * 0.75; fo = f0 * (1.0 - 0.06 * i) * RNG.uniform(0.97, 1.03)
        v = voice(glide(fo * 1.1, fo * 0.9, dd), dd, vowel, breath=0.35) * env_ad(int(dd * SR), 0.01, None, 3.5)
        h = bp(noise(0.05), 800, 4000) * env_ad(int(0.05 * SR), 0.005, None, 4) * 0.4
        s = int(i * syl * SR); out[s:s + len(h)] += h; out[s + int(0.03 * SR): s + int(0.03 * SR) + len(v)] += v
    return norm(out, 0.8) * amp


def gibberish(d=1.0, f0=260, rate=11):
    out = np.zeros(int(d * SR)); k = 0; tt = 0.0
    while tt < d - 0.08:
        sd = RNG.uniform(0.6, 1.1) / rate; v = RNG.choice(list('aeiou'))
        seg = voice(f0 * RNG.uniform(0.85, 1.25), sd, v, breath=0.1) * env_ad(int(sd * SR), 0.008, None, 2)
        s = int(tt * SR); out[s:s + len(seg)] += seg[: len(out) - s]; tt += sd; k += 1
    return norm(out, 0.7)


def hum(d=3.0, f0=130):
    notes = [0, 2, 4, 5, 4, 2, 0, -1, 0]; out = np.zeros(int(d * SR)); step = d / len(notes)
    for i, nn in enumerate(notes):
        seg = voice(f0 * 2 ** (nn / 12), step * 1.1, 'm', breath=0.05) * np.clip(np.sin(np.linspace(0, np.pi, int(step * 1.1 * SR))) * 1.5, 0, 1)
        s = int(i * step * SR); out[s:s + len(seg)] += seg[: len(out) - s]
    return norm(out, 0.6)


def bark(f0=420):
    d = 0.18; v = voice(glide(f0 * 1.3, f0 * 0.8, d), d, 'a', breath=0.6) * env_ad(int(d * SR), 0.004, None, 5)
    return norm(v + bp(noise(d), 500, 3000) * env_ad(int(d * SR), 0.002, None, 14) * 0.3, 0.9)


def breath(d=0.8, lo=400, hi=2500, inhale=False):
    x = bp(noise(d, 'pink'), lo, hi); tt = t_(d)
    e = np.sin(np.pi * (tt / d) ** (0.6 if inhale else 1.6)); return norm(x * e, 0.6)
