import json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin")
L=[("street","What if gravity doubled... every single hour?",.45),("ramen","Hour one. Your lunch weighs twice as much.",.45),("rain","Hour two. Cars start sinking into the road.",.45),("forest","Hour three. Trees snap like matchsticks.",.55),("moon","And by hour four... the moon starts to fall.",2.2)]
t=.3;out=[np.zeros(7200)];T=[]
for id,en,gap in L:
    a,sr=k.create(en,voice="am_michael",speed=.98,lang="en-us");nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-240):nz[-1]+1200]
    e=np.sqrt(np.convolve(a**2,np.ones(720)/720,'same'));q=e<.012;p=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]:j+=1
            if j-i>3000 and i>1000 and j<len(q)-1500:p.append([round(t+i/sr,2),round(t+j/sr,2)])
            i=j
        else:i+=1
    T.append(dict(id=id,en=en,s=round(t,3),v=round(len(a)/sr,3),pauses=p));g=np.zeros(int(gap*sr));out+=[a,g];t+=(len(a)+len(g))/sr
sf.write("voice.wav",np.concatenate(out),24000);json.dump(T,open("timing.json","w"),indent=1);print('total',t)
for x in T:print(x)
