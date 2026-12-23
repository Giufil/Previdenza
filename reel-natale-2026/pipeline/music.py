import mido,subprocess
from mido import Message as Ms,MidiFile,MidiTrack,MetaMessage
from prep import mp
fin=mp(108.5333)/30; bar=fin/40; bpm=240/bar; TPB=480;B=TPB*4
ev={}
def n(ch,p,t,d,v): ev.setdefault(ch,[]).extend([(int(t*B),'note_on',p,v),(int((t+d)*B)-4,'note_off',p,0)])
Am,F,C,G,Dm,Em=[57,60,64],[53,57,60],[48,55,64],[55,59,62],[50,57,65],[52,59,67]
bs={id(Am):45,id(F):41,id(C):36,id(G):43,id(Dm):38,id(Em):40}
prog=[Am,F,C,G]*2+[Am,F,Dm,Em]*2+[Am,F,C,G]*1+[Dm,Am,F,Em]*3+[Am,F,C,G]*3
prog=prog[:40]
end=[C,G,Am,F,C,F,C,C]
for b,c in enumerate(prog+end):
    last=b>=46; warm=b>=40; dark=20<=b<28
    if b==47: break
    L=2.2 if last else 1
    n(1,bs[id(c)],b,L,50); 
    for p in c: n(0,p+(0 if p>50 else 12),b,L,46 if not warm else 56)
    if warm: n(4,c[0]+12,b,L,40);n(4,c[2]+12,b,L,36)
    if last:
        for k,p in enumerate([60,64,67,72,76,79,84]): n(2,p,b+k*.05,1.6,58-k*3); n(3,p+12,b+.02+k*.05,1.6,40)
        continue
    # pianoforte: ostinato di crome
    a=[c[0]+12,c[1]+12,c[2]+12,c[1]+12,c[2]+12,c[1]+12,c[0]+24,c[2]+12]
    if b>0 or 1:
        for k,p in enumerate(a):
            if dark and k%2: continue
            n(2,p,b+k/8,.2,(54 if k%4==0 else 42)+(4 if warm else 0))
    # celesta/glockenspiel: motivo natalizio discreto
    if (b%4 in(0,2) and not dark) or warm:
        m=[(0,c[2]+24),(.375,c[1]+24),(.5,c[2]+24),(.75,c[0]+36)]
        for t,p in m: n(3,p,b+t,.24,38 if not warm else 46)
    # ritmo
    if 3<=b<46:
        n(9,36,b,.1,62 if not warm else 46); 
        if not warm: n(9,36,b+.625,.1,46)
        if b>=5 and not dark: n(9,37,b+.5,.1,30)
        for k in range(8): n(9,70 if not warm else 82,b+k/8,.05,34 if k%2 else 22)
    if warm or b<3:
        for k in range(4): n(9,83,b+k/4,.1,26)   # sonagli
    if b in(4,12,20,28,40): n(9,49,b,.5,34)
m=MidiFile(ticks_per_beat=TPB)
t0=MidiTrack();m.tracks.append(t0);t0.append(MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
prg={0:48,1:43,2:0,3:8,4:49};vol={0:66,1:80,2:92,3:62,4:60,9:78};rv={0:90,1:40,2:70,3:100,4:100,9:50};pan={2:56,3:84,4:40}
for ch,e in ev.items():
    t=MidiTrack();m.tracks.append(t)
    if ch!=9: t.append(Ms('program_change',channel=ch,program=prg[ch]))
    for c,v in((7,vol[ch]),(91,rv[ch]),(10,pan.get(ch,64))): t.append(Ms('control_change',channel=ch,control=c,value=v))
    last=0
    for tk,ty,p,v in sorted(e,key=lambda x:(x[0],x[1]=='note_on')): t.append(Ms(ty,channel=ch,note=p,velocity=v,time=tk-last));last=tk
m.save('w/m.mid')
subprocess.run('fluidsynth -ni -g 0.7 -r 48000 -R 1 -C 1 -F w/music.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 w/m.mid',shell=True,capture_output=True)
print('bpm',round(bpm,1))
