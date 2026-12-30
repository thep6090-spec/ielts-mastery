import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
SR=48000;D=43.75;N=int(SR*D);rg=np.random.default_rng(3);sfx=np.zeros(N);mus=np.zeros(N)
f=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
T=lambda d:np.arange(int(SR*d))/SR
def add(b,x,t,g=1):
    i=int(t*SR);n=min(len(x),N-i);b[i:i+n]+=x[:n]*g
def boom(d=.9,f0=110,f1=34):t=T(d);return np.tanh(2*np.sin(2*np.pi*(f1*t+(f0-f1)/9*(1-np.exp(-9*t))))*np.exp(-t*4.2/d))
def crack(d=.35):t=T(d);x=f(rg.normal(size=len(t)),900,7000)*np.exp(-t*22);
def noise(d,lo,hi,dec):t=T(d);return f(rg.normal(size=len(t)),lo,hi)*np.exp(-t*dec)
def crackle(d=.6):
    x=np.zeros(int(SR*d))
    for _ in range(14):
        i=int(rg.random()**2*len(x)*.8);n=noise(.05,700,8000,70);n=n[:len(x)-i];x[i:i+len(n)]+=n*rg.uniform(.4,1.2)
    return x
def whoosh(d=.35):t=T(d);return f(rg.normal(size=len(t)),500,3500)*np.sin(np.pi*t/d)**3
def pop(fr=520):t=T(.13);return np.sin(2*np.pi*(fr*t+fr*2.2*t*t))*np.exp(-t*28)
def bell(fr):t=T(.9);return (np.sin(2*np.pi*fr*t)+.5*np.sin(2*np.pi*fr*2.01*t))*np.exp(-t*6)
hitp=lambda t,g=1:(add(sfx,boom(),t,.75*g),add(sfx,noise(.35,200,3000,14),t,.9*g))
CUTS=[3.93,6.95,8.6,9.58,13.2,15.95,20.1,22.4,25.08,26.82,28.22,31.33,34,36.1,38.95]
for c in CUTS:add(sfx,whoosh(),c-.2,.55)
for i,t in enumerate([2.04,2.38,2.72,3.06]):hitp(t,.35+.17*i)
for t in[4.0,13.25,20.2,31.45]:add(sfx,pop(),t,.35)
for t in[4.95,14.2,21.15,32.4]:hitp(t,.45)
add(sfx,whoosh(.45),7.25,.8);hitp(7.72,1);add(sfx,crackle(),7.72,1.1)
add(sfx,pop(260),10.68,.5);hitp(10.98,.8);add(sfx,crackle(.4),11,.6);add(sfx,bell(660),11.75,.12)
for i,t in enumerate([17,17.35,17.7,18.05]):hitp(t,.55);add(sfx,bell(300-i*28),t,.4)
hitp(20.45,.9);hitp(21.2,.9);add(sfx,crackle(),21.2,1)
jet=f(rg.normal(size=int(SR*2.7)),150,1400);env=np.minimum(1,np.minimum(np.arange(len(jet))/SR*5,(len(jet)-np.arange(len(jet)))/SR*8));add(sfx,jet*env*np.linspace(1,.25,len(jet)),22.4,.5)
for i in range(4):add(sfx,boom(.25,75,45),22.9+i*.55,.5*(1-i*.12))
for q in(25.08,25.6):add(sfx,bell(880 if q<25.5 else 1175),q,.2)
t=T(.7);add(sfx,np.sign(np.sin(2*np.pi*(196-30*t)*t))*np.exp(-t*4)*.5,27.4,.22)
for i,q in enumerate([29.75,30.05,30.3,30.5,30.65,30.8,30.9,31]):add(sfx,crackle(.4),q,1.1 if i<3 else .5);(hitp(q+.42,.7) if q+.42<31.33 and i<4 else 0)
hitp(31.6,1.3);add(sfx,crackle(.9),31.6,1.2);hitp(32.25,1.1);add(sfx,crackle(.7),32.25,1.1)
for i in range(16):add(sfx,pop(420+i*28),34.1+i*.075,.13)
hitp(35.3,.8)
# rumble grows
t=np.arange(N)/SR;r=f(rg.normal(size=N),28,130);r/=r.std();lvl=np.interp(t,[0,13,14,21,22.3,22.5,28.2,28.3,31,31.7,34,38.9,42.9,42.95,43.7],[0,0,.02,.05,.05,0,0,.07,.1,.13,.08,.06,.28,0,0]);sfx+=r*lvl
rise=np.zeros(N);m=(t>38.95)&(t<42.95);u=(t[m]-38.95)/4;rise[m]=sum(np.sin(2*np.pi*(b*4*u+b*.9*4*u*u)) for b in(110,164.8,220.7))*u**2*.1;sfx+=rise;hitp(42.95,1.4)
# music: pulsing minor ostinato, sparse; thins on joke cut
bpm=104;b=60/bpm;prog=[[110,130.8,164.8],[87.3,110,130.8],[73.4,87.3,110],[82.4,103.8,123.5]]
k=0;q=0
while q<42.9:
    ch=prog[(k//16)%4];jk=25.08<=q<28.2;up=1 if q<31.3 else 1.4
    fr=[ch[0]*2,ch[1]*2,ch[2]*2,ch[1]*2][k%4]*(2 if jk else 1);tt=T(.32);p=(np.sin(2*np.pi*fr*tt)+.35*np.sin(4*np.pi*fr*tt)+.15*np.sin(6*np.pi*fr*tt))*np.exp(-tt*11)*np.minimum(1,tt*300);add(mus,p,q,.16*(1.25 if k%4==0 else .85)*up)
    if k%8==0 and not jk:tt=T(b*4.2);add(mus,sum(np.sin(2*np.pi*c*tt+.6*np.sin(2*np.pi*4*tt)*.05) for c in ch)*np.minimum(1,tt*2)*np.exp(-tt*.9),q,.055*up)
    if q>13.2 and k%4==0 and not jk:add(mus,boom(.3,90,42),q,.3)
    k+=1;q+=b/2
v,sr=sf.read('voice.wav');v=resample_poly(v,2,1);v=np.pad(v,(0,max(0,N-len(v))))[:N];v/=np.abs(v).max()
e=sosfilt(butter(1,6,fs=SR,output='sos'),np.abs(v));duck=1-.7*np.clip(e/.06,0,1)
sfx/=1.0;mix=v*.85+np.tanh(sfx*.42)*.42*(1-.62*np.clip(e/.06,0,1))+mus*duck*.6
mix=np.tanh(mix*.95);st=np.stack([mix,mix],1);sf.write('mix.wav',st/np.abs(st).max()*.95,SR)
print('voice rms',np.sqrt((v**2).mean()),'peak',np.abs(mix).max())
