"""Loop mix: cues.json SFX laid on a circular buffer of exactly T seconds (tails wrap to the start, so the sound loops with the picture),
loudness -14 LUFS (2-pass) with a limiter, muxed to loops/<name>/<name>.mp4.   python loops/mix.py <name>"""
import json,os,sys,subprocess,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));name=sys.argv[1];D=f'{ROOT}/loops/{name}';SX=ROOT+'/engine/sfx';SR=48000
rd=lambda p:np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
rate=lambda x,r:np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
CU=json.load(open(D+'/cues.json'));T=CU['T'];N=round(T*SR);buf=np.zeros((2,N));S={}
for at,n,g,r,pan in CU['cues']:
    x=S.setdefault(n,rd(f'{SX}/{n}.wav'));x=rate(x,r) if r!=1 else x;i=round(at*SR)%N;th=(pan+1)*np.pi/4
    idx=(i+np.arange(len(x)))%N
    for ch,gain in ((0,np.cos(th)),(1,np.sin(th))):np.add.at(buf[ch],idx,x*g*gain*1.414)
f32=D+'/mix.f32';buf.T.astype(np.float32).tofile(f32);src=['-f','f32le','-ar',str(SR),'-ac','2','-i',f32]
# measure on three back-to-back loops (how a viewer hears it), apply to one
m=subprocess.run(['ffmpeg','-v','info','-stream_loop','2']+src+['-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(m[m.rindex('{'):m.rindex('}')+1]);gain=-14-float(j['input_i'])
subprocess.run(['ffmpeg','-y','-v','error']+src+['-af',f'volume={gain:.2f}dB,alimiter=limit=0.78:attack=2:release=40:level=false','-ar',str(SR),D+'/mix.wav'],check=True);os.remove(f32)
subprocess.run(['ffmpeg','-y','-v','error','-i',D+'/video_silent.mp4','-i',D+'/mix.wav','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{D}/{name}.mp4'],check=True);print('ok',f'{D}/{name}.mp4')
