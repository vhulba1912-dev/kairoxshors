// "What If Every Blink Paid You $100?" — every shot, keyed to the narration's word times.
export default function(K){
const{T,ls,le,wt,W,H,o,txt,stamp,money,blinkAt,eyeArt,miniEye,icon,ICON,pop,cl,lerp,ease,eo,rnd,rr,GOLD,CASH,INK,bgDots,bgFlat,speedLines,cue,shake,flashAt,vBlinks,TM}=K;
const S=id=>ls(id)-.12,E=le;const RED='#ff5a5a',GREY='#b8b0c2';
const ka=(at,g=1)=>[{at,sfx:'coin',g:.55*g},{at:at+.04,sfx:'ding',g:.35*g,r:1.25}];   // ka-ching
const plus=(at,x,y,size=150,o2={})=>({at,stamp:'+$100',x,y,size,fill:CASH,rot:(rnd(at)-.5)*.2,sfx:['coin','ding'],g:.5,...o2});
const hit=(at,a=1)=>[{at,sfx:'thud',g:.8*a,shake:20*a},{at,sfx:'sub',g:.9*a}];
const shots=[],sh=(at,f,o2={})=>shots.push({at,f,...o2});
const countUp=(t,t0,t1,v)=>v*Math.pow(ease((t-t0)/(t1-t0)),1.6);
const bigMoney=(t,t0,t1,v,y=H*.17,c=CASH,land)=>{const l=t>=t1,k=l?lerp(1.35,1,eo((t-t1)/.15)):1;o.save();o.translate(W/2,y);o.scale(k,k);txt(money(Math.max(0,countUp(t,t0,t1,v))),0,0,170,l?GOLD:c,{sw:26});o.restore();if(l&&t<t1+.5)speedLines(t,W/2,y,.5);};
// eye chart (doctor)
const chart=(t,u)=>{bgFlat('#e9f3f1','#cfe3df');o.save();o.translate(W/2,H/2-30);const z=1+u*.02;o.scale(z,z);o.fillStyle='#fff';o.strokeStyle=INK;o.lineWidth=12;rr(-330,-420,660,800,20);o.fill();o.stroke();
 [['E',200],['F P',120],['T O Z',80],['L P E D',56],['P E C F D',40]].forEach(([s,z],i)=>{o.font=`bold ${z}px sans-serif`;o.fillStyle=INK;o.textAlign='center';o.textBaseline='middle';o.fillText(s,0,-280+[0,200,330,430,510][i]);});o.restore();};
const sub=(s,y=H*.9)=>txt(s,W/2,y,36,'#fff',{sw:8});
// ================= C0 cold open =================
const b1=wt('c0_00','blink')+.1;
sh(0,T.eye({blinks:[.3,b1],zoom:[1.06,1]}),{ev:[plus(.36,W*.77,H*.3,170),plus(b1+.05,W*.23,H*.28,190),...hit(b1+.05,.5)],vig:.5});
const ph=wt('c0_00','get')-.05;sh(ph,T.phone({clock:'7:00',notifs:[{at:ph+.15}]}),{ev:[{at:ph+.15,word:'DING!',x:W/2+420,y:H*.2,size:84,fill:GOLD,sfx:'ding',g:.55},{at:ph+.2,sfx:'thud',g:.4}],cutG:.3});
const an=wt('c0_01','Another'),bl2=wt('c0_01','blink')+.05;
sh(S('c0_01'),T.hero({pose:'phoneUp',cam:(u)=>{const m=ease(u/2.2);return[[lerp(1.25,.55,m),lerp(1.62,1.52,m),lerp(3.0,2.45,m)],[.05,1.45,0],lerp(38,35,m)]},
 face:(t)=>{const up=ease((t-an+.05)/.18);K.HERO.head.rotation.x=lerp(.32,-.06,up);K.HERO.head.rotation.y=lerp(-.12,0,up);return{open:blinkAt(t,[bl2]),look:[lerp(.35,0,up),lerp(.9,0,up)],wide:lerp(1,1.22,up),mouth:up>.5?'O':'smile',browUp:up}}}),
 {ev:[{...plus(bl2+.1,W*.86,H*.25,140),hold:an-bl2-.12},plus(an,W*.86,H*.25,150),{at:an+.12,stamp:'$200',x:W*.86,y:H*.25+140,size:110,fill:GOLD}]});
const f15=wt('c0_02','fifteen'),mn=wt('c0_02','minute'),c3=S('c0_02');
sh(c3,T.draw((t,u,d)=>{bgDots();const zk=lerp(1,1.07,u/d);o.save();o.translate(W/2,H/2);o.scale(zk,zk);o.translate(-W/2,-H/2+Math.sin(t*2.2)*6);
 const t0=c3+.12,bt=i=>t0+i*(f15-t0)/14;let n=0;for(let i=0;i<15;i++)if(t>=bt(i))n++;
 for(let i=0;i<15;i++){const c=i%5,r=Math.floor(i/5),x=1040+c*170,y=300+r*200,app=eo((t-c3-i*.012)/.18);if(app<=0)continue;miniEye(x,y,app,blinkAt(t,[bt(i)+.03],.05),t>=bt(i));}
 o.save();o.translate(480,400);const pk=n?1+.14*Math.exp(-((t-bt(n-1))*16)):1;o.scale(pk,pk);txt(String(n),0,0,330,GOLD,{sw:40});o.restore();txt('BLINKS',480,610,100,'#fff',{sw:18});o.restore();}),
 {vig:0,ev:[...Array.from({length:15},(_,i)=>({at:c3+.12+i*(f15-c3-.12)/14,sfx:'tick',g:.18,r:1+i*.03})),{at:f15,sfx:'thud',g:.45},{at:mn,stamp:'EVERY MINUTE',x:480,y:730,size:90,fill:'#ff7a59',rot:-.04,sfx:'pop',g:.5},{at:mn+.3,stamp:'= $1,500 / MIN',x:1380,y:850,size:96,fill:CASH,rot:-.03,sfx:['coin','ding'],g:.5}]});
const day=wt('c0_03','day'),c4=S('c0_03');
sh(c4,T.hero({pose:'cheer',cash:{t0:c4},cam:(u)=>{const k=ease(u/2.5);return[[lerp(2.2,1.2,k),lerp(2.6,2.1,k),lerp(4.8,3.5,k)],[0,lerp(1.75,2.15,k),0],lerp(42,38,k)]},face:t=>({wide:t>day?1.25:1.12,mouth:t>day?'grin':'O',browUp:1,look:[0,.4]})}),
 {after:t=>{bigMoney(t,c4+.1,day,1440000);if(t>c4+.2){o.globalAlpha=eo((t-c4-.2)/.25);rr(W/2-560,H*.17+98,1120,78,39);o.fillStyle='rgba(18,13,24,.8)';o.fill();o.font='50px L';o.textAlign='center';o.textBaseline='middle';o.fillStyle='#fff';o.fillText('15/MIN × 60 × 16 HRS AWAKE × $100',W/2,H*.17+139);o.globalAlpha=1;}},
 ev:[...hit(day),...ka(day),{at:day,stamp:'EVERY DAY',x:W/2,y:H*.17+250,size:110,fill:'#fff',sfx:'sparkle',g:.3,flash:.55},...Array.from({length:Math.floor((day-c4-.4)/.24)},(_,j)=>({at:c4+.3+j*.24,sfx:'coin',g:.1,r:.9+(j%4)*.07}))]});
const eye=wt('c0_04','eye'),hitT=eye-.06,c6=S('c0_04');
sh(c6,T.eye({open:t=>lerp(1,.08,t>hitT?cl((t-hitT)/.07):0),pupil:(t,u)=>lerp(1,.6,cl(u/.6)),zoom:[1,1.1],wet:t=>t>hitT?cl((t-hitT)/.3):0,squeeze:t=>t>hitT,speck:[c6+.05,hitT]}),
 {vig:.5,ev:[{at:c6,sfx:'deep',g:.45},{at:hitT-.35,sfx:'whoosh',g:.35,r:.8},...hit(hitT,.9),{at:hitT,sfx:'sting',g:.35,flash:.5},{at:hitT,word:'!!',x:W*.8,y:H*.24,size:260,rot:.15,life:.5}]});
const c7=eye+.12;sh(c7,T.hero({pose:'shake',cash:{t0:c7-2.4,dur:2.4,zmax:.2},cam:u=>[[.1,1.62,lerp(2.3,2.05,u)],[0,1.6,0],34],face:(t,u)=>({open:.5+.5*Math.cos(u*44),squint:.6,mouth:'wince',worry:1})}),
 {ev:[{at:c7,shake:16},...Array.from({length:8},(_,i)=>({at:c7+.07+i*.11,sfx:'coin',g:.22,r:1+i*.05})),...[0,1,2,3].map(i=>({...plus(c7+.08+i*.17,[300,1620,330,1600][i],[380,400,700,720][i],90),sfx:null}))],
  after:(t,u)=>{const n=Math.floor(u*44/(2*Math.PI));txt(money(1440000+n*100),W/2,H*.13,130,CASH,{sw:22});}});
const ti=eye+1.0;sh(ti,T.title({lines:[['WHAT IF',-150,90,'#fff',0],['EVERY BLINK',-10,170,GOLD,.22],['PAID YOU $100?',160,170,GOLD,.44]]}),{clean:1,nocap:1,vig:0,ev:[...hit(ti,.9),{at:ti,sfx:'sting',g:.3},{at:ti+.22,sfx:'pop',g:.5},...ka(ti+.44,.7)]});
// the viewer
const yb=wt('c0_05','blinking');sh(S('c0_05'),T.eye({blinks:[yb+.05],zoom:[1.15,1.0],look:[0,0]}),{vig:.55,ev:[{at:wt('c0_05',"You're"),stamp:'YES, YOU',x:W*.8,y:H*.22,size:110,fill:'#fff',rot:.08,sfx:'pop',g:.5}]});
const kc=wt('c0_06','count');
sh(S('c0_06'),T.card({c1:'#1d2340',c2:'#2b1f3a',lines:[{text:"I'M KEEPING",at:S('c0_06')+.1,size:120,color:'#fff',y:H/2-90},{text:'COUNT',at:kc,size:200,color:GOLD,y:H/2+90}],
 after:(t)=>{if(t>kc+.2){const k=eo((t-kc-.2)/.3);o.strokeStyle=GOLD;o.lineWidth=12;o.lineCap='round';o.beginPath();o.moveTo(W*.68,H*.34);o.lineTo(lerp(W*.68,W*.83,k),lerp(H*.34,H*.15,k));o.stroke();}}}),{ev:[{at:kc,sfx:'pop',g:.6},{at:kc+.25,sfx:'whoosh',g:.25}]});
const by=S('c0_07');sh(by,T.card({rays:1,c1:'#2b1f3a',c2:'#3a2a52',lines:[{text:'BY THE END:',at:by+.1,size:110,color:'#fff',y:H/2-120},{text:'$ ? ? ?',at:wt('c0_07','exactly'),size:260,color:CASH,y:H/2+80}]}),{ev:[{at:wt('c0_07','exactly'),sfx:'sting',g:.25}]});
// ================= C1 rules =================
sh(S('c1_00'),T.hero({pose:'think',cam:{from:'med',to:'close'},face:{look:[.3,-.3],mouth:'flat',browUp:.4}}),{ev:[{at:wt('c1_00','rules'),stamp:'THE RULES',x:W*.78,y:H*.25,size:120,sfx:'pop',g:.5}]});
const wk=wt('c1_01','wink');sh(S('c1_01'),T.hero({pose:'idle',cam:'close',face:t=>({wink:t>wk&&t<wk+.6?1:0,mouth:'grin'})}),{ev:[{at:wk,sfx:'click',g:.4}]});
sh(S('c1_02'),T.phone({clock:'7:05',notifs:[]}),{ev:[{at:wt('c1_02','Nothing')+.1,word:'...',x:W/2+400,y:H*.25,size:140,fill:GREY,life:1.2}]});
const sb=wt('c1_03','slow');sh(S('c1_03'),T.hero({pose:'idle',cam:'xclose',still:1,face:t=>({open:t<sb?1:t<sb+.9?Math.abs(Math.cos((t-sb)/.9*Math.PI)):1,mouth:'smile'})}));
const dg=wt('c1_04','Ding');sh(S('c1_04'),T.phone({clock:'7:05',notifs:[{at:dg}]}),{ev:[{at:dg,word:'DING!',x:W/2+420,y:H*.2,size:84,fill:GOLD,sfx:'ding',g:.55},...ka(wt('c1_04','hundred'),.6)]});
sh(S('c1_05'),T.eye({open:(t,u)=>lerp(1,.5,eo(u/.4)),zoom:[1,1.04]}),{vig:.5});
sh(S('c1_06'),T.eye({open:()=>.5,zoom:[1.04,1.08]}),{vig:.5,ev:[{at:wt('c1_06','Nothing')+.05,stamp:'$0',x:W*.8,y:H*.3,size:200,fill:GREY,sfx:'thud',g:.3}]});
const ru=S('c1_07');sh(ru,T.letter({head:'THE RULES',body:[{text:'✗  WINKS',at:ru+.3,color:RED,size:66},{text:'✗  HALF BLINKS',at:ru+.5,color:RED,size:66},{text:'✓  FULL BLINKS ONLY',at:wt('c1_07','full'),color:'#1f9a4a',size:66},{text:'✓  BOTH EYES',at:wt('c1_07','Both'),color:'#1f9a4a',size:66},{text:'= $100 EACH',at:wt('c1_07','hundred'),color:'#1f9a4a',size:96,gap:110}]}),
 {ev:[{at:ru+.3,sfx:'pop',g:.35},{at:ru+.5,sfx:'pop',g:.35},{at:wt('c1_07','full'),sfx:'click',g:.4},{at:wt('c1_07','Both'),sfx:'click',g:.4},...ka(wt('c1_07','hundred'),.6)]});
const bb=wt('c1_08','Blink');sh(S('c1_08'),T.phone({clock:'7:06',notifs:[{at:S('c1_08')+.2},{at:S('c1_08')+.7},{at:bb}]}),{after:(t)=>{if(t>bb){const k=eo((t-bb)/.25);o.strokeStyle=GOLD;o.lineWidth=12;o.beginPath();o.ellipse(W/2+30,H*.37,330*k,90*k,-.05,0,7);o.stroke();}},ev:[{at:S('c1_08')+.2,sfx:'ding',g:.3},{at:S('c1_08')+.7,sfx:'ding',g:.3},{at:bb,sfx:'ding',g:.45}]});
sh(S('c1_09'),T.tiles({items:[{icon:'eye',label:'NO LOGO',at:wt('c1_09','logo'),x:1},{icon:'phone',label:'NO NUMBER',at:wt('c1_09','phone'),x:1},{icon:'house',label:'NO ADDRESS',at:wt('c1_09','address'),x:1}]}),{vig:0,ev:['logo','phone','address'].map(w=>({at:wt('c1_09',w),sfx:'thud',g:.35}))});
sh(S('c1_10'),T.card({c1:'#120d18',lines:[{text:'WHO IS',at:wt('c1_10','Who'),size:120,color:'#fff',y:H/2-110},{text:'BLINK BANK?',at:wt('c1_10','Blink'),size:210,color:GOLD,y:H/2+70}]}),{clean:0,ev:[{at:wt('c1_10','Blink'),sfx:'deep',g:.5},{at:wt('c1_10','Blink'),sfx:'sting',g:.25}]});
// ================= C2 speed =================
sh(S('c2_00'),T.hero({pose:'shrug',cam:'med',face:{mouth:'grin',squint:.25,look:[.2,0]}}));
const fs=wt('c2_01','fast');sh(S('c2_01'),T.hero({pose:'idle',cam:{from:'close',to:'xclose'},face:(t,u)=>({open:t<fs?1:.5+.5*Math.cos((t-fs)*50),mouth:'grin',squint:.2})}),{after:t=>{if(t>fs)speedLines(t,W/2,H*.4,.25);},ev:Array.from({length:10},(_,i)=>({at:fs+.1+i*.25,sfx:'coin',g:.2,r:1+i*.04}))});
const f4=S('c2_02');sh(f4,T.eye({open:t=>t<f4+.3?1:blinkAt(t,[0,1,2,3,4,5,6,7].map(i=>f4+.4+i*.25),.06),zoom:[1,1.05]}),{vig:.5,after:t=>{const n=Math.min(4,Math.max(0,Math.floor((t-f4-.4)/.25)+1));if(t>f4+.35){txt(n+' / SEC',W*.82,H*.22,120,GOLD,{sw:18});}},ev:[0,1,2,3].map(i=>({at:f4+.4+i*.25,sfx:'tick',g:.35,r:1+i*.1}))});
const tw=wt('c2_03','twenty');sh(S('c2_03'),T.card({rays:1,lines:[{text:'$24,000',at:tw,size:260,color:CASH,y:H/2-50},{text:'PER MINUTE',at:wt('c2_03','minute'),size:110,color:'#fff',y:H/2+130}]}),{ev:[...ka(tw),...hit(tw,.6)]});
const qt=wt('c2_04','quarter'),c24=S('c2_04');sh(c24,T.hero({pose:'cheer',cash:{t0:c24},cam:{from:'wide',to:'med'},face:{mouth:'grin',wide:1.15,open:1}}),{after:t=>{bigMoney(t,c24+.1,qt,240000);txt('10 MINUTES',W/2,H*.17+120,70,'#fff',{sw:12});},ev:[...ka(qt),...Array.from({length:Math.floor((qt-c24)/.24)},(_,j)=>({at:c24+.2+j*.24,sfx:'coin',g:.1,r:.9+(j%4)*.07}))]});
const tq=wt('c2_05','twitching');sh(S('c2_05'),T.eye({open:t=>t>tq?.85+.15*Math.sin(t*60):1,zoom:[1.05,1.15],red:(t,u)=>.3*eo(u/.5)}),{vig:.55,ev:[{at:tq,word:'TWITCH',x:W*.78,y:H*.25,size:120,fill:'#fff',sfx:'click',g:.4,shake:10}]});
sh(S('c2_06'),T.eye({open:()=>.85,zoom:[1.1,1.15],red:()=>1,wet:(t,u)=>.3+u*.2}),{vig:.6,ev:[{at:wt('c2_06','burn'),word:'BURN!',x:W*.22,y:H*.25,size:130,fill:RED,rot:-.12,sfx:'sting',g:.3}]});
sh(S('c2_07'),T.eye({open:t=>blinkAt(t,[S('c2_07')+.6],.1)*.9,zoom:[1.15,1.2],red:()=>1,blur:(t,u,d)=>18*eo(u/d)}),{vig:.6});
const ti2=wt('c2_08','terrible');sh(S('c2_08'),T.hero({pose:'rub',cam:'close',face:{open:.15,squint:.7,mouth:'wince',worry:1}}),{ev:[{at:ti2,stamp:'TERRIBLE IDEA',x:W/2,y:H*.2,size:140,fill:RED,sfx:'thud',g:.5}]});
// ================= C3 doctor + talking hack =================
sh(S('c3_00'),T.draw(chart),{ev:[{at:wt('c3_00','doctor'),stamp:'EYE DOCTOR',x:W*.78,y:H*.2,size:110,fill:'#fff',sfx:'pop',g:.4}]});
const sp=wt('c3_01','spreads');sh(S('c3_01'),T.eye({blinks:[sp,wt('c3_02','clean')],zoom:[1,1.08],wet:t=>t>sp?.35*Math.exp(-(t-sp)*1.2)+.1:0}),{vig:.4,ev:[{at:wt('c3_01','tears'),stamp:'TEAR FILM',x:W*.8,y:H*.2,size:100,fill:'#8fd3ff'},{at:wt('c3_02','wet'),stamp:'WET',x:W*.15,y:H*.3,size:90,fill:'#fff',sfx:'pop',g:.35},{at:wt('c3_02','clean'),stamp:'CLEAN',x:W*.17,y:H*.5,size:90,fill:'#fff',sfx:'pop',g:.35},{at:wt('c3_02','protected'),stamp:'PROTECTED',x:W*.83,y:H*.55,size:90,fill:'#fff',sfx:'pop',g:.35}]});
const tm=wt('c3_03','much'),tl=wt('c3_04','little');sh(S('c3_03'),T.gauge({title:'BLINK RATE',v:t=>{const a=t<tm?.5:t<tl?lerp(.5,.92,eo((t-tm)/.4)):lerp(.92,.08,eo((t-tl)/.5));return a+Math.sin(t*20)*.006},labels:[['TOO LITTLE',.1,tl],['NORMAL',.42,0],['TOO MUCH',.88,tm]]}),{vig:0,ev:[{at:tm,word:'EXHAUSTED',x:W*.82,y:H*.42,size:80,fill:RED,sfx:'thud',g:.35},{at:tl,word:'DRY',x:W*.18,y:H*.42,size:100,fill:'#ffb347',sfx:'thud',g:.35}]});
const bn=wt('c3_05','Blink');sh(S('c3_05'),T.letter({head:'PRESCRIPTION',band:'#1f9a4a',body:[{text:'Patient: gets paid to blink',at:S('c3_05')+.2,size:50},{text:'Rx:',at:wt('c3_05','rule'),size:70},{text:'BLINK NORMALLY.',at:bn,size:96,color:'#1f9a4a'}]}),{ev:[{at:bn,sfx:'thud',g:.5,shake:8}]});
const hk=wt('c3_06','hack');sh(S('c3_06'),T.hero({pose:'point',cam:{from:'med',to:'close'},face:t=>({mouth:t>hk?'grin':'flat',browUp:t>hk?1:0,wide:t>hk?1.15:1})}),{ev:[{at:hk,stamp:'THE REAL HACK',x:W*.76,y:H*.25,size:120,sfx:['sparkle','pop'],g:.4}]});
const bars0=S('c3_07');sh(bars0,T.bars({title:'BLINKS PER MINUTE',max:30,items:[{label:'RESTING',icon:'eye',v:17,at:wt('c3_08','seventeen'),color:'#7cc0ff'},{label:'READING',icon:'book',v:4.5,dec:1,at:wt('c3_09','four'),color:'#ffb347'},{label:'TALKING',icon:'bubble',v:26,at:wt('c3_10','twenty'),color:CASH}],
 after:()=>txt('Bentivoglio et al., Movement Disorders, 1997',W/2,H*.86,30,'#8a7a6a',{sw:0,shadow:false})}),{vig:0,ev:[{at:wt('c3_08','seventeen'),sfx:'pop',g:.4},{at:wt('c3_09','four'),sfx:'pop',g:.4},...ka(wt('c3_10','twenty'),.8)]});
const ts=wt('c3_11','two');sh(S('c3_11'),T.card({rays:1,lines:[{text:'$2,600',at:ts,size:260,color:CASH,y:H/2-60},{text:'PER MINUTE OF TALKING',at:wt('c3_11','minute'),size:90,color:'#fff',y:H/2+120}]}),{ev:ka(ts)});
const tk=S('c3_12');sh(tk,T.hero({pose:'talk',cam:{from:'med',to:'side'},face:{mouth:'talk',browUp:.6}}),{after:t=>{[['To',W*.2,H*.3],['everyone',W*.8,H*.3],['everything',W*.22,H*.62]].forEach(([w,x,y],i)=>{const k=pop(t,wt('c3_12',w));if(!k)return;o.save();o.translate(x,y+Math.sin(t*3+i)*8);o.scale(.7*k,.7*k);ICON.bubble();o.restore();});},ev:['To','everyone','everything'].map(w=>({at:wt('c3_12',w),sfx:'pop',g:.35}))});
const rd=wt('c3_13','reading');sh(S('c3_13'),T.tiles({items:[{icon:'book',label:'1 HOUR OF READING',at:rd,x:1}]}),{vig:0,ev:[{at:wt('c3_13','seventy'),stamp:'−$75,000',x:W/2,y:H*.2,size:150,fill:RED,sfx:'thud',g:.5}]});
// ================= C4 sleep =================
const n0=S('c4_00');sh(n0,T.hero({pose:'tired',night:(t,u)=>eo(u/1.6),cam:{from:'wide',to:'med'},face:{open:.75,mouth:'flat'}}),{ev:[{at:n0+.3,sfx:'deep',g:.35}]});
sh(S('c4_01'),T.hero({pose:'sleep',night:1,cam:'bed',face:{open:0,mouth:'smile'}}),{after:(t,u)=>{for(let i=0;i<3;i++){const v=(u*.6+i/3)%1;o.globalAlpha=Math.sin(v*Math.PI);txt('z',W*.5+v*160+i*20,H*.45-v*220,60+v*40,'#fff',{sw:10});}o.globalAlpha=1;}});
const nm=wt('c4_02','money');sh(S('c4_02'),T.card({c1:'#141a33',c2:'#1d2340',lines0:()=>icon('moon',W/2,H*.3,1.1),lines:[{text:'NO BLINKS',at:wt('c4_02','blinks'),size:110,color:'#fff',y:H*.62},{text:'NO MONEY',at:nm,size:150,color:RED,y:H*.78}]}),{ev:[{at:nm,sfx:'thud',g:.5}]});
const sv=wt('c4_03','seven');sh(S('c4_03'),T.math({gap:150,rows:[{text:'8 HOURS × 15/MIN × $100',at:wt('c4_03','Eight'),size:84},{text:'= −$720,000',at:sv,size:170,color:RED}]}),{ev:[{at:sv,sfx:'thud',g:.6,shake:14},{at:sv,sfx:'sub',g:.7}]});
const en=S('c4_04');sh(en,T.row({c1:'#141a33',c2:'#2b3a78',gap:330,s:1,items:[0,1,2,3,4].map(i=>({icon:'moon',at:en+.15+i*.22}))}),{vig:.3,ev:[0,1,2,3,4].map(i=>({at:en+.15+i*.22,sfx:'pop',g:.25,r:.8+i*.05}))});
sh(S('c4_05'),T.hero({pose:'idle',night:1,cam:'close',face:{open:1,wide:1.3,mouth:'flat',browUp:1}}),{ev:[{at:wt('c4_05','awake'),stamp:'STAY AWAKE',x:W*.78,y:H*.25,size:110,fill:'#fff',sfx:'pop',g:.4}]});
sh(S('c4_06'),T.tiles({c1:'#2b3a78',c2:'#24306a',items:[{icon:'coffee',label:'COFFEE',at:wt('c4_06','Coffee')},{icon:'coffee',label:'MORE COFFEE',at:wt('c4_06','More')},{icon:'shower',label:'COLD SHOWER',at:wt('c4_06','Cold')}]}),{vig:0,ev:['Coffee','More','Cold'].map(w=>({at:wt('c4_06',w),sfx:'pop',g:.4}))});
const h30=S('c4_07');sh(h30,T.hero({pose:'tired',night:1,mugs:12,cam:{from:'med',to:'close'},face:(t,u)=>({open:.35+.3*Math.max(0,Math.sin(u*1.7)),mouth:'flat',worry:.6})}),{ev:[{at:wt('c4_07','thirty'),stamp:'HOUR 30',x:W*.78,y:H*.22,size:120,fill:'#fff',sfx:'tick',g:.5}]});
const nv=S('c4_08');sh(nv,T.eye({open:(t,u,d)=>Math.max(0,1-eo(u/(d*.7))),zoom:[1,1.1]}),{vig:.6,ev:[{at:wt('c4_08','count'),stamp:"DOESN'T COUNT",x:W/2,y:H*.2,size:130,fill:RED,sfx:'thud',g:.5}]});
const gu=S('c4_09');sh(gu,T.hero({pose:'sleep',night:(t,u,d)=>1-eo(u/d),cam:'bed',face:{open:0,mouth:'smile'}}),{after:(t,u)=>{for(let i=0;i<3;i++){const v=(u*.6+i/3)%1;o.globalAlpha=Math.sin(v*Math.PI);txt('z',W*.5+v*160+i*20,H*.45-v*220,60+v*40,'#fff',{sw:10});}o.globalAlpha=1;},ev:[{at:wt('c4_09','fourteen'),stamp:'14 HOURS',x:W*.8,y:H*.22,size:120,fill:GOLD,sfx:'pop',g:.4}]});
// ================= C5 bank =================
const bc=wt('c5_00','calls');sh(S('c5_00'),T.phone({clock:'DAY 3',notifs:[{at:bc,title:'YOUR BANK',body:'CALLING…',color:INK,fs:64}]}),{ev:[...[0,1,2].map(i=>({at:bc+i*.35,sfx:'click',g:.5,r:1.3})),{at:bc,shake:8}]});
const fm=wt('c5_01','four');sh(S('c5_01'),T.card({c1:'#16301f',c2:'#1f4a2e',lines:[{text:'$4,320,000',at:fm,size:230,color:CASH,y:H/2-90},{text:'FROM: ???',at:wt('c5_01','sender'),size:110,color:'#fff',y:H/2+110}]}),{ev:[...ka(fm),{at:wt('c5_01','sender'),sfx:'deep',g:.4}]});
const rg=wt('c5_02','anywhere');sh(S('c5_02'),T.letter({head:'BUSINESS REGISTRY',band:'#3d4a7a',body:[{text:'Search: "BLINK BANK"',at:S('c5_02')+.2,size:60},{text:'Results: 0',at:rg,size:96,color:RED}]}),{ev:[{at:rg,sfx:'thud',g:.4}]});
const ar=S('c5_03');sh(ar,T.hero({pose:'shrug',cash:{t0:ar},cam:'med',face:{mouth:'O',browUp:1,look:[0,.5]}}));
const fz=wt('c5_04','freeze');sh(S('c5_04'),T.phone({clock:'DAY 3',screen:'#5a1f2a',notifs:[{at:fz,title:'YOUR BANK',body:'ACCOUNT FROZEN',color:'#d02a3a',fs:48,ring:'#d02a3a'}]}),{ev:[{at:fz,sfx:'thud',g:.6,shake:16},{at:fz,sfx:'sting',g:.3}]});
const pw=S('c5_05');sh(pw,T.letter({head:'FORM 27-B',band:'#7a6a3d',body:[{text:'Where is this money from?',at:pw+.2,size:54},{text:'Who is Blink Bank?',at:pw+.9,size:54},{text:'No, really. Who is Blink Bank?',at:wt('c5_05','before'),size:54},{text:'2 WEEKS LATER: APPROVED',at:wt('c5_05','touch'),size:66,color:'#1f9a4a',gap:120}]}),{ev:[{at:wt('c5_05','touch'),sfx:'thud',g:.4}]});
const tx=S('c5_06'),tr=wt('c5_07','thirty');sh(tx,T.letter({head:'TAX NOTICE',band:'#b23a3a',body:[{text:'Income: a LOT',at:tx+.3,size:60},{text:'Top federal rate:',at:wt('c5_07','top'),size:60},{text:'37%',at:tr,size:150,color:RED}]}),{ev:[{at:tx,sfx:'whoosh',g:.25},{at:tr,sfx:'thud',g:.5,shake:10}]});
const sx=wt('c5_08','sixty');sh(S('c5_08'),T.card({lines:[{text:'$100',at:S('c5_08')+.1,size:200,color:CASH,y:H/2-140},{text:'↓',at:sx-.2,size:120,color:'#fff',y:H/2+10},{text:'$63',at:sx,size:260,color:GOLD,y:H/2+170}],
 after:t=>{if(t>sx){const k=eo((t-sx)/.2);o.strokeStyle=RED;o.lineWidth=16;o.beginPath();o.moveTo(W/2-200,H/2-140);o.lineTo(lerp(W/2-200,W/2+200,k),H/2-140);o.stroke();}}}),{ev:[{at:sx,sfx:'thud',g:.5},{at:sx+.05,sfx:'sad',g:.25}]});
// ================= C6 hacks =================
const cr=wt('c6_00','creative');sh(S('c6_00'),T.hero({pose:'think',cam:{from:'med',to:'close'},face:t=>({mouth:t>cr?'grin':'flat',look:[.3,-.3],browUp:t>cr?1:0})}),{ev:[{at:cr,stamp:'BLINK HACKS',x:W*.76,y:H*.24,size:120,sfx:['pop','sparkle'],g:.4}]});
const ma=S('c6_01');sh(ma,T.card({c1:'#cfeef0',c2:'#9fd8cf',lines0:(t)=>{icon('fan',W*.3,H*.47,1.4,t);},lines:[{text:'MORE AIR',at:wt('c6_01','air'),size:120,color:'#fff',x:W*.68,y:H*.38},{text:'= MORE BLINKS',at:wt('c6_01','blink'),size:110,color:GOLD,x:W*.68,y:H*.56}]}),{vig:0,ev:[{at:wt('c6_01','blink'),sfx:'pop',g:.4}],
 after:()=>txt('(airflow on the eye raises blink rate)',W*.68,H*.7,36,INK,{sw:0,shadow:false})});
const fa=S('c6_02');sh(fa,T.hero({pose:'idle',fan:1,cam:'fan',face:(t,u)=>({open:blinkAt(t,Array.from({length:14},(_,i)=>fa+.3+i*.33),.06),squint:.35,mouth:'grin'})}),{ev:[{at:wt('c6_02','day'),stamp:'ALL DAY',x:W*.8,y:H*.22,size:110,fill:'#fff',sfx:'pop',g:.4},...Array.from({length:6},(_,i)=>({at:fa+.5+i*.4,sfx:'coin',g:.12}))]});
const on=wt('c6_03','onions'),al=wt('c6_04','allergy');sh(S('c6_03'),T.tiles({items:[{icon:'onion',label:'ONIONS',at:on},{icon:'flower',label:'ALLERGY SEASON',at:al,c:'#fff7c9'}]}),{vig:0,ev:[{at:on,sfx:'pop',g:.4},{at:al,sfx:'pop',g:.4},{at:wt('c6_04','thrilled'),stamp:'THRILLED',x:W*.5,y:H*.14,size:110,fill:GOLD,sfx:'sparkle',g:.35}]});
const ru2=S('c6_05'),inc=wt('c6_05','income');sh(ru2,T.draw((t,u,d)=>{bgDots('#f3ecff','#e2d6f5');const x0=220,y0=880,w=1250,h=600;o.strokeStyle=INK;o.lineWidth=10;o.beginPath();o.moveTo(x0,y0-h);o.lineTo(x0,y0);o.lineTo(x0+w,y0);o.stroke();
 const draw=(t0,c,lab,amp,pw)=>{if(t<t0)return;const k=eo((t-t0)/1.1),Y=q=>y0-h*(.12+amp*Math.pow(q,pw))-Math.sin(q*20)*10;o.strokeStyle=c;o.lineWidth=18;o.lineCap='round';o.beginPath();for(let i=0;i<=40*k;i++){const q=i/40,x=x0+q*w,y=Y(q);i?o.lineTo(x,y):o.moveTo(x,y);}o.stroke();if(k>.95)txt(lab,x0+w+20,Y(1),64,c,{align:'left',sw:12});};
 draw(ru2+.2,'#7cc0ff','BLINK RATE',.42,1.2);draw(inc,CASH,'INCOME',.85,2.2);}),{vig:0,ev:[{at:inc,sfx:'sparkle',g:.4},...ka(inc+.8,.6)]});
// ================= C7 scale =================
const fo=wt('c7_00','forty');sh(S('c7_00'),T.card({rays:1,lines:[{text:'MONTH 1',at:S('c7_00')+.1,size:100,color:'#fff',y:H/2-160},{text:'$43,200,000',at:fo,size:210,color:CASH,y:H/2+40}]}),{ev:[...ka(fo),...hit(fo,.5)]});
const hs=S('c7_01');sh(hs,T.row({items:[{icon:'house',arg:'#ef6b73',at:wt('c7_01','house'),label:'MOM & DAD'},{icon:'house',arg:'#7cc0ff',at:wt('c7_02','house'),label:'HIS'},{icon:'house',arg:'#b48ef0',at:wt('c7_03','house'),label:'NEXT DOOR (QUIET)'}]}),{vig:0,ev:[wt('c7_01','house'),wt('c7_02','house'),wt('c7_03','house')].map(at=>({at,sfx:'pop',g:.45}))});
const yr=S('c7_04'),fh=wt('c7_04','five');sh(yr,T.hero({pose:'cheer',cash:{t0:yr,dur:3},cam:{from:'wide',to:'low'},face:{mouth:'grin',wide:1.2}}),{after:t=>{bigMoney(t,yr+.1,fh+.6,525600000);txt('YEAR 1',W/2,H*.17+120,70,'#fff',{sw:12});},ev:[...ka(fh+.6),...hit(fh+.6,.7),...Array.from({length:14},(_,j)=>({at:yr+.2+j*.24,sfx:'coin',g:.1,r:.9+(j%4)*.07}))]});
const nw=S('c7_05');sh(nw,T.hero({pose:'talk',cam:'med',face:{mouth:'talk',browUp:.5}}),{after:(t)=>{const k=eo((t-nw)/.3);o.save();o.translate(0,(1-k)*200);o.fillStyle='#d02a3a';o.fillRect(0,H-300,W,90);o.fillStyle='#fff';o.fillRect(0,H-210,W,70);
 txt('BREAKING',150,H-255,56,'#fff',{sw:0,shadow:false});txt('MAN EARNS $100 EVERY TIME HE BLINKS',W/2+120,H-255,58,'#fff',{sw:0,shadow:false});
 o.save();o.beginPath();o.rect(0,H-210,W,70);o.clip();const tick='SCIENTISTS WANT TO STUDY HIS EYELIDS  •  BLINK BANK STILL A MYSTERY  •  ';o.font='42px L';o.fillStyle=INK;o.textBaseline='middle';o.textAlign='left';const tw2=o.measureText(tick).width,x=-((t-nw)*260%tw2);o.fillText(tick+tick+tick,x,H-174);o.restore();
 o.fillStyle='#d02a3a';rr(W-230,40,190,70,12);o.fill();txt('● LIVE',W-135,76,44,'#fff',{sw:0,shadow:false});o.restore();},nocap:1,ev:[{at:nw,sfx:'sting',g:.3}]});
const wh=wt('c7_07','Who');sh(S('c7_06'),T.card({c1:'#120d18',lines:[{text:'EVERY INTERVIEW:',at:S('c7_06')+.15,size:90,color:'#fff',y:H/2-160},{text:'WHO IS',at:wh,size:120,color:'#fff',y:H/2-10},{text:'BLINK BANK?',at:wt('c7_07','Blink'),size:200,color:GOLD,y:H/2+160}]}),{ev:[{at:wt('c7_07','Blink'),sfx:'deep',g:.5}]});
sh(S('c7_08'),T.hero({pose:'shrug',cam:'close',face:{mouth:'flat',worry:.8,look:[0,0]}}),{ev:[{at:wt('c7_08','idea'),stamp:'NO IDEA',x:W*.78,y:H*.25,size:120,fill:'#fff',sfx:'pop',g:.4}]});
// ================= C8 lifetime =================
const m0=S('c8_00'),fb=wt('c8_04','twenty');sh(m0,T.math({gap:120,rows:[{text:'15 BLINKS / MIN',at:wt('c8_01','Fifteen'),size:78},{text:'× 16 HOURS / DAY',at:wt('c8_01','Sixteen'),size:78},{text:'× 365 DAYS × 55 YEARS',at:wt('c8_02','Every'),size:78},{text:'= 289,000,000 BLINKS',at:wt('c8_03','two'),size:96,color:'#8fd3ff'},{text:'≈ $28,900,000,000',at:fb,size:150,color:GOLD}]}),
 {ev:[{at:wt('c8_01','Fifteen'),sfx:'pop',g:.4},{at:wt('c8_01','Sixteen'),sfx:'pop',g:.4},{at:wt('c8_02','Every'),sfx:'pop',g:.4},{at:wt('c8_03','two'),sfx:'thud',g:.5},...ka(fb),...hit(fb,.8),{at:fb,flash:.4,sfx:'sparkle',g:.35}]});
sh(S('c8_05'),T.hero({pose:'idle',night:.35,cam:{from:'med',to:'close'},face:{mouth:'flat',look:[.3,.2]}}),{ev:[{at:wt('c8_05','notices'),sfx:'deep',g:.35}]});
const ac=S('c8_06');sh(ac,T.eye({open:t=>blinkAt(t,[ac+.5,ac+1.3]),zoom:[1,1.1]}),{vig:.6,after:t=>{const n=Math.floor((t-ac)*3.1);txt('#'+(104213+n).toLocaleString('en-US'),W*.8,H*.2,90,GOLD,{sw:14});txt('#'+(104213+n).toLocaleString('en-US'),W*.2,H*.75,60,'rgba(255,210,63,.5)',{sw:0,shadow:false});}});
sh(S('c8_07'),T.tiles({c1:'#e8e2ec',c2:'#d8d0de',items:[{icon:'bubble',label:'CONVERSATION',at:wt('c8_07','conversation')},{icon:'sunset',label:'SUNSET',at:wt('c8_07','sunset')},{icon:'dinner',label:'FAMILY DINNER',at:wt('c8_07','dinner')}],
 after:t=>{['conversation','sunset','dinner'].forEach((w,i)=>{const at=wt('c8_07',w)+.3;if(t>at){o.globalAlpha=Math.max(0,1-(t-at)*.8);txt('+$100',W/2+(i-1)*490+110,H*.28-(t-at)*40,56,CASH,{sw:9});o.globalAlpha=1;}});}}),{vig:0,ev:['conversation','sunset','dinner'].map(w=>({at:wt('c8_07',w),sfx:'tick',g:.4}))});
sh(S('c8_08'),T.hero({pose:'tired',night:.45,cam:{from:'close',to:'xclose'},face:{mouth:'sad',worry:1,open:.9,look:[0,.3]}}),{});
// ================= C9 what it's for =================
sh(S('c9_00'),T.draw(chart),{ev:[{at:wt('c9_00','doctor'),stamp:'EYE DOCTOR',x:W*.78,y:H*.2,size:110,fill:'#fff',sfx:'pop',g:.35}]});
sh(S('c9_02'),T.hero({pose:'idle',cam:'close',face:{mouth:'O',browUp:.6,wide:1.1}}));
const ca=S('c9_03');sh(ca,T.eye({open:()=>1,zoom:[1,1.06],cloudy:()=>1,look:[0,0]}),{vig:.55,ev:[{at:wt('c9_03','cataracts'),stamp:'CATARACT',x:W*.8,y:H*.22,size:120,fill:'#fff',sfx:'deep',g:.4},{at:wt('c9_03','cloudy'),word:'cloudy lens',x:W*.2,y:H*.75,size:80,fill:'#dfe6ea',life:2}]});
const fx=wt('c9_04','fix');sh(S('c9_04'),T.eye({open:t=>blinkAt(t,[fx+.55]),zoom:[1.06,1.1],cloudy:t=>t<fx?1:1-eo((t-fx)/.5),look:[0,0]}),{vig:.5,ev:[{at:wt('c9_04','ten'),stamp:'~10 MINUTES',x:W*.8,y:H*.22,size:110,fill:'#fff',sfx:'tick',g:.5},{at:fx,sfx:'sparkle',g:.5},{at:fx,flash:.25}]});
const tf=wt('c9_05','twenty');sh(S('c9_05'),T.card({rays:1,c1:'#16301f',c2:'#1f4a2e',lines:[{text:'~$25',at:tf,size:280,color:GOLD,y:H/2-60},{text:'PER SURGERY',at:wt('c9_05','dollars'),size:110,color:'#fff',y:H/2+140}]}),{ev:[...ka(tf),{at:tf,sfx:'thud',g:.4}],after:()=>txt('Fred Hollows Foundation; Cure Blindness Project',W/2,H*.88,30,'rgba(255,255,255,.6)',{sw:0,shadow:false})});
const fp=wt('c9_06','Four');sh(S('c9_06'),T.eyes({cols:4,rows:1,s:2.2,c1:'#fff3df',clearAt:i=>fp+.15+i*.18}),{vig:0,after:t=>{txt('1 BLINK = $100',W/2,H*.2,110,INK,{stroke:'#fff',sw:14});if(t>fp)txt('= 4 PEOPLE SEEING AGAIN',W/2,H*.8,90,'#1f9a4a',{stroke:'#fff',sw:14});},ev:[0,1,2,3].map(i=>({at:fp+.15+i*.18,sfx:'sparkle',g:.25,r:1+i*.08}))});
const dw=S('c9_07');sh(dw,T.eyes({cols:18,rows:8,s:.62,appear:i=>dw+.05+(i%18)*.02+Math.floor(i/18)*.03,clearAt:i=>dw+.6+((i%18)+Math.floor(i/18))*.05}),{vig:0,ev:[{at:dw+.6,sfx:'sparkle',g:.45},{at:dw+1.1,sfx:'sparkle',g:.35,r:1.2}]});
const nf=S('c9_08');sh(nf,T.hero({pose:'idle',cam:{from:'med',to:'close'},face:(t,u)=>({mouth:'smile',open:blinkAt(t,[nf+1.2,nf+3.6],.12)})}));
// viewer payoff (N, X, Y filled from the timing in story.json)
const yN=wt('c9_10','blinked'),N=vBlinks(yN),X=N*100,Y=Math.round(X/25),xt=wt('c9_11','that'),yt=S('c9_12');
sh(S('c9_10'),T.card({c1:'#1d2340',c2:'#2b1f3a',lines0:(t)=>{o.save();o.translate(W/2,H*.32);eyeArt(o,0,0,130,145,{open:blinkAt(t,[yN+.1],.08)});o.restore();},lines:[{text:`YOU: ~${N} BLINKS`,at:yN,size:140,color:'#fff',y:H*.68},{text:money(X),at:xt,size:220,color:CASH,y:H*.68}].filter((L,i)=>i==0)}),
 {clean:1,ev:[{at:yN,sfx:'pop',g:.5}],after:t=>{}});
sh(xt-.1,T.card({rays:1,lines:[{text:money(X),at:xt,size:260,color:CASH,y:H/2}]}),{clean:1,ev:[...ka(xt),...hit(xt,.6)]});
sh(yt,T.eyes({cols:14,rows:6,s:.8,appear:i=>yt+.03*(i%14),clearAt:i=>yt+.4+((i%14)+Math.floor(i/14))*.04}),{clean:1,vig:0,after:t=>{const k=pop(t,wt('c9_12','people'));if(k){o.save();o.translate(W/2,H*.5);o.scale(k,k);rr(-620,-110,1240,220,40);o.fillStyle='rgba(18,13,24,.85)';o.fill();txt(`${Y} PEOPLE`,0,0,150,GOLD,{sw:20});o.restore();}},ev:[{at:wt('c9_12','people'),sfx:'sparkle',g:.5}]});
const nb=S('c9_13');sh(nb,T.eye({open:t=>blinkAt(t,[wt('c9_13','thinking')+.25],.16),zoom:[1.12,1.0],look:[0,0]}),{clean:1,vig:.5});
const cm=S('c9_14'),END=TM.end+10;
sh(cm,T.card({c1:'#2b1f3a',c2:'#1d1528',lines0:(t,u)=>{const k=pop(t,cm+.1);o.save();o.translate(W/2,H*.3);o.scale(k*1.1,k*1.1);ICON.bubble();o.restore();
 if(t>le('c9_14')+.6){const a=eo((t-le('c9_14')-.6)/.4);o.globalAlpha=a;for(const s of[-1,1]){rr(W/2+s*430-340,H*.56,680,382,24);o.fillStyle='rgba(255,255,255,.08)';o.fill();o.strokeStyle='rgba(255,255,255,.35)';o.lineWidth=6;o.stroke();}o.globalAlpha=1;}},
 lines:[{text:'WHAT WOULD YOU',at:cm+.2,size:100,color:'#fff',y:H*.52},{text:'BUY FIRST?',at:wt('c9_14','buy'),size:150,color:GOLD,y:H*.67}]}),{clean:1,nocap:0,ev:[{at:cm+.1,sfx:'pop',g:.5}],
 after:(t)=>{if(t>le('c9_14')+.6){o.save();o.fillStyle='rgba(29,21,40,1)';o.globalAlpha=eo((t-le('c9_14')-.6)/.4);o.fillRect(0,H*.42,W,H*.4);o.restore();for(const s of[-1,1]){o.globalAlpha=eo((t-le('c9_14')-.6)/.4);rr(W/2+s*430-340,H*.5,680,382,24);o.strokeStyle='rgba(255,255,255,.4)';o.lineWidth=6;o.stroke();o.globalAlpha=1;}}}});
// chapters (clock tag) and the viewer HUD window
const chapters=[{at:.1,tag:'7:00 A.M. — DAY ONE',intro:false},{at:S('c1_00'),tag:'7:05 A.M. — THE RULES'},{at:S('c2_00'),tag:'9:00 A.M. — SPEED RUN'},{at:S('c3_00'),tag:'2:00 P.M. — THE EYE DOCTOR'},{at:S('c4_00'),tag:'11:00 P.M. — THE SLEEP PROBLEM'},
 {at:S('c5_00'),tag:'DAY 3 — THE BANK CALLS'},{at:S('c6_00'),tag:'WEEK 2 — BLINK HACKS'},{at:S('c7_00'),tag:'MONTH 1 — THE MONEY'},{at:S('c8_00'),tag:'AGE 80 — THE FULL MATH'},{at:S('c9_00'),tag:'YEARS LATER — WHAT IT\'S FOR'}];
const music=[[0,hitT-.3,'bright'],[ti,S('c2_00'),'bright'],[S('c2_00'),S('c3_00'),'drive'],[S('c3_00'),S('c4_00'),'bright'],[S('c4_00'),S('c5_00'),'night'],[S('c5_00'),S('c6_00'),'tense'],[S('c6_00'),S('c8_05'),'bright'],[S('c8_05'),END-.5,'warm']];
K.film({shots,chapters,music,hud:[wt('c0_06','count'),S('c9_10')],end:END});
}
