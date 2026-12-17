"""Procedural light-cartoon underscore, one looping cue per mood (pizzicato / ukulele-ish plucks, glock, soft piano, pads)."""
import numpy as np
from synth import SR, mtof, pluck, glock, celesta, piano, pad, bass, kick, shaker, clap, pan, reverb, lp, hp, bell

# chord progressions as midi triads/sevenths (one chord per bar)
Dm, Bb, C, Am, F, G, Em, A7, E7, Gm = [62, 65, 69], [58, 62, 65], [60, 64, 67], [57, 60, 64], [53, 57, 60, 64], [55, 59, 62], [52, 55, 59], [57, 61, 64, 67], [52, 56, 59, 62], [55, 58, 62]

MOODS = {
    #           bpm  progression                          layers
    'curious': dict(bpm=104, prog=[Dm, Bb, C, A7], arp=('pluck', [0, None, 2, None, 1, None, 2, 1], 1.0, 0.30), bass=([0, 2], 0.5), mel=('glock', 0.22, 0.16), shk=0.05, pad=0.0),
    'bright': dict(bpm=118, prog=[C, G, Am, F], arp=('pluck', [0, 2, 1, 2, 0, 2, 1, 2], 1.4, 0.32), bass=([0, 1.5, 2, 3], 0.5), mel=('glock', 0.3, 0.16), shk=0.07, kick=[0, 2], clap=[1, 3], pad=0.06),
    'tender': dict(bpm=72, prog=[F, C, Am, Bb], arp=('piano', [0, 1, 2, 1, 3, 1, 2, 1], 0.7, 0.34), bass=([0], 2.6), mel=None, shk=0.0, pad=0.12),
    'warm': dict(bpm=84, prog=[C, Am, F, G], arp=('piano', [0, 2, 1, 2, 0, 2, 1, 2], 0.8, 0.30), bass=([0, 2], 1.4), mel=('celesta', 0.18, 0.14), shk=0.0, pad=0.12),
    'driving': dict(bpm=124, prog=[Am, F, C, G], arp=('pluck', [0, 1, 2, 1, 0, 1, 2, 1], 1.8, 0.28), bass=([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], 0.22), mel=('glock', 0.25, 0.13), shk=0.08, kick=[0, 1, 2, 3], clap=[1, 3], pad=0.05),
    'sneaky': dict(bpm=96, prog=[Dm, [61, 64, 67], Dm, [60, 63, 67]], arp=('pluck', [0, None, None, 0, None, 2, None, None], 0.9, 0.36), bass=([0, 1, 2, 3], 0.25), mel=None, shk=0.04, pad=0.0),
    'tense': dict(bpm=92, prog=[Dm, Bb, Gm, A7], arp=('pluck', [0, 0, 2, 0, 0, 0, 2, 1], 0.8, 0.22), bass=([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], 0.2), mel=None, shk=0.0, kick=[0, 2], pad=0.10, dark=True),
    'eerie': dict(bpm=60, prog=[[50, 57, 64], [49, 56, 63], [50, 57, 64], [52, 58, 64]], arp=('celesta', [None, None, 2, None, None, 1, None, None], 1.0, 0.18), bass=None, mel=None, shk=0.0, pad=0.22, dark=True),
    'wonder': dict(bpm=70, prog=[[53, 57, 60, 64], [55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67]], arp=('celesta', [0, 1, 2, 3, 2, 1, 3, 2], 1.0, 0.22), bass=([0], 2.8), mel=None, shk=0.0, pad=0.18),
    'lonely': dict(bpm=64, prog=[Am, F, C, E7], arp=('piano', [0, None, 2, None, 1, None, 2, None], 0.6, 0.32), bass=([0], 3.0), mel=None, shk=0.0, pad=0.12),
    'chaos': dict(bpm=144, prog=[Dm, [63, 67, 70], Dm, [61, 64, 68]], arp=('pluck', [0, 1, 2, 1, 2, 1, 0, 2], 2.0, 0.26), bass=([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], 0.18), mel=('glock', 0.45, 0.12), shk=0.09, kick=[0, 1, 2, 3], clap=[1, 3], pad=0.0),
    'outro': dict(bpm=112, prog=[F, C, Dm, Bb], arp=('pluck', [0, 2, 1, 2, 0, 2, 1, 2], 1.4, 0.32), bass=([0, 1.5, 2, 3], 0.5), mel=('glock', 0.35, 0.18), shk=0.07, kick=[0, 2], clap=[1, 3], pad=0.08),
}


def _inst(name, f, d, bright=1.0):
    if name == 'pluck': return pluck(f, d, bright, 1.6)
    if name == 'piano': return piano(f, d, 0.55 + 0.25 * bright)
    if name == 'celesta': return celesta(f, d)
    if name == 'glock': return glock(f, d)
    return bell(f, d)


def _add(out, x, t, g=1.0, p=0.0):
    s = max(0, int(t * SR)); st = pan(x, p) * g if x.ndim == 1 else x * g
    e = min(len(out), s + len(st)); out[s:e] += st[: e - s]


def render_loop(mood, bars=8, seed=5):
    c = MOODS[mood]; rng = np.random.default_rng(seed + sum(map(ord, mood)))
    beat = 60 / c['bpm']; bar = 4 * beat; L = bars * bar; tail = 4.0
    out = np.zeros((int((L + tail) * SR), 2))
    dark = c.get('dark', False)
    for b in range(bars):
        ch = c['prog'][b % len(c['prog'])]; t0 = b * bar
        if c.get('pad'):
            for k, m in enumerate(ch):
                _add(out, pad(mtof(m - 12), bar + 0.6, 700 if dark else 1400), t0, c['pad'] / len(ch) * 2.2, (k - 1) * 0.35)
        if c.get('arp'):
            inst, pat, bright, g = c['arp']
            for i, idx in enumerate(pat):
                if idx is None: continue
                m = ch[idx % len(ch)] + (12 if inst != 'piano' else 0) + 12 * (idx // len(ch))
                d = 0.9 if inst == 'pluck' else 1.6
                _add(out, _inst(inst, mtof(m), d, bright), t0 + i * beat / 2 + rng.normal(0, 0.004), g * (0.85 + 0.15 * (i % 2 == 0)), 0.25 * np.sin(i * 1.3))
        if c.get('bass'):
            hits, ln = c['bass']
            for h in hits:
                _add(out, bass(mtof(ch[0] - 24), min(ln, bar)), t0 + h * beat, 0.42)
        if c.get('mel') and (b % 2 == 1 or c['mel'][1] > 0.3):
            inst, dens, g = c['mel']; scale = sorted(set([(m % 12) for m in ch]))
            for i in range(8):
                if rng.random() < dens:
                    m = 84 + ch[rng.integers(len(ch))] % 12
                    _add(out, _inst(inst, mtof(m), 1.2), t0 + i * beat / 2, g, rng.uniform(-0.5, 0.5))
        for k in c.get('kick', []):
            _add(out, kick(0.3), t0 + k * beat, 0.32)
        for k in c.get('clap', []):
            _add(out, clap(0.18), t0 + k * beat, 0.10, 0.1)
        if c.get('shk'):
            for i in range(8):
                _add(out, shaker(0.07), t0 + i * beat / 2, c['shk'] * (1.0 if i % 2 else 0.55), 0.4)
    out = reverb(out, 1.8 if c['bpm'] < 90 else 1.2, 0.30 if c['bpm'] < 90 else 0.18)
    n = int(L * SR); loop = out[:n].copy(); rest = out[n:]
    k = min(len(rest), n); loop[:k] += rest[:k]  # wrap tails so the loop tiles seamlessly
    rms = np.sqrt((loop ** 2).mean()) + 1e-9
    return loop * (0.12 / rms)


def bed(segments, total):
    """segments: [(t, mood)], returns stereo music bed of length total seconds."""
    out = np.zeros((int(total * SR) + SR, 2)); cache = {}
    segs = []
    for t, m in segments:
        if segs and segs[-1][1] == m: continue
        segs.append((t, m))
    for i, (t, m) in enumerate(segs):
        end = segs[i + 1][0] if i + 1 < len(segs) else total
        if m == 'none' or m not in MOODS: continue
        if m not in cache: cache[m] = render_loop(m)
        lp_ = cache[m]; nxt = segs[i + 1][1] if i + 1 < len(segs) else None
        fo = 0.35 if nxt in (None, 'none') else 1.2  # quick stop into silence, crossfade into a new mood
        if i + 1 == len(segs): fo = 0.0
        n = int((end - t + fo) * SR); reps = int(np.ceil(n / len(lp_))) + 1
        x = np.tile(lp_, (reps, 1))[:n].copy()
        fi = int((0.25 if i > 0 else 0.02) * SR); x[:fi] *= np.linspace(0, 1, fi)[:, None]
        if fo > 0: k = int(fo * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
        s = int(t * SR); e = min(len(out), s + n); out[s:e] += x[: e - s]
    return out[: int(total * SR)]
