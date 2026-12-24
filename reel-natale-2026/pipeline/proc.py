import json,subprocess,sys,numpy as np,cv2
from grade import segm,grade,skinmean
T=json.load(open('w/tl.json'));k,N=int(sys.argv[1]),int(sys.argv[2]);W,H=1080,1920
tot=T['body'];a0,a1=tot*k//N,tot*(k+1)//N
enc=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset veryfast -crf 12 -g 10 -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 w/part{k}.mp4".split(),stdin=subprocess.PIPE)
f=segm();S=[round(s*60) for s in T['shots']]
shot=lambda q:sum(s<=q for s in S)
for c in T['cuts']:
    a=max(a0,c['dst']);b=min(a1,c['dst']+c['n'])
    if a>=b: continue
    # fotogrammi sorgente a 60 fps: la velocita' resta fluida
    Q=[min(7621,int((c['s']+(i-c['dst'])*c['r']/30)*60+.5)) for i in range(a,b)]
    end=int(c['e']*60+.01)-1;Q=[min(q,max(end,Q[0])) for q in Q]
    q0=max(0,Q[0]-30)
    dec=subprocess.Popen(f"ffmpeg -v error -ss {max(0,q0/60-.004):.4f} -i dl/raw.bin -an -frames:v {Q[-1]-q0+1} -f rawvideo -pix_fmt bgr24 -threads 2 -".split(),stdout=subprocess.PIPE)
    want=set(Q)|{q for q in range(q0,Q[0],2)};B=C=None;ps=None;j=0
    for q in range(q0,Q[-1]+1):
        buf=dec.stdout.read(W*H*3)
        if len(buf)==W*H*3: x=np.frombuffer(buf,np.uint8).reshape(H,W,3)
        if q not in want: continue
        fa,sk=f(x);s=shot(q);kind='wide' if q<S[1] or q>=S[15] else 'self'
        m=skinmean(x,fa,kind)
        if B is None or s!=ps: B=sk.copy();C=m
        else:
            B=.7*B+.3*sk
            if m is not None: C=m if C is None else .96*C+.04*m      # tinta stabile, senza pulsazioni
        ps=s
        if q in Q:
            o=grade(x,B,C,kind).tobytes()
            for _ in range(Q.count(q)): enc.stdin.write(o);j+=1
    assert j==b-a,(j,b-a)
    dec.stdout.close();dec.wait()
enc.stdin.close();enc.wait();print('ok',k,a1-a0)
