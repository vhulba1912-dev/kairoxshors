import json,os,copy,pytest,compile as C
EP='episodes/ep02_hatched'
def load():
    return json.load(open(os.path.join(C.ROOT,EP,'beats.json'))),json.load(open(os.path.join(C.ROOT,EP,'timing.json')))
def test_phrase_cuts():
    _,tm=load();s=tm['lines']['b'][0];w=tm['words']['b']
    cuts=C.phrase_cuts(w,'He kept it / safe and warm, / every night, / a hundred days.',s)
    assert len(cuts)==4 and cuts[0]==pytest.approx(s)
    assert cuts[1]==pytest.approx(s+w[3][0]-0.05) and cuts[3]==pytest.approx(s+w[8][0]-0.05)
def test_lines_from_beats():
    b,_=load();L=C.lines_from_beats(b)
    assert [l['id'] for l in L]==['a','b','c','e','d','f','g','h','i','w','j','k']
    assert L[0]['say']=='The egg, he stole... was hers.' and L[8]['gap']==1.5
def test_compile_shape():
    b,tm=load();st=C.compile_story(b,tm,seed=1);T=lambda x:C.T(tm,x)
    ats=[T(s['at']) for s in st['shots']]
    assert ats[0]==0 and st['shots'][-1].get('repeat')==0
    assert all(x<y for x,y in zip(ats,ats[1:]))
    marks=[]
    for L in st['lines']:
        s,e=tm['lines'][L['id']][:2];marks+=[s]+[s+w[0]-0.05 for w in tm['words'][L['id']]]
    ends=[tm['lines'][L['id']][1] for L in st['lines']];starts=[tm['lines'][L['id']][0] for L in st['lines']]+[tm['end']]
    in_gap=lambda x:any(e<x<starts[i+1] for i,e in enumerate(ends))
    for x in ats[1:-1]:assert min(abs(x-m) for m in marks)<=0.07 or in_gap(x),x
    like=[T(s['at']) for s in st['shots'] if any(o.get('type')=='like' for o in s.get('over',[]))]
    assert like and 0.33<=like[0]/tm['end']<=0.5
    assert st['captions']['keys'] and st['lines'][0]['text']==b['beats'][0]['line']
    assert st['cast']['H']['draw']=='hen' and st['cast']['C']['draw']=='chick'
def test_compile_rejects_overlong():
    b,tm=load();tm=copy.deepcopy(tm);tm['end']=34.0
    with pytest.raises(SystemExit,match='1.0 s over 33 s'):C.compile_story(b,tm,seed=1)
def test_compile_rejects_like_out_of_range():
    b,tm=load();tm=copy.deepcopy(tm);L=tm['lines']['d'];tm['lines']['d']=[2.0,2.0+L[1]-L[0],L[2]]  # like line voiced at 6%
    with pytest.raises(SystemExit,match='like'):C.compile_story(b,tm,seed=1)
def test_stolen_nest_egg_hidden_episode_wide():   # the egg was stolen before frame 0; no shot may show it in the nest
    b,tm=load();st=C.compile_story(b,tm,seed=1)
    assert st['world']=={'nestEgg0':False}
    b2=dict(b,world={'nestEgg0':True});assert C.compile_story(b2,tm,seed=1)['world']=={'nestEgg0':True}
def test_settings_flow_to_story():
    b,tm=load()
    for s in ('nest','pond','barn','snow'):assert C.compile_story(dict(b,setting=s),tm,seed=1)['setting']==s
    with pytest.raises(SystemExit,match='unknown setting'):C.compile_story(dict(b,setting='moon'),tm,seed=1)

def test_held_and_hatching_baby_follow_episode_baby():
    b,tm=load();b=dict(b,boss='owl',baby='owlet');st=C.compile_story(b,tm,seed=1)
    assert st['cast']['K']['p']['baby']=='owlet' and st['cast']['E']['p']['baby']=='owlet'
