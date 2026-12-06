"""Word timings for captions: python engine/align.py <ep>  (needs faster-whisper)
Transcribes each vo/<id>.wav, matches the words to the line's caption text and writes timing.json "words":
{line: [[start, end], ...]} with one entry per caption word (seconds from the line start, so retime keeps them). Also prints any misheard words."""
import sys,os,json,re,subprocess,difflib
import numpy as np
from faster_whisper import WhisperModel
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=os.path.join(ROOT,'episodes',sys.argv[1])
TM=json.load(open(D+'/timing.json'));m=WhisperModel('base.en',compute_type='int8')
NUM={'3':'three','100':'hundred'};STOP={'a','an','the','and','to','of'}
norm=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
KEEP=TM.get('wordsrc')=='tts'  # TTS gave exact word times: only run the misheard-word check
TM.setdefault('words',{});TM['misheard']={}
for k,(s,e,text) in TM['lines'].items():
    a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'{D}/vo/{k}.wav','-ar','16000','-ac','1','-f','f32le','-']),np.float32)
    H=[(norm(w.word),w.start,w.end) for sg in m.transcribe(a,word_timestamps=True)[0] for w in sg.words]
    H=[(NUM.get(w,w),a0,b0) for w,a0,b0 in H if w]
    T=[NUM.get(norm(w),norm(w)) for w in re.sub(r'\s*/\s*',' ',text).split()]
    out=[None]*len(T);sm=difflib.SequenceMatcher(a=T,b=[h[0] for h in H],autojunk=False)
    for blk in sm.get_matching_blocks():
        for i in range(blk.size):out[blk.a+i]=[H[blk.b+i][1],H[blk.b+i][2]]
    miss=[T[i] for i,x in enumerate(out) if x is None]
    # fill unmatched words by interpolating between their matched neighbours
    for i in range(len(out)):
        if out[i] is None:
            p=next((out[j][1] for j in range(i-1,-1,-1) if out[j]),0.0);q=next((out[j][0] for j in range(i+1,len(out)) if out[j]),e-s)
            n=next((j for j in range(i+1,len(out)) if out[j]),len(out))-i;out[i]=[p,p+(q-p)/(n+1)]
    if not (KEEP and k in TM['words']):TM['words'][k]=[[round(a0,3),round(b0,3)] for a0,b0 in out]  # relative to the line start
    if miss:  # base.en drops small words ("a hundred"): confirm with small.en before calling a line misheard
        global SM
        SM=SM if 'SM' in globals() else WhisperModel('small.en',compute_type='int8')
        heard={NUM.get(norm(w),norm(w)) for s2 in SM.transcribe(a)[0] for w in s2.text.split()}
        miss=[w for w in miss if w not in heard and w not in STOP]  # weak function words are not worth a re-voice
    if miss:TM['misheard'][k]=miss
    print(k,' '.join(h[0] for h in H),'| unmatched:',miss if miss else '-')
json.dump(TM,open(D+'/timing.json','w'),indent=1)
