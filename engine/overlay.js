// 2D overlay: pills, counters, like button, hearts, stars, speed lines, bolts, SOLD stamp, comment bubbles, word pops,
// light rays, fireflies, captions and the watermark. Everything draws on the output canvas g (1080x1920).
import {box as bx,oval,INK} from './chars.js';
import {rnd} from './world.js';
export const cl=x=>Math.min(1,Math.max(0,x)),E=k=>{k=cl(k);return k*k*(3-2*k);},L=(a,b,k)=>a+(b-a)*k,pop=x=>{x=cl(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2;};
export function makeOverlay(g){
 function txt(s,x,y,size,c='#fff'){g.font=size+'px L';g.textBaseline='alphabetic';g.textAlign='center';g.lineJoin='round';g.lineWidth=size*.24;g.strokeStyle=INK;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y);}
 function pill(s,col,y=250,k=1){g.save();g.translate(540,y);g.scale(k,k);g.font='70px L';const w=g.measureText(s).width+100;bx(g,-w/2,-64,w,128,col,64,10);txt(s,0,25,70);g.restore();}
 function heart(x,y,s,c='#ff3d7f'){g.save();g.translate(x,y);g.beginPath();g.moveTo(0,s*.9);g.bezierCurveTo(-s*1.7,-s*.2,-s*.7,-s*1.3,0,-s*.4);g.bezierCurveTo(s*.7,-s*1.3,s*1.7,-s*.2,0,s*.9);g.fillStyle=c;g.fill();g.lineWidth=8;g.strokeStyle=INK;g.stroke();g.restore();}
 const hearts=(u,x,y,n=12)=>{for(let i=0;i<n;i++){const q=u*.75-i*.09;if(q>0&&q<1.3){g.globalAlpha=cl((1.3-q)*3);heart(x+Math.sin(i*2.3)*380,y-q*620,30+i%3*14);g.globalAlpha=1;}}};
 function star(x,y,s){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?s*.28:s;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fillStyle='#fff6b0';g.fill();g.lineWidth=5;g.strokeStyle=INK;g.stroke();}
 function lines(t,n,dir=1,al=.8){g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=8;g.lineCap='round';for(let i=0;i<n;i++){const y=rnd(i+Math.floor(t*20)*31)*1500+150,x=rnd(i*7+Math.floor(t*20))*1080;g.beginPath();g.moveTo(x,y);g.lineTo(x+dir*(160+rnd(i)*220),y);g.stroke();}}
 const cursor=(x,y)=>{g.save();g.translate(x,y);g.beginPath();for(const p of[[0,0],[0,130],[32,100],[56,155],[86,142],[62,90],[105,86]])g.lineTo(...p);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=10;g.strokeStyle=INK;g.stroke();g.restore();};
 // item types: each gets (o = evaluated params, u = seconds since the item's `from`, t = shot clock)
 const fmt=(v,f)=>f=='comma'?Math.round(v).toLocaleString('en-US'):f=='round'?String(Math.round(v)):String(Math.floor(v));
 const T={
  pill(o,u,t){let k=o.k??1;if(o.pop)k=o.popAdd?1+o.popAdd*pop(u*o.pop):pop(u*o.pop);if(o.pulse)k*=1+o.pulse[0]*Math.abs(Math.sin(t*o.pulse[1]));
   const s=o.num!=null?o.text.replace('{n}',fmt(o.num,o.fmt)):o.text;pill(s,o.color,o.y??250,k);},
  lines(o,u,t){lines(t,Math.floor(o.n),o.dir??1,o.alpha??.8);},
  hearts(o,u){hearts(u,o.x??540,o.y??1100,o.n??12);},
  stars(o,u,t){for(let i=0;i<o.n;i++){const s=(o.s0??26)+(o.sv?i%3*o.sv:0);const tw=o.tw?1+o.tw*Math.sin(t*14+i):1;
   star(540+Math.cos(i*o.a+(o.spin?t:0))*(o.rx??430),(o.cy??820)+Math.sin(i*o.b)*(o.ry??380),s*pop((u-(o.delay??0)-i*(o.stagger??.05))*5)*tw);}},
  like(o,u){const hit=o.hit??.5,c=u>hit;g.save();g.translate(540,o.y??300);const k=pop(u*5)*(c&&u<hit+.14?.88:1);g.scale(k,k);bx(g,-270,-85,540,170,c?'#e8433f':'#4a4f66',85,12);txt(c?'LIKED!':'LIKE',50,30,86);heart(-170,0,48,c?'#fff':'#ff3d7f');g.restore();
   const m=E(u/hit);cursor(L(1000,640,m),L(850,500,m));if(c)hearts(u-hit,540,o.hy??1250);},
  bolts(o,u){for(let i=0;i<14;i++){const q=(u*1.5+i/14)%1;g.save();g.translate(L(540+Math.sin(i*2.4)*190,540+Math.sin(i)*90,q),L(1150+(i%4)*60,430,q));g.scale(1.1-q*.5,1.1-q*.5);g.rotate(Math.sin(i)*.5);g.beginPath();for(const p of[[8,-48],[-30,10],[-2,8],[-12,48],[32,-14],[4,-12]])g.lineTo(...p);g.closePath();g.fillStyle='#ffe03d';g.fill();g.lineWidth=7;g.strokeStyle=INK;g.stroke();g.restore();}},
  stamp(o,u){const s=pop(u*6);g.save();g.translate(540,o.y??640);g.rotate(o.rot??-.14);g.scale(s,s);bx(g,-300,-125,600,250,o.color??'#e8433f',40,14);txt(o.text??'SOLD!',0,62,180,'#ffe03d');g.restore();},
  bubbles(o,u){(o.at??[[230,360],[850,330],[540,500],[540,260]]).forEach(([x,y],i)=>{const q=u-i*(o.stagger??.11);if(q>0){g.save();g.translate(x,y-q*30);const s=pop(q*6);g.scale(s,s);g.rotate((x-540)/2600);
   g.font='70px L';const w=o.w??Math.max(260,g.measureText(o.texts[i%o.texts.length]).width+80);bx(g,-w/2,-64,w,128,'#fff',60,10);txt(o.texts[i%o.texts.length],0,24,70,o.color??'#ffe03d');g.restore();}});},
  word(o,u,t,P){const p=o.anchor?P(o.anchor,o.dy??0):[o.x??540,o.y??800];if(!p)return;const s=pop(u*(o.rate??6))*(1+(o.wob??.06)*Math.sin(t*18));
   g.font=(o.size??64)+'px L';const hw=(g.measureText(o.text).width+70)/2,sz=o.size??64;  // keep the word inside the frame and below the watermark
   g.save();g.translate(Math.min(1050-hw,Math.max(30+hw,p[0]+(o.dx??0))),Math.max(230+sz,p[1]-u*(o.rise??40)));g.rotate(o.rot??0);g.scale(s,s);
   if(o.bubble){g.font=(o.size??64)+'px L';const w=g.measureText(o.text).width+70;bx(g,-w/2,-(o.size??64)*.95,w,(o.size??64)*1.35,'#fff',50,9);}
   g.globalAlpha=o.fade?cl((o.fade-u)*3):1;txt(o.text,0,0,o.size??64,o.color??'#fff');g.globalAlpha=1;g.restore();},
  sparkles(o,u,t,P){const p=o.anchor?P(o.anchor,o.dy??0):[o.x??540,o.y??900];if(!p)return;for(let i=0;i<(o.n??8);i++){const a=i/(o.n??8)*6.283+t*.6,r=(o.r??170)*(.6+.4*Math.sin(t*3+i));star(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r*.8,(o.s??22)*pop((u-i*.04)*5)*(.7+.3*Math.sin(t*9+i)));}},
  rays(o,u,t){g.save();g.globalCompositeOperation='screen';const a=o.alpha??.22;for(let i=0;i<6;i++){const x0=(o.x??-120)+i*170+Math.sin(t*.5+i)*30;g.beginPath();g.moveTo(x0,-50);g.lineTo(x0+90+i*12,-50);g.lineTo(x0+760+i*40,1920);g.lineTo(x0+520+i*30,1920);g.closePath();
   const G=g.createLinearGradient(0,0,0,1920);G.addColorStop(0,`rgba(255,214,140,${a*(.6+.4*Math.sin(t*.8+i*1.7))})`);G.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=G;g.fill();}g.restore();},
  eyes(o,u,t){const s=o.s??1,h=(o.open??1)*E(u*(o.rate??2.5))*((t+(o.ph??0))%2.6<.13?.12:1);if(h<.02)return;
   for(const d of[-1,1]){g.save();g.translate((o.x??540)+d*(o.gap??120)*s,o.y??700);g.scale(d*s,s);
    const G=g.createRadialGradient(0,0,0,0,0,150);G.addColorStop(0,`rgba(255,190,60,${.45*h})`);G.addColorStop(1,'rgba(255,190,60,0)');g.fillStyle=G;g.fillRect(-150,-150,300,300);
    g.beginPath();g.moveTo(-72,12);g.quadraticCurveTo(-8,-58*h,72,-22);g.quadraticCurveTo(14,48*h,-72,12);g.closePath();g.fillStyle='#ffd23a';g.fill();g.lineWidth=9;g.strokeStyle=INK;g.stroke();
    g.beginPath();g.ellipse(6,-3,9,Math.max(2,30*h),0,0,6.283);g.fillStyle=INK;g.fill();g.restore();}},
  flash(o,u){if(u<(o.d??.35)){g.fillStyle=`rgba(${o.rgb??'255,244,214'},${(o.a??.85)*(1-u/(o.d??.35))})`;g.fillRect(0,0,1080,1920);}},
 };
 function fireflies(t,n=26){for(let i=0;i<n;i++){const x=(rnd(i+40)*1080+Math.sin(t*1.3+i)*40),y=((rnd(i+80)*1500-t*26)%1500+1500)%1500+150;g.globalAlpha=.35+.35*Math.sin(t*3+i);oval(g,x,y,6,6,'#fff2a8',0);g.globalAlpha=1;}}
 return {txt,pill,heart,hearts,star,lines,T,fireflies};
}
