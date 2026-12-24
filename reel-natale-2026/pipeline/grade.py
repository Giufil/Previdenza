"""Colore naturale: bilanciamento del bianco globale, curva unica, luci contenute.
Nessuno schiarimento del viso. L'incarnato (viso, collo e mani) e' portato alla stessa tinta reale in tutte le riprese."""
import cv2,numpy as np
cv2.setNumThreads(1)
def segm():
    import mediapipe as mp
    from mediapipe.tasks import python as P; from mediapipe.tasks.python import vision as V
    o=V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path='mdl/seg.tflite'),output_confidence_masks=True,output_category_mask=False)
    s=V.ImageSegmenter.create_from_options(o)
    def f(bgr):
        im=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(cv2.resize(bgr,(432,768),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB))
        c=[np.squeeze(m.numpy_view()) for m in s.segment(im).confidence_masks]
        return c[3],np.clip(.6*c[2]+c[3],0,1)      # viso; pelle (mani e collo con peso minore)
    return f
P={'wide':dict(x=[0,8,14,24,36,46,58,70,84,93,100],y=[0,1.5,6,17,30,41,54,66,79,86,91],wb=(-2.2,5.0),g=(1.08,1.12),sharp=.35,clar=.16),
   'self':dict(x=[0,4,12,24,42,60,80,95,100],y=[0,1.5,9.5,22.5,41.5,59,77,89,94],wb=(-.3,2.6),g=(1.04,1.10),sharp=.26,clar=.10)}
TA,TB=15.8,15.0                                  # incarnato medio (Lab a,b), caldo e naturale
def skinmean(bgr,face,kind):
    """media a,b del viso dopo il bilanciamento: da qui lo scostamento verso l'incarnato di riferimento"""
    p=P[kind];s=cv2.resize(bgr,(270,480),interpolation=cv2.INTER_AREA);lab=cv2.cvtColor(s.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    m=(cv2.resize(face,(270,480))>.85)&(lab[...,0]>28)&(lab[...,0]<80)
    if m.sum()<150: return None
    a,b=lab[m][:,1].mean(),lab[m][:,2].mean();return np.array([a*p['g'][0]+p['wb'][0],b*p['g'][1]+p['wb'][1]])
def grade(bgr,skin,mean,kind):
    p=P[kind];H,W=bgr.shape[:2]
    lab=cv2.cvtColor(bgr.astype(np.float32)/255,cv2.COLOR_BGR2LAB);L0,A,B=cv2.split(lab)
    lut=np.interp(np.linspace(0,100,2048),p['x'],p['y']).astype(np.float32)
    lut=cv2.GaussianBlur(lut.reshape(1,-1),(0,0),28,borderType=cv2.BORDER_REPLICATE).ravel()
    L=lut[np.clip(L0*20.47,0,2047).astype(np.int32)]
    sk=cv2.resize(cv2.GaussianBlur(skin,(0,0),2.2).astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
    ch0=np.hypot(A,B);hi=np.clip((L0-80)/14,0,1)
    red=np.clip((ch0-34)/18,0,1)                                     # i rossi gia' saturi restano com'erano
    A=A*(1+(p['g'][0]-1)*(1-red))+p['wb'][0]*(1-.5*hi)*(1-red);B=B*(1+(p['g'][1]-1)*(1-red))+p['wb'][1]*(1-.45*hi)*(1-red)
    # pelle: stessa tinta ovunque; camicia, denti e occhi esclusi (poco colorati e chiari), barba e ombre attenuate
    if mean is not None:
        ws=np.clip((ch0-3)/6,0,1)*np.clip((L0-10)/22,0,1);w=sk*np.maximum(ws,.45)
        A+=w*np.clip(TA-mean[0],-6,6);B+=w*np.clip(TB-mean[1],0,15)
        L=L-w*np.maximum(L-58,0)*.18                                 # luci del viso morbide, mai bianche
    b=cv2.resize(cv2.GaussianBlur(cv2.resize(L,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),10),(W,H))
    L=L+p['clar']*(L-b)*(1-.7*sk);L=np.clip(L+p['sharp']*(L-cv2.GaussianBlur(L,(0,0),1.3)),0,100)
    out=cv2.cvtColor(cv2.merge([L,A,B]),cv2.COLOR_LAB2BGR)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8)
