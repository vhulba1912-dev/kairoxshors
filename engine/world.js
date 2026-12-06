// The Steal An Egg set: base (plots, lane, shops), gate, red line and the Forest with the Chicken's nests.
// buildBase() adds everything that comes before the character cards (order matters for transparent sorting),
// buildLate() the bits added after them. polish=true adds tree variety, swaying grass, drifting clouds, a night sky.
import * as THREE from 'three';
export const rnd=i=>{const v=Math.sin(i*91.7)*4375.5;return v-Math.floor(v);};
export async function buildBase(C,polish,setting='nest'){
 const SN=setting=='snow';if(SN)C={...C,ground:'#eef5fb',groundStud:'#d3e4f1',foliage:'#e3eef7'};const lf=c=>SN?(c<'#3'?'#cfe0ee':'#eef6fc'):c;
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);const DR=new URLSearchParams(location.search).has('draft');r.setSize(DR?540:1080,DR?960:1920,false);r.shadowMap.enabled=true;
 const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,540/960,.1,500);
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
 S.background=tex(8,512,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,C.skyTop);G.addColorStop(.65,C.skyHorizon);g.fillStyle=G;g.fillRect(0,0,w,h);});
 S.fog=new THREE.Fog(C.skyHorizon,60,190);
 const hemi=new THREE.HemisphereLight(0xffffff,0x6a8f55,1.7);S.add(hemi);
 const sun=new THREE.DirectionalLight(0xfff1d6,1.8);sun.position.set(-30,60,5);sun.target.position.set(0,0,35);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
 Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:180});S.add(sun,sun.target);
 const ink=new THREE.MeshBasicMaterial({color:C.outline,side:THREE.BackSide});
 const mat=c=>new THREE.MeshLambertMaterial({color:c});
 function add(geo,m,x,y,z,o=0){const e=new THREE.Mesh(geo,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;S.add(e);
  if(o){geo.computeBoundingBox();const s=geo.boundingBox.getSize(new THREE.Vector3()),h=new THREE.Mesh(geo,ink);h.scale.set(1+o/s.x,1+o/s.y,1+o/s.z);e.add(h);}return e;}
 const box=(w,h,d,c,x,y,z,o=.14)=>add(new THREE.BoxGeometry(w,h,d),mat(c),x,y,z,o);
 const studs=tex(128,128,g=>{g.fillStyle=C.ground;g.fillRect(0,0,128,128);g.fillStyle=C.groundStud;for(const x of[16,80])for(const y of[16,80])g.fillRect(x,y,32,32);});
 studs.wrapS=studs.wrapT=THREE.RepeatWrapping;studs.repeat.set(30,60);
 const fl=add(new THREE.PlaneGeometry(60,120),new THREE.MeshLambertMaterial({map:studs}),0,0,40);fl.rotation.x=-Math.PI/2;fl.castShadow=false;
 function brick(rx){const t=tex(256,256,g=>{g.fillStyle=C.wall;g.fillRect(0,0,256,256);g.fillStyle=C.wallSeam;for(let j=0;j<4;j++){g.fillRect(0,j*64,256,6);for(let i=0;i<2;i++)g.fillRect(i*128+(j%2)*64,j*64,6,64);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,2);return new THREE.MeshLambertMaterial({map:t});}
 for(const x of[-21,21])add(new THREE.BoxGeometry(2,8,102),brick(25),x,4,40,.2);
 add(new THREE.BoxGeometry(40,8,2),brick(10),0,4,-12,.2);
 function fence(x,z0,z1){for(let z=z0;z<=z1;z+=2.5)box(.4,1.6,.4,C.fence,x,.8,z);for(const y of[.7,1.3])box(.22,.25,z1-z0,C.fence,x,y,(z0+z1)/2,.1);}
 for(const s of[-1,1]){for(const[a,b]of[[-9,1],[5,15],[19,24]])fence(s*4.5,a,b);for(const z of[3,17]){box(13,.15,11,C.plotPad,s*12.5,.08,z,0);}}
 box(2.4,.4,4,C.treadmill,10,.35,-5);for(const x of[8.9,11.1])box(.2,1.8,.2,C.fence,x,1.2,-6.8);box(2.4,.5,.2,C.stallRoofB,10,2.2,-6.8);
 add(new THREE.CylinderGeometry(2,2,.2,32),mat(C.sellPad),-10,.2,-4,.1);
 function sign(text,x,y,z,w){const t=tex(512,128,g=>{g.font='84px L';g.textAlign='center';g.textBaseline='middle';g.lineWidth=18;g.lineJoin='round';g.strokeStyle=C.outline;g.strokeText(text,256,68);g.fillStyle=C.reward;g.fillText(text,256,68);});
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide}));p.position.set(x,y,z);p.rotation.y=Math.PI;S.add(p);}
 sign('SELL',-10,5,-3.4,5);const sellSign=S.children.at(-1);
 function stall(x,c,n){box(7,1.2,2,C.fence,x,.6,49);for(const d of[-3.3,3.3])box(.3,4,.3,C.fence,x+d,2,49);for(let i=0;i<7;i++)box(1.1,.5,3.4,i%2?C.text:c,x-3.3+i*1.1,4.2,48.6,.08);sign(n,x,5.8,47,8);}
 stall(13,C.stallRoofA,'TRAILS');stall(-13,C.stallRoofB,'SHOP');
 const gateFrom=S.children.length;add(new THREE.TorusGeometry(4,1.1,12,32,Math.PI),mat(C.gate),0,1,51,.25);box(7,5,.5,C.outline,0,2,51.3,0);
 for(const a of[.65,-.65]){const c=box(9,.35,.3,C.gateChain,0,2.8,50.7,.1);c.rotation.z=a;}
 const gate=S.children.slice(gateFrom);
 box(40,.1,.5,C.borderLine,0,.07,55,0);
 for(let i=0;i<70;i++){const x=(rnd(i)-.5)*38,z=58+rnd(i+99)*40;if(Math.abs(x)<7&&z<80||x>3&&x<13&&z<66||x>-14&&x<2&&z<70)continue;const s=.8+rnd(i+7)*.8;box(.7*s,2.4*s,.7*s,C.fence,x,1.2*s,z);for(let k=0;k<3;k++)add(new THREE.ConeGeometry((2.1-k*.5)*s,2*s,7),mat(C.foliage),x,(2.9+k*1.15)*s,z,.22);}
 const eggMat=mat(C.text);function egg(x,z,s=1,y=0){const e=add(new THREE.SphereGeometry(.42*s,20,16),eggMat,x,y+.52*s,z,.1);e.scale.y=1.3;return e;}
 const nestEggs=[];for(const[x,z]of[[-6,63],[6,66]]){const n=add(new THREE.TorusGeometry(1.7,.45,10,28),mat(C.nest),x,.35,z,.14);n.rotation.x=Math.PI/2;n.traverse(o=>o.layers.set(1));for(let i=0;i<22;i++){const a=i*.9,s=box(1.1,.1,.1,i%2?C.wallSeam:C.reward,x+Math.cos(a)*1.7,.62+(i%3)*.1,z+Math.sin(a)*1.7,0);s.rotation.y=-a+1.2+(i%5)*.2;s.traverse(o=>o.layers.set(1));}const e=egg(x,z,1.5);e.traverse(o=>o.layers.set(1));nestEggs.push(e);}
 [[-3,32],[2,36],[6,31],[-8,38],[9,39],[4,44]].forEach(([x,z])=>egg(x,z));
 // ---- film additions: light looks, clouds, grass
 S.traverse(o=>{if(o.isLight)o.layers.enableAll();});
 const sky=(a,b,c,stars=0)=>tex(8*(stars?64:1),512,(g,w,h)=>{const G=g.createLinearGradient(0,0,0,h);G.addColorStop(0,a);G.addColorStop(.45,b);G.addColorStop(.68,c);g.fillStyle=G;g.fillRect(0,0,w,h);
  for(let i=0;i<stars;i++){g.globalAlpha=.4+rnd(i+300)*.6;g.fillStyle='#fff';g.fillRect(rnd(i+100)*w,rnd(i+200)*h*.55,1+rnd(i)*1.5,1+rnd(i)*1.5);}g.globalAlpha=1;});
 const LOOK={day:{bg:sky('#3f9cf5','#8fd0ff','#e2f6ff'),fog:'#d4efff',h:[0xffffff,0x6a8f55,1.7],s:[0xfff1d6,1.8,[-30,60,5]],card:'#ffffff',cloud:'#ffffff'},
  gold:{bg:sky('#4a6fc4','#ff9e6b','#ffd48a'),fog:'#ffcf94',h:[0xffd9b0,0x5a5a60,1.35],s:[0xffb45c,2.6,[-55,22,30]],card:'#ffe6c8',cloud:'#ffc9a0'},
  dusk:{bg:polish?sky('#151a4a','#46397c','#c46a86',140):sky('#151a4a','#46397c','#c46a86'),fog:'#6a4a7c',h:[0x8f95e8,0x24304a,1.35],s:[0x9fa8ff,1.0,[35,30,20]],card:'#aeb0e6',cloud:'#7a6aa8'},
  night:{bg:sky('#070a26','#151c4c','#3b2f6e',260),fog:'#2c2a5a',h:[0x8a92e6,0x141a34,1.15],s:[0xb0bcff,.8,[35,30,20]],card:'#a4a8e0',cloud:'#3e3a74'}};
 const clouds=[];const ctex=tex(512,256,g=>{g.fillStyle='#fff';for(const[x,y,a]of[[150,150,80],[250,115,100],[355,150,74],[250,170,90]]){g.beginPath();g.arc(x,y,a,0,7);g.fill();}});
 for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(34,17),new THREE.MeshBasicMaterial({map:ctex,transparent:true,opacity:.85,fog:false,depthWrite:false}));const a=i/16*Math.PI*2;m.position.set(Math.cos(a)*160,26+rnd(i+3)*34,30+Math.sin(a)*160);m.lookAt(0,m.position.y,30);S.add(m);clouds.push(m);m.userData.a=a;}
 const grass=[];
 for(let i=0;i<260;i++){const x=(rnd(i+500)-.5)*38,z=-8+rnd(i+900)*68;if(i%6){const c=add(new THREE.ConeGeometry(.13,.42,4),mat(C.groundStud),x,.2,z);c.castShadow=false;grass.push(c);}else{const f=add(new THREE.SphereGeometry(.14,8,6),mat(i%12?C.reward:C.text),x,.18,z,.07);f.castShadow=false;}}
 if(polish){ // tree variety: round leafy trees and lighter pines between the old ones, plus grass tufts in the Forest
  for(let i=0;i<46;i++){const x=(rnd(i+1300)-.5)*38,z=58+rnd(i+1400)*42;if(Math.abs(x)<7&&z<80||x>3&&x<13&&z<70||x>-15&&x<3&&z<72)continue;const s=.8+rnd(i+1500)*.7;
   if(i%2){box(.6*s,2.2*s,.6*s,C.wood,x,1.1*s,z);for(const[dx,dy,dz,rr]of[[0,3.3,0,1.5],[-.8,2.7,.3,1.05],[.85,2.8,-.2,1.1]])add(new THREE.IcosahedronGeometry(rr*s,1),mat(i%4==1?lf('#3f9a3a'):lf('#58b043')),x+dx*s,dy*s,z+dz*s,.2);}
   else{box(.5*s,1.6*s,.5*s,C.fence,x,.8*s,z);for(let k=0;k<4;k++)add(new THREE.ConeGeometry((1.7-k*.36)*s,1.5*s,8),mat(k%2?lf('#2f8f3c'):lf('#24763a')),x,(2+k*.85)*s,z,.2);}}
  for(let i=0;i<140;i++){const x=(rnd(i+1700)-.5)*36,z=56+rnd(i+1800)*16;const c=add(new THREE.ConeGeometry(.13,.46,4),mat(C.groundStud),x,.22,z);c.castShadow=false;grass.push(c);}}
 // ---- setting dressing on the cleared forest edge (scenes stage everything around the nests at z 55-72)
 const flakes=[];
 if(setting=='pond'){const px=-.6,pz=67.6;const w=add(new THREE.CircleGeometry(5.4,48),new THREE.MeshLambertMaterial({color:'#47a6e6'}),px,.07,pz);w.rotation.x=-Math.PI/2;w.castShadow=false;
  const rim=add(new THREE.TorusGeometry(5.4,.32,8,48),mat(C.outline),px,.09,pz);rim.rotation.x=Math.PI/2;rim.castShadow=false;
  for(let i=0;i<6;i++){const a=i*1.05+.3,R=1.6+rnd(i+20)*2.6;add(new THREE.CylinderGeometry(.75,.75,.08,18),mat('#4cbf5a'),px+Math.cos(a)*R,.13,pz+Math.sin(a)*R,.06);if(i%2)add(new THREE.SphereGeometry(.22,10,8),mat('#ff8fb8'),px+Math.cos(a)*R,.32,pz+Math.sin(a)*R,.05);}
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2,R=5.9+rnd(i+40)*.7,x=px+Math.cos(a)*R,z=pz+Math.sin(a)*R;if(Math.hypot(x+6,z-63)<2.6||Math.hypot(x+2.5,z-55)<3)continue;add(new THREE.CylinderGeometry(.07,.09,1.5+rnd(i)*1.1,5),mat('#3d8f3a'),x,.9,z,.04);if(i%3==0)add(new THREE.CapsuleGeometry(.15,.5,4,8),mat('#7a4a2a'),x,1.9,z,.05);}}
 if(setting=='barn'){const bx=1,bz=80;box(10,6,7,'#c8402f',bx,3,bz,.25);for(const d of[-1,1]){const r=box(6.4,.5,7.6,'#7a2a22',bx+d*2.7,7.3,bz,.15);r.rotation.z=-d*.62;}
  box(4,4.6,.2,'#f4ead8',bx,2.3,bz-3.55,.1);for(const a of[.85,-.85]){const x=box(5.6,.35,.15,'#c8402f',bx,2.3,bz-3.62,.06);x.rotation.z=a;}
  box(1.6,1.6,.2,'#f4ead8',bx,7.4,bz-3.5,.08);
  for(const[x,z,y]of[[-10,59,0],[-10.9,60.8,0],[-10.4,59.9,1],[8,62,0],[9.3,61,0]])box(1.7,1,1.1,'#f2c94c',x,.5+y,z,.12);
  for(let x=-12;x<=-3;x+=2.2)box(.35,1.4,.35,'#8a5a3a',x,.7,69);box(9.6,.25,.2,'#8a5a3a',-7.5,1.1,69,.06);}
 if(SN){const fm=new THREE.MeshBasicMaterial({color:'#ffffff',fog:false});for(let i=0;i<220;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),fm);f.userData={x:(rnd(i+3000)-.5)*40,z:30+rnd(i+3100)*60,y0:rnd(i+3200)*14,v:.7+rnd(i+3300)*.6};S.add(f);flakes.push(f);}}
 const snowAt=t=>{for(const f of flakes){const u=f.userData;f.position.set(u.x+Math.sin(t*.8+u.z)*.6,14-((u.y0+t*u.v)%14),u.z);}};snowAt(0);
 function light(n,cards){const L=LOOK[n];S.background=L.bg;S.fog.color.set(L.fog);hemi.color.set(L.h[0]);hemi.groundColor.set(L.h[1]);hemi.intensity=L.h[2];sun.color.set(L.s[0]);sun.intensity=L.s[1];sun.position.set(...L.s[2]);for(const c of clouds)c.material.color.set(L.cloud);for(const c of cards)c.m.material.color.set(L.card);}
 function tick(t){snowAt(t);if(!polish)return;for(const c of clouds){const a=c.userData.a+t*.012;c.position.x=Math.cos(a)*160;c.position.z=30+Math.sin(a)*160;c.lookAt(0,c.position.y,30);}
  for(const c of grass)c.rotation.z=Math.sin(t*2.2+c.position.x*.7+c.position.z*.3)*.22;}
 return {r,S,cam,tex,hemi,sun,add,box,mat,sign,egg,gate,sellSign,nestEggs,clouds,light,tick,LOOK};
}
export function buildLate(W,C){const {S,box,sign}=W;
 const sFrom=S.children.length;for(const d of[-3,3])box(.35,5,.35,C.fence,-10+d,2.5,-1.6);box(6.4,1.5,1.2,C.fence,-10,.75,-1.6);for(let i=0;i<7;i++)box(.96,.55,2,i%2?C.text:C.hudCash,-12.9+i*.97,5,-1.9,.08);sign('SELL',-10,4.75,-3.1,4.6);
 const sellStall=new THREE.Group();for(const o of S.children.slice(sFrom))sellStall.add(o);S.add(sellStall);W.sellStall=sellStall;
 W.puffs=Array.from({length:9},()=>{const p=new THREE.Mesh(new THREE.SphereGeometry(.6,10,8),new THREE.MeshBasicMaterial({color:'#efe6d8',transparent:true,depthWrite:false}));S.add(p);return p;});
}
