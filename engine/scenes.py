"""Scene types: ctx -> {'shots':[...], 'sfx':[...], 'fx':{...}, 'music':[...], 'mood':str, 'whip':bool}.
ctx (from compile.py): beat, idx, id, start, end, next, total, light, seed, cuts (phrase starts, s), words, setting, rel(t).
Looks are ported from ep02's hand-tuned shots; positions come from the setting's anchors, heights from the cast sizes.
Framing rules (LESSONS.md): world +x is screen-left; close-ups aim low so faces sit above the captions (y≈1300);
ground-level babies get a camera looking down; punches start at u>=0.06."""
import json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEF=json.load(open(os.path.join(ROOT,'engine','defaults.json')))
MOOD={'hook':'sad','carry':'warm','hatch':'warm','talk':'warm','like':'warm','chase':'tense','turn':'still','freeze':'still',
      'reunion':'hope','sacrifice':'sad','watcher':'eerie','comment':'eerie','loop':'eerie','react':'sad','wide':'sad'}
# setting anchors (x,z): home = Kairox's plot, nest = the boss's nest, meet = where they meet, path = halfway
ANCHORS={'nest':{'home':(12.0,17.0),'nest':(-6.0,63.0),'meet':(-2.5,55.0),'path':(0.2,40.5),'woods':(-6.0,66.0)}}
SHOUT={'hen':'BAWK!','duck':'QUACK!','owl':'HOOT!','swan':'HISS!'}
PEEP={'chick':'peep!','duckling':'quack!','owlet':'hoo!','cygnet':'peep!'}

def A(ctx,k):return ANCHORS.get(ctx['setting'],ANCHORS['nest'])[k]
def sz(ctx,who):  # size ratio vs the ep02 reference cast, so framing scales with a bigger/smaller boss or baby
    c=ctx.get('cast',{});ref={'H':5.1,'C':1.6,'K':3.9}[who];return c.get(who,{}).get('size',ref)/ref
def var(ctx,n=3):return (ctx['seed']+ctx['idx'])%n
def push(at,frm,to,fov,**k):return {'preset':'push','at':at,'from':frm,'to':to,'fov':fov,**k}
def T(ctx,t):return ctx['rel'](t)
def times(ctx,n,tail=False):
    """up to n shot starts: the line start, then phrase cuts spaced >=0.6 s apart; tail=True adds one in the gap after the line"""
    out=[ctx['start']]
    for c in ctx['cuts'][1:]:
        if len(out)<n and c-out[-1]>=0.6 and ctx['next']-c>=0.6:out.append(c)
    if tail and ctx['next']-ctx['end']>=0.5 and ctx['end']-out[-1]>=0.6:out.append(ctx['end']+0.04)
    return out
def say(ctx,k,d=None):return ctx['beat'].get(k,d)
def boss(ctx):return ctx.get('boss','hen')
def baby(ctx):return ctx.get('baby','chick')

def hook(ctx):
    hx,hz=A(ctx,'home');nx,nz=A(ctx,'nest');t=times(ctx,2);v=var(ctx)
    s0={'at':0,'light':ctx['light'],'blur':4,'cam':push([hx+.5,1.2,hz+.6],[(0,.3,-.4)[v],.9,-7.8],[0,.8,-6.9],48,dur=.95,punch=[.06,.42],shake=.03),
        'chars':[{'id':'E','x':hx,'z':hz,'crack':[[0,.3],[.42,.75,'l']],'wob':1},{'id':'K','x':hx+1.6,'z':hz+2.8,'mood':'scared','y':{'v':0,'abs':[.12,14]}},
                 {'id':'H','x':hx-1.8,'z':hz+10,'mood':'sad','tears':.5,'look':6}],
        'over':[{'type':'pill','text':say(ctx,'pill','IT WAS HERS?!'),'color':'#e8433f','y':230,'pop':5,'from':.05}]}
    sh=[s0]
    if len(t)>1:
        h=sz(ctx,'H');sh.append({'at':T(ctx,t[1]),'light':ctx['light'],'blur':6,'world':{'nestEgg0':False},'cam':push([nx,2.25*h,nz],[-.6,.45*h,-8*h],[-.4,.35*h,-6.4*h],44),
            'chars':[{'id':'H','x':nx,'z':nz,'mood':'sad','sit':1,'ground':.5,'tears':[[0,.25],[.5,.7]],'look':-4}],
            **({'over':[{'type':'pill','text':say(ctx,'pill2'),'color':'#e8433f','y':260,'pop':5,'from':.08}]} if say(ctx,'pill2') else {})})
    return {'shots':sh,'sfx':[{'name':'crack','at':0.02,'amp':.5},{'name':'crack','at':0.42,'amp':.35,'rate':1.1}]}

def carry(ctx):
    hx,hz=A(ctx,'home');t=times(ctx,2);sh=[{'at':T(ctx,t[0]),'light':'night','blur':5,'cam':push([hx-.4,2.2,hz],[1.1,.45,-6.6],[.7,.3,-5.2],44),
        'chars':[{'id':'K','x':hx-.4,'z':hz,'mood':'happy','hold':1,'tilt':{'v':0,'sin':[.05,2.2]}}],'over':[{'type':'sparkles','anchor':'K','dy':-.4,'n':6,'r':190,'s':16,'from':.3}]}]
    sfx=[]
    if len(t)>1:
        d=ctx['next']-t[1];n=say(ctx,'days',100)
        sh.append({'at':T(ctx,t[1]),'light':[[0,'night'],[.25,'day'],[.4,'night'],[.6,'gold'],[.75,'night'],[.95,'day'],[1.08,'night']],
            'cam':{'preset':'orbit','center':[hx,hz],'r':7.4,'a0':-.7,'a1':.25,'h':3.1,'look':[hx-.4,1.3,hz],'fov':50},
            'chars':[{'id':'E','x':hx+.4,'z':hz,'glow':.6},{'id':'K','x':hx-1.4,'z':hz+.3,'mood':[[0,'happy'],[.7,'sad'],[1.0,'happy']],'look':8}],
            'over':[{'type':'pill','text':'DAY {n}','num':[[0,1],['78%',n,'l']],'color':'#6a3df0','y':250,'pulse':[.06,16]}]})
        sfx.append({'name':'tick','at':T(ctx,t[1]+.07),'amp':.16,'rate':1.3,'rateStep':.03,'len':.12,'cue':False,'n':10,'span':min(1.1,d*.7),'pow':1.2})
    return {'shots':sh,'sfx':sfx}

def hatch(ctx):
    hx,hz=A(ctx,'home');t=times(ctx,3);p=PEEP.get(baby(ctx),'peep!');c=sz(ctx,'C')
    sh=[{'at':T(ctx,t[0]),'light':'day','blur':6,'cam':push([hx,1.05,hz],[0,.4,-3.6],[0,.3,-2.9],42,punch=[.06,.55]),
         'chars':[{'id':'E','x':hx,'z':hz,'crack':[[0,.2],[.45,1,'l']],'wob':[[0,1],[.55,0,'step']],'open':[[.55,0],[.95,1,'out']],'mood':'curious','glow':[[.4,0],[.6,1],[1.1,.3]]}],
         'over':[{'type':'sparkles','from':.55,'anchor':'E','dy':.2,'n':9,'r':230,'s':24}]}]
    sfx=[{'name':'crack','at':T(ctx,t[0]+.35),'amp':.55,'rate':.9}];fl=[T(ctx,t[0]+.55)]
    if len(t)>1:
        sh.append({'at':T(ctx,t[1]),'light':'day','blur':7,'cam':push([hx,.75*c,hz-.4],[-.3,.45,-3.2*c],[-.2,.35,-2.5*c],40),
            'chars':[{'id':'K','x':hx-1.7,'z':hz+.9,'mood':'joy'},{'id':'C','x':hx,'z':hz-.4,'mood':[[0,'curious'],[.45,'peeping']],'shell':1,'hop':[.12,9]}],
            'over':[{'type':'word','from':.5,'text':p,'anchor':'C','dy':.55,'dx':150,'size':66,'bubble':1,'color':'#ff8a2a','rot':.1}]})
        sfx.append({'name':'peep1','at':T(ctx,t[1]+.5),'amp':.35})
    if len(t)>2:
        d=ctx['next']-t[2]
        sh.append({'at':T(ctx,t[2]),'light':'day','blur':3,'cam':{'preset':'side','z':{'lin':[13.0,2.4]},'x':-7.6,'h':2.0,'ly':1.4,'fov':50},
            'chars':[{'id':'K','x':0,'z':{'lin':[13.8,2.4]},'mood':'joy','run':.55,'look':-8},{'id':'C','x':0,'z':{'lin':[12.3,2.4]},'mood':'joy','run':.8,'hop':[.35,11]}],
            'over':[{'type':'hearts','from':min(.6,d*.4),'x':540,'y':1150,'n':6}]})
    return {'shots':sh,'sfx':sfx,'fx':{'flashes':fl}}

def talk(ctx):
    px,pz=A(ctx,'path');nx,nz=A(ctx,'nest');t=times(ctx,2);h=sz(ctx,'H')
    sh=[{'at':T(ctx,t[0]),'light':ctx['light'],'blur':3,'cam':{'pos':[px-1.6,2.7,{'lin':[pz-6.3,1.7]}],'look':[px,1.5,{'lin':[pz,1.7]}],'fov':50},
         'chars':[{'id':'K','x':px,'z':{'lin':[pz,1.7]},'mood':'determined','run':.45,'hold':1,'holdChick':'curious'}]}]
    if len(t)>1:
        sh.append({'at':T(ctx,t[1]),'light':ctx['light'],'blur':4,'world':{'nestEgg0':False},'cam':{'pos':[nx+2.6,2.3*h,{'lin':[nz-13.8*h,.5]}],'look':[nx+.4,1.9*h,nz-1],'fov':46},
            'chars':[{'id':'H','x':nx,'z':nz,'mood':'sad','sit':1,'ground':.5,'tears':.3}]})
    return {'shots':sh}

def like(ctx):
    mx,mz=A(ctx,'meet');nx,nz=A(ctx,'nest');h=sz(ctx,'H');sh=[{'at':T(ctx,ctx['start']),'light':ctx['light'],'blur':7,'world':{'nestEgg0':False},
        'cam':push([mx-.1,1.95,mz+.6],[.5,.2,-6.6],[.4,.15,-5.6],44),
        'chars':[{'id':'K','x':mx-.1,'z':mz+.6,'mood':'happy','hold':1,'holdChick':[[0,'curious'],[.9,'joy']],'look':-8}],
        'over':[{'type':'like','hit':.5,'y':250,'hy':1750},{'type':'word','from':.62,'text':'pls?','anchor':'K','dy':-.42,'dx':-320,'size':64,'bubble':1,'color':'#ff8a2a','rot':-.08,'rise':10}]}]
    sfx=[{'name':'click','at':T(ctx,ctx['start']+.44),'amp':.45},{'name':'pop','at':T(ctx,ctx['start']+.52),'amp':.24}]
    if ctx['next']-ctx['end']>=0.4:  # the boss notices them, in the held gap after the line
        sh.append({'at':T(ctx,ctx['end']+.04),'light':ctx['light'],'blur':8,'world':{'nestEgg0':False},'cam':push([nx,1.55*h,nz],[0,1.0*h,-6.8*h],[0,.95*h,-5.6*h],40,punch=[.38]),
            'chars':[{'id':'H','x':nx,'z':nz,'mood':[[0,'sad'],[.38,'shock']],'sit':1,'ground':.5,'tears':.2,'look':[[0,-4],[.38,10,'step']]}]})
        sfx.append({'name':'heart','at':T(ctx,ctx['end']+.42),'amp':.5,'align':False})
    return {'shots':sh,'sfx':sfx}

def chase(ctx):
    nx,nz=A(ctx,'nest');mx,mz=A(ctx,'meet');t=times(ctx,3);h=sz(ctx,'H')
    sh=[{'at':T(ctx,t[0]),'light':ctx['light'],'blur':4,'world':{'nestEgg0':False},'cam':{'pos':[nx+.7,1.1*h,[[0,nz-5.8*h],[1.1,nz-6.6*h]]],'look':[nx,2.8*h,nz],'fov':50,'shake':{'v':.02,'abs':[.04,9]},'punch':[.1]},
         'chars':[{'id':'H','x':nx,'z':nz,'mood':'angry','y':[[0,0],[.25,.6,'out']],'scale':1.08}],
         'over':[{'type':'word','from':.12,'text':SHOUT.get(boss(ctx),'BAWK!'),'x':540,'y':520,'size':110,'color':'#e8433f','rot':-.1,'rise':20}]}]
    sfx=[{'name':'cluck','at':T(ctx,t[0]+.12),'amp':.29}]
    if len(t)>1:
        sh.append({'at':T(ctx,t[1]),'light':ctx['light'],'blur':4,'world':{'nestEgg0':False},'cam':{'preset':'chase','z':{'lin':[mz,-7.5]},'h':3.4,'ly':1.4,'fov':54},
            'chars':[{'id':'K','x':{'v':.6,'sin':[.35,3]},'z':{'lin':[mz-1.4,-7.5]},'mood':'scared','run':1,'hold':1,'holdChick':'scared'},
                     {'id':'H','x':{'v':-.9,'abs':[.25,8]},'z':{'lin':[mz+3.4,-8]},'y':{'v':.8,'abs':[.4,8]},'tilt':{'v':-.15,'abs':[.08,8]},'scale':1.4,'mood':'angry','run':1}],
            'over':[{'type':'lines','n':12,'dir':1,'alpha':.5}]})
        sfx.append({'name':'cluck','at':T(ctx,t[1]+.22),'amp':.2,'rate':1.15})
    if len(t)>2:
        sh.append({'at':T(ctx,t[2]),'light':ctx['light'],'blur':2,'world':{'nestEgg0':False},'cam':{'pos':[mx+2.1,4.3,[[0,mz-11.4],[1.1,mz-10.6]]],'look':[mx+.9,1.1,mz-1.5],'fov':56,'punch':[.3]},
            'chars':[{'id':'K','x':[[0,mx+2.1],[.3,mx+1.6,'out']],'z':[[0,mz-3.6],[.3,mz-2.7,'out']],'mood':[[0,'scared'],[.3,'sad']],'tilt':[[0,0],[.3,.55,'out']],'y':[[0,.3],[.3,-.5,'in']]},
                     {'id':'C','x':[[0,mx+1.3],[.45,mx+.1,'out']],'z':[[0,mz-3],[.45,mz-1.4,'out']],'mood':'scared','y':{'arc':[.8,0,.45]}},
                     {'id':'H','x':[[0,mx-.9],[.9,mx-2.1]],'z':[[0,mz+.4],[.9,mz+3.4]],'mood':'angry','run':[[0,.6],[.9,0,'step']]}]})
        sfx.append({'name':'thud','at':T(ctx,t[2]+.4),'amp':.4})
    if ctx['next']-ctx['end']>=0.5:  # Kairox alone, breathing, in the held gap
        sh.append({'at':T(ctx,ctx['end']+.02),'light':ctx['light'],'blur':7,'world':{'nestEgg0':False},'cam':push([mx+1.6,1.7,mz-2.7],[.2,.25,-5.2],[.1,.15,-4.4],42),
            'chars':[{'id':'K','x':mx+1.6,'z':mz-2.7,'mood':'sad','tilt':.12,'y':{'v':-.35,'sin':[.03,3,0],'clock':'t'},'look':-6,'tears':[[.3,0],[1.2,.4]]}]})
        sfx.append({'name':'sting','at':T(ctx,ctx['end']+.1),'amp':.45,'align':False,'fade':.6})
    return {'shots':sh,'sfx':sfx}

def baby_close(ctx,at,x,z,mood,**extra):
    c=sz(ctx,'C');return {'at':at,'light':ctx['light'],'blur':7,'world':{'nestEgg0':False},'cam':push([x,.33*c,z],[.2,.57*c,-3.4*c],[.1,.52*c,-2.8*c],40),
        'chars':[{'id':'C','x':x,'z':z,'mood':mood,**extra}]}

def turn(ctx):
    mx,mz=A(ctx,'meet');x,z=mx+.1,mz-1.4;t=times(ctx,2);p=PEEP.get(baby(ctx),'peep!');c=sz(ctx,'C')
    sh=[baby_close(ctx,T(ctx,t[0]),x,z,[[0,'sad'],[.98,'curious']],tears=[[0,.4],[.98,0,'step']],look=[[0,0],[.98,12,'step']],run=[[0,.6],[.35,0,'step']])]
    sfx=[]
    if len(t)>1:
        sh.append({'at':T(ctx,t[-1]),'light':ctx['light'],'blur':8,'world':{'nestEgg0':False},'cam':push([x,.38*c,z],[-.1,.52*c,-2.6*c],[-.1,.5*c,-2.1*c],38,punch=[.2]),
            'chars':[{'id':'C','x':x,'z':z,'mood':[[0,'curious'],[.18,'peeping']],'hop':[.08,12]}],
            'over':[{'type':'word','from':.2,'text':p,'anchor':'C','dy':.5,'dx':160,'size':80,'bubble':1,'color':'#ff8a2a','rot':.08},
                    {'type':'word','from':.55,'text':p.rstrip('!')+'...','anchor':'C','dy':.75,'dx':-170,'size':60,'bubble':1,'color':'#ff8a2a','rot':-.1}]})
        sfx.append({'name':'peep','at':T(ctx,t[-1]+.22),'amp':.4})
    return {'shots':sh,'sfx':sfx}

def boss_close(ctx,at,mood,frm=-7.0,to=-6.4,fov=40,**extra):
    mx,mz=A(ctx,'meet');x,z=mx-2.1,mz+3.4;h=sz(ctx,'H')
    return {'at':at,'light':ctx['light'],'blur':8,'world':{'nestEgg0':False},'cam':push([x,1.6*h,z],[0,.95*h,frm*h],[0,.92*h,to*h],fov,**extra),
            'chars':[{'id':'H','x':x,'z':z,'mood':mood,'look':-10}]}

def freeze(ctx):
    t=times(ctx,2);sh=[boss_close(ctx,T(ctx,t[0]),'shock',-8.0,-7.4,punch=[.06])]
    if len(t)>1:
        s=boss_close(ctx,T(ctx,t[1]),[[0,'hope']],-9.4,-8.4,38,ease='l');s['chars'][0]['tears']=[[0,0],[1.2,.7]]
        s['over']=[{'type':'sparkles','from':.6,'anchor':'H','dy':.3,'n':8,'r':300,'s':18}];sh.append(s)
    return {'shots':sh,'sfx':[{'name':'heart','at':T(ctx,ctx['start']-.02),'amp':.45,'align':False}]}

def reunion(ctx):
    mx,mz=A(ctx,'meet');t=times(ctx,2);r=ctx['next']-ctx['start']
    sh=[{'at':T(ctx,t[0]),'light':ctx['light'],'blur':4,'slow':.35,'world':{'nestEgg0':False},'rays':{'alpha':.16},
         'cam':{'pos':[mx-.2,3.1,{'lin':[mz-8.4,.4]}],'look':[mx-.2,1.3,mz],'fov':56,'punch':[1.25],'punchAmt':.2},
         'chars':[{'id':'H','x':[[0,mx-2.1],[1.25,mx-.4,'l']],'z':[[0,mz+3.4],[1.25,mz-.6,'l']],'mood':'joy','run':[[0,.9],[1.25,0,'step']],'y':{'arc':[.5,0,1.25]}},
                  {'id':'C','x':mx+.1,'z':mz-1.4,'mood':[[0,'curious'],[.9,'joy']],'run':[[0,.7],[1.0,0,'step']],'hop':[.2,8]}],
         'over':[{'type':'hearts','from':1.2,'x':540,'y':1150,'n':16}]}]
    sfx=[{'name':'whoosh','at':T(ctx,t[0]+.35),'amp':.3},{'name':'thud','at':T(ctx,t[0]+1.25),'amp':.3,'rate':.8},{'name':'sparkle','at':T(ctx,t[0]+1.3),'amp':.3,'fade':.4}]
    t2=ctx['start']+min(1.45,r*.45);t2=min((ctx['start']+w[0]-.05 for w in ctx['words']),key=lambda x:abs(x-t2))  # snap to a word start
    if ctx['next']-t2>=1.0:
        sh.append({'at':T(ctx,t2),'light':ctx['light'],'blur':7,'world':{'nestEgg0':False},'rays':{'alpha':.2},'cam':{'pos':[mx,3.2,{'lin':[mz-8.6,.25]}],'look':[mx,1.1,mz],'fov':44},
            'chars':[{'id':'H','x':mx-.6,'z':mz+.2,'mood':[[0,'love'],[1.6,'cry']],'tears':[[1.6,0],[2.2,.6]],'sit':1,'ground':.3},{'id':'C','x':mx+.6,'z':mz-.4,'mood':'joy','tilt':-.2,'hop':[.05,6]}],
            'over':[{'type':'hearts','from':.1,'x':540,'y':900,'n':10},{'type':'sparkles','anchor':'H','dy':.35,'n':8,'r':320,'s':18}]})
    return {'shots':sh,'sfx':sfx}

def watcher(ctx):
    mx,mz=A(ctx,'meet');c=sz(ctx,'C');lit=ctx['light'] if ctx['light']=='night' else [[0,ctx['light']],[.9,'night']]
    return {'shots':[{'at':T(ctx,ctx['start']),'light':lit,'blur':7,'world':{'nestEgg0':False},'cam':push([mx+.2,.9*c,mz-.6],[.3,.9,-4.4*c],[.2,.8,-3.8*c],46),
        'chars':[{'id':'C','x':mx+.2,'z':mz-.6,'mood':'sleepy'}],'over':[{'type':'eyes','from':.9,'x':330,'y':560,'s':.6,'gap':110,'rate':1.6,'ph':1.3}]}],
        'sfx':[{'name':'sting','at':T(ctx,ctx['start']+.85),'amp':.35,'rate':.7,'align':False,'fade':.5}]}

def comment(ctx):
    mx,mz=A(ctx,'meet');g=say(ctx,'guesses',['THE FOX?','A WOLF?','THE OWL?','PART 3!'])[:4]
    return {'shots':[{'at':T(ctx,ctx['start']),'light':'night','blur':6,'world':{'nestEgg0':False},'rays':{'alpha':.14},
        'cam':{'pos':[mx+.6,4.2,{'lin':[mz-9.6,.6]}],'look':[mx+.35,1.35,mz+1],'fov':58},
        'chars':[{'id':'H','x':mx-.7,'z':mz+.6,'mood':'shock','look':-8},{'id':'C','x':mx+.05,'z':mz+.4,'mood':'scared'},{'id':'K','x':mx+1.6,'z':mz-.6,'mood':'scared','look':-8}],
        'over':[{'type':'bubbles','from':.35,'texts':g,'stagger':.14,'at':[[250,235],[830,235],[270,385],[810,385]][:len(g)]},{'type':'eyes','from':-1,'x':540,'y':310,'s':.5,'gap':105,'ph':.9}]}],
        'sfx':[{'name':'pop','at':T(ctx,ctx['start']+.14),'amp':.14,'rate':1,'rateStep':.07,'cue':False,'n':len(g),'every':.13}]}

def loop(ctx):
    wx,wz=A(ctx,'woods')
    return {'shots':[{'at':T(ctx,ctx['start']),'light':'night','blur':10,'world':{'nestEgg0':False},'cam':push([wx,2.6,wz],[.4,.1,-5],[.3,.1,-4.2],44),'chars':[],
        'over':[{'type':'eyes','from':-1,'x':540,'y':760,'s':[[0,1.2],[1.1,1.55,'l']],'gap':125,'open':[[0,1],[.8,.55,'s']],'ph':.6}]}]}

def react(ctx):
    """one character's close reaction: beat.who K|H|C, beat.mood"""
    who=say(ctx,'who','K');m=say(ctx,'mood','sad');mx,mz=A(ctx,'meet');at=T(ctx,ctx['start'])
    if who=='H':s=boss_close(ctx,at,m,-8.0,-7.4);s['chars'][0]['tears']=.4 if m in ('sad','cry') else 0;return {'shots':[s]}
    if who=='C':return {'shots':[baby_close(ctx,at,mx+.1,mz-1.4,m)]}
    return {'shots':[{'at':at,'light':ctx['light'],'blur':7,'world':{'nestEgg0':False},'cam':push([mx+1.6,1.7,mz-2.7],[.2,.25,-5.2],[.1,.15,-4.4],42),
        'chars':[{'id':'K','x':mx+1.6,'z':mz-2.7,'mood':m,'look':-6,'tears':.3 if m in ('sad','cry') else 0}]}]}

def sacrifice(ctx):
    """Kairox gives something up: he sets the baby down by the boss and walks away"""
    mx,mz=A(ctx,'meet');t=times(ctx,2);sh=[{'at':T(ctx,t[0]),'light':ctx['light'],'blur':5,'world':{'nestEgg0':False},
        'cam':{'pos':[mx+.4,3.0,mz-8.8],'look':[mx,1.2,mz],'fov':48},
        'chars':[{'id':'K','x':[[0,mx+.6],[1.2,mx+2.6]],'z':[[0,mz-.4],[1.2,mz-2.4]],'mood':'sad','run':[[0,0],[.3,.4],[1.2,.4]],'tears':.4},
                 {'id':'C','x':mx,'z':mz,'mood':'sad'},{'id':'H','x':mx-1.2,'z':mz+.8,'mood':'shock','sit':1,'ground':.3}]}]
    if len(t)>1:sh.append({**react({**ctx,'beat':{'who':'K','mood':'sad'}})['shots'][0],'at':T(ctx,t[1])})
    return {'shots':sh}

def wide(ctx):
    mx,mz=A(ctx,'meet')
    return {'shots':[{'at':T(ctx,ctx['start']),'light':ctx['light'],'blur':4,'world':{'nestEgg0':False},'cam':{'pos':[mx+.6,4.2,mz-9],'look':[mx+.1,1.3,mz+.6],'fov':52},
        'chars':[{'id':'K','x':mx+1.6,'z':mz-.4,'mood':'sad'},{'id':'H','x':mx-.7,'z':mz+.8,'mood':'sad'},{'id':'C','x':mx+.1,'z':mz+.2,'mood':'sad'}]}]}

SCENES={k:globals()[k] for k in ('hook','carry','hatch','talk','like','chase','turn','freeze','reunion','watcher','comment','loop','react','sacrifice','wide')}
