// SPIKE: "What if every blink paid you $100?" 16:9 cold-open preview. render(t) draws frame t into #out.
import * as THREE from 'three';
const W=1920,H=1080,out=document.getElementById('out'),o=out.getContext('2d');
const TM=await (await fetch('../../episodes/wi00_blink/timing.json')).json();
const ff=new FontFace('L','url(../../engine/font.ttf)');await ff.load();document.fonts.add(ff);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3);
const back=x=>{x=cl(x);const c=2.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rnd=i=>{const v=Math.sin(i*91.7+7.3)*43758.5453;return v-Math.floor(v)};
const INK='#2a1d2e',GOLD='#ffd23f',CASH='#4fd16b';
// ---------- words / key times ----------
const WORDS=[];for(const[id,[a,b,txt]]of Object.entries(TM.lines)){const ws=txt.split(/\s+/),tt=TM.words[id];ws.forEach((w,i)=>WORDS.push({w,a:a+tt[i][0],b:a+tt[i][1],line:id,la:a,lb:b}));}
const wt=(id,i)=>TM.lines[id][0]+TM.words[id][i][0];
const K={blink1:wt('l1',1)+.12,plus:wt('l2',0),blink2:wt('l3',1)+.05,another:wt('l3',3),bucks:wt('l4',5),fifteen:wt('l5',3),minute:wt('l5',6),million:wt('l6',4),day:wt('l6',7),something:wt('l7',1),eye:wt('l7',5)};
const END=TM.end+.7,CUT=[0,1.75,3.55,5.65,8.0,10.05,12.85,K.eye+.12,K.eye+1.05,END];
// ---------- 2D helpers ----------
function txt(s,x,y,size,fill,{stroke=INK,sw=size*.16,align='center',font='L',base='middle',shadow=true}={}){
 o.font=`${size}px ${font}`;o.textAlign=align;o.textBaseline=base;o.lineJoin='round';
 if(shadow){o.fillStyle='rgba(30,15,35,.35)';o.fillText(s,x+size*.05,y+size*.08);}
 if(sw){o.lineWidth=sw;o.strokeStyle=stroke;o.strokeText(s,x,y);}o.fillStyle=fill;o.fillText(s,x,y);}
function rr(x,y,w,h,r){o.beginPath();o.roundRect(x,y,w,h,r);}
function stamp(s,x,y,size,t0,t,{fill=GOLD,rot=-.05,hold=99}={}){const u=t-t0;if(u<0||u>hold)return;
 const k=lerp(2.3,1,eo(u/.13))+.04*Math.sin(u*9)*Math.exp(-u*5);o.save();o.globalAlpha=cl(u/.05)*cl((hold-u)/.15);o.translate(x,y);o.rotate(rot);o.scale(k,k);txt(s,0,0,size,fill);o.restore();}
function sfxWord(s,x,y,size,t0,t,{fill='#fff',rot=.12,life=.75}={}){const u=t-t0;if(u<0||u>life)return;
 const k=back(u/.22);o.save();o.globalAlpha=cl((life-u)/.2);o.translate(x,y-u*30);o.rotate(rot);o.scale(k,k);txt(s,0,0,size,fill,{sw:size*.2});o.restore();}
function speedLines(t,cx,cy,a,n=70){o.save();o.globalAlpha=a;o.fillStyle='#fff';const f=Math.floor(t*24);
 for(let i=0;i<n;i++){const an=rnd(i*3.1+f*.71)*Math.PI*2,r0=330+rnd(i+f*1.3)*260,w=(.004+rnd(i*7+f)*.01);o.beginPath();o.moveTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);
  o.lineTo(cx+Math.cos(an-w)*1500,cy+Math.sin(an-w)*1500);o.lineTo(cx+Math.cos(an+w)*1500,cy+Math.sin(an+w)*1500);o.fill();}o.restore();}
function vignette(a=.45){const g=o.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*1.05);g.addColorStop(0,'rgba(20,10,25,0)');g.addColorStop(1,`rgba(20,10,25,${a})`);o.fillStyle=g;o.fillRect(0,0,W,H);}
const money=n=>'$'+Math.round(n).toLocaleString('en-US');
// ---------- 3D world ----------
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color('#f3cfa8');
const cam=new THREE.PerspectiveCamera(38,W/H,.05,100);
const grad=new THREE.DataTexture(new Uint8Array([110,110,110,255,185,185,185,255,255,255,255,255]),3,1);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=(c,extra={})=>new THREE.MeshToonMaterial({color:c,gradientMap:grad,...extra});
const inkM=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
function M(geo,mat,x,y,z,{o:ol=.035,p=S,sh=true}={}){const m=new THREE.Mesh(geo,typeof mat=='string'?toon(mat):mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;p.add(m);
 if(ol){geo.computeBoundingBox();const s=geo.boundingBox.getSize(new THREE.Vector3()),h=new THREE.Mesh(geo,inkM);h.scale.set(1+ol/Math.max(s.x,.01),1+ol/Math.max(s.y,.01),1+ol/Math.max(s.z,.01));m.add(h);}return m;}
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
S.add(new THREE.HemisphereLight(0xfff1dd,0x9a6a50,1.6));
const sun=new THREE.DirectionalLight(0xffe0b0,2.6);sun.position.set(-3.5,5.5,3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:20});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;S.add(sun);
// room
const planks=tex(256,256,(g,w,h)=>{g.fillStyle='#d39a62';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#c98e57':'#d9a46d';g.fillRect(0,i*32,w,30);g.fillStyle='#a8723f';g.fillRect(0,i*32+30,w,2);g.fillRect((i*97)%w,i*32,2,32);}});planks.wrapS=planks.wrapT=THREE.RepeatWrapping;planks.repeat.set(4,4);
M(new THREE.PlaneGeometry(14,14),toon('#ffffff',{map:planks}),0,0,0,{o:0}).rotation.x=-Math.PI/2;
const wallT=tex(64,256,(g,w,h)=>{g.fillStyle='#8fcfc4';g.fillRect(0,0,w,h);g.fillStyle='#7fc0b6';g.fillRect(0,0,32,h);g.fillStyle='#f4efe3';g.fillRect(0,h-28,w,28);});wallT.wrapS=THREE.RepeatWrapping;wallT.repeat.set(24,1);
M(new THREE.PlaneGeometry(14,4.2),toon('#ffffff',{map:wallT}),0,2.1,-3.2,{o:0});
const lw=M(new THREE.PlaneGeometry(10,4.2),toon('#ffffff',{map:wallT}),-4.6,2.1,0,{o:0});lw.rotation.y=Math.PI/2;
// window + sunbeam
M(B(1.9,1.5,.12),'#f4efe3',-1.9,2.3,-3.15);M(new THREE.PlaneGeometry(1.6,1.2),new THREE.MeshBasicMaterial({color:'#fff4c9'}),-1.9,2.3,-3.08,{o:0,sh:false});
for(const[x,y,w,h]of[[-1.9,2.3,.08,1.2],[-1.9,2.3,1.6,.08]])M(B(w,h,.06),'#f4efe3',x,y,-3.05,{o:0});
const beam=new THREE.Mesh(new THREE.PlaneGeometry(1.7,5),new THREE.MeshBasicMaterial({color:'#fff1c0',transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(-1.2,1.5,-1.4);beam.rotation.set(-.85,0,.25);S.add(beam);
// poster
M(new THREE.PlaneGeometry(1,1.35),toon('#ffffff',{map:tex(200,270,(g,w,h)=>{g.fillStyle='#ff7a59';g.fillRect(0,0,w,h);g.fillStyle='#ffd23f';g.beginPath();g.arc(w/2,h*.42,62,0,7);g.fill();g.fillStyle=INK;g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('DREAM',w/2,h*.86);g.strokeStyle=INK;g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);})}),1.9,2.4,-3.15,{o:0});
// bed, nightstand, phone, lamp, rug
M(B(2.1,.45,2.7),'#f4efe3',2.9,.28,-1.8);M(B(2.15,.18,2.1),'#ef6b73',2.9,.56,-1.5);M(B(1.3,.22,.55),'#ffffff',2.9,.62,-2.85);M(B(2.3,1.1,.15),'#a8723f',2.9,.75,-3.12);
M(B(.75,.7,.6),'#b97c44',1.3,.35,-2.6);M(B(.6,.05,.04),INK,1.3,.48,-2.29,{o:0});
const phoneScr=new THREE.MeshBasicMaterial({color:'#2a2d40'});M(B(.2,.025,.36),'#1c1a24',1.25,.715,-2.55,{o:.015});const ps=M(new THREE.PlaneGeometry(.17,.32),phoneScr,1.25,.73,-2.55,{o:0});ps.rotation.x=-Math.PI/2;
const phoneLight=new THREE.PointLight(0xbfe8ff,0,2.2);phoneLight.position.set(1.25,.95,-2.5);S.add(phoneLight);
M(new THREE.CylinderGeometry(.06,.1,.42,16),'#f4efe3',1.48,.9,-2.72);M(new THREE.ConeGeometry(.26,.3,20,1,true),'#ffd23f',1.48,1.18,-2.72,{o:.02});
const rug=M(new THREE.CircleGeometry(1.6,40),'#f2c14e',0,.01,.2,{o:0});rug.rotation.x=-Math.PI/2;
// hero (original design: round head, big eyes, mustard hoodie, mop of hair)
const hero=new THREE.Group();S.add(hero);
const SK='#f7d2b6',HO='#f4a52b',PA='#3d4a7a',HA='#3b2a3a';
for(const x of[-.15,.15]){M(new THREE.CapsuleGeometry(.12,.42,6,12),PA,x,.36,0,{p:hero});M(B(.24,.12,.36),'#ffffff',x,.07,.05,{p:hero,o:.03});}
M(new THREE.CapsuleGeometry(.34,.36,8,16),HO,0,.98,0,{p:hero});M(B(.36,.12,.05),'#e08f1c',0,.86,.33,{p:hero,o:.02});
const arms=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*.38,1.22,0);hero.add(piv);M(new THREE.CapsuleGeometry(.09,.42,6,10),HO,0,-.28,0,{p:piv});M(new THREE.SphereGeometry(.1,14,10),SK,0,-.56,0,{p:piv});arms.push(piv);}
const head=new THREE.Group();head.position.set(0,1.68,0);hero.add(head);
M(new THREE.SphereGeometry(.44,32,24),SK,0,0,0,{p:head,o:.04}).receiveShadow=false;head.traverse(m=>m.castShadow=false);
for(const[x,y,z,r]of[[0,.3,-.05,.3],[-.25,.22,-.05,.22],[.25,.22,-.05,.22],[-.12,.36,.12,.2],[.14,.34,.15,.21],[0,.2,-.25,.3],[-.32,.02,-.12,.17],[.32,.02,-.12,.17],[.02,.28,.26,.16]])M(new THREE.SphereGeometry(r,16,12),HA,x,y,z,{p:head,o:.03});
const eyes=[],pupils=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.16,.04,.37);head.add(e);M(new THREE.SphereGeometry(.13,20,16),new THREE.MeshBasicMaterial({color:'#ffffff'}),0,0,0,{p:e,o:.035}).scale.set(1,1.3,.5);
 const pu=new THREE.Group();e.add(pu);M(new THREE.SphereGeometry(.07,16,12),new THREE.MeshBasicMaterial({color:'#15131c'}),0,0,.05,{p:pu,o:0}).scale.set(1,1.2,.5);M(new THREE.SphereGeometry(.022,8,8),new THREE.MeshBasicMaterial({color:'#ffffff'}),-.025,.035,.085,{p:pu,o:0});eyes.push(e);pupils.push(pu);}
head.traverse(m=>{if(m.isMesh)m.castShadow=false;});const brows=[-1,1].map(s=>{const b=M(B(.16,.04,.04),HA,s*.17,.24,.4,{p:head,o:0});return b;});
const mouth=M(new THREE.SphereGeometry(.06,16,12),new THREE.MeshBasicMaterial({color:'#7a2e3a'}),0,-.22,.4,{p:head,o:.02});const smile=M(new THREE.TorusGeometry(.08,.02,8,20,Math.PI),new THREE.MeshBasicMaterial({color:INK}),0,-.17,.41,{p:head,o:0});smile.rotation.z=Math.PI;
for(const s of[-1,1])M(new THREE.SphereGeometry(.06,12,10),new THREE.MeshBasicMaterial({color:'#f4a3a0',transparent:true,opacity:.55}),s*.27,-.1,.36,{p:head,o:0,sh:false}).scale.set(1,.6,.3);
// cash: falling bills + growing piles
const billT=tex(256,120,(g,w,h)=>{g.fillStyle='#7fd17f';g.fillRect(0,0,w,h);g.strokeStyle='#3c8a48';g.lineWidth=10;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#3c8a48';g.beginPath();g.arc(w/2,h/2,34,0,7);g.fill();g.fillStyle='#bff0b8';g.font='bold 48px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('$',w/2,h/2+2);});
const NB=260,bills=new THREE.InstancedMesh(new THREE.PlaneGeometry(.32,.15),new THREE.MeshLambertMaterial({map:billT,side:THREE.DoubleSide}),NB);S.add(bills);
const NP=90,piles=new THREE.InstancedMesh(B(.34,.09,.17),toon('#ffffff',{map:billT}),NP);piles.castShadow=piles.receiveShadow=true;S.add(piles);
const dm=new THREE.Object3D();
function cash(u,rate){let n=0;for(let i=0;i<NB;i++){const st=rnd(i*1.7)*2.6/rate,age=u-st;if(age<0)continue;const y=4.2-age*(1.6+rnd(i)*1.1);if(y<0.03)continue;
  dm.position.set((rnd(i*2.3)-.5)*5,y,(rnd(i*5.1)-.5)*4);dm.rotation.set(age*(2+rnd(i)*4),age*(1+rnd(i*9)*3),age*2*rnd(i*4));dm.updateMatrix();bills.setMatrixAt(n++,dm.matrix);}
 bills.count=n;bills.instanceMatrix.needsUpdate=true;
 const np=Math.floor(cl(u/2.6)*NP);for(let i=0;i<np;i++){const pile=i%5,lvl=Math.floor(i/5),px=[-1.3,1.2,-.8,.9,0][pile],pz=[.4,.5,1.1,1.2,-.7][pile];
  dm.position.set(px+(rnd(i)-.5)*.06,.045+lvl*.09,pz+(rnd(i*3)-.5)*.06);dm.rotation.set(0,(rnd(i*7)-.5)*.5,0);dm.scale.setScalar(1);dm.updateMatrix();piles.setMatrixAt(i,dm.matrix);}
 piles.count=np;piles.instanceMatrix.needsUpdate=true;}
const proj=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H];};
function blinkAt(t,ts,d=.075){let k=1;for(const b of ts)k=Math.min(k,cl(Math.abs(t-b)/d));return k;}
function pose({open=1,look=[0,0],wide=1,mouthO=0,armsUp=0,squint=0,browUp=0}){
 for(const e of eyes)e.scale.set(wide,Math.max(.06,open*wide*(1-squint*.6)),1);for(const p of pupils)p.position.set(look[0]*.04,look[1]*.04,0);
 for(const b of brows)b.position.y=.24+browUp*.06;brows[0].rotation.z=-squint*.4;brows[1].rotation.z=squint*.4;
 mouth.visible=!!mouthO;smile.visible=!mouthO;mouth.scale.set(.9,1.6,1);arms[0].rotation.z=-armsUp*2.4-.12;arms[1].rotation.z=armsUp*2.4+.12;}
function shoot(pos,look,fov=38){cam.position.set(...pos);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(...look);}
function three(t,shot){
 bills.count=0;piles.count=0;phoneLight.intensity=0;phoneScr.color.set('#2a2d40');hero.rotation.y=0;head.rotation.set(0,0,0);
 if(shot=='s3'){const u=t-CUT[2];const lit=Math.max(cl(1-(t-K.blink2-.1)/.6)*(t>K.blink2+.1),cl(1-(t-K.another)/.6)*(t>K.another));
  phoneLight.intensity=lit*3;phoneScr.color.set(lit>.05?'#bfe8ff':'#2a2d40');
  pose({open:blinkAt(t,[K.blink2]),look:[t>K.blink2+.3?.9:0,-.3],browUp:t>K.another?.6:0});head.rotation.y=t>K.blink2+.3?.35:0;
  shoot([lerp(.25,.15,ease(u/2)),1.62,lerp(2.6,2.25,ease(u/2.1))],[.2,1.5,0],36);}
 if(shot=='s4'){const u=t-CUT[3];pose({open:blinkAt(t,[CUT[3]+.5,K.bucks-.05]),look:[0,.2],browUp:.3});
  shoot([lerp(-1.4,-.9,ease(u/2.35)),lerp(.35,.5,u/2.35),lerp(3.3,2.5,ease(u/2.35))],[0,1.35,0],44);cam.rotateZ(lerp(.05,-.03,u/2.35));}
 if(shot=='s6'){const u=t-CUT[5];cash(u,1);const land=t>K.day;
  pose({open:1,wide:land?1.25:1.1,mouthO:1,armsUp:ease((u-.3)/.8),look:[0,.6],browUp:1});hero.rotation.y=Math.sin(u*3)*.08;
  const k=ease(u/2.8);shoot([lerp(3.4,1.5,k),lerp(3.4,2.1,k),lerp(5.6,4.0,k)],[0,lerp(1.4,2.05,k),0],lerp(44,38,k));}
 if(shot=='s8'){const u=t-CUT[7];cash(u+2.6,1);const rb=.5+.5*Math.cos(u*42);
  pose({open:rb,squint:.35,mouthO:1,look:[0,0],browUp:-.2});head.rotation.z=Math.sin(u*30)*.03;
  shoot([.05,1.78,lerp(1.9,1.65,u)],[0,1.7,0],32);}
 R.render(S,cam);o.drawImage(R.domElement,0,0);}
// ---------- 2D shots ----------
function bez(p0,p1,p2,p3,s){const m=1-s;return m*m*m*p0+3*m*m*s*p1+3*m*s*s*p2+s*s*s*p3;}
function bigEye(t,{open=1,pupil=1,look=[0,0],zoom=1,wet=0}){
 const g=o.createRadialGradient(W/2,H*.55,80,W/2,H/2,1250);g.addColorStop(0,'#ffdcc4');g.addColorStop(1,'#e39f80');o.fillStyle=g;o.fillRect(0,0,W,H);
 o.save();o.translate(W/2,H*.56);o.scale(zoom,zoom);const ew=760,eh=330,tc=-eh*1.25,bc=eh*1.15;
 o.lineCap='round';o.strokeStyle=HA;o.lineWidth=64;o.beginPath();o.moveTo(-ew*.92,-eh*1.5);o.quadraticCurveTo(0,-eh*2.05+(1-open)*50,ew*.95,-eh*1.42);o.stroke();
 const almond=()=>{o.beginPath();o.moveTo(-ew,0);o.bezierCurveTo(-ew*.45,tc,ew*.45,tc,ew,0);o.bezierCurveTo(ew*.45,bc,-ew*.45,bc,-ew,0);o.closePath();};
 o.save();almond();o.clip();o.fillStyle='#fffaf4';o.fillRect(-ew,-eh*1.5,ew*2,eh*3);
 const ix=look[0]*150,iy=look[1]*70,ir=262;const gi=o.createRadialGradient(ix,iy,30,ix,iy,ir);gi.addColorStop(0,'#3f8a62');gi.addColorStop(.6,'#5fae78');gi.addColorStop(1,'#1d3d31');
 o.fillStyle=gi;o.beginPath();o.arc(ix,iy,ir,0,7);o.fill();o.strokeStyle='rgba(15,45,30,.33)';o.lineWidth=5;
 for(let i=0;i<54;i++){const a=i/54*Math.PI*2;o.beginPath();o.moveTo(ix+Math.cos(a)*118*pupil,iy+Math.sin(a)*118*pupil);o.lineTo(ix+Math.cos(a)*(ir-18),iy+Math.sin(a)*(ir-18));o.stroke();}
 o.lineWidth=14;o.strokeStyle='#12251c';o.beginPath();o.arc(ix,iy,ir,0,7);o.stroke();o.fillStyle='#0c0b11';o.beginPath();o.arc(ix,iy,112*pupil,0,7);o.fill();
 o.fillStyle='rgba(255,255,255,.95)';o.beginPath();o.ellipse(ix-96,iy-98,64,46,-.5,0,7);o.fill();o.beginPath();o.arc(ix+92,iy+82,22,0,7);o.fill();
 const gs=o.createLinearGradient(0,-eh,0,-eh*.15);gs.addColorStop(0,'rgba(140,70,60,.35)');gs.addColorStop(1,'rgba(140,70,60,0)');o.fillStyle=gs;o.fillRect(-ew,-eh*1.5,ew*2,eh*1.4);
 if(wet){o.fillStyle=`rgba(120,190,255,${.35*wet})`;o.fillRect(-ew,eh*.45,ew*2,eh);}
 const lc=lerp(bc,tc,open);o.fillStyle='#f3bf9f';o.beginPath();o.moveTo(-ew-20,-eh*2);o.lineTo(ew+20,-eh*2);o.lineTo(ew+20,0);o.lineTo(ew,0);o.bezierCurveTo(ew*.45,lc,-ew*.45,lc,-ew,0);o.closePath();o.fill();
 o.restore();o.strokeStyle=INK;o.lineWidth=16;almond();o.stroke();
 o.lineWidth=24;o.beginPath();o.moveTo(-ew,0);o.bezierCurveTo(-ew*.45,lc,ew*.45,lc,ew,0);o.stroke();o.lineWidth=12;
 for(let i=1;i<9;i++){const s=i/9,x=bez(-ew,-ew*.45,ew*.45,ew,s),y=bez(0,lc,lc,0,s),a=-Math.PI/2+(s-.5)*1.4;o.beginPath();o.moveTo(x,y);o.lineTo(x+Math.cos(a)*60,y+Math.sin(a)*60*(open>.2?1:-.6));o.stroke();}
 if(wet>.3){o.fillStyle='rgba(140,205,255,.9)';o.strokeStyle=INK;o.lineWidth=8;const ty=eh*.95+(wet-.3)*500;o.beginPath();o.moveTo(ew*.35,ty-60);o.quadraticCurveTo(ew*.35+55,ty+20,ew*.35,ty+45);o.quadraticCurveTo(ew*.35-55,ty+20,ew*.35,ty-60);o.fill();o.stroke();}
 o.restore();}
function speck(t,t0,t1){const u=cl((t-t0)/(t1-t0)),r=lerp(4,520,Math.pow(u,3.2));if(t<t0)return;o.save();o.translate(W/2+lerp(-520,40,u),H*.5+lerp(-300,20,u));o.rotate(u*3);
 for(let i=0;i<14;i++){o.strokeStyle='rgba(70,60,60,.85)';o.lineWidth=Math.max(1,r*.05);const a=i/14*Math.PI*2;o.beginPath();o.moveTo(0,0);o.quadraticCurveTo(Math.cos(a+.6)*r*.6,Math.sin(a+.6)*r*.6,Math.cos(a)*r,Math.sin(a)*r);o.stroke();}
 const g=o.createRadialGradient(0,0,0,0,0,r*.45);g.addColorStop(0,'rgba(80,68,66,1)');g.addColorStop(1,'rgba(80,68,66,0)');o.fillStyle=g;o.beginPath();o.arc(0,0,r*.45,0,7);o.fill();o.restore();}
function bgBokeh(t,c1,c2){const g=o.createLinearGradient(0,0,W,H);g.addColorStop(0,c1);g.addColorStop(1,c2);o.fillStyle=g;o.fillRect(0,0,W,H);
 for(let i=0;i<16;i++){o.fillStyle=`rgba(255,250,230,${.08+rnd(i)*.12})`;o.beginPath();o.arc(rnd(i*3)*W+Math.sin(t*.5+i)*20,rnd(i*7)*H,60+rnd(i*5)*140,0,7);o.fill();}}
function phoneShot(t){const u=t-CUT[1];bgBokeh(t,'#9fd8cf','#f6c79e');
 o.save();o.translate(W/2,H*.6+(1-eo(u/.3))*700);o.rotate(-.06+.015*Math.sin(u*2));const z=lerp(1,1.45,ease((u-.95)/.6));o.scale(z,z);o.translate(0,lerp(0,60,ease((u-.95)/.6)));
 o.fillStyle='#f7d2b6';o.strokeStyle=INK;o.lineWidth=10;for(const[x,y]of[[-250,-60],[-260,60],[-250,180]]){rr(x-40,y-34,120,68,34);o.fill();o.stroke();}
 rr(-230,-430,460,860,64);o.fillStyle='#1c1a24';o.fill();o.lineWidth=12;o.stroke();
 const sg=o.createLinearGradient(0,-400,0,400);sg.addColorStop(0,'#323a5c');sg.addColorStop(1,'#1a1c2c');o.fillStyle=sg;rr(-206,-406,412,812,46);o.fill();
 o.fillStyle='#fff';o.font='bold 120px sans-serif';o.textAlign='center';o.textBaseline='middle';o.fillText('7:00',0,-260);o.font='bold 28px sans-serif';o.fillStyle='rgba(255,255,255,.7)';o.fillText('SATURDAY',0,-175);
 const card=(t0,y)=>{const k=eo((t-t0)/.22);if(t<t0)return;o.save();o.globalAlpha=k;o.translate(0,y-(1-k)*60);rr(-188,0,376,128,28);o.fillStyle='rgba(255,255,255,.95)';o.fill();
  o.fillStyle=GOLD;o.beginPath();o.arc(-128,64,36,0,7);o.fill();o.fillStyle='#fff';o.beginPath();o.ellipse(-128,64,24,14,0,0,7);o.fill();o.fillStyle=INK;o.beginPath();o.arc(-128,64,8,0,7);o.fill();
  o.textAlign='left';o.fillStyle='#1c1a24';o.font='bold 25px sans-serif';o.fillText('BLINK BANK',-80,42);o.fillStyle='#1fa84a';o.font='bold 34px sans-serif';o.fillText('+$100.00',-80,86);
  o.textAlign='right';o.fillStyle='#999';o.font='20px sans-serif';o.fillText('now',170,42);o.restore();};
 card(K.plus,-80);o.restore();sfxWord('DING!',W/2+390,H*.22,120,K.plus,t,{fill:GOLD,rot:.14,life:1.1});}
function miniEye(x,y,s,open,gold){o.save();o.translate(x,y);o.scale(s,s);o.beginPath();o.moveTo(-60,0);o.quadraticCurveTo(0,-62,60,0);o.quadraticCurveTo(0,62,-60,0);o.closePath();
 o.fillStyle=gold?'#fff6cf':'#fff';o.fill();o.save();o.clip();o.fillStyle=gold?'#e0a800':'#4f9a6a';o.beginPath();o.arc(0,0,24,0,7);o.fill();o.fillStyle=INK;o.beginPath();o.arc(0,0,11,0,7);o.fill();
 o.fillStyle='#f3bf9f';o.fillRect(-70,-70,140,lerp(140,40,open));o.restore();o.strokeStyle=INK;o.lineWidth=7;o.beginPath();o.moveTo(-60,0);o.quadraticCurveTo(0,-62,60,0);o.quadraticCurveTo(0,62,-60,0);o.stroke();o.restore();}
function infoShot(t){o.fillStyle='#fff3df';o.fillRect(0,0,W,H);o.fillStyle='#f0d9b8';for(let x=30;x<W;x+=60)for(let y=30;y<H;y+=60){o.beginPath();o.arc(x,y,4,0,7);o.fill();}
 const bt=i=>CUT[4]+.2+i*.08;let n=0;for(let i=0;i<15;i++)if(t>=bt(i))n++;
 for(let i=0;i<15;i++){const c=i%5,r=Math.floor(i/5),x=1000+c*180,y=330+r*190,app=eo((t-CUT[4]-i*.015)/.2);if(app<=0)continue;
  miniEye(x,y,app*1.15,blinkAt(t,[bt(i)+.04],.06),t>=bt(i));if(t>=bt(i)&&t<bt(i)+.6){o.globalAlpha=cl(1-(t-bt(i))/.6);txt('+$100',x,y-70-(t-bt(i))*90,40,CASH,{sw:7});o.globalAlpha=1;}}
 o.save();o.translate(470,450);const pk=1+.12*Math.exp(-((t-bt(Math.max(0,n-1)))*18));o.scale(pk,pk);txt(String(n),0,0,330,GOLD,{sw:40});o.restore();
 txt('BLINKS',470,660,96,'#fff',{sw:18});stamp('EVERY MINUTE',470,790,92,K.minute,t,{fill:'#ff7a59',rot:-.04});
 o.save();o.translate(1760,150);o.strokeStyle=INK;o.lineWidth=12;o.fillStyle='#fff';o.beginPath();o.arc(0,0,70,0,7);o.fill();o.stroke();o.fillRect(-14,-98,28,22);o.strokeRect(-14,-98,28,22);
 o.rotate((t-CUT[4])*3);o.beginPath();o.moveTo(0,0);o.lineTo(0,-55);o.stroke();o.restore();}
function titleShot(t){const u=t-CUT[8];o.fillStyle='#120d18';o.fillRect(0,0,W,H);speedLines(t,W/2,H/2,.08,40);
 o.save();o.translate(W/2,H/2);const k=lerp(1.25,1,eo(u/.25))+u*.03;o.scale(k,k);txt('WHAT IF',0,-150,90,'#fff',{sw:14});txt('EVERY BLINK',0,-10,170,GOLD,{sw:26});txt('PAID YOU $100?',0,160,170,GOLD,{sw:26});o.restore();}
// ---------- overlays ----------
function captions(t){const cur=WORDS.filter(w=>t>=w.la-.05&&t<w.lb+.25);if(!cur.length)return;const id=cur[0].line,ws=WORDS.filter(w=>w.line==id);
 o.font='64px L';const sp=64*.32,widths=ws.map(w=>o.measureText(w.w).width),tot=widths.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let x=W/2-tot/2;
 ws.forEach((w,i)=>{const on=t>=w.a&&t<w.b+.12,said=t>=w.a;o.save();o.translate(x+widths[i]/2,990);o.globalAlpha=said?1:.55;txt(w.w,0,0,64,on?GOLD:'#fff',{sw:12});o.restore();x+=widths[i]+sp;});}
function chapterTag(t){if(t<.15||t>=CUT[8])return;const k=eo((t-.15)/.3);o.save();o.globalAlpha=k;o.translate(-40*(1-k),0);rr(40,36,430,64,32);o.fillStyle='rgba(18,13,24,.78)';o.fill();
 o.strokeStyle=GOLD;o.lineWidth=5;o.beginPath();o.arc(78,68,17,0,7);o.stroke();o.beginPath();o.moveTo(78,68);o.lineTo(78,58);o.moveTo(78,68);o.lineTo(86,72);o.stroke();
 o.font='34px L';o.textAlign='left';o.textBaseline='middle';o.fillStyle='#fff';o.fillText('7:00 A.M. — DAY ONE',108,70);o.restore();}
function shotOverlay(t,shot){
 if(shot=='s1')sfxWord('BLINK',W/2+520,H*.2,100,K.blink1-.05,t,{fill:'#fff',rot:.1});
 if(shot=='s3'){let[hx,hy]=proj(0,2.35,0);hy=Math.max(170,hy);hx=Math.min(W-260,hx+380);stamp('+$100',hx-60,hy,110,K.blink2+.1,t,{fill:CASH,rot:-.08,hold:K.another-K.blink2-.15});stamp('+$100',hx+90,hy-30,130,K.another,t,{fill:CASH,rot:.08});
  sfxWord('DING!',1500,250,90,K.blink2+.1,t,{fill:GOLD});sfxWord('DING!',1560,300,100,K.another,t,{fill:GOLD,rot:-.1});}
 if(shot=='s4'){if(t>K.bucks-.05&&t<K.bucks+.35)speedLines(t,W*.27,H*.4,.55);stamp('$100',W*.27,H*.34,260,K.bucks-.05,t,{fill:CASH,rot:-.07});stamp('PER BLINK',W*.27,H*.34+175,110,K.bucks+.12,t,{fill:'#fff',rot:-.07});}
 if(shot=='s6'){const u=t-CUT[5],v=1440000*Math.pow(ease((t-CUT[5]-.15)/(K.day-CUT[5]-.15)),1.6);const land=t>=K.day;
  if(land&&t<K.day+.5)speedLines(t,W/2,H*.2,.6);o.save();o.translate(W/2,H*.19);const k=land?lerp(1.35,1,eo((t-K.day)/.15)):1;o.scale(k,k);txt(money(Math.max(0,v)),0,0,170,land?GOLD:CASH,{sw:26});o.restore();
  if(u>.25){o.globalAlpha=eo((u-.25)/.25);rr(W/2-430,H*.19+105,860,64,32);o.fillStyle='rgba(18,13,24,.75)';o.fill();o.font='38px L';o.textAlign='center';o.fillStyle='#fff';o.fillText('15 / MIN  ×  60  ×  16 HRS AWAKE  ×  $100',W/2,H*.19+139);o.globalAlpha=1;}
  stamp('EVERY DAY',W/2,H*.19+250,110,K.day,t,{fill:'#fff',rot:-.05});}
 if(shot=='s7'&&t>K.eye-.08)sfxWord('!!',W*.8,H*.25,200,K.eye-.08,t,{fill:'#ff5a5a',rot:.15});
 if(shot=='s8'){for(let i=0;i<6;i++){const t0=CUT[7]+i*.12;stamp('+$100',[260,1650,380,1560,300,1620][i],[300,280,620,640,860,880][i]-60,70+rnd(i)*30,t0,t,{fill:CASH,rot:(rnd(i*2)-.5)*.5});}
  sfxWord('BLINK BLINK BLINK',W*.5,H*.13,110,CUT[7]+.1,t,{fill:GOLD,rot:-.04,life:.9});}}
function shake(t){let a=0;for(const[t0,amp]of[[K.bucks-.05,26],[K.day,34],[K.eye-.08,30],[CUT[7],18]]){const u=t-t0;if(u>=0&&u<.4)a=Math.max(a,amp*(1-u/.4));}
 if(t>=CUT[7]&&t<CUT[8])a=Math.max(a,14);return[(rnd(Math.floor(t*30))-.5)*2*a,(rnd(Math.floor(t*30)+.5)-.5)*2*a];}
function flash(t){let a=0;for(const[t0,d,m]of[[K.day,.25,.7],[K.eye-.06,.22,.6],[CUT[8],.12,.5]]){const u=t-t0;if(u>=0&&u<d)a=Math.max(a,m*(1-u/d));}if(a){o.fillStyle=`rgba(255,255,255,${a})`;o.fillRect(0,0,W,H);}}
window.render=t=>{const i=CUT.findIndex((c,j)=>t>=c&&t<CUT[j+1]),shot='s'+(i<0?9:i+1);const[sx,sy]=shake(t);
 o.setTransform(1,0,0,1,0,0);o.fillStyle='#000';o.fillRect(0,0,W,H);if(sx||sy){o.translate(W/2+sx,H/2+sy);o.scale(1.04,1.04);o.translate(-W/2,-H/2);}
 if(shot=='s1'){const u=t;bigEye(t,{open:blinkAt(t,[K.blink1],.09),zoom:lerp(1.08,1.0,ease(u/1.75)),look:[.05,0]});}
 else if(shot=='s2')phoneShot(t);else if(shot=='s5')infoShot(t);
 else if(shot=='s7'){const hit=K.eye-.06;const sq=t>hit?Math.min(1,(t-hit)/.08):0;bigEye(t,{open:t>hit?lerp(1,.18,sq):1,pupil:lerp(1,.55,cl((t-CUT[6])/.6)),look:[0,0],zoom:lerp(1,1.12,ease((t-CUT[6])/1.25)),wet:t>hit?cl((t-hit)/.25):0});if(t<hit)speck(t,CUT[6]+.05,hit);}
 else if(shot=='s9')titleShot(t);else three(t,shot);
 if(shot!='s9'&&shot!='s5')vignette(shot=='s1'||shot=='s7'?.55:.35);shotOverlay(t,shot);o.setTransform(1,0,0,1,0,0);chapterTag(t);if(shot!='s9')captions(t);flash(t);};
window.END=END;window.K=K;window.CUT=CUT;window.ready=true;
