"""Build the edit decision list: remove dead air, speed up slow phrases.
Inputs: 16 kHz mono wav of the original take, words.json (whisper words, original times).
Output: edl.json [{o0,o1,n0,n1,speed}] where o* = original seconds, n* = edited seconds."""
import sys, json, re, wave
import numpy as np
from faster_whisper.vad import get_speech_timestamps, VadOptions

wav, words_path, out = sys.argv[1:4]
wf = wave.open(wav); a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
TOTAL = len(a) / 16000
ts = get_speech_timestamps(a, VadOptions(threshold=0.45, min_silence_duration_ms=120, speech_pad_ms=0, min_speech_duration_ms=80))
segs = [[t["start"] / 16000, t["end"] / 16000] for t in ts]
PRE, POST = 0.09, 0.13
segs = [[max(0, s - PRE), min(TOTAL, e + POST)] for s, e in segs]
# hand-placed cuts (look at the watch before "3.")
FORCE_GAP = [(81.62, 82.0)]
merged = []
for s, e in segs:
    if merged and s - merged[-1][1] < 0.06:
        merged[-1][1] = max(merged[-1][1], e)
    else:
        merged.append([s, e])
out_segs = []
for s, e in merged:
    for g0, g1 in FORCE_GAP:
        if s < g0 < e and s < g1 < e:
            out_segs.append([s, g0]); s = g1
        elif g0 <= s < g1:
            s = g1
        elif g0 < e <= g1:
            e = g0
    if e - s > 0.05:
        out_segs.append([s, e])
out_segs[0][0] = 0.0
out_segs[-1][1] = min(TOTAL, out_segs[-1][1] + 0.25)

# speaking rate per segment (syllables / s) -> speed factor for slow phrases only
W = json.load(open(words_path))
def syl(w):
    return max(1, len(re.findall(r"[aeiouàèéìòù]+", w.lower()))) if re.search(r"[a-zA-Zàèéìòù]", w) else 3
TARGET = 6.4
res = []
for s, e in out_segs:
    ws = [w for w in W if s <= (w["s"] + w["e"]) / 2 < e]
    n = sum(syl(w["w"]) for w in ws)
    rate = n / max(0.3, e - s)
    sp = float(np.clip(TARGET / rate, 1.0, 1.15)) if ws else 1.0
    res.append([s, e, sp, rate])
# smooth speeds a bit (avoid audible jumps between neighbouring phrases)
sp = np.array([r[2] for r in res])
sm = sp.copy()
for i in range(len(sp)):
    sm[i] = np.clip(0.6 * sp[i] + 0.2 * sp[max(0, i - 1)] + 0.2 * sp[min(len(sp) - 1, i + 1)], 1.0, 1.15)
edl = []; n = 0.0
for (s, e, _, rate), v in zip(res, sm):
    v = round(float(v), 3)
    d = (e - s) / v
    edl.append(dict(o0=round(s, 3), o1=round(e, 3), n0=round(n, 4), n1=round(n + d, 4), speed=v, rate=round(rate, 2)))
    n += d
json.dump(edl, open(out, "w"), indent=1)
print("segments", len(edl), "orig", round(TOTAL, 2), "-> edited", round(n, 2))
for x in edl: print(f"{x['o0']:7.2f}-{x['o1']:7.2f}  x{x['speed']:.2f} (rate {x['rate']})")
