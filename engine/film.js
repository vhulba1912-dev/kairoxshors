// Renders any episodes/<slug>/story.json. window.render(t) draws frame t into #out.
import * as THREE from 'three';
import {buildBase,buildLate,rnd} from './world.js';
import * as CH from './chars.js';
import {makeOverlay,cl,E,L,pop} from './overlay.js';
const Q=new URLSearchParams(location.search),EP=`../episodes/${Q.get('ep')}/`;
const J=async p=>(await fetch(p)).json();
const TK=await J('tokens.json'),ST=await J(EP+'story.json'),TM=await J(EP+'timing.json');
const val=v=>v[0]=='{'?val(v.slice(1,-1).split('.').reduce((o,k)=>o[k],TK)):v;
const C={};for(const g of['semantic','component'])for(const k in TK[g])C[k]=val(TK[g][k]);
await document.fonts.load('40px L');
const POL=!!ST.polish,LN=TM.lines,END=TM.end,A=k=>LN[k][0],Z=k=>LN[k][1];
const W=await buildBase(C,POL,ST.setting||'nest'),{S,cam,r}=W;
// ---- time expressions: 3.2 | "c" | "c-0.07" | "c.end+0.2" | "END-0.62"
function TT(x){if(typeof x=='number')return x;const m=String(x).match(/^\s*([A-Za-z0-9_]+)(\.end)?\s*([+-]\s*[\d.]+)?\s*$/);if(!m)throw Error('bad time '+x);
 const b=m[1]=='END'?END:m[2]?Z(m[1]):A(m[1]);return b+(m[3]?parseFloat(m[3].replace(/\s/g,'')):0);}
// ---- values: number/string | keys [[u,v,ease],..] | components [x,y,z] | {lin:[a,b]} {v} {sum:[..]} + {sin|abs:[amp,freq,phase]} {when:[u0,u1]} {floor}
const EASE={s:E,l:x=>x,sq:x=>E(x)**2,in:x=>x*x,out:x=>1-(1-x)**2,pop};
const isKeys=v=>Array.isArray(v)&&v.length&&Array.isArray(v[0])&&v[0].length>=2&&(typeof v[0][0]=='number'||typeof v[0][0]=='string');
const ku=(k,c)=>{if(typeof k!='string')return k;let m=k.match(/^([\d.]+)%([A-Za-z0-9_]+)$/);if(m)return parseFloat(m[1])/100*(Z(m[2])-A(m[2]));return k.endsWith('%')?parseFloat(k)/100*c.d:TT(k)-c.s0;};
const mix=(a,b,k)=>Array.isArray(a)?a.map((x,i)=>L(x,b[i],k)):typeof a=='number'?L(a,b,k):(k<1?a:b);
function V(v,c){
 if(v==null||typeof v!='object')return v;
 if(isKeys(v)){const u=c.u,n=v.length;if(u<=ku(v[0][0],c))return V(v[0][1],c);
  for(let i=0;i<n-1;i++){const a=ku(v[i][0],c),b=ku(v[i+1][0],c);if(u<b){const e=v[i+1][2]||'s',va=V(v[i][1],c),vb=V(v[i+1][1],c);
   if(e=='step'||typeof va=='string'||typeof va=='boolean')return va;return mix(va,vb,(e=='lx'?(x=>x):(EASE[e]||E))(cl((u-a)/(b-a))));}}
  const l=v[n-1];if(l[2]=='lx'&&n>1){const a=ku(v[n-2][0],c),b=ku(l[0],c),va=V(v[n-2][1],c),vb=V(l[1],c);return mix(va,vb,(u-a)/(b-a));}return V(l[1],c);}
 if(Array.isArray(v))return v.map(x=>V(x,c));
 if('arc' in v){const[a,u0,u1]=v.arc;return a*Math.sin(E((c.u-u0)/(u1-u0))*Math.PI);}
 if('lin' in v||'v' in v||'sum' in v){let b='lin' in v?v.lin[0]+v.lin[1]*c.u:'sum' in v?v.sum.reduce((s,x)=>s+V(x,c),0):V(v.v,c);
  const on=!v.when||(c.u>ku(v.when[0],c)&&c.u<ku(v.when[1],c)),tt=v.clock=='t'?c.t:c.u;
  if(on&&v.sin){const[a,f,p=0]=v.sin;b+=a*Math.sin(tt*f+p);}if(on&&v.abs){const[a,f,p=0]=v.abs;b+=a*Math.abs(Math.sin(tt*f+p));}
  return v.floor?Math.floor(b):b;}
 return v;}
const VO=(o,c,skip={})=>{const p={};for(const k in o)if(!skip[k])p[k]=V(o[k],c);return p;};
// ---- cards (2D characters on billboards, layer 1 = kept sharp when the world is blurred)
const cards=[],blob=W.tex(128,128,g=>{const G=g.createRadialGradient(64,64,4,64,64,62);G.addColorStop(0,'rgba(20,5,30,.6)');G.addColorStop(1,'rgba(20,5,30,0)');g.fillStyle=G;g.fillRect(0,0,128,128);});
function card(h,draw,base={}){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(h,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4}));m.layers.set(1);S.add(m);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(h*.75,h*.5),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;S.add(sh);
 const o={m,sh,h,c,off(){m.visible=sh.visible=false;},at(x,z,time,p={}){p={...base,...p};m.visible=sh.visible=true;g.clearRect(0,0,1024,1024);g.save();g.translate(512,512);g.scale(1.7*(p.flip?-1:1),1.7);g.lineJoin=g.lineCap='round';g.strokeStyle=CH.INK;draw(g,time,p);g.restore();t.needsUpdate=true;
  const jump=p.y||0;m.position.set(x,h*.383+jump,z);sh.position.set(x,.12+(p.ground||0),z);m.rotation.set(0,Math.atan2(cam.position.x-x,cam.position.z-z),0);}};cards.push(o);return o;}
const CAST={};for(const id in ST.cast){const k=ST.cast[id];CAST[id]=card(k.size,CH[k.draw],k.p||{});CAST[id].id=id;}
buildLate(W,C);
const {gate,sellSign,sellStall,nestEggs,puffs}=W;
function dust(x,z,t){for(let i=0;i<puffs.length;i++){const q=(t*2.6+i/puffs.length)%1,p=puffs[i];p.visible=true;p.position.set(x+Math.sin(i*5)*.7,.25+q*.9,z+q*3.2);p.scale.setScalar(.2+q*.7);p.material.opacity=.7*(1-q);}}
// ---- camera presets
function camEval(cs,c){let pos,look,fov=V(cs.fov??55,c);const u=c.u;
 switch(cs.preset){
  case 'chase':{const z=V(cs.z,c),x=V(cs.x??0,c),sh=cs.shake??[.13,23,.1,31];pos=[x+Math.sin(u*sh[1])*sh[0],V(cs.h??3.5,c)+Math.sin(u*sh[3])*sh[2],z-V(cs.back??12,c)];look=[V(cs.lx??0,c),V(cs.ly??1.3,c),z+V(cs.ahead??1,c)];fov=V(cs.fov??56,c);break;}
  case 'side':{const z=V(cs.z,c);pos=[V(cs.x??-17,c),V(cs.h??3.6,c),z];look=[V(cs.lx??0,c),V(cs.ly??2,c),z];fov=V(cs.fov??53,c);break;}
  case 'push':{const at=V(cs.at,c),k=(EASE[cs.ease||'s'])(cl(u/ku(cs.dur??'100%',c))),f=V(cs.from,c),to=V(cs.to??cs.from,c);pos=at.map((a,i)=>a+L(f[i],to[i],k));look=V(cs.look??cs.at,c);break;}
  case 'orbit':{const ce=V(cs.center,c),a=L(cs.a0,cs.a1,u/ku(cs.dur??'100%',c)),R=V(cs.r,c);pos=[ce[0]+Math.sin(a)*R,V(cs.h??3,c),ce[1]-Math.cos(a)*R];look=V(cs.look,c);break;}
  default:pos=V(cs.pos,c);look=V(cs.look,c);}
 if(cs.shake&&cs.preset!='chase'){const a=V(cs.shake,c);pos=[pos[0]+Math.sin(u*71)*a,pos[1]+Math.cos(u*63)*a,pos[2]];}
 for(const p of cs.punch||[]){const d=u-ku(p,c);if(d>=0&&d<.45){const k=(1-d/.45)**2;fov*=1-(cs.punchAmt??.16)*k;pos=[pos[0]+Math.sin(u*97)*.14*k,pos[1]+Math.cos(u*89)*.12*k,pos[2]];}}
 return {pos,look,fov};}
const view=(p,l,f=55)=>{cam.position.set(...p);cam.lookAt(...l);cam.fov=f;cam.updateProjectionMatrix();};
// ---- shots
const SH=ST.shots.map(s=>({...s,s0:TT(s.at)}));
SH.forEach((s,i)=>s.d=(i+1<SH.length?SH[i+1].s0:END)-s.s0);
const out=document.getElementById('out'),g=out.getContext('2d'),O=makeOverlay(g);
const POS={};
function project(id,dy=0){const p=POS[id];if(!p)return null;const v=new THREE.Vector3(p[0],p[1]+p[3]*.5+dy,p[2]).project(cam);if(v.z>1)return null;return[(v.x+1)*540,(1-v.y)*960];}
function playShot(s,u,t){ // t = clock for characters/overlays
 const c={u,d:s.d,t,s0:s.s0};
 if(s.repeat!=null){const R=SH[s.repeat];const u2=u+(s.uOffset||0);return playShot(R,u2,R.s0+u2);}
 const cv=camEval(s.cam,c);view(cv.pos,cv.look,cv.fov);
 for(const ch of s.chars||[]){const cd=CAST[ch.id];if(ch.show){const a=ku(ch.show[0],c),b=ku(ch.show[1],c);if(!(u>a&&u<b))continue;}
  const p=VO(ch,c,{id:1,show:1});const tc=(s.slow?s.s0+u*s.slow:t)+(p.tOff||0);
  let y=p.y||0,sq=1;if(p.hop){const ph=Math.abs(Math.sin(tc*p.hop[1]));y+=p.hop[0]*ph;sq=ph<.25?1-.14*(1-ph/.25):1+.04*ph;}
  if(POL&&p.run&&!p.hop){sq=1+.05*Math.sin(tc*36*p.run);}
  if(ch.id&&CAST[ch.id].draw=='kairox')p.bounce=p.run?1:0;
  cd.at(p.x,p.z,tc,{...p,y});const sc=p.scale??1;cd.m.scale.set(sc/Math.sqrt(sq),sc*sq,sc);cd.sh.scale.setScalar(sc);if(p.tilt)cd.m.rotateZ(p.tilt);
  if(p.dust)dust(p.x+(p.dust[0]||0),p.z+(p.dust[1]||0),tc);
  POS[ch.id]=[p.x,y,p.z,cd.h*sc];}
 if(s.dust){const D=Array.isArray(s.dust)?{p:s.dust}:s.dust;if(!D.when||(u>=ku(D.when[0],c)&&u<ku(D.when[1],c)))dust(...V(D.p,c),t);}
 for(const k in s.world||{})if(k=='nestEgg0')nestEggs[0].visible=s.world[k];else if(k=='nestEgg1')nestEggs[1].visible=s.world[k];
 return {look:V(s.light||'day',c),blur:V(s.blur||0,c),rays:s.rays,over(){
  for(const o of s.over||[]){const f=o.from!=null?ku(o.from,c):-1e9,to=o.to!=null?ku(o.to,c):1e9;if(u<f||u>=to)continue;O.T[o.type]({...VO(o,c,{type:1,from:1,to:1,at:1}),at:o.at},o.from!=null?u-f:u,t,project);}}};}
for(const k in ST.cast)CAST[k].draw=ST.cast[k].draw;
// ---- captions
const CP=ST.captions||{},KEY=new Set((CP.keys||[]).map(x=>x.toLowerCase())),CAP=[];
const weight=x=>x.length+2+(/[.!?]$/.test(x)?7:/,$/.test(x)?4:0);
const WD=TM.words||{};
function groups(line){if(CP.mode!='phrase'){const ws=line.split(' '),G=[];let gr=[];ws.forEach((x,i)=>{gr.push(x);if(gr.length==3||/[.!?,]$/.test(x)||i==ws.length-1){G.push(gr);gr=[];}});return G;}
 // phrase mode: break only at "/" and sentence ends; split longer phrases evenly into <=3 words; never leave a 1-word caption if a neighbour has room
 const G=[];for(const seg of line.split(/\s*\/\s*|(?<=[.!?])\s+/)){const ws=seg.split(/\s+/).filter(Boolean);const k=Math.ceil(ws.length/3);let i=0;
  for(let j=0;j<k;j++){const n=Math.round((ws.length-i)/(k-j));G.push(ws.slice(i,i+n));i+=n;}
  const last=G[G.length-1];if(last.length==3&&last[0].length>=5&&last.join(' ').length>(CP.maxChars??19))G.splice(G.length-1,1,[last[0]],last.slice(1));}  // too wide to read at full size: lead word alone
 const fits=(a,b)=>[...a,...b].length<=3&&[...a,...b].join(' ').length<=(CP.maxChars??17);
 for(let i=0;i<G.length;i++)if(G[i].length==1&&G[i][0].length<6){if(i+1<G.length&&fits(G[i],G[i+1])){G[i+1]=[...G[i],...G[i+1]];G.splice(i,1);i--;}else if(i>0&&fits(G[i-1],G[i])){G[i-1].push(...G[i]);G.splice(i,1);i--;}}
 return G;}
for(const k in LN){const[s,e,line]=LN[k],G=groups(line),n=G.flat().length,w=WD[k]&&WD[k].length==n?WD[k]:null;let c=s,wi=0;
 const tot=G.flat().reduce((a,x)=>a+weight(x),0);
 for(const gr of G){let a,b,ws;if(w){ws=gr.map((_,j)=>s+w[wi+j][0]);a=ws[0]-.05;b=Math.min(s+w[wi+gr.length-1][1],e);}else{const d=(e-s)*gr.reduce((q,x)=>q+weight(x),0)/tot;a=c;b=c+d;ws=gr.map((_,j)=>a+d*j/gr.length);c+=d;}
  wi+=gr.length;CAP.push([a,b,gr,ws,k]);}}
window.CAPS=CAP.map(([s,e,g,,k])=>[s,e,g.join(' '),k]);
const cutAfter=e=>{for(const x of SH)if(x.s0>e+.01)return x.s0;return 1e9;};
function captions(t){const Y=CP.y??1380,MW=CP.maxW??950;for(let n=0;n<CAP.length;n++){const[s,e,gr,wst]=CAP[n],nx=n+1<CAP.length?CAP[n+1][0]:e+.2;if(t>=s-(WD&&Object.keys(WD).length?0:.06)&&t>=(CP.from??-1e9)&&t<Math.min(nx,e+.35,cutAfter(e))){g.font='96px L';const ws=gr.map(x=>x.toUpperCase()),sp=g.measureText(' ').width,Wd=ws.reduce((a,x)=>a+g.measureText(x).width,0)+sp*(ws.length-1);
 const PH=CP.mode=='phrase'&&CP.active!==false,ms=ws.map(x=>g.measureText(x).width),sp2=PH?sp*1.18:sp,ks=ws.map((_,i)=>{const on=t>=wst[i]&&(i+1>=ws.length||t<wst[i+1]);return PH&&on?1.06+.06*(1-cl((t-wst[i])*7)):1;});
 const Wk=ms.reduce((q,m,i)=>q+m*ks[i],0)+sp2*(ws.length-1),Wf=PH?Wd+sp*.18*(ws.length-1)+Math.max(...ms)*.12:Wd;
 g.save();g.translate(540,Y);const z0=Math.min(1,MW/Wf),z=z0*(.75+.25*pop((t-s)*8));g.scale(z,z);let x=-Wk/2;
 ws.forEach((word,i)=>{const m=ms[i]*ks[i];g.save();g.translate(x+m/2,ks[i]>1?-6:0);g.scale(ks[i],ks[i]);O.txt(word,0,0,96,KEY.has(gr[i].toLowerCase().replace(/[.,!?':]/g,''))?'#ffe03d':'#fff');g.restore();x+=m+sp2;});g.restore();
 window.CAPBOX=[540-Wf*z0/2-11,Y-96*z0,540+Wf*z0/2+11,Y+28*z0];window.CAPNOW={text:ws.join(' '),line:CAP[n][4]};return;}}window.CAPBOX=null;window.CAPNOW=null;}
// ---- frame
const FX=ST.fx||{},WHIP=(FX.whips||[]).map(TT),DIPS=(FX.dips||[]).map(TT),FLASH=(FX.flashes||[]).map(TT);
if(ST.coverShot){const cs={...ST.coverShot,s0:0,d:3};SH.cover=cs;}
if(ST.coverShotB)SH.coverB={...ST.coverShotB,s0:0,d:3};
window.render=(t,opt={})=>{let i=0;while(i+1<SH.length&&t>=SH[i+1].s0)i++;
 for(const c of cards){c.off();c.m.scale.setScalar(1);c.sh.scale.setScalar(1);}for(const p of puffs)p.visible=false;nestEggs[0].visible=(ST.world||{}).nestEgg0??true;nestEggs[1].visible=(ST.world||{}).nestEgg1??true;
 const info=opt.cover?playShot(opt.cover=='B'?SH.coverB:SH.cover,t,t):playShot(SH[i],t-SH[i].s0,t);W.tick(t);W.light(info.look,cards);if(ST.cardTint!=null){const tc=new THREE.Color(W.LOOK[info.look].card);for(const c of cards)c.m.material.color.set('#ffffff').lerp(tc,ST.cardTint);}const bg=S.background;for(const o of gate)o.visible=false;sellSign.visible=false;sellStall.visible=cam.position.z<0;
 g.clearRect(0,0,1080,1920);
 LASTBLUR=info.blur||0;
 if(info.blur){cam.layers.set(0);r.render(S,cam);g.filter=`blur(${info.blur}px)`;g.drawImage(r.domElement,-20,-36,1120,1992);g.filter='none';S.background=null;r.setClearColor(0,0);cam.layers.set(1);r.render(S,cam);g.drawImage(r.domElement,-20,-36,1120,1992);S.background=bg;}
 else{cam.layers.enableAll();r.render(S,cam);g.drawImage(r.domElement,0,0,1080,1920);}
 for(const w of WHIP){const q=t-w;if(Math.abs(q)<.13){const k=1-Math.abs(q)/.13,c=document.createElement('canvas');c.width=1080;c.height=1920;c.getContext('2d').drawImage(out,0,0);g.filter=`blur(${k*28}px)`;g.globalAlpha=.9;g.drawImage(c,(q<0?-1:1)*k*k*480,0);g.filter='none';g.globalAlpha=1;}}
 if(info.rays&&(!opt.clean||opt.cover))O.T.rays(typeof info.rays=='object'?info.rays:{},0,t);
 if(info.look=='dusk'||info.look=='night')O.fireflies(t,POL?40:26);
 const v=g.createRadialGradient(540,900,500,540,900,1300);v.addColorStop(0,'rgba(10,0,16,0)');v.addColorStop(1,info.look=='dusk'||info.look=='night'?'rgba(8,0,24,.75)':'rgba(10,0,16,.42)');g.fillStyle=v;g.fillRect(0,0,1080,1920);
 if(!opt.clean||opt.cover)info.over();
 for(const d of DIPS){const q=Math.abs(t-d);if(q<.22){g.fillStyle=`rgba(8,4,24,${1-q/.22})`;g.fillRect(0,0,1080,1920);}}
 for(const f of FLASH){const q=t-f;if(q>0&&q<.35){g.fillStyle=`rgba(255,244,214,${.85*(1-q/.35)})`;g.fillRect(0,0,1080,1920);}}
 if(!opt.clean){captions(t);g.save();g.globalAlpha=.75;O.txt(ST.watermark||'@Kairox',540,150,48);g.restore();}};
// ---- layout (QA): screen boxes of each visible character (tight alpha bounds) and its head (top 40%)
let LASTBLUR=0;
function cardBox(o){const g2=o.c.getContext('2d'),D=g2.getImageData(0,0,1024,1024).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
 for(let y=0;y<1024;y+=4)for(let x=0;x<1024;x+=4)if(D[(y*1024+x)*4+3]>100){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 if(x1<0)return null;o.m.updateMatrixWorld();const P=[];
 for(const[cx,cy]of[[x0,y0],[x1,y0],[x0,y1],[x1,y1]]){const v=new THREE.Vector3((cx/1024-.5)*o.h,(.5-cy/1024)*o.h,0).applyMatrix4(o.m.matrixWorld).project(cam);
  let X=(v.x+1)/2*1080,Y=(1-v.y)/2*1920;if(LASTBLUR){X=-20+X*1120/1080;Y=-36+Y*1992/1920;}P.push([X,Y]);}
 const b={x0:Math.min(...P.map(p=>p[0])),x1:Math.max(...P.map(p=>p[0])),y0:Math.min(...P.map(p=>p[1])),y1:Math.max(...P.map(p=>p[1]))};
 return {id:o.id,body:b,head:{id:o.id,x0:b.x0+.2*(b.x1-b.x0),x1:b.x1-.2*(b.x1-b.x0),y0:b.y0,y1:b.y0+.4*(b.y1-b.y0)}};}
window.layoutNow=t=>{window.render(t);const B=Object.values(CAST).filter(o=>o.m.visible).map(cardBox).filter(Boolean),C=window.CAPBOX;
 return {t,caps:C?[{...window.CAPNOW,x0:C[0],y0:C[1],x1:C[2],y1:C[3]}]:[],heads:B.map(b=>b.head),chars:B.map(b=>({id:b.id,...b.body}))};};
window.END=END;window.render(0);window.ready=true;
