import subprocess,re,os
R=[(0,241),(402,504),(854,1043),(1255,1348),(1415,1541),(1933,2013),(2417,2498),(2782,2861),(2912,3702)]
open('w/fl.txt','w').write(''.join(f"file '{os.getcwd()}/rem/v3/c{i}.mp4'\n" for i in (0,926,1852,2778)))
subprocess.run('ffmpeg -v error -y -f concat -safe 0 -i w/fl.txt -c copy w/v3full.mp4',shell=True,check=True)
inp=['-i','w/v3full.mp4'];S=[];p=0
for k,(a,b) in enumerate(R):
    if a>p: S.append((0,p,a))
    inp+=['-i',f'rem/v4/{a}-{b}.mp4'];S.append((k+1,0,b-a+1));p=b+1
no=sum(s[0]==0 for s in S);f=f"[0:v]split={no}"+''.join(f'[o{i}]' for i in range(no))+';';j=0;o=''
for q,(i,a,b) in enumerate(S):
    src=f'[o{j}]' if i==0 else f'[{i}:v]';j+=i==0
    f+=f'{src}trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[s{q}];';o+=f'[s{q}]'
f+=f'{o}concat=n={len(S)}:v=1:a=0,setpts=N/30/TB[v]'
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-i','w/mix.wav','-filter_complex',f,'-map','[v]','-map',f'{len(R)+1}:a']+'-r 30 -c:v libx264 -preset medium -profile:v high -level 4.2 -pix_fmt yuv420p -b:v 18M -maxrate 25M -bufsize 36M -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 256k -ar 48000 -movflags +faststart reel_natale_2026_v4.mp4'.split(),check=True)
print(subprocess.run('ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,nb_read_packets,duration:format=size,bit_rate -of default=nw=1 reel_natale_2026_v4.mp4'.split(),capture_output=True,text=True).stdout)
