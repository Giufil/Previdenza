"""
Original score + sound design for the Buffett reel, fully synthesized (no third-party samples,
so there are no licensing issues). Writes 48 kHz stereo WAV stems:
  music.wav  - piano + strings, with section dynamics already automated
  sfx.wav    - whooshes, hits, ticks, pops, page flips, shimmers synced to the edit
Usage: python3 compose.py <out_dir>
"""
import sys, os, json, wave
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
# The edit (cuts + speed-ups) lives in src/data/edl.json: every musical section, automation point and
# SFX cue below is written in ORIGINAL-take seconds and mapped to the edited timeline with O().
_EDL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "data", "edl.json")))


def O(o):
    last = _EDL[-1]
    if o >= last["o1"]:
        return last["n1"] + (o - last["o1"])
    for s in _EDL:
        if o < s["o1"]:
            if o <= s["o0"]:
                return s["n0"]
            return s["n0"] + (o - s["o0"]) / (s["o1"] - s["o0"]) * (s["n1"] - s["n0"])


DUR = float(np.ceil(O(115.0) * 30) / 30)
N = int(DUR * SR)
rng = np.random.default_rng(7)
out_dir = sys.argv[1]
os.makedirs(out_dir, exist_ok=True)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, fc, order=2):
    return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)


def reverb_ir(seconds=2.8, decay=3.2, bright=6000):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    for c in range(2):
        noise = rng.standard_normal(n)
        noise = lp(noise, bright)
        ir[:, c] = noise * np.exp(-decay * t)
    ir[: int(0.012 * SR)] = 0  # pre-delay
    ir /= np.sqrt((ir ** 2).sum(axis=0, keepdims=True))
    return ir


IR = reverb_ir()


def add_reverb(x, wet=0.35):
    y = np.zeros((len(x) + len(IR) - 1, 2))
    for c in range(2):
        y[:, c] = fftconvolve(x[:, c], IR[:, c])
    y = y[: len(x)]
    return x * (1 - wet) + y * wet * 1.6


# ------------------------------------------------------------------ instruments
def piano_note(freq, dur, vel=0.5):
    n = int((dur + 2.5) * SR)
    t = np.arange(n) / SR
    B = 0.00035
    sig = np.zeros(n)
    for k in range(1, 11):
        fk = k * freq * np.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        amp = (1 / k ** 1.4) * (1 + 0.6 * vel * (k > 3))
        dec = 0.9 + 0.55 * k + (freq / 900)
        sig += amp * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-dec * t)
    # damper after note length
    rel = np.ones(n)
    off = int(dur * SR)
    if off < n:
        rel[off:] = np.exp(-np.arange(n - off) / (0.35 * SR))
    att = np.minimum(1, t / 0.004)
    hammer = rng.standard_normal(n) * np.exp(-t * 90) * 0.04
    s = (sig * att + bp(hammer, 1500, 6000)) * rel
    return s * vel


def string_chord(freqs, dur, attack=1.4, release=1.8, bright=1.0):
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for f in freqs:
        for v in range(4):
            det = 2 ** ((rng.uniform(-7, 7)) / 1200)
            vib = 1 + 0.0018 * np.sin(2 * np.pi * (4.6 + rng.uniform(-0.4, 0.4)) * t + rng.uniform(0, 6))
            ph = 2 * np.pi * np.cumsum(f * det * vib) / SR
            voice = np.zeros(n)
            for k in range(1, 9):
                if f * k > 7000:
                    break
                voice += np.sin(k * ph + rng.uniform(0, 6)) / (k ** (1.6 - 0.3 * bright))
            pan = rng.uniform(0.2, 0.8)
            out[:, 0] += voice * (1 - pan)
            out[:, 1] += voice * pan
    env = np.minimum(1, t / attack) * np.where(t > dur, np.exp(-(t - dur) / (release / 3)), 1)
    out *= env[:, None]
    out = lp(out, 2600 + 1800 * bright)
    return out / (len(freqs) * 4)


def place(buf, sig, at, gain=1.0, pan=0.5):
    i = int(at * SR)
    if i >= len(buf):
        return
    if sig.ndim == 1:
        sig = np.stack([sig * (1 - pan) * 1.4, sig * pan * 1.4], axis=1)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


# ------------------------------------------------------------------ SCORE
BPM = 72
beat = 60 / BPM
bar = 4 * beat
# A minor: Am – F – C – G   (i – VI – III – VII), finale resolves to F – C – Am(add9)
PROG = [
    ("Am", [57, 60, 64], 45),
    ("F", [57, 60, 65], 41),
    ("C", [55, 60, 64], 48),
    ("G", [55, 59, 62], 43),
]

music_piano = np.zeros((N, 2))
music_str = np.zeros((N, 2))
music_low = np.zeros((N, 2))

nbars = int(np.ceil(DUR / bar)) + 1
for b in range(nbars):
    t0 = b * bar
    if t0 > DUR:
        break
    name, tones, root = PROG[b % 4]
    final = t0 >= O(103.0)
    if final:
        # ending: F – C – G – Am(add9) then hold
        fin = [([57, 60, 65], 41), ([55, 60, 64], 48), ([55, 59, 62], 43), ([57, 60, 64, 71], 45)]
        tones, root = fin[min(3, int((t0 - O(103.0)) // bar))]
    # strings pad: every bar (very soft in the intro, fuller from 41s)
    bright = 0.4 if t0 < O(41) else (1.0 if t0 < O(65) else 0.7)
    if t0 >= O(90) and t0 < O(103):
        bright = 0.3
    ch = string_chord([midi(m) for m in tones] + [midi(tones[0] + 12)], bar * (2.0 if t0 + bar > DUR - 4 else 1.0), bright=bright)
    place(music_str, ch, t0, 1.0)
    # low strings root (from 13s)
    if t0 >= O(13) and not (O(90) <= t0 < O(103)):
        lo = string_chord([midi(root - 12 + 12), midi(root)], bar, attack=0.6, release=1.2, bright=0.2)
        place(music_low, lo, t0, 0.9)
    # piano
    if t0 < O(13) or (O(90) <= t0 < O(103)):
        # sparse: two high chord tones per bar
        place(music_piano, piano_note(midi(tones[2] + 12), beat * 2, 0.35), t0, 1, 0.6)
        place(music_piano, piano_note(midi(tones[0] + 12), beat * 2, 0.28), t0 + 2 * beat, 1, 0.4)
    elif final:
        # emotional melody over the final chords
        mel = [76, 74, 72, 71] if t0 - O(103.0) < bar * 3 else [72, 71, 69, 69]
        idx = int((t0 - O(103.0)) // bar)
        place(music_piano, piano_note(midi(tones[0] + 12), bar, 0.3), t0, 1, 0.4)
        place(music_piano, piano_note(midi(mel[idx % 4]), beat * 1.5, 0.45), t0, 1, 0.6)
        place(music_piano, piano_note(midi(mel[(idx + 1) % 4]), beat * 2, 0.32), t0 + 2 * beat, 1, 0.6)
    else:
        # flowing 8th-note arpeggio
        arp = [tones[0], tones[1], tones[2], tones[0] + 12, tones[2], tones[1], tones[2], tones[0] + 12]
        for i, m in enumerate(arp):
            vel = 0.26 if i % 2 else 0.33
            place(music_piano, piano_note(midi(m + 12), beat * 0.6, vel), t0 + i * beat / 2, 1, 0.35 + 0.3 * (i % 3) / 2)
        place(music_piano, piano_note(midi(root), bar, 0.3), t0, 1, 0.45)

music = music_piano * 0.9 + music_str * 1.1 + music_low * 0.8
music = add_reverb(music, 0.38)

# section dynamics (dB)
auto = [
    (0, -6), (2.0, -8), (13.0, -9), (23.5, -8.5), (41.0, -7.5), (48.6, -6.5), (61.0, -6), (65.0, -8),
    (89.6, -8), (90.6, -10), (99.2, -7.5), (103.4, -8), (106.0, -6.5), (111.1, -4), (114.0, -8), (115.0, -60),
]
tt = np.arange(N) / SR
db = np.interp(tt, [O(a) for a, _ in auto], [v for _, v in auto])
music *= (10 ** (db / 20))[:, None]
music /= np.max(np.abs(music)) / 0.5 if np.max(np.abs(music)) > 0.5 else 1

# ------------------------------------------------------------------ SFX
def whoosh(d=0.55, lo=300, hi=5000, up=True):
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    env = np.sin(np.pi * t) ** 2 * (t ** 0.4 if up else 1)
    a = lp(noise, hi) - lp(noise, lo)
    sweep = np.where(t < 0.5, t * 2, 1)
    s = (lp(noise, 600) * (1 - sweep) + a * sweep) * env
    st = np.stack([s * (0.4 + 0.6 * t), s * (1 - 0.6 * t)], axis=1)
    return st / np.max(np.abs(st))


def hit(d=1.6, f0=62, soft=False):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = f0 * (1 + 0.6 * np.exp(-t * 18))
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (3.5 if not soft else 4.5))
    tr = lp(rng.standard_normal(n), 3000) * np.exp(-t * 35) * (0.5 if not soft else 0.2)
    s = sub + tr
    st = np.stack([s, s], axis=1)
    st = add_reverb(np.pad(st, ((0, 0), (0, 0))), 0.45)
    return st / np.max(np.abs(st))


def tick(f=2600):
    n = int(0.035 * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 180)
    return s / np.max(np.abs(s))


def pop(f=880):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t) + 0.25 * np.sin(2 * np.pi * f * 2.0 * t)) * np.exp(-t * 9) * np.minimum(1, t / 0.003)
    st = add_reverb(np.stack([s, s], axis=1), 0.3)
    return st / np.max(np.abs(st))


def page():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    flutter = (0.5 + 0.5 * np.sin(2 * np.pi * 28 * t) ** 2) * np.sin(np.pi * t / 0.5) ** 1.5
    s = bp(rng.standard_normal(n), 1800, 7000) * flutter
    return s / np.max(np.abs(s))


def shimmer(d=1.4, base=1046.5):
    n = int(d * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, r in enumerate([1, 1.5, 2, 3]):
        s += np.sin(2 * np.pi * base * r * t * (1 + 0.02 * t)) * np.exp(-t * (2 + k)) / (k + 1)
    s *= np.minimum(1, t / 0.08)
    st = add_reverb(np.stack([s, s * 0.9], axis=1), 0.5)
    return st / np.max(np.abs(st))


def riser(d=1.0):
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    s = (lp(noise, 800 + 5000 * 0) * 0) + bp(noise, 400, 6000) * t ** 2.5
    st = np.stack([s, s], axis=1)
    return st / np.max(np.abs(st))


sfx = np.zeros((N, 2))
W = whoosh()
WS = whoosh(0.4, 500, 7000)
HIT = hit()
HITS = hit(1.2, 80, soft=True)
TICK = tick()
POP = pop()
POPH = pop(1174.7)
PAGE = page()
SHIM = shimmer()
RIS = riser(0.9)

cues = []
_tick_n = [0]
# v2 mix: softer, less intrusive transitions (whooshes -8 dB, hits -4 dB, no riser, half the ticks)
_TRIM = {"w": -8, "ws": -8, "hit": -4, "hits": -4}
def cue(kind, at, db):
    if kind == "riser":
        return
    if kind == "tick":
        _tick_n[0] += 1
        if _tick_n[0] % 2 == 0:
            return
    cues.append((kind, O(at), db + _TRIM.get(kind, 0)))

# HOOK
cue("hits", 0.02, -24); cue("hit", 0.92, -17); cue("shim", 0.95, -28); cue("w", 2.15, -24)
# BOOK
cue("ws", 3.65, -28); cue("w", 4.2, -26); cue("page", 6.05, -24); cue("page", 6.55, -27); cue("pop", 7.5, -28); cue("ws", 10.4, -28)
# ORACLE
cue("w", 14.65, -25); cue("w", 16.2, -24); cue("w", 18.25, -24); cue("hits", 18.4, -24); cue("poph", 19.2, -25); cue("pop", 20.06, -27); cue("w", 21.15, -25)
# BERKSHIRE
cue("hit", 23.75, -19)
for i in range(10): cue("tick", 23.85 + i * 0.12, -31)
cue("w", 25.6, -25); cue("hit", 27.62, -19); cue("w", 28.65, -25); cue("hits", 29.95, -23)
cue("ws", 31.0, -28); cue("pop", 32.1, -26); cue("pop", 33.7, -26); cue("pop", 35.2, -26)
cue("w", 36.2, -24); cue("w", 37.55, -24); cue("ws", 40.25, -28)
cue("w", 41.4, -24)
for i in range(14): cue("tick", 41.9 + i * (44.0 - 41.9 - 0.4) / 13, -30)
cue("w", 44.25, -25); cue("tick", 45.56, -27); cue("tick", 47.48, -27)
cue("riser", 47.7, -27); cue("w", 48.5, -23); cue("shim", 48.95, -28)
for i in range(12): cue("tick", 50.6 + i * 0.14, -31)
cue("shim", 53.6, -29)
for i in range(9): cue("tick", 55.4 + i * 0.13, -31)
cue("hit", 58.0, -19); cue("hits", 59.5, -24)
cue("w", 61.15, -24)
for i in range(14): cue("tick", 62.4 + i * 0.13, -31)
# LESSONS
cue("w", 65.5, -26); cue("hits", 65.9, -23)
cue("hit", 68.6, -18); cue("w", 69.5, -26); cue("pop", 72.1, -26); cue("pop", 72.9, -26); cue("tick", 73.9, -25); cue("hits", 75.38, -23)
cue("hit", 76.4, -18); cue("pop", 77.06, -25); cue("poph", 78.2, -25); cue("ws", 79.65, -27)
cue("hit", 81.6, -18); cue("w", 83.65, -24); cue("hits", 85.2, -24); cue("w", 86.4, -25); cue("hits", 87.7, -22); cue("shim", 88.6, -26)
cue("hit", 90.35, -21); cue("shim", 94.88, -28)
cue("ws", 96.6, -30); cue("w", 99.2, -30)
# FINALE
cue("w", 103.35, -28); cue("ws", 106.6, -28); cue("pop", 107.1, -30); cue("pop", 107.45, -30); cue("pop", 107.8, -30); cue("pop", 108.15, -30); cue("hits", 111.1, -22); cue("shim", 111.4, -30)

lib = {"w": W, "ws": WS, "hit": HIT, "hits": HITS, "tick": TICK, "pop": POP, "poph": POPH, "page": PAGE, "shim": SHIM, "riser": RIS}
for kind, at, d in cues:
    place(sfx, lib[kind], at, 10 ** (d / 20))


def write(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


write(os.path.join(out_dir, "music.wav"), music)
write(os.path.join(out_dir, "sfx.wav"), sfx)
json.dump([{"kind": k, "t": a, "db": d} for k, a, d in cues], open(os.path.join(out_dir, "sfx_cues.json"), "w"), indent=0)
print("ok", len(cues), "cues")
