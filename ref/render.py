import skia,math,random,subprocess,sys,wave
import numpy as np
W,H,FPS=1080,1920,30
def dur(i):
    w=wave.open(f"vo/{i}.wav");return w.getnframes()/w.getframerate()
L={l.split("|")[0]:l.strip().split("|") for l in open("lines.txt")}
gap={"a":.05,"b":.35,"c":.25,"d":.15,"e":.25,"f":.04,"g":.04,"h":.5,"i":.4,"j":.35,"k":.2,"l":.35}
S={};t=.15
for i in "abcdefghijkl":
    S[i]=(t,t+dur(i));t=S[i][1]+gap[i]
END=t
tf=skia.Typeface.MakeFromFile("font.ttf")
def rd(p):return np.frombuffer(subprocess.check_output(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar","48000","-"]),np.float32).astype(float)
ENV={}
for i in "abcdefghijkl":
    x=rd(f"vo/{i}.wav");e=np.array([np.sqrt(np.mean(x[j:j+1600]**2)) for j in range(0,len(x),1600)]);ENV[i]=np.clip(e/np.percentile(e,92),0,1)
def mouth(k,t):
    j=int((t-S[k][0])*30);return float(ENV[k][j]) if 0<=j<len(ENV[k]) else 0
def C(h,a=255):h=h.lstrip('#');return skia.Color(int(h[:2],16),int(h[2:4],16),int(h[4:],16),a)
INK=C("170b12")
def fill(c,a=255):return skia.Paint(AntiAlias=True,Color=C(c,a))
def line(w,c=INK):return skia.Paint(AntiAlias=True,Color=c,Style=skia.Paint.kStroke_Style,StrokeWidth=w,StrokeCap=skia.Paint.kRound_Cap,StrokeJoin=skia.Paint.kRound_Join)
def shape(cv,p,c,w=9):
    cv.drawPath(p,fill(c))
    if w:cv.drawPath(p,line(w))
def oval(cv,x,y,rx,ry,c,w=9,a=255):
    r=skia.Rect.MakeLTRB(x-rx,y-ry,x+rx,y+ry);cv.drawOval(r,fill(c,a))
    if w:cv.drawOval(r,line(w))
def box(cv,x,y,w,h,c,r=20,s=9):
    rc=skia.Rect.MakeXYWH(x,y,w,h);cv.drawRoundRect(rc,r,r,fill(c))
    if s:cv.drawRoundRect(rc,r,r,line(s))
def poly(pts,close=True):
    p=skia.Path();p.moveTo(*pts[0])
    for q in pts[1:]:p.lineTo(*q)
    if close:p.close()
    return p
def text(cv,s,x,y,size,c="ffffff",stroke=None,center=True):
    f=skia.Font(tf,size)
    if center:x-=f.measureText(s)/2
    cv.drawString(s,x,y,f,line(stroke or size*.22));cv.drawString(s,x,y,f,fill(c))
def ease(x):x=min(1,max(0,x));return x*x*(3-2*x)
def pop(x):
    x=min(1,max(0,x));return 1+2.7*(x-1)**3+1.7*(x-1)**2
def lerp(a,b,x):return a+(b-a)*x
def heart(cv,x,y,s,c="ff3d7f",w=8):
    p=skia.Path();p.moveTo(x,y+s*.9);p.cubicTo(x-s*1.7,y-s*.2,x-s*.7,y-s*1.3,x,y-s*.4);p.cubicTo(x+s*.7,y-s*1.3,x+s*1.7,y-s*.2,x,y+s*.9);shape(cv,p,c,w)

def background(cv,t,erupt=0):
    g=skia.GradientShader.MakeLinear([(0,0),(0,1400)],[C("2a0d2e"),C("8f1d2c"),C("ff7a2f")])
    cv.drawRect(skia.Rect.MakeXYWH(-300,-300,1680,1800),skia.Paint(Shader=g))
    cv.drawCircle(540,500,520,skia.Paint(Shader=skia.GradientShader.MakeRadial((540,500),520,[C("ffb02e",int(150+40*math.sin(t*3)+100*erupt)),C("ffb02e",0)])))
    for i in range(7):
        r=random.Random(200+i);sx=(r.uniform(0,1500)+t*r.uniform(12,35))%1500-200;sy=r.uniform(60,430)
        for dx,dy,rr in((0,0,80),(80,15,60),(-75,20,55)):cv.drawCircle(sx+dx,sy+dy,rr,fill("1d0a22",50))
    shape(cv,poly([(-350,1285),(-60,860),(190,1000),(330,1285)]),"2a1020",0);shape(cv,poly([(760,1285),(950,900),(1090,980),(1400,820),(1420,1285)]),"2a1020",0)
    shape(cv,poly([(-150,1280),(300,520),(440,480),(640,480),(780,520),(1230,1280)]),"3b1626")
    oval(cv,540,490,160,34,"ffb02e",7)
    for k,(x,w) in enumerate([(440,26),(560,34),(630,18)]):
        p=skia.Path();p.moveTo(x,505);p.cubicTo(x-40,700,x+60,820,x+(k-1)*110,1000+erupt*250)
        cv.drawPath(p,line(w+12));cv.drawPath(p,line(w,C("ff8a1f")))
    for i in range(46):
        r=random.Random(i);y=(r.uniform(0,1500)-t*r.uniform(40,130))%1500
        oval(cv,r.uniform(0,1080)+math.sin(t*2+i)*20,y,r.uniform(3,8),r.uniform(3,8),"ffd45e",0,170)
    shape(cv,poly([(-300,1270),(120,1200),(420,1245),(760,1190),(1380,1260),(1380,2300),(-300,2300)]),"4a2233")
    for i in range(14):
        r=random.Random(100+i);x,y=r.uniform(-50,1100),r.uniform(1330,1900)
        cv.drawPath(poly([(x,y),(x+50,y+18),(x+80,y+4),(x+140,y+30)],False),line(10,C("ff6a1f")))

def eye(cv,x,y,mood,look=0,blink=False):
    if mood=="happy":
        p=skia.Path();p.moveTo(x-30,y+8);p.quadTo(x,y-34,x+30,y+8);cv.drawPath(p,line(13));return
    if blink:cv.drawLine(x-28,y,x+28,y,line(12));return
    oval(cv,x,y,34,38,"fff4d6",8)
    if mood=="love":heart(cv,x,y,22,"ff3d7f",5)
    else:
        r=22 if mood in("sad","hope") else 14
        oval(cv,x+look,y+6,r,r,"170b12",0);oval(cv,x+look+7,y-3,7,7,"ffffff",0)

def head(cv,x,y,s,mood,t,k,mouth=0,look=0):
    cv.save();cv.translate(x,y+math.sin(t*3+k*2)*7);cv.scale(s,s)
    for d in(-1,1):
        droop=60 if mood=="sad" else 0
        shape(cv,poly([(d*55,-95),(d*(150+droop*.5),-185+droop),(d*130,-30)]),"3a3048")
        shape(cv,poly([(d*80,-90),(d*(130+droop*.4),-145+droop),(d*115,-55)]),"ff5c6c",0)
    p=skia.Path();p.addRoundRect(skia.Rect.MakeLTRB(-135,-120,135,105),95,95);shape(cv,p,"544566")
    cv.drawPath(p,skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([(-135,-120),(100,110)],[C("ffb36b",80),C("ffb36b",0),C("12081c",110)])));cv.drawPath(p,line(9))
    shape(cv,poly([(-30,-115),(0,-170),(10,-118),(45,-155),(40,-108)]),"ff8a1f",7)
    blink=(t+k*1.3)%3.1<.12
    for d in(-1,1):
        eye(cv,d*55,-35,mood,look,blink)
        if mood=="angry":cv.drawLine(d*100,-98,d*18,-68,line(18))
        if mood in("sad","hope"):cv.drawLine(d*95,-76,d*30,-100,line(11))
    box(cv,-92,20,184,112,"8b7a9c",52)
    oval(cv,0,38,34,22,"170b12",0);oval(cv,-10,31,9,6,"ffffff",0,140)
    if mouth>.05:
        h=20+mouth*100;box(cv,-60,78,120,h,"5a0f24",34)
        oval(cv,0,78+h-18,36,15,"ff6f8a",0)
        for d in(-1,1):shape(cv,poly([(d*50,82),(d*36,114),(d*22,82)]),"ffffff",5)
    else:
        p=skia.Path();c=-26 if mood in("sad","hope") else 26;p.moveTo(-40,96-c*.2);p.quadTo(0,96+c,40,96-c*.2);cv.drawPath(p,line(9))
    cv.restore()

def cerberus(cv,x,y,s,moods,t,mouths=(0,0,0),look=0,tears=0,spread=0,lie=0):
    cv.save();cv.translate(x,y);cv.scale(s,s*(1+math.sin(t*2.4)*.012))
    oval(cv,0,318,390,50,"170b12",0,110)
    p=skia.Path();p.moveTo(220,90);p.cubicTo(420,40,330,-120,400+math.sin(t*(2 if "sad" in moods else 9))*40,-150)
    cv.drawPath(p,line(64));cv.drawPath(p,line(46,C("544566")))
    shape(cv,poly([(385,-150),(430,-240),(450,-140)]),"ff8a1f",7)
    oval(cv,0,100,270,205,"544566")
    cv.drawOval(skia.Rect.MakeLTRB(-265,-100,265,300),skia.Paint(AntiAlias=True,Shader=skia.GradientShader.MakeLinear([(-270,-100),(200,300)],[C("ffb36b",70),C("ffb36b",0),C("12081c",130)])));oval(cv,0,150,150,130,"8b7a9c",0)
    for d in(-1,1):
        for px in(95,225):
            box(cv,d*px-62,235,124,80,"544566",36)
            for j in(-25,12):cv.drawLine(d*px+j,282,d*px+j,312,line(8))
    for k,d in((0,-1),(2,1),(1,0)):
        hx,hy=d*(265+spread*70),(-95 if d else -225)+lie*120
        cv.drawLine(d*90,30,hx*.75,hy+60,line(145));cv.drawLine(d*90,30,hx*.75,hy+60,line(127,C("544566")))
        head(cv,hx,hy,1.08 if d==0 else .94,moods[k],t,k,mouths[k],look)
        box(cv,hx*.78-70,hy+105,140,38,"e8304a",18);oval(cv,hx*.78,hy+145,20,20,"ffd22e",6)
        if tears:
            for e in(-1,1):
                ex=hx+e*52;p=skia.Path();p.moveTo(ex,hy-5);p.quadTo(ex+e*90*tears,hy+20,ex+e*105*tears+math.sin(t*20+k)*8,hy+440*tears)
                cv.drawPath(p,line(40*tears+10));cv.drawPath(p,line(28*tears+4,C("52c8ff")))
    cv.restore()

def egg(cv,x,y,s,t=0):
    cv.save();cv.translate(x,y);cv.scale(s,s)
    oval(cv,0,0,115,115,"ffb02e",0,45+int(20*math.sin(t*4)))
    p=skia.Path();p.moveTo(0,-100);p.cubicTo(55,-100,80,-10,80,30);p.cubicTo(80,115,-80,115,-80,30);p.cubicTo(-80,-10,-55,-100,0,-100);shape(cv,p,"ff7a1f")
    cv.drawPath(poly([(-75,15),(-38,-12),(-6,22),(28,-14),(52,18),(77,2)],False),line(13,C("ffe45e")))
    oval(cv,-30,-48,13,22,"ffffff",0,190);cv.restore()
def nest(cv,x,y,s):
    cv.save();cv.translate(x,y);cv.scale(s,s)
    oval(cv,0,0,175,52,"7a4a2b")
    for i in range(14):
        r=random.Random(i);a=r.uniform(-150,130);cv.drawLine(a,r.uniform(-20,30),a+r.uniform(30,80),r.uniform(-30,35),line(9,C("c08a4e")))
    cv.restore()

def noob(cv,x,y,s,t,mood="happy",run=False,wings=0,hold=0,scared=False):
    cv.save();cv.translate(x,y);cv.scale(s,s)
    oval(cv,0,228,105,22,"170b12",0,70)
    if run:
        for i in range(6):
            q=(t*3.2+i/6)%1;oval(cv,70+q*190,215-q*60-(i%2)*18,14+q*34,12+q*28,"d9b7a8",0,int(170*(1-q)))
        cv.translate(0,-abs(math.sin(t*18))*16);cv.rotate(-7)
    a=math.sin(t*18)*38 if run else 0
    if wings:
        for d in(-1,1):
            f=math.sin(t*14)*30
            shape(cv,poly([(d*50,-5),(d*230*wings,-140-f),(d*195*wings,-35),(d*240*wings,-10-f*.5),(d*60,60)]),"7ee7ff")
    for d in(-1,1):
        cv.save();cv.translate(d*32,105);cv.rotate(d*a);box(cv,-28,0,56,115,"2f8f5b",14);box(cv,-32,92,64,34,"ffffff",12);cv.restore()
    box(cv,-70,-40,140,160,"2f7df4",24)
    shape(cv,poly([(8,-5),(-28,50),(0,48),(-10,95),(32,30),(4,32)]),"ffe03d",6)
    for d in(-1,1):
        cv.save();cv.translate(d*78,-20);cv.rotate(d*-150 if scared else (-d*65 if hold else -d*a+d*8))
        box(cv,-22,-4,44,118,"ffd23f",18);cv.restore()
    box(cv,-82,-205,164,158,"ffd23f",48)
    shape(cv,poly([(-92,-165),(-80,-230),(-30,-215),(-5,-255),(30,-220),(80,-235),(95,-165),(50,-180),(15,-155),(-35,-182)]),"6b3a22")
    for d in(-1,1):
        if mood=="scared":oval(cv,d*34,-128,22,27,"ffffff",7);oval(cv,d*34,-126,7,7,"170b12",0)
        else:oval(cv,d*34,-125,11,17,"170b12",0)
    if mood=="scared":oval(cv,0,-80,22,28,"5a0f24",7)
    else:
        p=skia.Path();p.moveTo(-32,-93);p.quadTo(0,-55,32,-93);cv.drawPath(p,line(10))
    cv.restore()

def sign(cv,x,y,s,a,b):
    cv.save();cv.translate(x,y);cv.scale(s,s);cv.rotate(-3)
    box(cv,-18,40,36,190,"8a5530",8);box(cv,-215,-95,430,175,"d99a55",22,11)
    text(cv,a,0,-18,68);text(cv,b,0,55,58,"ffe03d");cv.restore()
def pill(cv,label,col,y=250,s=1):
    w=skia.Font(tf,68).measureText(label)+90
    cv.save();cv.translate(540,y);cv.scale(s,s);box(cv,-w/2,-62,w,124,col,60,10);text(cv,label,0,24,68);cv.restore()
def cursor(cv,x,y):
    cv.save();cv.translate(x,y)
    shape(cv,poly([(0,0),(0,130),(32,100),(56,155),(86,142),(62,90),(105,86)]),"ffffff",10);cv.restore()
def hearts(cv,t,t0,x,y,n=9):
    for i in range(n):
        u=(t-t0)*.8-i*.13
        if 0<u<1.4:heart(cv,x+math.sin(i*2.3)*330,y-u*420,32+i%3*11)

def scene(cv,t):
    a=lambda k:S[k][0]
    def view(z,fx,fy,shake=0):
        cv.translate(540+math.sin(t*71)*shake,960+math.cos(t*63)*shake);cv.scale(z,z);cv.translate(-fx,-fy)
    talk=lambda k:mouth(k,t)
    cv.save()
    if t<a("b"):
        u=ease(t/a("b"));view(lerp(1.0,1.14,u),540,lerp(960,1010,u),16*max(0,1-t/.5));background(cv,t)
        t0,t1=CAP[1][0]-.1,CAP[2][1];runners=[(1250-(t-t0-k*(t1-t0)*.28)/.9*1450,k) for k in range(3) if 0<t-t0-k*(t1-t0)*.28<.9]
        look=int(max(-12,min(12,(runners[-1][0]-540)/30))) if runners else int(math.sin(t*2.6)*9)
        cerberus(cv,540,1010,1.0,["sad"]*3,t,look=look);nest(cv,540,1470,1);egg(cv,540,1380,1,t)
        for x,k in runners:noob(cv,x,1230+k*45,.65,t+k*.3,"happy",True)
        sign(cv,850,1390,.72,"ROB ME?","pls");cv.restore();pill(cv,"ROBBERS: 0","e8304a")
    elif t<a("c"):
        d=a("c")-a("b");u=(t-a("b"))/d;stage=0 if u<.2 else 1 if u<.4 else 2 if u<.66 else 3
        view(1.04+.05*u,540,980);background(cv,t*(8 if stage<3 else 1))
        cv.drawRect(skia.Rect.MakeXYWH(-300,-300,1700,2600),fill("120a3a",int(80+60*math.sin(t*13)) if stage<3 else 30))
        cerberus(cv,540,1040,.97,["sad"]*3 if stage<3 else ["hope"]*3,t,lie=[0,.4,.8,0][stage]);nest(cv,540,1490,1);egg(cv,540,1400,1,t)
        if stage in(1,2):
            for cx,cy,fx in((120,420,1),(960,440,-1))[:stage]:
                for i in range(7):
                    an=i*.26;cv.drawLine(cx,cy,cx+fx*math.cos(an)*250,cy+math.sin(an)*250,line(4,C("ffffff",180)))
                for r in(70,135,200):
                    p=skia.Path();p.addArc(skia.Rect.MakeLTRB(cx-r,cy-r,cx+r,cy+r),0 if fx>0 else 90,90);cv.drawPath(p,line(4,C("ffffff",180)))
        if stage==3:sign(cv,540,1390,1.05*pop((u-.66)*7),"FREE EGG!!","pls come")
        cv.restore();pill(cv,["DAY 1","DAY 100","DAY 500","DAY 500"][stage],"6a3df0",250,pop((t-a("b")-[0,.2,.4,.4][stage]*d)*7))
    elif t<a("d"):
        u=t-a("c");boom=a("c")+dur("c")*.7;e=ease((t-boom)/.5)
        view(lerp(1.18,1.0,e),540,lerp(930,960,e),34*(1-e*.5) if t>boom else 5);background(cv,t,erupt=e)
        if t>boom:
            for i in range(60):
                r=random.Random(300+i);q=t-boom;vx=r.uniform(-520,520);vy=r.uniform(-1500,-500)
                oval(cv,540+vx*q,480+vy*q+1100*q*q,r.uniform(14,42),r.uniform(14,42),r.choice(["ff5a1f","ffb02e","ffe45e"]),6)
        cerberus(cv,540,1080,.97,["angry"]*3,t,[abs(math.sin(t*15+k*2.1)) for k in range(3)],spread=.5+.5*math.sin(t*9));nest(cv,540,1530,1);egg(cv,540,1440-abs(math.sin(t*12))*90*e,1,t)
        if t<boom:
            for k,(x,y) in enumerate(((265,500),(540,350),(815,530))):
                if u>k*.4:
                    cv.save();cv.translate(x,y);s=pop((u-k*.4)*5)*(1+.06*math.sin(t*20+k));cv.scale(s,s);box(cv,-135,-70,270,130,"ffffff",60);text(cv,"MINE!",0,25,74,"e8304a");cv.restore()
        cv.restore()
        if t>boom:
            cv.drawRect(skia.Rect.MakeWH(W,H),fill("fff0c0",int(230*max(0,1-(t-boom)*4))))
            pill(cv,"TRIPLE MELTDOWN!","ff5a1f",260,pop((t-boom)*5)*(1+.04*math.sin(t*18)))
    elif t<a("e"):
        u=t-a("d");d=dur("d");background(cv,t*3)
        cv.save();cv.translate(0,-110)
        box(cv,150,1330,780,330,"3a3f57",60,12);box(cv,200,1360,680,230,"161826",40)
        sp0=ease((u-d*.5)/(d*.5));off=(u*500+sp0*sp0*1900)%170
        cv.save();cv.clipRect(skia.Rect.MakeXYWH(205,1365,670,220))
        for i in range(-1,6):cv.drawLine(900-i*170-off,1365,820-i*170-off,1590,line(26,C("ffe03d")))
        cv.restore()
        for x in(170,910):box(cv,x-22,900,44,520,"8b93b0",18);box(cv,x-75,880,150,66,"e8304a",30)
        oval(cv,235,1625,34,34,"8b93b0");oval(cv,845,1625,34,34,"8b93b0");cv.restore()
        sp=ease((u-d*.5)/(d*.5))
        for i in range(int(26*sp)):
            r=random.Random(i+int(t*30)*50);x=r.choice([r.uniform(0,260),r.uniform(820,1080)]);y=r.uniform(300,1800);cv.drawLine(x,y,x,y+220,line(8,C("bff4ff",200)))
        noob(cv,540,1030,1.35,t,"happy",True,wings=pop((u-d*.55)*3) if u>d*.55 else 0)
        v=int(12+sp**2*699988);pill(cv,f"SPEED: {v//1000}K" if v>999 else f"SPEED: {v}","12a35a",250,1+.08*sp)
        def btn(label,done,col,t0,hit):
            clicked=u>hit;s=pop((u-t0)*5)*(.88 if 0<u-hit<.12 else 1)
            cv.save();cv.translate(540,520);cv.scale(s,s);box(cv,-280,-85,560,170,"777783" if clicked else col,85,12);text(cv,done if clicked else label,0,30,84);cv.restore()
            k=ease((u-t0)/(hit-t0));cursor(cv,lerp(1000,660,k),lerp(900,540,k))
        if u<d*.5:btn("LIKE","LIKED!","2f7df4",0,.55)
        else:btn("SUBSCRIBE","SUBSCRIBED","e8202f",d*.5,d*.5+.55)
    elif t<a("i"):
        u=t-a("e");k=ease(u/.9);rage=t>=a("f")
        fx=540
        for c,x in(("f",430),("g",540),("h",650)):
            if S[c][0]-.02<=t<S[c][1]+.04:fx=x
        view(1.12 if rage else 1.0,fx,920 if rage else 960,24 if any(S[c][0]<=t<S[c][1] for c in"fgh") else 0);background(cv,t)
        moods=["angry"]*3 if rage else ["love" if u>.7 else "happy"]*3
        cerberus(cv,540,960,.92,moods,t,(talk("f"),talk("g"),talk("h")));nest(cv,540,1380,.85);egg(cv,540,1305,.85,t)
        noob(cv,lerp(1300,780,k),1490,.8,t,"scared" if rage else "happy",u<.9,scared=rage)
        if not rage:hearts(cv,t,a("e")+.6,540,900)
        cv.restore()
        for c,x,y,w in(("f",220,390,"MINE!"),("g",540,530,"NO, MINE!"),("h",860,390,"MINE!")):
            if t>=S[c][0]:
                cv.save();cv.translate(x,y);s=pop((t-S[c][0])*8);cv.scale(s,s);cv.rotate((x-540)/30);text(cv,w,0,0,92,"ff3b3b",30);cv.restore()
        pill(cv,"DAY 1000","6a3df0",200)
    elif t<a("j"):
        u=t-a("i");view(1.0+.05*ease(u/3.5),540,980);background(cv,t)
        if u<1.9:
            k=ease(u/1.7)
            cerberus(cv,540,960,.92,["angry"]*3,t,(.8,.8,.8),spread=3.2*k);nest(cv,540,1380,.85)
            nx=lerp(780,1350,ease((u-.4)/1.3));noob(cv,nx,1490,.8,t,"happy",True,hold=1)
            g=ease(u/.4);egg(cv,lerp(540,nx-85,g),lerp(1305,1440,g),lerp(.85,.55,g),t)
        else:
            cerberus(cv,540,1040,.97,["sad"]*3,t,tears=ease((u-1.9)/1.0));nest(cv,540,1490,1)
        cv.restore()
        if u>1.9:pill(cv,"EGGS DEFENDED: 0","e8304a",250,pop((u-1.9)*5))
        else:pill(cv,"CHASE!","ff5a1f",250,pop(u*5))
    elif t<a("k"):
        u=t-a("j");k=ease(u/1.0);two=dur("j")*.45
        view(lerp(1.0,1.08,ease(u/3)),540,1040);background(cv,t)
        cerberus(cv,540,960,.92,["sad"]*3 if u<two else ["hope"]*3 if u<two+.8 else ["love"]*3,t,tears=max(0,.8-u*1.2),look=int(14*k));nest(cv,540,1380,.85)
        nx=lerp(1350,930,k);noob(cv,nx,1540,.8,t,"happy",u<1,hold=1)
        for i,tx in enumerate((250,540,780)):
            q=ease((u-two-i*.15)/.55)
            egg(cv,lerp(nx-90,tx,q),lerp(1530-i*115,1320,q)-math.sin(q*math.pi)*260,lerp(.5,.75,q),t)
        hearts(cv,t,a("j")+two+.7,540,1000);cv.restore()
        if u>two:pill(cv,"HEADS: 3   EGGS: 3","12a35a",250,pop((u-two)*5))
    else:
        u=t-a("k");back=t>S["l"][1]+.05
        r=ease((t-S["l"][1])/(END-S["l"][1]-.05))
        view(lerp(1.14,1.0,r),540,lerp(1010,960,r),0);background(cv,t)
        cerberus(cv,540,1010,1.0,["sad" if r>.6 else "hope" if t>=a("l") else "love"]*3,t,(0,talk("l"),0));nest(cv,540,1470,1);egg(cv,540,1380,1,t)
        if r<=.6:egg(cv,230,1400,.75,t);egg(cv,850,1400,.75,t)
        if r>.6:sign(cv,850,1390,.72,"ROB ME?","pls")
        if not back:
            for i in range(9):
                q=u-i*.12
                if q>0:
                    x=(190,860,300,800,170,900,370,700,540)[i];y=(430,470,590,620,760,790,360,340,230)[i]
                    cv.save();cv.translate(x,y-q*25);s=pop(q*6)*.9;cv.scale(s,s);box(cv,-125,-62,250,120,"ffffff",55);text(cv,["mine","MINE","mine :)"][i%3],0,22,66,"6a3df0");cv.restore()
        cv.restore()
        if r>.6:pill(cv,"ROBBERS: 0","e8304a")

KEY={"robs","past","robbed","cerberus","700k","waits","thousand","hundred","sign","heads","fought","volcano","blew","like","subscribe","thief","mine","three","zero","back","eggs","never","speed"}
CAP=[]
for i in "abcdefghijkl":
    ws=L[i][2].replace("seven hundred K","700K").split();groups=[];g=[]
    for w in ws:
        g.append(w)
        if len(g)==3 or w[-1] in ".!?,":groups.append(g);g=[]
    if g:groups.append(g)
    wt=lambda w:len(w)+2+(6 if w[-1] in ".!?" else 0)+(10 if w=="700K" else 0)
    tot=sum(map(wt,ws));c=S[i][0]
    for g in groups:
        d=dur(i)*sum(map(wt,g))/tot;CAP.append((c,c+d,g));c+=d
def captions(cv,t):
    for n,(s,e,g) in enumerate(CAP):
        nx=CAP[n+1][0] if n+1<len(CAP) else e+.2
        if s<=t<min(nx,e+.35):
            f=skia.Font(tf,96);sp=f.measureText(" ");w=sum(f.measureText(x.upper()) for x in g)+sp*(len(g)-1)
            cv.save();cv.translate(540,1665);z=min(1,950/w)*(.75+.25*pop((t-s)*8));cv.scale(z,z);x=-w/2
            for word in g:
                text(cv,word.upper(),x,0,96,"ffe03d" if word.lower().strip(".,!?") in KEY else "ffffff",24,False);x+=f.measureText(word.upper())+sp
            cv.restore();return

surf=skia.Surface(W,H)
def frame(t):
    with surf as cv:
        cv.clear(C("000000"));scene(cv,t)
    for c in "cdeijk":
        q=t-S[c][0]
        if abs(q)<.13:
            k=1-abs(q)/.13;img=surf.makeImageSnapshot();dx=(-1 if q<0 else 1)*k*k*520
            with surf as cv:
                cv.drawImage(img,0,0)
                cv.drawImage(img,dx,0,skia.SamplingOptions(),skia.Paint(Alphaf=min(1,k*1.5),ImageFilter=skia.ImageFilters.Blur(k*45,.1)))
    with surf as cv:
        cv.drawRect(skia.Rect.MakeWH(W,H),skia.Paint(Shader=skia.GradientShader.MakeRadial((540,900),1250,[C("000000",0),C("000000",0),C("0a0010",150)],[0,.55,1])))
        captions(cv,t)
    return surf.makeImageSnapshot()
N=int(END*FPS)
if len(sys.argv)>1:
    for n,x in enumerate(sys.argv[1:]):frame(float(x)).save(f"p{n:02d}.png",skia.kPNG)
    sys.exit()

SR=48000;n=int(N/FPS*SR)+1
vo=np.zeros(n);mu=np.zeros(n);fx=np.zeros(n)
def add(buf,at,x):
    i=int(at*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,n-i)];buf[i:i+len(x)]+=x
for i in "abcdefghijkl":
    x=rd(f"vo/{i}.wav");add(vo,S[i][0],x*(.8/max(.05,np.abs(x).max())))
CUES=[]
def snd(name,at,amp,rate=1.0,length=None,align=True,fade=.08):
    x=rd(f"sfx/{name}.wav");x=x/max(1e-6,np.abs(x).max())
    if rate!=1:x=np.interp(np.arange(0,len(x)-1,rate),np.arange(len(x)),x)
    pk=np.argmax(np.convolve(np.abs(x),np.ones(480)/480,"same"))/SR if align else 0
    if length:x=np.resize(x,int(length*SR)) if length*SR>len(x) else x[:int(length*SR)]
    f=min(len(x),int(fade*SR));x=x.copy();x[-f:]*=np.linspace(1,0,f);x[:480]*=np.linspace(0,1,480)
    add(fx,at-pk,x*amp)
    if align:CUES.append(round(at,2))
A=lambda k:S[k][0]
snd("lava",0,.07,length=END,align=False,fade=.4)
snd("deep",.12,.3)
for k in range(3):snd("swish",CAP[1][0]+.35+k*(CAP[2][1]-CAP[1][0]+.1)*.28,.14,1.4,length=.7,fade=.3)
for c in "cijk":snd("swish",A(c),.26)
for c in "de":snd("deep",A(c),.34)
d=A("c")-A("b")
for k,q in enumerate((.02,.2,.4)):snd("tick",A("b")+q*d,.34,1+k*.08)
snd("ding",A("b")+.66*d,.24)
snd("quake",A("c"),.3,length=dur("c")*.7,align=False,fade=.15)
for k,q in enumerate((.8,.92,1.04)):snd("bark",A("c")+dur("c")*q-1.6,.12,(.8,1.05,1.3)[k])
boom=A("c")+dur("c")*.7
snd("riser",boom,.2);snd("boom",boom,.75,length=1.9,fade=.7);snd("flame",boom+.12,.3)
for q in(.55,dur("d")*.5+.55):snd("click",A("d")+q,.55);snd("pop",A("d")+q+.07,.3)
snd("coin",A("d")+.7,.2);snd("powerup",A("d")+dur("d")*.62,.26,1.15,length=1.2,fade=.3)
for i in range(int(dur("d")/.17)):snd("step",A("d")+.1+i*.17,.07+.05*(i*.17>dur("d")*.5),1.25,length=.15,align=False)
snd("sparkle",A("e")+.95,.2,fade=.2)
snd("thud",A("f"),.28);snd("bark",S["f"][1]+.05,.18,.74);snd("bark",S["g"][1]+.05,.17,1.0);snd("yap",S["h"][1]+.12,.18,1.1)
for i in range(9):snd("step",A("i")+.15+i*.15,.2,1.15,length=.15,align=False)
snd("flame",A("i")+.3,.18,1.3)
snd("sad",A("i")+2.05,.26,1.2,length=1.3,fade=.4)
snd("cry",A("i")+2.0,.12,length=1.5,align=False,fade=.4)
for i in range(6):snd("step",A("j")+.08+i*.15,.17,1.15,length=.15,align=False)
two=dur("j")*.45
for k in range(3):snd("coin",A("j")+two+.55+k*.15,.22,1+k*.19,length=.4,fade=.2)
snd("sparkle",A("j")+two+1.15,.18,fade=.2)
for k in range(5):snd("pop",A("k")+.05+k*.14,.22,1+k*.09)
snd("yap",A("l")-.12,.12,.85)
m=rd("sfx/music.wav");m=np.resize(m,n)
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>.01]**2))
mu=m*(rms(vo)/rms(m)*.27)
mu[(np.arange(n)/SR>boom-.35)&(np.arange(n)/SR<boom)]*=.15
mu[-4800:]*=np.linspace(1,0,4800)
env=np.convolve(np.abs(vo),np.ones(4800)/4800,"same");duck=1-.35*np.clip(env/.05,0,1)
mix=vo+mu*duck+fx*duck**.5*.8
mix=np.tanh(mix*1.1)/1.1;mix/=max(1,np.abs(mix).max()/.95)
open("cues.txt","w").write(",".join(map(str,sorted(set(CUES)))))
w=wave.open("mix.wav","wb");w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
p=subprocess.Popen(["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgba","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-i","mix.wav","-af","loudnorm=I=-14:TP=-1.5","-ar","48000","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart","cerberus.mp4"],stdin=subprocess.PIPE)
info=skia.ImageInfo.Make(W,H,skia.kRGBA_8888_ColorType,skia.kPremul_AlphaType)
buf=bytearray(W*H*4)
for i in range(N):
    frame(i/FPS).readPixels(info,buf,W*4);p.stdin.write(buf)
p.stdin.close();p.wait();print("done",END,N)
