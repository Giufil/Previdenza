"""
Melancholic original soundtrack for the LinkedIn version (solo piano + soft strings, fully synthesized:
no third-party music, no licensing issues).
Usage: python3 compose_melancholic.py <out_dir> [cover_offset_seconds]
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


OFF = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0  # seconds of cover before the edit starts
DUR = float(np.ceil((O(115.0) + OFF) * 30) / 30)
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


# ------------------------------------------------------------------ MELANCHOLIC SCORE (LinkedIn version)
# Solo piano + soft strings, A minor, 60 BPM: Am - Fmaj7 - C - G | Am - Dm - F - E
def T(o):
    """original-take seconds -> seconds in this soundtrack (edit map + cover offset)"""
    return O(o) + OFF


BPM = 60
beat = 60 / BPM
bar = 4 * beat
PROG = [
    ([45], [57, 60, 64], [76, 72]),  # Am     (bass, chord, melody notes)
    ([41], [57, 60, 64, 65], [69, 72]),  # Fmaj7
    ([48], [55, 60, 64], [67, 76]),  # C
    ([43], [55, 59, 62], [74, 71]),  # G
    ([45], [57, 60, 64], [72, 69]),  # Am
    ([38], [57, 62, 65], [77, 74]),  # Dm
    ([41], [57, 60, 65], [72, 69]),  # F
    ([40], [56, 59, 64], [71, 68]),  # E
]
piano = np.zeros((N, 2))
strings = np.zeros((N, 2))
S_STR = T(23.7)  # strings enter with the Berkshire story
S_LESS = T(65.0)  # lessons: thinner
S_END = T(103.4)  # memory + end card: fuller, melody
nbars = int(np.ceil(DUR / bar))
for b in range(nbars):
    t0 = b * bar
    if t0 > DUR - 2:
        break
    final = t0 + bar > DUR - 7
    bass, chord, mel = PROG[b % 8] if not final else ([45], [57, 60, 64, 71], [69, 76])
    hold = DUR - t0 if final else bar
    # left hand: low root + fifth, very soft
    place(piano, piano_note(midi(bass[0]), hold * 0.9, 0.30), t0, 1, 0.42)
    place(piano, piano_note(midi(bass[0] + 7), hold * 0.8, 0.18), t0 + beat * 0.02, 1, 0.45)
    # right hand: slow broken chord on beats 2 and 3 (sparse, leaves space for the voice)
    if not final:
        place(piano, piano_note(midi(chord[1]), beat * 2.2, 0.16), t0 + beat, 1, 0.55)
        place(piano, piano_note(midi(chord[2]), beat * 1.8, 0.15), t0 + beat * 2, 1, 0.6)
        if len(chord) > 3:
            place(piano, piano_note(midi(chord[3]), beat * 1.2, 0.12), t0 + beat * 3, 1, 0.62)
    # melody: rare in the speech, present in the finale
    if t0 >= S_END or b % 4 == 3 or t0 < bar * 1:
        v = 0.22 if t0 >= S_END else 0.12
        place(piano, piano_note(midi(mel[0]), beat * 1.8, v), t0 + beat * 0.5, 1, 0.6)
        place(piano, piano_note(midi(mel[1]), beat * 2.5, v * 0.85), t0 + beat * 2.5, 1, 0.6)
    # strings pad
    if t0 >= S_STR - bar * 0.5:
        bright = 0.3 if t0 < S_END else 0.55
        lvl = 0.55 if (S_LESS <= t0 < S_END) else (1.0 if t0 >= S_END else 0.8)
        place(strings, string_chord([midi(m) for m in chord] + [midi(bass[0] + 12)], hold, attack=2.2, release=3.0, bright=bright), t0, lvl)

music = add_reverb(piano * 1.0 + strings * 0.9, 0.45)
# gentle overall dynamics (dB), relative
auto = [(0, -3), (T(13.0), -5), (T(48.6), -3.5), (T(61.0), -4), (T(65.0), -6), (T(99.0), -4), (T(103.4), -2), (T(111.1), 0), (DUR - 1.5, 0), (DUR, -40)]
tt = np.arange(N) / SR
db = np.interp(tt, [a for a, _ in auto], [v for _, v in auto])
music *= (10 ** (db / 20))[:, None]
music = np.concatenate([np.zeros((0, 2)), music])
music *= np.minimum(1, tt / 0.8)[:, None]  # soft fade-in
music /= np.max(np.abs(music)) / 0.6


def write(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


write(os.path.join(out_dir, "music_melancholic.wav"), music)
print("ok", round(DUR, 2), "s")
