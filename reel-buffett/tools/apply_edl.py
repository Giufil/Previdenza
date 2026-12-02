"""Render the edited talking-head video (HDR HLG -> SDR BT.709 tone-mapped) and the edited voice from edl.json.
Every segment is quantised to whole frames; the audio tempo of each segment is derived from that exact
length so picture and voice stay frame-accurate. Rewrites n0/n1 in edl.json accordingly.
usage: apply_edl.py source.mp4 edl.json out_video.mp4 out_voice.wav"""
import sys, json, subprocess
src, edl_p, ov, oa = sys.argv[1:5]
FPS = 30
edl = json.load(open(edl_p))
TM = "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
fv, fa = [], []
n0 = 0
for i, s in enumerate(edl):
    frames = max(1, round((s["o1"] - s["o0"]) / s["speed"] * FPS))
    dur = frames / FPS
    sp = (s["o1"] - s["o0"]) / dur
    s.update(n0=round(n0 / FPS, 5), n1=round((n0 + frames) / FPS, 5), speed=round(sp, 5), frames=frames)
    n0 += frames
    fv.append(f"[v{i}]trim=start={s['o0']}:end={s['o1']},setpts=(PTS-STARTPTS)/{sp},fps={FPS}:start_time=0,tpad=stop_mode=clone:stop=3,trim=end_frame={frames},setpts=PTS-STARTPTS[cv{i}]")
    nsamp = round(dur * 48000)
    fa.append(f"[a{i}]atrim=start={s['o0']}:end={s['o1']},asetpts=PTS-STARTPTS,atempo={sp},apad,atrim=end_sample={nsamp},afade=t=in:d=0.012,afade=t=out:st={dur - 0.015:.4f}:d=0.015[ca{i}]")
n = len(edl)
gv = f"[0:v]{TM},split={n}" + "".join(f"[v{i}]" for i in range(n)) + ";" + ";".join(fv) + ";" + "".join(f"[cv{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[vout]"
ga = f"[0:a]aresample=48000,asplit={n}" + "".join(f"[a{i}]" for i in range(n)) + ";" + ";".join(fa) + ";" + "".join(f"[ca{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1[aout]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", ga, "-map", "[aout]", "-ac", "2", "-ar", "48000", oa], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", gv, "-map", "[vout]", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-g", "15",
                "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-an", ov], check=True)
json.dump(edl, open(edl_p, "w"), indent=1)
print("done", n0, "frames =", n0 / FPS, "s")
