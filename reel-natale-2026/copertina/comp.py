import cv2,numpy as np,sys
sys.path.insert(0,'.');import grade as G
rng=np.random.default_rng(5);H,W=1920,1080
f=cv2.imread('cov/frame.png');al=cv2.imread('cov/alpha.png',0).astype(np.float32)/255
# --- persona: stesso colore naturale del reel, un filo piu' luminosa e contrastata
s=G.segm();fa,sk=s(f);p=G.grade(f,sk,G.skinmean(f,fa,'wide'),'wide').astype(np.float32)/255
lab=cv2.cvtColor(p,cv2.COLOR_BGR2LAB);L=lab[...,0];L=np.interp(L,[0,10,35,60,85,100],[0,9,40,64,84,96]).astype(np.float32);L+= .5*(L-cv2.GaussianBlur(L,(0,0),1.6))+.18*(L-cv2.GaussianBlur(L,(0,0),22));lab[...,0]=L.clip(0,100);lab[...,1:]*=1.08
import mediapipe as mp
from mediapipe.tasks import python as P_;from mediapipe.tasks.python import vision as V_
sg_=V_.ImageSegmenter.create_from_options(V_.ImageSegmenterOptions(base_options=P_.BaseOptions(model_asset_path='mdl/seg.tflite'),output_confidence_masks=True))
hr=np.squeeze(sg_.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(cv2.resize(f,(432,768)),cv2.COLOR_BGR2RGB))).confidence_masks[1].numpy_view())
U=lambda m,q:cv2.resize(cv2.GaussianBlur(m,(0,0),q),(1080,1920));hr=np.clip(U(hr,3)*1.3,0,1);hr[900:]=0
lab[...,1]=lab[...,1]*(1-hr)+hr*3.2;lab[...,2]=lab[...,2]*(1-hr)+hr*5.5;h0=lab[...,0];lab[...,0]=h0*(1-hr)+hr*np.where(h0>14,14+(h0-14)*.42,h0)        # capelli castano scuro neutri, senza azzurro
hd=np.zeros((1920,1080),np.float32);cv2.ellipse(hd,(525,560),(215,300),-8,0,360,1.,-1);hd=cv2.GaussianBlur(hd,(0,0),14);hd[840:]*=0
lab[...,2]=lab[...,2]*(1-hd)+hd*np.where(lab[...,2]<9,9-(9-lab[...,2])*.12,lab[...,2]);lab[...,1]=lab[...,1]*(1-hd)+hd*np.maximum(lab[...,1],4)     # testa: nessuna dominante azzurra (tempie, barba)
kk=U(np.clip(sk,0,1),2)*(1-hr)*np.clip(lab[...,0]/30,0,1);hl=np.clip((lab[...,0]-55)/20,0,1)
lab[...,1]+=kk*(1.5+3*hl);lab[...,2]+=kk*(1.5+4*hl);lab[...,0]-=kk*np.maximum(lab[...,0]-62,0)*.45                                          # luci del viso colorate, mai bianche
p=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR).clip(0,1)
al=np.clip((al-.12)/.80,0,1)
# colore dei bordi preso dall'interno: via gli aloni della ripresa originale
core=(al>.97).astype(np.float32);core=cv2.erode(core,np.ones((5,5)));n=cv2.GaussianBlur(p*core[...,None],(0,0),5);d=cv2.GaussianBlur(core,(0,0),5)[...,None];e=np.clip((al-.0)*1,0,1)[...,None];edge=(1-core)[...,None]
p=np.where(d>.02,p*(1-edge)+edge*(.35*p+.65*n/np.maximum(d,.02)),p)
M=np.float32([[1,0,8],[0,1,92]]);p=cv2.warpAffine(p.astype(np.float32),M,(W,H),borderMode=cv2.BORDER_REPLICATE);al=cv2.warpAffine(al,M,(W,H),borderMode=cv2.BORDER_REPLICATE);al[:700]*=(np.arange(W)>12)
# --- Borsa di New York al tramonto invernale
b=cv2.imread('img/ny2.jpg').astype(np.float32)/255;b=cv2.resize(b[0:],(1190,int(b.shape[0]*1190/b.shape[1])),interpolation=cv2.INTER_CUBIC)[30:1950,55:1135];b=cv2.copyMakeBorder(b,0,max(0,H-b.shape[0]),0,0,cv2.BORDER_REPLICATE)[:H]
b=cv2.GaussianBlur(b,(0,0),1.5);l=cv2.cvtColor(b,cv2.COLOR_BGR2LAB);l[...,0]=np.interp(l[...,0],[0,20,50,80,100],[0,9,34,60,78]);l[...,1]=l[...,1]*.85+4;l[...,2]=l[...,2]*.8+20;blue=np.clip((-cv2.cvtColor(b,cv2.COLOR_BGR2LAB)[...,2]-8)/20,0,1);l[...,2]-=blue*14;b=cv2.cvtColor(l,cv2.COLOR_LAB2BGR).clip(0,1)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
glow=np.exp(-(((xx-790)/420)**2+((yy-640)/520)**2))[...,None];b=1-(1-b)*(1-glow*np.array([.05,.22,.42]));b*=(1-.45*np.clip(np.hypot((xx-540)/760,(yy-620)/1050)-.45,0,1))[...,None]
def over(bg,rgb,a): return bg*(1-a[...,None])+rgb*a[...,None]
def load(n):
    m=cv2.imread(n,-1).astype(np.float32)/255;return m[...,:3],m[...,3]
# grafico in calo luminoso dietro alla persona
pts=np.array([[-20,470],[60,430],[120,520],[185,455],[260,600],[330,560],[420,700],[640,640],[740,820],[800,700],[860,790],[930,735],[1000,900],[1120,985]],np.int32)
# filo di lucine natalizie che segue l'andamento del mercato
wire=np.zeros((H,W),np.float32);cv2.polylines(wire,[pts],False,1,4,cv2.LINE_AA);b=over(b,np.array([.05,.09,.04]),wire)
seg=np.hypot(*np.diff(pts,axis=0).T);cu=np.r_[0,np.cumsum(seg)];COL=[(.25,.72,1.),(.12,.12,1.),(.30,.85,.25),(.55,.88,1.)]
for n,u in enumerate(np.arange(14,cu[-1],37)):
    x=np.interp(u,cu,pts[:,0]);y=np.interp(u,cu,pts[:,1])+9;c0=np.array(COL[n%4]);d2=(xx-x)**2+(yy-y)**2
    b=1-(1-b.clip(0,1))*(1-(np.exp(-d2/(2*22**2))*.62)[...,None]*c0);bu=np.clip(9.5-np.sqrt((xx-x)**2+((yy-y)*.8)**2),0,1);b=over(b,c0*.55+.45*np.exp(-d2/40)[...,None]+.1,bu)
# bokeh caldo sul palazzo
for _ in range(26):
    x,y,r=rng.uniform(0,W),rng.uniform(60,1150),rng.uniform(16,40);d=np.hypot(xx-x,yy-y);m=np.clip((r-d)/3,0,1)*(.55+.45*np.clip(d/r,0,1)**4);b=1-(1-b.clip(0,1))*(1-(m*rng.uniform(.10,.26))[...,None]*np.array([.25,.62,1.]))
# neve lontana
def snow(n,r0,r1,bl,op):
    s=np.zeros((H,W),np.float32)
    for _ in range(n): cv2.circle(s,(int(rng.uniform(0,W)*8),int(rng.uniform(0,H)*8)),int(rng.uniform(r0,r1)*8),float(rng.uniform(.5,1)),-1,cv2.LINE_AA,3)
    return cv2.GaussianBlur(s,(0,0),bl)*op
b=1-(1-b)*(1-snow(300,1.3,4.2,.9,.85)[...,None])
# ombra e controluce caldo sulla persona
sh=cv2.GaussianBlur(cv2.warpAffine(al,np.float32([[1,0,0],[0,1,14]]),(W,H)),(0,0),26);b*=(1-.55*sh)[...,None]
rim=np.clip(al-cv2.GaussianBlur(cv2.warpAffine(al,np.float32([[1,0,-7],[0,1,5]]),(W,H)),(0,0),5),0,1)*al
p=1-(1-p)*(1-(rim*(1-.75*cv2.warpAffine(hr,M,(W,H))))[...,None]*np.array([.08,.28,.5])*.8)
o=over(b,p,al)
# luce delle braci dal basso
o=1-(1-o)*(1-(np.clip((yy-1250)/650,0,1)**1.5*.16)[...,None]*np.array([.10,.40,.85]))
q,a=load('cov/x_pile.png');h=cv2.GaussianBlur((q.min(2)>.93).astype(np.float32)*a,(0,0),11)*2.2
sd=cv2.GaussianBlur(a,(0,0),20);o*=(1-.55*sd*(1-a))[...,None];o=over(o,q*.93,a);o=1-(1-o.clip(0,1))*(1-np.clip(h,0,.8)[...,None]*np.array([.15,.55,1.]))
q,a=load('cov/x_top.png');h=cv2.GaussianBlur((q.min(2)>.93).astype(np.float32)*a,(0,0),11)*2.2
k=np.dstack([q*a[...,None],a]);k=cv2.GaussianBlur(k,(0,0),1.6);o=o*(1-k[...,3:])+k[...,:3]*.95;o=1-(1-o.clip(0,1))*(1-np.clip(h,0,.8)[...,None]*np.array([.15,.55,1.]))
# neve e faville in primo piano, lontane dal viso
s1=snow(75,3,10,3,.75);s1*=np.clip(np.hypot((xx-540)/300,(yy-620)/360)*3-3,0,1);o=1-(1-o.clip(0,1))*(1-s1[...,None])
# scurimento per la leggibilita' del titolo e del logo
o*=(1-.50*np.exp(-((yy-1215)/235)**4)*np.exp(-((xx-540)/560)**4)-.42*np.clip((yy-1650)/200,0,1))[...,None];lg=np.exp(-(np.abs(xx-541)/215)**4-(np.abs(yy-1787)/85)**4);lg=cv2.GaussianBlur(lg,(0,0),20);o=o*(1-.62*lg[...,None])
cv2.imwrite('cov/base.png',(o.clip(0,1)*255+.5).astype(np.uint8))
# --- badge e logo dalla copertina di riferimento
r=cv2.imread('/root/.claude/uploads/57fb6579-c728-5561-9d62-60052abcffe3/d25f5de7-image.png')
K=8;x0,y0,x1,y1=125,226,510,358;m=np.zeros(((y1-y0)*K,(x1-x0)*K),np.uint8);T=lambda x,y:(int((x-x0)*K),int((y-y0)*K))
cv2.circle(m,T(191.7,292.4),int(59.3*K),255,-1)
def rr(x,y,X,Y,rad):
    cv2.rectangle(m,T(x,y),T(X-rad,Y),255,-1);cv2.rectangle(m,T(x,y+rad),T(X,Y-rad),255,-1);cv2.circle(m,T(X-rad,y+rad),int(rad*K),255,-1);cv2.circle(m,T(X-rad,Y-rad),int(rad*K),255,-1)
rr(195,275.2,501.3,335.4,11);cv2.rectangle(m,T(195,249.5),T(342,276),255,-1);cv2.rectangle(m,T(195,271),T(363.6,276),255,-1);cv2.circle(m,T(341.8,271.3),int(21.7*K),255,-1)
m=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA);cv2.imwrite('cov/badge.png',np.dstack([r[y0:y1,x0:x1],m]))
t=r[277:333,270:460,2].astype(np.float32);t=cv2.resize(np.clip((t-2)/250,0,1),None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC);t=np.clip((t-.22)/.5,0,1);t=cv2.resize(t,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);cv2.imwrite('cov/logo.png',np.dstack([np.full((*t.shape,3),255,np.uint8),(t*255).astype(np.uint8)]))
