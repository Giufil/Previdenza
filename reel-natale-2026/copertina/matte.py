import cv2,numpy as np,onnxruntime as ort,time
v=cv2.VideoCapture('dl/raw.bin');v.set(0,4050);f=v.read()[1];cv2.imwrite('cov/frame.png',f)
o=ort.SessionOptions();o.intra_op_num_threads=4;s=ort.InferenceSession('cov/matte.onnx',o,providers=['CPUExecutionProvider'])
x=cv2.resize(f[...,::-1],(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
t=time.time();y=s.run(None,{s.get_inputs()[0].name:x})[0][0,0];y=1/(1+np.exp(-y));print(time.time()-t,y.min(),y.max())
a=cv2.resize(y.astype(np.float32),(1080,1920),interpolation=cv2.INTER_CUBIC).clip(0,1);cv2.imwrite('cov/alpha.png',(a*255).astype(np.uint8))
g=f*a[...,None]+np.array([60,160,60])*(1-a[...,None]);cv2.imwrite('cov/m.jpg',cv2.resize(g.astype(np.uint8),(720,1280)))
