"""beats.json + timing.json -> story.json.   python engine/compile.py <ep> [seed]
A beat is one narrated line tagged with a scene type; engine/scenes.py turns each into shots cut on the line's
phrase starts (Kokoro word times). This module owns everything that is a format rule rather than a look:
lines, captions, cast, light arc, like-prompt placement, whips + swishes, music bed, loop shot, length limits."""
import os,sys,json,re,copy
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
DEF=json.load(open(os.path.join(ROOT,'engine','defaults.json')))
MAX_LEN=33.0;LIKE=(0.33,0.5)

def T(tm,x):
    """time expression ("c", "c+0.5", "c.end-0.1", "END-0.62", number) -> seconds"""
    if isinstance(x,(int,float)):return float(x)
    m=re.match(r'^\s*([A-Za-z0-9_]+)(\.end)?\s*([+-]\s*[\d.]+)?\s*$',x);L=tm['lines']
    b=tm['end'] if m[1]=='END' else (L[m[1]][1] if m[2] else L[m[1]][0])
    return b+(float(m[3].replace(' ','')) if m[3] else 0)

def phrase_cuts(words,text,line_start):
    """absolute start time of each '/' phrase: the line start, then each later phrase's first word - 0.05"""
    out=[line_start];i=0
    for seg in re.split(r'\s*/\s*',text)[:-1]:
        i+=len(seg.split())
        if i<len(words):out.append(line_start+words[i][0]-0.05)
    return out

def lines_from_beats(beats):
    ids=iter('abcdefghijklmnopqrstuvwxyz');out=[]
    for b in beats['beats']:
        L={'id':b.get('id') or next(ids),'text':b['line']}
        for k in ('say','gap','speed','pitch','soft'):
            if k in b:L[k]=b[k]
        L.setdefault('speed',1.15);L.setdefault('gap',0.22);out.append(L)
    return out

def light_for(beats,i):
    b=beats['beats'][i]
    if 'light' in b:return b['light']
    arc=beats.get('arc',['gold']);return arc[min(len(arc)-1,i*len(arc)//len(beats['beats']))]

def rel(lid,t,tm):
    """seconds -> 'id+x' relative to a line start, so a retime keeps cuts on their words"""
    d=round(t-tm['lines'][lid][0],2);return lid if d==0 else f'{lid}{"+" if d>0 else "-"}{abs(d)}'

def music_part(mood,a,b):
    m=dict(DEF['moods'][mood]);return {'type':'arp','from':a,'to':b,**m}

SETTINGS=('nest','pond','barn','snow')  # world.js dresses the shared forest edge for each
def compile_story(beats,tm,seed=1):
    import scenes
    if tm['end']>MAX_LEN:sys.exit(f"script too long: {tm['end']:.1f} s, {tm['end']-MAX_LEN:.1f} s over {MAX_LEN:.0f} s; cut words or gaps")
    lines=lines_from_beats(beats);ids=[L['id'] for L in lines];n=len(ids)
    st={k:copy.deepcopy(DEF[k]) for k in ('polish','start','tail','cardTint','voice','loudness')}
    st['setting']=beats.get('setting','nest')
    if st['setting'] not in SETTINGS:sys.exit(f"unknown setting {st['setting']!r}; use one of {', '.join(SETTINGS)}")
    st['world']=beats.get('world',{'nestEgg0':False})  # episode-wide default; film.js resets props to it every frame
    st.update(title=beats.get('title',''),lines=lines,captions={**DEF['captions'],'keys':beats.get('keys',[])},
              cast={'K':{'draw':'kairox','size':DEF['sizes']['kairox'],'p':{'baby':beats['baby']}},'H':{'draw':beats['boss'],'size':DEF['sizes'][beats['boss']]},
                    'C':{'draw':beats['baby'],'size':DEF['sizes'][beats['baby']]},'E':{'draw':'eggc','size':DEF['sizes']['eggc'],'p':{'baby':beats['baby']}}},
              shots=[],sfx=[],fx={'whips':[],'dips':[],'flashes':[]},music={'level':DEF['music_level'],'parts':[]},package=beats.get('package',{}))
    for i,(b,lid) in enumerate(zip(beats['beats'],ids)):
        s,e=tm['lines'][lid][:2];text=lines[i]['text']
        nxt=tm['lines'][ids[i+1]][0] if i+1<n else tm['end']
        ctx={'beat':b,'idx':i,'id':lid,'start':s,'end':e,'next':nxt,'total':tm['end'],'light':light_for(beats,i),'seed':seed,
             'cuts':phrase_cuts(tm['words'][lid],text,s),'words':tm['words'][lid],'setting':beats.get('setting','nest'),
             'rel':lambda t,lid=lid:rel(lid,t,tm),'cast':st['cast'],'boss':beats['boss'],'baby':beats['baby']}
        if b.get('shots'):r={'shots':copy.deepcopy(b['shots'])}
        else:r=scenes.SCENES.get(b['scene'],scenes.SCENES['wide'])(ctx)
        sh=r['shots']
        if i and r.get('whip',True):  # a whip + swish on every scene change
            w=rel(lid,s-0.06,tm);sh[0]['at']=w;st['fx']['whips'].append(w);st['sfx'].append({**DEF['swish'],'at':w})
        if i==0:sh[0]['at']=0
        if b['scene']=='like' and not any(o.get('type')=='like' for o in sh[0].get('over',[])):
            sh[0].setdefault('over',[]).append({'type':'like','hit':0.5,'y':250,'hy':1750})
        st['shots']+=sh;st['sfx']+=r.get('sfx',[])
        for k in ('dips','flashes'):st['fx'][k]+=r.get('fx',{}).get(k,[])
        st['music']['parts'].append(music_part(r.get('mood',scenes.MOOD.get(b['scene'],'sad')),0 if i==0 else lid,rel(ids[i+1],nxt-0.1,tm) if i+1<n else 'END'))
        st['music']['parts']+=r.get('music',[])
    like=[T(tm,s['at']) for s in st['shots'] if any(o.get('type')=='like' for o in s.get('over',[]))]
    if not like:sys.exit('no like prompt: tag one beat scene "like"')
    f=like[0]/tm['end']
    if not LIKE[0]<=f<=LIKE[1]:sys.exit(f'like prompt at {f:.0%} of the video; it must land at 33-50%: move the like beat')
    st['shots'].append({'at':'END-0.62','repeat':0,'uOffset':-0.62,'note':'loop: the last frames are the opening'})
    w='END-0.62';st['fx']['whips'].append(w);st['sfx'].append({**DEF['swish'],'at':w})
    st['cover']=beats.get('cover') or rel(ids[n//2],tm['lines'][ids[n//2]][0]+0.8,tm)
    return st

if __name__=='__main__':
    ep=sys.argv[1];d=os.path.join(ROOT,'episodes',ep);seed=int(sys.argv[2]) if len(sys.argv)>2 else sum(map(ord,ep))
    st=compile_story(json.load(open(d+'/beats.json')),json.load(open(d+'/timing.json')),seed)
    json.dump(st,open(d+'/story.json','w'),indent=1,ensure_ascii=False);print('story',d+'/story.json',len(st['shots']),'shots')
