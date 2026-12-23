import json,subprocess,numpy as np
from scipy.io import wavfile
from scipy import signal as sg
SR=48000;rng=np.random.default_rng(7)
J=json.load(open('rem/src/project.json'));T=J['tl'];Z=json.load(open('rem/src/scenes.json'));sc,mk=Z['sc'],Z['mk']
N=int(T['total']/30*SR)
# ---- voce: tagli con dissolvenza incrociata breve
raw=wavfile.read('w/a48.wav')[1].astype(np.float32)/32768
raw=raw.mean(1) if raw.ndim>1 else raw
v=np.zeros(N+SR,np.float32);x=int(.010*SR)
for c in T['cuts']:
    a=int(c['src']/30*SR);n=int(c['n']/30*SR);s=raw[max(0,a-x//2):a+n+x//2].copy();w=np.ones(len(s));w[:x]=np.sin(np.linspace(0,np.pi/2,x))**2;w[-x:]=np.cos(np.linspace(0,np.pi/2,x))**2
    o=max(0,int(c['dst']/30*SR)-(x//2 if a else 0));v[o:o+len(s)]+=s*w
wavfile.write('w/v0.wav',SR,v[:N])
subprocess.run("ffmpeg -v error -y -i w/v0.wav -af highpass=f=75,afftdn=nr=8:nf=-48,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3500:t=q:w=1.2:g=2,deesser=i=0.25,acompressor=threshold=-20dB:ratio=2.8:attack=8:release=120:makeup=2,loudnorm=I=-15:TP=-2:LRA=6 -ar 48000 -c:a pcm_f32le w/voice.wav",shell=True,check=True)
voice=wavfile.read('w/voice.wav')[1];voice=np.pad(voice,(0,max(0,N-len(voice))))[:N]
# ---- effetti sintetizzati
t=lambda d:np.arange(int(d*SR))/SR
def env(d,a,p=3): q=t(d);return np.minimum(q/a,1)*np.exp(-p*np.maximum(q-a,0)/d*2)
def bp(s,lo,hi): return sg.sosfilt(sg.butter(2,[lo,hi],'band',fs=SR,output='sos'),s)
def whoosh(d=.55,up=True):
    n=rng.standard_normal(int(d*SR));q=np.linspace(0,1,len(n));o=np.zeros(len(n))
    for i,(l,h) in enumerate([(250,700),(700,1800),(1800,4200),(4200,9000)]):
        c=(i+.5)/4*.8+.1;c=c if up else 1-c;o+=bp(n,l,h)*np.exp(-((q-c)/.22)**2)*(1.1-.18*i)
    return o*np.sin(np.pi*q)**1.2*.55
def pop(f=620): q=t(.13);return np.sin(2*np.pi*(f*q+f*1.1*q**2*3))*np.exp(-q*38)*.55
def click(): q=t(.04);return (np.sin(2*np.pi*2400*q)+.5*rng.standard_normal(len(q)))*np.exp(-q*190)*.35
def tick(n=9,d=.45,f0=1500,f1=2300):
    o=np.zeros(int((d+.1)*SR))
    for i in range(n):
        q=t(.03);s=np.sin(2*np.pi*(f0+(f1-f0)*i/n)*q)*np.exp(-q*150)*.22;a=int((i/n)**.8*d*SR);o[a:a+len(s)]+=s
    return o
def impact(g=1.): q=t(1.1);return g*(np.sin(2*np.pi*(44*q+34*(1-np.exp(-q*16))/16*3))*np.exp(-q*5.5)*.9+bp(rng.standard_normal(len(q)),80,900)*np.exp(-q*22)*.7)
def down(d=.95): q=t(d);ph=2*np.pi*np.cumsum(720*np.exp(-q*1.9)+90)/SR;return (np.sin(ph)+.35*np.sin(2*ph)+.2*np.sign(np.sin(ph/2)))*np.sin(np.pi*q/d)**.7*.20
def up(d=.8): q=t(d);ph=2*np.pi*np.cumsum(260*np.exp(q*1.5))/SR;return (np.sin(ph)+.3*np.sin(2*ph))*np.sin(np.pi*q/d)**.8*.16
def bells(ps=(84,88,91,96),gap=.08):
    o=np.zeros(int(2.4*SR))
    for i,p in enumerate(ps):
        q=t(1.7);f=440*2**((p-69)/12);s=sum(a*np.sin(2*np.pi*f*m*q)*np.exp(-q*k) for m,a,k in[(1,.5,3),(2.76,.22,5),(5.4,.1,9)]);a=int(i*gap*SR);o[a:a+len(s)]+=s*.22
    return o
def coal():
    o=np.zeros(int(1.5*SR))
    for i in range(30):
        q=t(.16);s=(bp(rng.standard_normal(len(q)),110,1500)*np.exp(-q*32)+.6*np.sin(2*np.pi*rng.uniform(75,150)*q)*np.exp(-q*28))*rng.uniform(.3,.8);a=int((.36+i*.03+rng.uniform(0,.03))*SR);
        o[a:a+len(s)]+=s
    return o*.75
def paper(): q=t(.35);return bp(rng.standard_normal(len(q)),2500,9000)*(np.abs(np.sin(2*np.pi*9*q))**.6)*np.sin(np.pi*q/.35)*.28
fx=np.zeros((N+3*SR,2),np.float32)
def add(fr,s,g=1.,pan=0.):
    a=max(0,int(fr/30*SR));fx[a:a+len(s),0]+=s*g*np.sqrt((1-pan)/2)*1.41;fx[a:a+len(s),1]+=s*g*np.sqrt((1+pan)/2)*1.41
S=lambda k:sc[k][0]
add(2,paper());add(mk['carbone']-8,coal(),.9);add(mk['y2026']-10,whoosh(.45),.7);add(mk['y2026']+4,impact(1.1))
for i in range(4): add(S('teaser')+12+i*7,pop(520+70*i),.7,(-.3,.3)[i%2])
full=['map','brent','infl','ecb','bond','spx','ipo','huang','chips','nvda','sox','gold','btc','recap']
for k in full:
    add(S(k)-5,whoosh(),.62,-.2)
    if sc[k][1] not in [sc[j][0] for j in full]: add(sc[k][1]-9,whoosh(.42,False),.42,.2)
add(S('map')+46,pop(),.7);add(S('map')+40,impact(.45))
add(S('brent')+8,up(1.5),.75);add(mk['petr']-22,tick(),.8);add(mk['petr']-8,impact(.45))
add(S('infl')+16,tick(12,.7),.7);add(S('infl')+26,impact(.65))
for i,k in enumerate(['tre1','tre2','tre3']): add(mk[k]+3,pop(500+130*i),.95);add(mk[k],click(),.8)
add(mk['s75'],impact(.8));add(mk['s75'],tick(7,.3),.7)
add(S('bond')+22,up(.7),.5,-.4);add(S('bond')+30,down(.9),.7,.4);add(S('bond')+36,impact(.5))
add(S('mutuo')+4,pop(),.6);add(S('mutuo')+20,tick(10,.6),.6);add(S('mutuo')+42,click(),1.3)
add(mk['rec']-14,up(.7),.5);add(mk['corr']-4,down(),.7);add(mk['rec']+34,impact(.5));add(mk['rec']+34,tick(),.6)
add(S('ipo')+4,impact(.6));add(S('ipo')+30,impact(.6));add(S('ipo')+12,tick(6,.35),.7);add(S('ipo')+38,tick(6,.35),.7)
add(S('huang')+6,click(),1);add(mk['jensen']-4,pop(380),.7);add(S('tag')+4,pop(380),.5)
add(S('chips')+12,pop(420),.6,-.3);add(S('chips')+22,pop(420),.6,.3);add(S('chips')+64,impact(.6))
add(S('nvda')+55,down(1.3),.8);add(mk['cinquanta']-4,impact(1.));
add(S('sox')+34,whoosh(.35),.35);add(S('sox')+44,up(1.),.6);add(mk['quaranta']-6,impact(.6));add(mk['quaranta']-6,tick(),.7)
add(S('gold')+50,whoosh(.35),.35);add(S('gold')+66,down(1.2),.65);add(mk['oro15']-4,impact(.6))
add(S('btc')+16,down(1.6),.8);add(mk['dimezz']-4,impact(1.))
for i in range(7): add(S('recap')+6+i*3,click(),.8,(i-3)/6);
add(S('div')+2,pop(),.6)
for i in range(6): add(S('div')+5+i*3,click(),.5)
add(S('fin')-10,whoosh(.8),.6);add(S('fin'),bells((72,76,79,84,88),.09),.8)
add(mk['piano']-2,bells((79,84,88),.06),.7);add(mk['piano']-2,pop(),.6);add(mk['buon']-6,bells((84,88,91,96,100),.07),.9)
fx=fx[:N]
# ---- musica con ducking guidato dalla voce
m=wavfile.read('w/music.wav')[1].astype(np.float32);m/=np.abs(m).max();m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N]
m=sg.sosfilt(sg.butter(2,70,'high',fs=SR,output='sos'),m,axis=0)
notch=sg.iirpeak(2200,.9,fs=SR);m=m-.30*sg.lfilter(*notch,m,axis=0)
e=np.sqrt(sg.lfilter([1-np.exp(-1/(.03*SR))],[1,-np.exp(-1/(.03*SR))],voice**2));on=(e>.02).astype(np.float32)
b=1-np.exp(-1/(.18*SR));duck=sg.filtfilt([b],[1,b-1],on);duck=np.clip(duck,0,1)
rms=lambda z:np.sqrt((z**2).mean());m*=10**(-17/20)/rms(m)*.5
gm=1-duck*.58;q=np.arange(N)/SR;gm*=np.interp(q,[0,.25,N/SR-1.1,N/SR],[.5,1,1,0])
mus=m*gm[:,None]
mix=voice[:,None]*np.ones(2)+mus+fx*.42
wavfile.write('w/mix0.wav',SR,mix.astype(np.float32))
for n,z in dict(voice=voice,mus=mus,fx=fx*.42).items(): wavfile.write(f'w/st_{n}.wav',SR,z.astype(np.float32))
subprocess.run("ffmpeg -v error -y -i w/mix0.wav -af alimiter=limit=0.84:attack=3:release=60:level=0,loudnorm=I=-14:TP=-1.2:LRA=8,aresample=48000 -c:a pcm_s16le w/mix.wav",shell=True,check=True)
db=lambda z:round(20*np.log10(rms(z)+1e-9),1);k=duck>.6
print('voce',db(voice[k]),'musica sotto voce',db(mus[k]),'fx picco',round(float(np.abs(fx*.42).max()),2))
