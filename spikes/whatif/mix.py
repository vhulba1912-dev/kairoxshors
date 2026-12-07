"""SPIKE mix: voice + engine sfx + piano bed -> stereo mix.wav at -14 LUFS (2-pass), muxed into preview.mp4. Times come from keys.json (dumped by render.py)."""
import json,os,subprocess,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D=ROOT+'/episodes/wi00_blink';SX=ROOT+'/engine/sfx';SR=48000
rd=lambda p:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
TM=json.load(open(D+'/timing.json'));KY=json.load(open(D+'/keys.json'));K,C,END=KY['K'],KY['CUT'],KY['END']
N=int(END*SR)+SR;vo=np.zeros(N);fx=np.zeros(N);mu=np.zeros(N)
def add(b,at,x,a=1.0):i=int(at*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*a
rate=lambda x,r:np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
for i,(a,b,_) in TM['lines'].items():add(vo,a,rd(f'{D}/vo/{i}.wav'))
S={n[:-4]:rd(f'{SX}/{n}') for n in os.listdir(SX) if n.endswith('.wav')}
def s(n,at,a,r=1.0):add(fx,at,rate(S[n],r) if r!=1 else S[n],a)
tt=np.arange(int(.6*SR))/SR;SUB=np.sin(2*np.pi*np.cumsum(np.linspace(95,38,len(tt)))/SR)*np.exp(-tt*6)
def hit(at,a=1.0):s('thud',at,.8*a);add(fx,at,SUB,.9*a)
def kaching(at,a=1.0):s('coin',at,.55*a);s('ding',at+.04,.35*a,1.25)
for c in C[1:7]:s('whoosh',c-.07,.16,1.15)
kaching(K['blink0']+.06,.8);s('click',K['blink0'],.25)
kaching(K['blink1']+.05);hit(K['blink1']+.05,.6);s('click',K['blink1'],.25)
s('whoosh',C[1]-.1,.3,1.0);s('thud',C[1]+.2,.4);s('ding',K['plus'],.55)
s('click',K['blink2'],.22);kaching(K['blink2']+.1,.7);kaching(K['another'],.9)
for i in range(15):s('tick',C[3]+.12+i*(K['fifteen']-C[3]-.12)/14,.18,1+i*.03)
s('thud',K['fifteen'],.45);s('pop',K['minute'],.5);kaching(K['minute']+.3,.6)
for j,t in enumerate(np.arange(C[4]+.3,K['day']-.1,.24)):s('coin',t,.1,.9+(j%4)*.07)
hit(K['day']);kaching(K['day'],1.0);s('sparkle',K['day']+.05,.3)
s('deep',C[5],.45);s('whoosh',K['hit']-.35,.35,.8);hit(K['hit'],.9);s('sting',K['hit'],.35)
for i in range(8):s('coin',C[6]+.07+i*.11,.22,1+i*.05)
hit(C[7],.9);s('sting',C[7],.3);s('pop',C[7]+.22,.5);kaching(C[7]+.44,.7)
pn=S['piano'];e8=60/132/2;prog=[[0,4,7,12],[-5,-1,2,7],[-3,0,4,9],[-7,-3,0,5]];stop=C[5]-.3;t=0.0;n=0
while t<stop:
    ch=prog[(n//8)%4];x=rate(pn,2**((ch[[0,1,2,3,2,1,2,3][n%8]]+12)/12))[:int(SR*.45)];add(mu,t,x*np.exp(-np.linspace(0,4,len(x))),.12)
    if n%8==0:add(mu,t,rate(pn,2**((ch[0]-12)/12)),.16)
    t+=e8;n+=1
i0=int(stop*SR);f=int(.25*SR);mu[i0:i0+f]*=np.linspace(1,0,f);mu[i0+f:]=0
env=np.convolve(np.abs(vo),np.ones(2400)/2400,'same');mu*=1-.7*np.clip(env/(env.max()*.12),0,1)
mix=(vo+fx*.75+mu)[:int(END*SR)];mix.astype(np.float32).tofile(D+'/mix.f32')
src=['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i',D+'/mix.f32']
m=subprocess.run(['ffmpeg','-v','info','-f','f32le','-ar',str(SR),'-ac','1','-i',D+'/mix.f32','-af','pan=stereo|c0=c0|c1=c0,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(m[m.rindex('{'):m.rindex('}')+1])
af=f"pan=stereo|c0=c0|c1=c0,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.79:attack=2:release=60:level=false"
subprocess.run(src+['-af',af,'-ar',str(SR),D+'/mix.wav'],check=True);os.remove(D+'/mix.f32')
subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/video_silent.mp4','-i',D+'/mix.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest',D+'/preview.mp4'],check=True);print('ok',D+'/preview.mp4')
