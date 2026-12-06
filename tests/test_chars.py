import os,sys,json,pytest
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'engine'))
BOSSES=['hen','duck','owl','swan'];BABIES=['chick','duckling','owlet','cygnet']
BM=['happy','sad','cry','angry','shock','scared','love','guilty','determined','joy','hope']
CM=['curious','peeping','sleepy','joy','scared','sad','happy','cry','angry','shock']
JS='''async([kinds,bm,cm])=>{const CH=await import('./chars.js');const out={};
 for(const k of kinds){const baby=%s.includes(k);for(const m of (baby?cm:bm))for(const f of baby?[{},{run:1},{hop:1,tears:.6}]:[{},{run:1},{sit:1,tears:.6}]){
  const c=document.createElement('canvas');c.width=c.height=600;const g=c.getContext('2d');g.lineJoin=g.lineCap='round';
  const key=k+'/'+m+'/'+Object.keys(f).join('+');
  try{g.translate(300,330);g.scale(baby?.9:.75,baby?.9:.75);CH[k](g,.5,{mood:m,...f});
   const d=g.getImageData(0,0,600,600).data;let n=0,h=0;for(let i=3;i<d.length;i+=4){if(d[i])n++;h=(h*31+d[i-3]+d[i-2]*7+d[i-1]*13+d[i])|0;}
   out[key]={fill:n/360000,hash:h};}catch(e){out[key]={err:String(e)};}}}
 return out;}'''%json.dumps(BABIES)

def render(kinds):
    import serve
    from playwright.sync_api import sync_playwright
    s,u=serve.start();errs=[]
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(**serve.LAUNCH);g=b.new_page();g.on('pageerror',lambda x:errs.append(str(x)))
            g.goto(u+'engine/sheet.html?m=none');r=g.evaluate(JS,[kinds,BM,CM]);b.close()
    finally:s.shutdown()
    return r,errs

@pytest.fixture(scope='module')
def cards():return render(BOSSES+BABIES)

def test_every_kind_mood_flag_draws(cards):
    r,errs=cards;assert not errs
    bad={k:v for k,v in r.items() if 'err' in v or v['fill']<0.05}
    assert not bad,bad

def test_new_kinds_differ_from_hen_and_chick(cards):
    r,_=cards
    for a,b in [('duck','hen'),('owl','hen'),('swan','hen'),('duckling','chick'),('owlet','chick'),('cygnet','chick')]:
        m='sad' if a in BOSSES else 'curious'
        assert r[f'{a}/{m}/']['hash']!=r[f'{b}/{m}/']['hash']

BJS='''async()=>{const CH=await import('./chars.js');const h=(f,o)=>{const c=document.createElement('canvas');c.width=c.height=600;const g=c.getContext('2d');g.translate(300,330);g.scale(.75,.75);f(g,.5,o);
 const d=g.getImageData(0,0,600,600).data;let x=0;for(let i=0;i<d.length;i+=4)x=(x*31+d[i]+d[i+1]*7+d[i+2]*13)|0;return x;};
 return {k:[h(CH.kairox,{hold:1,holdChick:'joy'}),h(CH.kairox,{hold:1,holdChick:'joy',baby:'owlet'})],e:[h(CH.eggc,{open:1}),h(CH.eggc,{open:1,baby:'owlet'})]};}'''

def test_held_and_hatching_baby_kind():
    import serve
    from playwright.sync_api import sync_playwright
    s,u=serve.start()
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(**serve.LAUNCH);g=b.new_page();g.goto(u+'engine/sheet.html?m=none');r=g.evaluate(BJS);b.close()
    finally:s.shutdown()
    assert r['k'][0]!=r['k'][1] and r['e'][0]!=r['e'][1]
