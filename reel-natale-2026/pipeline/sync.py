import json,re,difflib,numpy as np
from faster_whisper import WhisperModel
a=__import__('scipy.io.wavfile',fromlist=['x']).read('w/v16.wav')[1];a=a.astype('float32')/(32768 if a.dtype.kind=='i' else 1)
m=WhisperModel("deepdml/faster-whisper-large-v3-turbo-ct2",device="cpu",compute_type="int8",cpu_threads=4)
W=[(w.word.strip(),w.start*30) for s in m.transcribe(a,language='it',word_timestamps=True,condition_on_previous_text=False)[0] for w in s.words]
C=[(w['w'],w['s']) for c in json.load(open('rem/src/project.json'))['caps'] for w in c['words']]
n=lambda s:re.sub(r'[^\w]','',s.lower())
A=[n(x[0]) for x in C];B=[n(x[0]) for x in W];d=[]
for t in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
    for i in range(t.size): d.append((W[t.b+i][1]-C[t.a+i][1],C[t.a+i][0],round(C[t.a+i][1]/30,1)))
x=np.array([q[0] for q in d])/30
print('parole',len(C),'confrontate',len(d),'scarto mediano ms',round(float(np.median(x))*1000),'p95 |ms|',round(float(np.percentile(abs(x),95))*1000))
print([ (w,t,round(v/30,2)) for v,w,t in d if abs(v)>7])
for o in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
    if o[0]!='equal': print(A[o[1]:o[2]],'<>',B[o[3]:o[4]])
