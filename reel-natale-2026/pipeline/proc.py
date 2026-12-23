import json,subprocess,sys,numpy as np,cv2
from grade import segm,grade
T=json.load(open('w/tl.json'));k,N=int(sys.argv[1]),int(sys.argv[2]);W,H=1080,1920
tot=T['body'];a0,a1=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>3 else (tot*k//N,tot*(k+1)//N)
enc=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset veryfast -crf 11 -g 15 -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 w/part{k}.mp4".split(),stdin=subprocess.PIPE)
f=segm();shots=set(T['shots'])
for c in T['cuts']:
    s=max(a0,c['dst']);e=min(a1,c['dst']+c['n'])
    if s>=e: continue
    src=c['src']+s-c['dst'];pre=min(4,src);n=e-s
    dec=subprocess.Popen(f"ffmpeg -v error -ss {max(0,(src-pre)/30-.002):.4f} -i dl/raw.bin -an -vf fps=30:round=near -frames:v {n+pre} -f rawvideo -pix_fmt bgr24 -threads 2 -".split(),stdout=subprocess.PIPE)
    B=C=None
    for i in range(n+pre):
        b=dec.stdout.read(W*H*3)
        if len(b)<W*H*3: x=last
        else: x=np.frombuffer(b,np.uint8).reshape(H,W,3)
        last=x;j=src-pre+i
        bg,fa=f(x)
        if B is None or j in shots: B,C=bg.copy(),fa.copy()
        else: B=.7*B+.3*bg;C=.7*C+.3*fa
        if i>=pre: enc.stdin.write(grade(x,B,C,'wide' if j<243 or j>=3389 else 'self').tobytes())
    dec.wait()
enc.stdin.close();enc.wait();print('done',k)
