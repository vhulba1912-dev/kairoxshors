export const INK='#170b12';
function P(g,pts,f,w=9,close=true){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));if(close)g.closePath();if(f){g.fillStyle=f;g.fill();}if(w){g.lineWidth=w;g.strokeStyle=INK;g.stroke();}}
export function box(g,x,y,w,h,f,r=20,s=9){g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fillStyle=f;g.fill();if(s){g.lineWidth=s;g.strokeStyle=INK;g.stroke();}}
export function oval(g,x,y,a,b,f,s=9,rot=0){g.beginPath();g.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),rot,0,7);if(f){g.fillStyle=f;g.fill();}if(s){g.lineWidth=s;g.strokeStyle=INK;g.stroke();}}
function curve(g,a,b,c,w=10,col=INK){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...b,...c);g.lineWidth=w;g.strokeStyle=col;g.stroke();}
function shade(g,path){g.save();g.beginPath();path();g.clip();const G=g.createLinearGradient(-90,-60,110,60);G.addColorStop(0,'rgba(255,255,255,.28)');G.addColorStop(.45,'rgba(255,255,255,0)');G.addColorStop(.7,'rgba(40,10,60,0)');G.addColorStop(.72,'rgba(40,10,60,.24)');G.addColorStop(1,'rgba(40,10,60,.24)');g.fillStyle=G;g.fillRect(-300,-300,600,600);g.restore();}
export function tear(g,x,y,len,t,w=1){if(len<=0)return;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7*w,y+len*.5,x+Math.sin(t*9)*3,y+len);g.lineWidth=22*w;g.strokeStyle=INK;g.stroke();g.lineWidth=13*w;g.strokeStyle='#63d2ff';g.stroke();oval(g,x+Math.sin(t*9)*3,y+len,13*w,16*w,'#9be4ff',6);}
// ---- noob (ported from the Cerberus drawing, plus brows, hands, shading, moods)
export function noob(g,t,o={}){
 const {mood='happy',run=0,hold=0,shirt='#2f7df4',pants='#2f8f5b',hair='#6b3a22',bolt=1,look=0,skin='#ffd23f',belt='#274a78',style='noob',holdChick=0,bounce=0}=o;
 const a=run?Math.sin(t*18*run)*.66:0;
 g.save();if(run){g.translate(0,-Math.abs(Math.sin(t*18*run))*16);g.rotate(-.12);}
 if(mood=='cry'||mood=='sad')g.translate(0,8);
 for(const d of[-1,1]){g.save();g.translate(d*32,105);g.rotate(d*a);box(g,-28,0,56,115,pants,14);g.fillStyle='rgba(30,0,50,.22)';g.fillRect(4,6,20,86);box(g,-34,90,68,36,'#fff',14);box(g,-34,112,68,14,'#e8433f',7,6);curve(g,[-12,100],[0,96],[12,100],5);g.restore();}
 const torso=()=>g.roundRect(-70,-40,140,160,24);box(g,-70,-40,140,160,shirt,24);shade(g,torso);g.beginPath();torso();g.lineWidth=9;g.strokeStyle=INK;g.stroke();
 curve(g,[-26,-40],[0,-16],[26,-40],8);if(bolt)P(g,[[8,-5],[-28,50],[0,48],[-10,95],[32,30],[4,32]],'#ffe03d',6);box(g,-70,96,140,24,belt,8,7);
 if(hold&&!holdChick){g.beginPath();g.moveTo(0,-34);g.bezierCurveTo(40,-34,64,24,64,58);g.bezierCurveTo(64,124,-64,124,-64,58);g.bezierCurveTo(-64,24,-40,-34,0,-34);g.fillStyle='#fff7e6';g.fill();g.lineWidth=9;g.strokeStyle=INK;g.stroke();oval(g,-26,10,10,20,'#fff',0,.4);for(const[x,y]of[[24,30],[-14,66],[30,76]])oval(g,x,y,8,9,'#e8c99a',0);}
 for(const d of[-1,1]){g.save();g.translate(d*78,-20);
  const r=hold?d*.74:mood=='scared'&&!run?-d*2.6:run?-d*a*1.3:mood=='cry'?-d*2.2:d*.14;g.rotate(r);
  box(g,-22,-4,44,100,skin,18);box(g,-25,-8,50,46,shirt,16);oval(g,0,106,27,27,skin,8);curve(g,[-10,112],[0,122],[10,112],5);g.restore();}
 if(hold&&holdChick){g.save();g.translate(0,-118);BABY(o.baby)(g,t,{mood:typeof holdChick=='string'?holdChick:'joy',s:.6,noFeet:1});g.restore();}
 g.save();g.translate(0,mood=='sad'||mood=='guilty'?10:0);g.rotate(mood=='sad'||mood=='guilty'?.07:mood=='determined'?-.04:0);
 box(g,-86,-208,172,164,skin,56);shade(g,()=>g.roundRect(-86,-208,172,164,56));g.beginPath();g.roundRect(-86,-208,172,164,56);g.lineWidth=9;g.stroke();
 if(style=='kairox')kairoxHair(g,t,hair,bounce);else{P(g,[[-96,-150],[-104,-192],[-82,-234],[-58,-222],[-34,-244],[-6,-262],[10,-232],[40,-250],[52,-228],[84,-232],[100,-196],[96,-148],[76,-178],[52,-170],[34,-190],[14,-160],[-8,-188],[-36,-176],[-62,-188],[-78,-168]],hair,9);
 curve(g,[-62,-214],[-38,-232],[-12,-232],8,'rgba(255,220,180,.55)');}
 const blink=(t%2.9)<.12&&mood!='scared';
 for(const d of[-1,1]){const x=d*36+look,y=-122;
  if(mood=='joy'){curve(g,[x-20,y+6],[x,y-22],[x+20,y+6],11);}
  else if(blink||mood=='cry'){curve(g,[x-18,y],[x,y+(mood=='cry'?-14:4)],[x+18,y],10);}
  else if(mood=='scared'){oval(g,x,y,25,30,'#fff',7);oval(g,x,y+3,8,9,INK,0);}
  else{oval(g,x,y,16,mood=='determined'?17:23,INK,0);oval(g,x+5,y-8,6,7,'#fff',0);if(mood=='sad'||mood=='guilty')oval(g,x-6,y+8,3,3,'#fff',0);}
  const b={happy:[0,0],joy:[-6,-6],determined:[-14,14],scared:[-14,-22],sad:[8,-14],guilty:[8,-14],cry:[10,-16]}[mood];
  curve(g,[x+d*24,y-38+b[0]],[x,y-44+(b[0]+b[1])/2],[x-d*22,y-38+b[1]],9);}
 if(mood=='scared'){oval(g,look,-76,20,26,'#5a0f24',7);oval(g,look,-64,12,8,'#ff6f8a',0);}
 else if(mood=='joy'&&style=='kairox')grin(g,look,1.12);
 else if(mood=='joy'){g.beginPath();g.moveTo(-34+look,-90);g.quadraticCurveTo(look,-36,34+look,-90);g.closePath();g.fillStyle='#5a0f24';g.fill();g.lineWidth=8;g.strokeStyle=INK;g.stroke();oval(g,look,-72,15,8,'#ff6f8a',0);}
 else if(mood=='cry'){oval(g,look,-72,24,18+Math.sin(t*24)*3,'#5a0f24',7);}
 else if(mood=='sad'||mood=='guilty')curve(g,[-22+look,-70],[look,-88],[22+look,-70],9);
 else if(mood=='determined')curve(g,[-24+look,-78],[look,-72],[26+look,-86],10);
 else if(style=='kairox')grin(g,look,1);
 else curve(g,[-32+look,-88],[look,-54],[32+look,-88],10);
 if(mood=='cry')for(const d of[-1,1])tear(g,d*46,-110,70+Math.sin(t*5+d)*8,t,.8);
 g.restore();g.restore();}
// ---- Chicken
function bird(g,t,o,S){
 let {mood='angry',run=0,sit=0,tears=0,look=0}=o;mood=BIRD_MOOD[mood]||mood;
 const a=run?Math.sin(t*16*run)*.55:0;
 g.save();if(run){g.translate(0,-Math.abs(Math.sin(t*16*run))*20);g.rotate(.07);}else g.scale(1+Math.sin(t*2.6)*.008,1-Math.sin(t*2.6)*.012);
 if(sit)g.translate(0,70);
 if(!sit)for(const d of[-1,1]){g.save();g.translate(d*52,128);g.rotate(d*a);box(g,-11,0,22,86,S.feet,9,8);P(g,[[-42,98],[-26,76],[0,84],[26,76],[42,98],[16,92],[0,102],[-16,92]],S.feet,8);g.restore();}
 const droop=mood=='sad'||mood=='cry'||sit;
 // tail
 tail(g,S,droop);
 g.beginPath();g.ellipse(0,0,152,164,0,0,7);g.fillStyle=S.body;g.fill();if(S.cap)cap(g,S);shade(g,()=>g.ellipse(0,0,152,164,0,0,7));oval(g,0,0,152,164,null,10);
 for(const[x,y]of[[-40,96],[0,112],[40,96],[-20,128],[22,128]])curve(g,[x-14,y-6],[x,y+8],[x+14,y-6],6,S.chest);
 for(const d of[-1,1]){g.save();g.translate(d*132,4);g.rotate(run?d*(-1+Math.sin(t*20*run)*.5):droop?d*-.12:mood=='joy'||mood=='love'?d*(-.7+Math.sin(t*12)*.2):d*.28);
  P(g,[[-d*8,-40],[d*52,-18],[d*66,40],[d*58,96],[d*40,70],[d*26,104],[d*12,74],[-d*6,88],[-d*22,30]],S.wing,9);curve(g,[d*8,0],[d*34,22],[d*34,52],6,S.wingLine);if(S.band)curve(g,[d*14,30],[d*36,44],[d*56,40],13,S.band);g.restore();}
 // comb
 crest(g,t,S,droop,run);
 const blink=((t+1.1)%3.3)<.12;
 for(const d of[-1,1]){const x=d*55,y=-62;if(S.disc)oval(g,x,y-2,66,70,S.disc,7);
  if(mood=='joy'||mood=='love'){curve(g,[x-28,y+10],[x,y-30],[x+28,y+10],13);}
  else if(mood=='cry'){curve(g,[x-27,y],[x,y-18],[x+27,y],12);}
  else{const big=S.bigEyes||mood=='hope'||mood=='shock';oval(g,x,y,big?41:35,big?45:39,'#fff',8);
   if(blink)box(g,x-34,y-40,68,40,S.blink,4,0),curve(g,[x-34,y],[x,y+8],[x+34,y],9);
   else{const r=big?27:mood=='sad'?22:mood=='shock'?10:15;if(S.iris)oval(g,x+look-d*4,y+7,r+10,r+10,S.iris,0);oval(g,x+look-d*4,y+7,r,r,INK,0);oval(g,x+look-d*4+9,y-3,mood=='hope'?11:7,mood=='hope'?11:7,'#fff',0);if(mood=='hope'||mood=='sad')oval(g,x+look-d*4-9,y+18,5,5,'#fff',0);}
   if(mood=='sad'){g.beginPath();g.moveTo(x-40,y-8-(d<0?-6:14));g.lineTo(x+40,y-8-(d<0?14:-6));g.lineTo(x+40,y-50);g.lineTo(x-40,y-50);g.fillStyle=S.lid;g.fill();g.beginPath();g.moveTo(x-38,y-8-(d<0?-6:14));g.lineTo(x+38,y-8-(d<0?14:-6));g.lineWidth=9;g.strokeStyle=INK;g.stroke();}}
  const b={angry:[-112,-98+8,18],strain:[-118,-96,18],hope:[-112,-128,11],sad:[-100,-130,11],cry:[-98,-126,12],shock:[-132,-138,10],joy:[-116,-122,9],love:[-116,-122,9]}[mood]||[-112,-128,11];
  curve(g,[d*102,b[0]],[d*60,(b[0]+b[1])/2-6],[d*20,b[1]+(mood=='angry'||mood=='strain'?6:0)],b[2]);
  if(mood=='love'||mood=='joy'||mood=='cry')oval(g,d*100,-8,24,13,'rgba(255,90,130,.55)',0);}
 const open=mood=='shock'?34:mood=='joy'||mood=='angry'&&run?26+Math.sin(t*20)*10:mood=='strain'?20:mood=='cry'?14:0;
 beak(g,S,open);
 if(tears)for(const d of[-1,1])if(d<0||mood=='cry')tear(g,d*74,-38,tears*110,t+d,1);
 if(mood=='strain')oval(g,128,-120+((t*90)%40),13,19,'#9be4ff',7);
 g.restore();}
const BIRD_MOOD={happy:'joy',scared:'shock',guilty:'sad',determined:'angry'};
// boss styles: one rig, original designs (hen is the reference; the others reuse its body, eyes and brows)
export const HEN={body:'#fffdf8',chest:'#cfc4dc',wing:'#ece7f3',wingLine:'#bdb0cf',tail:'hen',tailCol:'#e6e0ee',feet:'#ff9b2f',crest:'comb',beak:'hen',lid:'#f4eefa',blink:'#fffdf8'};
export const DUCK={...HEN,body:'#f3dfb8',chest:'#c9a676',wing:'#e6cfa4',wingLine:'#a8865a',band:'#3d7be0',tail:'duck',tailCol:'#e6cfa4',cap:'#2e9b5e',crest:'curl',beak:'duck',bill:'#ffb12e',lid:'#2e9b5e',blink:'#2e9b5e'};
export const OWL={...HEN,body:'#a27a55',chest:'#6f4e33',wing:'#8e6745',wingLine:'#5e4229',tail:'owl',tailCol:'#8e6745',feet:'#f0b63a',crest:'ears',beak:'owl',bill:'#f2b134',disc:'#f3e3c6',blink:'#f3e3c6',lid:'#e3cda8',bigEyes:1,iris:'#ffb21f'};
export const SWAN={...HEN,body:'#fbfdff',chest:'#d0ddee',wing:'#eef4fb',wingLine:'#a9bfd8',tail:'swan',tailCol:'#eef4fb',feet:'#3b3640',crest:'crown',beak:'swan',bill:'#ff8a2a',lid:'#e4edf7',blink:'#fbfdff'};
function tail(g,S,droop){const dy=droop?26:0;
 if(S.tail=='hen')for(const[x,y,r]of[[-118,-40,-.9],[-136,10,-1.25],[-124,56,-1.6]])oval(g,x,y+dy,30,66,S.tailCol,8,r);
 else if(S.tail=='duck')P(g,[[-120,-20+dy],[-204,-92+dy],[-184,-28+dy],[-150,50+dy]],S.tailCol,8);
 else if(S.tail=='owl')for(const[x,y,r]of[[-112,60,-1.9],[-128,90,-2.2]])oval(g,x,y+dy,26,52,S.tailCol,8,r);
 else for(const[x,y,r]of[[-124,-70,-.6],[-150,-20,-.95],[-140,40,-1.3]])oval(g,x,y+dy,26,80,S.tailCol,8,r);}
function cap(g,S){g.save();g.beginPath();g.ellipse(0,0,152,164,0,0,7);g.clip();g.beginPath();g.ellipse(0,-120,190,92,0,0,7);g.fillStyle=S.cap;g.fill();curve(g,[-150,-56],[0,4],[150,-56],13,'#fff');g.restore();}
function crest(g,t,S,droop,run){g.save();g.translate(0,droop?12:0);g.rotate(droop?.18:Math.sin(t*(run?16:2))*.03);
 if(S.crest=='comb')for(const[x,y,r]of[[-38,-168,28],[2,-190,34],[42,-166,27]])oval(g,x,y,r,r*1.2,'#e8433f',9);
 else if(S.crest=='curl'){curve(g,[0,-160],[34,-216],[-8,-214],26);curve(g,[0,-160],[34,-216],[-8,-214],12,S.cap);}
 else if(S.crest=='ears')for(const d of[-1,1])P(g,[[d*48,-150],[d*116,-210],[d*112,-118]],S.wing,9);
 else{P(g,[[-52,-150],[-58,-212],[-28,-182],[0,-224],[28,-182],[58,-212],[52,-150]],'#ffcf3a',9);for(const x of[-58,0,58])oval(g,x,x?-212:-224,9,9,'#ff5a8a',6);}
 g.restore();}
function beak(g,S,open){
 if(S.beak=='hen'){P(g,[[-44,-20],[0,-34],[44,-20],[0,14]],'#ffab35',9);
  if(open){P(g,[[-34,-12],[0,10],[34,-12],[0,14+open]],'#7a1830',8);}
  P(g,[[-34,open?2+open*.5:-6],[0,14+open],[34,open?2+open*.5:-6],[0,30+open]],'#f08a22',8);
  oval(g,0,58+open,17,26,'#e8433f',8);}
 else if(S.beak=='duck'){if(open)box(g,-44,-4,88,18+open,'#7a1830',10,8);box(g,-50,6+open*.8,100,30,'#f0921e',15,8);box(g,-58,-34,116,44,S.bill,22,9);oval(g,-18,-20,5,4,INK,0);oval(g,18,-20,5,4,INK,0);}
 else if(S.beak=='owl'){if(open)oval(g,0,10+open*.3,20,8+open*.4,'#7a1830',7);P(g,[[-22,-32],[22,-32],[0,12]],S.bill,8);}
 else{oval(g,0,-28,30,22,'#1d1a22',0);P(g,[[-40,-18],[0,-36],[40,-18],[0,14]],S.bill,9);
  if(open)P(g,[[-30,-10],[0,10],[30,-10],[0,14+open]],'#7a1830',8);
  P(g,[[-30,open?2+open*.5:-6],[0,14+open],[30,open?2+open*.5:-6],[0,28+open]],'#e8721c',8);oval(g,0,-44,22,16,'#1d1a22',6);}}
export function hen(g,t,o={}){bird(g,t,o,HEN);}
export function duck(g,t,o={}){bird(g,t,o,DUCK);}
export function owl(g,t,o={}){bird(g,t,o,OWL);}
export function swan(g,t,o={}){bird(g,t,o,SWAN);}

// ---- Kairox (the noob rig, one-to-one, with Kairox's hair, black shirt and big grin)
function smooth(g,pts){const n=pts.length;g.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];g.moveTo(...m(pts[n-1],pts[0]));for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];g.quadraticCurveTo(...p,...m(p,q));}g.closePath();}
function lock(g,r,tp,w,bend,col){const dx=tp[0]-r[0],dy=tp[1]-r[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L,mx=(r[0]+tp[0])/2+nx*bend,my=(r[1]+tp[1])/2+ny*bend;
 g.beginPath();g.moveTo(r[0]+nx*w/2,r[1]+ny*w/2);g.quadraticCurveTo(mx+nx*w*.5,my+ny*w*.5,...tp);g.quadraticCurveTo(mx-nx*w*.5,my-ny*w*.5,r[0]-nx*w/2,r[1]-ny*w/2);g.closePath();g.fillStyle=col;g.fill();g.lineWidth=8;g.strokeStyle=INK;g.stroke();}
function kairoxHair(g,t,col,b){const y=b?-Math.abs(Math.sin(t*18))*7*b:0,f=b?Math.sin(t*18)*5*b:Math.sin(t*2.2)*1.5;g.save();g.translate(0,y);
 const dk='#d9611c';
 for(const[r,tp,w,bd]of[[[-92,-176],[-132+f,-140],46,24],[[-98,-216],[-142+f,-196],46,20],[[92,-180],[128+f,-144],46,-24],[[98,-220],[140+f,-200],46,-20]])lock(g,r,tp,w,bd,dk);
 // one silhouette: rounded top + a fringe of hooked locks sweeping to the viewer's left
 const T=[[-112,-150],[-92+f,-158],[-44+f,-160],[6+f,-164],[54+f,-168],[112,-150]],V=[[-80,-208],[-32,-214],[16,-216],[64,-212],[100,-198]];
 g.beginPath();g.moveTo(112,-150);g.bezierCurveTo(132,-236,84,-308,0,-310);g.bezierCurveTo(-84,-308,-132,-236,-112,-150);
 for(let i=0;i<5;i++){const a2=T[i],v=V[i],n=T[i+1];g.quadraticCurveTo(a2[0]+18,(a2[1]+v[1])/2+6,...v);if(i<4)g.quadraticCurveTo(v[0]+22,(v[1]+n[1])/2,...n);else g.quadraticCurveTo(v[0]+14,-170,...n);}
 g.closePath();g.fillStyle=col;g.fill();g.save();g.clip();const G=g.createLinearGradient(-60,-320,60,-160);G.addColorStop(0,'rgba(255,225,160,.35)');G.addColorStop(.55,'rgba(255,225,160,0)');G.addColorStop(1,'rgba(150,40,10,.28)');g.fillStyle=G;g.fillRect(-150,-340,300,220);g.restore();
 g.lineWidth=9;g.strokeStyle=INK;g.stroke();
 for(const[a2,b2,c]of[[[90,-256],[50,-240],[30,-200]],[[44,-276],[6,-250],[-14,-206]],[[-6,-282],[-40,-254],[-62,-210]],[[-56,-268],[-86,-246],[-98,-206]]])curve(g,a2,b2,c,6,'#b4481a');
 curve(g,[-50,-284],[-8,-300],[36,-292],9,'rgba(255,236,190,.75)');
 g.restore();}
function grin(g,look,s){g.save();g.translate(look,-90);g.scale(s,s);
 g.beginPath();g.moveTo(-54,-4);g.quadraticCurveTo(0,-12,54,-4);g.bezierCurveTo(54,58,-54,58,-54,-4);g.closePath();g.fillStyle='#4a0c1c';g.fill();
 g.save();g.clip();g.fillStyle='#fff';g.fillRect(-56,-14,112,22);oval(g,6,44,32,20,'#ff6f8a',0);g.restore();
 g.lineWidth=8;g.strokeStyle=INK;g.stroke();g.restore();}
export const KAIROX={shirt:'#24222c',pants:'#3a3f5c',hair:'#f2782a',bolt:0,skin:'#ffd9a6',belt:'#141218',style:'kairox'};
export function kairox(g,t,o={}){noob(g,t,{...KAIROX,bounce:o.run?1:0,...o});}
// ---- baby chick (hen rig, scaled down; feet land on the same ground line)
function baby(g,t,o,S){
 const {mood='curious',run=0,hop=0,look=0,s=1,shell=0,noFeet=0,tears=0}=o;
 g.save();g.translate(0,226);g.scale(s,s);g.translate(0,-226);
 const a=run?Math.sin(t*22*run)*.6:0;
 if(run)g.translate(0,-Math.abs(Math.sin(t*22*run))*18);
 const tilt=mood=='curious'?.16:mood=='sleepy'?-.1:0;
 if(!noFeet)for(const d of[-1,1]){g.save();g.translate(d*42,176);g.rotate(d*a);box(g,-8,0,16,44,S.feet,7,7);P(g,[[-30,52],[-18,38],[0,44],[18,38],[30,52],[0,56]],S.feet,7);g.restore();}
 g.save();g.translate(0,60);g.rotate(tilt+(run?Math.sin(t*22*run)*.05:0));
 // body
 g.beginPath();g.ellipse(0,0,138,124,0,0,7);g.fillStyle=S.body;g.fill();shade(g,()=>g.ellipse(0,0,138,124,0,0,7));oval(g,0,0,138,124,null,10);
 // fluff tuft (bounces)
 tuft(g,t,S,run);
 // wings
 const up=mood=='joy'?1:mood=='peeping'?.5:0;
 for(const d of[-1,1]){g.save();g.translate(d*124,20);g.rotate(d*(-.3-up*(.9+Math.sin(t*16)*.3))+(run?d*Math.sin(t*26)*.4:0));oval(g,d*16,8,30,44,S.wing,8,d*.5);g.restore();}
 // face
 const blink=((t+.7)%2.7)<.12&&mood!='sleepy'&&mood!='joy';
 for(const d of[-1,1]){const x=d*48+look,y=-24;if(S.disc)oval(g,x,y,46,48,S.disc,0);
  if(mood=='joy'){curve(g,[x-20,y+8],[x,y-18],[x+20,y+8],11);oval(g,d*82,14,20,11,'rgba(255,90,130,.55)',0);}
  else if(mood=='sleepy'||blink){curve(g,[x-20,y+2],[x,y+12],[x+20,y+2],10);}
  else{const big=S.bigEyes||mood=='curious'||mood=='peeping'||mood=='sad';oval(g,x,y,big?30:24,big?34:28,'#fff',7);const r=mood=='scared'?8:big?20:14;oval(g,x+d*2,y+5,r,r,INK,0);oval(g,x+d*2+7,y-4,big?9:6,big?9:6,'#fff',0);if(big)oval(g,x+d*2-6,y+13,4,4,'#fff',0);}
  if(mood=='curious'&&d>0)curve(g,[x-18,y-48],[x,y-60],[x+20,y-50],7);
  if(mood=='sad'||mood=='scared')curve(g,[x-d*20,y-38],[x,y-46],[x+d*18,y-52],7);}
 const open=mood=='peeping'?18+Math.abs(Math.sin(t*14))*10:mood=='joy'?14:mood=='scared'?12:0;
 bill(g,S,open);
 if(tears)for(const d of[-1,1])tear(g,d*48,-6,tears*70,t+d,.6);
 g.restore();
 if(shell){P(g,[[-104,150],[-80,110],[-54,138],[-26,104],[0,136],[28,106],[52,138],[80,108],[104,150],[86,214],[-86,214]],'#fff7e6',9);for(const[x,y]of[[-40,176],[34,186],[0,160]])oval(g,x,y,8,9,'#e8c99a',0);}
 if(mood=='sleepy'){g.font='bold 56px sans-serif';g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=8;const z=(t*.8)%1;g.globalAlpha=1-z;g.strokeText('z',90+z*40,-90-z*60);g.fillText('z',90+z*40,-90-z*60);g.globalAlpha=1;}
 g.restore();}
export const CHICK={body:'#ffd84a',wing:'#ffc22e',feet:'#ff9b2f',tuft:'chick',bill:'chick'};
export const DUCKLING={...CHICK,body:'#ffe680',wing:'#f2cc45',tuft:'curl',bill:'flat'};
export const OWLET={...CHICK,body:'#d9c7ae',wing:'#b89c78',feet:'#f0b63a',tuft:'ears',bill:'hook',disc:'#f7eedf',bigEyes:1};
export const CYGNET={...CHICK,body:'#bdb7b2',wing:'#a39b94',feet:'#55505a',tuft:'chick',bill:'cyg'};
function tuft(g,t,S,run){const f=Math.sin(t*(run?22:4))*.18;
 if(S.tuft=='chick')for(const[x,r]of[[-14,-.5],[2,0],[18,.5]]){g.save();g.translate(x,-118);g.rotate(r+f);oval(g,0,-22,9,26,S.body,7);g.restore();}
 else if(S.tuft=='curl'){g.save();g.translate(0,-118);g.rotate(f);curve(g,[0,4],[30,-46],[-4,-44],20);curve(g,[0,4],[30,-46],[-4,-44],10,S.body);g.restore();}
 else for(const d of[-1,1]){g.save();g.translate(d*70,-96);g.rotate(d*(.5+f*.5));P(g,[[-14,8],[0,-38],[14,8]],S.wing,7);g.restore();}}
function bill(g,S,open){
 if(S.bill=='chick'||S.bill=='cyg'){const c=S.bill=='cyg'?['#4e4a52','#3a363e']:['#ff9b2f','#f07c1a'];
  P(g,[[-20,6],[0,-2],[20,6],[0,22]],c[0],7);
  if(open)P(g,[[-15,12],[0,24],[15,12],[0,24+open]],'#7a1830',6);
  P(g,[[-16,open?16+open*.4:12],[0,24+open],[16,open?16+open*.4:12],[0,32+open]],c[1],6);}
 else if(S.bill=='flat'){if(open)box(g,-24,8,48,10+open,'#7a1830',6,6);box(g,-26,14+open*.7,52,16,'#f07c1a',8,6);box(g,-32,-4,64,24,'#ff9b2f',12,7);}
 else{if(open)oval(g,0,14+open*.3,11,5+open*.3,'#7a1830',6);P(g,[[-13,-2],[13,-2],[0,22]],'#e8a92a',7);}}
export function chick(g,t,o={}){baby(g,t,o,CHICK);}
export function duckling(g,t,o={}){baby(g,t,o,DUCKLING);}
export function owlet(g,t,o={}){baby(g,t,o,OWLET);}
export function cygnet(g,t,o={}){baby(g,t,o,CYGNET);}
const BABY=k=>({chick,duckling,owlet,cygnet})[k]||chick;  // the baby Kairox holds / the egg hatches

// ---- egg on a plot (cracks, wobbles, opens)
export function eggc(g,t,o={}){const {crack=0,wob=0,open=0,glow=0}=o;
 g.save();g.translate(0,226);g.rotate(Math.sin(t*30)*.08*wob);g.translate(0,-226);
 if(glow){g.globalAlpha=glow*.5;oval(g,0,110,190,190,'#fff3b0',0);g.globalAlpha=1;}
 const shell=(top)=>{g.beginPath();g.moveTo(0,-20);g.bezierCurveTo(90,-20,124,120,124,150);g.bezierCurveTo(124,240,-124,240,-124,150);g.bezierCurveTo(-124,120,-90,-20,0,-20);};
 if(open<=0){shell();g.fillStyle='#fff7e6';g.fill();g.save();shell();g.clip();const G=g.createLinearGradient(-120,0,120,200);G.addColorStop(0,'rgba(255,255,255,.4)');G.addColorStop(.6,'rgba(255,255,255,0)');G.addColorStop(.62,'rgba(120,80,60,.16)');G.addColorStop(1,'rgba(120,80,60,.2)');g.fillStyle=G;g.fillRect(-200,-40,400,300);g.restore();shell();g.lineWidth=10;g.strokeStyle=INK;g.stroke();
  for(const[x,y]of[[40,40],[-50,90],[60,150],[-20,180],[0,10]])oval(g,x,y,10,12,'#e8c99a',0);
  if(crack>0){const Z=[[-120,120],[-80,96],[-56,128],[-24,90],[6,124],[34,92],[62,126],[92,98],[122,124]];const n=Math.max(2,Math.ceil(crack*Z.length));g.beginPath();Z.slice(0,n).forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.lineWidth=9;g.strokeStyle=INK;g.stroke();}}
 else{ // the baby peeks out of the bottom half, the top half lifts off
  g.save();g.translate(0,-open*40);BABY(o.baby)(g,t,{mood:o.mood||'curious',s:.62,noFeet:1});g.restore();
  P(g,[[-124,150],[-120,120],[-80,96],[-56,128],[-24,90],[6,124],[34,92],[62,126],[92,98],[122,124],[124,150],[100,226],[-100,226]],'#fff7e6',10);
  g.save();g.translate(30+open*120,40-open*170);g.rotate(open*1.1);P(g,[[-120,80],[-90,0],[0,-40],[90,0],[124,80],[92,58],[62,86],[34,52],[6,84],[-24,50],[-56,88],[-80,56]],'#fff7e6',10);g.restore();}
 g.restore();}
