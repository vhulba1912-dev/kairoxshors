"""Ears: earshot listening checks + model-free click / cut-off checks.  python engine/ears.py <ep>
earshot (github.com/Leonxlnx/earshot) lives in its own venv (EARSHOT_PY), because its torch pin needs a blocked index;
listen() calls it in one subprocess so the models load once."""
import os,sys,json,subprocess,glob
import numpy as np
PY=os.environ.get('EARSHOT_PY',os.path.expanduser('~/.cache/kx/earshot_venv/bin/python'))
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def score_sync(cues,events,tol=0.08):
    """cue times with no event within +-tol"""
    ev=np.asarray(events,float)
    return [c for c in cues if not len(ev) or np.min(np.abs(ev-c))>tol]

def find_clicks(x,sr,ratio=12.0,floor=0.5,skip=()):
    """times of single-sample spikes: |2nd difference| > floor and far above its local level (a click, not a loud
    transient). skip: (a,b) windows to ignore, e.g. percussive SFX whose crackle is designed (calibrated on ep02)."""
    x=np.asarray(x,float);d=np.abs(np.diff(x,2));w=int(sr*0.01)
    loc=np.sqrt(np.convolve(d*d,np.ones(w)/w,'same'))+1e-9
    hits=np.where((d>floor)&(d>ratio*np.median(loc)+4*loc*0))[0]
    hits=[i for i in hits if d[i]>ratio*np.median(d[max(0,i-w):i+w])]
    out=[]
    for i in hits:
        t=round((i+1)/sr,3)
        if any(a<=t<=b for a,b in skip):continue
        if not out or t-out[-1]>0.05:out.append(t)
    return out

def is_cut_off(x,sr,tail=0.03,db=-30.0):
    """True if the last `tail` s are still within `db` of the file's loudest 30 ms (sound stops mid-word)"""
    x=np.asarray(x,float);n=int(sr*tail)
    if len(x)<2*n:return False
    r=np.sqrt(np.convolve(x*x,np.ones(n)/n,'valid'));return 20*np.log10(r[-1]/(r.max()+1e-12)+1e-12)>db

def _read(path,sr=48000):
    return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',path,'-ac','1','-ar',str(sr),'-f','f32le','-']),np.float32),sr

SCRIPT=r'''
import sys,json
from earshot import api
mp4,cues,png=sys.argv[1:4]
tl=api.timeline(mp4,video=mp4,cues=cues,cache=False)
api.sheet(mp4,png,video=mp4,cues=cues,tl=tl)
sy=(tl.get('sync') or {}).get('cues') or {}
print('@@'+json.dumps({'items':sy.get('items',[]),'stats':sy.get('stats',{}),'summary':tl.get('summary'),
 'loudness':tl.get('loudness'),'events':[{k:e.get(k) for k in ('t','label','prominence_db','shape')} for e in tl.get('events',[])]},default=str))
'''

def listen(mp4,cues,png=None):
    """earshot timeline + sheet. cues: [{'t','id'}]. Returns {'available',...}; never raises for a missing install."""
    if not os.path.exists(PY):return {'available':False,'why':f'earshot python not found: {PY}'}
    png=png or os.path.splitext(mp4)[0]+'_ears.png'
    p=subprocess.run([PY,'-c',SCRIPT,mp4,json.dumps(cues),png],capture_output=True,text=True)
    line=[l for l in p.stdout.splitlines() if l.startswith('@@')]
    if p.returncode or not line:return {'available':False,'why':(p.stderr or p.stdout).strip()[-400:]}
    r=json.loads(line[-1][2:]);r['available']=True;r['sheet']=png
    r['sfx_off']=[(i['t'],i.get('id')) for i in r['items'] if i['status'] in ('no sound','off')]
    return r

def ears(ep):
    d=os.path.join(ROOT,'episodes',ep);mp4=f'{d}/{ep}.mp4'
    CU=json.load(open(d+'/cues.json'));cues=[{'t':round(c[0],3),'id':c[1]} for c in CU if len(c)<3 or c[2]]  # slow-attack cues have no onset to find
    R=listen(mp4,cues,d+'/ears.png')
    x,sr=_read(mp4);R['clicks']=find_clicks(x,sr,skip=[(c[0]-0.02,c[0]+0.6) for c in CU])
    R['cutoffs']=[os.path.basename(f) for f in sorted(glob.glob(d+'/vo/*.wav')) if is_cut_off(*_read(f))]
    json.dump(R,open(d+'/ears.json','w'),indent=1);return R

if __name__=='__main__':
    r=ears(sys.argv[1]);print({k:r.get(k) for k in ('available','sfx_off','clicks','cutoffs','stats','sheet','why')})
