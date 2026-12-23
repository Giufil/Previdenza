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
# curve di luminosita' (Lab L): portano nastri/albero delle riprese larghe ai valori delle riprese centrali
P={'wide':dict(x=[0,8,14,24,36,46,58,70,84,93,100],y=[0,1,4,12.5,23,33.5,49,65,82,90,95],face=16.5,body=2.5,a=(1.2,-1.2),b=(1.2,2.8),skin=(-.6,5.4),sat=.14,sharp=.42,clar=.20),
   'self':dict(x=[0,4,12,24,42,60,80,95,100],y=[0,1,8.5,21,41,61.5,82,95,99],face=3.5,body=0,a=(1.2,0.2),b=(1.2,.6),skin=(.4,3.6),sat=.14,sharp=.12,clar=.10)}
def grade(bgr,bgm,face,kind):
    p=P[kind];H,W=bgr.shape[:2]
    lab=cv2.cvtColor(bgr.astype(np.float32)/255,cv2.COLOR_BGR2LAB);L,A,B=cv2.split(lab)
    up=lambda m,s:cv2.resize(cv2.GaussianBlur(m,(0,0),s).astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
    fa=np.clip(up(face,9)*1.15,0,1);per=up(1-bgm,8)
    lut=np.interp(np.linspace(0,100,2048),p['x'],p['y']).astype(np.float32)
    lut=cv2.GaussianBlur(lut.reshape(1,-1),(0,0),28,borderType=cv2.BORDER_REPLICATE).ravel()   # curva morbida
    L0=L;L=lut[np.clip(L*20.47,0,2047).astype(np.int32)]
    lift=(p['face']*fa+p['body']*per)*np.clip(L/18,0,1)*(1-np.clip((L-62)/24,0,1)); L=L+lift
    # chiarezza locale + nitidezza, solo luminanza
    b=cv2.resize(cv2.GaussianBlur(cv2.resize(L,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),10),(W,H))
    L=L+p['clar']*(L-b)*(1-.6*fa)*np.clip((92-L)/14,0,1)
    L=np.clip(L+p['sharp']*(L-cv2.GaussianBlur(L,(0,0),1.4)),0,100)
    hi=np.clip((L0-82)/12,0,1)
    A=A*p['a'][0]+p['a'][1]*(1-hi);B=B*p['b'][0]+p['b'][1]*(1-hi)
    ch=np.hypot(A,B);v=1+p['sat']*np.clip(ch/20,0,1)*np.clip((62-ch)/25,0,1)*(1-fa)   # vividezza senza bruciare i rossi
    A*=v*(1-.75*hi);B*=v*(1-.75*hi)
    if kind=='wide':
        j=np.clip((-B-10)/14,0,1)*.25;A*=1-j;B*=1-j
    A=A+fa*p['skin'][0];B=B+fa*p['skin'][1]
    out=cv2.cvtColor(cv2.merge([L,A,B]),cv2.COLOR_LAB2BGR)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    f=segm();R=[]
    for t,k in [('0.5','wide'),('6','wide'),('114','wide'),('126.8','wide'),('30','self'),('60','self')]:
        a=cv2.imread(f'w/f_{t}.jpg');b,c=f(a);g=grade(a,b,c,k)
        R.append(np.vstack([cv2.resize(z,(400,711),interpolation=cv2.INTER_AREA) for z in (a,g)]))
        cv2.imwrite(f'w/g_{t}.png',g)
    cv2.imwrite('w/gs.jpg',np.hstack(R),[1,93])
