import json,os,pytest,scenes,compile as C
EP='episodes/ep02_hatched'
B=json.load(open(os.path.join(C.ROOT,EP,'beats.json')));TM=json.load(open(os.path.join(C.ROOT,EP,'timing.json')))
def ctx(scene,seed=1,**beat):
    ids=list(TM['lines']);lid=[b['id'] for b in B['beats'] if b['scene']==scene][0];i=ids.index(lid)
    s,e=TM['lines'][lid][:2];nxt=TM['lines'][ids[i+1]][0] if i+1<len(ids) else TM['end']
    b={**[x for x in B['beats'] if x['id']==lid][0],**beat};text=b['line']
    return {'beat':b,'idx':i,'id':lid,'start':s,'end':e,'next':nxt,'total':TM['end'],'light':'dusk','seed':seed,'setting':'nest',
            'cuts':C.phrase_cuts(TM['words'][lid],text,s),'words':TM['words'][lid],'rel':lambda t:C.rel(lid,t,TM),
            'cast':{'K':{'size':3.9},'H':{'size':5.1},'C':{'size':1.6}},'boss':'hen','baby':'chick'}
@pytest.mark.parametrize('name',[k for k in scenes.SCENES])
def test_scene_starts_on_line_and_cuts_on_phrases(name):
    c=ctx('chase' if name not in [b['scene'] for b in B['beats']] else name);r=scenes.SCENES[name](c)
    ts=[C.T(TM,s['at']) for s in r['shots']]
    assert ts[0]==pytest.approx(c['start'] if c['idx'] else 0,abs=0.011)
    assert all(a<b for a,b in zip(ts,ts[1:])) and ts[-1]<c['next']
    ok=c['cuts']+[c['start']+w[0]-0.05 for w in c['words']]
    for t in ts[1:]:assert min(abs(t-m) for m in ok)<0.02 or c['end']<t<c['next'],(name,t)
def test_like_overlay_and_pls():
    o=scenes.SCENES['like'](ctx('like'))['shots'][0]['over']
    assert any(x['type']=='like' and x['hy']==1750 for x in o) and any(x.get('text')=='pls?' and x.get('anchor')=='K' for x in o)
def test_comment_guess_bubbles_in_frame():
    o=scenes.SCENES['comment'](ctx('comment',guesses=['A','B','C','D']))['shots'][0]['over'][0]
    assert o['texts']==['A','B','C','D'] and all(80<=x<=1000 and 200<=y<=1250 for x,y in o['at'])
def test_hook_pill_and_punch():
    s=scenes.SCENES['hook'](ctx('hook',pill='HE STOLE IT?!'))['shots'][0]
    assert s['over'][0]['text']=='HE STOLE IT?!' and s['over'][0]['y']==230 and min(s['cam']['punch'])>=0.06
def test_seed_changes_hook_camera():
    a=scenes.SCENES['hook'](ctx('hook',seed=0))['shots'][0]['cam'];b=scenes.SCENES['hook'](ctx('hook',seed=1))['shots'][0]['cam']
    assert a!=b
def test_boss_shout_follows_boss():
    c=ctx('chase');c['boss']='duck';assert scenes.SCENES['chase'](c)['shots'][0]['over'][0]['text']=='QUACK!'
