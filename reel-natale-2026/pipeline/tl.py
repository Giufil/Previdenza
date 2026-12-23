import json,re,subprocess
F=30
out=subprocess.run("ffmpeg -hide_banner -i w/a48.wav -af silencedetect=n=-32dB:d=0.2 -f null -",shell=True,capture_output=True,text=True).stderr
S=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",out)];E_=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",out)]
shots=[4.8333,8.1,19.6333,26.6,35.4667,43.2333,48.9667,62.3333,69.5667,77.2667,83.9667,86.1667,86.2,96.9333,108.5333,112.9667,121.0333]
keep=[];cur=None;end=3811
t=0.0
for a,b in zip(S,E_):
    A=a+.09;B=b-.07
    for c in shots:              # non lasciare fotogrammi dell'inquadratura vicina
        if a<c<=A: A=c
        if B<=c<b: B=c
        if a<c<b and c>A: B=max(B,c)
    if a<.05: t=B; continue
    if b>126: break              # non toccare la pausa prima di "Buon Natale"
    if B-A>.07: keep.append((round(t*F),round(A*F))); t=B
keep.append((round(t*F),end))
keep=[k for k in keep if k[1]-k[0]>=10]
off=0;cuts=[]
for a,b in keep: cuts.append(dict(src=a,dst=off,n=b-a)); off+=b-a
HOLD=36
json.dump(dict(fps=F,cuts=cuts,body=off,hold=HOLD,total=off+HOLD,shots=[round(s*F) for s in shots]),open('w/tl.json','w'))
print(len(cuts),off/F,(off+HOLD)/F,'rimossi',round(3812/F-off/F,1)); print(cuts)
