"""Taglio delle sole pause vere (soglia -50 dB) + velocita' leggermente aumentata nelle frasi lente."""
import json,numpy as np
from scipy.io import wavfile
F=30
a=wavfile.read('w/a48.wav')[1].astype(float)/32768;a=a.mean(1) if a.ndim>1 else a
h=480;r=20*np.log10(np.sqrt((a[:len(a)//h*h].reshape(-1,h)**2).mean(1))+1e-7)
shots=[4.8333,8.1,19.6333,26.6,35.4667,43.2333,48.9667,62.3333,69.5667,77.2667,83.9667,86.1667,86.2,96.9333,108.5333,112.9667,121.0333]
loud=r>-50
# elimina rumorini isolati (<60 ms) circondati da silenzio
runs=[];i=0
while i<len(loud):
    j=i
    while j<len(loud) and loud[j]==loud[i]: j+=1
    runs.append([loud[i],i,j]);i=j
for k in range(1,len(runs)-1):
    v,i,j=runs[k]
    if v and j-i<6 and runs[k-1][2]-runs[k-1][1]>12 and runs[k+1][2]-runs[k+1][1]>12: loud[i:j]=False
W=json.load(open('w/words.json'))
sil=[];i=0
while i<len(loud):
    j=i
    while j<len(loud) and loud[j]==loud[i]: j+=1
    if not loud[i] and j-i>=26: sil.append((i/100,j/100))
    i=j
PROT=[(16.2,16.86),(48.2,48.90)]           # code deboli: "tasche", "Anthropic"
def pause(level,minlen,after,before):
    q=r>level;o=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]==q[i]: j+=1
        if not q[i] and (j-i)/100>=minlen: o.append((i/100,j/100,i/100+after,j/100-before))
        i=j
    return o
P=[(A,B,A+.13,B-.09) for A,B in sil]+pause(-38,.46,.27,.12)
rem=[]
for A,B,x,y in P:
    for c in shots:
        if A<c<=x: x=c
        if y<=c<B: y=c
    for p,q in PROT:
        if x<q and y>p: x=max(x,q)
    if y-x>.05 and A>.05 and B<126.2: rem.append([x,y])
rem.sort();M=[]
for x,y in rem:
    if M and x<=M[-1][1]: M[-1][1]=max(M[-1][1],y)
    else: M.append([x,y])
t=.30;keep=[]
for x,y in M: keep.append([t,x]);t=y
keep.append([t,127.0]);keep=[k for k in keep if k[1]-k[0]>.35]
# suddivide a fine frase, cosi' la velocita' si adatta frase per frase
K=[]
for s0,e0 in keep:
    p=[s0]
    for u,v in zip(W,W[1:]):
        m=(u['e']+v['s'])/2
        if u['w'][-1] in '.,' and s0+1.2<m<e0-1.2 and m-p[-1]>1.2: p.append(m)
    p.append(e0);K+=[[x,y] for x,y in zip(p,p[1:])]
keep=K
def rate(s,e):
    c=sum(len(w['w']) for w in W if w['s']>=s-.1 and w['e']<=e+.15);d=sum(w['e']-w['s'] for w in W if w['s']>=s-.1 and w['e']<=e+.15);return c/max(d,.1)
off=0;cuts=[]
for s,e in keep:
    q=rate(s,e);sp=float(np.clip(1.055+(16.5-q)*.02,1.04,1.11))
    if s<4.3: sp=1.02          # hook: ritmo naturale
    if s>112: sp=min(sp,1.045)  # auguri: caldi, non affrettati
    if s>125.9: sp=1.0
    n=round((e-s)/sp*F);sp=(e-s)*F/n
    cuts.append(dict(s=round(s,4),e=round(e,4),dst=off,n=n,r=round(sp,5),q=round(q,1)));off+=n
HOLD=42
json.dump(dict(fps=F,cuts=cuts,body=off,hold=HOLD,total=off+HOLD,shots=shots),open('w/tl.json','w'))
if __name__=='__main__':
    for c in cuts: print(c)
    print(len(cuts),'durata',round(off/F,1),'+',HOLD/F)
