"""Synthesised loop SFX (deterministic, pitched): python loops/synth.py  ->  engine/sfx/f_*.wav
f_mallet is tuned to A4 (440 Hz): pitch it with cue rate 2**(semitones/12)."""
import numpy as np,wave,os
SR=48000;D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'engine','sfx');rng=np.random.default_rng(7)
def save(n,x):
    x=x/np.max(np.abs(x))*.89;w=wave.open(f'{D}/{n}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
t=lambda s:np.arange(int(s*SR))/SR
def lp(x,a):# one-pole low-pass, a in (0,1): higher = darker
    y=np.zeros_like(x);p=0.
    for i,v in enumerate(x):p=a*p+(1-a)*v;y[i]=p
    return y
# warm marimba-like mallet: fundamental + detuned 4th/10th partials, fast attack, partials die first
s=t(1.8);atk=np.minimum(1,s/.002)
m=atk*(np.sin(2*np.pi*440*s)*np.exp(-s*3.2)+.22*np.sin(2*np.pi*440*3.93*s)*np.exp(-s*14)+.06*np.sin(2*np.pi*440*9.4*s)*np.exp(-s*40)+.35*np.sin(2*np.pi*220*s)*np.exp(-s*4.5))
m[:240]+=lp(rng.standard_normal(240),.6)*np.exp(-np.arange(240)/40)*.25;save('f_mallet',m)
# soft body thock: falling sine 170->80 Hz + short dark noise
s=t(.35);f=80+90*np.exp(-s*30);ph=2*np.pi*np.cumsum(f)/SR
th=np.sin(ph)*np.exp(-s*16)*np.minimum(1,s/.0015)+lp(rng.standard_normal(len(s)),.85)*np.exp(-s*90)*.8;save('f_thock',th)
# dull wooden tok for the near miss (inharmonic, low)
s=t(.3);tk=(np.sin(2*np.pi*310*s)+.6*np.sin(2*np.pi*310*2.71*s))*np.exp(-s*28)*np.minimum(1,s/.001)+lp(rng.standard_normal(len(s)),.5)*np.exp(-s*200)*.5;save('f_tok',tk)
# crisp lock click: noise tick + short high ping
s=t(.12);ck=rng.standard_normal(len(s))*np.exp(-s*900)+.5*np.sin(2*np.pi*2350*s)*np.exp(-s*60);save('f_click',ck)
print('ok')
