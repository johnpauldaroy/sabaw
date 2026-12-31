# Original festival drum track. 132 BPM, 16 bars, with the last bar in front and the first bar at the end so the loop never clicks.
import numpy as np,subprocess
SR=44100;BPM=132;BAR=240/BPM;N=16;L=int(round(N*BAR*SR));o=np.zeros((L+SR*2,2));r=np.random.default_rng(7)
def T(d): return np.arange(int(d*SR))/SR
def put(t,x,v,p=0):
    a=int(t*SR);o[a:a+len(x),0]+=x*v*(1-max(0,p));o[a:a+len(x),1]+=x*v*(1+min(0,p))
def lp(x,a):
    y=np.empty_like(x);s=0.
    for i in range(len(x)): s+=a*(x[i]-s);y[i]=s
    return y
def drum(f,d,n=.12,br=30): t=T(d);return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*br))/br))*np.exp(-t*4.2/d)+lp(r.normal(0,1,len(t)),.2)*np.exp(-t*60)*n*6
def snare(): t=T(.16);return (r.normal(0,1,len(t))-lp(r.normal(0,1,len(t)),.3))*np.exp(-t*26)*.5+np.sin(2*np.pi*205*t)*np.exp(-t*34)*.6
def bell(f): t=T(.7);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*q)*a for m,q,a in((1,5,.6),(2.76,9,.25),(5.4,16,.12)))
def rim(): t=T(.05);return np.sin(2*np.pi*1150*t)*np.exp(-t*90)
def shaker(): t=T(.06);x=r.normal(0,1,len(t));return (x-lp(x,.5))*np.sin(np.pi*t/.06)
B=[drum(56,.55,br=18) for _ in range(3)];M=[drum(98,.32) for _ in range(3)];H=[drum(150,.22) for _ in range(3)];S=[snare() for _ in range(4)];K=rim();Q=[shaker() for _ in range(4)]
q=BAR/16;pk=lambda a:a[r.integers(len(a))];J=lambda:r.normal(0,.0035)+.004
tune=[0,None,4,7,None,7,9,None,7,None,4,2,None,4,0,None];tuneB=[9,None,9,7,None,4,7,None,4,None,2,4,None,2,0,None]
for b in range(N):
    t=b*BAR;fill=b%8==7;big=b>=8
    for s,v in((0,1),(3,.75),(6,.9),(8,1),(11,.75),(12,.6),(14,.85)): put(t+s*q+J(),pk(B),.95*v)
    for s in(2,5,7,10,13,15): put(t+s*q+J(),pk(M),.42 if s%2 else .55,-.35)
    for s in range(16):
        if s in(4,12): put(t+s*q+J(),pk(S),.62,.1)
        elif s%2: put(t+s*q+J(),pk(S),.13+.05*(s%4==3),.1)
        put(t+s*q+J(),pk(Q),.10 if s%4 else .17,.45)
    for s in((1,4,9,12) if b%2 else (1,4,7,9,12,15)): put(t+s*q+J(),pk(H),.4,.4)
    for s in(0,3,6,10,12): put(t+s*q+J(),K,.2,-.5)
    if fill:
        for s in range(8,16): put(t+s*q,pk(S),.3+.05*(s-8),0);put(t+s*q,pk(H if s%2 else M),.5,.2)
    if big or b%4>1:
        for s,n in enumerate(tune if b%2==0 else tuneB):
            if n is not None: put(t+s*q+J(),bell(1046.5*2**(n/12)),.15,-.15);put(t+s*q+J(),bell(523.25*2**(n/12)),.09,.15)
o[:SR*2]+=o[L:L+SR*2];o=o[:L];o=np.tanh(o*1.05);b=int(round(BAR*SR));x=np.concatenate([o[-b:],o,o[:b]]);x=x/np.abs(x).max()*.89
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','loudnorm=I=-13:TP=-1.5:LRA=7','-ar','44100','-b:a','112k','public/music/fest.mp3'],input=x.astype('float32').tobytes());print(len(x)/SR,BAR)
