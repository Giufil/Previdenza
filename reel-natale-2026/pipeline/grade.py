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
        return c[0],c[3]   # sfondo, pelle viso
    return f
# parametri per tipo di inquadratura: wide = controluce, self = selfie
P={'wide':dict(bp=np.array([16,10.5,13.5]),wb=np.array([.955,1.012,1.0]),exp=1.09,person=.20,face=.27,con=.08,sat=1.03,hi=.8,skin=(-.8,4.6)),
   'self':dict(bp=np.array([4,3,4.]),wb=np.array([.98,1.0,1.012]),exp=1.03,person=.05,face=.15,con=.08,sat=1.02,hi=.35,skin=(-.2,2.0))}
def grade(bgr,bgm,face,kind):
    """bgm/face: maschere piccole gia' smussate nel tempo"""
    p=P[kind];H,W=bgr.shape[:2]
    x=bgr.astype(np.float32)
    x=(x-p['bp'].astype(np.float32))*(255/(255-p['bp'])).astype(np.float32); np.clip(x,0,255,x)
    x*=p['wb'].astype(np.float32)*p['exp']
    y=cv2.cvtColor(np.minimum(x,255),cv2.COLOR_BGR2GRAY)/255
    per=cv2.GaussianBlur(1-bgm,(0,0),14); fa=cv2.GaussianBlur(face,(0,0),16)
    g=1+p['person']*per+p['face']*np.clip(fa*1.25,0,1)
    g=cv2.resize(g.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
    g=1+(g-1)*(1-np.clip((y-.62)/.33,0,1))      # protegge camicia e alte luci
    x*=g[...,None]
    x/=255
    # spalla morbida sulle alte luci
    k=.80; o=x>k; x[o]=k+(1-k)*(1-np.exp(-(x[o]-k)/(1-k)))
    # contrasto a S
    c=p['con']; x=np.clip(x,0,1); x=x*(1-c)+c*(x*x*(3-2*x))
    lab=cv2.cvtColor(x.astype(np.float32),cv2.COLOR_BGR2LAB); L=lab[...,0]
    h=np.clip((L-80)/16,0,1)*p['hi']
    s=p['sat']*(1-h)
    # toni split: ombre fredde, medi/luci leggermente caldi
    sh=np.clip((35-L)/35,0,1); wm=np.clip((L-35)/40,0,1)*(1-h)
    lab[...,1]=lab[...,1]*s-0.8*sh; lab[...,2]=lab[...,2]*s-1.6*sh+1.8*wm+h*.7
    if kind=='wide':   # jeans: contiene il blu/ciano
        bl=np.clip((-lab[...,2]-6)/14,0,1)*.32; lab[...,1]*=1-bl; lab[...,2]*=1-bl
    fm=cv2.resize(fa.astype(np.float32),(W,H))
    lab[...,1]+=fm*p['skin'][0]*-1; lab[...,2]+=fm*p['skin'][1]
    # nitidezza (chiarezza locale) solo su luminanza
    if kind=='wide':
        b=cv2.GaussianBlur(cv2.resize(L,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),9)
        b=cv2.resize(b,(W,H)); L=L+.12*(L-b)*np.clip((92-L)/15,0,1)
        L=L+.28*(L-cv2.GaussianBlur(L,(0,0),1.3))
        lab[...,0]=np.clip(L,0,100)
    out=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    f=segm();R=[]
    for t,k in [('0.5','wide'),('6','wide'),('114','wide'),('126.8','wide'),('30','self'),('60','self')]:
        a=cv2.imread(f'w/f_{t}.jpg');b,c=f(a);g=grade(a,b,c,k)
        R.append(np.vstack([cv2.resize(z,(400,711),interpolation=cv2.INTER_AREA) for z in (a,g)]))
        cv2.imwrite(f'w/g_{t}.png',g)
    cv2.imwrite('w/gs.jpg',np.hstack(R),[1,93])
