"""SPIKE mix: voice + engine sfx + piano arp bed -> episodes/wi00_blink/mix.wav (-14 LUFS), then mux with video_silent.mp4."""
import json,os,subprocess,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D=ROOT+'/episodes/wi00_blink';SX=ROOT+'/engine/sfx';SR=48000
rd=lambda p:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
TM=json.load(open(D+'/timing.json'));L=TM['lines'];Wd=TM['words'];wt=lambda i,k:L[i][0]+Wd[i][k][0]
K=dict(blink1=wt('l1',1)+.12,plus=wt('l2',0),blink2=wt('l3',1)+.05,another=wt('l3',3),bucks=wt('l4',5),minute=wt('l5',6),day=wt('l6',7),eye=wt('l7',5))
END=TM['end']+.7;C=[0,1.75,3.55,5.65,8.0,10.05,12.85,K['eye']+.12,K['eye']+1.05,END]
N=int(END*SR)+SR;vo=np.zeros(N);fx=np.zeros(N);mu=np.zeros(N)
def add(b,at,x,a=1.0):i=int(at*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*a
rate=lambda x,r:np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
for i,(a,b,_) in L.items():add(vo,a,rd(f'{D}/vo/{i}.wav'))
S={n[:-4]:rd(f'{SX}/{n}') for n in os.listdir(SX) if n.endswith('.wav')}
def s(n,at,a,r=1.0):add(fx,at,rate(S[n],r) if r!=1 else S[n],a)
for c in C[1:9]:s('whoosh',c-.08,.28,1.15)
s('swish',K['blink1'],.3,1.4);s('click',K['blink1']+.03,.35)
s('ding',K['plus'],.65);s('coin',K['plus']+.03,.4)
s('click',K['blink2'],.3);s('ding',K['blink2']+.1,.5);s('coin',K['blink2']+.12,.4);s('ding',K['another'],.55,1.12);s('coin',K['another']+.02,.45,1.1)
s('thud',K['bucks']-.05,.8);s('coin',K['bucks'],.5);s('sparkle',K['bucks']+.05,.3)
for i in range(15):s('tick',C[4]+.2+i*.08,.22,1+i*.03)
s('thud',K['minute'],.55)
for j,t in enumerate(np.arange(C[5]+.25,K['day']-.05,.11)):s('coin',t,.16,.9+(j%5)*.06)
s('thud',K['day'],.9);s('powerup',K['day'],.45);s('sparkle',K['day']+.05,.35)
s('deep',C[6],.55);s('pop',K['eye']-.06,.8);s('sting',K['eye']-.06,.45)
for i in range(7):s('coin',C[7]+.05+i*.12,.32,1+i*.04);s('click',C[7]+.02+i*.12,.15)
s('thud',C[8],.75);s('sting',C[8]+.02,.35)
# music: piano arpeggio C-G-Am-F, eighths at 132 bpm, stops at C[6]; hats from C[2]
pn=S['piano'];e8=60/132/2;prog=[[0,4,7,12],[-5,-1,2,7],[-3,0,4,9],[-7,-3,0,5]]
t=0.0;n=0
while t<C[6]-.05:
    ch=prog[(n//8)%4];note=ch[[0,1,2,3,2,1,2,3][n%8]]+12;add(mu,t,rate(pn,2**(note/12))[:int(SR*.5)]*np.exp(-np.linspace(0,4,int(SR*.5)))[:len(rate(pn,2**(note/12))[:int(SR*.5)])],.22)
    if n%8==0:add(mu,t,rate(pn,2**((ch[0]-12)/12)),.28)
    if t>=C[2] and n%2==1:add(mu,t,S['tick'],.08)
    t+=e8;n+=1
i0=int(C[6]*SR);mu[i0:i0+int(.04*SR)]*=np.linspace(1,0,int(.04*SR));mu[i0+int(.04*SR):]=0
# duck music under voice
env=np.convolve(np.abs(vo),np.ones(2400)/2400,'same');duck=1-.45*np.clip(env/ (env.max()*.15),0,1)
mix=vo*1.0+fx*.8+mu*duck;mix=mix[:int(END*SR)]
mix.astype(np.float32).tofile(D+'/mix.f32')
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i',D+'/mix.f32','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar',str(SR),D+'/mix.wav'],check=True);os.remove(D+'/mix.f32')
subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/video_silent.mp4','-i',D+'/mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest',D+'/preview.mp4'],check=True);print('ok',D+'/preview.mp4')
