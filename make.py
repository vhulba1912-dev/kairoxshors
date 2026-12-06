"""Kairox Shorts maker.  python make.py <cmd> <episode>
  new <ep> [--from ep02_hatched]  scaffold episodes/<ep>/ from episodes/_template (or another episode)
  ideas          5 story candidates (open cliffhangers first), unused arc x boss x setting
  posted <ep>    mark an episode posted in log.md
  build <ep>     beats.json -> voice (if lines changed) -> story.json (engine/compile.py) -> stills
  voice <ep>     narration (Kokoro or Phonon) -> vo/*.wav + timing.json, then align (word timings for captions + misheard-word check)
  retime <ep>    re-apply gaps only;  align <ep>  re-run the word timings
  stills <ep>    contact sheet of every shot (+0.35 s into each)       -> sheet.png
  render <ep>    full frames -> video.mp4, in the background; prints the log path and ETA (--wait to block)
  mix <ep>       music + sfx + voice -> mix.wav, then remux to <ep>.mp4 at fixed gain (no loudnorm)
  qa <ep>        black/frozen frames, loop match, LUFS/true peak, caption safe zone, sfx sync, beat sheet
  package <ep>   title + backups, description, tags (<500 chars) -> package.md, plus cover.png
  all <ep>       voice (if no timing.json), stills, render --wait, mix, qa, package
"""
import sys,os,json,subprocess,shutil,time,re
ROOT=os.path.dirname(os.path.abspath(__file__));E=os.path.join(ROOT,'engine')
UVP=['uv','run','-q','--with','playwright','python'];UVA=['uv','run','-q','--with','numpy','python']
def D(ep):return os.path.join(ROOT,'episodes',ep)
def run(a,**k):print('$',' '.join(a),flush=True);return subprocess.run(a,cwd=ROOT,check=True,**k)
def timing(ep):return json.load(open(D(ep)+'/timing.json'))
def T(ep,x):
    TM=timing(ep);L=TM['lines']
    if isinstance(x,(int,float)):return float(x)
    m=re.match(r'^\s*([A-Za-z0-9_]+)(\.end)?\s*([+-]\s*[\d.]+)?\s*$',x);b=TM['end'] if m[1]=='END' else (L[m[1]][1] if m[2] else L[m[1]][0])
    return b+(float(m[3].replace(' ','')) if m[3] else 0)
def shot_times(ep):
    S=json.load(open(D(ep)+'/story.json'));return [round(T(ep,s['at'])+(0.35 if s.get('repeat') is None else 0.3),2) for s in S['shots']]

def new(ep,src='_template'):
    if os.path.exists(D(ep)):sys.exit(f'{ep} exists')
    os.makedirs(D(ep));shutil.copy(D(src)+'/story.json',D(ep)+'/story.json');print('edit',D(ep)+'/story.json','then: python make.py all',ep)
def comma_variants(say,missed):
    """rewrites that make the TTS pause before each misheard word: a comma, then an ellipsis (never before the first word)"""
    out=[]
    for mark in (',','...'):
        s=say
        for w in missed:s=re.sub(r'(?<=[A-Za-z0-9])[,.]*\s+('+re.escape(w)+r')\b',mark+r' \1',s,count=1,flags=re.I)
        out.append(s)
    return out
def _tts(ep,only=None):
    ko=json.load(open(D(ep)+'/story.json')).get('voice',{}).get('engine')=='kokoro'
    run(['uv','run','-q']+(['--python','3.12','--with','kokoro','--with','soundfile'] if ko else ['--with','ptts'])+['--with','numpy','python','engine/audio.py','voice',ep]+(['--only',','.join(only)] if only else []))
def _misheard(ep):align(ep);return timing(ep).get('misheard',{})
def voice(ep,tries=2):
    """TTS every line, check it with Whisper, re-voice only misheard lines with a pause before the missed words; stop loudly if it never heard right"""
    _tts(ep)
    for k in range(tries+1):
        miss=_misheard(ep)
        if not miss:return
        if k==tries:i=next(iter(miss));sys.exit(f"line {i} still misheard: {miss[i]}; reword it in beats.json")
        p=D(ep)+'/story.json';S=json.load(open(p))
        for L in S['lines']:
            if L['id'] in miss:L['say']=comma_variants(L.get('say',re.sub(r'\s*/\s*',' ',L['text'])),miss[L['id']])[k]
        json.dump(S,open(p,'w'),indent=1,ensure_ascii=False);print('re-voicing',miss,flush=True);_tts(ep,list(miss))
def align(ep):run(['uv','run','-q','--with','faster-whisper','--with','av<14','python','engine/align.py',ep])
def build(ep,seed=None):
    """beats.json -> voice (only if the spoken lines changed) -> story.json via engine/compile.py -> stills"""
    import hashlib;sys.path.insert(0,E);import compile as C
    d=D(ep);B=json.load(open(d+'/beats.json'));L=C.lines_from_beats(B);h=hashlib.sha1(json.dumps(L,sort_keys=True).encode()).hexdigest()
    hf=d+'/vo/.lines';old=open(hf).read() if os.path.exists(hf) else ''
    if old!=h or not os.path.exists(d+'/timing.json'):
        stub=json.load(open(d+'/story.json')) if os.path.exists(d+'/story.json') else {}
        stub.update({k:C.DEF[k] for k in ('voice','start','tail')});stub.update(B.get('overrides',{}));stub['lines']=L
        json.dump(stub,open(d+'/story.json','w'),indent=1,ensure_ascii=False);voice(ep);open(hf,'w').write(h)
    st=C.compile_story(B,timing(ep),seed if seed is not None else sum(map(ord,ep)))
    json.dump(st,open(d+'/story.json','w'),indent=1,ensure_ascii=False);print('story',len(st['shots']),'shots');stills(ep)
def stills(ep):run(UVP+['engine/shot.py',ep,'stills']+[str(t) for t in shot_times(ep)])
def render(ep,wait=False,draft=False):
    log=D(ep)+'/render.log';N=int(timing(ep)['end']*(15 if draft else 30))
    p=subprocess.Popen(UVP+['engine/shot.py',ep,'video']+(['--draft'] if draft else []),cwd=ROOT,stdout=open(log,'w'),stderr=subprocess.STDOUT)
    print(f'rendering {N} frames in the background (pid {p.pid}); log: {log}. Expect ~{N*0.55/60:.0f} min here, faster with a GPU.',flush=True)
    if wait:
        while p.poll() is None:
            time.sleep(30);l=open(log).read().strip().splitlines();print(l[-1] if l else '...',flush=True)
        if p.returncode:sys.exit('render failed, see '+log)
def mix(ep):
    run(UVA+['engine/audio.py','mix',ep]);S=json.load(open(D(ep)+'/story.json'));L=S.get('loudness',{'target':-14.6,'limit':.84})
    I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-i',D(ep)+'/mix.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
    g=round(L['target']-I,2);out=D(ep)+f'/{ep}.mp4'
    run(['ffmpeg','-y','-v','error','-i',D(ep)+'/video.mp4','-i',D(ep)+'/mix.wav','-c:v','copy','-af',f"volume={g}dB,alimiter=limit={L['limit']}:level=false",'-ar','48000','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out])
    print('final',out,'gain',g,'dB')
def ears_ok(r):return bool(r.get('available')) and not r.get('sfx_off') and not r.get('clicks') and not r.get('cutoffs')
def qa(ep):
    d=D(ep);f=d+f'/{ep}.mp4';R={};S=json.load(open(d+'/story.json'));ok=True
    o=subprocess.run(['ffmpeg','-i',f,'-vf','blackdetect=d=0.05:pix_th=0.08,freezedetect=n=-60dB:d=0.4','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    R['black']=re.findall(r'black_start:([\d.]+)',o);R['frozen']=re.findall(r'freeze_start: ([\d.]+)',o)
    R['LUFS']=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]);R['truePeak']=float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',o)[-1])
    R['duration']=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    n=int(subprocess.check_output(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]))
    subprocess.run(f'ffmpeg -y -v error -i "{f}" -vf "select=eq(n\\,0)+eq(n\\,{n-1}),scale=540:960,tile=2x1" -frames:v 1 "{d}/loop.png"',shell=True,check=True)
    ps=subprocess.run(f'ffmpeg -i "{f}" -i "{f}" -filter_complex "[0:v]select=eq(n\\,{n-1}),setpts=N[a];[1:v]select=eq(n\\,0),setpts=N[b];[a][b]psnr" -f null -',shell=True,capture_output=True,text=True).stderr
    R['loopPSNR']=float(re.findall(r'average:([\d.inf]+)',ps)[-1].replace('inf','99'))
    # caption safe zone: away from the Shorts right rail (x>960 for y 900-1700) and the bottom title block (y>1560)
    caps=json.loads(subprocess.run(UVP+['engine/shot.py',ep,'caps'],cwd=ROOT,capture_output=True,text=True).stdout.strip().splitlines()[-1])
    boxes=json.loads(subprocess.run(UVP+['engine/shot.py',ep,'capbox']+[str((s+e)/2) for s,e,*_ in caps],cwd=ROOT,capture_output=True,text=True).stdout.strip().splitlines()[-1])
    bad=[(c[2],[round(v) for v in b]) for c,b in zip(caps,boxes) if b and (b[2]>960 or b[0]<60 or b[3]>1560 or b[1]<1100)]
    R['captions']=len(caps);R['captionsOutsideSafe']=bad;R['maxWordsPerCaption']=max(len(c[2].split()) for c in caps)
    # sfx sync: each cue's energy peak in sfx_only.wav vs. its scheduled time
    import numpy as np,wave
    w=wave.open(d+'/sfx_only.wav');x=np.abs(np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float));sr=w.getframerate()
    env=np.convolve(x,np.ones(480)/480,'same');off=[]
    for at,name,*al in json.load(open(d+'/cues.json')):
        if al and not al[0]:continue  # onset cues (slow attack), not peak-aligned
        a,b=int(max(0,at-.12)*sr),int((at+.12)*sr);
        # in sync if the envelope at the cue is near the window's max (overlapping cues can own the max)
        if b>a:i=int(at*sr);off.append((name,at,round((a+int(np.argmax(env[a:b])))/sr-at,3),round(float(env[i-240:i+240].max()/env[a:b].max()),2)))
    R['sfxOffsets_s']=off;R['sfxOffSync']=[o for o in off if o[3]<.7 and abs(o[2])>.06];R['sfxCount']=len(off);R['shots']=len(S['shots'])
    ts=shot_times(ep);ts=[min(t,R['duration']-.05) for t in ts]
    sel='+'.join(f'eq(n\\,{min(n-1,round(t*30))})' for t in ts)
    subprocess.run(f'ffmpeg -y -v error -i "{f}" -vf "select=\'{sel}\',scale=270:480,tile=8x{-(-len(ts)//8)}:padding=4" -frames:v 1 -vsync 0 "{d}/qa_sheet.png"',shell=True,check=True)
    sys.path.insert(0,E);import checks as _c
    run(UVP+['engine/shot.py',ep,'layout','6']);LY=json.load(open(d+'/layout.json'));TM=timing(ep);cuts=[T(ep,s['at']) for s in S['shots']]
    R['faceUnderCaption']=_c.face_overlap(LY);R['captionLinger']=_c.caption_linger(LY,TM['lines'],cuts);R['headCrop']=_c.head_crop(LY)
    R['likeAt']=_c.like_position(S,lambda x:T(ep,x),R['duration'])
    lay=not R['faceUnderCaption'] and not R['captionLinger'] and not R['headCrop'] and R['likeAt'] is not None and .33<=R['likeAt']<=.5 and 30<=R['duration']<=33
    import ears as _e;R['ears']={k:v for k,v in _e.ears(ep).items() if k not in ('events','items')}
    ok=lay and ears_ok(R['ears']) and not R['black'] and R['loopPSNR']>18 and -15.6<R['LUFS']<-14.2 and R['truePeak']<-1.4 and not bad and not R['sfxOffSync'] and R['maxWordsPerCaption']<=3
    R['PASS']=ok;json.dump(R,open(d+'/qa.json','w'),indent=1)
    for k,v in R.items():
        if k!='sfxOffsets_s':print(f'{k:22} {v}')
    print('beat sheet',d+'/qa_sheet.png','loop frames',d+'/loop.png')
    return ok
def log_built(ep,b):
    """append ep's row (arc, boss, setting) to log.md once, so ideas skips the combo and posted can mark it"""
    p=os.path.join(ROOT,'log.md');t=open(p).read()
    if re.search(rf'^\| {re.escape(ep)} \|',t,re.M):return
    open(p,'a').write(('' if t.endswith('\n') else '\n')+f"| {ep} | {b.get('arc_name','?')} | {b['boss']} | {b.get('setting','nest')} | built |\n")
def package(ep):
    d=D(ep);v=d+'/video.mp4'
    if not os.path.exists(v) or subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=height','-of','csv=p=0',v],capture_output=True,text=True).stdout.strip()!='1920':sys.exit('draft video, render final first')
    q=d+'/qa.json'
    if not os.path.exists(q) or json.load(open(q)).get('PASS') is not True:sys.exit('QA has not passed; run make.py qa '+ep+' first')
    S=json.load(open(d+'/story.json'));P=S.get('package',{})
    if os.path.exists(d+'/beats.json'):log_built(ep,json.load(open(d+'/beats.json')))
    if 'coverShot' in S:run(UVP+['engine/shot.py',ep,'cover',str(S['coverShot'].get('t',1.0)),'shot'])
    if 'coverShotB' in S:run(UVP+['engine/shot.py',ep,'cover',str(S['coverShotB'].get('t',1.0)),'shotB'])
    if 'coverShot' not in S and 'cover' in S:run(UVP+['engine/shot.py',ep,'cover',str(T(ep,S['cover']))])
    tags=P.get('tags','');assert len(tags)<500,f'tags {len(tags)} chars'
    md=f"# {ep}\n\n**Title:** {P.get('title','')}\n\n**Backups:**\n"+''.join(f'- {b}\n' for b in P.get('backups',[]))+f"\n**Description:**\n\n{P.get('description','')}\n\n**Tags** ({len(tags)} chars):\n\n{tags}\n\nCTR is not guaranteed; A/B the title and cover if Studio offers it.\n"
    open(d+'/package.md','w').write(md);print(md)
STAGE_OUT={'build':'story.json','render':'video.mp4','mix':'{ep}.mp4','qa':'qa.json','package':'package.md'}
def stage_output(ep,s):return os.path.join(D(ep),STAGE_OUT[s].format(ep=ep))
STAGES={'build':lambda ep:build(ep),'render':lambda ep:render(ep,True),'mix':lambda ep:mix(ep),'qa':lambda ep:qa(ep),'package':lambda ep:package(ep)}
def inputs_hash(ep):
    """what a build is made from: beats.json + engine defaults; a change re-runs build and everything after it"""
    import hashlib;h=hashlib.sha1()
    for f in (D(ep)+'/beats.json',os.path.join(E,'defaults.json')):
        if os.path.exists(f):h.update(open(f,'rb').read())
    return h.hexdigest()
def stage_done(ep,s):
    mk=D(ep)+'/.done/'+s;o=stage_output(ep,s)
    if not (os.path.exists(mk) and os.path.exists(o)):return False
    if s=='build':return open(mk).read()==inputs_hash(ep)
    if s=='qa':
        try:return json.load(open(o)).get('PASS') is True
        except ValueError:return False
    return True
def day(eps):
    """build -> render -> mix -> qa -> package for each episode, one at a time (renders are CPU-bound).
    A stage is skipped only if its done-marker AND its output exist (build: inputs unchanged; qa: PASS), so a crash,
    an edit or a wiped container resumes cleanly. A stage that runs clears its own and every later marker first.
    A failing stage stops that episode and moves on to the next."""
    R={};names=list(STAGES)
    for ep in eps:
        R[ep]={};os.makedirs(D(ep)+'/.done',exist_ok=True);dirty=False
        for i,s in enumerate(names):
            if not dirty and stage_done(ep,s):R[ep][s]='skip';continue
            dirty=True
            for later in names[i:]:
                if os.path.exists(D(ep)+'/.done/'+later):os.remove(D(ep)+'/.done/'+later)
            try:ok=STAGES[s](ep)
            except SystemExit as e:ok=False;print(ep,s,'stopped:',e)
            except Exception as e:ok=False;print(ep,s,'error:',repr(e))
            if ok is False:R[ep][s]='FAIL';break
            open(D(ep)+'/.done/'+s,'w').write(inputs_hash(ep) if s=='build' else '');R[ep][s]='ok'
    print('\n'+'ep'.ljust(20)+''.join(s.ljust(9) for s in STAGES))
    for ep,r in R.items():print(ep.ljust(20)+''.join(r.get(s,'-').ljust(9) for s in STAGES))
    return R
if __name__=='__main__':
    if sys.argv[1:2]==['day']:R=day(sys.argv[2:]);sys.exit(0 if all('FAIL' not in r.values() for r in R.values()) else 1)
    if sys.argv[1:2]==['ideas']:run(['python3','engine/ideas.py']);sys.exit()
    if len(sys.argv)<3:sys.exit(__doc__)
    c,ep=sys.argv[1],sys.argv[2]
    if c=='new':new(ep,sys.argv[sys.argv.index('--from')+1] if '--from' in sys.argv else '_template')
    elif c=='build':build(ep)
    elif c=='posted':
        p=os.path.join(ROOT,'log.md');t=open(p).read();t2=re.sub(rf'^(\| {re.escape(ep)} \|.*\| )\w+( \|)$',r'\1posted\2',t,flags=re.M)
        if t2==t:sys.exit(f'{ep} not in log.md')
        open(p,'w').write(t2);print('posted',ep)
    elif c=='voice':voice(ep)
    elif c=='align':align(ep)
    elif c=='retime':run(['python3','engine/audio.py','retime',ep])
    elif c=='stills':stills(ep)
    elif c=='render':render(ep,'--wait' in sys.argv,'--draft' in sys.argv)
    elif c=='mix':mix(ep)
    elif c=='qa':sys.exit(0 if qa(ep) else 1)
    elif c=='package':package(ep)
    elif c=='all':
        if not os.path.exists(D(ep)+'/timing.json'):voice(ep)
        stills(ep);render(ep,True);mix(ep)
        if not qa(ep):sys.exit('QA failed, see qa_sheet.png')
        package(ep)
    else:sys.exit(__doc__)
