"""Taglio delle sole pause vere (soglia -50 dB) ; velocita' originale."""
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
off=0;cuts=[]
for s,e in keep:
    n=int((e-s)*F+1e-6)                      # velocita' originale: nessuno stiramento
    cuts.append(dict(s=round(s,4),e=round(s+n/F,4),dst=off,n=n,r=1.0));off+=n
HOLD=42
json.dump(dict(fps=F,cuts=cuts,body=off,hold=HOLD,total=off+HOLD,shots=shots),open('w/tl.json','w'))
if __name__=='__main__':
    for c in cuts: print(c)
    print(len(cuts),'durata',round(off/F,1),'+',HOLD/F)
