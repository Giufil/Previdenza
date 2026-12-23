"""Pulizia della voce, senza stiramenti e senza livellatori automatici: solo equalizzazione, compressione lieve, guadagno fisso."""
import json,subprocess,numpy as np
from scipy.io import wavfile
SR=48000
raw=wavfile.read('w/a48.wav')[1].astype(np.float32)/32768;raw=raw[:,0]          # i due canali sono identici
W=json.load(open('w/words.json'));H=480;gd=np.zeros(len(raw)//H+1)
for w in W:                                                                        # parole deboli: al massimo +3 dB
    i,j=int(w['s']*SR),int(w['e']*SR)
    if j-i<2400: continue
    r=np.sqrt(np.convolve(raw[i:j]**2,np.ones(1440)/1440,'same')[::H]);gd[i//H:j//H]=np.clip(.4*(-24-20*np.log10(np.percentile(r,75)+1e-6)),0,3)
for a,b,g in [(14.94,16.02,2.5),(16.02,16.32,4.5),(16.32,16.80,10.5),(48.18,48.42,2),(48.42,48.80,6)]: gd[int(a*100):int(b*100)]=g
k=np.hanning(11);gd=np.convolve(gd,k/k.sum(),'same');x=raw*10**(np.interp(np.arange(len(raw)),np.arange(len(gd))*H,gd)/20).astype(np.float32)
wavfile.write('w/vg.wav',SR,x)
F=("highpass=f=85:p=2,equalizer=f=210:t=q:w=0.9:g=-3.5,equalizer=f=430:t=q:w=1:g=-3,equalizer=f=750:t=q:w=1.2:g=-1.5,"
   "equalizer=f=2300:t=q:w=0.8:g=2.5,highshelf=f=4500:g=2.5,deesser=i=0.2,"
   "agate=threshold=0.012:ratio=1.8:range=0.25:attack=4:release=140:knee=6,"
   "acompressor=threshold=-22dB:ratio=1.7:attack=12:release=160:knee=6")
subprocess.run(['ffmpeg','-v','error','-y','-i','w/vg.wav','-af',F,'-ar','48000','-c:a','pcm_f32le','w/voce_pulita.wav'],check=True)
