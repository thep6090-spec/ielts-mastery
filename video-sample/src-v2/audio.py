import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly
SR=48000;D=18.4;N=int(SR*D);rg=np.random.default_rng(3);sfx=np.zeros(N);mus=np.zeros(N)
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
CUTS=[3.42,6.72,10.14,13.25,14.72]
for c in CUTS:add(sfx,whoosh(),c-.2,.5)
t=np.arange(N)/SR
def amb(lo,hi,a,b,g,am=0):
    x=f(rg.normal(size=N),lo,hi);x/=x.std();e=np.clip((t-a)/.12,0,1)*np.clip((b-t)/.12,0,1);return x*e*g*(1+am*np.sin(2*np.pi*.7*t))
# ambiences: street air, ramen sizzle, rain, wind, rooftop wind
sfx[:]+=amb(150,900,0,3.42,.035,.3)+amb(3000,9000,3.42,6.72,.012)+amb(200,700,3.42,6.72,.02)+amb(900,9000,6.72,10.14,.085)+amb(180,700,10.14,13.25,.05,.6)+amb(90,420,13.25,17.32,.07,.5)
for i,q in enumerate([.12,.5,.95,1.4]):add(sfx,np.sin(2*np.pi*(3200+500*np.sin(2*np.pi*13*T(.16)))*T(.16))*np.exp(-T(.16)*14),q,.05)
for q in(.3,.87,1.44):add(sfx,noise(.05,300,2200,60),q,.14)
hitp(1.98,1.15);add(sfx,crackle(.5),2.0,.5)
for q in(3.55,6.85,10.25,13.4):add(sfx,pop(),q,.3)
hitp(5.5,.85);add(sfx,crackle(.6),5.93,1.2)
for i,q in enumerate([5.95,6.02,6.09,6.17,6.27]):add(sfx,bell(1500+rg.random()*1400),q,.13)
eng=amb(60,240,6.72,8.62,.12);eng*=np.interp(t,[6.72,8.6],[.2,1]);sfx+=eng
hitp(8.62,1.3);add(sfx,crackle(.9),8.62,1.3);add(sfx,noise(.8,1500,9000,5),8.64,.55)
for q in(9.05,9.5):add(sfx,crackle(.4),q,.45)
for i,q in enumerate([11.5,11.86,12.2]):
    add(sfx,crackle(.35),q-.3,.5);add(sfx,noise(.18,900,9000,30),q,1.5);add(sfx,crackle(.6),q,1.1);add(sfx,noise(.8,400,5000,4),q+.35,.35);hitp(q+.72,.95)
for i in range(14):q=14.85+i*.17;add(sfx,crackle(.4),q,.25+.05*i)
for q in(15.4,15.9,16.3,16.6,16.85,17.05):hitp(q,.35);add(sfx,whoosh(.5),q-.3,.4)
r=f(rg.normal(size=N),28,130);r/=r.std();sfx+=r*np.interp(t,[0,1.98,2,3.4,8.6,8.7,10.1,11.4,13.2,14.7,17.3,17.32,18.4],[0,0,.09,.02,.02,.1,.03,.05,.05,.07,.32,0,0])
m=(t>14.72)&(t<17.32);u=(t[m]-14.72)/2.6;sfx[m]+=sum(np.sin(2*np.pi*(b*2.6*u+b*.9*2.6*u*u)) for b in(110,164.8,220.7))*u**2*.1
hitp(17.32,1.5)
bpm=112;b=60/bpm;prog=[[110,130.8,164.8],[87.3,110,130.8],[73.4,87.3,110],[82.4,103.8,123.5]];k=0;q=0
while q<17.3:
    ch=prog[(k//8)%4];up=1 if q<13.2 else 1.35
    fr=[ch[0]*2,ch[1]*2,ch[2]*2,ch[1]*2][k%4];tt=T(.32);p=(np.sin(2*np.pi*fr*tt)+.35*np.sin(4*np.pi*fr*tt)+.15*np.sin(6*np.pi*fr*tt))*np.exp(-tt*11)*np.minimum(1,tt*300);add(mus,p,q,.16*(1.25 if k%4==0 else .85)*up)
    if k%8==0:tt=T(b*4.2);add(mus,sum(np.sin(2*np.pi*c*tt) for c in ch)*np.minimum(1,tt*2)*np.exp(-tt*.9),q,.055*up)
    if q>1.95 and k%2==0:add(mus,boom(.3,90,42),q,.3)
    if q>6.7:add(mus,noise(.06,6000,12000,70),q,.05)
    k+=1;q+=b/2
v,sr=sf.read('voice.wav');v=resample_poly(v,2,1);v=np.pad(v,(0,max(0,N-len(v))))[:N];v/=np.abs(v).max()
e=sosfilt(butter(1,6,fs=SR,output='sos'),np.abs(v));duck=1-.7*np.clip(e/.06,0,1)
sfx/=1.0;mix=v*.85+np.tanh(sfx*.42)*.42*(1-.62*np.clip(e/.06,0,1))+mus*duck*.6
mix=np.tanh(mix*.95);st=np.stack([mix,mix],1);sf.write('mix.wav',st/np.abs(st).max()*.95,SR)
print('voice rms',np.sqrt((v**2).mean()),'peak',np.abs(mix).max())

bed=np.tanh(sfx*.42)*.42*(1-.62*np.clip(e/.06,0,1))+mus*duck*.6
for x in __import__('json').load(open('timing.json')):
    a,b2=int(x['s']*SR),int((x['s']+x['v'])*SR);print(x['id'],'voice over bed dB %.1f'%(20*np.log10((v[a:b2]*.85).std()/bed[a:b2].std())))
