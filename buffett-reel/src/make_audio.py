"""
Colonna sonora ORIGINALE del Reel (composta e sintetizzata qui, nessun campione esterno):
nessun problema di copyright / Content ID.

Struttura (72 BPM, 4/4 -> 1 battuta = 3.333 s, 6 battute = 20 s):
  bt1 0.0-3.3   Am(add9)  pianoforte solo, note sparse         (apertura)
  bt2 3.3-6.7   Fmaj7     arpeggio + pad leggero                (impatto)
  bt3 6.7-10.0  C/E       arpeggio + archi                      (filosofia)
  bt4 10.0-13.3 G6        intensità crescente                   (filosofia/eredità)
  bt5 13.3-16.7 F -> Fm6  crescendo emotivo, colore agrodolce   (eredità)
  bt6 16.7-20   Csus2->C  risoluzione luminosa, chiusura dolce  (finale)
Effetti: boom di apertura, riser, "chime" sulle citazioni, tick sui numeri, whoosh.
"""
import numpy as np, wave, json, os

SR = 48000
DUR = 19.8
N = int(SR * DUR)
rng = np.random.default_rng(7)
BEAT = 60 / 72
BAR = 4 * BEAT


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def note_names(s):
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    out = []
    for tok in s.split():
        n = names[tok[0]]
        i = 1
        while i < len(tok) and tok[i] in '#b':
            n += 1 if tok[i] == '#' else -1
            i += 1
        out.append(12 * (int(tok[i:]) + 1) + n)
    return out


def piano(freq, dur, vel=0.6):
    """Pianoforte additivo: parziali leggermente inarmoniche, decay dipendente
    dalla frequenza, attacco di martelletto, doppia corda leggermente scordata."""
    L = int(SR * (dur + 2.5))
    t = np.arange(L) / SR
    B = 0.00012
    sig = np.zeros(L)
    for k in range(1, 14):
        fk = freq * k * np.sqrt(1 + B * k * k)
        if fk > SR / 2.2:
            break
        amp = (1.0 / k ** 1.25) * (0.55 + 0.45 * vel) ** (k * 0.35)
        dec = 0.9 + 2.2 * k * (freq / 440) ** 0.5
        for det in (-0.9, 0.9):
            sig += amp * np.exp(-t * dec * 0.55) * np.sin(2 * np.pi * (fk + det * 0.12 * k) * t + rng.random() * 6.28)
    # corpo + martelletto
    sig *= (1 - np.exp(-t * 400))
    hammer = rng.standard_normal(L) * np.exp(-t * 90) * 0.04
    sig += lowpass(hammer, 3000)
    # rilascio tasto
    rel = np.clip(1 - (t - dur) / 0.6, 0, 1)
    sig *= np.where(t < dur, 1, rel)
    return sig * vel * 0.18


def lowpass(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))


def highpass(x, fc):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))


def strings(freq, dur, att=1.2, rel=1.5):
    """Archi/pad: saw detunate filtrate, attacco lento, leggero vibrato."""
    L = int(SR * (dur + rel))
    t = np.arange(L) / SR
    sig = np.zeros(L)
    for det in (-6, -2, 2, 6):
        f = freq * 2 ** (det / 1200)
        vib = 1 + 0.0025 * np.sin(2 * np.pi * 5.1 * t + rng.random() * 6)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        saw = np.zeros(L)
        for k in range(1, 12):
            saw += np.sin(k * ph) / k
        sig += saw
    sig = lowpass(sig, 1800 + freq)
    env = np.clip(t / att, 0, 1) ** 2
    env *= np.where(t < dur, 1, np.clip(1 - (t - dur) / rel, 0, 1))
    return sig * env * 0.010


def add(buf, sig, start):
    i = int(start * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def reverb(x, secs=3.2, wet=0.35):
    L = int(SR * secs)
    t = np.arange(L) / SR
    ir = rng.standard_normal(L) * np.exp(-t * 6.9 / secs)
    ir = lowpass(ir, 5000)
    ir[: int(0.02 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    n = len(x) + L
    nfft = 1 << (n - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return (1 - wet) * x + wet * y * 1.0


# ---------------------------------------------------------------- MUSICA
music_L = np.zeros(N)
music_R = np.zeros(N)

chords = [
    # (start_bar, bass, voicing arpeggio, pad)
    (0, 'A2', 'A3 E4 B4 C5', 'A3 C4 E4'),
    (1, 'F2', 'F3 C4 E4 A4', 'F3 A3 C4 E4'),
    (2, 'E2', 'C4 G4 E4 G4', 'C4 E4 G4'),
    (3, 'G2', 'G3 D4 E4 B4', 'G3 B3 D4 E4'),
    (4, 'F2', 'F3 C4 A4 C5', 'F3 A3 C4'),
    (5, 'C2', 'C4 G4 D5 E5', 'C4 E4 G4 D5'),
]


def pan(sig, p):
    return sig * np.cos((p + 1) * np.pi / 4), sig * np.sin((p + 1) * np.pi / 4)


def place(sig, start, p=0.0):
    l, r = pan(sig, p)
    add(music_L, l, start)
    add(music_R, r, start)


# bt1: pianoforte solo, note lunghe e respirate
b0 = 0.15
place(piano(midi(note_names('A2')[0]), 3.0, 0.55), b0, -0.2)
place(piano(midi(note_names('E4')[0]), 1.5, 0.45), b0 + BEAT * 1.0, 0.1)
place(piano(midi(note_names('C5')[0]), 1.5, 0.5), b0 + BEAT * 2.0, 0.2)
place(piano(midi(note_names('B4')[0]), 1.2, 0.42), b0 + BEAT * 3.0, 0.15)

# melodia (mano destra) - frase semplice e cantabile
melody = [
    # (tempo in battute, nota, durata in beat, velocity)
    (1.0, 'A4', 1.5, 0.55), (1.375, 'C5', 0.5, 0.5), (1.5, 'E5', 2.0, 0.6),
    (2.0, 'G5', 1.5, 0.6), (2.375, 'E5', 0.5, 0.5), (2.5, 'D5', 1.0, 0.55), (2.75, 'C5', 1.0, 0.5),
    (3.0, 'B4', 1.5, 0.6), (3.375, 'D5', 0.5, 0.55), (3.5, 'G5', 2.0, 0.65),
    (4.0, 'A5', 2.0, 0.7), (4.5, 'C6', 1.0, 0.7), (4.75, 'Ab5', 1.0, 0.62),
    (5.0, 'G5', 2.0, 0.6), (5.5, 'E5', 1.0, 0.5), (5.75, 'C5', 4.0, 0.45),
]
for bar, n, d, v in melody:
    place(piano(midi(note_names(n)[0]), d * BEAT, v), bar * BAR, 0.15)

for bar, bass, arp, pad in chords:
    t0 = bar * BAR
    if bar >= 1:
        place(piano(midi(note_names(bass)[0]), BAR, 0.5), t0, -0.3)
        notes = note_names(arp)
        # bt5: Fm6 nella seconda metà (Ab), colore agrodolce
        for i in range(8):
            if bar == 5 and i >= 6:
                break
            n = notes[i % 4]
            if bar == 4 and i >= 4 and n == note_names('A4')[0]:
                n -= 1
            vel = 0.30 + 0.05 * bar + (0.06 if i % 4 == 0 else 0)
            place(piano(midi(n), BEAT * 0.9, vel), t0 + i * BEAT / 2, -0.1 + 0.08 * (i % 4))
    # pad archi da bt2, crescendo
    if bar >= 1:
        gain = [0, 0.5, 0.8, 1.1, 1.5, 1.2][bar]
        for k, n in enumerate(note_names(pad)):
            nn = n - 1 if (bar == 4 and n == note_names('A3')[0]) else n
            sig = strings(midi(nn), BAR * (0.5 if bar == 4 and nn != n else 1.0), att=1.4, rel=1.6) * gain
            place(sig, t0 + (BAR * 0.5 if bar == 4 and nn != n else 0), -0.5 + k * 0.33)
            if bar == 4 and n == note_names('A3')[0]:
                place(strings(midi(n), BAR * 0.5, att=1.0, rel=0.8) * gain, t0, -0.5 + k * 0.33)
    if bar >= 3:  # violoncello / contrabbasso
        place(strings(midi(note_names(bass)[0]), BAR * 0.95, att=0.8) * (0.9 + 0.3 * (bar - 3)), t0, 0)

# accordo finale sostenuto C maggiore (archi alti) che svanisce
for k, n in enumerate(note_names('G4 C5 E5')):
    place(strings(midi(n), 2.4, att=1.6, rel=1.5) * 0.9, 5 * BAR + 0.3, -0.3 + 0.3 * k)

music_L = reverb(music_L, 3.4, 0.38)
music_R = reverb(music_R, 3.6, 0.38)

# ---------------------------------------------------------------- SFX
sfx_L = np.zeros(N)
sfx_R = np.zeros(N)


def sfx_add(sig, start, p=0.0):
    l, r = pan(sig, p)
    add(sfx_L, l, start)
    add(sfx_R, r, start)


def boom(t):
    L = int(SR * 3)
    tt = np.arange(L) / SR
    f = 55 * np.exp(-tt * 1.2) + 30
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.4) * (1 - np.exp(-tt * 60))
    s += lowpass(rng.standard_normal(L), 400) * np.exp(-tt * 2.5) * 0.25
    return s * 0.16


def riser(dur):
    L = int(SR * dur)
    tt = np.arange(L) / SR
    n = rng.standard_normal(L)
    s = highpass(lowpass(n, 2500), 500) * (tt / dur) ** 2.2
    s *= np.clip((dur - tt) / 0.05, 0, 1)
    return s * 0.05


def whoosh(dur=0.9):
    L = int(SR * dur)
    tt = np.arange(L) / SR
    env = np.sin(np.pi * np.clip(tt / dur, 0, 1)) ** 2
    s = highpass(lowpass(rng.standard_normal(L), 1800), 250) * env
    return s * 0.06


def chime(freq=1046.5, amp=0.08):
    L = int(SR * 3)
    tt = np.arange(L) / SR
    s = np.zeros(L)
    for ratio, a, d in ((1, 1, 1.6), (2.76, 0.4, 3.0), (5.4, 0.2, 5.0), (8.9, 0.08, 7.0)):
        s += a * np.sin(2 * np.pi * freq * ratio * tt) * np.exp(-tt * d)
    return s * (1 - np.exp(-tt * 800)) * amp


def tick(amp=0.05, f=2400):
    L = int(SR * 0.08)
    tt = np.arange(L) / SR
    return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 70) * amp


cues = json.load(open(os.path.join(os.path.dirname(__file__), 'cues.json')))
for c in cues:
    k, t = c['type'], c['t']
    if k == 'boom':
        sfx_add(boom(t), t)
    elif k == 'riser':
        d = c.get('dur', 1.0)
        sfx_add(riser(d), t - d)
    elif k == 'whoosh':
        sfx_add(whoosh(c.get('dur', 0.9)), t - c.get('dur', 0.9) * 0.5, c.get('pan', 0))
    elif k == 'chime':
        sfx_add(chime(c.get('f', 1046.5), c.get('amp', 0.07)), t, c.get('pan', 0))
    elif k == 'tick':
        sfx_add(tick(c.get('amp', 0.04), c.get('f', 2400)), t, c.get('pan', 0))

sfx_L = reverb(sfx_L, 2.5, 0.3) * 0.6
sfx_R = reverb(sfx_R, 2.7, 0.3) * 0.6

# ---------------------------------------------------------------- MIX
tt = np.arange(N) / SR
fade = np.clip((DUR - tt) / 2.2, 0, 1) ** 1.5      # chiusura dolce
fadein = np.clip(tt / 0.05, 0, 1)
L = (music_L + sfx_L) * fade * fadein
R = (music_R + sfx_R) * fade * fadein
peak = max(np.abs(L).max(), np.abs(R).max())
g = 0.89 / peak
# leggera compressione morbida
L = np.tanh(L * g * 0.7) / np.tanh(0.7)
R = np.tanh(R * g * 0.7) / np.tanh(0.7)
L *= 0.9; R *= 0.9
pcm = (np.stack([L, R], 1) * 32767).astype(np.int16)
out = os.path.join(os.path.dirname(__file__), '..', 'audio', 'soundtrack.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', out)
