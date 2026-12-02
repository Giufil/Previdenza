"""
Colonna sonora ORIGINALE (composta e sintetizzata qui, nessun campione esterno -> nessun Content ID).
Stile: celebrativo e ispirazionale, Re maggiore, 100 BPM (1 battito = 0,6 s, 1 battuta = 2,4 s).

  0.0– 3.6  intro: accordo di pianoforte + pad che cresce, riser -> impatto
  3.6–16.8  groove (numeri): ostinato di piano, basso, cassa, clap, hi-hat, archi  D A Bm G
 16.8–24.0  citazioni: breakdown morbido (senza batteria) per favorire la lettura
 24.0–28.2  build: batteria che rientra, rullante crescente, riser
 28.2–32.4  finale: Re maggiore pieno, piatto, coda luminosa
Effetti sincronizzati letti da cues.json.
"""
import numpy as np, wave, json, os

SR = 48000
DUR = 41.4
N = int(SR * DUR)
SPEED = 1.15            # il video riproduce la timeline 1,15x più veloce
DUR_OUT = 36.0          # durata reale del video
rng = np.random.default_rng(11)
BEAT = 0.6
BAR = 2.4
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def m(name):
    n = NOTE[name[0]]; i = 1
    while i < len(name) and name[i] in '#b':
        n += 1 if name[i] == '#' else -1; i += 1
    return 12 * (int(name[i:]) + 1) + n


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def fft_filter(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** 4)
    if lo: X *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))


def piano(freq, dur, vel=0.6, bright=1.0):
    L = int(SR * (dur + 1.8)); t = np.arange(L) / SR
    sig = np.zeros(L); B = 0.00012
    for k in range(1, 14):
        fk = freq * k * np.sqrt(1 + B * k * k)
        if fk > SR / 2.2: break
        amp = (1.0 / k ** (1.35 - 0.25 * bright)) * (0.55 + 0.45 * vel) ** (k * 0.3)
        dec = 1.0 + 2.4 * k * (freq / 440) ** 0.5
        for det in (-0.8, 0.8):
            sig += amp * np.exp(-t * dec * 0.6) * np.sin(2 * np.pi * (fk + det * 0.1 * k) * t + rng.random() * 6.28)
    sig *= (1 - np.exp(-t * 500))
    sig += fft_filter(rng.standard_normal(L) * np.exp(-t * 90) * 0.035, hi=3500)
    sig *= np.where(t < dur, 1, np.clip(1 - (t - dur) / 0.35, 0, 1))
    return sig * vel * 0.16


def strings(freq, dur, att=0.6, rel=1.0, cutoff=2400):
    L = int(SR * (dur + rel)); t = np.arange(L) / SR
    sig = np.zeros(L)
    for det in (-7, -2.5, 2.5, 7):
        f = freq * 2 ** (det / 1200)
        vib = 1 + 0.003 * np.sin(2 * np.pi * 5.3 * t + rng.random() * 6)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        for k in range(1, 12):
            sig += np.sin(k * ph) / k
    sig = fft_filter(sig, hi=cutoff + freq)
    env = np.clip(t / att, 0, 1) ** 1.5 * np.where(t < dur, 1, np.clip(1 - (t - dur) / rel, 0, 1))
    return sig * env * 0.008


def bass(freq, dur, vel=1.0):
    L = int(SR * (dur + 0.2)); t = np.arange(L) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t) + 0.12 * np.sin(6 * np.pi * freq * t)
    env = (1 - np.exp(-t * 300)) * np.exp(-t * 1.6) * np.where(t < dur, 1, np.clip(1 - (t - dur) / 0.08, 0, 1))
    return s * env * 0.20 * vel


def kick(vel=1.0):
    L = int(SR * 0.45); t = np.arange(L) / SR
    f = 48 + 110 * np.exp(-t * 32)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    s += fft_filter(rng.standard_normal(L), lo=1500, hi=6000) * np.exp(-t * 180) * 0.25
    return s * 0.55 * vel


def clap(vel=1.0):
    L = int(SR * 0.35); t = np.arange(L) / SR
    n = fft_filter(rng.standard_normal(L), lo=900, hi=3500)
    env = np.zeros(L)
    for off in (0, 0.011, 0.022):
        i = int(off * SR); env[i:] += np.exp(-(t[: L - i]) * (60 if off < 0.02 else 14))
    return n * env * 0.16 * vel


def hat(vel=1.0):
    L = int(SR * 0.07); t = np.arange(L) / SR
    return fft_filter(rng.standard_normal(L), lo=7000) * np.exp(-t * 70) * 0.07 * vel


def crash(vel=1.0):
    L = int(SR * 2.6); t = np.arange(L) / SR
    return fft_filter(rng.standard_normal(L), lo=3500) * np.exp(-t * 1.6) * (1 - np.exp(-t * 400)) * 0.10 * vel


def reverb(x, secs=2.2, wet=0.25):
    L = int(SR * secs); t = np.arange(L) / SR
    ir = fft_filter(rng.standard_normal(L) * np.exp(-t * 6.9 / secs), hi=6000); ir[: int(0.015 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    n = len(x) + L; nfft = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return (1 - wet) * x + wet * y


class Bus:
    def __init__(self): self.L = np.zeros(N); self.R = np.zeros(N)
    def add(self, sig, start, pan=0.0, gain=1.0):
        i = int(start * SR)
        if i >= N or i < 0: return
        j = min(N, i + len(sig)); s = sig[: j - i] * gain
        self.L[i:j] += s * np.cos((pan + 1) * np.pi / 4); self.R[i:j] += s * np.sin((pan + 1) * np.pi / 4)


keys, pads, drums, low, fx = Bus(), Bus(), Bus(), Bus(), Bus()

# ----------------------------------------------------------------- ARMONIA
CH = {  # basso, voicing piano, voicing archi
    'D':  ('D2', ['D4', 'F#4', 'A4', 'E5'], ['D3', 'A3', 'F#4', 'A4']),
    'A':  ('A1', ['C#4', 'E4', 'A4', 'B4'], ['A2', 'E3', 'C#4', 'E4']),
    'Bm': ('B1', ['D4', 'F#4', 'B4', 'C#5'], ['B2', 'F#3', 'D4', 'F#4']),
    'G':  ('G1', ['D4', 'G4', 'B4', 'A4'], ['G2', 'D3', 'B3', 'D4']),
}
# timeline (s): intro 0-4.2 | groove 4.2-21.6 | breakdown 21.6-30.6 | build 30.6-36.0 | finale 36.0-41.4
sections = [(0.0, 2.4, 'D', 'intro'), (2.4, 1.8, 'A', 'intro')]
t0 = 4.2
prog = ['D', 'A', 'Bm', 'G']
i = 0
while t0 < 21.6 - 1e-6:
    d = min(BAR, 21.6 - t0); sections.append((t0, d, prog[i % 4], 'groove')); t0 += d; i += 1
for c, d in [('Bm', BAR), ('G', BAR), ('D', BAR), ('A', 1.8)]:
    sections.append((t0, d, c, 'break')); t0 += d
sections += [(30.6, BAR, 'G', 'build'), (33.0, 3.0, 'A', 'build'), (36.0, 5.4, 'D', 'final')]

for start, dur, ch, part in sections:
    b, pv, sv = CH[ch]
    if part == 'intro':
        for k, n in enumerate(pv):
            keys.add(piano(hz(m(n)), dur, 0.65 + 0.05 * k), start + k * 0.04, -0.3 + 0.2 * k)
        for n in sv:
            pads.add(strings(hz(m(n)), dur, att=1.2, rel=0.6), start, 0, 1.3)
    elif part in ('groove', 'build'):
        order = [0, 2, 1, 3, 2, 1, 3, 2]
        for i in range(int(round(dur / (BEAT / 2)))):
            n = m(pv[order[i % 8]]) + (12 if i % 8 == 3 else 0)
            keys.add(piano(hz(n), BEAT * 0.45, 0.42 + (0.12 if i % 2 == 0 else 0), 1.2), start + i * BEAT / 2, -0.2 + 0.1 * (i % 4))
        for n in sv:
            pads.add(strings(hz(m(n)), dur, att=0.5, rel=0.5), start, 0, 0.9 if part == 'groove' else 1.2)
        for off, ln in [(0, .55), (0.9, .25), (1.2, .55), (2.1, .25)]:
            if off < dur:
                low.add(bass(hz(m(b)), min(ln, dur - off)), start + off)
    elif part == 'break':
        for i in range(4):
            keys.add(piano(hz(m(pv[[0, 2, 1, 3][i]])), BEAT * 0.9, 0.55), start + i * BEAT, 0.1 * i - 0.15)
        for n in sv:
            pads.add(strings(hz(m(n)), dur, att=0.9, rel=0.8, cutoff=1500), start, 0, 1.4)
        low.add(bass(hz(m(b)), dur * 0.9, 0.6), start)
    elif part == 'final':
        for k, n in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']):
            keys.add(piano(hz(m(n)), 4.6, 0.6, 1.2), start + k * 0.03, -0.4 + 0.16 * k)
            pads.add(strings(hz(m(n)), 4.2, att=0.25, rel=1.2, cutoff=3200), start, 0, 1.2)
        low.add(bass(hz(m('D1')), 4.0, 1.2), start)

motif = [  # 4 battute (D A Bm G), tempi relativi
    (0.0, 'F#5', .9), (0.9, 'E5', .3), (1.2, 'D5', .6), (1.8, 'A5', .6),
    (2.4, 'E5', .9), (3.3, 'C#5', .3), (3.6, 'E5', .6), (4.2, 'A5', .6),
    (4.8, 'F#5', .9), (5.7, 'E5', .3), (6.0, 'D5', .6), (6.6, 'C#5', .6),
    (7.2, 'D5', .6), (7.8, 'B4', .6), (8.4, 'D5', .6), (9.0, 'E5', .6),
]
mel = []
for rep, base in enumerate([4.2, 13.8]):
    for t, n, d in motif:
        if base + t < 21.3:
            mel.append((base + t, n if rep == 0 else n.replace('5', '6') if n in ('F#5', 'A5') and t in (0.0, 4.8) else n, d))
mel += [(30.6, 'B4', .6), (31.2, 'D5', .6), (31.8, 'G5', .6), (32.4, 'F#5', .6),
        (33.0, 'E5', .6), (33.6, 'A5', .6), (34.2, 'C#6', .6), (34.8, 'E6', 1.2), (36.0, 'D6', 3.0)]
for t, n, d in mel:
    keys.add(piano(hz(m(n)), d, 0.62, 1.3), t, 0.25)


# ----------------------------------------------------------------- BATTERIA
def groove_drums(a, b, intensity=1.0):
    t, i = a, 0
    while t < b - 1e-6:
        beat = i % 4
        if beat in (0, 2): drums.add(kick(intensity), t)
        if beat == 2 and (i // 4) % 2 == 1: drums.add(kick(0.6 * intensity), t + 0.45)
        if beat in (1, 3): drums.add(clap(intensity), t, 0.05)
        drums.add(hat(0.9 * intensity), t, 0.3); drums.add(hat(0.55 * intensity), t + 0.3, 0.3)
        t += BEAT; i += 1


groove_drums(4.2, 21.6)
groove_drums(30.6, 34.2, 0.9)
for j in range(24):  # rullante crescente
    drums.add(clap(0.25 + 0.75 * j / 24), 34.2 + j * (1.8 / 24), 0.1 * ((j % 2) * 2 - 1))
drums.add(kick(1.2), 36.0); drums.add(crash(1.0), 36.0, -0.2); drums.add(crash(0.8), 4.2, 0.2)
for tt in (37.2, 38.4, 39.6):
    drums.add(kick(0.6), tt)
t = 21.6
while t < 30.6:
    drums.add(hat(0.35), t, 0.3); t += BEAT


# ----------------------------------------------------------------- EFFETTI
def boom():
    L = int(SR * 2.0); t = np.arange(L) / SR
    f = 60 * np.exp(-t * 1.5) + 32
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2) + fft_filter(rng.standard_normal(L), hi=500) * np.exp(-t * 4) * .3) * 0.35


def riser(d):
    L = int(SR * d); t = np.arange(L) / SR
    return fft_filter(rng.standard_normal(L), lo=600, hi=6000) * (t / d) ** 2.4 * 0.10


def whoosh(d=0.7):
    L = int(SR * d); t = np.arange(L) / SR
    return fft_filter(rng.standard_normal(L), lo=300, hi=2600) * np.sin(np.pi * t / d) ** 2 * 0.12


def chime(f=1318.5, a=0.07):
    L = int(SR * 2.2); t = np.arange(L) / SR
    s = sum(w * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, w, d in ((1, 1, 2), (2.76, .35, 3.5), (5.4, .15, 6)))
    return s * (1 - np.exp(-t * 900)) * a


def tick(f=2600, a=0.05):
    L = int(SR * 0.05); t = np.arange(L) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 90) * a


for c in json.load(open(os.path.join(os.path.dirname(__file__), 'cues.json'))):
    k, t = c['type'], c['t'] / SPEED; p = c.get('pan', 0)   # cue sulla timeline interna -> tempo reale
    if k == 'boom': fx.add(boom(), t)
    elif k == 'riser': fx.add(riser(c.get('dur', 1)), t - c.get('dur', 1))
    elif k == 'whoosh': fx.add(whoosh(c.get('dur', .7)), t - c.get('dur', .7) * .6, p)
    elif k == 'chime': fx.add(chime(c.get('f', 1318.5), c.get('amp', .07)), t, p)
    elif k == 'ticks':
        n = c.get('n', 10)
        for j in range(n):
            u = j / n; fx.add(tick(2200 + 900 * u, 0.035), t + c.get('dur', 1) * (1 - (1 - u) ** 2), p)

# ----------------------------------------------------------------- MIX
mixL = reverb(keys.L, 2.0, .28) + reverb(pads.L, 2.6, .35) + low.L * 0.9 + reverb(drums.L, 1.2, .12) * 0.8 + reverb(fx.L, 1.8, .25) * 0.7
mixR = reverb(keys.R, 2.1, .28) + reverb(pads.R, 2.7, .35) + low.R * 0.9 + reverb(drums.R, 1.3, .12) * 0.8 + reverb(fx.R, 1.9, .25) * 0.7
t = np.arange(N) / SR
fade = np.clip((DUR - t) / 2.0, 0, 1) ** 1.3 * np.clip(t / 0.03, 0, 1)
mixL *= fade; mixR *= fade
pk = max(np.abs(mixL).max(), np.abs(mixR).max())
mixL = np.tanh(mixL / pk * 1.1) / np.tanh(1.1) * 0.9
mixR = np.tanh(mixR / pk * 1.1) / np.tanh(1.1) * 0.9
pcm = (np.stack([mixL, mixR], 1) * 32767).astype(np.int16)
# La musica non è più usata (l'utente aggiunge la propria): il file soundtrack.wav non viene scritto.

# ----------------------------------------------------------------- SOLO EFFETTI (senza musica)
# Per chi aggiunge una propria musica: tick, whoosh, chime e impatti sincronizzati, a -6 dBFS di picco.
N2 = int(SR * DUR_OUT); t2 = np.arange(N2) / SR
fade2 = np.clip((DUR_OUT - t2) / 1.5, 0, 1) ** 1.3 * np.clip(t2 / 0.03, 0, 1)
fl = reverb(fx.L, 1.8, .25)[:N2] * fade2; fr = reverb(fx.R, 1.9, .25)[:N2] * fade2
pk = max(np.abs(fl).max(), np.abs(fr).max())
fl = fl / pk * 0.5; fr = fr / pk * 0.5
pcm = (np.stack([fl, fr], 1) * 32767).astype(np.int16)
out2 = os.path.join(os.path.dirname(__file__), '..', 'audio', 'sfx_only.wav')
with wave.open(out2, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', out2)
