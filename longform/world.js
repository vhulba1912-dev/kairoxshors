// World kit for story what-ifs: multi-character rig with knees/elbows, procedural walk/run/jump/sneeze,
// outdoor sets in one world, follow cameras, 2D teleport FX. Pure function of t (safe for chunked parallel render).
import * as THREE from 'three';
import {W,H,o,eyeArt,txt,rr,cl,lerp,ease,eo,back,rnd,INK,SK,HA} from './kit.js';
export {THREE};
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
export const scene=new THREE.Scene();export const cam=new THREE.PerspectiveCamera(40,W/H,.05,500);
const grad=new THREE.DataTexture(new Uint8Array([150,150,150,255,205,205,205,255,255,255,255,255]),3,1);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
export const toon=(c,x={})=>new THREE.MeshToonMaterial({color:c,gradientMap:grad,...x});
const inkM=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
const MC={};const mat=c=>typeof c!='string'?c:(MC[c]??=toon(c));
// mesh + inverted-hull ink outline
export function M(geo,m,x,y,z,{o:ol=.035,p=scene,sh=true}={}){const me=new THREE.Mesh(geo,mat(m));me.position.set(x,y,z);me.castShadow=me.receiveShadow=sh;p.add(me);
 if(ol){geo.computeBoundingBox();const s=geo.boundingBox.getSize(new THREE.Vector3()),h=new THREE.Mesh(geo,inkM);h.scale.set(1+ol/Math.max(s.x,.01),1+ol/Math.max(s.y,.01),1+ol/Math.max(s.z,.01));me.add(h);}return me;}
export const tex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}return t;};
export const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
export const G=(p=scene)=>{const g=new THREE.Group();p.add(g);return g;};
// ---------- light / time of day ----------
const hemi=new THREE.HemisphereLight(0xfff4e2,0x7c8f5a,1.55);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe6c0,2.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:80});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun,sun.target);
const SUN=new THREE.Vector3(-14,26,16);
const rim=new THREE.DirectionalLight(0xe4f3ff,0);scene.add(rim,rim.target);
const sky=(top,bot)=>tex(4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,top);gr.addColorStop(1,bot);g.fillStyle=gr;g.fillRect(0,0,w,h);});
export const LOOK={
 day:{sky:sky('#5fb3ec','#d9f1fb'),fog:'#cfeaf5',hemi:1.45,sun:2.3,sunC:0xffe6c0,lamps:0,rim:1.1},
 golden:{sky:sky('#f6a96b','#fde2b0'),fog:'#f7d7ae',hemi:1.25,sun:2.0,sunC:0xffb978,lamps:.4,rim:1.3},
 night:{sky:sky('#0d1230','#2c2d5e'),fog:'#1d2148',hemi:.55,sun:.35,sunC:0x9fb0ff,lamps:1,rim:.6},
};
export const lampMats=[];// emissive bulbs that switch on at night
export function look(name){const L=LOOK[name];scene.background=L.sky;scene.fog=new THREE.Fog(L.fog,30,150);hemi.intensity=L.hemi;sun.intensity=L.sun;rim.intensity=L.rim;sun.color.set(L.sunC);
 for(const m of lampMats)m.emissiveIntensity=L.lamps*(m.userData.k??1.4);}
// ---------- camera ----------
export function shoot(pos,at,fov=40){cam.position.set(...pos);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(...at);
 sun.target.position.set(at[0],0,at[2]);sun.position.copy(sun.target.position).add(SUN);
 const dx=at[0]-pos[0],dz=at[2]-pos[2],n=Math.hypot(dx,dz)||1;rim.target.position.set(...at);rim.position.set(at[0]+dx/n*10,at[1]+6,at[2]+dz/n*10);}
export const proj=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H,v.z<1];};
// camera that trails a moving point fn(t)->[x,y,z]: sits `off` behind/above it, looks a bit ahead
export function follow(fn,t,{off=[0,2.6,-7],lag=.25,ahead=.3,fov=40,dy=1.1}={}){const p=fn(t-lag),q=fn(t+ahead);shoot([p[0]+off[0],p[1]+off[1],p[2]+off[2]],[q[0],q[1]+dy,q[2]],fov);}
export function draw3D(){R.render(scene,cam);o.drawImage(R.domElement,0,0,W,H);}
// ---------- paths: [[x,z],...] walked at speed from t0 (pure function of t) ----------
export function path(pts){const seg=[];let L=0;for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push([a,b,L,l]);L+=l;}
 const at=d=>{d=cl(d,0,L);let s=seg[seg.length-1];for(const x of seg)if(d<=x[2]+x[3]){s=x;break;}const k=s[3]?(d-s[2])/s[3]:0,[a,b]=s;
  // heading: smooth across corners
  const hd=x=>Math.atan2(x[1][0]-x[0][0],x[1][1]-x[0][1]);let h=hd(s);const i=seg.indexOf(s),near=.6;
  if(i>0&&d-s[2]<near){const h0=hd(seg[i-1]);h=angLerp(h0,h,.5+.5*(d-s[2])/near);}else if(i<seg.length-1&&s[2]+s[3]-d<near){const h1=hd(seg[i+1]);h=angLerp(h,h1,.5-.5*(s[2]+s[3]-d)/near);}
  return{x:lerp(a[0],b[0],k),z:lerp(a[1],b[1],k),rot:h};};
 return{L,at};}
export const angLerp=(a,b,k)=>{let d=((b-a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;return a+d*k;};
// distance covered by t on a move {t0,v,acc,dec} (ease in/out at the ends), and the total time
export function travel(t,t0,L,v,ramp=.35){const T=L/v+ramp,u=t-t0;if(u<=0)return 0;if(u>=T)return L;
 const a=v/ramp;if(u<ramp)return .5*a*u*u;if(u>T-ramp){const r=T-u;return L-.5*a*r*r;}return .5*a*ramp*ramp+v*(u-ramp);}
// ---------- characters ----------
const FW=1024,FH=512;
export function drawFaceTo(g,{open=1,look=[0,0],wide=1,mouth='smile',talk=0,browUp=0,squint=0,worry=0,wink=0,blush=.42,brow=HA}={}){
 g.clearRect(0,0,FW,FH);g.save();g.scale(FW/2048,FH/1024);const ex=124,ey=470,rx=60*wide,ry=76*wide*(1-squint*.3);
 g.fillStyle=`rgba(240,140,140,${blush})`;for(const s of[-1,1]){g.beginPath();g.ellipse(512+s*205,600,48,28,0,0,7);g.fill();}
 for(const s of[-1,1])eyeArt(g,512+s*ex,ey,rx,ry,{open:(s>0?1-wink:1)*open*(1-squint*.35),look,squeeze:(s>0&&wink>.9)||open<.05&&squint>.5});
 g.strokeStyle=brow;g.lineCap='round';g.lineWidth=22;for(const s of[-1,1]){const by=ey-ry-34-browUp*22,tl=(worry*18-squint*16)*s;g.beginPath();g.moveTo(512+s*(ex-50),by+tl);g.quadraticCurveTo(512+s*ex,by-12,512+s*(ex+52),by-tl*.3);g.stroke();}
 g.lineWidth=14;g.strokeStyle=INK;const my=640;
 if(talk>.05||mouth=='O'){const a=mouth=='O'?Math.max(.6,talk):talk;g.fillStyle='#7a2e3a';g.beginPath();g.ellipse(512,my,28+a*14,8+a*36,0,0,7);g.fill();g.stroke();if(a>.35){g.fillStyle='#e86a7a';g.beginPath();g.ellipse(512,my+a*20,16,9,0,0,7);g.fill();}}
 else if(mouth=='smile'){g.beginPath();g.arc(512,my-30,46,.18*Math.PI,.82*Math.PI);g.stroke();}
 else if(mouth=='grin'){g.fillStyle='#7a2e3a';g.beginPath();g.moveTo(452,my-18);g.quadraticCurveTo(512,my+70,572,my-18);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(462,my-18,100,16);g.beginPath();g.moveTo(452,my-18);g.quadraticCurveTo(512,my+70,572,my-18);g.closePath();g.stroke();}
 else if(mouth=='flat'){g.beginPath();g.moveTo(478,my-10);g.lineTo(546,my-10);g.stroke();}
 else if(mouth=='sad'){g.beginPath();g.arc(512,my+20,40,1.2*Math.PI,1.8*Math.PI);g.stroke();}
 else if(mouth=='smirk'){g.beginPath();g.moveTo(470,my-4);g.quadraticCurveTo(520,my+6,560,my-26);g.stroke();}
 else if(mouth=='wince'){g.beginPath();g.moveTo(470,my);g.lineTo(490,my-10);g.lineTo(512,my);g.lineTo(534,my-10);g.lineTo(554,my);g.stroke();}
 else if(mouth=='choo'){g.fillStyle='#7a2e3a';g.beginPath();g.ellipse(512,my-4,58,30,0,0,7);g.fill();g.stroke();}
 g.restore();}
const HOOD_T=c=>c;
// opts: hood (top colour), pants, shoe, skin, hair, style ('puff'|'bowl'|'spike'|'bald'), glasses, band (headband colour), stripe, h (height scale), adult, tie
export function makeChar(op={}){const c={op};const hood=op.hood??'#f4a52b',pants=op.pants??'#3d4a7a',skin=op.skin??SK,hair=op.hair??HA,sz=op.h??1;
 const root=c.root=G();root.scale.setScalar(sz);
 const pel=c.pel=G(root);pel.position.y=.78;
 const legs=c.legs=[];for(const s of[-1,1]){const hip=G(pel);hip.position.set(s*.15,0,0);M(new THREE.CapsuleGeometry(.12,.2,6,12),pants,0,-.2,0,{p:hip});
  const knee=G(hip);knee.position.y=-.4;M(new THREE.CapsuleGeometry(.11,.2,6,12),pants,0,-.17,0,{p:knee});
  const ank=G(knee);ank.position.y=-.32;M(B(.24,.12,.36),op.shoe??'#ffffff',0,-.0,.05,{p:ank,o:.03});legs.push({hip,knee,ank});}
 const tor=c.tor=G(pel);M(new THREE.CapsuleGeometry(.34,.36,8,16),hood,0,.2,0,{p:tor});
 if(op.stripe)for(const s of[-1,1])M(B(.05,.62,.05),op.stripe,s*.2,.2,.3,{p:tor,o:0});
 if(op.tie){M(B(.08,.34,.03),op.tie,0,.28,.33,{p:tor,o:.01});M(B(.36,.08,.06),'#ffffff',0,.5,.27,{p:tor,o:.01});}
 M(new THREE.CylinderGeometry(.11,.12,.22,16),skin,0,.55,0,{p:tor,o:.025});
 if(!op.adult){const hd=M(new THREE.TorusGeometry(.25,.075,10,28),toon(shade(hood,-.12)),0,.53,-.02,{p:tor,o:.025});hd.rotation.x=Math.PI/2;}
 const arms=c.arms=[];for(const s of[-1,1]){const sh=G(tor);sh.position.set(s*.38,.44,0);M(new THREE.CapsuleGeometry(.09,.16,6,10),hood,0,-.15,0,{p:sh});
  const el=G(sh);el.position.y=-.3;M(new THREE.CapsuleGeometry(.085,.14,6,10),hood,0,-.12,0,{p:el});const hand=M(new THREE.SphereGeometry(.105,14,10),toon(skin,{emissive:'#4a3020'}),0,-.27,0,{p:el});
  arms.push({sh,el,hand});}
 // held prop slot on right hand (phone / toast / goggles)
 c.held=G(arms[1].el);c.held.position.set(0,-.33,.08);
 const head=c.head=G(tor);head.position.set(0,.92,0);head.scale.set(1.05*(op.adult?.92:1),.97*(op.adult?.92:1),1);
 M(new THREE.SphereGeometry(.44,40,28),skin,0,0,0,{p:head,o:.04});
 const FC=document.createElement('canvas');FC.width=FW;FC.height=FH;c.fg=FC.getContext('2d');c.ft=new THREE.CanvasTexture(FC);c.ft.colorSpace=THREE.SRGBColorSpace;c.ft.anisotropy=8;
 const face=new THREE.Mesh(new THREE.SphereGeometry(.4425,48,32),new THREE.MeshBasicMaterial({map:c.ft,transparent:true,depthWrite:false}));face.renderOrder=2;head.add(face);
 const hm=toon(hair,{side:THREE.DoubleSide}),st=op.style??'puff';
 if(st!='bald'){const cap=M(new THREE.SphereGeometry(.47,36,18,0,Math.PI*2,0,st=='bowl'?1.45:1.3),hm,0,0,0,{p:head,o:.025});cap.rotation.x=st=='bowl'?-.25:-.5;}
 if(st=='puff'){for(const[x,y,z,s]of[[-.27,.27,.25,1],[-.09,.33,.3,1.1],[.1,.33,.3,1.05],[.28,.26,.24,.95]]){const b=M(new THREE.SphereGeometry(.13*s,16,12),hair,x,y,z,{p:head,o:.022});b.scale.set(1.1,.75,.6);}
  const tu=M(new THREE.ConeGeometry(.07,.22,10),hair,.05,.5,-.02,{p:head,o:.02});tu.rotation.z=-.4;}
 if(st=='bowl'){const fr=M(new THREE.CylinderGeometry(.47,.47,.12,32,1,true,-1.2,2.4),hm,0,.2,0,{p:head,o:.02});fr.rotation.y=Math.PI;}
 if(st=='spike')for(let i=0;i<7;i++){const a=-1.3+i*.43,sp=M(new THREE.ConeGeometry(.09,.34,8),hair,Math.sin(a)*.3,.38+Math.cos(i)*.02,Math.cos(a)*.18-.02,{p:head,o:.02});sp.rotation.set(-.5+Math.cos(a)*.3,0,-Math.sin(a)*.7);}
 if(op.band){const b=M(new THREE.TorusGeometry(.445,.045,8,36),op.band,0,.22,0,{p:head,o:.015});b.rotation.x=Math.PI/2+.12;}
 if(op.glasses)for(const s of[-1,1]){const r=M(new THREE.TorusGeometry(.12,.022,8,24),INK,s*.135,.02,.425,{p:head,o:0,sh:false});r.rotation.y=s*.28;M(B(.08,.02,.02),INK,0,.04,.45,{p:head,o:0,sh:false});}
 head.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=false;}});
 c.faceKey='';c.face=f=>{const k=JSON.stringify(f);if(k==c.faceKey)return;c.faceKey=k;drawFaceTo(c.fg,{brow:hair,...f});c.ft.needsUpdate=true;};
 c.face({});return c;}
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=x=>Math.round(cl(x*(1+k),0,255));return'#'+[f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');};
// ---------- poses: joint sets (angles in rad, + = forward / outward / bend) ----------
export const J0=()=>({hip:[0,0],knee:[0,0],sh:[0,0],shz:[.08,.08],el:[.15,.15],lean:0,twist:0,roll:0,hp:0,hy:0,hr:0,y:0,sq:1,crouch:0});
export function mixJ(a,b,k){if(k<=0)return a;if(k>=1)return b;const r={};for(const n in a)r[n]=Array.isArray(a[n])?a[n].map((v,i)=>lerp(v,b[n][i],k)):lerp(a[n],b[n],k);return r;}
// walk / run cycle at phase ph (radians); amt 0..1 walk->run
export function gait(ph,run=0,J=J0()){const A=lerp(.45,1.0,run),K=lerp(.55,1.6,run),Aa=lerp(.42,1.35,run);
 for(const i of[0,1]){const p=ph+i*Math.PI;J.hip[i]=A*Math.sin(p);J.knee[i]=.08+K*Math.max(0,Math.cos(p))**1.4+(run?.3*run:0);J.sh[i]=-Aa*Math.sin(p);J.el[i]=lerp(.3,1.55,run)+.15*Math.sin(p);J.shz[i]=lerp(.1,.18,run);}
 J.lean=lerp(.05,.42,run);J.twist=.14*Math.sin(ph)*(1-run*.2);J.y=run?.09*Math.abs(Math.cos(ph))*run:-.035*Math.abs(Math.sin(ph));J.hp=lerp(0,-.2,run);J.roll=.04*Math.sin(ph);return J;}
export function idle(t,J=J0()){const b=Math.sin(t*2.1);J.y=.008*b;J.lean=.01*b;J.hp=-.02*b;J.sh=[.03*b,.03*b];return J;}
// jump over [t0, t0+d]; returns pose + vertical lift
export function jumpJ(u,J=J0(),hgt=.9){u=cl(u);let lift=0;
 if(u<.22){const k=eo(u/.22);J.knee=[1.2*k,1.2*k];J.hip=[.75*k,.75*k];J.crouch=.22*k;J.lean=.35*k;J.sh=[-.6*k,-.6*k];}
 else if(u<.82){const v=(u-.22)/.6;lift=4*hgt*v*(1-v);const tk=Math.sin(Math.PI*v);J.hip=[1.1*tk+.2,.6*tk];J.knee=[1.5*tk,1.2*tk+.2];J.sh=[2.4-tk,2.2-tk];J.shz=[.5,.5];J.el=[.3,.3];J.lean=.15;J.hp=-.15;}
 else{const k=1-eo((u-.82)/.18);J.knee=[1.1*k,1.1*k];J.hip=[.7*k,.7*k];J.crouch=.2*k;J.lean=.3*k;J.sh=[.4*k,.4*k];J.sq=1-.12*k;}
 return[J,lift];}
// sneeze around ts (the CHOO): wind-up 1.1 s, snap .1 s, recover; also the face
export function sneezeJ(t,ts,J=J0()){const d=t-ts,F={};
 if(d<0){const w=ease(cl((d+1.15)/1.0)),q=d>-.35?Math.sin(t*70)*.02:0;J.hp=-.5*w+q;J.lean=-.22*w;J.shz=[.08+.3*w,.08+.3*w];J.el=[.15+.7*w,.15+.7*w];J.sh=[.2*w,.2*w];J.knee=[.12*w,.12*w];
  Object.assign(F,{squint:.85*w,mouth:'O',talk:.3+.6*w,browUp:1.2*w,open:1-.55*w});}
 else{const s=d<.1?eo(d/.1):1-ease(cl((d-.25)/.7));J.hp=.6*s;J.lean=.5*s;J.sh=[1.5*s,1.5*s];J.el=[1.9*s,1.9*s];J.shz=[.05,.05];J.knee=[.25*s,.25*s];J.hip=[.2*s,.2*s];J.crouch=.06*s;
  Object.assign(F,d<.6?{open:0,squint:1,mouth:'choo',browUp:0}:{});}
 return[J,F];}
export function applyJ(c,J,{x=0,z=0,rot=0,lift=0,scale=1,sx=1,pitch=0}={}){const r=c.root,sz=c.op.h??1;r.position.set(x,lift+J.y*sz,z);r.rotation.order='YXZ';r.rotation.set(pitch,rot,0);
 r.scale.set(sz*scale*sx,sz*scale*J.sq*(scale<1?2-scale:1),sz*scale*sx);r.visible=scale>.01;
 c.pel.position.y=.78-J.crouch;c.pel.rotation.set(0,-J.twist*.5,J.roll*.5);
 c.legs.forEach((l,i)=>{l.hip.rotation.set(-J.hip[i],0,0);l.knee.rotation.set(J.knee[i],0,0);l.ank.rotation.set((J.hip[i]-J.knee[i])*.8,0,0);});
 c.tor.rotation.set(J.lean,J.twist,J.roll);
 c.arms.forEach((a,i)=>{const s=i?1:-1;a.sh.rotation.set(-J.sh[i],0,s*J.shz[i]);a.el.rotation.set(-J.el[i],0,0);});
 c.head.rotation.set(J.hp-J.lean*.4,J.hy-J.twist,J.hr);}
// ---------- 2D FX ----------
export function popFx(t,t0,x,y,s=1,{word='POP!',arrive=false}={}){const u=t-t0;if(u<0||u>.7)return;o.save();o.translate(x,y);o.scale(s,s);
 const k=eo(u/.35),a=cl(1-u/.7);
 o.globalAlpha=a;o.strokeStyle='#fff';o.lineCap='round';
 for(let i=0;i<10;i++){const an=i/10*Math.PI*2+rnd(i)*.3,r0=40+k*90,r1=r0+40+k*120*(1-u);o.lineWidth=10*(1-u);o.beginPath();o.moveTo(Math.cos(an)*r0,Math.sin(an)*r0);o.lineTo(Math.cos(an)*r1,Math.sin(an)*r1);o.stroke();}
 o.lineWidth=12*a;o.strokeStyle=arrive?'#ffd23f':'#9fe7ff';for(let j=0;j<3;j++){o.beginPath();o.arc(0,0,30+k*(70+j*40),u*9+j*2,u*9+j*2+2.2);o.stroke();}
 o.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<7;i++){const an=rnd(i*3+1)*7,r=k*(50+rnd(i)*80);o.beginPath();o.arc(Math.cos(an)*r,Math.sin(an)*r*.7,(28+rnd(i*5)*26)*(1-u*.8),0,7);o.fill();}
 o.restore();if(word&&u<.6){o.save();o.translate(x+70*s,y-110*s);o.rotate(-.12);const z=back(cl(u/.2));o.scale(z,z);o.globalAlpha=cl((.6-u)/.15);txt(word,0,0,90,'#fff',{sw:16});o.restore();}}
// ---------- sets ----------
function ground(x,z,w,d,c,y=0){const m=M(new THREE.PlaneGeometry(w,d),c,x,y,z,{o:0});m.rotation.x=-Math.PI/2;return m;}
const roadT=tex(512,64,(g,w,h)=>{g.fillStyle='#4b4f5c';g.fillRect(0,0,w,h);g.fillStyle='#f4efe3';for(let x=0;x<w;x+=128)g.fillRect(x,h/2-2,64,4);g.fillStyle='#5a5e6b';for(let i=0;i<60;i++)g.fillRect(rnd(i)*w,rnd(i*3)*h,2,2);},[30,1]);
const walkT=tex(128,128,(g,w,h)=>{g.fillStyle='#d9d4c7';g.fillRect(0,0,w,h);g.fillStyle='#bfb9ab';g.fillRect(0,0,w,3);g.fillRect(0,0,3,h);},[60,1]);
export function house(p,x,z,{wall='#f6e3c4',roof='#ef6b73',door='#b97c44',w=5,d=4.4,h=2.8,face=1}={}){const g=G(p);g.position.set(x,0,z);g.rotation.y=face>0?0:Math.PI;
 M(B(w,h,d),wall,0,h/2,0,{p:g,o:.05});const sh=new THREE.Shape();sh.moveTo(-w/2-.35,0);sh.lineTo(0,1.6);sh.lineTo(w/2+.35,0);sh.lineTo(-w/2-.35,0);
 const rg=new THREE.ExtrudeGeometry(sh,{depth:d+.6,bevelEnabled:false});rg.translate(0,0,-(d+.6)/2);M(rg,roof,0,h,0,{p:g,o:.05});
 M(B(.9,1.6,.12),door,-.6,.8,d/2+.02,{p:g,o:.03});M(new THREE.SphereGeometry(.05,8,6),'#e8c35a',-.32,.8,d/2+.1,{p:g,o:0});
 for(const wx of[1.1,-1.75]){M(B(1.26,1.06,.06),'#ffffff',wx,1.65,d/2+.01,{p:g,o:.02});M(B(1.1,.9,.08),'#8fd3f0',wx,1.65,d/2+.03,{p:g,o:0});
  M(B(.06,.9,.1),'#ffffff',wx,1.65,d/2+.04,{p:g,o:0});M(B(1.1,.06,.1),'#ffffff',wx,1.65,d/2+.04,{p:g,o:0});for(const q of[-1,1])M(B(.3,1.02,.06),shade(roof,-.12),wx+q*.8,1.65,d/2+.03,{p:g,o:.02});}
 M(B(.55,1.4,.55),shade(roof,-.3),w/2-1.1,h+1.1,-.6,{p:g,o:.03});
 M(B(1.4,.12,.9),'#c9c2b2',-.6,.06,d/2+.5,{p:g,o:0});return g;}
export function tree(p,x,z,s=1){const g=G(p);g.position.set(x,0,z);g.scale.setScalar(s);M(new THREE.CylinderGeometry(.14,.2,1.4,8),'#9a6a3e',0,.7,0,{p:g});
 for(const[a,b,c,r]of[[0,1.9,0,.9],[.45,1.6,.2,.65],[-.4,1.65,-.15,.7]])M(new THREE.SphereGeometry(r,14,10),'#5fb562',a,b,c,{p:g});return g;}
export function car(p,x,z,col='#7cc0ff',rot=0){const g=G(p);g.position.set(x,0,z);g.rotation.y=rot;M(B(1.7,.6,3.4),col,0,.55,0,{p:g});M(B(1.5,.55,1.8),shade(col,.15),0,1.1,-.2,{p:g});
 M(B(1.52,.4,1.82),'#bfe8ff',0,1.12,-.2,{p:g,o:0}).scale.set(1,.8,.9);for(const[a,b]of[[-.85,1.1],[.85,1.1],[-.85,-1.1],[.85,-1.1]]){const w=M(new THREE.CylinderGeometry(.33,.33,.22,16),'#2a2730',a,.33,b,{p:g});w.rotation.z=Math.PI/2;}
 for(const s of[-1,1]){const l=M(B(.3,.16,.05),toon('#fff6c9',{emissive:'#fff2b0',emissiveIntensity:0}),s*.55,.62,1.71,{p:g,o:0});lampMats.push(l.material);}return g;}
export function fence(p,x0,x1,z,c='#ffffff'){const g=G(p);for(let x=x0;x<=x1;x+=.5)M(B(.12,.8,.08),c,x,.4,z,{p:g,o:.015});M(B(x1-x0+.1,.1,.06),c,(x0+x1)/2,.55,z+.05,{p:g,o:.015});M(B(x1-x0+.1,.1,.06),c,(x0+x1)/2,.28,z+.05,{p:g,o:.015});return g;}
export function lamp(p,x,z){M(new THREE.CylinderGeometry(.06,.08,3.4,8),'#4b4f5c',x,1.7,z,{p});const b=M(new THREE.SphereGeometry(.2,12,8),toon('#fff3c2',{emissive:'#ffd98a',emissiveIntensity:0}),x,3.45,z,{p,o:.02});b.material.userData.k=2;lampMats.push(b.material);}
export function bin(p,x,z){const g=G(p);g.position.set(x,0,z);M(new THREE.CylinderGeometry(.32,.27,.9,14),'#5a8f5a',0,.45,0,{p:g});M(new THREE.CylinderGeometry(.36,.36,.08,14),'#467246',0,.94,0,{p:g});return g;}

// ---------- dressing: grass, sky, horizon, props, townspeople ----------
const grassT=tex(256,256,(g,w,h)=>{g.fillStyle='#8fcf7a';g.fillRect(0,0,w,h);
 for(let i=0;i<150;i++){g.fillStyle=['#86c872','#9ad685','#7fbf6b','#a3dc8b'][i%4];g.globalAlpha=.5;const x=rnd(i)*w,y=rnd(i+50)*h,a=10+rnd(i+9)*28,b=6+rnd(i+3)*14,r=rnd(i+7)*3;
  for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.beginPath();g.ellipse(x+ox,y+oy,a,b,r,0,7);g.fill();}}
 g.globalAlpha=.75;g.strokeStyle='#6dae5c';g.lineWidth=1.3;for(let i=0;i<700;i++){const x=rnd(i*2+1)*w,y=rnd(i*5+2)*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd(i)-.5)*3,y-3-rnd(i*3)*4);g.stroke();}},[150,150]);
const sandT=tex(128,128,(g,w,h)=>{g.fillStyle='#e6d6ae';g.fillRect(0,0,w,h);for(let i=0;i<220;i++){g.fillStyle=i%2?'#d7c597':'#f0e3c2';g.fillRect(rnd(i)*w,rnd(i*7)*h,2,2);}},[8,8]);
function inst(p,geo,m,items,{sh=true}={}){const im=new THREE.InstancedMesh(geo,mat(m),items.length),d=new THREE.Object3D();
 items.forEach(([x,y,z,s=1,ry=0,sy=s],i)=>{d.position.set(x,y,z);d.scale.set(s,sy,s);d.rotation.set(0,ry,0);d.updateMatrix();im.setMatrixAt(i,d.matrix);});
 im.castShadow=sh;im.receiveShadow=true;p.add(im);return im;}
const SPH=new THREE.SphereGeometry(1,16,12);
const CLOUD=new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:grad,emissive:'#d6eaf7',emissiveIntensity:.6,fog:false});
function sky3D(g){// clouds all round, rolling hills + a hazy tree line on the horizon
 for(let i=0;i<22;i++){const a=rnd(i*11)*Math.PI*2,r=120+rnd(i*13)*70,c=G(g);c.position.set(20+Math.cos(a)*r,32+rnd(i*17)*22,-10+Math.sin(a)*r);c.scale.setScalar(7+rnd(i*19)*8);
  for(const[x,y,z,s]of[[0,0,0,1],[1.15,-.2,.2,.8],[-1.15,-.25,-.1,.78],[.45,.5,-.2,.72],[-.5,.4,.25,.66],[2,-.35,0,.55]]){const m=new THREE.Mesh(SPH,CLOUD);m.position.set(x,y,z);m.scale.set(s*1.1,s*.8,s);c.add(m);}}
 const hills=[];for(let i=0;i<26;i++){const a=i/26*Math.PI*2+rnd(i)*.2,r=150+rnd(i*3)*40;hills.push([20+Math.cos(a)*r,-6,-10+Math.sin(a)*r,40+rnd(i*5)*40,a,14+rnd(i*7)*16]);}
 inst(g,SPH,toon('#79bb67'),hills,{sh:false});
 const far=[],farT=[];for(let i=0;i<200;i++){const a=rnd(i*23)*Math.PI*2,r=78+rnd(i*29)*55,x=20+Math.cos(a)*r,z=-10+Math.sin(a)*r,s=2+rnd(i*31)*2.2;far.push([x,s*1.3+1,z,s]);farT.push([x,1,z,s*.25,0,1.4]);}
 inst(g,SPH,toon('#5aa95c'),far,{sh:false});inst(g,new THREE.CylinderGeometry(1,1,1.6,6),'#8a6a48',farT,{sh:false});}
export function bench(p,x,z,rot=0){const g=G(p);g.position.set(x,0,z);g.rotation.y=rot;M(B(1.8,.1,.5),'#b07a46',0,.48,0,{p:g,o:.02});M(B(1.8,.42,.08),'#b07a46',0,.78,-.24,{p:g,o:.02});
 for(const s of[-1,1]){M(B(.08,.48,.46),'#3c3f4a',s*.8,.24,0,{p:g,o:.01});M(B(.08,.7,.06),'#3c3f4a',s*.8,.55,-.26,{p:g,o:.01});}return g;}
function mailbox(p,x,z,c){M(B(.1,1,.1),'#8a6a48',x,.5,z,{p,o:.015});M(B(.32,.3,.5),c,x,1.12,z,{p,o:.02});M(B(.04,.2,.04),'#e2403e',x+.18,1.28,z+.1,{p,o:0});}
function hydrant(p,x,z){M(new THREE.CylinderGeometry(.14,.17,.6,12),'#e2403e',x,.3,z,{p,o:.02});M(new THREE.SphereGeometry(.15,12,8),'#e2403e',x,.62,z,{p,o:.02});M(new THREE.CylinderGeometry(.06,.06,.36,8),'#c8302e',x,.4,z,{p,o:0}).rotation.z=Math.PI/2;}
function dog(p,col='#c98b4f'){const d={root:G(p)},R=d.root;M(B(.6,.28,.26),col,0,.38,0,{p:R,o:.02}).rotation.y=Math.PI/2;
 d.head=G(R);d.head.position.set(0,.52,.32);M(B(.26,.24,.28),col,0,0,0,{p:d.head,o:.02});M(B(.12,.1,.14),'#3a2a20',0,-.04,.17,{p:d.head,o:.01});
 for(const s of[-1,1]){M(B(.07,.16,.06),shade(col,-.35),s*.1,.13,-.04,{p:d.head,o:0});const e=M(new THREE.SphereGeometry(.03,8,6),'#1c1a24',s*.07,.05,.145,{p:d.head,o:0});}
 d.tail=G(R);d.tail.position.set(0,.48,-.3);M(B(.05,.05,.24),col,0,.05,-.1,{p:d.tail,o:.01});
 d.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>{const l=G(R);l.position.set(a*.09,.26,b*.2);M(B(.08,.26,.08),col,0,-.13,0,{p:l,o:.01});return l;});return d;}
const npcT=(t,ph)=>t+ph;
// townspeople + traffic + birds; returns life(t) that poses them (pure function of t)
function townLife(g){const L=[];
 // dog walker on the south sidewalk, heading east, small dog trotting ahead on a leash
 const wk=makeChar({adult:1,hood:'#4fae7a',pants:'#3a3550',hair:'#7a4a2a',style:'bowl',h:1.22,shoe:'#2a2730'}),pup=dog(g),leash=M(new THREE.CylinderGeometry(.012,.012,1,4),'#2a2730',0,0,0,{p:g,o:0,sh:false});
 L.push(t=>{const x=-4+1.15*t,J=gait(x/1.25*Math.PI*2,0);J.sh[1]=.55;J.el[1]=.5;applyJ(wk,J,{x,z:4.25,rot:Math.PI/2});wk.face({mouth:'smile'});
  const dx=x+1.25,ph=t*9;pup.root.position.set(dx,0,3.9);pup.root.rotation.y=Math.PI/2;pup.legs.forEach((l,i)=>l.rotation.x=.5*Math.sin(ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0)));pup.tail.rotation.y=.6*Math.sin(t*14);pup.head.rotation.y=.25*Math.sin(t*1.3);
  const a=new THREE.Vector3(x+.42,.92,4.55),b=new THREE.Vector3(dx-.15,.5,3.9);leash.position.copy(a).lerp(b,.5);leash.scale.y=a.distanceTo(b);leash.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());});
 // neighbour in his front yard watering the flowers (turns to watch whoever runs by)
 const nb=makeChar({adult:1,hood:'#dfe9f7',pants:'#6b5a48',skin:'#e0a77e',style:'bald',h:1.15,shoe:'#5a4030'});
 const can=G(nb.held);M(B(.26,.22,.16),'#5b8bd9',0,-.05,.05,{p:can,o:.015});M(new THREE.CylinderGeometry(.02,.03,.3,6),'#5b8bd9',0,.02,.25,{p:can,o:0}).rotation.x=1.1;
 L.push((t,watch)=>{const J=idle(t);J.sh[1]=.75+.08*Math.sin(t*1.7);J.el[1]=.25;J.hp=.25;let rot=Math.PI*.95;
  if(watch){const k=cl(1-Math.abs(watch[0]-14.6)/9);rot=angLerp(rot,Math.atan2(watch[0]-14.6,watch[1]+7.4),k);J.hp=lerp(.25,-.05,k);}
  applyJ(nb,J,{x:14.6,z:-7.4,rot});nb.face({mouth:watch&&Math.abs(watch[0]-14.6)<5?'O':'smile',talk:.4});});
 // park: jogger looping the pond path, reader on a bench, a kid feeding the ducks
 const jg=makeChar({adult:1,hood:'#3fa9f5',pants:'#2e3550',hair:'#2a1c14',style:'puff',h:1.25,band:'#ffffff',shoe:'#ffffff'});
 L.push(t=>{const r=7.7,w=3/r,a=-5.35+w*t,J=gait(a*r/2.2*Math.PI*2,.65);applyJ(jg,J,{x:46+Math.cos(a)*r,z:-14+Math.sin(a)*r,rot:Math.atan2(-Math.sin(a),Math.cos(a))});jg.face({mouth:'flat',squint:.2});});
 const rd=makeChar({adult:1,hood:'#b48ef0',pants:'#2e3550',hair:'#c9c2b2',style:'puff',h:1.18,glasses:1});
 const book=G(rd.held);M(B(.34,.24,.05),'#e2403e',0,-.04,.08,{p:book,o:.015});
 L.push(t=>{const J=J0();J.crouch=.3;J.hip=[1.5,1.5];J.knee=[1.55,1.55];J.sh=[1.0,1.0];J.el=[1.15,1.15];J.shz=[.05,.05];J.hp=.38+.03*Math.sin(t*.7);J.y=0;
  applyJ(rd,J,{x:55.3,z:-17.6,rot:-2.1});rd.face({mouth:'smile',open:.55,look:[0,.6]});});
 const kd=makeChar({hood:'#ffd23f',pants:'#5b8bd9',hair:'#5a3b26',style:'puff',h:.8});
 L.push(t=>{const u=(t%2.4)/2.4,J=idle(t);const th=u<.25?Math.sin(u/.25*Math.PI):0;J.sh[1]=lerp(.2,2.2,th);J.el[1]=.4;J.lean=-.05+.1*th;
  applyJ(kd,J,{x:49.6,z:-21.4,rot:Math.atan2(46-49.6,-14+21.4)});kd.face({mouth:th>.2?'O':'grin',talk:.4});});
 // traffic: one car drives east along the far lane; wheels spin
 const cr=car(g,0,1.5,'#9a7cff',Math.PI/2);const wh=cr.children.filter(m=>m.geometry&&m.geometry.type=='CylinderGeometry');
 L.push(t=>{cr.position.x=-90+9*t;wh.forEach(w=>w.rotation.x=-t*9/.33);});
 // birds: a small flock crossing the sky
 const birds=[0,1,2,3].map(i=>{const b=G(g);for(const s of[-1,1]){const w=G(b);w.position.x=s*.04;M(B(.42,.03,.14),'#3a3550',s*.21,0,0,{p:w,o:0,sh:false});b['w'+s]=w;}M(B(.1,.08,.3),'#3a3550',0,0,0,{p:b,o:0,sh:false});return b;});
 L.push(t=>birds.forEach((b,i)=>{const x=-30+5.5*t+i*1.6-(i%2)*.8;b.position.set(x,15+Math.sin(t*.8+i)*.6+(i%2)*.9,-26-i*1.4);b.rotation.y=Math.PI/2;const f=.7*Math.sin(t*11+i*1.7);b['w-1'].rotation.z=f;b['w1'].rotation.z=-f;}));
 return(t,watch)=>L.forEach(f=>f(t,watch));}
// the street: road along x, houses both sides; our house at x=0 (north side, z<0), Pip next door at x=8; duck pond park at x=44
const CLEAR=[[39.5,-6.2,4.5],[40.5,-6.5,3]],clear=(x,z)=>CLEAR.every(([a,b,r])=>Math.hypot(x-a,z-b)>r);
export function street(p=scene){const g=G(p);const bush=[],flow=[[],[],[]];
 const gr=ground(20,-10,420,420,'#ffffff');gr.material=toon('#ffffff',{map:grassT});sky3D(g);const rd=ground(0,0,140,6,'#ffffff',.01);rd.material=toon('#ffffff',{map:roadT});
 for(const s of[-1,1]){const w=ground(0,s*4.1,140,2.2,'#ffffff',.02);w.material=toon('#ffffff',{map:walkT});M(B(140,.12,.18),'#cfc8b8',0,.06,s*3,{p:g,o:0});}
 const cols=[['#f6e3c4','#ef6b73'],['#dfe9f7','#5b8bd9'],['#fbe7ef','#b48ef0'],['#e7f4e1','#e0a03a'],['#fff1c9','#4fae7a'],['#f1e2d3','#7a6a9a']];
 for(let i=-5;i<=4;i++)for(const s of[-1,1]){if(s>0&&i==4)continue;// park side: keep the sight line to the pond open
  const x=i*8,[wa,ro]=cols[((i+7)*3+(s>0?1:0))%6];house(g,x,s*-10,{wall:wa,roof:ro,face:s>0?1:-1});
  if(!(s>0&&(i==0||i==1)))fence(g,x-3,x+3,s*-6.6);tree(g,x+3.6,s*-7.4,.9+rnd(i*7+s)*.3);if(i%2==0)lamp(g,x+4,s*5.4);
  mailbox(g,x+2.4,s*-5.7,['#5b8bd9','#e2403e','#4fae7a','#3c3f4a'][(i+5+(s>0?0:2))%4]);
  for(const[bx,bs]of[[1.2,.42],[1.75,.36],[-2.1,.4]])bush.push([x+bx,bs*.8,s*-(7.35),bs,0,bs*.85]);
  for(let k=0;k<9;k++)flow[k%3].push([x-2.6+k*.17+rnd(i*9+k)*.1,.18,s*-(6.95+rnd(k+i)*.2),.07]);}
 fence(g,4.2,4.2+0.01,-7);// gate post between our yard and Pip's
 for(let x=-60;x<=60;x+=20){M(new THREE.CylinderGeometry(.11,.14,7,8),'#7a5a3e',x,3.5,6.2,{p:g,o:.02});M(B(1.6,.1,.1),'#7a5a3e',x,6.6,6.2,{p:g,o:.01});
  if(x<60)for(const q of[-.6,.6]){const wr=M(new THREE.CylinderGeometry(.015,.015,20,4),'#2a2730',x+10,6.66,6.2+q,{p:g,o:0,sh:false});wr.rotation.z=Math.PI/2;}}
 hydrant(g,10.5,3.6);hydrant(g,-21,-3.6);bin(g,-6,3.5);bin(g,26.5,3.5);
 for(const[x,z,c,r]of[[-14,2.2,'#7cc0ff',Math.PI/2],[-24,-2.2,'#ef6b73',-Math.PI/2],[-30,-2.2,'#ffd23f',-Math.PI/2],[-36,2.2,'#e9e4f4',Math.PI/2],[-50,2.2,'#4fae7a',Math.PI/2],[-42,2.2,'#f4a52b',Math.PI/2],[60,2.2,'#7cc0ff',-Math.PI/2]])car(g,x,z,c,r);
 // park + pond at the east end
 const pond=M(new THREE.CircleGeometry(6,48),toon('#6cc3e8',{emissive:'#2a6f9a',emissiveIntensity:.15}),46,.03,-14,{p:g,o:0});pond.rotation.x=-Math.PI/2;
 const rim=M(new THREE.RingGeometry(6,6.5,48),'#cfc8b8',46,.04,-14,{p:g,o:0});rim.rotation.x=-Math.PI/2;
 for(let i=0;i<6;i++)tree(g,38+rnd(i)*18,-24+rnd(i*3)*6,1+rnd(i*5)*.4);
 const ring=M(new THREE.RingGeometry(7.2,8.3,64),'#ffffff',46,.035,-14,{p:g,o:0});ring.rotation.x=-Math.PI/2;ring.material=toon('#ffffff',{map:sandT});
 const ent=ground(40.5,-6.3,1.8,3.2,'#ffffff',.035);ent.material=ring.material;
 for(const[a,r]of[[-.9,9.4],[-.35,9.4],[2.6,9.3]])bench(g,46+Math.cos(a)*r,-14+Math.sin(a)*r,Math.atan2(-Math.cos(a),-Math.sin(a)));
 const pads=[],reeds=[];for(let i=0;i<14;i++){const a=rnd(i*41)*7,r=2+rnd(i*43)*3.6,x=46+Math.cos(a)*r,z=-14+Math.sin(a)*r;if(Math.hypot(x-45,z+13.5)>1.8)pads.push([x,.045,z,.32+rnd(i)*.2,rnd(i*3)*6,.05]);}
 inst(g,new THREE.CylinderGeometry(1,1,1,14,1,false,0,5.8),'#4f9a5f',pads,{sh:false});
 for(let i=0;i<70;i++){const a=-2.4+rnd(i*7)*2.9,r=5.7+rnd(i*9)*.5;reeds.push([46+Math.cos(a)*r,.45,-14+Math.sin(a)*r,.05,rnd(i)*3,.6+rnd(i*5)*.5]);}
 inst(g,new THREE.ConeGeometry(1,1.6,5),'#5c8f3e',reeds,{sh:false});
 for(let i=0;i<12;i++){const a=rnd(i*5+2)*7,r=10.5+rnd(i*3+1)*3.5,x=46+Math.cos(a)*r,z=-14+Math.sin(a)*r;if(clear(x,z))bush.push([x,.35,z,.45+rnd(i)*.25]);}
 for(let i=0;i<10;i++){const a=rnd(i*13+4)*7,r=12+rnd(i*11)*5,x=46+Math.cos(a)*r,z=-14+Math.sin(a)*r-2;if(clear(x,z))tree(g,x,z,.9+rnd(i*7)*.5);}
 inst(g,SPH,'#4e9d55',bush);['#ef6b73','#ffd23f','#f6a6d8'].forEach((c,k)=>inst(g,SPH,c,flow[k],{sh:false}));
 return{g,pond:[46,-14],life:townLife(g)};}
export function duck(p,x,z,rot=0){const g=G(p);g.position.set(x,.08,z);g.rotation.y=rot;const b=M(new THREE.SphereGeometry(.28,14,10),'#ffffff',0,.18,0,{p:g});b.scale.set(1,.75,1.35);
 M(new THREE.SphereGeometry(.17,12,10),'#4f9a5f',0,.46,.3,{p:g});for(const q of[-1,1]){M(new THREE.SphereGeometry(.055,10,8),'#ffffff',q*.12,.51,.36,{p:g,o:0,sh:false});M(new THREE.SphereGeometry(.03,8,6),'#1c1a24',q*.14,.515,.39,{p:g,o:0,sh:false});}const bk=M(new THREE.ConeGeometry(.07,.2,8),'#f4a52b',0,.44,.5,{p:g,o:.01});bk.rotation.x=Math.PI/2;return g;}
