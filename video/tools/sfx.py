"""Synthesize every sound cue in data/cues.json and mix them quietly under the narration.

python3 tools/sfx.py            -> data/mix.wav (48 kHz stereo, 16-bit)
python3 tools/sfx.py demo NAME  -> review/sfx_NAME.wav (one sound, for listening checks)
All sounds are made from sine waves and filtered noise with numpy; nothing is downloaded.
"""
import json, sys, wave
import numpy as np

SR = 48000
TAU = 2 * np.pi


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(d, a=0.005, r=None, shape=4.0):
    """attack then exponential decay over d seconds"""
    t = t_(d)
    e = np.minimum(1, t / max(a, 1e-4))
    e *= np.exp(-shape * t / d) if r is None else np.exp(-t / r)
    fade = np.minimum(1, (d - t) / 0.01)
    return e * np.clip(fade, 0, 1)


def swell(d, peak=0.5):
    t = t_(d) / d
    return np.where(t < peak, np.sin(np.pi / 2 * t / peak), np.cos(np.pi / 2 * (t - peak) / (1 - peak))) ** 2


def noise(d, rng):
    return rng.standard_normal(int(d * SR))


def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = ((f >= lo) & (f <= hi)).astype(float)
    # soft edges
    m = np.convolve(m, np.ones(31) / 31, mode='same')
    return np.fft.irfft(X * m, len(x))


def tone(f, d, kind='sine', vib=0.0, vibf=6.0):
    t = t_(d)
    f = np.broadcast_to(np.asarray(f, float), t.shape) if np.ndim(f) else np.full(t.shape, float(f))
    if vib:
        f = f * (1 + vib * np.sin(TAU * vibf * t))
    ph = np.cumsum(TAU * f / SR)
    if kind == 'sine':
        return np.sin(ph)
    if kind == 'saw':
        return 2 * ((ph / TAU) % 1) - 1
    if kind == 'square':
        return np.sign(np.sin(ph))
    if kind == 'tri':
        return 2 * np.abs(2 * ((ph / TAU) % 1) - 1) - 1


def glide(f0, f1, d, kind='sine', curve=1.0, vib=0.0, vibf=6.0):
    u = (t_(d) / d) ** curve
    return tone(f0 + (f1 - f0) * u, d, kind, vib, vibf)


def glide3(fs, d, kind='sine', vib=0.0):
    u = t_(d) / d
    f = np.interp(u, np.linspace(0, 1, len(fs)), fs)
    return tone(f, d, kind, vib)


def place(total, parts):
    """parts: list of (start_seconds, array)"""
    out = np.zeros(int(total * SR))
    for s, a in parts:
        i = max(0, int(s * SR))
        j = min(len(out), i + len(a))
        if i < len(out):
            out[i:j] += a[: j - i]
    return out


def voiced(f0, f1, d, rng, formant=(500, 1500), breath=0.25):
    v = glide(f0, f1, d, 'saw')
    v = band(v, formant[0], formant[1]) * 2
    v += band(noise(d, rng), formant[0], formant[1] * 2) * breath
    return v


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


# ---------------------------------------------------------------- the sounds
def S_pop(r): return glide(700, 260, 0.09) * env(0.09, 0.002)
def S_blink(r): return glide(2400, 3200, 0.05) * env(0.05, 0.002) * 0.6
def S_tick(r): return band(noise(0.02, r), 2000, 8000) * env(0.02, 0.0005)
def S_click(r): return band(noise(0.03, r), 1500, 6000) * env(0.03, 0.0005) + tone(2200, 0.03) * env(0.03, 0.001) * 0.4
def S_beep(r): return tone(1000, 0.14) * env(0.14, 0.004, shape=1.5) * 0.6
def S_ding(r): return (tone(1320, 0.9) + 0.4 * tone(2640, 0.9) + 0.2 * tone(3960, 0.9)) * env(0.9, 0.003, shape=5)
def S_chime(r): return place(1.0, [(i * 0.16, (tone(f, 0.6) + 0.3 * tone(2 * f, 0.6)) * env(0.6, 0.003, shape=5)) for i, f in enumerate([1047, 1319, 1568])])
def S_notif(r): return place(0.5, [(0, tone(880, 0.25) * env(0.25, 0.003, shape=4)), (0.12, tone(1320, 0.35) * env(0.35, 0.003, shape=4))])
def S_bell(r): return sum(a * tone(f, 1.6) for f, a in [(660, 1), (1320 * 1.19, 0.5), (660 * 2.76, 0.3), (660 * 5.4, 0.15)]) * env(1.6, 0.002, shape=4)
def S_cash(r): return place(0.8, [(0, band(noise(0.12, r), 3000, 9000) * env(0.12, 0.001) * 0.6), (0.08, S_ding(r)[: int(0.7 * SR)])])
def S_clink(r): return (tone(3100, 0.35) + 0.6 * tone(4730, 0.35)) * env(0.35, 0.001, shape=6)
def S_sparkle(r): return place(0.8, [(r.uniform(0, 0.55), tone(r.uniform(2500, 6000), 0.2) * env(0.2, 0.002, shape=6) * 0.5) for _ in range(9)])
def S_whoosh(r):
    d = 0.5; n = noise(d, r)
    lo = band(n, 200, 1200); hi = band(n, 1200, 5000)
    u = t_(d) / d
    return (lo * (1 - u) + hi * u) * swell(d, 0.55) * 1.6
def S_zoom(r): return S_whoosh(r)[::1][: int(0.3 * SR)] * swell(0.3, 0.6)
def S_riser(r): d = 1.5; return (band(noise(d, r), 800, 6000) * 0.7 + glide(200, 900, d, 'saw') * 0.15) * (t_(d) / d) ** 2
def S_thud(r): return (glide(110, 45, 0.28) + band(noise(0.28, r), 40, 300) * 0.5) * env(0.28, 0.002, shape=6)
def S_drop(r): return S_thud(r)
def S_bounce(r): return (glide(160, 90, 0.18) + 0.3 * tone(420, 0.18)) * env(0.18, 0.001, shape=7)
def S_boom(r): d = 1.2; return (glide(70, 35, d) + band(noise(d, r), 20, 220) * 0.8) * env(d, 0.004, shape=4)
def S_crack(r): return place(0.5, [(0, band(noise(0.06, r), 800, 8000) * env(0.06, 0.0005) * 1.2), (0.01, S_thud(r) * 0.6)])
def S_burst(r): d = 1.0; return (band(noise(d, r), 150, 5000) * 1.2 + band(noise(d, r), 40, 200)) * env(d, 0.01, shape=3)
def S_rush(r): d = 2.2; return band(noise(d, r), 250, 4000) * swell(d, 0.25) * (0.8 + 0.2 * np.sin(TAU * 3 * t_(d)))
def S_water(r): d = 1.6; return band(noise(d, r), 600, 3500) * swell(d, 0.4) * (0.7 + 0.3 * np.sin(TAU * 7 * t_(d) + r.uniform(0, 6)))
def S_splash(r):
    d = 0.45
    base = band(noise(d, r), 900, 7000) * env(d, 0.003, shape=5)
    drops = place(d, [(r.uniform(0.05, 0.3), glide(r.uniform(1200, 2200), r.uniform(2400, 3400), 0.05) * env(0.05, 0.001) * 0.4) for _ in range(5)])
    return base + drops
def S_drip(r): return glide(1100, 1900, 0.07) * env(0.07, 0.001, shape=5)
def S_rumble(r): d = 2.2; return band(noise(d, r), 25, 160) * swell(d, 0.35) * 2.0
def S_throb(r): d = 1.6; return tone(58, d) * (0.5 + 0.5 * np.sin(TAU * 2 * t_(d))) ** 3 * swell(d, 0.5)
def S_drone(r): d = 2.4; return (tone(82, d) + 0.6 * tone(123, d) + 0.25 * tone(164.5, d)) * swell(d, 0.45)
def S_wind(r): d = 2.6; return band(noise(d, r), 150, 900) * swell(d, 0.5) * (0.7 + 0.3 * np.sin(TAU * 0.7 * t_(d)))
def S_sting(r): d = 1.0; return sum(tone(f, d, 'tri') for f in [220, 261.6, 329.6, 440]) * env(d, 0.004, shape=3.5) / 2
def S_decline(r): return place(0.6, [(0, tone(659, 0.25, 'tri') * env(0.25, 0.003, shape=3)), (0.2, tone(523, 0.35, 'tri') * env(0.35, 0.003, shape=3))])
def S_trombone(r): return place(2.1, [(i * 0.42, tone(f, 0.5 if i < 3 else 0.9, 'saw', vib=0.01 if i == 3 else 0) * env(0.5 if i < 3 else 0.9, 0.02, shape=1.5) * 0.35) for i, f in enumerate([311, 293, 277, 261])])
def S_record(r): d = 0.35; return band(noise(d, r), 300, 3000) * np.abs(np.sin(TAU * glide(30, 8, d)[:].cumsum() / SR)) * env(d, 0.002, shape=3) + glide(900, 200, d, 'saw') * 0.15 * env(d)
def S_boing(r): d = 0.55; return tone(300 * (1 + 0.25 * np.sin(TAU * 14 * t_(d)) * np.exp(-5 * t_(d))), d) * env(d, 0.002, shape=4)
def S_whistle(r): return glide(1100, 2100, 0.45, curve=0.7) * env(0.45, 0.02, shape=1.5) * 0.7
def S_steps(r): return place(1.2, [(i * 0.28 + r.uniform(-0.02, 0.02), band(noise(0.06, r), 60, 900) * env(0.06, 0.002, shape=6)) for i in range(4)])
def S_patter(r): return place(0.9, [(i * 0.09 + r.uniform(-0.01, 0.01), band(noise(0.025, r), 1500, 6000) * env(0.025, 0.001) * 0.6) for i in range(9)])
def S_scuttle(r): return place(0.7, [(r.uniform(0, 0.65), band(noise(0.015, r), 2500, 9000) * env(0.015, 0.0005) * 0.6) for _ in range(26)])
def S_shutter(r): return place(0.15, [(0, S_click(r)), (0.06, S_click(r) * 0.8)])
def S_gavel(r): return place(0.5, [(0, band(noise(0.05, r), 500, 2500) * env(0.05, 0.0005) * 1.3), (0.22, band(noise(0.05, r), 500, 2500) * env(0.05, 0.0005))])
def S_stamp(r): return place(0.3, [(0, S_thud(r) * 0.8), (0.0, band(noise(0.08, r), 1500, 6000) * env(0.08, 0.001) * 0.4)])
def S_page(r): d = 0.35; return band(noise(d, r), 2000, 9000) * swell(d, 0.3) * (0.5 + 0.5 * np.abs(np.sin(TAU * 9 * t_(d))))
def S_paper(r): return S_page(r)
def S_rustle(r): d = 0.8; return band(noise(d, r), 1500, 7000) * swell(d, 0.4) * (0.4 + 0.6 * (r.random(int(d * SR)) > 0.97).astype(float).cumsum() % 2)
def S_scrape(r): d = 0.5; return band(noise(d, r), 900, 3000) * (0.6 + 0.4 * np.sign(np.sin(TAU * 40 * t_(d)))) * swell(d, 0.3)
def S_chair(r): return S_scrape(r)[: int(0.35 * SR)] * swell(0.35, 0.3)
def S_door(r): d = 0.55; return place(0.8, [(0, band(tone(110 + 30 * np.sin(TAU * 3 * t_(d)), d, 'saw'), 200, 1800) * swell(d, 0.5) * 0.8), (0.45, S_thud(r) * 0.7)])
def S_trash(r): return place(0.7, [(r.uniform(0, 0.4), (tone(r.uniform(800, 3000), 0.2) * env(0.2, 0.001, shape=7) + band(noise(0.2, r), 1000, 6000) * env(0.2, 0.001, shape=8)) * 0.5) for _ in range(7)])
def S_crunch(r): d = 0.18; return band(noise(d, r), 800, 7000) * (r.random(int(d * SR)) > 0.7) * env(d, 0.002, shape=3) * 1.5
def S_sizzle(r): d = 1.6; return band(noise(d, r), 3000, 10000) * (0.5 + 0.5 * (r.random(int(d * SR)) > 0.995).astype(float)) * swell(d, 0.3)
def S_buzz(r): d = 1.0; return band(tone(220, d, 'saw', vib=0.02, vibf=30), 200, 3000) * swell(d, 0.5) * 0.6
def S_mosquito(r): d = 1.0; return tone(620, d, 'saw', vib=0.03, vibf=9) * swell(d, 0.5) * 0.25
def S_buzzphone(r): return place(0.8, [(0, tone(160, 0.28, 'square') * swell(0.28, 0.5) * 0.5), (0.4, tone(160, 0.28, 'square') * swell(0.28, 0.5) * 0.5)])
def S_ring(r): d = 1.0; return (tone(1000, d) + tone(1250, d)) * (np.sin(TAU * 20 * t_(d)) > 0) * swell(d, 0.5) * 0.4
def S_clock(r): return place(2.0, [(i * 0.5, (S_tick(r) if i % 2 else band(noise(0.02, r), 900, 3000) * env(0.02, 0.0005))) for i in range(4)])
def S_counter(r): return place(1.1, [(i / 16, S_tick(r) * 0.7) for i in range(17)])
def S_feedback(r): d = 0.6; return tone(2600, d, vib=0.004) * swell(d, 0.8) * 0.25
def S_sirens(r): d = 2.6; f = np.where((t_(d) * 1.6) % 1 < 0.5, 700, 950); return tone(f, d, 'tri') * swell(d, 0.5) * 0.4
def S_carhorn(r): d = 0.45; return (tone(400, d, 'square') + tone(500, d, 'square')) * env(d, 0.01, shape=1) * 0.25
def S_drumroll(r): return place(1.8, [(i * 0.045, band(noise(0.04, r), 150, 3000) * env(0.04, 0.001) * (0.3 + 0.5 * i / 32)) for i in range(32)] + [(1.5, S_thud(r) + band(noise(0.28, r), 3000, 9000) * env(0.28, 0.001) * 0.6)])
def S_music(r):
    d = 3.2; notes = [261.6, 329.6, 392, 523.3, 392, 329.6, 293.7, 392, 493.9, 587.3, 493.9, 392]
    return place(d, [(i * 0.25, (tone(f, 0.4, 'tri') * 0.6 + tone(f * 2, 0.4) * 0.2) * env(0.4, 0.005, shape=4)) for i, f in enumerate(notes)])
def S_echo(r): base = (tone(660, 0.3) + 0.5 * tone(990, 0.3)) * env(0.3, 0.01, shape=3) * 0.5; return place(1.3, [(i * 0.22, base * 0.6 ** i) for i in range(5)])
# voices of people (kept wordless and soft)
def S_crowd(r): d = 2.2; return band(noise(d, r), 250, 2200) * swell(d, 0.4) * (0.7 + 0.3 * np.sin(TAU * 1.3 * t_(d))) * 0.8
def S_chatter(r): return place(1.8, [(r.uniform(0, 1.6), voiced(r.uniform(300, 700), r.uniform(300, 900), 0.12, r, (500, 2500)) * env(0.12, 0.01, shape=2) * 0.5) for _ in range(18)])
def S_cheer(r): d = 2.2; return (band(noise(d, r), 400, 3500) * 1.2 + sum(glide(f, f * 1.3, d, 'saw', vib=0.02) for f in r.uniform(250, 450, 5)) * 0.04) * swell(d, 0.3)
def S_applause(r): d = 2.2; return place(d, [(r.uniform(0, d - 0.02), band(noise(0.012, r), 1000, 8000) * env(0.012, 0.0005) * 0.5) for _ in range(380)]) * swell(d, 0.2)
def S_chant(r): return place(2.0, [(i * 0.5, voiced(220, 200, 0.22, r, (400, 1800)) * env(0.22, 0.01, shape=2)) for i in range(4)])
def S_laugh(r): return place(0.9, [(i * 0.13, voiced(260 - i * 10, 220, 0.1, r, (500, 2000)) * env(0.1, 0.005, shape=2)) for i in range(5)])
def S_giggle(r): return place(0.7, [(i * 0.1, voiced(480, 430, 0.07, r, (800, 3000)) * env(0.07, 0.005, shape=2)) for i in range(5)])
def S_chuckle(r): return place(0.6, [(i * 0.16, voiced(170, 150, 0.1, r, (300, 1400), 0.5) * env(0.1, 0.005, shape=2)) for i in range(3)])
def S_aww(r): return voiced(420, 300, 0.8, r, (400, 1600)) * swell(0.8, 0.3)
def S_gasp(r): d = 0.35; return band(noise(d, r), 500, 2500) * (t_(d) / d) ** 1.5 * env(d, 0.25, shape=0.5)
def S_sigh(r): d = 0.9; return band(noise(d, r), 300, 1500) * swell(d, 0.2) * 0.9
def S_huff(r): return S_sigh(r)[: int(0.3 * SR)] * swell(0.3, 0.2)
def S_yawn(r): return voiced(320, 190, 1.0, r, (300, 1100)) * swell(1.0, 0.4)
def S_whisper(r): d = 1.0; return band(noise(d, r), 2000, 7000) * (0.3 + 0.7 * np.abs(np.sin(TAU * 4.5 * t_(d)))) * swell(d, 0.3) * 0.6
def S_sob(r): return place(0.9, [(i * 0.4, voiced(380, 300, 0.3, r, (500, 1800), 0.6) * swell(0.3, 0.2) * 0.6) for i in range(2)])
def S_scream(r): d = 1.0; return (band(noise(d, r), 1000, 3500) * 0.6 + glide(700, 900, d, 'saw', vib=0.03) * 0.15) * swell(d, 0.2) * 0.7
def S_grumble(r): d = 0.7; return band(tone(105, d, 'saw'), 100, 900) * (0.5 + 0.5 * np.sin(TAU * 7 * t_(d))) * swell(d, 0.4)
def S_angry(r): d = 0.6; return band(tone(90, d, 'saw') + noise(d, r) * 0.3, 80, 800) * (0.6 + 0.4 * np.sin(TAU * 22 * t_(d))) * swell(d, 0.3)
def S_pant(r): return place(1.1, [(i * 0.2, band(noise(0.12, r), 600, 3000) * swell(0.12, 0.3) * 0.6) for i in range(5)])
def S_snore(r): d = 1.6; return band(noise(d, r), 60, 500) * (0.5 + 0.5 * np.sin(TAU * 35 * t_(d))) * swell(d, 0.6) * 1.2
# animals
def S_bark(r): return place(0.4, [(i * 0.17, (band(glide(520, 380, 0.11, 'saw'), 250, 2500) * 1.5 + band(noise(0.11, r), 400, 2000) * 0.4) * env(0.11, 0.004, shape=3)) for i in range(2)])
def S_whimper(r): d = 0.6; return glide(950, 620, d, vib=0.02, vibf=7) * swell(d, 0.2) * 0.6
def S_howl(r): return glide3([380, 650, 560, 420], 1.3, 'saw', vib=0.01) * swell(1.3, 0.3) * 0.25
def S_meow(r): return band(glide3([480, 820, 460], 0.55, 'saw'), 300, 3000) * swell(0.55, 0.3) * 1.2
def S_squeak(r): return place(0.3, [(i * 0.12, glide(2300, 3400, 0.07) * env(0.07, 0.003, shape=2) * 0.6) for i in range(2)])
def S_chirp(r): return place(0.25, [(i * 0.09, glide(3200, 4800, 0.05) * env(0.05, 0.002, shape=2) * 0.5) for i in range(2)])
def S_birds(r): return place(1.8, [(r.uniform(0, 1.6), glide(r.uniform(2500, 3800), r.uniform(4000, 5500), 0.06) * env(0.06, 0.002, shape=2) * 0.35) for _ in range(14)])
def S_crickets(r): return place(2.0, [(i * 0.11, tone(4500, 0.05) * (np.sin(TAU * 60 * t_(0.05)) > 0) * env(0.05, 0.002, shape=1) * 0.3) for i in range(18) if i % 6 < 4])
def S_coo(r): d = 0.6; return tone(380, d) * (0.5 + 0.5 * np.sin(TAU * 5 * t_(d))) * swell(d, 0.4) * 0.6
def S_caw(r): return place(0.7, [(i * 0.3, band(glide(700, 560, 0.22, 'saw') + noise(0.22, r) * 0.3, 400, 3000) * env(0.22, 0.01, shape=2)) for i in range(2)])
def S_squawk(r): return band(glide(1300, 700, 0.28, 'saw') + noise(0.28, r) * 0.2, 500, 4000) * env(0.28, 0.005, shape=2) * 1.2
def S_quack(r): return place(0.45, [(i * 0.2, band(tone(520, 0.13, 'saw'), 700, 1800) * env(0.13, 0.005, shape=2) * 2) for i in range(2)])
def S_cluck(r): return place(0.6, [(i * 0.15, band(glide(400, 300, 0.07, 'saw'), 300, 2000) * env(0.07, 0.002, shape=3) * 1.5) for i in range(3)])
def S_neigh(r): return band(glide3([800, 1250, 1100, 620], 0.9, 'saw', vib=0.04), 400, 3500) * swell(0.9, 0.25) * 0.9
def S_trumpet(r): return band(glide(560, 900, 0.7, 'saw', vib=0.01), 300, 3000) * swell(0.7, 0.3) * 1.0
def S_monkey(r): return place(0.9, [(i * 0.28, glide(420, 720, 0.2, vib=0.02) * swell(0.2, 0.5) * 0.6) for i in range(3)])
def S_flap(r): return place(0.6, [(i * 0.08, band(noise(0.05, r), 150, 1200) * env(0.05, 0.004, shape=3)) for i in range(7)])
def S_flutter(r): return S_flap(r)

SOUNDS = {k[2:]: v for k, v in globals().items() if k.startswith('S_')}


def read_wav(path):
    with wave.open(path) as w:
        n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
        a = np.frombuffer(w.readframes(n), dtype='<i2').astype(np.float32) / 32768
    return a.reshape(-1, ch), sr


def write_wav(path, a):
    a = np.clip(a, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((a * 32767).astype('<i2').tobytes())


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)) + 1e-9)


def make(name, seed):
    r = np.random.default_rng(seed)
    x = SOUNDS[name](r).astype(np.float64)
    # every sound is normalized to the same loudness so the cue volume alone sets its level
    x = x / rms(x[np.abs(x) > 0.02 * np.max(np.abs(x))] if np.any(x) else x) * 0.1
    pk = np.max(np.abs(x))
    if pk > 0.5: x *= 0.5 / pk
    return x


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'demo':
        x = make(sys.argv[2], 1); write_wav(f'review/sfx_{sys.argv[2]}.wav', np.stack([x, x], 1)); sys.exit()
    d = json.load(open('data/cues.json'))
    voice, sr = read_wav('data/narration.wav'); assert sr == SR
    total = max(len(voice), int((d['dur'] + 1) * SR))
    mix = np.zeros((total, 2), np.float32); mix[: len(voice)] = voice
    vr = rms(voice[np.abs(voice[:, 0]) > 0.02, 0])
    # a cue of volume 0.4 sits about 16 dB under the speaking voice
    gain = vr * 10 ** (-16 / 20) / (0.1 * 0.4)
    missing = set()
    bus = np.zeros(total, np.float64)
    for i, c in enumerate(d['cues']):
        if c['n'] not in SOUNDS: missing.add(c['n']); continue
        x = make(c['n'], i + 7) * c['v'] * gain
        s = int(max(0, c['t']) * SR); e = min(total, s + len(x)); bus[s:e] += x[: e - s]
    # keep the effects out of the way of the words: duck the bus while the voice is loud
    venv = np.abs(voice[:, 0]).astype(np.float64)
    k = int(0.05 * SR); venv = np.convolve(venv, np.ones(k) / k, mode='same')
    duck = 1 - 0.45 * np.clip(venv / (vr * 1.2), 0, 1)
    bus[: len(duck)] *= duck
    mix += np.stack([bus, bus], 1).astype(np.float32)
    pk = np.max(np.abs(mix))
    if pk > 0.98: mix *= 0.98 / pk
    write_wav('data/mix.wav', mix)
    print('mix', total / SR, 's; cues', len(d['cues']), 'missing', sorted(missing), 'voice rms', round(vr, 4), 'gain', round(gain, 3), 'peak', round(float(pk), 3))
