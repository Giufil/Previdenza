import json,subprocess,numpy as np
from scipy.io import wavfile
from scipy import signal as sg
SR=48000;rng=np.random.default_rng(7)
J=json.load(open('rem/src/project.json'));T=J['tl'];Z=json.load(open('rem/src/scenes.json'));sc,mk=Z['sc'],Z['mk']
N=int(T['total']/30*SR)
# ---- voce: catena leggera (voce.py), tagli con dissolvenza breve, tempo originale
import voce as _v
raw=wavfile.read('w/voce_pulita.wav')[1].astype(np.float32);v=np.zeros(N+SR,np.float32);x=int(.014*SR)
for c in T['cuts']:
    a=round(c['s']*SR);n=round(c['n']/30*SR);o=round(c['dst']/30*SR);s=raw[a-x//2:a+n+x//2].copy();w=np.ones(len(s));w[:x]=np.sin(np.linspace(0,np.pi/2,x))**2;w[-x:]=np.cos(np.linspace(0,np.pi/2,x))**2;s=s*w
    d=o-x//2
    if d<0: s=s[-d:];d=0
    v[d:d+len(s)]+=s
voice=v[:N]
def lufs(z):
    wavfile.write('w/_l.wav',SR,z.astype(np.float32));r=subprocess.run('ffmpeg -hide_banner -nostats -i w/_l.wav -af ebur128=framelog=quiet -f null -'.split(),capture_output=True,text=True).stderr
    return float(r.split('I:')[-1].split('LUFS')[0])
voice=voice*10**((-15-3.0-lufs(voice))/20)      # mono; in stereo vale +3 LU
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
def marker(): q=t(.22);return bp(rng.standard_normal(len(q)),1800,6000)*np.sin(np.pi*q/.22)**.7*.16
full=['map','brent','infl','ecb','bond','spx','ipo','huang','nvda','sox','gold','btc','recap']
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
for k in ['huang','rel','chipn']:
    f0=S('huang')+6 if k=='huang' else mk[k];add(f0-3,paper(),1.5);add(f0+5,impact(.7))
for k in ['jensen','scand','rela','sosp','intel','ill','cina','chipw']: add(mk[k],marker(),.8)
add(S('nvda')+55,down(1.3),.8);add(mk['cinquanta']-4,impact(1.));
add(S('sox')+34,whoosh(.35),.35);add(S('sox')+44,up(1.),.6);add(mk['quaranta']-6,impact(.6));add(mk['quaranta']-6,tick(),.7)
add(S('gold')+50,whoosh(.35),.35);add(S('gold')+66,down(1.2),.65);add(mk['oro15']-4,impact(.6))
add(S('btc')+16,down(1.6),.8);add(mk['dimezz']-4,impact(1.))
for i in range(7): add(S('recap')+6+i*3,click(),.8,(i-3)/6);
add(S('div')+2,pop(),.6)
for i in range(6): add(S('div')+5+i*3,click(),.5)
add(S('fin')-10,whoosh(.8),.6);
add(mk['piano']-2,pop(),.6)
fx=fx[:N]
rms=lambda z:np.sqrt((z**2).mean());mus=0
fx=sg.sosfilt(sg.butter(2,170,'high',fs=SR,output='sos'),fx,axis=0)*.42*.45      # effetti discreti, senza colpi bassi
mix=voice[:,None]*np.ones(2)+fx
wavfile.write('w/mix0.wav',SR,mix.astype(np.float32))
for n,z in dict(voice=voice,fx=fx).items(): wavfile.write(f'w/st_{n}.wav',SR,z.astype(np.float32))
subprocess.run("ffmpeg -v error -y -i w/mix0.wav -af alimiter=limit=0.82:attack=4:release=80:level=0,volume=0.5dB -c:a pcm_s16le w/mix.wav",shell=True,check=True)
db=lambda z:round(20*np.log10(rms(z)+1e-9),1);print('voce',db(voice),'fx',db(fx),'picco fx',round(float(np.abs(fx).max()),2))
for n_,s0,e0 in [('direttamente nelle nostre',14.96,16.3),('tasche',16.32,16.85),('Anthropic',48.18,48.88)]:
    from prep import mp
    print(n_,db(voice[int(mp(s0)/30*SR):int(mp(e0)/30*SR)]))
