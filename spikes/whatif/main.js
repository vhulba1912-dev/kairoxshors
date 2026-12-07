// SPIKE: "What if every blink paid you $100?" 16:9 cold-open preview. render(t) draws frame t into #out.
import * as THREE from 'three';
const W=1920,H=1080,out=document.getElementById('out'),o=out.getContext('2d');
const TM=await (await fetch('../../episodes/wi00_blink/timing.json')).json();
const ff=new FontFace('L','url(../../engine/font.ttf)');await ff.load();document.fonts.add(ff);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3);
const back=x=>{x=cl(x);const c=2.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rnd=i=>{const v=Math.sin(i*91.7+7.3)*43758.5453;return v-Math.floor(v)};
const INK='#2a1d2e',GOLD='#ffd23f',CASH='#4fd16b',SK='#f7d2b6',HO='#f4a52b',PA='#3d4a7a',HA='#3b2a3a';
// ---------- words / key times (single source: render.py dumps K/CUT/END for mix.py) ----------
const WORDS=[];for(const[id,[a,b,txt]]of Object.entries(TM.lines)){const ws=txt.split(/\s+/),tt=TM.words[id];ws.forEach((w,i)=>WORDS.push({w,a:a+tt[i][0],b:a+tt[i][1],line:id,i,n:ws.length}));}
const wt=(id,i)=>TM.lines[id][0]+TM.words[id][i][0],ls=id=>TM.lines[id][0];
const K={blink0:.3,blink1:wt('l1',3)+.1,get:wt('l1',4),blink2:wt('l2',1)+.05,another:wt('l2',3),fifteen:wt('l3',3),minute:wt('l3',6),million:wt('l4',4),day:wt('l4',7),eye:wt('l5',5)};
const END=TM.end+.6,CUT=[0,K.get-.05,ls('l2')-.15,ls('l3')-.15,ls('l4')-.15,ls('l5')-.1,K.eye+.12,K.eye+1.0,END];
K.plus=CUT[1]+.15;K.hit=K.eye-.06;
// shots: s1 eye XCU | s2 phone | s3 hero + phone | s4 infographic | s5 cash | s6 speck XCU | s7 rapid blink | s8 title
// ---------- 2D helpers ----------
function txt(s,x,y,size,fill,{stroke=INK,sw=size*.16,align='center',base='middle',shadow=true}={}){
 o.font=`${size}px L`;o.textAlign=align;o.textBaseline=base;o.lineJoin='round';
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
function blinkAt(t,ts,d=.075){let k=1;for(const b of ts)k=Math.min(k,cl(Math.abs(t-b)/d));return k;}
// ---------- the one eye design: used on the 3D face texture AND the extreme close-ups ----------
function eyeArt(g,cx,cy,rx,ry,{open=1,look=[0,0],pupil=1,squeeze=false}={}){
 g.save();g.translate(cx,cy);
 if(squeeze&&open<.12){g.strokeStyle=INK;g.lineCap=g.lineJoin='round';g.lineWidth=rx*.14;g.beginPath();g.moveTo(-rx*.85,ry*.18);g.lineTo(0,-ry*.2);g.lineTo(rx*.85,ry*.18);g.stroke();g.restore();return;}const oval=()=>{g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);};
 const ly=lerp(ry*.8,-ry*1.05,cl(open)),dip=ry*.14,shut=open<.12;
 oval();g.fillStyle='#fffdf8';g.fill();g.save();oval();g.clip();
 const ir=rx*.68,ix=look[0]*rx*.3,iy=look[1]*ry*.22+ry*.08;const gi=g.createRadialGradient(ix,iy-ir*.2,ir*.1,ix,iy,ir);gi.addColorStop(0,'#7cc98f');gi.addColorStop(.7,'#3f9461');gi.addColorStop(1,'#245a3d');
 g.fillStyle=gi;g.beginPath();g.arc(ix,iy,ir,0,7);g.fill();g.lineWidth=Math.max(2,rx*.045);g.strokeStyle='#183a29';g.stroke();
 g.fillStyle='#120f17';g.beginPath();g.arc(ix,iy,ir*.5*pupil,0,7);g.fill();
 g.fillStyle='#fff';g.beginPath();g.ellipse(ix-ir*.36,iy-ir*.38,ir*.3,ir*.22,-.5,0,7);g.fill();g.beginPath();g.arc(ix+ir*.38,iy+ir*.34,ir*.11,0,7);g.fill();
 const sh=g.createLinearGradient(0,-ry,0,-ry*.35);sh.addColorStop(0,'rgba(150,90,80,.35)');sh.addColorStop(1,'rgba(150,90,80,0)');g.fillStyle=sh;g.fillRect(-rx,-ry,rx*2,ry);
 g.fillStyle=SK;if(shut)g.fillRect(-rx*1.2,-ry*1.2,rx*2.4,ry*2.4);else if(open<.99){g.beginPath();g.moveTo(-rx*1.2,-ry*1.2);g.lineTo(rx*1.2,-ry*1.2);g.lineTo(rx*1.2,ly);g.quadraticCurveTo(0,ly+dip*2,-rx*1.2,ly);g.fill();}
 g.restore();
 g.save();if(open<.99){g.beginPath();g.rect(-rx*2,ly+ry*.04,rx*4,ry*4);g.clip();}oval();g.strokeStyle=INK;g.lineWidth=rx*.1;g.stroke();g.restore();
 if(open<.99){const hw=rx*Math.sqrt(Math.max(0,1-(ly/ry)**2));g.strokeStyle=INK;g.lineCap='round';g.lineWidth=rx*.12;g.beginPath();g.moveTo(-hw,ly);g.quadraticCurveTo(0,ly+dip*2,hw,ly);g.stroke();
  if(rx>150&&open>.3){g.lineWidth=rx*.045;const d=-1;for(let k=0;k<6;k++){const q=(k+.5)/6,x=lerp(-hw*.85,hw*.85,q),y=ly+dip*(1-(x/hw)**2);g.beginPath();g.moveTo(x,y);g.lineTo(x+x/hw*rx*.1,y+d*ry*.14);g.stroke();}}}
 g.restore();}
// ---------- 3D world ----------
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const S=new THREE.Scene();S.background=new THREE.Color('#f3cfa8');
const cam=new THREE.PerspectiveCamera(38,W/H,.05,100);
const grad=new THREE.DataTexture(new Uint8Array([160,160,160,255,210,210,210,255,255,255,255,255]),3,1);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const toon=(c,extra={})=>new THREE.MeshToonMaterial({color:c,gradientMap:grad,...extra});
const inkM=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
function M(geo,mat,x,y,z,{o:ol=.035,p=S,sh=true}={}){const m=new THREE.Mesh(geo,typeof mat=='string'?toon(mat):mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;p.add(m);
 if(ol){geo.computeBoundingBox();const s=geo.boundingBox.getSize(new THREE.Vector3()),h=new THREE.Mesh(geo,inkM);h.scale.set(1+ol/Math.max(s.x,.01),1+ol/Math.max(s.y,.01),1+ol/Math.max(s.z,.01));m.add(h);}return m;}
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
S.add(new THREE.HemisphereLight(0xfff1dd,0x9a6a50,1.7));
const sun=new THREE.DirectionalLight(0xffe0b0,2.4);sun.position.set(-3.5,5.5,3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:20});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;S.add(sun);
// room
const planks=tex(256,256,(g,w,h)=>{g.fillStyle='#d39a62';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#c98e57':'#d9a46d';g.fillRect(0,i*32,w,30);g.fillStyle='#a8723f';g.fillRect(0,i*32+30,w,2);g.fillRect((i*97)%w,i*32,2,32);}});planks.wrapS=planks.wrapT=THREE.RepeatWrapping;planks.repeat.set(4,4);
M(new THREE.PlaneGeometry(14,14),toon('#ffffff',{map:planks}),0,0,0,{o:0}).rotation.x=-Math.PI/2;
const wallT=tex(64,256,(g,w,h)=>{g.fillStyle='#8fcfc4';g.fillRect(0,0,w,h);g.fillStyle='#84c6bb';g.fillRect(0,0,32,h);g.fillStyle='#f4efe3';g.fillRect(0,h-28,w,28);});wallT.wrapS=THREE.RepeatWrapping;wallT.repeat.set(24,1);
M(new THREE.PlaneGeometry(14,4.2),toon('#ffffff',{map:wallT}),0,2.1,-3.2,{o:0});
const lw=M(new THREE.PlaneGeometry(10,4.2),toon('#ffffff',{map:wallT}),-4.6,2.1,0,{o:0});lw.rotation.y=Math.PI/2;
M(B(1.9,1.5,.12),'#f4efe3',-1.9,2.3,-3.15);M(new THREE.PlaneGeometry(1.6,1.2),new THREE.MeshBasicMaterial({color:'#fff4c9'}),-1.9,2.3,-3.08,{o:0,sh:false});
for(const[x,y,w,h]of[[-1.9,2.3,.08,1.2],[-1.9,2.3,1.6,.08]])M(B(w,h,.06),'#f4efe3',x,y,-3.05,{o:0});
const beam=new THREE.Mesh(new THREE.PlaneGeometry(1.7,5),new THREE.MeshBasicMaterial({color:'#fff1c0',transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(-1.2,1.5,-1.4);beam.rotation.set(-.85,0,.25);S.add(beam);
// poster: muted, no text (it competed with every overlay)
M(new THREE.PlaneGeometry(.8,1.05),toon('#ffffff',{map:tex(160,210,(g,w,h)=>{g.fillStyle='#e9c4ae';g.fillRect(0,0,w,h);g.fillStyle='#f0d98c';g.beginPath();g.arc(w*.62,h*.35,26,0,7);g.fill();g.fillStyle='#a9c9b4';g.beginPath();g.moveTo(0,h);g.lineTo(w*.35,h*.5);g.lineTo(w*.6,h*.75);g.lineTo(w*.8,h*.55);g.lineTo(w,h*.8);g.lineTo(w,h);g.fill();g.strokeStyle='#8d6e5c';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);})}),2.1,2.3,-3.15,{o:0});
M(B(2.1,.45,2.7),'#f4efe3',2.9,.28,-1.8);M(B(2.15,.18,2.1),'#ef6b73',2.9,.56,-1.5);M(B(1.3,.22,.55),'#ffffff',2.9,.62,-2.85);M(B(2.3,1.1,.15),'#a8723f',2.9,.75,-3.12);
M(B(.75,.7,.6),'#b97c44',1.3,.35,-2.6);M(B(.6,.05,.04),INK,1.3,.48,-2.29,{o:0});
M(new THREE.CylinderGeometry(.06,.1,.42,16),'#f4efe3',1.48,.9,-2.72);M(new THREE.ConeGeometry(.26,.3,20,1,true),'#ffd23f',1.48,1.18,-2.72,{o:.02});
const rug=M(new THREE.CircleGeometry(1.6,40),'#f2c14e',0,.01,.2,{o:0});rug.rotation.x=-Math.PI/2;
// ---------- hero: flat drawn face on a round head (no 3D eyeballs), clean hair cap, neck, hood ----------
const hero=new THREE.Group();S.add(hero);
for(const x of[-.15,.15]){M(new THREE.CapsuleGeometry(.12,.42,6,12),PA,x,.36,0,{p:hero});M(B(.24,.12,.36),'#ffffff',x,.07,.05,{p:hero,o:.03});}
M(new THREE.CapsuleGeometry(.34,.36,8,16),HO,0,.98,0,{p:hero});
M(new THREE.CylinderGeometry(.11,.12,.22,16),SK,0,1.33,0,{p:hero,o:.025});
const hood=M(new THREE.TorusGeometry(.25,.075,10,28),'#e3941f',0,1.31,-.02,{p:hero,o:.025});hood.rotation.x=Math.PI/2;
for(const s of[-1,1])M(new THREE.CylinderGeometry(.012,.012,.22,6),'#ffffff',s*.08,1.17,.3,{p:hero,o:0});
const arms=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*.38,1.22,0);hero.add(piv);M(new THREE.CapsuleGeometry(.09,.42,6,10),HO,0,-.28,0,{p:piv});M(new THREE.SphereGeometry(.11,14,10),toon(SK,{emissive:'#4a3020'}),0,-.56,0,{p:piv});arms.push(piv);}
const phoneGlow=new THREE.MeshBasicMaterial({color:'#2a2d40'});const handPhone=new THREE.Group();handPhone.position.set(0,-.6,.07);arms[1].add(handPhone);
M(B(.13,.24,.018),'#1c1a24',0,0,0,{p:handPhone,o:.012});M(new THREE.PlaneGeometry(.11,.21),phoneGlow,0,0,.011,{p:handPhone,o:0});
const head=new THREE.Group();head.position.set(0,1.7,0);head.scale.set(1.05,.97,1);hero.add(head);
const skull=M(new THREE.SphereGeometry(.44,40,28),SK,0,0,0,{p:head,o:.04});
const FC=document.createElement('canvas');FC.width=2048;FC.height=1024;const fg=FC.getContext('2d');const faceT=new THREE.CanvasTexture(FC);faceT.colorSpace=THREE.SRGBColorSpace;faceT.anisotropy=8;
const face=new THREE.Mesh(new THREE.SphereGeometry(.4425,48,32),new THREE.MeshBasicMaterial({map:faceT,transparent:true,depthWrite:false}));face.renderOrder=2;head.add(face);
const hairM=toon(HA,{side:THREE.DoubleSide});const cap=M(new THREE.SphereGeometry(.47,36,18,0,Math.PI*2,0,1.3),hairM,0,0,0,{p:head,o:.025});cap.rotation.x=-.5;
for(const[x,y,z,s]of[[-.27,.27,.25,1],[-.09,.33,.3,1.1],[.1,.33,.3,1.05],[.28,.26,.24,.95]]){const b=M(new THREE.SphereGeometry(.13*s,16,12),HA,x,y,z,{p:head,o:.022});b.scale.set(1.1,.75,.6);}
const tuft=M(new THREE.ConeGeometry(.07,.22,10),HA,.05,.5,-.02,{p:head,o:.02});tuft.rotation.z=-.4;
head.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;}});
// face texture: sphere UV puts the front (+z) at u=.25 -> x=512; 1 rad = 326 px both ways
function drawFace({open=1,look=[0,0],wide=1,mouth='smile',browUp=0,squint=0,worry=0}={}){
 fg.clearRect(0,0,2048,1024);const ex=124,ey=470,rx=60*wide,ry=76*wide*(1-squint*.3);
 fg.fillStyle='rgba(240,140,140,.42)';for(const s of[-1,1]){fg.beginPath();fg.ellipse(512+s*205,600,48,28,0,0,7);fg.fill();}
 for(const s of[-1,1])eyeArt(fg,512+s*ex,ey,rx,ry,{open:open*(1-squint*.35),look});
 fg.strokeStyle=HA;fg.lineCap='round';fg.lineWidth=22;for(const s of[-1,1]){const by=ey-ry-34-browUp*22,tilt=(worry*18-squint*16)*s;fg.beginPath();fg.moveTo(512+s*(ex-50),by+tilt);fg.quadraticCurveTo(512+s*ex,by-12,512+s*(ex+52),by-tilt*.3);fg.stroke();}
 fg.lineWidth=14;fg.strokeStyle=INK;const my=640;
 if(mouth=='smile'){fg.beginPath();fg.arc(512,my-30,46,.18*Math.PI,.82*Math.PI);fg.stroke();}
 else if(mouth=='O'){fg.fillStyle='#7a2e3a';fg.beginPath();fg.ellipse(512,my,30,40,0,0,7);fg.fill();fg.stroke();fg.fillStyle='#e86a7a';fg.beginPath();fg.ellipse(512,my+20,17,11,0,0,7);fg.fill();}
 else if(mouth=='grin'){fg.fillStyle='#7a2e3a';fg.beginPath();fg.moveTo(452,my-18);fg.quadraticCurveTo(512,my+70,572,my-18);fg.closePath();fg.fill();fg.fillStyle='#fff';fg.fillRect(462,my-18,100,16);fg.beginPath();fg.moveTo(452,my-18);fg.quadraticCurveTo(512,my+70,572,my-18);fg.closePath();fg.stroke();}
 else if(mouth=='wince'){fg.beginPath();fg.moveTo(470,my);fg.lineTo(490,my-10);fg.lineTo(512,my);fg.lineTo(534,my-10);fg.lineTo(554,my);fg.stroke();}
 faceT.needsUpdate=true;}
// cash: falling bills (some right past the lens) + banded brick piles
const billT=tex(256,120,(g,w,h)=>{g.fillStyle='#86d886';g.fillRect(0,0,w,h);g.strokeStyle='#3c8a48';g.lineWidth=10;g.strokeRect(8,8,w-16,h-16);g.fillStyle='#3c8a48';g.beginPath();g.arc(w/2,h/2,34,0,7);g.fill();g.fillStyle='#c8f5c0';g.font='bold 48px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('$',w/2,h/2+2);});
const brickT=tex(256,128,(g,w,h)=>{g.fillStyle='#7ccf7c';g.fillRect(0,0,w,h);g.fillStyle='#5fb562';for(let y=6;y<h;y+=12)g.fillRect(0,y,w,3);g.fillStyle='#fff6d8';g.fillRect(w*.42,0,w*.16,h);g.fillStyle='#c79a2e';g.font='bold 22px sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w/2,h/2);g.rotate(-Math.PI/2);g.fillText('$10K',0,0);g.restore();});
const NB=700,bills=new THREE.InstancedMesh(new THREE.PlaneGeometry(.32,.15),new THREE.MeshLambertMaterial({map:billT,side:THREE.DoubleSide}),NB);bills.frustumCulled=false;S.add(bills);
const NP=96,piles=new THREE.InstancedMesh(B(.36,.11,.18),toon('#ffffff',{map:brickT}),NP);piles.frustumCulled=false;piles.castShadow=piles.receiveShadow=true;S.add(piles);
const dm=new THREE.Object3D();const PX=[-1.1,1.1,-1.6,1.6,-.9,.9,-2.0,2.0],PZ=[.1,.1,.5,.5,-.6,-.6,-.1,-.1];
function cash(u,dur=2.4,zmax=1.9){let n=0;for(let i=0;i<NB;i++){const st=rnd(i*1.7)*dur,age=u-st;if(age<0)continue;const y=4.4-age*(2+rnd(i)*1.4);if(y<.03)continue;
  const bx=(rnd(i*2.3)-.5)*6,bz=lerp(-2.6,zmax,rnd(i*5.1));if(Math.abs(bx)<1.1&&bz>-.3)continue;dm.position.set(bx,y,bz);dm.rotation.set(age*(2+rnd(i)*4),age*(1+rnd(i*9)*3),age*2*rnd(i*4));dm.scale.setScalar(1);dm.updateMatrix();bills.setMatrixAt(n++,dm.matrix);}
 bills.count=n;bills.instanceMatrix.needsUpdate=true;
 const np=Math.floor(cl(u/dur)*NP);for(let i=0;i<np;i++){const pile=i%8,lvl=Math.floor(i/8);
  dm.position.set(PX[pile]+(rnd(i)-.5)*.05,.055+lvl*.11,PZ[pile]+(rnd(i*3)-.5)*.05);dm.rotation.set(0,(rnd(i*7)-.5)*.35,0);dm.updateMatrix();piles.setMatrixAt(i,dm.matrix);}
 piles.count=np;piles.instanceMatrix.needsUpdate=true;}
const proj=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H];};
function shoot(pos,look,fov=38){cam.position.set(...pos);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(...look);}
function three(t,shot){
 bills.count=0;piles.count=0;hero.position.y=0;hero.rotation.set(0,0,0);head.rotation.set(0,0,0);handPhone.visible=false;phoneGlow.color.set('#2a2d40');
 for(const a of arms)a.rotation.set(0,0,0);arms[0].rotation.z=-.12;arms[1].rotation.z=.12;
 if(shot=='s3'){const u=t-CUT[2],up=ease((t-K.another+.05)/.18),lit=Math.max(cl(1-(t-K.blink2-.1)/.8)*(t>K.blink2+.1),cl(1-(t-K.another)/.8)*(t>K.another));
  handPhone.visible=true;arms[1].rotation.set(-1.15,0,.35);handPhone.rotation.set(-.35,0,0);phoneGlow.color.set(lit>.05?'#c8ecff':'#2a2d40');
  head.rotation.x=lerp(.32,-.06,up);head.rotation.y=lerp(-.12,0,up);hero.position.y=.07*Math.sin(cl((t-K.another)/.3)*Math.PI);
  drawFace({open:blinkAt(t,[K.blink2]),look:[lerp(.35,0,up),lerp(.9,0,up)],wide:lerp(1,1.22,up),mouth:up>.5?'O':'smile',browUp:up});
  const m=ease(u/2.2),pu=eo((t-K.another)/.12)*(t>K.another);shoot([lerp(1.25,.55,m)+Math.sin(u*1.3)*.03,lerp(1.62,1.52,m),lerp(3.0,2.45,m)],[.05,lerp(1.36,1.56,up),0],lerp(38,35,m)-3*pu);}
 if(shot=='s5'){const u=t-CUT[4];cash(u);const land=t>K.day,au=ease((u-.2)/.6);
  arms[0].rotation.z=-.12-au*2.3;arms[1].rotation.z=.12+au*2.3;hero.position.y=au*Math.abs(Math.sin(u*7))*.1;
  drawFace({open:blinkAt(t,[CUT[4]+1.3]),wide:land?1.25:1.12,mouth:land?'grin':'O',browUp:1,look:[0,.4]});
  const k=ease(u/2.5);shoot([lerp(2.2,1.2,k),lerp(2.6,2.1,k),lerp(4.8,3.5,k)],[0,lerp(1.75,2.15,k),0],lerp(42,38,k));}
 if(shot=='s7'){const u=t-CUT[6];cash(u+2.4,2.4,.2);head.rotation.z=Math.sin(u*28)*.05;hero.rotation.y=Math.sin(u*17)*.06;
  drawFace({open:.5+.5*Math.cos(u*44),squint:.6,mouth:'wince',worry:1,look:[0,0]});
  shoot([.1,1.62,lerp(2.3,2.05,u)],[0,1.6,0],34);}
 R.render(S,cam);o.drawImage(R.domElement,0,0);}
// ---------- 2D shots ----------
function bigEye(t,{open=1,pupil=1,look=[0,0],zoom=1,wet=0,squeeze=false}){
 const g=o.createRadialGradient(W/2,H*.5,100,W/2,H/2,1250);g.addColorStop(0,'#ffe0cb');g.addColorStop(1,'#e8ab8d');o.fillStyle=g;o.fillRect(0,0,W,H);
 o.save();o.translate(W/2,H*.53);o.scale(zoom,zoom);
 o.fillStyle='rgba(240,140,140,.35)';o.beginPath();o.ellipse(600,380,260,140,0,0,7);o.fill();
 o.strokeStyle=HA;o.lineCap='round';o.lineWidth=90;o.beginPath();o.moveTo(-420,-500);o.quadraticCurveTo(0,-600+(1-open)*50,440,-500);o.stroke();
 eyeArt(o,0,-40,400,430,{open,look,pupil,squeeze});
 if(wet){o.fillStyle=`rgba(140,205,255,${.5*wet})`;o.beginPath();o.ellipse(0,380,360,50,0,0,7);o.fill();
  if(wet>.4){const ty=120+(wet-.4)*260,tx=470;o.fillStyle='rgba(150,210,255,.95)';o.strokeStyle=INK;o.lineWidth=10;o.beginPath();o.moveTo(tx,ty-70);o.quadraticCurveTo(tx+65,ty+25,tx,ty+55);o.quadraticCurveTo(tx-65,ty+25,tx,ty-70);o.fill();o.stroke();}}
 o.restore();}
function speck(t,t0,t1){if(t<t0||t>=t1)return;const u=cl((t-t0)/(t1-t0)),r=lerp(6,260,Math.pow(u,2.6)),x=W/2+lerp(-760,-10,eo(u)),y=H*.5+lerp(-420,-20,eo(u));
 o.save();o.strokeStyle='rgba(60,138,72,.28)';o.lineCap='round';for(let i=0;i<3;i++){o.lineWidth=r*(.35-i*.09);o.beginPath();o.moveTo(x-(120+i*60)*(.3+u),y-(70+i*35)*(.3+u));o.lineTo(x,y);o.stroke();}
 o.translate(x,y);o.rotate(u*5);o.scale(Math.max(.25,Math.abs(Math.cos(u*9))),1);const w=r,h=r*.47;
 o.fillStyle='#86d886';o.strokeStyle=INK;o.lineWidth=Math.max(2,r*.05);rr(-w/2,-h/2,w,h,r*.04);o.fill();o.stroke();
 o.strokeStyle='#3c8a48';o.lineWidth=Math.max(1,r*.035);o.strokeRect(-w/2+r*.06,-h/2+r*.06,w-r*.12,h-r*.12);
 o.fillStyle='#3c8a48';o.beginPath();o.arc(0,0,h*.3,0,7);o.fill();o.fillStyle='#c8f5c0';o.font=`bold ${Math.max(4,h*.4)}px sans-serif`;o.textAlign='center';o.textBaseline='middle';o.fillText('$',0,h*.02);
 o.fillStyle='#3c8a48';o.font=`bold ${Math.max(3,h*.22)}px sans-serif`;o.fillText('100',-w*.36,-h*.28);o.fillText('100',w*.36,h*.3);o.restore();}
function bgBokeh(t,c1,c2){const g=o.createLinearGradient(0,0,W,H);g.addColorStop(0,c1);g.addColorStop(1,c2);o.fillStyle=g;o.fillRect(0,0,W,H);
 for(let i=0;i<16;i++){o.fillStyle=`rgba(255,250,230,${.08+rnd(i)*.12})`;o.beginPath();o.arc(rnd(i*3)*W+Math.sin(t*.5+i)*20,rnd(i*7)*H,60+rnd(i*5)*140,0,7);o.fill();}}
function phoneShot(t){const u=t-CUT[1];bgBokeh(t,'#9fd8cf','#f6c79e');
 o.save();o.translate(W/2,H*.58+(1-eo(u/.25))*800);o.rotate(-.05+.012*Math.sin(u*2));const z=lerp(1.12,1.3,ease(u/1.6));o.scale(z,z);
 o.fillStyle=HO;o.strokeStyle=INK;o.lineWidth=10;rr(-420,330,260,260,30);o.fill();o.stroke();
 o.fillStyle=SK;for(const[x,y]of[[-250,-40],[-262,70],[-252,180]]){rr(x-40,y-34,120,68,34);o.fill();o.stroke();}
 rr(-230,-430,460,860,64);o.fillStyle='#1c1a24';o.fill();o.lineWidth=12;o.stroke();
 const sg=o.createLinearGradient(0,-400,0,400);sg.addColorStop(0,'#323a5c');sg.addColorStop(1,'#1a1c2c');o.fillStyle=sg;rr(-206,-406,412,812,46);o.fill();
 o.fillStyle='rgba(255,255,255,.85)';o.font='bold 96px sans-serif';o.textAlign='center';o.textBaseline='middle';o.fillText('7:00',0,-290);
 const k=eo((t-K.plus)/.2);if(t>=K.plus){o.save();o.globalAlpha=k;o.translate(0,-150-(1-k)*60);rr(-196,0,392,230,32);o.fillStyle='rgba(255,255,255,.97)';o.fill();
  o.fillStyle=GOLD;o.beginPath();o.arc(-140,58,34,0,7);o.fill();o.fillStyle='#fff';o.beginPath();o.ellipse(-140,58,22,13,0,0,7);o.fill();o.fillStyle=INK;o.beginPath();o.arc(-140,58,7,0,7);o.fill();
  o.textAlign='left';o.fillStyle='#1c1a24';o.font='bold 30px sans-serif';o.fillText('BLINK BANK',-92,58);
  o.save();o.translate(0,150);const pk=lerp(1.3,1,eo((t-K.plus-.05)/.15));o.scale(pk,pk);o.textAlign='center';o.fillStyle='#1fa84a';o.font='bold 74px sans-serif';o.fillText('+$100.00',0,0);o.restore();o.restore();}
 o.restore();sfxWord('DING!',W/2+420,H*.2,84,K.plus,t,{fill:GOLD,rot:.14,life:1});}
function miniEye(x,y,s,open,gold){o.save();o.translate(x,y);o.scale(s,s);eyeArt(o,0,0,46,56,{open});if(gold){o.strokeStyle=GOLD;o.lineWidth=10;o.beginPath();o.ellipse(0,0,58,68,0,0,7);o.stroke();}o.restore();}
function infoShot(t){o.fillStyle='#fff3df';o.fillRect(0,0,W,H);o.fillStyle='#f0d9b8';for(let x=30;x<W;x+=60)for(let y=30;y<H;y+=60){o.beginPath();o.arc(x,y,4,0,7);o.fill();}
 const zk=lerp(1,1.07,(t-CUT[3])/(CUT[4]-CUT[3]));o.save();o.translate(W/2,H/2);o.scale(zk,zk);o.translate(-W/2,-H/2+Math.sin(t*2.2)*6);
 const t0=CUT[3]+.12,bt=i=>t0+i*(K.fifteen-t0)/14;let n=0;for(let i=0;i<15;i++)if(t>=bt(i))n++;
 for(let i=0;i<15;i++){const c=i%5,r=Math.floor(i/5),x=1040+c*170,y=300+r*200,app=eo((t-CUT[3]-i*.012)/.18);if(app<=0)continue;miniEye(x,y,app,blinkAt(t,[bt(i)+.03],.05),t>=bt(i));}
 o.save();o.translate(480,400);const pk=n?1+.14*Math.exp(-((t-bt(n-1))*16)):1;o.scale(pk,pk);txt(String(n),0,0,330,GOLD,{sw:40});o.restore();
 txt('BLINKS',480,610,100,'#fff',{sw:18});stamp('EVERY MINUTE',480,730,90,K.minute,t,{fill:'#ff7a59',rot:-.04});stamp('= $1,500 / MIN',1380,850,96,K.minute+.3,t,{fill:CASH,rot:-.03});o.restore();}
function titleShot(t){const u=t-CUT[7];o.fillStyle='#120d18';o.fillRect(0,0,W,H);speedLines(t,W/2,H/2,.08,40);
 o.save();o.translate(W/2,H/2);o.scale(1+u*.04,1+u*.04);
 [['WHAT IF',-150,90,'#fff',14,0],['EVERY BLINK',-10,170,GOLD,26,.22],['PAID YOU $100?',160,170,GOLD,26,.44]].forEach(([w,y,sz,f,sw,d])=>{const v=u-d;if(v<0)return;const k=lerp(1.7,1,eo(v/.14));o.save();o.translate(0,y);o.scale(k,k);o.globalAlpha=cl(v/.06);txt(w,0,0,sz,f,{sw});o.restore();});
 o.restore();}
// ---------- overlays ----------
function captions(t){const L=WORDS.filter(w=>t>=TM.lines[w.line][0]-.05&&t<TM.lines[w.line][1]+.25);if(!L.length)return;const ws=WORDS.filter(w=>w.line==L[0].line);
 const fs=64;o.font=`${fs}px L`;const sp=fs*.32,wd=ws.map(w=>o.measureText(w.w).width),tot=wd.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let x=W/2-tot/2;
 ws.forEach((w,i)=>{const nx=i+1<ws.length?ws[i+1].a:w.b+.2,on=t>=w.a&&t<nx;txt(w.w,x+wd[i]/2,990,fs,on?GOLD:'#fff',{sw:13});x+=wd[i]+sp;});}
function chapterTag(t){if(t<.1||t>=CUT[7])return;const k=eo((t-.1)/.3);o.save();o.globalAlpha=k;o.translate(-40*(1-k),0);rr(36,32,560,82,41);o.fillStyle='rgba(18,13,24,.8)';o.fill();
 o.strokeStyle=GOLD;o.lineWidth=6;o.beginPath();o.arc(82,73,21,0,7);o.stroke();o.beginPath();o.moveTo(82,73);o.lineTo(82,61);o.moveTo(82,73);o.lineTo(92,78);o.stroke();
 o.font='46px L';o.textAlign='left';o.textBaseline='middle';o.fillStyle='#fff';o.fillText('7:00 A.M. — DAY ONE',118,76);o.restore();}
function shotOverlay(t,shot){
 if(shot=='s1'){stamp('+$100',W*.77,H*.3,170,K.blink0+.06,t,{fill:CASH,rot:.08,hold:K.blink1-K.blink0-.05});stamp('+$100',W*.23,H*.28,190,K.blink1+.05,t,{fill:CASH,rot:-.08});}
 if(shot=='s3'){stamp('+$100',W*.86,H*.25,140,K.blink2+.1,t,{fill:CASH,rot:.07,hold:K.another-K.blink2-.12});stamp('+$100',W*.86,H*.25,150,K.another,t,{fill:CASH,rot:-.06});stamp('$200',W*.86,H*.25+140,110,K.another+.12,t,{fill:GOLD,rot:-.06});}
 if(shot=='s5'){const u=t-CUT[4],v=1440000*Math.pow(ease((u-.1)/(K.day-CUT[4]-.1)),1.6),land=t>=K.day;
  if(land&&t<K.day+.5)speedLines(t,W/2,H*.18,.6);o.save();o.translate(W/2,H*.17);const k=land?lerp(1.35,1,eo((t-K.day)/.15)):1;o.scale(k,k);txt(money(Math.max(0,v)),0,0,170,land?GOLD:CASH,{sw:26});o.restore();
  if(u>.2){o.globalAlpha=eo((u-.2)/.25);rr(W/2-560,H*.17+98,1120,78,39);o.fillStyle='rgba(18,13,24,.8)';o.fill();o.font='50px L';o.textAlign='center';o.textBaseline='middle';o.fillStyle='#fff';o.fillText('15/MIN × 60 × 16 HRS AWAKE × $100',W/2,H*.17+139);o.globalAlpha=1;}
  stamp('EVERY DAY',W/2,H*.17+250,110,K.day,t,{fill:'#fff',rot:-.05});}
 if(shot=='s6')sfxWord('!!',W*.8,H*.24,260,K.hit,t,{fill:'#fff',rot:.15,life:.5});
 if(shot=='s7'){const u=t-CUT[6],n=Math.floor(u*44/(2*Math.PI));txt(money(1440000+n*100),W/2,H*.13,130,CASH,{sw:22});
  for(let i=0;i<4;i++)stamp('+$100',[300,1620,330,1600][i],[380,400,700,720][i],90,CUT[6]+.08+i*.17,t,{fill:CASH,rot:(rnd(i*2)-.5)*.4});}}
function shake(t){let a=0;for(const[t0,amp]of[[K.blink1+.05,10],[K.day,34],[K.hit,30],[CUT[6],16]]){const u=t-t0;if(u>=0&&u<.4)a=Math.max(a,amp*(1-u/.4));}
 if(t>=CUT[6]&&t<CUT[7])a=Math.max(a,10);return[(rnd(Math.floor(t*30))-.5)*2*a,(rnd(Math.floor(t*30)+.5)-.5)*2*a];}
function flash(t){let a=0;for(const[t0,d,m]of[[K.day,.22,.55],[K.hit,.2,.5]]){const u=t-t0;if(u>=0&&u<d)a=Math.max(a,m*(1-u/d));}if(a){o.fillStyle=`rgba(255,255,255,${a})`;o.fillRect(0,0,W,H);}}
window.render=t=>{const i=CUT.findIndex((c,j)=>t>=c&&t<CUT[j+1]),shot='s'+(i<0?8:i+1);const[sx,sy]=shake(t);
 o.setTransform(1,0,0,1,0,0);o.fillStyle='#000';o.fillRect(0,0,W,H);if(sx||sy){o.translate(W/2+sx,H/2+sy);o.scale(1.04,1.04);o.translate(-W/2,-H/2);}
 if(shot=='s1')bigEye(t,{open:blinkAt(t,[K.blink0,K.blink1],.08),zoom:lerp(1.06,1.0,ease(t/CUT[1])),look:[.04,0]});
 else if(shot=='s2')phoneShot(t);else if(shot=='s4')infoShot(t);
 else if(shot=='s6'){const sq=t>K.hit?cl((t-K.hit)/.07):0;bigEye(t,{open:lerp(1,.08,sq),pupil:lerp(1,.6,cl((t-CUT[5])/.6)),zoom:lerp(1,1.1,ease((t-CUT[5])/(CUT[6]-CUT[5]))),wet:t>K.hit?cl((t-K.hit)/.3):0,squeeze:t>K.hit});speck(t,CUT[5]+.05,K.hit);}
 else if(shot=='s8')titleShot(t);else three(t,shot);
 if(shot!='s8'&&shot!='s4')vignette(shot=='s1'||shot=='s6'?.5:.32);shotOverlay(t,shot);o.setTransform(1,0,0,1,0,0);chapterTag(t);if(shot!='s8')captions(t);flash(t);};
window.END=END;window.K=K;window.CUT=CUT;window.ready=true;
