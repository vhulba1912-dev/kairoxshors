"""Long-form mix: voice + cues.json SFX + a procedural piano/pad bed per section -> stereo -14 LUFS (2-pass, limiter), muxed to <ep>.mp4.
python longform/mix.py <ep>      (needs timing.json, cues.json incl. music sections, video_silent.mp4)"""
import json,os,sys,subprocess,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));ep=sys.argv[1];D=f'{ROOT}/episodes/{ep}';SX=ROOT+'/engine/sfx';SR=48000
rd=lambda p:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
rate=lambda x,r:np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
TM=json.load(open(D+'/timing.json'));CU=json.load(open(D+'/cues.json'));END=CU['end'];N=int(END*SR)+SR
vo=np.zeros(N);fx,mu=np.zeros((2,N)),np.zeros((2,N))  # fx + music are stereo [L,R]
def add(b,at,x,a=1.0):
    i=int(at*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];b[...,i:i+len(x)]+=x*a
def addp(b,at,x,a,pan):  # constant-power pan, -1 left .. 1 right
    th=(pan+1)*np.pi/4;add(b[0],at,x,a*np.cos(th)*1.414);add(b[1],at,x,a*np.sin(th)*1.414)
for i,(a,b,_) in TM['lines'].items():add(vo,a,rd(f'{D}/vo/{i}.wav'))
S={n[:-4]:rd(f'{SX}/{n}') for n in os.listdir(SX) if n.endswith('.wav')}
soft=lambda x,n,g:np.convolve(x,np.hanning(n)/np.hanning(n).sum()*g,'same')  # raw impulses ring in AAC (+2 dB TP); soften
S['click']=soft(S['click'],15,2.2);S['step']=soft(S['step'],11,1.6)
tt=np.arange(int(.6*SR))/SR;S['sub']=np.sin(2*np.pi*np.cumsum(np.linspace(95,38,len(tt)))/SR)*np.exp(-tt*6)
for c in CU['cues']:at,n,g,r=c[:4];addp(fx,at,rate(S[n],r) if r!=1 else S[n],g,c[4] if len(c)>4 else 0)
# music: sections [t0, t1, style]; styles change tempo / progression / register / pad
STY={'bright':dict(bpm=132,prog=[[0,4,7,12],[-5,-1,2,7],[-3,0,4,9],[-7,-3,0,5]],oct=12,a=.12,pad=0),
     'drive':dict(bpm=132,prog=[[0,4,7,12],[2,5,9,14],[-3,0,4,9],[-5,-1,2,7]],oct=12,a=.12,pad=0),
     'night':dict(bpm=84,prog=[[-3,0,4,9],[-7,-3,0,5],[-8,-5,-1,4],[-5,-1,2,7]],oct=0,a=.1,pad=.1),
     'tense':dict(bpm=110,prog=[[-3,0,4,9],[-3,0,4,9],[-4,-1,3,8],[-5,-1,2,7]],oct=0,a=.11,pad=.06),
     'warm':dict(bpm=72,prog=[[0,4,7,12],[-3,0,4,9],[-7,-3,0,5],[-5,-1,2,7]],oct=0,a=.1,pad=.14)}
pn,pd=S['piano'],S['pad']
for t0,t1,st in CU['music']:
    s=STY[st];e8=60/s['bpm']/2;seg=np.zeros((2,N));t=t0;n=0
    while t<t1:
        ch=s['prog'][(n//8)%4];x=rate(pn,2**((ch[[0,1,2,3,2,1,2,3][n%8]]+s['oct'])/12))[:int(SR*.45)];addp(seg,t,x*np.exp(-np.linspace(0,4,len(x))),s['a'],[-.4,.4,-.15,.15][n%4])
        if n%8==0:addp(seg,t,rate(pn,2**((ch[0]-12)/12)),s['a']*1.3,0)
        if s['pad'] and n%16==0:p=rate(pd,2**(ch[0]/12))*np.hanning(len(rate(pd,2**(ch[0]/12))))**.3;add(seg[0],t,p,s['pad']);add(seg[1],t+.017,p,s['pad'])  # Haas: wide pad
        t+=e8;n+=1
    i0,i1=int(t0*SR),min(N,int(t1*SR)+int(1.5*SR));f=int(.3*SR);seg[:,:i0]=0;seg[:,i0:i0+f]*=np.linspace(0,1,f);g=int(.4*SR);j=int(t1*SR);seg[:,j:j+g]*=np.linspace(1,0,seg[:,j:j+g].shape[1]);seg[:,j+g:]=0;mu+=seg
env=np.convolve(np.abs(vo),np.ones(2400)/2400,'same');mu*=1-.65*np.clip(env/(np.percentile(env[env>0],95)*.15),0,1)
mix=(vo[None]+fx*.75+mu)[:,:int(END*SR)];f32=D+'/mix.f32';mix.T.astype(np.float32).tofile(f32)
src=['-f','f32le','-ar',str(SR),'-ac','2','-i',f32];pan='anull'
m=subprocess.run(['ffmpeg','-v','info']+src+['-af',pan+',loudnorm=I=-13.1:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(m[m.rindex('{'):m.rindex('}')+1])
af=f"{pan},loudnorm=I=-13.1:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,alimiter=limit=0.75:attack=2:release=60:level=false"
subprocess.run(['ffmpeg','-y','-v','error']+src+['-af',af,'-ar',str(SR),D+'/mix.wav'],check=True);os.remove(f32)
subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/video_silent.mp4','-i',D+'/mix.wav','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{D}/{ep}.mp4'],check=True);print('ok',f'{D}/{ep}.mp4')
