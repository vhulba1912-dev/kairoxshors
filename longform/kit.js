// Long-form kit: shared 2D helpers, the eye design, the 3D room + hero, and shot templates. Episode shots live in episodes/<ep>/shots.js.
import * as THREE from 'three';
export const W=1920,H=1080;const out=document.getElementById('out');export const o=out.getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ease=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3);
const back=x=>{x=cl(x);const c=2.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const rnd=i=>{const v=Math.sin(i*91.7+7.3)*43758.5453;return v-Math.floor(v)};
const INK='#2a1d2e',GOLD='#ffd23f',CASH='#4fd16b',SK='#f7d2b6',HO='#f4a52b',PA='#3d4a7a',HA='#3b2a3a';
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
const hemi=new THREE.HemisphereLight(0xfff1dd,0x9a6a50,1.7);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffe0b0,2.4);sun.position.set(-3.5,5.5,3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,far:20});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;S.add(sun);
// room
const planks=tex(256,256,(g,w,h)=>{g.fillStyle='#d39a62';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#c98e57':'#d9a46d';g.fillRect(0,i*32,w,30);g.fillStyle='#a8723f';g.fillRect(0,i*32+30,w,2);g.fillRect((i*97)%w,i*32,2,32);}});planks.wrapS=planks.wrapT=THREE.RepeatWrapping;planks.repeat.set(4,4);
M(new THREE.PlaneGeometry(14,14),toon('#ffffff',{map:planks}),0,0,0,{o:0}).rotation.x=-Math.PI/2;
const wallT=tex(64,256,(g,w,h)=>{g.fillStyle='#8fcfc4';g.fillRect(0,0,w,h);g.fillStyle='#84c6bb';g.fillRect(0,0,32,h);g.fillStyle='#f4efe3';g.fillRect(0,h-28,w,28);});wallT.wrapS=THREE.RepeatWrapping;wallT.repeat.set(24,1);
M(new THREE.PlaneGeometry(14,4.2),toon('#ffffff',{map:wallT}),0,2.1,-3.2,{o:0});
const lw=M(new THREE.PlaneGeometry(10,4.2),toon('#ffffff',{map:wallT}),-4.6,2.1,0,{o:0});lw.rotation.y=Math.PI/2;
const glassM=new THREE.MeshBasicMaterial({color:'#fff4c9'});M(B(1.9,1.5,.12),'#f4efe3',-1.9,2.3,-3.15);M(new THREE.PlaneGeometry(1.6,1.2),glassM,-1.9,2.3,-3.08,{o:0,sh:false});
for(const[x,y,w,h]of[[-1.9,2.3,.08,1.2],[-1.9,2.3,1.6,.08]])M(B(w,h,.06),'#f4efe3',x,y,-3.05,{o:0});
const beam=window.__beam=new THREE.Mesh(new THREE.PlaneGeometry(1.7,5),new THREE.MeshBasicMaterial({color:'#fff1c0',transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.set(-1.2,1.5,-1.4);beam.rotation.set(-.85,0,.25);S.add(beam);
// poster: muted, no text (it competed with every overlay)
M(new THREE.PlaneGeometry(.8,1.05),toon('#ffffff',{map:tex(160,210,(g,w,h)=>{g.fillStyle='#e9c4ae';g.fillRect(0,0,w,h);g.fillStyle='#f0d98c';g.beginPath();g.arc(w*.62,h*.35,26,0,7);g.fill();g.fillStyle='#a9c9b4';g.beginPath();g.moveTo(0,h);g.lineTo(w*.35,h*.5);g.lineTo(w*.6,h*.75);g.lineTo(w*.8,h*.55);g.lineTo(w,h*.8);g.lineTo(w,h);g.fill();g.strokeStyle='#8d6e5c';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);})}),2.1,2.3,-3.15,{o:0});
M(B(2.1,.45,2.7),'#f4efe3',2.9,.28,-1.8);M(B(2.15,.18,2.1),'#ef6b73',2.9,.56,-1.5);M(B(1.3,.22,.55),'#ffffff',2.9,.62,-2.85);M(B(2.3,1.1,.15),'#a8723f',2.9,.75,-3.12);
M(B(.75,.7,.6),'#b97c44',1.3,.35,-2.6);M(B(.6,.05,.04),INK,1.3,.48,-2.29,{o:0});
M(new THREE.CylinderGeometry(.06,.1,.42,16),'#f4efe3',1.48,.9,-2.72);const shade=M(new THREE.ConeGeometry(.26,.3,20,1,true),toon('#ffd23f',{side:THREE.DoubleSide}),1.48,1.18,-2.72,{o:.02});const lampL=new THREE.PointLight(0xffc870,0,4);lampL.position.set(1.48,1.05,-2.5);S.add(lampL);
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
function drawFace({open=1,look=[0,0],wide=1,mouth='smile',browUp=0,squint=0,worry=0,wink=0}={}){
 fg.clearRect(0,0,2048,1024);const ex=124,ey=470,rx=60*wide,ry=76*wide*(1-squint*.3);
 fg.fillStyle='rgba(240,140,140,.42)';for(const s of[-1,1]){fg.beginPath();fg.ellipse(512+s*205,600,48,28,0,0,7);fg.fill();}
 for(const s of[-1,1])eyeArt(fg,512+s*ex,ey,rx,ry,{open:(s>0?1-wink:1)*open*(1-squint*.35),look,squeeze:s>0&&wink>.9});
 fg.strokeStyle=HA;fg.lineCap='round';fg.lineWidth=22;for(const s of[-1,1]){const by=ey-ry-34-browUp*22,tilt=(worry*18-squint*16)*s;fg.beginPath();fg.moveTo(512+s*(ex-50),by+tilt);fg.quadraticCurveTo(512+s*ex,by-12,512+s*(ex+52),by-tilt*.3);fg.stroke();}
 fg.lineWidth=14;fg.strokeStyle=INK;const my=640;
 if(mouth=='smile'){fg.beginPath();fg.arc(512,my-30,46,.18*Math.PI,.82*Math.PI);fg.stroke();}
 else if(mouth=='O'){fg.fillStyle='#7a2e3a';fg.beginPath();fg.ellipse(512,my,30,40,0,0,7);fg.fill();fg.stroke();fg.fillStyle='#e86a7a';fg.beginPath();fg.ellipse(512,my+20,17,11,0,0,7);fg.fill();}
 else if(mouth=='grin'){fg.fillStyle='#7a2e3a';fg.beginPath();fg.moveTo(452,my-18);fg.quadraticCurveTo(512,my+70,572,my-18);fg.closePath();fg.fill();fg.fillStyle='#fff';fg.fillRect(462,my-18,100,16);fg.beginPath();fg.moveTo(452,my-18);fg.quadraticCurveTo(512,my+70,572,my-18);fg.closePath();fg.stroke();}
 else if(mouth=='flat'){fg.beginPath();fg.moveTo(478,my-10);fg.lineTo(546,my-10);fg.stroke();}
 else if(mouth=='sad'){fg.beginPath();fg.arc(512,my+20,40,1.2*Math.PI,1.8*Math.PI);fg.stroke();}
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
function speck(t,t0,t1){if(t<t0||t>=t1)return;const u=cl((t-t0)/(t1-t0)),r=lerp(6,260,Math.pow(u,2.6)),x=W/2+lerp(-760,-10,eo(u)),y=H*.5+lerp(-420,-20,eo(u));
 o.save();o.strokeStyle='rgba(60,138,72,.28)';o.lineCap='round';for(let i=0;i<3;i++){o.lineWidth=r*(.35-i*.09);o.beginPath();o.moveTo(x-(120+i*60)*(.3+u),y-(70+i*35)*(.3+u));o.lineTo(x,y);o.stroke();}
 o.translate(x,y);o.rotate(u*5);o.scale(Math.max(.25,Math.abs(Math.cos(u*9))),1);const w=r,h=r*.47;
 o.fillStyle='#86d886';o.strokeStyle=INK;o.lineWidth=Math.max(2,r*.05);rr(-w/2,-h/2,w,h,r*.04);o.fill();o.stroke();
 o.strokeStyle='#3c8a48';o.lineWidth=Math.max(1,r*.035);o.strokeRect(-w/2+r*.06,-h/2+r*.06,w-r*.12,h-r*.12);
 o.fillStyle='#3c8a48';o.beginPath();o.arc(0,0,h*.3,0,7);o.fill();o.fillStyle='#c8f5c0';o.font=`bold ${Math.max(4,h*.4)}px sans-serif`;o.textAlign='center';o.textBaseline='middle';o.fillText('$',0,h*.02);
 o.fillStyle='#3c8a48';o.font=`bold ${Math.max(3,h*.22)}px sans-serif`;o.fillText('100',-w*.36,-h*.28);o.fillText('100',w*.36,h*.3);o.restore();}
function bgBokeh(t,c1,c2){const g=o.createLinearGradient(0,0,W,H);g.addColorStop(0,c1);g.addColorStop(1,c2);o.fillStyle=g;o.fillRect(0,0,W,H);
 for(let i=0;i<16;i++){o.fillStyle=`rgba(255,250,230,${.08+rnd(i)*.12})`;o.beginPath();o.arc(rnd(i*3)*W+Math.sin(t*.5+i)*20,rnd(i*7)*H,60+rnd(i*5)*140,0,7);o.fill();}}
function miniEye(x,y,s,open,gold){o.save();o.translate(x,y);o.scale(s,s);eyeArt(o,0,0,46,56,{open});if(gold){o.strokeStyle=GOLD;o.lineWidth=10;o.beginPath();o.ellipse(0,0,58,68,0,0,7);o.stroke();}o.restore();}
// ---------- time: words, lines (loaded per episode) ----------
export let TM=null;const WORDS=[];
export async function load(ep){
 TM=await (await fetch(`../episodes/${ep}/timing.json`)).json();
 const ff=new FontFace('L','url(../engine/font.ttf)');await ff.load();document.fonts.add(ff);
 for(const[id,[a,b,tx]]of Object.entries(TM.lines)){const ws=tx.split(/\s+/);if(!TM.words[id]||TM.words[id].length!=ws.length){const d=(b-a)/ws.length;TM.words[id]=ws.map((_,i)=>[i*d,(i+.9)*d]);}const tt=TM.words[id];ws.forEach((w,i)=>WORDS.push({w,a:a+tt[i][0],b:a+tt[i][1],line:id,i}));}
 buildChunks();}
export const ls=id=>TM.lines[id][0],le=id=>TM.lines[id][1];
// time of word i of a line; or of the first word that starts with `w` (string)
export function wt(id,i=0){const tt=TM.words[id],tx=TM.lines[id][2].split(/\s+/);
 if(typeof i=='string'){const nz=x=>x.toLowerCase().replace(/[^a-z0-9$]/g,''),k=tx.findIndex(x=>nz(x).startsWith(nz(i)));if(k<0)throw Error(`word ${i} not in ${id}`);i=k;}
 return TM.lines[id][0]+tt[i][0];}
// ---------- captions: phrase chunks of <= 6 words, broken after punctuation ----------
const CH=[];function buildChunks(){const by={};for(const w of WORDS)(by[w.line]??=[]).push(w);
 for(const[id,ws]of Object.entries(by)){let cur=[];const flush=()=>{if(cur.length)CH.push({line:id,ws:cur});cur=[];};
  ws.forEach((w,i)=>{cur.push(w);const left=ws.length-1-i;if(left==0)return;if((/[,.?!:]$/.test(w.w)&&cur.length>=2&&left>=2)||cur.length>=6&&left>=2)flush();});flush();}}
function captions(t){const c=CH.find((c,k)=>{const nx=CH[k+1];const end=Math.min(nx&&nx.line==c.line?nx.ws[0].a:le(c.line)+.3,nx?nx.ws[0].a:1e9);return t>=c.ws[0].a-.06&&t<end;});if(!c)return;
 const fs=60;o.font=`${fs}px L`;const sp=fs*.3,wd=c.ws.map(w=>o.measureText(w.w).width),tot=wd.reduce((a,b)=>a+b,0)+sp*(c.ws.length-1);let x=W/2-tot/2;
 c.ws.forEach((w,i)=>{const nx=i+1<c.ws.length?c.ws[i+1].a:w.b+.25,on=t>=w.a&&t<nx;txt(w.w,x+wd[i]/2,992,fs,on?GOLD:'#fff',{sw:12});x+=wd[i]+sp;});}
// ---------- chapter tag (intro slam that settles into the corner pill) ----------
function chapterTag(t,chs){let c=null;for(const x of chs)if(t>=x.at)c=x;if(!c||c.hide)return;const u=c.intro===false?9:t-c.at;
 const lab=c.tag;o.font='44px L';const tw=o.measureText(lab).width,pw=tw+120;
 const k=u<.9?0:eo((u-.9)/.35);// 0 = big centre, 1 = corner
 if(u<1.1){const a=eo(u/.15)*cl((1.25-u)/.35);o.save();o.globalAlpha=a;o.fillStyle='rgba(18,13,24,.45)';o.fillRect(0,0,W,H);o.fillStyle='rgba(18,13,24,.85)';o.fillRect(0,H/2-130,W,260);o.restore();}
 const cx=lerp(W/2,36+pw/2,k),cy=lerp(H/2,73,k),s=lerp(1.9,1,k)*(u<.15?lerp(1.6,1,eo(u/.15)):1);
 o.save();o.translate(cx,cy);o.scale(s,s);rr(-pw/2,-41,pw,82,41);o.fillStyle='rgba(18,13,24,.82)';o.fill();
 const ix=-pw/2+46;o.strokeStyle=GOLD;o.lineWidth=6;o.beginPath();o.arc(ix,0,21,0,7);o.stroke();o.beginPath();o.moveTo(ix,0);o.lineTo(ix,-12);o.moveTo(ix,0);o.lineTo(ix+10,5);o.stroke();
 o.font='44px L';o.textAlign='left';o.textBaseline='middle';o.fillStyle='#fff';o.fillText(lab,ix+36,3);o.restore();}
// ---------- viewer HUD: what YOU would have made (15 blinks/min of video time) ----------
export const vBlinks=t=>Math.floor(t*15/60);
function hud(t,t0,t1){if(t<t0||t>=t1)return;const a=eo((t-t0)/.4),n=vBlinks(t),since=t-n*4;
 const lab="YOU'D HAVE",val=money(n*100);o.save();o.globalAlpha=a;o.translate(W-36,73);
 o.font='34px L';const w1=o.measureText(lab).width;o.font='50px L';const w2=o.measureText(val).width+16,pw=w1+w2+176;
 rr(-pw,-41,pw,82,41);o.fillStyle='rgba(18,13,24,.82)';o.fill();const pk=1+.25*Math.exp(-since*8);
 o.save();o.translate(-pw+50,0);o.scale(pk,pk*.9);eyeArt(o,0,0,24,26,{open:blinkAt(since,[0.08],.07)});o.restore();
 o.font='34px L';o.textAlign='left';o.textBaseline='middle';o.fillStyle='#d9cfe6';o.fillText(lab,-pw+88,3);
 o.save();o.translate(-pw+112+w1+w2/2,2);o.scale(pk,pk);txt(val,0,0,50,CASH,{sw:9,shadow:false});o.restore();o.restore();}
// ---------- events attached to a shot: stamps, sfx words, shakes, flashes ----------
const CUES=[];export const cue=(t,n,g=1,r=1,pan=0)=>CUES.push([+t.toFixed(3),n,g,r,+pan.toFixed(2)]);// pan -1 (left) .. 1 (right)
const SHAKES=[],FLASH=[];
export function shake(t,amp=20){SHAKES.push([t,amp]);}export function flashAt(t,m=.5,d=.2){FLASH.push([t,d,m]);}
function shakeXY(t){let a=0;for(const[t0,amp]of SHAKES){const u=t-t0;if(u>=0&&u<.4)a=Math.max(a,amp*(1-u/.4));}return[(rnd(Math.floor(t*30))-.5)*2*a,(rnd(Math.floor(t*30)+.5)-.5)*2*a];}
function flash(t){let a=0;for(const[t0,d,m]of FLASH){const u=t-t0;if(u>=0&&u<d)a=Math.max(a,m*(1-u/d));}if(a){o.fillStyle=`rgba(255,255,255,${a})`;o.fillRect(0,0,W,H);}}
// ev: {at, stamp:'TEXT'|word:'TEXT', x,y,size,fill,rot,hold, sfx:'kaching'|name, g, shake, flash}
function regEv(e){if(e.sfx)for(const n of[].concat(e.sfx))cue(e.at+(e.sfxOff||0),n,e.g??1,e.r??1);if(e.shake)shake(e.at,e.shake);if(e.flash)flashAt(e.at,e.flash);}
function drawEv(t,e){if(e.stamp)stamp(e.stamp,e.x??W/2,e.y??H*.2,e.size??150,e.at,t,{fill:e.fill??GOLD,rot:e.rot??-.05,hold:e.hold??99});
 if(e.word)sfxWord(e.word,e.x??W*.8,e.y??H*.22,e.size??120,e.at,t,{fill:e.fill??'#fff',rot:e.rot??.12,life:e.life??.8});}
// ---------- 2D icons (all drawn at the origin, ~200 px) ----------
export const ICON={
 coffee(){o.fillStyle='#fff';o.strokeStyle=INK;o.lineWidth=12;rr(-70,-60,140,150,20);o.fill();o.stroke();o.beginPath();o.arc(80,15,35,-1.3,1.3);o.stroke();o.fillStyle='#7a4a2a';rr(-58,-48,116,30,10);o.fill();
  o.strokeStyle='rgba(255,255,255,.8)';o.lineWidth=10;for(const x of[-30,0,30]){o.beginPath();o.moveTo(x,-80);o.quadraticCurveTo(x+18,-105,x,-130);o.stroke();}},
 shower(){o.strokeStyle=INK;o.lineWidth=14;o.beginPath();o.moveTo(-90,-120);o.lineTo(-90,-60);o.quadraticCurveTo(-90,-110,-20,-110);o.stroke();o.fillStyle='#c9d4e6';o.beginPath();o.moveTo(-50,-90);o.lineTo(50,-90);o.lineTo(30,-60);o.lineTo(-30,-60);o.closePath();o.fill();o.stroke();
  o.fillStyle='#7fc6ff';for(let i=0;i<9;i++){const x=-30+(i%3)*30+(i>5?6:0),y=-20+Math.floor(i/3)*45;o.beginPath();o.ellipse(x,y,7,14,0,0,7);o.fill();}},
 onion(){o.fillStyle='#e8c7e8';o.strokeStyle=INK;o.lineWidth=12;o.beginPath();o.moveTo(0,-110);o.quadraticCurveTo(110,-10,60,70);o.quadraticCurveTo(0,110,-60,70);o.quadraticCurveTo(-110,-10,0,-110);o.fill();o.stroke();
  o.strokeStyle='#b78ab7';o.lineWidth=7;for(const s of[-1,1]){o.beginPath();o.moveTo(0,-95);o.quadraticCurveTo(s*55,-10,s*25,80);o.stroke();}o.strokeStyle='#5aa35a';o.lineWidth=10;o.beginPath();o.moveTo(0,-110);o.lineTo(-10,-140);o.stroke();},
 fan(t=0){o.strokeStyle=INK;o.lineWidth=12;o.fillStyle='#9fd8cf';o.beginPath();o.moveTo(0,40);o.lineTo(0,120);o.stroke();rr(-60,110,120,24,12);o.fill();o.stroke();
  o.save();o.rotate(t*14);for(let i=0;i<3;i++){o.rotate(Math.PI*2/3);o.beginPath();o.ellipse(0,-45,26,48,0,0,7);o.fillStyle='#fff';o.fill();o.stroke();}o.restore();o.beginPath();o.arc(0,0,100,0,7);o.stroke();o.fillStyle=INK;o.beginPath();o.arc(0,0,14,0,7);o.fill();},
 flower(t=0){o.strokeStyle='#4f9a4f';o.lineWidth=14;o.beginPath();o.moveTo(0,0);o.quadraticCurveTo(20,70,0,130);o.stroke();o.fillStyle='#ffd23f';o.strokeStyle=INK;o.lineWidth=10;
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2;o.beginPath();o.ellipse(Math.cos(a)*48,Math.sin(a)*48-20,30,22,a,0,7);o.fill();o.stroke();}o.fillStyle='#b0602a';o.beginPath();o.arc(0,-20,30,0,7);o.fill();o.stroke();
  o.fillStyle='#ffe98a';for(let i=0;i<12;i++){const a=rnd(i)*7,r=90+((t*60+i*20)%90);o.beginPath();o.arc(Math.cos(a)*r,Math.sin(a)*r-20,7,0,7);o.fill();}},
 house(c='#ef6b73'){o.strokeStyle=INK;o.lineWidth=12;o.fillStyle='#fff3df';rr(-90,-20,180,130,8);o.fill();o.stroke();o.fillStyle=c;o.beginPath();o.moveTo(-115,-10);o.lineTo(0,-115);o.lineTo(115,-10);o.closePath();o.fill();o.stroke();
  o.fillStyle='#8fcfc4';rr(-60,10,45,40,6);o.fill();o.stroke();o.fillStyle='#b97c44';rr(15,30,45,80,6);o.fill();o.stroke();},
 bubble(){o.fillStyle='#fff';o.strokeStyle=INK;o.lineWidth=12;o.beginPath();o.ellipse(0,-20,120,85,0,0,7);o.fill();o.stroke();o.beginPath();o.moveTo(-50,55);o.lineTo(-80,110);o.lineTo(-5,62);o.fillStyle='#fff';o.fill();o.stroke();
  o.fillStyle=INK;for(const x of[-45,0,45]){o.beginPath();o.arc(x,-20,13,0,7);o.fill();}},
 book(){o.strokeStyle=INK;o.lineWidth=12;o.fillStyle='#fff';for(const s of[-1,1]){o.beginPath();o.moveTo(0,-60);o.quadraticCurveTo(s*60,-85,s*120,-65);o.lineTo(s*120,75);o.quadraticCurveTo(s*60,55,0,80);o.closePath();o.fill();o.stroke();}
  o.strokeStyle='#bba';o.lineWidth=6;for(const s of[-1,1])for(let k=0;k<4;k++){o.beginPath();o.moveTo(s*20,-35+k*28);o.lineTo(s*100,-45+k*28);o.stroke();}},
 moon(){o.fillStyle='#fff0b3';o.strokeStyle=INK;o.lineWidth=12;o.beginPath();o.arc(0,0,100,0,7);o.fill();o.stroke();o.fillStyle='#1d2340';o.beginPath();o.arc(45,-35,85,0,7);o.fill();},
 sunset(){o.fillStyle='#ffb35c';o.beginPath();o.arc(0,30,90,Math.PI,0);o.fill();o.strokeStyle=INK;o.lineWidth=12;o.stroke();o.beginPath();o.moveTo(-140,30);o.lineTo(140,30);o.stroke();o.strokeStyle='#ffb35c';o.lineWidth=10;for(let i=0;i<5;i++){const a=Math.PI+(i+.5)/5*Math.PI;o.beginPath();o.moveTo(Math.cos(a)*110,30+Math.sin(a)*110);o.lineTo(Math.cos(a)*140,30+Math.sin(a)*140);o.stroke();}},
 dinner(){o.fillStyle='#fff';o.strokeStyle=INK;o.lineWidth=12;o.beginPath();o.ellipse(0,20,120,60,0,0,7);o.fill();o.stroke();o.fillStyle='#f4a52b';o.beginPath();o.ellipse(-20,10,45,25,0,0,7);o.fill();o.fillStyle='#5fb562';o.beginPath();o.ellipse(40,15,30,18,0,0,7);o.fill();
  o.lineWidth=10;o.beginPath();o.moveTo(-150,-40);o.lineTo(-150,70);o.moveTo(150,-40);o.lineTo(150,70);o.stroke();},
 phone(){o.fillStyle='#1c1a24';o.strokeStyle=INK;o.lineWidth=10;rr(-60,-110,120,220,22);o.fill();o.stroke();o.fillStyle='#3a4670';rr(-48,-95,96,180,12);o.fill();o.fillStyle=CASH;o.font='bold 40px sans-serif';o.textAlign='center';o.textBaseline='middle';o.fillText('$',0,0);},
 tv(){o.fillStyle='#1c1a24';o.strokeStyle=INK;o.lineWidth=12;rr(-130,-85,260,170,16);o.fill();o.stroke();o.fillStyle='#e45b5b';rr(-110,-65,220,130,8);o.fill();o.fillStyle='#fff';o.font='bold 38px sans-serif';o.textAlign='center';o.textBaseline='middle';o.fillText('NEWS',0,0);},
 eye(open=1){eyeArt(o,0,0,100,110,{open});},
 jet(){o.fillStyle='#e8eef6';o.strokeStyle=INK;o.lineWidth=12;o.beginPath();o.ellipse(0,0,140,32,0,0,7);o.fill();o.stroke();o.beginPath();o.moveTo(-10,0);o.lineTo(-60,-90);o.lineTo(-20,-90);o.lineTo(40,0);o.closePath();o.fill();o.stroke();
  o.beginPath();o.moveTo(-110,-5);o.lineTo(-140,-60);o.lineTo(-115,-60);o.lineTo(-80,-5);o.closePath();o.fill();o.stroke();o.fillStyle='#8fcfc4';for(let i=0;i<5;i++){o.beginPath();o.arc(70-i*28,-6,8,0,7);o.fill();}},
};
export function icon(name,x,y,s=1,arg){o.save();o.translate(x,y);o.scale(s,s);ICON[name](arg);o.restore();}
// pop-in scale for something that appears at t0
export const pop=(t,t0,d=.22)=>t<t0?0:back((t-t0)/d);
// ---------- backgrounds ----------
export function bgFlat(c1,c2=c1){const g=o.createLinearGradient(0,0,W,H);g.addColorStop(0,c1);g.addColorStop(1,c2);o.fillStyle=g;o.fillRect(0,0,W,H);}
export function bgDots(c='#fff3df',d='#f0d9b8'){o.fillStyle=c;o.fillRect(0,0,W,H);o.fillStyle=d;for(let x=30;x<W;x+=60)for(let y=30;y<H;y+=60){o.beginPath();o.arc(x,y,4,0,7);o.fill();}}
export function bgRays(t,c1,c2){o.fillStyle=c1;o.fillRect(0,0,W,H);o.save();o.translate(W/2,H/2);o.rotate(t*.08);o.fillStyle=c2;for(let i=0;i<16;i++){o.rotate(Math.PI/8);o.beginPath();o.moveTo(0,0);o.lineTo(1400,-140);o.lineTo(1400,140);o.closePath();o.fill();}o.restore();}
// ---------- 3D: night, props, poses, cameras ----------
const C3=c=>new THREE.Color(c);
function night(k){hemi.intensity=lerp(1.7,1.05,k);hemi.color.copy(C3('#fff1dd').lerp(C3('#7d8fd6'),k));sun.intensity=lerp(2.4,.45,k);
 S.background=C3('#f3cfa8').lerp(C3('#1d2340'),k);glassM.color=C3('#fff4c9').lerp(C3('#2b3a78'),k);window.__beam.visible=k<.5;lampL.intensity=k*5;}
const fan=new THREE.Group();S.add(fan);fan.position.set(-.8,0,.85);fan.rotation.y=1.6;
M(new THREE.CylinderGeometry(.04,.04,1.5,10),'#f4efe3',0,.75,0,{p:fan,o:.015});M(new THREE.CylinderGeometry(.25,.28,.06,20),'#9fd8cf',0,.03,0,{p:fan,o:.015});
const fanHead=new THREE.Group();fanHead.position.y=1.55;fan.add(fanHead);M(new THREE.TorusGeometry(.32,.02,8,40),'#f4efe3',0,0,0,{p:fanHead,o:.01});
const blades=new THREE.Group();fanHead.add(blades);for(let i=0;i<3;i++){const b=M(new THREE.SphereGeometry(.14,14,8),'#ffffff',0,.15,0,{p:blades,o:.012});b.scale.set(.75,1.3,.18);const g=new THREE.Group();g.rotation.z=i*2.094;g.add(b);blades.add(g);}
M(new THREE.SphereGeometry(.06,10,8),'#9fd8cf',0,0,.02,{p:fanHead,o:.01});
const mugs=[];for(let i=0;i<12;i++){const g=new THREE.Group();g.position.set(-.55-((i*.23)%1.2),0,.45+Math.floor(i/5)*.22+(rnd(i)-.5)*.1);M(new THREE.CylinderGeometry(.07,.06,.15,14),i%2?'#ffffff':'#ef6b73',0,.075,0,{p:g,o:.012});S.add(g);mugs.push(g);}
const blanket=M(B(1.0,.12,1.5),'#7fb0e8',2.9,.72,-1.15);
export const HERO={hero,head,arms,handPhone,phoneGlow};
export const CAM={wide:[[0,1.7,5.6],[0,1.15,0],40],med:[[.6,1.55,3.2],[0,1.4,0],36],close:[[.35,1.66,1.95],[0,1.6,0],34],xclose:[[.15,1.7,1.35],[0,1.68,0],32],low:[[.9,.65,2.6],[0,1.45,0],44],
 side:[[2.6,1.5,2.2],[0,1.4,0],36],bed:[[1.6,2.3,.9],[2.9,.75,-1.7],42],fan:[[1.4,1.6,2.9],[-.25,1.45,0],40]};
const lp=(a,b,k)=>a.map((x,i)=>Array.isArray(x)?lp(x,b[i],k):lerp(x,b[i],k));
// pose(name,u): sets arms / head / body
function pose(p,u){const[A,B2]=arms;hero.position.set(0,0,0);hero.rotation.set(0,0,0);head.rotation.set(0,0,0);A.rotation.set(0,0,-.12);B2.rotation.set(0,0,.12);handPhone.visible=false;
 const br=Math.sin(u*2.2)*.012;hero.position.y=br;
 if(p=='phone'){handPhone.visible=true;B2.rotation.set(-1.15,0,.35);handPhone.rotation.set(-.35,0,0);head.rotation.x=.3;}
 if(p=='phoneUp'){handPhone.visible=true;B2.rotation.set(-1.15,0,.35);handPhone.rotation.set(-.35,0,0);}
 if(p=='cheer'){const a=ease(u/.5);A.rotation.z=-.12-a*2.3;B2.rotation.z=.12+a*2.3;hero.position.y=a*Math.abs(Math.sin(u*7))*.1;}
 if(p=='talk'){A.rotation.set(-.6+Math.sin(u*5)*.25,0,-.3);B2.rotation.set(-.4+Math.sin(u*4+1)*.3,0,.4);head.rotation.z=Math.sin(u*3)*.06;}
 if(p=='shrug'){const a=ease(u/.35);A.rotation.set(-.3*a,0,-.12-a*.9);B2.rotation.set(-.3*a,0,.12+a*.9);head.rotation.z=.1*a;hero.position.y+=.03*a;}
 if(p=='tired'){head.rotation.x=.35+Math.sin(u*1.3)*.05;head.rotation.z=Math.sin(u*.9)*.08;A.rotation.z=-.05;B2.rotation.z=.05;hero.rotation.z=Math.sin(u*1.1)*.03;}
 if(p=='shake'){head.rotation.z=Math.sin(u*28)*.05;hero.rotation.y=Math.sin(u*17)*.06;}
 if(p=='rub'){A.rotation.set(-2.55,0,.5);head.rotation.x=.15;head.rotation.z=Math.sin(u*9)*.04;}
 if(p=='think'){B2.rotation.set(-2.0,0,-.35);head.rotation.z=-.12;head.rotation.y=.15;}
 if(p=='sleep'){hero.position.set(2.9,.68,-.5);hero.rotation.x=-Math.PI/2;}
 if(p=='point'){B2.rotation.set(-1.4,0,.1);}}
const MOUTH={talk:u=>Math.sin(u*17)>-.1?'O':'smile'};
// T.hero({pose, face:(t,u)=>({...}), cam:'med' | {from,to} | (u,d)=>[pos,look,fov], cash:{t0,dur,zmax}, night, fan, mugs, bed})
function hero3D(p){return(t,u,d)=>{bills.count=0;piles.count=0;
 pose(p.pose??'idle',u);night(typeof p.night=='function'?p.night(t,u,d):(p.night??0));
 fan.visible=!!p.fan;blades.rotation.z=t*22;mugs.forEach((m,i)=>m.visible=i<(typeof p.mugs=='function'?p.mugs(t,u):(p.mugs??0)));blanket.visible=p.pose=='sleep';
 if(p.cash)cash(Math.max(0,t-p.cash.t0),p.cash.dur??2.4,p.cash.zmax??1.9);
 const f=typeof p.face=='function'?p.face(t,u,d):(p.face??{});if(typeof f.mouth=='string'&&MOUTH[f.mouth])f.mouth=MOUTH[f.mouth](u);drawFace(f);
 let c=p.cam??'med';if(typeof c=='function')c=c(u,d);else if(typeof c=='string')c=CAM[c];else c=lp(CAM[c.from]??c.from,CAM[c.to]??c.to,ease(u/(c.dur??d)));
 const dr=p.still?0:1;shoot([c[0][0]+Math.sin(u*.7)*.04*dr,c[0][1]+Math.sin(u*.9)*.02*dr,c[0][2]],c[1],c[2]);
 R.render(S,cam);o.drawImage(R.domElement,0,0);if(p.blur){o.save();o.filter=`blur(${p.blur(t,u)}px)`;o.drawImage(out,0,0);o.restore();}}}
// ---------- 2D templates ----------
function bigEye(t,{open=1,pupil=1,look=[0,0],zoom=1,wet=0,squeeze=false,cloudy=0,red=0}){
 const g=o.createRadialGradient(W/2,H*.5,100,W/2,H/2,1250);g.addColorStop(0,'#ffe0cb');g.addColorStop(1,'#e8ab8d');o.fillStyle=g;o.fillRect(0,0,W,H);
 o.save();o.translate(W/2,H*.53);o.scale(zoom,zoom);
 o.fillStyle='rgba(240,140,140,.35)';o.beginPath();o.ellipse(600,380,260,140,0,0,7);o.fill();
 o.strokeStyle=HA;o.lineCap='round';o.lineWidth=90;o.beginPath();o.moveTo(-420,-500);o.quadraticCurveTo(0,-600+(1-open)*50,440,-500);o.stroke();
 eyeArt(o,0,-40,400,430,{open,look,pupil,squeeze});
 if(red&&open>.15){o.save();o.beginPath();o.ellipse(0,-40,400,430,0,0,7);o.clip();o.strokeStyle=`rgba(220,60,60,${.55*red})`;o.lineWidth=7;for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.2,r0=395;o.beginPath();o.moveTo(Math.cos(a)*r0,-40+Math.sin(a)*r0*1.07);o.quadraticCurveTo(Math.cos(a+.15)*330,-40+Math.sin(a+.15)*340,Math.cos(a+.05)*290,-40+Math.sin(a+.05)*300);o.stroke();}o.restore();}
 if(cloudy&&open>.15){const ix=look[0]*120,iy=-40+look[1]*95+34;o.save();o.globalAlpha=cloudy*cl(open);const cg=o.createRadialGradient(ix,iy,10,ix,iy,272);cg.addColorStop(0,'rgba(235,238,240,.97)');cg.addColorStop(1,'rgba(205,212,218,.8)');o.fillStyle=cg;o.beginPath();o.arc(ix,iy,272,0,7);o.fill();o.restore();}
 if(wet){o.fillStyle=`rgba(140,205,255,${.5*wet})`;o.beginPath();o.ellipse(0,380,360,50,0,0,7);o.fill();
  if(wet>.4){const ty=120+(wet-.4)*260,tx=470;o.fillStyle='rgba(150,210,255,.95)';o.strokeStyle=INK;o.lineWidth=10;o.beginPath();o.moveTo(tx,ty-70);o.quadraticCurveTo(tx+65,ty+25,tx,ty+55);o.quadraticCurveTo(tx-65,ty+25,tx,ty-70);o.fill();o.stroke();}}
 o.restore();}
const val=(v,t,u,d)=>typeof v=='function'?v(t,u,d):v;
export const T={
 hero:hero3D,
 // eye XCU: blinks:[times], zoom:[a,b], plus any bigEye option (value or fn(t,u,d)); speck:[t0,t1]
 eye:p=>(t,u,d)=>{const z=p.zoom??[1.05,1];bigEye(t,{open:p.open?p.open(t,u,d):blinkAt(t,p.blinks??[],p.bd??.08),zoom:lerp(z[0],z[1],ease(u/d)),look:val(p.look,t,u,d)??[.04,0],
  pupil:val(p.pupil,t,u,d)??1,wet:val(p.wet,t,u,d)??0,squeeze:val(p.squeeze,t,u,d)??false,cloudy:val(p.cloudy,t,u,d)??0,red:val(p.red,t,u,d)??0});if(p.speck)speck(t,p.speck[0],p.speck[1]);
  if(p.blur){const b=p.blur(t,u,d);if(b>.3){o.save();o.filter=`blur(${b}px)`;o.drawImage(out,0,0);o.restore();}}},
 // phone held up: notifs [{at,title,body,color,amount}] stack newest on top; clock text
 phone:p=>(t,u,d)=>{bgBokeh(t,p.c1??'#9fd8cf',p.c2??'#f6c79e');o.save();o.translate(W/2,H*.58+(1-eo(u/.25))*800);o.rotate(-.05+.012*Math.sin(u*2));const z=lerp(1.12,1.22,ease(u/d));o.scale(z,z);
  o.fillStyle=HO;o.strokeStyle=INK;o.lineWidth=10;rr(-420,330,260,260,30);o.fill();o.stroke();o.fillStyle=SK;for(const[x,y]of[[-250,-40],[-262,70],[-252,180]]){rr(x-40,y-34,120,68,34);o.fill();o.stroke();}
  rr(-230,-430,460,860,64);o.fillStyle='#1c1a24';o.fill();o.lineWidth=12;o.stroke();const sg=o.createLinearGradient(0,-400,0,400);sg.addColorStop(0,p.screen??'#323a5c');sg.addColorStop(1,'#1a1c2c');o.fillStyle=sg;rr(-206,-406,412,812,46);o.fill();
  o.fillStyle='rgba(255,255,255,.85)';o.font='bold 96px sans-serif';o.textAlign='center';o.textBaseline='middle';o.fillText(p.clock??'7:05',0,-300);
  const ns=(p.notifs??[]).filter(n=>t>=n.at);ns.slice().reverse().forEach((n,i)=>{const k=eo((t-n.at)/.2);const y=-190+i*250-(1-k)*60;if(y>260)return;o.save();o.globalAlpha=k;o.translate(0,y);
   rr(-196,0,392,230,32);o.fillStyle=n.bg??'rgba(255,255,255,.97)';o.fill();if(n.ring){o.strokeStyle=n.ring;o.lineWidth=8;o.stroke();}
   o.fillStyle=GOLD;o.beginPath();o.arc(-140,58,34,0,7);o.fill();o.fillStyle='#fff';o.beginPath();o.ellipse(-140,58,22,13,0,0,7);o.fill();o.fillStyle=INK;o.beginPath();o.arc(-140,58,7,0,7);o.fill();
   o.textAlign='left';o.fillStyle='#1c1a24';o.font='bold 30px sans-serif';o.fillText(n.title??'BLINK BANK',-92,58);
   o.save();o.translate(0,150);const pk=lerp(1.3,1,eo((t-n.at-.05)/.15));o.scale(pk,pk);o.textAlign='center';o.fillStyle=n.color??'#1fa84a';o.font=`bold ${n.fs??74}px sans-serif`;o.fillText(n.body??'+$100.00',0,0);o.restore();o.restore();});
  o.restore();},
 // big centre text slams: lines [{text,at,size,color,y}] on rays / flat bg
 card:p=>(t,u,d)=>{if(p.rays)bgRays(t,p.c1??'#2b1f3a',p.c2??'#33264a');else bgFlat(p.c1??'#2b1f3a',p.c2??p.c1??'#1d1528');if(p.lines0)p.lines0(t,u,d);
  o.save();o.translate(W/2,H/2);const z=1+u*.012;o.scale(z,z);o.translate(-W/2,-H/2);
  for(const L of p.lines){if(t<L.at)continue;const k=lerp(L.from??1.8,1,eo((t-L.at)/.14));o.save();o.translate(L.x??W/2,L.y??H/2);o.rotate(L.rot??0);o.scale(k,k);o.globalAlpha=cl((t-L.at)/.05);txt(L.text,0,0,L.size??150,L.color??GOLD,{sw:(L.size??150)*.15});o.restore();}
  o.restore();if(p.after)p.after(t,u,d);},
 // horizontal bars: items [{label,icon,v,at,color}], max
 bars:p=>(t,u,d)=>{bgDots();txt(p.title,W/2,150,84,INK,{stroke:'#fff',sw:14,shadow:false});const n=p.items.length,y0=350,gap=220;
  p.items.forEach((it,i)=>{const y=y0+i*gap,on=t>=it.at,k=on?eo((t-it.at)/.6):0;o.save();o.globalAlpha=on?1:.45;
   icon(it.icon,240,y,.8*(on?pop(t,it.at):1));txt(it.label,400,y,70,INK,{align:'left',stroke:'#fff',sw:12,shadow:false});
   if(!on){o.restore();return;}const bw=(W-1000)*it.v/p.max*k;rr(880,y-60,Math.max(20,bw),120,60);o.fillStyle=it.color??CASH;o.fill();o.lineWidth=8;o.strokeStyle=INK;o.stroke();
   txt((it.v*k).toFixed(it.dec??0).replace('.0','')+(p.unit??''),880+Math.max(20,bw)+30,y,70,it.color??CASH,{align:'left',sw:11});o.restore();});if(p.after)p.after(t,u,d);},
 // paper letter: head, body lines (appear at times), stamp
 letter:p=>(t,u,d)=>{bgFlat(p.c1??'#c99b6b',p.c2??'#a87b4f');o.save();o.translate(W/2,H/2-40+(1-eo(u/.3))*700);o.rotate(-.03);const z=lerp(.82,.87,ease(u/d));o.scale(z,z);
  o.fillStyle='rgba(0,0,0,.25)';rr(-480,-460,980,940,16);o.fill();o.fillStyle='#fffdf6';o.strokeStyle=INK;o.lineWidth=8;rr(-500,-480,980,940,16);o.fill();o.stroke();
  o.fillStyle=p.band??'#3d4a7a';o.fillRect(-496,-476,972,110);txt(p.head,0,-420,60,'#fff',{sw:0,shadow:false});
  (p.body??[]).forEach((b,i)=>{if(t<(b.at??0))return;o.globalAlpha=eo((t-(b.at??0))/.2);txt(b.text,b.x??-430,-260+i*(b.gap??95),b.size??62,b.color??INK,{align:b.align??'left',sw:0,shadow:false});o.globalAlpha=1;});
  o.restore();if(p.after)p.after(t,u,d);},
 // montage tiles: items [{icon,label,at,c}], cols
 tiles:p=>(t,u,d)=>{bgDots(p.c1??'#fff3df',p.c2??'#f0d9b8');const n=p.items.length,cols=p.cols??n,tw=Math.min(560,(W-200)/cols),rows=Math.ceil(n/cols);
  p.items.forEach((it,i)=>{const k=pop(t,it.at);if(!k)return;const c=i%cols,r=Math.floor(i/cols),x=W/2+(c-(cols-1)/2)*(tw+30),y=H*.46+(r-(rows-1)/2)*330;
   o.save();o.translate(x,y);o.scale(k,k);o.rotate((rnd(i)-.5)*.08);rr(-tw/2,-190,tw,380,34);o.fillStyle=it.c??'#fff';o.fill();o.lineWidth=10;o.strokeStyle=INK;o.stroke();
   o.save();o.translate(0,-20+Math.sin(t*3+i)*6);o.scale(1,1);ICON[it.icon](t);o.restore();if(it.label)txt(it.label,0,140,Math.min(54,(tw-60)/(it.label.length*.64)),INK,{stroke:'#fff',sw:10,shadow:false});
   if(it.x){o.strokeStyle='#e45b5b';o.lineWidth=18;o.beginPath();o.moveTo(-tw/2+40,-150);o.lineTo(tw/2-40,150);o.stroke();}o.restore();});if(p.after)p.after(t,u,d);},
 // gauge: v(t) in 0..1, zones
 gauge:p=>(t,u,d)=>{bgDots('#f3ecff','#e2d6f5');txt(p.title,W/2,110,80,INK,{stroke:'#fff',sw:14,shadow:false});const cx=W/2,cy=790,r=430;
  const zs=p.zones??[['#e45b5b',0,.25],['#4fd16b',.25,.6],['#e45b5b',.6,1]];o.lineWidth=110;for(const[c,a,b]of zs){o.strokeStyle=c;o.beginPath();o.arc(cx,cy,r,Math.PI+a*Math.PI,Math.PI+b*Math.PI);o.stroke();}
  o.lineWidth=10;o.strokeStyle=INK;o.beginPath();o.arc(cx,cy,r+55,Math.PI,0);o.stroke();o.beginPath();o.arc(cx,cy,r-55,Math.PI,0);o.stroke();
  (p.labels??[]).forEach(([s,a,at])=>{if(t<(at??0))return;const an=Math.PI+a*Math.PI;txt(s,cx+Math.cos(an)*(r+150),cy+Math.sin(an)*(r+100),50,INK,{stroke:'#fff',sw:10,shadow:false});});
  const v=val(p.v,t,u,d),an=Math.PI+v*Math.PI;o.save();o.translate(cx,cy);o.rotate(an);o.fillStyle=INK;o.beginPath();o.moveTo(0,-22);o.lineTo(r-40,0);o.lineTo(0,22);o.closePath();o.fill();o.restore();o.fillStyle=INK;o.beginPath();o.arc(cx,cy,44,0,7);o.fill();if(p.after)p.after(t,u,d);},
 // stacked equation rows on dark bg: rows [{text,at,size,color}]; result last
 math:p=>(t,u,d)=>{bgFlat('#1d2340','#2b1f3a');speedLines(t,W/2,H/2,.05,30);const rows=p.rows,y0=H/2-(rows.length-1)*p.gap/2;
  rows.forEach((r,i)=>{if(t<r.at)return;const k=lerp(1.5,1,eo((t-r.at)/.15));o.save();o.translate(W/2,(r.y??(y0+i*p.gap)));o.scale(k,k);o.globalAlpha=cl((t-r.at)/.06);txt(r.text,0,0,r.size??80,r.color??'#fff',{sw:(r.size??80)*.14});o.restore();});if(p.after)p.after(t,u,d);},
 // row of houses / items appearing: items [{icon,at,label,arg}]
 row:p=>(t,u,d)=>{bgFlat(p.c1??'#bfe6f5',p.c2??'#f6e3c4');if(p.ground!==false){o.fillStyle='#8fc77e';o.fillRect(0,H*.7,W,H*.3);}const n=p.items.length;
  p.items.forEach((it,i)=>{const k=pop(t,it.at,.3);if(!k)return;const x=W/2+(i-(n-1)/2)*(p.gap??520);o.save();o.translate(x,H*.6);o.scale(k*(p.s??1.6),k*(p.s??1.6));ICON[it.icon](it.arg);o.restore();if(it.label)txt(it.label,x,H*.6+(p.ly??250),56,'#fff',{sw:12});});if(p.after)p.after(t,u,d);},
 // grid of small eyes; each eye: cloudy -> clear at clearAt(i), blinking after
 eyes:p=>(t,u,d)=>{bgFlat(p.c1??'#fff3df',p.c2??'#ffe2c2');const cols=p.cols,rows=p.rows,sx=W/(cols+1),sy=(H-220)/(rows+1),s=p.s??1;
  for(let i=0;i<cols*rows;i++){const c=i%cols,r=Math.floor(i/cols),x=sx*(c+1)+(r%2?sx*.25:0)-sx*.12,y=120+sy*(r+1);const ca=p.clearAt(i),cl0=t<ca?1:1-eo((t-ca)/.4);
   const app=p.appear?pop(t,p.appear(i),.25):1;if(!app)continue;const op=blinkAt(t,[ca-.05,ca+1.6+rnd(i)*3,ca+5+rnd(i*3)*3],.07);
   o.save();o.translate(x,y);o.scale(s*app,s*app);eyeArt(o,0,0,46,56,{open:op});if(cl0>.02&&op>.15){o.globalAlpha=cl0*op;o.fillStyle='rgba(222,228,232,.95)';o.beginPath();o.arc(0,6,31,0,7);o.fill();}o.restore();}if(p.after)p.after(t,u,d);},
 title:p=>(t,u,d)=>{o.fillStyle=p.bg??'#120d18';o.fillRect(0,0,W,H);speedLines(t,W/2,H/2,.08,40);o.save();o.translate(W/2,H/2);o.scale(1+u*.04,1+u*.04);
  p.lines.forEach(([w,y,sz,f,dl])=>{const v=u-dl;if(v<0)return;const k=lerp(1.7,1,eo(v/.14));o.save();o.translate(0,y);o.scale(k,k);o.globalAlpha=cl(v/.06);txt(w,0,0,sz,f,{sw:sz*.15});o.restore();});o.restore();if(p.after)p.after(t,u,d);},
 // custom draw
 draw:f=>f,
};
// ---------- the film: shots [{at, f, ev:[], cut:'whoosh'|false, vig}] ----------
export function film({shots,chapters,hud:hd,end,music=[]}){
 shots.sort((a,b)=>a.at-b.at);shots.forEach((s,i)=>{s.end=i+1<shots.length?shots[i+1].at:end;(s.ev??[]).forEach(regEv);if(i&&s.cut!==false)cue(s.at-.07,s.cut??'whoosh',s.cutG??.14,1.15);});
 window.render=t=>{let i=0;while(i+1<shots.length&&t>=shots[i+1].at)i++;const s=shots[i],u=t-s.at,d=s.end-s.at;const[sx,sy]=shakeXY(t);
  o.setTransform(1,0,0,1,0,0);o.filter='none';o.globalAlpha=1;o.fillStyle='#000';o.fillRect(0,0,W,H);if(sx||sy){o.translate(W/2+sx,H/2+sy);o.scale(1.04,1.04);o.translate(-W/2,-H/2);}
  {const z=1+.035*cl(u/Math.max(d,.5)),dx=Math.sin(t*.37)*6,dy=Math.cos(t*.29)*4;o.translate(W/2+dx,H/2+dy);o.scale(z,z);o.translate(-W/2,-H/2);}s.f(t,u,d);if(s.vig!==0)vignette(s.vig??.3);for(const e of s.ev??[])drawEv(t,e);if(s.after)s.after(t,u,d);
  o.setTransform(1,0,0,1,0,0);if(!s.clean){chapterTag(t,chapters);if(hd)hud(t,hd[0],hd[1]);}if(!s.nocap)captions(t);flash(t);};
 window.END=end;window.CUES=CUES;window.SHOTS=shots.map(s=>[s.at,s.name??'']);window.CHAPTERS=chapters;window.MUSIC=music;window.ready=true;}
export{txt,stamp,sfxWord,speedLines,vignette,money,blinkAt,eyeArt,rr,cl,lerp,ease,eo,back,rnd,INK,GOLD,CASH,SK,HO,PA,HA,bgBokeh,miniEye,speck,cash,drawFace,shoot,proj,bigEye,night,pose};
