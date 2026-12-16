#!/usr/bin/env python3
"""Procedural SFX + ambience designer and final mixer.

usage: python3 tools/sfx.py [project_dir]
  reads  build/cues.json (from `node tools/render.js --cues build/cues.json`), voiceover/part1.mp3, part2.mp3
  writes build/sfx.wav (SFX + ambience stem), build/mix.wav (final master), build/mix.m4a

Every sound is synthesised from noise, oscillators and modal resonators, in the families the
reference videos use: whooshes, cinematic booms, text pops, chalk scribbles, risers and swells,
LED/clock ticks, foley (steps, wood, metal, paper, water, cloth), crowd beds and room ambiences.
"""
import json, os, subprocess, sys, zlib
import numpy as np
from scipy import signal
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
import soundfile as sf

SR = 48000
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
TAU = 2 * np.pi


# ------------------------------------------------------------------ primitives
def N(d): return max(1, int(round(d * SR)))
def tt(d): return np.arange(N(d)) / SR
def white(r, n): return r.standard_normal(n)
def pink(r, n):
    X = np.fft.rfft(r.standard_normal(n)); f = np.arange(len(X)); f[0] = 1
    return _nz(np.fft.irfft(X / np.sqrt(f), n))
def brown(r, n):
    x = np.cumsum(r.standard_normal(n)); x = hp(x, 20)
    return _nz(x)
def _nz(x):
    m = np.max(np.abs(x)) if len(x) else 0
    return x / m if m > 0 else x
def sos(kind, f, order=2):
    f = np.atleast_1d(f).astype(float); f = np.clip(f, 10, SR / 2 - 100)
    return signal.butter(order, f if len(f) > 1 else f[0], kind, fs=SR, output='sos')
def lp(x, f, o=2): return signal.sosfilt(sos('lowpass', f, o), x, axis=0)
def hp(x, f, o=2): return signal.sosfilt(sos('highpass', f, o), x, axis=0)
def bp(x, lo, hi, o=2): return signal.sosfilt(sos('bandpass', [lo, hi], o), x, axis=0)
def expd(n, tau): return np.exp(-np.arange(n) / SR / max(tau, 1e-4))
def env(n, a, r_, peak=None):
    """attack a seconds, release r_ seconds (linear-exp), fill the rest."""
    e = np.ones(n); na = min(n, N(a)); nr = min(n - na, N(r_))
    if na > 0: e[:na] = np.linspace(0, 1, na) ** 1.5
    if nr > 0: e[n - nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def bell(n, peak=0.6, a=2.0, b=3.0):
    u = np.linspace(0, 1, n); p = peak
    e = np.where(u < p, (u / p) ** a, ((1 - u) / (1 - p)) ** b)
    return e
def fit(x, n):
    if len(x) >= n: return x[:n]
    return np.concatenate([x, np.zeros(n - len(x))])
def add_at(buf, x, i):
    if i >= len(buf): return
    if i < 0: x = x[-i:]; i = 0
    m = min(len(x), len(buf) - i)
    if m > 0: buf[i:i + m] += x[:m]
def sine(f, d, ph=0.0):
    f = np.broadcast_to(np.asarray(f, float), (N(d),)) if np.ndim(f) else np.full(N(d), float(f))
    return np.sin(ph + np.cumsum(TAU * f / SR))
def saw(f, d, r=None, detune=0.0):
    f = np.broadcast_to(np.asarray(f, float), (N(d),)) if np.ndim(f) else np.full(N(d), float(f))
    ph = np.cumsum(f / SR) + (r.random() if r is not None else 0)
    return 2 * (ph % 1.0) - 1
def square(f, d, duty=0.5):
    ph = np.cumsum(np.full(N(d), float(f)) / SR)
    return np.where(ph % 1.0 < duty, 1.0, -1.0)
def logsweep(f0, f1, n, curve=1.0):
    u = np.linspace(0, 1, n) ** curve
    return f0 * (f1 / f0) ** u
def modal(d, freqs, decs, amps=None, r=None):
    t = tt(d); y = np.zeros(len(t))
    amps = amps or [1.0] * len(freqs)
    for f, dc, a in zip(freqs, decs, amps):
        ph = r.random() * TAU if r is not None else 0
        y += a * np.exp(-t / dc) * np.sin(TAU * f * t + ph)
    return y
def impulse_train(r, d, rate_fn, jitter=0.2):
    n = N(d); y = np.zeros(n); t = 0.0
    while True:
        rate = rate_fn(t / d) if callable(rate_fn) else rate_fn
        t += (1.0 / max(rate, 0.5)) * (1 + jitter * (r.random() - 0.5))
        i = int(t * SR)
        if i >= n: break
        y[i] += 0.6 + 0.4 * r.random()
    return y
def grains(r, d, rate, glen=0.006, lo=1000, hi=6000, dens_env=None, amp_var=0.7):
    """sparse filtered-noise grains: crackle, paper, debris, rain drops"""
    n = N(d); y = np.zeros(n); k = N(glen)
    count = int(rate * d)
    if count <= 0: return y
    ts = np.sort(r.random(count)) * d
    if dens_env is not None:
        keep = r.random(count) < dens_env(ts / d); ts = ts[keep]
    g = white(r, k) * expd(k, glen / 4)
    for t0 in ts:
        i = int(t0 * SR); add_at(y, g * (1 - amp_var * r.random()) * (1 if r.random() > 0.5 else -1), i)
    return bp(y, lo, hi)
def sweep_filter(x, fc, bw=0.7, nper=1024):
    """time-varying gaussian bandpass (in octaves) via STFT. fc: array len(x) or callable(u)."""
    n = len(x)
    f, ts, Z = signal.stft(x, SR, nperseg=nper, noverlap=nper * 3 // 4, boundary='even')
    u = np.clip(ts / max(n / SR, 1e-6), 0, 1)
    c = fc(u) if callable(fc) else np.interp(ts, np.arange(n) / SR, fc)
    ff = np.maximum(f, 1.0)[:, None]
    G = np.exp(-0.5 * (np.log2(ff / c[None, :]) / bw) ** 2)
    _, y = signal.istft(Z * G, SR, nperseg=nper, noverlap=nper * 3 // 4, boundary=True)
    return fit(y, n)
VOW = {'a': (800, 1200, 2600), 'o': (520, 880, 2400), 'u': (330, 700, 2300), 'e': (480, 1800, 2550),
       'i': (300, 2200, 2950), 'm': (260, 1100, 2300), 'ah': (700, 1100, 2500), 'oo': (380, 800, 2300)}
def formant(x, vowels_fn, bws=(90, 110, 160), amps=(1.0, 0.55, 0.28), nper=1024, floor=0.015):
    """vowels_fn(u)->(F1,F2,F3) arrays over u in [0,1]"""
    n = len(x)
    f, ts, Z = signal.stft(x, SR, nperseg=nper, noverlap=nper * 3 // 4, boundary='even')
    u = np.clip(ts / max(n / SR, 1e-6), 0, 1)
    F = vowels_fn(u)
    G = np.full((len(f), len(ts)), floor)
    for k in range(3):
        G += amps[k] * np.exp(-0.5 * ((f[:, None] - F[k][None, :]) / bws[k]) ** 2)
    _, y = signal.istft(Z * G, SR, nperseg=nper, noverlap=nper * 3 // 4, boundary=True)
    return fit(y, n)
def vowel_path(seq):
    pts = [VOW[v] for v in seq]
    def fn(u):
        k = np.clip(u * (len(pts) - 1), 0, len(pts) - 1 - 1e-9) if len(pts) > 1 else np.zeros_like(u)
        i = np.floor(k).astype(int); fr = k - i
        out = []
        for j in range(3):
            a = np.array([pts[min(ii, len(pts) - 1)][j] for ii in i]); b = np.array([pts[min(ii + 1, len(pts) - 1)][j] for ii in i])
            out.append(a + (b - a) * fr)
        return out
    return fn
def voiced(r, d, f0, vib=0.0, vibf=5.5, jit=0.01, breath=0.08):
    n = N(d); t = np.arange(n) / SR
    f0 = np.broadcast_to(np.asarray(f0, float), (n,)) if np.ndim(f0) else np.full(n, float(f0))
    j = lp(white(r, n), 8) * 40 * jit
    f = f0 * (1 + vib * np.sin(TAU * vibf * t + r.random() * 6) + j)
    ph = np.cumsum(f / SR)
    src = 2 * (ph % 1.0) - 1
    src = lp(src, 4000) + breath * hp(white(r, n), 1500)
    return src

_IR = {}
def reverb(x, rt=1.2, mix=0.25, pre=0.012, damp=5000, seed=7):
    """returns stereo (n,2): dry centre + decorrelated wet tail"""
    key = (round(rt, 2), damp, seed)
    if key not in _IR:
        r = np.random.default_rng(seed); n = N(rt * 1.3)
        e = np.exp(-6.9 * np.arange(n) / SR / rt)
        irs = []
        for ch in range(2):
            ir = white(r, n) * e; ir = lp(ir, damp, 1); ir[:N(pre)] = 0
            irs.append(ir / np.sqrt(np.sum(ir ** 2)))
        _IR[key] = irs
    irs = _IR[key]
    out = np.zeros((len(x) + len(irs[0]) - 1, 2))
    for ch in range(2):
        out[:len(x), ch] += x * (1 - mix * 0.5)
        out[:, ch] += mix * signal.fftconvolve(x, irs[ch])
    return out
def st(x, pan=0.0, width=0.0):
    """mono -> stereo with constant power pan"""
    if x.ndim == 2: return x
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1) * np.sqrt(2)
def mono(x): return x if x.ndim == 1 else x.mean(1)
def pk(x, p=1.0):
    m = np.max(np.abs(x)) if x.size else 0
    return x * (p / m) if m > 0 else x


# ------------------------------------------------------------------ families
def f_whoosh(r, d=0.55, f0=250, f1=2600, bw=0.8, peak=0.6, rt=0.6, pan_move=0.5, low=0.0):
    n = N(d); x = pink(r, n)
    y = sweep_filter(x, lambda u: logsweep(f0, f1, len(u)), bw)
    y *= bell(n, peak, 2.2, 2.5)
    if low: y += low * lp(brown(r, n), 160) * bell(n, peak, 2, 3)
    s = reverb(pk(y), rt, 0.22)
    p = np.linspace(-pan_move, pan_move, len(s))
    a = (p + 1) * np.pi / 4
    s[:, 0] *= np.cos(a) * np.sqrt(2); s[:, 1] *= np.sin(a) * np.sqrt(2)
    return s
def f_impact(r, size=1.0, d=None, tail=1.6, bright=1.0):
    d = d or (1.2 + size)
    n = N(d); t = np.arange(n) / SR
    fsub = 30 + 38 * np.exp(-t / 0.09)
    sub = np.sin(np.cumsum(TAU * fsub / SR)) * np.exp(-t / (0.35 + 0.35 * size))
    body = lp(white(r, n), 700 * bright) * np.exp(-t / 0.12)
    crack = hp(white(r, n), 2500) * np.exp(-t / 0.012) * bright
    mid = bp(white(r, n), 150, 500) * np.exp(-t / 0.25)
    y = 1.0 * sub + 0.55 * pk(body) + 0.35 * pk(crack) + 0.3 * pk(mid)
    return reverb(pk(y), tail, 0.28, damp=3500)
def f_pop(r, f=None, d=0.11):
    f = f or 520 * (0.85 + 0.3 * r.random())
    n = N(d); t = np.arange(n) / SR
    fr = f * (0.55 + 0.45 * (1 - np.exp(-t / 0.012))) * (1 + 0.6 * np.exp(-t / 0.03))
    y = np.sin(np.cumsum(TAU * fr / SR)) * np.exp(-t / 0.035) * env(n, 0.002, 0.02)
    y += 0.25 * hp(white(r, n), 3000) * np.exp(-t / 0.004)
    return reverb(pk(y), 0.4, 0.12)
def chalk_stroke(r, d):
    n = N(d); t = np.arange(n) / SR
    rate = 55 + 35 * r.random() + 20 * np.sin(TAU * (1 + 2 * r.random()) * t)
    am = 0.5 + 0.5 * np.sign(np.sin(np.cumsum(TAU * rate / SR)))
    am = lp(am, 300)
    nz = bp(white(r, n), 1500 + 800 * r.random(), 7000)
    squeak = 0.0
    if r.random() < 0.25:
        squeak = 0.15 * np.sin(np.cumsum(TAU * (2400 + 600 * r.random() + 200 * np.sin(TAU * 3 * t)) / SR))
    y = (nz * (0.35 + 0.65 * am) + squeak) * env(n, 0.012, 0.04)
    y += 0.4 * grains(r, d, 160, 0.002, 2000, 8000)
    return y
def f_chalk(r, d=0.75, strokes=None, gap=0.05):
    strokes = strokes or max(2, int(d / 0.16))
    y = np.zeros(N(d + 0.3)); t0 = 0.0
    for k in range(strokes):
        sd = (d / strokes) * (0.7 + 0.5 * r.random())
        add_at(y, chalk_stroke(r, sd) * (0.7 + 0.3 * r.random()), N(t0)); t0 += sd * (0.85 + 0.2 * r.random()) + gap * r.random()
    return reverb(pk(y), 0.35, 0.1)
def f_scratch(r, d=0.28): return reverb(pk(chalk_stroke(r, d) * bell(N(d), 0.3, 1, 1.5)), 0.3, 0.1)
def f_click(r, f=3000, d=0.05, q=0.5):
    n = N(d); y = bp(white(r, n), f * (1 - q), f * (1 + q)) * expd(n, 0.004)
    y += 0.5 * modal(d, [f, f * 1.6], [0.012, 0.008], r=r)
    return pk(y)
def f_ticks(r, n=3, gap=0.5, f=2600, alt=True, d=None):
    total = (n - 1) * gap + 0.2; y = np.zeros(N(total))
    for k in range(n):
        ff = f * (0.8 if (alt and k % 2) else 1.0)
        add_at(y, f_click(r, ff, 0.06) * (0.8 + 0.2 * r.random()), N(k * gap))
    return reverb(y, 0.3, 0.12)
def f_led(r, f=1800, n=2, gap=0.075):
    y = np.zeros(N(gap * n + 0.12))
    for k in range(n):
        b = square(f * (1 + 0.5 * k), 0.055, 0.3) * env(N(0.055), 0.002, 0.01)
        add_at(y, lp(b, 6000), N(k * gap))
    return reverb(pk(y), 0.25, 0.1)
def f_counter(r, d=1.0, rate=22):
    y = np.zeros(N(d + 0.1)); k = 0; t = 0.0
    while t < d:
        add_at(y, f_click(r, 2200 + 1400 * t / d, 0.03, 0.2) * 0.7, N(t)); t += 1 / rate; k += 1
    return reverb(pk(y), 0.25, 0.1)
def f_riser(r, d=2.0, f0=200, f1=5000, tonal=0.5):
    n = N(d); t = np.arange(n) / SR; u = t / d
    y = sweep_filter(pink(r, n), lambda uu: logsweep(f0, f1, len(uu), 1.3), 0.6) * (u ** 2.2)
    if tonal:
        tone = np.zeros(n)
        for k, base in enumerate([110, 165, 220, 330]):
            f = base * 2 ** (u ** 1.5)
            tone += saw(f, d, r) * 0.25
        y = pk(y) + tonal * pk(lp(tone, 1500 + 4000 * u.mean())) * u ** 2.5
    y *= env(n, 0.05, 0.02)
    return reverb(pk(y), 1.0, 0.25)
CH = {'maj': [0, 4, 7, 12], 'min': [0, 3, 7, 12], 'sus': [0, 5, 7, 12], 'maj9': [0, 4, 7, 14], 'min7': [0, 3, 7, 10]}
def f_swell(r, d=3.0, root=50, chord='maj', peak=0.65, bright=2400, oct_lo=True):
    n = N(d); t = np.arange(n) / SR
    y = np.zeros(n)
    notes = CH[chord] + ([-12] if oct_lo else [])
    for semi in notes:
        f = 440 * 2 ** ((root + semi - 69) / 12)
        for det in (-0.006, 0, 0.007):
            y += saw(f * (1 + det) * (1 + 0.002 * np.sin(TAU * 0.3 * t + r.random() * 6)), d, r)
    e = bell(n, peak, 1.8, 1.6)
    y = sweep_filter(y, lambda u: 250 + bright * np.interp(u, [0, peak, 1], [0, 1, 0.3]), 1.4, 2048)
    y = y * e
    return reverb(pk(y), 2.6, 0.38, damp=4000)
def f_stinger(r, d=1.6, root=38):
    n = N(d); t = np.arange(n) / SR; y = np.zeros(n)
    for semi in [0, 7, 12, 15]:
        f = 440 * 2 ** ((root + semi - 69) / 12)
        y += saw(f, d, r) + saw(f * 1.004, d, r)
    y = lp(y, 900) * np.exp(-t / 0.6) * env(n, 0.006, 0.2)
    s = reverb(pk(y), 2.0, 0.35)
    imp = f_impact(r, 0.5)
    m = np.zeros((max(len(s), len(imp)), 2)); m[:len(s)] += s; m[:len(imp)] += imp * 0.6
    return m
def f_shimmer(r, d=2.0, n_notes=10, lo=84, spread=1.0):
    pent = [0, 2, 4, 7, 9]
    y = np.zeros(N(d + 2))
    for k in range(n_notes):
        semi = lo + 12 * r.integers(0, 2) + pent[r.integers(0, 5)]
        f = 440 * 2 ** ((semi - 69) / 12)
        b = modal(1.8, [f, f * 2.01, f * 3.0], [0.9, 0.4, 0.2], [1, 0.3, 0.12], r) * env(N(1.8), 0.004, 0.2)
        add_at(y, b * (0.5 + 0.5 * r.random()), N(spread * d * 0.5 * k / n_notes + 0.03 * r.random()))
    return reverb(pk(y), 2.5, 0.5, damp=9000)
def f_heartbeat(r, n=2, period=0.85, d=None):
    y = np.zeros(N(period * n + 0.6))
    for k in range(n):
        for off, a in ((0, 1.0), (0.22, 0.6)):
            m = N(0.25); t = np.arange(m) / SR
            b = np.sin(np.cumsum(TAU * (42 + 40 * np.exp(-t / 0.03)) / SR)) * np.exp(-t / 0.07)
            add_at(y, b * a, N(k * period + off))
    return reverb(pk(lp(y, 300)), 0.6, 0.15)
def f_step(r, kind='heavy'):
    if kind == 'heavy':
        d = 0.35; n = N(d); t = np.arange(n) / SR
        y = np.sin(np.cumsum(TAU * (48 + 50 * np.exp(-t / 0.02)) / SR)) * np.exp(-t / 0.09)
        y += 0.5 * pk(lp(white(r, n), 900)) * np.exp(-t / 0.03)
        y += 0.18 * modal(d, [620, 1430, 2290], [0.12, 0.08, 0.05], r=r)  # iron band rattle
        return pk(y)
    if kind == 'light':
        d = 0.15; n = N(d); return pk(bp(white(r, n), 300, 3500) * expd(n, 0.018) + 0.4 * lp(white(r, n), 300) * expd(n, 0.03))
    if kind == 'stairs':
        d = 0.4; n = N(d); y = modal(d, [180, 410, 760, 1250], [0.09, 0.06, 0.04, 0.03], r=r) + 0.4 * lp(white(r, n), 1200) * expd(n, 0.02)
        return pk(y)
    if kind == 'snow':
        d = 0.32; return pk(grains(r, d, 900, 0.003, 800, 6000, dens_env=lambda u: np.exp(-u * 3)) + 0.3 * lp(white(r, N(d)), 400) * expd(N(d), 0.05))
    if kind == 'grass':
        d = 0.3; n = N(d); return pk(bp(white(r, n), 600, 5000) * bell(n, 0.25, 1.5, 2) + 0.2 * grains(r, d, 200, 0.003, 2000, 7000))
    if kind == 'boots':
        d = 0.25; n = N(d); return pk(lp(white(r, n), 2500) * expd(n, 0.02) + 0.6 * modal(d, [140, 320], [0.05, 0.03], r=r))
    if kind == 'tip':
        d = 0.12; n = N(d); return pk(bp(white(r, n), 800, 4000) * expd(n, 0.012)) * 0.6
    return f_step(r, 'light')
def f_steps(r, kind='heavy', n=4, gap=None, d=None):
    gap = gap or {'heavy': 0.62, 'light': 0.34, 'stairs': 0.45, 'snow': 0.55, 'grass': 0.45, 'boots': 0.3, 'tip': 0.4}.get(kind, 0.45)
    if d: n = max(1, int(d / gap))
    y = np.zeros(N(n * gap + 0.5))
    for k in range(n):
        add_at(y, f_step(r, kind) * (0.75 + 0.25 * r.random()), N(k * gap + 0.03 * r.random()))
    return reverb(y, 0.5 if kind != 'stairs' else 0.7, 0.15)
def f_creak(r, d=1.0, rate=(25, 70), res=(320, 760, 1400), decs=(0.03, 0.02, 0.012), level_env=None):
    ir = modal(0.08, list(res), list(decs), r=r)
    rf = lambda u: rate[0] + (rate[1] - rate[0]) * (0.5 + 0.5 * np.sin(TAU * (0.6 + r.random()) * u + r.random() * 6))
    tr = impulse_train(r, d, rf, 0.35)
    y = signal.fftconvolve(tr, ir)[:N(d)]
    y *= (level_env(N(d)) if level_env else bell(N(d), 0.4, 1.2, 1.5))
    return reverb(pk(y), 0.6, 0.18)
def f_crack(r, d=0.6, low=1.0, crackles=14):
    n = N(d); t = np.arange(n) / SR
    y = hp(white(r, n), 600) * np.exp(-t / 0.01)
    y += 0.6 * grains(r, d, crackles / d, 0.004, 900, 7000, dens_env=lambda u: np.exp(-u * 4))
    y += low * 0.8 * np.sin(np.cumsum(TAU * (70 + 60 * np.exp(-t / 0.02)) / SR)) * np.exp(-t / 0.12)
    return reverb(pk(y), 0.9, 0.2)
def f_debris(r, d=1.5, rate=120, lo=500, hi=6000):
    y = grains(r, d, rate, 0.008, lo, hi, dens_env=lambda u: np.exp(-u * 2.5))
    y += 0.3 * lp(brown(r, N(d)), 300) * np.exp(-np.arange(N(d)) / SR / (d / 3))
    return reverb(pk(y), 0.8, 0.2)
def f_metal(r, base=420, d=1.4, decay=0.6, n_part=6, noise=0.4, rt=0.9):
    ratios = [1, 2.32, 3.84, 5.1, 6.9, 8.6, 10.7][:n_part]
    fr = [base * q * (1 + 0.02 * (r.random() - 0.5)) for q in ratios]
    dc = [decay / (1 + 0.5 * k) for k in range(n_part)]
    am = [1 / (1 + 0.6 * k) for k in range(n_part)]
    y = modal(d, fr, dc, am, r)
    n = N(d); y += noise * pk(bp(white(r, n), base, base * 8)) * expd(n, 0.01)
    return reverb(pk(y), rt, 0.22)
def f_scrape(r, d=1.2, lo=400, hi=4000, ring=(620, 1430, 2290), rate=(30, 80), far=False):
    n = N(d); t = np.arange(n) / SR
    rf = 40 + 30 * np.sin(TAU * 1.3 * t + r.random() * 6)
    am = lp(0.5 + 0.5 * np.sign(np.sin(np.cumsum(TAU * rf / SR))), 200)
    y = bp(white(r, n), lo, hi) * (0.4 + 0.6 * am)
    tr = impulse_train(r, d, lambda u: rate[0] + (rate[1] - rate[0]) * u, 0.5)
    y += 0.6 * signal.fftconvolve(tr, modal(0.15, list(ring), [0.08, 0.05, 0.03], r=r))[:n]
    y += 0.4 * lp(brown(r, n), 200)
    y *= env(n, 0.05, 0.15)
    if far: y = lp(y, 1500)
    return reverb(pk(y), 1.4 if far else 0.6, 0.35 if far else 0.18)
def f_chain(r, d=1.0, rate=22, base=1800):
    y = np.zeros(N(d + 0.5)); t = 0.0
    while t < d:
        add_at(y, mono(f_metal(r, base * (0.8 + 0.4 * r.random()), 0.25, 0.08, 4, 0.5, 0.2)) * (0.5 + 0.5 * r.random()), N(t)); t += (1 / rate) * (0.5 + r.random())
    return reverb(pk(y), 0.5, 0.15)
def f_water(r, d=3.0, lp_f=1600, amp_mod=0.4, bubbles=40, low=0.6):
    n = N(d); t = np.arange(n) / SR
    y = lp(pink(r, n), lp_f) + low * lp(brown(r, n), 250)
    y *= 1 + amp_mod * lp(white(r, n), 1.5) * 20
    y += 0.25 * f_bubbles_raw(r, d, bubbles)
    return reverb(pk(y * env(n, 0.3, 0.6)), 0.8, 0.2)
def f_bubbles_raw(r, d, rate=30, fmin=300, fmax=1500):
    n = N(d); y = np.zeros(n)
    for k in range(int(rate * d)):
        f = fmin * (fmax / fmin) ** r.random(); bd = 0.03 + 0.04 * r.random(); m = N(bd); tt_ = np.arange(m) / SR
        b = np.sin(np.cumsum(TAU * f * (1 + 2.5 * tt_ / bd) / SR)) * np.exp(-tt_ / (bd / 3))
        add_at(y, b * r.random(), N(r.random() * d))
    return y
def f_splash(r, d=0.9, size=1.0):
    n = N(d); t = np.arange(n) / SR
    y = bp(white(r, n), 400, 7000) * np.exp(-t / (0.12 * size)) * env(n, 0.004, 0.2)
    y += 0.35 * f_bubbles_raw(r, d, 60, 800, 3500) * np.exp(-t / 0.3)
    y += size * 0.6 * lp(white(r, n), 250) * np.exp(-t / 0.08)
    return reverb(pk(y), 0.7, 0.2)
def f_rain(r, d=4.0, heavy=1.0, metal=False):
    n = N(d)
    y = 0.5 * hp(pink(r, n), 600) + grains(r, d, 900 * heavy, 0.002, 1500, 9000) * 0.8
    if metal: y += 0.3 * grains(r, d, 160, 0.03, 2500, 6000)
    return reverb(pk(y * env(n, 0.5, 0.8)), 0.5, 0.1)
def f_thunder(r, d=5.0):
    n = N(d); t = np.arange(n) / SR
    y = lp(brown(r, n), 220) * (np.exp(-t / 1.6)) * (1 + 0.8 * lp(white(r, n), 3) * 30)
    y += 0.5 * hp(white(r, n), 1500) * np.exp(-t / 0.05) * (t > 0.05)
    y += 0.4 * fit(grains(r, 1.0, 80, 0.01, 300, 3000, dens_env=lambda u: np.exp(-u * 3)), n)
    return reverb(pk(y * env(n, 0.02, 1.0)), 2.5, 0.35, damp=2500)
def f_wind(r, d=4.0, c0=350, c1=900, bw=0.6, gust=0.5, hiss=0.15):
    n = N(d); x = pink(r, n)
    walk = lp(white(r, n), 0.4) * 60; walk = walk / (np.max(np.abs(walk)) + 1e-9)
    fc = c0 + (c1 - c0) * (0.5 + 0.5 * walk)
    y = sweep_filter(x, fc, bw, 2048)
    y *= 1 + gust * walk
    y = pk(y) + hiss * pk(hp(white(r, n), 4000)) * (0.5 + 0.5 * walk)
    return st(pk(y * env(n, 0.4, 0.6)), 0) * 0.9 + 0.1 * reverb(pk(y), 1.0, 0.3)[:n]
def babble_voice(r, d, f0, rate=5.0, sustained=False):
    n = N(d); t = np.arange(n) / SR
    src = voiced(r, d, f0 * (1 + 0.08 * np.sin(TAU * 0.7 * t + r.random() * 6)), vib=0.01, breath=0.2)
    seq = [list(VOW)[r.integers(0, 6)] for _ in range(max(2, int(d * rate)))]
    y = formant(src, vowel_path(seq))
    if not sustained:
        syl = 0.5 + 0.5 * np.sin(TAU * rate * t + r.random() * 6); gate = lp((lp(white(r, n), 0.6) * 50 > -0.3).astype(float), 3)
        y *= syl ** 2 * gate
    return y
def f_crowd(r, d=3.0, voices=14, fmin=110, fmax=260, rate=4.5, sustained=False, far=False, swell=False):
    n = N(d); y = np.zeros(n)
    for k in range(voices):
        y += pk(babble_voice(r, d, fmin + (fmax - fmin) * r.random(), rate * (0.8 + 0.4 * r.random()), sustained)) * (0.5 + 0.5 * r.random())
    y = lp(y, 2200 if far else 3500)
    e = bell(n, 0.4, 1.5, 1.5) if swell else env(n, 0.4, 0.6)
    return reverb(pk(y * e), 1.4 if far else 0.9, 0.35 if far else 0.25)
def f_applause(r, d=2.5, clappers=30, rate=4.0, far=False):
    n = N(d); y = np.zeros(n)
    for c in range(clappers):
        f0 = 800 + 1800 * r.random(); t0 = r.random() * 0.4
        clap = bp(white(r, N(0.03)), f0 * 0.6, f0 * 2) * expd(N(0.03), 0.006)
        tt0 = t0
        while tt0 < d:
            add_at(y, clap * (0.6 + 0.4 * r.random()), N(tt0)); tt0 += 1 / (rate * (0.8 + 0.4 * r.random()))
    y *= env(n, 0.15, 0.8)
    if far: y = lp(y, 2500)
    return reverb(pk(y), 1.0, 0.3)
def f_laugh(r, f0=300, n_ha=5, gap=0.17, vow='a'):
    d = n_ha * gap + 0.3; y = np.zeros(N(d))
    for k in range(n_ha):
        hd = gap * 0.65; f = f0 * (1 - 0.04 * k) * (1 + 0.1 * r.random())
        v = voiced(r, hd, logsweep(f * 1.08, f * 0.92, N(hd)), vib=0.01, breath=0.5)
        v = formant(v, vowel_path([vow, vow])) * bell(N(hd), 0.2, 1.2, 1.5)
        add_at(y, v, N(k * gap))
    y += 0.15 * pk(bp(white(r, N(d)), 1000, 4000)) * env(N(d), 0.05, 0.2)
    return reverb(pk(y), 0.7, 0.2)
def f_vocal(r, d=0.6, f0=140, seq='ama', breath=0.3, vib=0.01, pitch_end=0.85):
    v = voiced(r, d, logsweep(f0, f0 * pitch_end, N(d)), vib=vib, breath=breath)
    y = formant(v, vowel_path(list(seq) if isinstance(seq, str) else seq)) * bell(N(d), 0.25, 1.3, 1.8)
    return reverb(pk(y), 0.6, 0.18)
def f_breath(r, d=0.8, inhale=True, lo=500, hi=3000):
    n = N(d); y = sweep_filter(white(r, n), (lambda u: logsweep(lo, hi, len(u))) if inhale else (lambda u: logsweep(hi, lo, len(u))), 0.9)
    return reverb(pk(y * bell(n, 0.6 if inhale else 0.25, 1.5, 2)), 0.4, 0.12)
def f_strain(r, d=1.2):
    v = voiced(r, d, 105 * (1 + 0.03 * np.sin(TAU * 9 * tt(d))), vib=0.02, vibf=9, breath=0.6)
    y = formant(v, vowel_path(['m', 'm', 'u'])) * env(N(d), 0.1, 0.25)
    y = pk(y) + 0.4 * pk(bp(white(r, N(d)), 600, 2500)) * env(N(d), 0.1, 0.25)
    return reverb(pk(y), 0.5, 0.15)
def f_bull(r, d=1.9, f0=96, calf=False):
    if calf: f0, d = 210, 1.0
    t = tt(d)
    f = f0 * (1 + 0.1 * np.exp(-t / 0.2)) * (1 - 0.12 * t / d)
    v = voiced(r, d, f, vib=0.012, vibf=4, breath=0.25) * (1 + 0.3 * np.sin(TAU * 28 * t))
    y = formant(v, vowel_path(['m', 'oo', 'o', 'oo'] if not calf else ['m', 'e', 'ah']), bws=(120, 150, 200)) * bell(N(d), 0.35, 1.2, 1.5)
    return reverb(pk(lp(y, 2500)), 1.2, 0.25)
def f_bark(r, n=2):
    y = np.zeros(N(n * 0.3 + 0.3))
    for k in range(n):
        v = voiced(r, 0.16, logsweep(520, 380, N(0.16)), breath=0.8); v = formant(v, vowel_path(['a', 'o'])) * bell(N(0.16), 0.15, 1, 2)
        add_at(y, v, N(k * 0.28))
    return reverb(pk(y), 1.5, 0.35, damp=3000)
def f_birds(r, d=3.0, rate=2.5, lo=2200, hi=5200):
    y = np.zeros(N(d + 0.5)); t = 0.2 * r.random()
    while t < d:
        f0 = lo + (hi - lo) * r.random(); cn = r.integers(2, 6)
        for c in range(cn):
            cd = 0.04 + 0.06 * r.random(); m = N(cd); tc = np.arange(m) / SR
            f = f0 * (1 + 0.35 * np.sin(TAU * tc / cd * (0.5 + r.random()))) * (1 + 0.15 * np.sin(TAU * 40 * tc))
            b = np.sin(np.cumsum(TAU * f / SR)) * bell(m, 0.3, 1, 1.5)
            add_at(y, b * (0.4 + 0.6 * r.random()), N(t + c * cd * 1.2))
        t += (1 / rate) * (0.4 + 1.2 * r.random())
    return reverb(pk(y), 1.3, 0.35, damp=8000) * 0.8
def f_crickets(r, d=4.0, n_c=3):
    n = N(d); y = np.zeros(n); t = np.arange(n) / SR
    for c in range(n_c):
        f = 4300 + 600 * r.random(); rate = 2.5 + r.random()
        burst = (np.sin(TAU * rate * t + r.random() * 6) > 0.6).astype(float)
        chirp = (np.sin(TAU * 32 * t) > 0).astype(float)
        y += np.sin(TAU * f * t) * lp(burst * chirp, 400) * (0.4 + 0.6 * r.random())
    return reverb(pk(y), 1.0, 0.3)
def f_paper(r, d=0.6, rate=260, lo=1200, hi=8000, low=0.2):
    y = grains(r, d, rate, 0.004, lo, hi, dens_env=lambda u: bell(len(u), 0.4, 1.2, 1.5))
    y += low * bp(white(r, N(d)), 200, 1200) * bell(N(d), 0.4, 1.5, 2)
    return reverb(pk(y), 0.35, 0.12)
def f_thud(r, f=70, d=0.5, noise=0.4, rt=0.5, tail=0.12):
    n = N(d); t = np.arange(n) / SR
    y = np.sin(np.cumsum(TAU * (f + f * 0.9 * np.exp(-t / 0.02)) / SR)) * np.exp(-t / tail)
    y += noise * pk(lp(white(r, n), 900)) * np.exp(-t / 0.03)
    return reverb(pk(y), rt, 0.18)
def f_engine(r, d=3.0, f0=42, f1=None, rough=0.4, lpf=900):
    f1 = f1 or f0; n = N(d); t = np.arange(n) / SR
    f = np.linspace(f0, f1, n) * (1 + 0.02 * lp(white(r, n), 3) * 30)
    y = np.zeros(n)
    for h in range(1, 9): y += np.sin(np.cumsum(TAU * f * h / SR) + r.random() * 6) / h ** 0.8
    y *= 1 + rough * np.sin(np.cumsum(TAU * f * 0.5 / SR))
    y = lp(y, lpf) + 0.2 * lp(brown(r, n), 200)
    return reverb(pk(y * env(n, 0.3, 0.5)), 0.6, 0.15)
def f_squeal(r, d=1.0, f=2600):
    t = tt(d); y = np.sin(np.cumsum(TAU * f * (1 + 0.01 * np.sin(TAU * 7 * t)) / SR)) * 0.4 + 0.6 * pk(bp(white(r, N(d)), 1500, 6000))
    return reverb(pk(y * bell(N(d), 0.3, 1.2, 1.5)), 0.6, 0.2)
def f_beep(r, f=1000, d=0.12, n=1, gap=0.2, wave='sine'):
    y = np.zeros(N(n * gap + d + 0.1))
    for k in range(n):
        b = (sine(f, d) if wave == 'sine' else lp(square(f, d), 5000)) * env(N(d), 0.004, 0.02)
        add_at(y, b, N(k * gap))
    return reverb(pk(y), 0.3, 0.1)
def f_tone_sweep(r, f0, f1, d, wave='sine', curve=1.0):
    f = logsweep(f0, f1, N(d), curve)
    y = sine(f, d) if wave == 'sine' else saw(f, d, r)
    if wave != 'sine': y = lp(y, 3000)
    return reverb(pk(y * env(N(d), 0.01, 0.1)), 0.5, 0.15)
def f_hum(r, d=2.0, f=60, hi=0.2):
    t = tt(d); y = sum(np.sin(TAU * f * h * t) / h for h in (1, 2, 3, 4, 5)) + hi * np.sin(TAU * 7800 * t)
    return st(pk(y * env(N(d), 0.2, 0.3)), 0)
def f_alarm(r, reps=3):
    notes = [84, 88, 91, 88]; y = np.zeros(N(reps * 1.0 + 0.5))
    for k in range(reps):
        for j, nt in enumerate(notes):
            f = 440 * 2 ** ((nt - 69) / 12)
            add_at(y, modal(0.35, [f, f * 4.0], [0.12, 0.04], [1, 0.3], r), N(k * 1.0 + j * 0.15))
    return reverb(pk(y), 0.5, 0.15)
def f_chime(r, notes=(88, 95), gap=0.12):
    y = np.zeros(N(len(notes) * gap + 1.0))
    for j, nt in enumerate(notes):
        f = 440 * 2 ** ((nt - 69) / 12); add_at(y, modal(0.9, [f, f * 2.0, f * 3.0], [0.35, 0.15, 0.08], [1, 0.25, 0.1], r), N(j * gap))
    return reverb(pk(y), 0.8, 0.2)
def f_bellring(r, f=2600, n=2, gap=0.25):
    y = np.zeros(N(n * gap + 1.5))
    for k in range(n): add_at(y, modal(1.4, [f, f * 1.47, f * 2.09, f * 2.56], [0.8, 0.5, 0.35, 0.25], [1, 0.6, 0.4, 0.3], r), N(k * gap))
    return reverb(pk(y), 0.8, 0.2)
def f_pianothud(r, root=33):
    y = np.zeros(N(3.5))
    for semi in (0, 1, 3, 6, 12):
        f = 440 * 2 ** ((root + semi - 69) / 12)
        y += modal(3.5, [f * h * (1 + 0.0004 * h * h) for h in range(1, 9)], [2.0 / h ** 0.5 for h in range(1, 9)], [1 / h for h in range(1, 9)], r)
    y += 0.4 * lp(white(r, N(3.5)), 1500) * expd(N(3.5), 0.01)
    return reverb(pk(y), 2.0, 0.3)
def f_glass(r, d=1.4):
    y = np.zeros(N(d + 0.5))
    for k in range(40):
        f = 2500 + 6000 * r.random(); add_at(y, modal(0.6, [f, f * 1.6], [0.15, 0.08], r=r) * r.random(), N(0.4 * r.random() ** 2))
    y += 0.5 * pk(hp(white(r, len(y)), 2000)) * expd(len(y), 0.08)
    return reverb(pk(y), 0.9, 0.25)
def f_cloth(r, d=0.5):
    n = N(d); y = bp(white(r, n), 700, 5000) * (0.5 + 0.5 * lp(white(r, n), 12) * 15).clip(0, None) * bell(n, 0.3, 1.2, 1.5)
    return reverb(pk(y), 0.3, 0.1)
def f_fire(r, d=2.5, crackle=40):
    n = N(d); y = 0.7 * lp(brown(r, n), 500) * (1 + 0.4 * lp(white(r, n), 4) * 20) + 0.5 * grains(r, d, crackle, 0.003, 1500, 7000)
    return reverb(pk(y * env(n, 0.3, 0.4)), 0.6, 0.15)
def f_spark(r, d=0.8):
    y = grains(r, d, 220, 0.002, 3000, 12000, dens_env=lambda u: np.exp(-u * 3)) + 0.2 * pk(hp(white(r, N(d)), 5000)) * expd(N(d), 0.1)
    return reverb(pk(y), 0.5, 0.15)
def f_saw(r, d=2.0, grind=False):
    n = N(d); t = np.arange(n) / SR
    f = 110 + 120 * (1 - np.exp(-t / 0.4))
    y = sum(np.sin(np.cumsum(TAU * f * h / SR)) / h for h in range(1, 7)) * env(n, 0.1, 0.3)
    if grind: y = 0.6 * pk(y) + pk(bp(white(r, n), 1500, 7000) * (1 + 0.5 * np.sin(TAU * 31 * t))) + 0.5 * pk(mono(f_spark(r, d))[:n])
    return reverb(pk(y), 0.6, 0.15)
def f_gulp(r):
    d = 0.3; t = tt(d); y = np.sin(np.cumsum(TAU * logsweep(140, 420, N(d)) / SR)) * bell(N(d), 0.3, 1.5, 2) + 0.3 * f_click(r, 600, d)[:N(d)]
    return reverb(pk(y), 0.2, 0.1)
def f_stomach(r, d=1.6):
    n = N(d); y = lp(brown(r, n), 300) * (lp(white(r, n), 6) * 40).clip(0, None)
    y += 0.5 * f_bubbles_raw(r, d, 14, 90, 300)
    return reverb(pk(y * env(n, 0.1, 0.3)), 0.3, 0.1)
def f_silence(r, d=0.2): return np.zeros((N(d), 2))
def f_tinnitus(r, d=4.0):
    t = tt(d); y = np.sin(TAU * 7200 * t) * bell(N(d), 0.2, 1, 1.4)
    return st(y * 0.6, 0)
def f_launch(r):
    a = f_impact(r, 2.0, 3.5, 2.5, 1.2); b = f_whoosh(r, 1.4, 150, 4000, 0.9, 0.7, 1.0, 0.2, 0.8); c = f_debris(r, 2.5, 200)
    m = np.zeros((max(len(a), len(b), len(c)), 2)); m[:len(a)] += a; m[:len(b)] += 0.7 * b; m[:len(c)] += 0.5 * c
    return m
def f_elevmusic(r, d=3.5):
    prog = [[60, 64, 67, 71], [62, 65, 69, 72], [64, 67, 71, 74], [62, 65, 69, 72]]
    y = np.zeros(N(d + 1)); k = 0
    while k * 0.9 < d:
        for nt in prog[k % 4]:
            f = 440 * 2 ** ((nt - 69) / 12); add_at(y, modal(1.0, [f, f * 2, f * 3], [0.5, 0.2, 0.1], [1, 0.3, 0.1], r) * 0.5, N(k * 0.9 + 0.02 * r.random()))
        k += 1
    return reverb(pk(lp(y, 2500)), 0.5, 0.15)
def mix_parts(*parts):
    L = max(len(p[1]) for p in parts); m = np.zeros((L, 2))
    for g, p in parts:
        p = st(p) if p.ndim == 1 else p; m[:len(p)] += g * p
    return m

# ------------------------------------------------------------------ registry: name -> (fn(r, o) -> audio, gain dB)
def D(o, k, v): return o.get(k, v)
R = {
 # transitions / graphics
 'whoosh':      (lambda r, o: f_whoosh(r, 0.5), -10),
 'whooshDown':  (lambda r, o: f_whoosh(r, 0.7, 3000, 180, 0.8, 0.45, 0.8, 0.3, 0.5), -9),
 'whooshUp':    (lambda r, o: f_whoosh(r, 0.8, 180, 4000, 0.8, 0.75, 0.8, 0.3, 0.2), -9),
 'fallWhoosh':  (lambda r, o: f_whoosh(r, 1.2, 2500, 200, 0.9, 0.6, 1.0, 0.2, 0.6), -9),
 'windRush':    (lambda r, o: f_wind(r, D(o, 'dur', 2.0), 600, 2500, 0.8, 0.6, 0.3), -12),
 'hitFlash':    (lambda r, o: f_impact(r, 0.6), -8),
 'impact':      (lambda r, o: f_impact(r, 0.6 + 0.8 * D(o, 'v', 0.7)), -6),
 'crashBig':    (lambda r, o: mix_parts((1, f_impact(r, 1.6)), (0.8, f_crack(r, 1.0)), (0.6, f_debris(r, 2.0, 160))), -5),
 'launchBoom':  (lambda r, o: f_launch(r), -4),
 'pop':         (lambda r, o: f_pop(r), -15),
 'chalk':       (lambda r, o: f_chalk(r, D(o, 'dur', 0.7)), -19),
 'chalkTicks':  (lambda r, o: f_ticks(r, 4, 0.12, 2400, False), -18),
 'scratch':     (lambda r, o: f_scratch(r), -16),
 'stamp':       (lambda r, o: mix_parts((1, f_thud(r, 90, 0.4, 0.8)), (0.5, f_paper(r, 0.2, 400))), -9),
 'riser':       (lambda r, o: f_riser(r, D(o, 'dur', 2.0)), -12),
 'riserLow':    (lambda r, o: f_riser(r, D(o, 'dur', 2.0), 80, 1200, 0.6), -12),
 'swell':       (lambda r, o: f_swell(r, D(o, 'dur', 3.2), 50, 'maj9'), -13),
 'swellSad':    (lambda r, o: f_swell(r, D(o, 'dur', 3.6), 45, 'min', 0.55, 1400), -14),
 'swellEnd':    (lambda r, o: f_swell(r, 7.0, 50, 'maj9', 0.45, 2600), -11),
 'stinger':     (lambda r, o: f_stinger(r), -11),
 'shimmer':     (lambda r, o: f_shimmer(r, 1.6), -16),
 'sparkle':     (lambda r, o: f_shimmer(r, 0.8, 8, 91), -17),
 'frost':       (lambda r, o: mix_parts((1, f_shimmer(r, 1.4, 12, 91)), (0.5, f_paper(r, 1.2, 600, 4000, 11000, 0))), -16),
 'engrave':     (lambda r, o: f_scrape(r, 1.4, 2500, 9000, (3100, 5200, 7400), (60, 120)), -17),
 'led':         (lambda r, o: f_led(r), -17),
 'counter':     (lambda r, o: f_counter(r, D(o, 'dur', 1.0)), -18),
 'tick':        (lambda r, o: f_ticks(r, D(o, 'n', 3), D(o, 'gap', 0.4), 3000), -17),
 'tickLoud':    (lambda r, o: f_ticks(r, D(o, 'n', 3), D(o, 'gap', 0.5), 2200), -13),
 'clockTick':   (lambda r, o: f_ticks(r, D(o, 'n', 4), D(o, 'gap', 0.5), 1900), -17),
 'clockFast':   (lambda r, o: f_ticks(r, int(D(o, 'dur', 2.0) / 0.09), 0.09, 2400), -18),
 'clockClick':  (lambda r, o: f_metal(r, 900, 0.5, 0.15, 4, 0.8, 0.4), -12),
 'clockFlip':   (lambda r, o: mix_parts((1, f_click(r, 1400, 0.08)), (0.6, f_whoosh(r, 0.25, 800, 3000))), -14),
 'heartbeat':   (lambda r, o: f_heartbeat(r, D(o, 'n', 2)), -8),
 'heartbeatSlow': (lambda r, o: f_heartbeat(r, D(o, 'n', 3), 1.2), -9),
 'tinnitus':    (lambda r, o: f_tinnitus(r, D(o, 'dur', 4.0)), -26),
 'silence':     (lambda r, o: f_silence(r), 0),
 'silenceHit':  (lambda r, o: f_thud(r, 40, 1.5, 0.1, 1.5, 0.4), -10),
 'silenceAir':  (lambda r, o: f_wind(r, 3.0, 2500, 5000, 0.8, 0.3, 0.3), -24),
 'pianoThud':   (lambda r, o: f_pianothud(r), -10),
 'xrayHum':     (lambda r, o: f_hum(r, D(o, 'dur', 2.0), 120, 0.3), -24),
 'xrayClick':   (lambda r, o: f_metal(r, 1100, 0.3, 0.05, 3, 1.0, 0.3), -12),
 'needleSwing': (lambda r, o: mix_parts((1, f_whoosh(r, 0.4, 1200, 3000)), (0.6, f_metal(r, 2400, 0.6, 0.3, 3, 0.2, 0.3))), -16),
 'neuronBuzz':  (lambda r, o: mix_parts((0.6, f_hum(r, D(o, 'dur', 2.5), 120, 0)), (1, f_spark(r, D(o, 'dur', 2.5)))), -18),
 'spaceHum':    (lambda r, o: f_swell(r, D(o, 'dur', 3.0), 38, 'sus', 0.5, 600), -18),
 'hum':         (lambda r, o: f_hum(r, D(o, 'dur', 2.0), 60), -26),
 'fridgeHum':   (lambda r, o: f_hum(r, D(o, 'dur', 3.0), 50, 0.05), -28),
 'powerDown':   (lambda r, o: f_tone_sweep(r, 900, 50, 0.9, 'saw', 0.6), -14),
 'beepRise':    (lambda r, o: f_tone_sweep(r, 300, 1800, D(o, 'dur', 1.0)), -18),
 'beep':        (lambda r, o: f_beep(r, 1100), -19),
 'beepFast':    (lambda r, o: f_beep(r, 1300, 0.07, int(D(o, 'dur', 1.2) / 0.14), 0.14), -19),
 'alarmBeep':   (lambda r, o: f_beep(r, 2000, 0.08, 6, 0.12, 'sq'), -18),
 'beepReverse': (lambda r, o: f_beep(r, 1000, 0.3, 4, 0.6, 'sq'), -21),
 'elevatorBeep': (lambda r, o: f_beep(r, 1250, 0.1, D(o, 'n', 3), D(o, 'gap', 0.25)), -19),
 'buzzer':      (lambda r, o: f_beep(r, 170, 0.55, 1, 1, 'sq'), -16),
 'alarm':       (lambda r, o: f_alarm(r), -16),
 'notify':      (lambda r, o: f_chime(r), -17),
 'notifyMany':  (lambda r, o: mix_parts(*[(0.6 + 0.4 * r.random(), np.concatenate([np.zeros((N(2.2 * (k / 14) ** 0.7), 2)), f_chime(r, (88 + r.integers(0, 5), 95))])) for k in range(14)]), -17),
 'phoneBuzz':   (lambda r, o: st(pk(np.sin(TAU * 165 * tt(1.0)) * (np.sin(TAU * 2.4 * tt(1.0)) > 0) * lp((np.sin(TAU * 30 * tt(1.0)) > 0).astype(float), 200))), -18),
 'phoneRec':    (lambda r, o: f_chime(r, (81, 88), 0.1), -19),
 'tapTap':      (lambda r, o: f_ticks(r, 2, 0.18, 1800, False), -20),
 'typing':      (lambda r, o: f_ticks(r, 12, 0.11, 2000, False), -21),
 'typewriter':  (lambda r, o: mix_parts((1, f_ticks(r, int(D(o, 'dur', 1.6) / 0.12), 0.12, 1500, False)), (0.6, np.concatenate([np.zeros((N(D(o, 'dur', 1.6)), 2)), f_bellring(r, 3200, 1)]))), -16),
 'cameraZoom':  (lambda r, o: f_tone_sweep(r, 1800, 2600, 0.5, 'saw'), -26),
 'cameraFocus': (lambda r, o: f_beep(r, 2600, 0.04, 2, 0.08), -24),
 'radio':       (lambda r, o: mix_parts((1, st(pk(bp(white(r, N(1.2)), 800, 3500)) * env(N(1.2), 0.02, 0.1))), (0.5, f_beep(r, 1400, 0.1))), -20),
 'lampClick':   (lambda r, o: f_click(r, 2200, 0.08), -14),
 'equipment':   (lambda r, o: mix_parts((1, f_metal(r, 700, 0.4, 0.1)), (0.6, f_beep(r, 1500, 0.1, 2, 0.15))), -16),
 # foley: body
 'footsteps':   (lambda r, o: f_steps(r, 'light', D(o, 'n', 4)), -15),
 'footstepsHeavy': (lambda r, o: f_steps(r, 'heavy', D(o, 'n', 4)), -10),
 'footstepsLight': (lambda r, o: f_steps(r, 'light', D(o, 'n', 4), 0.3), -14),
 'footstepsStairs': (lambda r, o: f_steps(r, 'stairs', D(o, 'n', 4)), -13),
 'footstepsStairsLight': (lambda r, o: f_steps(r, 'stairs', D(o, 'n', 4), 0.3), -16),
 'footstepsGrass': (lambda r, o: f_steps(r, 'grass', D(o, 'n', 4)), -16),
 'snowStep':    (lambda r, o: f_steps(r, 'snow', D(o, 'n', 3)), -14),
 'boots':       (lambda r, o: f_steps(r, 'boots', D(o, 'n', 6)), -15),
 'tiptoe':      (lambda r, o: f_steps(r, 'tip', D(o, 'n', 3)), -18),
 'stumble':     (lambda r, o: mix_parts((1, f_steps(r, 'light', 3, 0.14)), (1, np.concatenate([np.zeros((N(0.45), 2)), f_thud(r, 60, 0.6)]))), -11),
 'thud':        (lambda r, o: f_thud(r, 70), -9),
 'thudSoft':    (lambda r, o: f_thud(r, 80, 0.4, 0.2), -13),
 'thudDeep':    (lambda r, o: f_thud(r, 45, 0.9, 0.5, 0.8, 0.3), -10),
 'thudGrass':   (lambda r, o: mix_parts((1, f_thud(r, 60, 0.6)), (0.5, f_steps(r, 'grass', 1))), -9),
 'landSoft':    (lambda r, o: mix_parts((1, f_thud(r, 75, 0.4, 0.2)), (0.6, f_steps(r, 'grass', 1))), -13),
 'hitSoft':     (lambda r, o: f_thud(r, 90, 0.3, 0.3), -13),
 'kneesBuckle': (lambda r, o: mix_parts((0.7, f_cloth(r, 0.4)), (1, np.concatenate([np.zeros((N(0.25), 2)), f_thud(r, 60, 0.6, 0.5)]))), -10),
 'crouch':      (lambda r, o: mix_parts((1, f_cloth(r, 0.5)), (0.4, f_creak(r, 0.4, (40, 60)))), -15),
 'cloth':       (lambda r, o: f_cloth(r, 0.5), -17),
 'grunt':       (lambda r, o: f_vocal(r, 0.35, 120, 'uu', 0.5), -15),
 'kidGrunt':    (lambda r, o: f_vocal(r, 0.4, 300, 'ua', 0.5), -16),
 'strain':      (lambda r, o: f_strain(r, D(o, 'dur', 1.1)), -15),
 'strainLong':  (lambda r, o: f_strain(r, D(o, 'dur', 2.0)), -15),
 'breathIn':    (lambda r, o: f_breath(r, 0.7, True), -18),
 'breathHold':  (lambda r, o: f_breath(r, 0.4, True, 900, 2000), -20),
 'exhale':      (lambda r, o: f_breath(r, 0.9, False), -17),
 'breathHeavy': (lambda r, o: mix_parts(*[(1, np.concatenate([np.zeros((N(k * 0.75), 2)), f_breath(r, 0.5, k % 2 == 0)])) for k in range(4)]), -17),
 'gulp':        (lambda r, o: f_gulp(r), -15),
 'stomach':     (lambda r, o: f_stomach(r), -13),
 'laughMan':    (lambda r, o: f_laugh(r, 135, 5, 0.19), -16),
 'laughGirl':   (lambda r, o: f_laugh(r, 300, int(D(o, 'dur', 1.6) / 0.17), 0.17), -18),
 'kidGiggle':   (lambda r, o: f_laugh(r, 380, 5, 0.12, 'i'), -19),
 'kidsLaugh':   (lambda r, o: mix_parts((1, f_laugh(r, 360, 7, 0.14)), (0.8, np.concatenate([np.zeros((N(0.3), 2)), f_laugh(r, 420, 6, 0.13, 'i')]))), -19),
 'kidCry':      (lambda r, o: mix_parts((1, f_vocal(r, 0.9, 420, 'uaa', 0.4, 0.03, 0.8)), (1, np.concatenate([np.zeros((N(1.0), 2)), f_vocal(r, 1.0, 400, 'uaa', 0.4, 0.03, 0.75)]))), -21),
 'crowdOoh':    (lambda r, o: f_crowd(r, 1.6, 12, 140, 320, 1.0, True, swell=True), -13),
 # animals / nature
 'bull':        (lambda r, o: f_bull(r), -9),
 'calf':        (lambda r, o: f_bull(r, calf=True), -12),
 'dogBark':     (lambda r, o: f_bark(r, 2), -20),
 'birds':       (lambda r, o: f_birds(r, D(o, 'dur', 3.0)), -22),
 'birdsSpring': (lambda r, o: f_birds(r, 3.5, 4.0), -21),
 'birdsEvening':(lambda r, o: f_birds(r, 4.0, 1.5, 1600, 3800), -23),
 'crickets':    (lambda r, o: f_crickets(r, 4.0), -26),
 'wind':        (lambda r, o: f_wind(r, D(o, 'dur', 3.0)), -16),
 'windCold':    (lambda r, o: f_wind(r, D(o, 'dur', 3.0), 700, 1800, 0.35, 0.6, 0.2), -17),
 'windSoft':    (lambda r, o: f_wind(r, D(o, 'dur', 3.0), 300, 700, 0.7, 0.3), -20),
 'windHigh':    (lambda r, o: f_wind(r, D(o, 'dur', 3.0), 900, 2600, 0.5, 0.6, 0.3), -15),
 'breezeGrass': (lambda r, o: mix_parts((1, f_wind(r, D(o, 'dur', 3.0), 400, 900, 0.7, 0.4)), (0.5, st(grains(r, D(o, 'dur', 3.0), 300, 0.004, 2000, 8000)))), -20),
 'creek':       (lambda r, o: f_water(r, D(o, 'dur', 3.0), 3000, 0.2, 120, 0.2), -20),
 'thunder':     (lambda r, o: f_thunder(r), -7),
 'rainHeavy':   (lambda r, o: f_rain(r, D(o, 'dur', 3.0), 1.5), -15),
 'rainOnCar':   (lambda r, o: f_rain(r, D(o, 'dur', 3.0), 1.0, True), -16),
 'fireRoar':    (lambda r, o: f_fire(r, D(o, 'dur', 2.5)), -14),
 'candle':      (lambda r, o: f_fire(r, 2.0, 12), -24),
 # water
 'water':       (lambda r, o: f_water(r, D(o, 'dur', 2.0)), -15),
 'waterLap':    (lambda r, o: f_water(r, 1.8, 900, 0.8, 10, 0.4), -17),
 'floodRush':   (lambda r, o: f_water(r, D(o, 'dur', 3.0), 2200, 0.5, 60, 0.8), -11),
 'waterPile':   (lambda r, o: f_water(r, D(o, 'dur', 3.0), 2600, 0.7, 80, 0.6), -12),
 'splash':      (lambda r, o: f_splash(r), -12),
 'splashBig':   (lambda r, o: f_splash(r, 1.4, 1.8), -9),
 'waterSlam':   (lambda r, o: mix_parts((1, f_impact(r, 0.8)), (1, f_splash(r, 1.4, 1.6))), -8),
 'wadeIn':      (lambda r, o: mix_parts(*[(1, np.concatenate([np.zeros((N(k * 0.55), 2)), f_splash(r, 0.6, 0.6)])) for k in range(3)]), -13),
 'wading':      (lambda r, o: mix_parts(*[(0.8, np.concatenate([np.zeros((N(k * 0.6), 2)), f_splash(r, 0.6, 0.5)])) for k in range(int(D(o, 'dur', 2.4) / 0.6))]), -15),
 'sinkBubbles': (lambda r, o: st(pk(lp(f_bubbles_raw(r, D(o, 'dur', 2.0), 50, 200, 900), 1500))), -15),
 'underwater':  (lambda r, o: st(pk(lp(brown(r, N(D(o, 'dur', 3.0))), 350) + 0.3 * lp(f_bubbles_raw(r, D(o, 'dur', 3.0), 15, 150, 600), 900))), -14),
 'underwaterHum': (lambda r, o: st(pk(lp(f_hum(r, D(o, 'dur', 2.5), 55)[:, 0] + 0.6 * brown(r, N(D(o, 'dur', 2.5))), 300))), -17),
 'soilSink':    (lambda r, o: mix_parts((1, f_thud(r, 55, 0.7, 0.3, 0.4, 0.2)), (0.5, st(pk(lp(f_bubbles_raw(r, 0.6, 20, 80, 250), 600))))), -11),
 # wood / stone / metal
 'woodCrack':   (lambda r, o: f_crack(r), -9),
 'concreteCrack': (lambda r, o: mix_parts((1, f_crack(r, 0.8, 1.2, 24)), (0.6, f_debris(r, 1.2, 140))), -8),
 'concreteCreak': (lambda r, o: f_creak(r, 1.5, (12, 30), (180, 520, 1100), (0.06, 0.04, 0.02)), -14),
 'woodStress':  (lambda r, o: f_creak(r, 1.6, (15, 45), (240, 600, 1250)), -13),
 'woodGroan':   (lambda r, o: f_creak(r, 2.0, (10, 28), (150, 420, 950), (0.05, 0.03, 0.02)), -12),
 'woodCreak':   (lambda r, o: f_creak(r, 0.9), -15),
 'woodGrip':    (lambda r, o: f_creak(r, 0.5, (40, 80)), -18),
 'creak':       (lambda r, o: f_creak(r, 1.0), -15),
 'creakLid':    (lambda r, o: f_creak(r, 1.2, (20, 60), (380, 900, 1700)), -15),
 'stairCreak':  (lambda r, o: f_creak(r, 0.8, (20, 50)), -14),
 'atticCreak':  (lambda r, o: f_creak(r, 1.4, (14, 40), (260, 640, 1300)), -15),
 'creakMetal':  (lambda r, o: f_creak(r, 1.0, (30, 70), (900, 2300, 4100), (0.08, 0.05, 0.03)), -15),
 'carCreak':    (lambda r, o: f_creak(r, 1.4, (20, 50), (700, 1800, 3200), (0.08, 0.05, 0.03)), -15),
 'ropeCreak':   (lambda r, o: f_creak(r, 1.0, (30, 90), (500, 1300, 2600)), -16),
 'ropeStretch': (lambda r, o: f_creak(r, 1.2, (20, 110), (450, 1200, 2500), level_env=lambda n: np.linspace(0.3, 1, n) * env(n, 0.05, 0.1)), -15),
 'ropeTaut':    (lambda r, o: mix_parts((1, st(pk(modal(1.2, [92, 184, 276], [0.5, 0.3, 0.2], r=r)))), (0.5, f_creak(r, 0.5, (40, 90), (500, 1300, 2600)))), -13),
 'ropeTie':     (lambda r, o: mix_parts((1, f_cloth(r, 0.6)), (0.6, np.concatenate([np.zeros((N(0.4), 2)), f_creak(r, 0.4, (40, 90), (500, 1300, 2600))]))), -16),
 'rope':        (lambda r, o: mix_parts((1, f_whoosh(r, 0.4, 500, 2000)), (0.5, f_cloth(r, 0.4))), -16),
 'wetRope':     (lambda r, o: mix_parts((1, f_creak(r, 0.9, (20, 60), (400, 1100, 2200))), (0.5, st(pk(lp(f_bubbles_raw(r, 0.8, 25, 200, 900), 2000))))), -15),
 'debris':      (lambda r, o: f_debris(r), -11),
 'dustFall':    (lambda r, o: f_debris(r, 2.0, 80, 2000, 9000), -18),
 'clank':       (lambda r, o: f_metal(r, 330, 1.5, 0.7), -10),
 'clankOpen':   (lambda r, o: mix_parts((1, f_metal(r, 240, 2.0, 0.9, 6, 0.6, 1.2)), (0.8, f_thud(r, 55, 0.8, 0.4))), -6),
 'metalThunk':  (lambda r, o: mix_parts((1, f_metal(r, 160, 1.2, 0.4)), (1, f_thud(r, 60))), -8),
 'metalGrab':   (lambda r, o: f_metal(r, 260, 0.8, 0.25, 5, 0.7), -11),
 'metalLight':  (lambda r, o: f_metal(r, 1400, 0.8, 0.35, 4, 0.3, 0.5), -15),
 'cellDoor':    (lambda r, o: mix_parts((1, f_metal(r, 180, 2.5, 1.2, 6, 0.8, 2.0)), (0.8, f_impact(r, 0.5))), -9),
 'metalSlide':  (lambda r, o: f_scrape(r, 0.8, 1200, 7000, (1800, 3300, 5100)), -15),
 'metalGrind':  (lambda r, o: f_scrape(r, 1.6, 600, 6000, (900, 2100, 3700), (40, 120)), -13),
 'metalSnap':   (lambda r, o: mix_parts((1, f_metal(r, 900, 1.0, 0.3, 6, 1.0)), (0.6, f_crack(r, 0.4, 0.3))), -9),
 'sparks':      (lambda r, o: f_spark(r), -15),
 'chain':       (lambda r, o: f_chain(r, 0.9), -14),
 'anchorChain': (lambda r, o: mix_parts((1, f_chain(r, 1.4, 26, 900)), (0.7, np.concatenate([np.zeros((N(1.3), 2)), f_metal(r, 150, 1.8, 0.8)]))), -10),
 'ironScrape':  (lambda r, o: f_scrape(r, D(o, 'dur', 1.2)), -13),
 'ironScrapeFar': (lambda r, o: f_scrape(r, D(o, 'dur', 1.4), far=True), -18),
 'scrape':      (lambda r, o: f_scrape(r, 1.0, 300, 3000), -13),
 'scrapeShort': (lambda r, o: f_scrape(r, 0.45), -13),
 'drag':        (lambda r, o: f_scrape(r, 1.4, 200, 2500, (300, 700, 1300)), -14),
 'boatDrag':    (lambda r, o: f_scrape(r, D(o, 'dur', 2.5), 150, 2000, (240, 560, 1100), (15, 40)), -13),
 'skate':       (lambda r, o: mix_parts((1, st(pk(lp(brown(r, N(D(o, 'dur', 2.0))), 260)) * env(N(D(o, 'dur', 2.0)), 0.2, 0.4))), (0.5, f_ticks(r, int(D(o, 'dur', 2.0) / 0.4), 0.4, 900, False))), -13),
 'plates':      (lambda r, o: mix_parts((1, f_metal(r, 210, 1.2, 0.5)), (0.8, np.concatenate([np.zeros((N(0.09), 2)), f_metal(r, 230, 1.0, 0.4)]))), -10),
 'plate':       (lambda r, o: mix_parts(*[(0.8, np.concatenate([np.zeros((N(k * D(o, 'gap', 0.2)), 2)), f_metal(r, 1900, 0.5, 0.25, 4, 0.2, 0.3)])) for k in range(D(o, 'n', 3))]), -17),
 'hydraulic':   (lambda r, o: mix_parts((1, st(pk(hp(white(r, N(1.5)), 2000)) * bell(N(1.5), 0.2, 1, 1.5))), (0.6, f_tone_sweep(r, 200, 420, 1.5, 'saw'))), -17),
 'truck':       (lambda r, o: f_engine(r, D(o, 'dur', 3.0), 38, 44), -14),
 'brakes':      (lambda r, o: mix_parts((1, f_squeal(r, 1.0)), (0.6, st(pk(hp(white(r, N(0.8)), 3000)) * env(N(0.8), 0.01, 0.4)))), -19),
 'carPass':     (lambda r, o: mix_parts((1, f_engine(r, 2.4, 70, 52, 0.2, 1200)), (0.7, f_whoosh(r, 2.0, 400, 1500, 1.0, 0.5, 0.6, 0.9))), -15),
 'carSlow':     (lambda r, o: f_engine(r, 2.0, 55, 35, 0.3), -16),
 'engineStart': (lambda r, o: mix_parts((1, st(pk(np.concatenate([lp(white(r, N(0.6)), 500) * (np.sin(TAU * 7 * tt(0.6)) > 0), np.zeros(N(2.0))])))), (1, np.concatenate([np.zeros((N(0.6), 2)), f_engine(r, 2.0, 55, 40)]))), -14),
 'mowerStop':   (lambda r, o: f_engine(r, 1.4, 70, 18, 0.6, 1500), -17),
 'roller':      (lambda r, o: f_engine(r, D(o, 'dur', 2.0), 28, 28, 0.2, 400), -15),
 'suspension':  (lambda r, o: mix_parts((1, f_thud(r, 50, 0.8, 0.4, 0.5, 0.25)), (0.8, f_creak(r, 0.8, (20, 60), (700, 1800, 3200))), (0.5, st(pk(modal(0.8, [85, 170], [0.3, 0.2], r=r))))), -8),
 'vanDoor':     (lambda r, o: mix_parts((1, f_scrape(r, 0.6, 500, 4000, (600, 1500, 2800))), (1, np.concatenate([np.zeros((N(0.55), 2)), f_metal(r, 180, 0.8, 0.2, 5, 0.8)]))), -13),
 'carRush':     (lambda r, o: mix_parts((1, f_water(r, D(o, 'dur', 2.0), 2500, 0.6, 40, 0.8)), (0.5, f_creak(r, 1.6, (20, 50), (700, 1800, 3200)))), -12),
 'carSwing':    (lambda r, o: mix_parts((1, f_whoosh(r, D(o, 'dur', 2.0), 150, 900, 1.0, 0.6, 0.8, 0.9, 0.6)), (0.8, f_water(r, D(o, 'dur', 2.0), 2500, 0.6, 40, 0.6))), -11),
 'siren':       (lambda r, o: st(pk(lp(sine(900 + 350 * np.sin(TAU * tt(D(o, 'dur', 3.0)) / 1.4), D(o, 'dur', 3.0)) + 0.3 * sine(1800 + 700 * np.sin(TAU * tt(D(o, 'dur', 3.0)) / 1.4), D(o, 'dur', 3.0)), 2500) * env(N(D(o, 'dur', 3.0)), 0.6, 0.6))) * 0.6, -22),
 'bikeBell':    (lambda r, o: f_bellring(r, 2700, 2, 0.18), -17),
 'shopBell':    (lambda r, o: f_bellring(r, 3300, 3, 0.09), -18),
 'keys':        (lambda r, o: mix_parts(*[(0.6, np.concatenate([np.zeros((N(0.6 * r.random()), 2)), f_metal(r, 3000 + 2500 * r.random(), 0.4, 0.15, 3, 0.3, 0.3)])) for _ in range(9)]), -18),
 'cashRegister': (lambda r, o: mix_parts((1, f_bellring(r, 3000, 1)), (0.7, np.concatenate([np.zeros((N(0.2), 2)), f_scrape(r, 0.4, 800, 5000)])), (0.6, np.concatenate([np.zeros((N(0.6), 2)), f_thud(r, 100, 0.3)]))), -14),
 'chairUnfold': (lambda r, o: mix_parts((1, f_metal(r, 900, 0.4, 0.12, 4, 0.6, 0.3)), (1, np.concatenate([np.zeros((N(0.3), 2)), f_metal(r, 700, 0.5, 0.15, 4, 0.6, 0.3)]))), -16),
 'knock':       (lambda r, o: f_steps(r, 'stairs', 3, 0.22), -12),
 'doorOpen':    (lambda r, o: mix_parts((1, f_click(r, 1500, 0.1)), (1, np.concatenate([np.zeros((N(0.15), 2)), f_creak(r, 1.1, (20, 50))]))), -14),
 'glassShatter': (lambda r, o: f_glass(r), -9),
 'sawRev':      (lambda r, o: f_saw(r, 1.8), -15),
 'sawGrind':    (lambda r, o: f_saw(r, 2.2, True), -13),
 'tennis':      (lambda r, o: mix_parts((1, f_click(r, 500, 0.15, 0.6)), (0.6, f_thud(r, 140, 0.2, 0.3))), -13),
 'trowel':      (lambda r, o: mix_parts(*[(1, np.concatenate([np.zeros((N(k * D(o, 'gap', 0.5)), 2)), f_scrape(r, 0.35, 800, 6000)])) for k in range(D(o, 'n', 4))]), -17),
 'concreteMix': (lambda r, o: mix_parts((1, st(pk(lp(f_bubbles_raw(r, D(o, 'dur', 2.0), 30, 80, 300), 800)))), (0.7, f_engine(r, D(o, 'dur', 2.0), 30, 30, 0.6, 500))), -17),
 # paper / small props
 'paper':       (lambda r, o: f_paper(r, 0.5), -16),
 'paperUnfold': (lambda r, o: f_paper(r, 0.9, 320), -15),
 'paperThud':   (lambda r, o: mix_parts((1, f_thud(r, 110, 0.3, 0.5)), (0.6, f_paper(r, 0.3))), -12),
 'receipt':     (lambda r, o: mix_parts((1, f_paper(r, D(o, 'dur', 0.8), 200)), (0.5, f_engine(r, D(o, 'dur', 0.8), 380, 380, 0.1, 3000))), -18),
 'cardboard':   (lambda r, o: f_paper(r, 0.7, 120, 400, 3000, 0.5), -15),
 'boxThud':     (lambda r, o: mix_parts((1, f_thud(r, 95, 0.4, 0.5)), (0.6, f_paper(r, 0.3, 120, 400, 3000))), -11),
 'bagCrinkle':  (lambda r, o: f_paper(r, 0.8, 500, 2000, 10000, 0), -17),
 'tape':        (lambda r, o: f_paper(r, 0.5, 900, 1000, 6000, 0), -17),
 'tapeZip':     (lambda r, o: f_ticks(r, 14, 0.028, 2600, False), -17),
 'pen':         (lambda r, o: f_chalk(r, D(o, 'dur', 0.8), gap=0.12) * 0.7, -19),
 'pencil':      (lambda r, o: f_chalk(r, 0.6), -19),
 'pencilMany':  (lambda r, o: mix_parts(*[(0.6, np.concatenate([np.zeros((N(0.25 * k), 2)), f_chalk(r, 0.5)])) for k in range(8)]), -19),
 'marker':      (lambda r, o: mix_parts((1, f_chalk(r, 0.7)), (0.25, st(pk(sine(2900 + 300 * np.sin(TAU * 5 * tt(0.7)), 0.7) * bell(N(0.7), 0.3, 1, 1))))), -19),
 'swishCloth':  (lambda r, o: f_cloth(r, 0.5), -17),
 # crowds
 'crowd':       (lambda r, o: f_crowd(r, D(o, 'dur', 3.0)), -15),
 'murmur':      (lambda r, o: f_crowd(r, D(o, 'dur', 3.0), 10, 100, 220, 4.0, far=True), -19),
 'crowdMurmur': (lambda r, o: f_crowd(r, D(o, 'dur', 3.0), 16, 100, 240, 4.0), -18),
 'crowdCheer':  (lambda r, o: mix_parts((1, f_crowd(r, 3.0, 18, 180, 420, 2.0, True, swell=True)), (0.8, f_applause(r, 3.0))), -10),
 'crowdCheerFar': (lambda r, o: mix_parts((1, f_crowd(r, 2.5, 18, 180, 420, 2.0, True, far=True, swell=True)), (0.6, f_applause(r, 2.5, far=True))), -16),
 'cheer':       (lambda r, o: f_crowd(r, 2.2, 14, 200, 420, 2.0, True, swell=True), -12),
 'applause':    (lambda r, o: f_applause(r, D(o, 'dur', 2.5)), -14),
 'applauseSmall': (lambda r, o: f_applause(r, D(o, 'dur', 2.0), 7), -16),
 'clapSingle':  (lambda r, o: f_applause(r, D(o, 'dur', 2.0), 1, 2.2), -16),
 'elevatorDoor': (lambda r, o: mix_parts((1, f_engine(r, 1.2, 140, 120, 0.1, 1500)), (1, np.concatenate([np.zeros((N(1.1), 2)), f_thud(r, 90, 0.4, 0.6)]))), -16),
 'elevatorMusic': (lambda r, o: f_elevmusic(r, D(o, 'dur', 3.0)), -16),
 'pinDrop':     (lambda r, o: f_metal(r, 4200, 1.5, 0.6, 4, 0.1, 1.2), -16),
 'rumble':      (lambda r, o: st(pk(lp(brown(r, N(D(o, 'dur', 2.5))), 120)) * env(N(D(o, 'dur', 2.5)), 0.4, 0.8)), -9),
 'rumbleLow':   (lambda r, o: st(pk(lp(brown(r, N(D(o, 'dur', 3.0))), 80)) * env(N(D(o, 'dur', 3.0)), 0.8, 1.0)), -10),
 'clapTwo':     (lambda r, o: f_applause(r, D(o, 'dur', 1.5), 3, 2.6), -16),
}
ALIAS = {'grunt2': 'grunt'}

# ------------------------------------------------------------------ ambience beds
def amb_bed(name, d, seed):
    r = np.random.default_rng(seed); n = N(d)
    def W_(c0, c1, bw=0.7, g=0.4): return f_wind(r, d, c0, c1, bw, g, 0.05)[:n]
    def room(f=90, lvl=1.0):
        y = lp(pink(r, n), 500) * 0.6 + 0.15 * lp(brown(r, n), 120)
        y += 0.05 * np.sin(TAU * f * np.arange(n) / SR)
        return st(pk(y) * lvl)
    def birds_bed(rate=0.35):
        y = np.zeros((n, 2)); t = 0.0
        while t < d:
            b = f_birds(r, 1.5, 2.0); pan = r.random() * 1.6 - 0.8
            bb = mono(b); s = st(bb, pan)
            i = N(t); m = min(len(s), n - i)
            if m > 0: y[i:i + m] += s[:m] * (0.4 + 0.6 * r.random())
            t += (1 / rate) * (0.5 + r.random())
        return y
    if name == 'void':      out, g = room(70) * 0.6 + st(pk(lp(pink(r, n), 2500)) * 0.15), -42
    elif name == 'basement': out, g = room(60) + 0.25 * st(pk(f_hum(r, d, 60)[:n, 0])), -36
    elif name == 'bedroom':  out, g = room(80), -40
    elif name == 'kitchen':  out, g = room(50) + 0.4 * st(pk(f_hum(r, d, 50, 0.05)[:n, 0])), -38
    elif name == 'memory':   out, g = st(pk(lp(pink(r, n), 1200))) * 0.6 + 0.4 * fit2(f_swell(r, d, 45, 'sus', 0.5, 500), n), -38
    elif name == 'elevator': out, g = room(110) + 0.3 * st(pk(f_hum(r, d, 110)[:n, 0])), -36
    elif name == 'street':   out, g = W_(300, 700, 0.8, 0.3) * 0.6 + st(pk(lp(brown(r, n), 180))) * 0.4 + 0.25 * birds_bed(0.3), -34
    elif name == 'pasture':  out, g = W_(350, 900) + 0.35 * birds_bed(0.5), -32
    elif name == 'cemetery': out, g = W_(300, 800, 0.6, 0.6) + 0.2 * birds_bed(0.2), -33
    elif name == 'night':    out, g = W_(250, 500, 0.8, 0.2) * 0.5 + fit2(f_crickets(r, d, 4), n) * 0.5, -35
    elif name == 'storm':    out, g = fit2(f_rain(r, d, 1.4), n) + 0.7 * W_(300, 900, 0.8, 0.7) + 0.5 * st(pk(lp(brown(r, n), 160))), -27
    elif name == 'creek':    out, g = fit2(f_water(r, d, 3000, 0.2, 100, 0.2), n) + 0.4 * birds_bed(0.3), -30
    elif name == 'stadium':  out, g = fit2(f_crowd(r, d, 24, 110, 260, 4.0, far=True), n), -26
    elif name == 'sky':      out, g = W_(800, 2400, 0.6, 0.7), -27
    else:                    out, g = room(70), -42
    out = fit2(out, n)
    f = min(n // 2, N(0.6)); ramp = np.linspace(0, 1, f) if f > 0 else np.zeros(0)
    out[:f] *= ramp[:, None]; out[n - f:] *= ramp[::-1][:, None]
    return pk(out) * 10 ** (g / 20)
def fit2(x, n):
    x = st(x) if x.ndim == 1 else x
    if len(x) >= n: return x[:n]
    reps = int(np.ceil(n / len(x)))
    return np.concatenate([x] * reps)[:n]

# ------------------------------------------------------------------ mixing
def load_vo(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def seed_of(name, t): return zlib.crc32(f'{name}@{t:.3f}'.encode()) & 0xffffffff

def main():
    cues = json.load(open(os.path.join(ROOT, 'build/cues.json')))
    total = cues['total']; n = N(total + 1.0)
    sfx = np.zeros((n, 2)); ambb = np.zeros((n, 2))
    missing = {}
    for c in cues['cues']:
        name = ALIAS.get(c['name'], c['name'])
        if name not in R: missing[name] = missing.get(name, 0) + 1; name = 'pop'
        fn, gdb = R[name]
        r = np.random.default_rng(seed_of(name, c['t']))
        try: a = fn(r, c)
        except Exception as e:
            print('ERR', name, e); continue
        a = st(a) if a.ndim == 1 else a
        a = pk(a) * 10 ** (gdb / 20) * float(c.get('v', 1.0))
        i = N(c['t'])
        m = min(len(a), n - i)
        if m > 0: sfx[i:i + m] += a[:m]
    if missing: print('missing (used pop):', missing)
    for k, reg in enumerate(cues['amb']):
        d = reg['end'] - reg['start'] + 1.2
        if d <= 0.2: continue
        bed = amb_bed(reg['name'], d, 1000 + k) * float(reg.get('v', 1))
        i = max(0, N(reg['start'] - 0.6)); m = min(len(bed), n - i)
        ambb[i:i + m] += bed[:m]
    # voiceover
    vo = np.zeros((n, 2))
    v1 = load_vo(os.path.join(ROOT, 'voiceover/part1.mp3')); v2 = load_vo(os.path.join(ROOT, 'voiceover/part2.mp3'))
    for v, t0 in ((v1, cues['lead']), (v2, cues['part2'])):
        i = N(t0); m = min(len(v), n - i); vo[i:i + m] += v[:m]
    # VO loudness: speech RMS (gated) to -19 dBFS
    vm = vo.mean(1); fr = uniform_filter1d(vm ** 2, N(0.4))
    gate = fr > (np.max(fr) * 1e-3)
    rms = np.sqrt(np.mean(vm[gate] ** 2)); vo *= 10 ** (-19 / 20) / max(rms, 1e-9)
    # ducking from VO envelope
    venv = np.sqrt(uniform_filter1d(vo.mean(1) ** 2, N(0.08)))
    venv = maximum_filter1d(venv, N(0.25)); venv = uniform_filter1d(venv, N(0.25))
    k = np.clip(venv / (10 ** (-30 / 20)), 0, 1)
    duck_sfx = 1 - 0.38 * k; duck_amb = 1 - 0.5 * k
    stem = sfx * duck_sfx[:, None] + 1.6 * ambb * duck_amb[:, None]
    sf.write(os.path.join(ROOT, 'build/sfx.wav'), np.clip(stem, -1, 1).astype(np.float32), SR, subtype='FLOAT')
    mix = vo + stem
    # master: gentle glue + look-ahead peak limiter at -1 dBFS
    thr = 10 ** (-1.0 / 20)
    peak = maximum_filter1d(np.abs(mix).max(1), N(0.004))
    g = np.minimum(1.0, thr / np.maximum(peak, 1e-9))
    g = minimum_filter1d(g, N(0.01)); g = uniform_filter1d(g, N(0.01))
    g = np.minimum(g, minimum_filter1d(g, N(0.003)))
    mix = mix * g[:, None]
    mix = np.clip(mix, -thr, thr)
    out = os.path.join(ROOT, 'build/mix.wav')
    sf.write(out, mix.astype(np.float32), SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-c:a', 'aac', '-b:a', '256k', os.path.join(ROOT, 'build/mix.m4a')], check=True)
    def db(x): return 20 * np.log10(max(np.sqrt(np.mean(x ** 2)), 1e-9))
    print(f'total {total:.1f}s  cues {len(cues["cues"])}  vo {db(vo):.1f} dB  sfx {db(sfx):.1f} dB  amb {db(ambb):.1f} dB  mix {db(mix):.1f} dB  limiter min gain {20*np.log10(g.min()):.1f} dB')

if __name__ == '__main__':
    main()
