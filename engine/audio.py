"""Audio for an episode, all driven by episodes/<ep>/story.json.
  python engine/audio.py voice <ep>   Phonon TTS per line (speed, pitch) -> vo/<id>.wav + timing.json
  python engine/audio.py mix <ep>     piano/pad music + sfx + voice -> mix.wav, music_only.wav, cues.txt
  python engine/audio.py synth        (re)build the synthesized sfx (peep, cluck, crack, sting, whoosh) into engine/sfx
"""
import sys,os,re,json,subprocess,wave
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SFX=os.path.join(ROOT,'engine','sfx');SR=48000
def rd(p):return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"]),np.float32).astype(float)
def wr(p,x):
    w=wave.open(p,"wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes());w.close()
def rate(x,r):return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
def dur(p):return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p]))
def spoken(text):return re.sub(r'\s*/\s*',' ',text).strip()

def voice(ep,only=None):
    """only: line ids to regenerate; the others keep their vo/<id>.wav and word times"""
    D=os.path.join(ROOT,'episodes',ep);ST=json.load(open(D+'/story.json'));os.makedirs(D+'/vo',exist_ok=True)
    OW=(json.load(open(D+'/timing.json')).get('words',{}) if only and os.path.exists(D+'/timing.json') else {})
    V=ST.get('voice',{});P=V.get('pitch',1.05);KO=V.get('engine')=='kokoro'
    if KO:
        from kokoro import KPipeline;import soundfile as sf,numpy as np;kp=KPipeline(lang_code=V.get('lang','a'))
    else:
        import ptts;t=ptts.TTS("hf://gradium/phonon-31m-en",lang="en",quant="q8")
    S={};c=ST.get('start',.05);WS={}
    for L in ST['lines']:
        if only and L['id'] not in only:
            d=dur(f"{D}/vo/{L['id']}.wav");S[L['id']]=[round(c,3),round(c+d,3),L['text']];c+=d+L.get('gap',.15)
            if L['id'] in OW:WS[L['id']]=OW[L['id']]
            continue
        raw=D+'/vo/raw.wav';txt=L.get('say',spoken(L['text']));p=L.get('pitch',P);sp=L.get('speed',1.1)
        trim="silenceremove=start_periods=1:start_threshold=-60dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse"
        # kokoro lines end where speech falls 40 dB below its peak (+80 ms, 60 ms fade): a -55 dBFS silence trim chopped real
        # speech tails, and the last token's end_ts includes trailing pause
        if KO:  # kokoro paces natively and reports per-word times: trim exactly around the words and keep those times for captions
            A=[];tok=[];o=0.0
            for x in kp(txt,voice=L.get('voice',V.get('name','am_michael')),speed=sp):
                a=x.audio.numpy();A.append(a);tok+=[(q.text,q.start_ts+o,q.end_ts+o) for q in x.tokens if q.start_ts is not None];o+=len(a)/24000
            sf.write(raw,np.concatenate(A),24000);sp=1.0
            wd=[(a0,b0) for q,a0,b0 in tok if re.search(r'[A-Za-z0-9]',q)];lead=max(0,wd[0][0]-.03)
            au=np.concatenate(A);n=240;rr=np.sqrt(np.convolve(au*au,np.ones(n)/n,'same'));end=min(o,np.where(rr>rr.max()*.01)[0][-1]/24000+.08);trim=f"atrim=start={lead:.3f}:end={end:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={end-lead-.06:.3f}:d=0.06";cap=spoken(L['text']).split()
            if len(wd)==len(cap):WS[L['id']]=[[round((a0-lead)/p,3),round((b0-lead)/p,3)] for a0,b0 in wd]
            else:print('word count mismatch',L['id'],len(wd),len(cap))
        else:t.save(raw,txt,voice=L.get('voice',V.get('name','Easton')))
        f=f"{trim},aresample=48000,asetrate={int(48000*p)},aresample=48000,atempo={sp/p:.3f}"
        if L.get('soft'):f+=f",volume={L['soft']}"
        subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-af",f,"-ac","1",f"{D}/vo/{L['id']}.wav"],check=True)
        d=dur(f"{D}/vo/{L['id']}.wav");S[L['id']]=[round(c,3),round(c+d,3),L['text']];c+=d+L.get('gap',.15)
        print(L['id'],S[L['id']][:2],flush=True)
    if os.path.exists(D+'/vo/raw.wav'):os.remove(D+'/vo/raw.wav')
    json.dump({"lines":S,"end":round(c+ST.get('tail',.35),3),**({"words":WS,"wordsrc":"tts"} if WS else {})},open(D+'/timing.json','w'),indent=1);print('end',round(c+ST.get('tail',.35),2))

def retime(ep):
    """Rebuild timing.json from the existing vo/*.wav after changing gaps/tail (no new TTS)."""
    D=os.path.join(ROOT,'episodes',ep);ST=json.load(open(D+'/story.json'));S={};c=ST.get('start',.05)
    O=json.load(open(D+'/timing.json')) if os.path.exists(D+'/timing.json') else {};W=O.get('words')
    for L in ST['lines']:
        d=dur(f"{D}/vo/{L['id']}.wav");S[L['id']]=[round(c,3),round(c+d,3),L['text']];c+=d+L.get('gap',.15)
    json.dump({"lines":S,"end":round(c+ST.get('tail',.35),3),**({"words":W,"wordsrc":O.get('wordsrc','asr')} if W else {})},open(D+'/timing.json','w'),indent=1);print('end',round(c+ST.get('tail',.35),2))

def mix(ep):
    D=os.path.join(ROOT,'episodes',ep);ST=json.load(open(D+'/story.json'));T=json.load(open(D+'/timing.json'))
    L=T["lines"];END=T["end"];N=int(END*30)/30;n=int(N*SR)
    def TT(x):
        if isinstance(x,(int,float)):return float(x)
        m=re.match(r'^\s*([A-Za-z0-9_]+)(\.end)?\s*([+-]\s*[\d.]+)?\s*$',x);b=N if m[1] in('N','END') else (L[m[1]][1] if m[2] else L[m[1]][0])
        return b+(float(m[3].replace(' ','')) if m[3] else 0)
    def add(b,at,x):
        i=int(at*SR)
        if i<0:x=x[-i:];i=0
        x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x
    vo=np.zeros(n)
    LV={l['id']:l.get('level',1) for l in ST['lines']}
    for k in L:
        x=rd(f"{D}/vo/{k}.wav");add(vo,L[k][0],x*(.8*LV.get(k,1)/max(.05,np.abs(x).max())))
    M=ST.get('music',{})
    pn=rd(SFX+"/piano.wav");pd=rd(SFX+"/pad.wav");pn/=np.abs(pn).max();pd/=np.abs(pd).max()
    mu=np.zeros(n)
    def note(at,semi,a):add(mu,at,rate(pn,2**(semi/12))*a)
    def pad(at,semi,a,d=3.2):
        x=rate(pd,2**(semi/12))[int(1.2*SR):];x=x[:int(d*SR)].copy();f=min(len(x)//3,int(.8*SR));x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);add(mu,at,x*a)
    CH={"Am":(-3,0,4),"F":(-7,-3,0),"C":(0,4,7),"G":(-5,-1,2),"Em":(-8,-5,-1),"Dm":(-10,-7,-3),"E":(-8,-4,-1)};CH.update({k:tuple(v) for k,v in M.get('chords',{}).items()})
    def arp(t0,t1,step,a,prog,octv=0,bass=True,strings=0,mel=None):
        t=t0;i=0
        while t<t1-.05:
            c=CH[prog[(i//4)%len(prog)]];j=i%4
            note(t,[c[0],c[1],c[2],c[0]+12][j]+octv,a)
            if j==0:
                if bass:note(t,c[0]-12,a*.8)
                if strings:pad(t,c[0],strings,step*4+.4);pad(t,c[2],strings*.7,step*4+.4)
                if mel:note(t+step*.5,c[2]+12,a*mel)
            t+=step;i+=1
    for p in M.get('parts',[]):
        k=p['type']
        if k=='arp':arp(TT(p['from']),TT(p['to']),p['step'],p['amp'],p['prog'],p.get('oct',0),p.get('bass',True),p.get('strings',0),p.get('mel'))
        elif k=='note':note(TT(p['at']),p['semi'],p['amp'])
        elif k=='pad':pad(TT(p['at']),p['semi'],p['amp'],p.get('d',3.2))
        elif k=='melody': # notes: semitone or null (rest) per beat; "x+": hold (skip a beat)
            t=TT(p['from']);b=p['beat']
            for s in p['notes']:
                if s is not None:note(t,s+p.get('oct',12),p['amp'])
                t+=b
        elif k=='chord':
            for s in p['semis']:note(TT(p['at']),s,p['amp'])
            if p.get('pad'):[pad(TT(p['at']),s,p['pad'],p.get('d',3.2)) for s in p['semis'][:2]]
    fx=np.zeros(n);CUES=[]
    def snd(name,at,amp,r=1.0,length=None,align=True,fade=.1,cue=True):
        x=rd(f"{SFX}/{name}.wav");x=x/max(1e-6,np.abs(x).max())
        if r!=1:x=rate(x,r)
        pk=np.argmax(np.convolve(np.abs(x),np.ones(480)/480,"same"))/SR if align else 0
        if length:x=x[:int(length*SR)]
        x=x.copy();f=min(len(x),int(fade*SR));x[-f:]*=np.linspace(1,0,f);x[:240]*=np.linspace(0,1,240);add(fx,at-pk,x*amp)
        if cue:CUES.append((round(at,2),name,bool(align)))
    for s in ST.get('sfx',[]):
        reps=s.get('n',1)
        for i in range(reps):
            off=s.get('span',0)*(i/reps)**s.get('pow',1) if 'span' in s else i*s.get('every',0)
            snd(s['name'],TT(s['at'])+off,s['amp']+i*s.get('ampStep',0),s.get('rate',1)+i*s.get('rateStep',0),s.get('len'),s.get('align',True),s.get('fade',.1),s.get('cue',True))
    rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>.005]**2))
    mu*=rms(vo)/rms(mu)*M.get('level',.36)
    ts=np.arange(n)/SR;G=M.get('gain',[[0,1],["N",1]])
    mu*=np.interp(ts,[TT(a) for a,b in G],[b for a,b in G]);mu[-960:]*=np.linspace(1,0,960)
    env=np.convolve(np.abs(vo),np.ones(4800)/4800,"same");duck=1-.33*np.clip(env/.05,0,1)
    out=vo+mu*duck+fx*duck**.5*.75
    out=np.tanh(out*1.1)/1.1;out/=max(1,np.abs(out).max()/.95)
    wr(D+"/music_only.wav",mu/max(1,np.abs(mu).max()));wr(D+"/sfx_only.wav",fx/max(1,np.abs(fx).max()))
    CUES.sort();open(D+"/cues.txt","w").write(",".join(str(c[0]) for c in CUES));json.dump(CUES,open(D+"/cues.json","w"))
    wr(D+"/mix.wav",out);print('mix',D+'/mix.wav',round(N,3),'s',len(CUES),'sfx cues')

def synth():
    r=np.random.default_rng(7)
    def env(n,a,d):e=np.ones(n);ai=int(a*SR);e[:ai]=np.linspace(0,1,ai);e[ai:]=np.exp(-np.linspace(0,1,n-ai)*d);return e
    def chirp(f0,f1,d,vib=0):
        t=np.arange(int(d*SR))/SR;f=f0+(f1-f0)*(t/d)**.7+vib*np.sin(t*2*np.pi*28);ph=2*np.pi*np.cumsum(f)/SR
        return (np.sin(ph)+.25*np.sin(2*ph)+.08*np.sin(3*ph))*env(len(t),.008,4)
    pe=np.concatenate([chirp(2600,4200,.11,40),np.zeros(int(.07*SR)),chirp(2800,4600,.14,60)]);wr(SFX+'/peep.wav',pe*.8)
    wr(SFX+'/peep1.wav',chirp(2500,4300,.16,50)*.8)
    def cl1(f):
        t=np.arange(int(.09*SR))/SR;b=np.sin(2*np.pi*np.cumsum(f*(1-.35*t/.09))/SR);nz=r.standard_normal(len(t));nz=np.convolve(nz,np.ones(6)/6,'same')
        return (b*.7+nz*.5)*env(len(t),.004,7)
    ck=np.concatenate([cl1(520),np.zeros(int(.06*SR)),cl1(470),np.zeros(int(.05*SR)),cl1(610)*1.1]);wr(SFX+'/cluck.wav',ck*.8)
    def snap(d=.05):
        nz=r.standard_normal(int(d*SR));nz=nz-np.convolve(nz,np.ones(30)/30,'same');return nz*env(len(nz),.001,14)
    cr=np.zeros(int(.5*SR))
    for k,at in enumerate([0,.07,.11,.2,.27,.3]):i=int(at*SR);s=snap(.05+.02*(k%2))*(.6+.4*r.random());cr[i:i+len(s)]+=s
    wr(SFX+'/crack.wav',cr/np.abs(cr).max()*.9)
    pn=rd(SFX+'/piano.wav');pn/=np.abs(pn).max();st=np.zeros(int(3.6*SR))
    for s,a,dl in[(-15,.7,0),(-12,.6,.04),(-8,.5,.08),(-3,.45,.5)]:x=rate(pn,2**(s/12))[:int(3.4*SR)];i=int(dl*SR);st[i:i+len(x)]+=x[:len(st)-i]*a
    st*=np.linspace(1,0,len(st))**.6;wr(SFX+'/sting.wav',st/np.abs(st).max()*.9)
    nz=r.standard_normal(int(.6*SR));t=np.arange(len(nz))/SR;b=np.zeros_like(nz)
    for k in range(1,len(nz)):b[k]=b[k-1]+(nz[k]-b[k-1])*(.05+.4*np.sin(np.pi*t[k]/.6)**2)
    wr(SFX+'/whoosh.wav',b*np.sin(np.pi*t/.6)**2/np.abs(b).max()*.9)
    hb=np.zeros(int(.9*SR))
    for at,a in[(0,1),(.2,.7)]:t2=np.arange(int(.18*SR))/SR;x=np.sin(2*np.pi*55*t2)*np.exp(-t2*22);i=int(at*SR);hb[i:i+len(x)]+=x*a
    wr(SFX+'/heart.wav',hb*.9);print('synth sfx written')

if __name__=='__main__':
    cmd=sys.argv[1]
    if cmd=='synth':synth()
    elif cmd=='voice':voice(sys.argv[2],sys.argv[sys.argv.index('--only')+1].split(',') if '--only' in sys.argv else None)
    else:{'mix':mix,'retime':retime}[cmd](sys.argv[2])
