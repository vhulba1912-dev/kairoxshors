// Loop 01 "Ripple Floors": cubes sprout from the hole outward in a ring wave, spin a quarter turn as they swell, and lock into a new floor.
// Three floors per loop (3 colours); the hole in the middle never fills and shows every floor below.
export default function(E){const{THREE,scene,cam,S,cue,cl,lerp,eo,eio,back,rnd}=E;
const C=1.6,NF=4;S.T=C*NF;
const PAL=['#ff6b4a','#14b8a6','#7c5cff','#ffc23d'];// coral, teal, violet, gold
const cols=PAL.map(c=>new THREE.Color(c));
const N=12,TH=.42,GAP=.06,K=.065;// grid half-size, floor thickness, gap, wave delay per unit of distance
const geo=new RB(1-GAP,TH,1-GAP,3,.09);
const mat=new THREE.MeshPhysicalMaterial({roughness:.38,metalness:0,clearcoat:.45,clearcoatRoughness:.35});
const cells=[];for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++)if((i||j)&&Math.hypot(i,j)<=11.2)cells.push([i,j,Math.hypot(i,j)]);
const near=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];const DEEP=12;
const max=cells.length*3+near.length*DEEP;
const im=new THREE.InstancedMesh(geo,mat,max);im.castShadow=im.receiveShadow=true;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(im);
// floor under everything, dark, so the shaft fades to black
const base=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshBasicMaterial({color:'#0b0a12'}));base.rotation.x=-Math.PI/2;scene.add(base);
scene.add(new THREE.HemisphereLight('#fff6ee','#30283a',.75));
const sun=new THREE.DirectionalLight('#fff1e0',3.4);sun.position.set(-9,11,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
// camera: high, long lens, grid turned 45 degrees so the tiles read as diamonds
const D=46,EL=.98;cam.fov=15;cam.updateProjectionMatrix();
cam.position.set(Math.sin(Math.PI/4)*Math.cos(EL)*D,Math.sin(EL)*D,Math.cos(Math.PI/4)*Math.cos(EL)*D);cam.lookAt(0,0,0);
const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color(),Y=new THREE.Vector3(0,1,0);
let n=0;const put=(x,y,z,sx,sy,sz,rot,col)=>{q.setFromAxisAngle(Y,rot);m4.compose(p.set(x,y,z),q,s.set(sx,sy,sz));im.setMatrixAt(n,m4);im.setColorAt(n,col);n++;};
// per-cube timing inside a cycle (seconds after the cycle starts)
const SP=.32,HOLD=.08,SW=.5;// sprout, hold, swell
S.draw=t=>{n=0;const f=t/C,cyc=Math.floor(f),u=t-cyc*C;// world scrolls down one floor per cycle: the top always sits at the same height
 const yOf=m=>(m-f)*TH;// centre height of floor m (floor m is complete from cycle m on)
 for(const[i,j,r]of cells){// settled top floor
  put(i,yOf(cyc)-TH/2,j,1,1,1,0,cols[((cyc%NF)+NF)%NF]);if(r<9)put(i,yOf(cyc-1)-TH/2,j,1,1,1,0,c.copy(cols[(((cyc-1)%NF)+NF)%NF]).multiplyScalar(.86));
  // growing floor cyc+1
  const a=u-r*K;if(a<=0)continue;const cn=cols[(cyc+1)%NF];
  let k,sy,rot;
  if(a<SP){k=.34*back(a/SP,2.2);sy=k;rot=0;}
  else if(a<SP+HOLD){k=.34;sy=k;rot=0;}
  else{const v=(a-SP-HOLD)/SW;const e=eo(v);k=lerp(.34,1,e);sy=lerp(.34,1,e)+.12*Math.sin(Math.PI*cl(v))*(1-e);rot=(1-eio(cl(v*1.15)))*Math.PI/4;}
  const h=TH*sy;put(i,yOf(cyc)+h/2,j,k,sy,k,rot,cn);}
 for(let d=1;d<=DEEP;d++){const m=cyc-d,col=c.copy(cols[((m%NF)+NF)%NF]).multiplyScalar(Math.pow(.86,d));for(const[i,j]of near)put(i,yOf(m)-TH/2,j,1,1,1,0,col);}
 im.count=n;im.instanceMatrix.needsUpdate=true;im.instanceColor.needsUpdate=true;base.position.y=yOf(cyc-DEEP)-TH;};
// sound: one glassy tick per ring as it sprouts (rising), one soft tone per ring as it locks in; a low whoosh as each floor completes
const scale=[0,2,4,7,9,12,14,16,19,21,24];const rings=[...new Set(cells.map(x=>Math.round(x[2])))].sort((a,b)=>a-b).filter(r=>r<=10);
for(let cy=0;cy<NF;cy++){const t0=cy*C,base=[0,3,-2,5][cy];
 for(const r of rings){const ts=t0+r*K;cue(ts,'l_tick_glass',.32*Math.pow(.9,r),Math.pow(2,(scale[Math.min(r,scale.length-1)]+base)/12)*.9,(r%2?.25:-.25));
  cue(ts+SP+HOLD+SW*.75,'l_tap_tone',.38*Math.pow(.88,r),Math.pow(2,(scale[Math.min(r,scale.length-1)]+base-12)/12)*1.2,(r%2?-.2:.2));}
 cue(t0+C*.82,'l_whoosh_heavy',.12,1.3,0);}
}
import{RoundedBoxGeometry as RB}from'three/addons/geometries/RoundedBoxGeometry.js';
