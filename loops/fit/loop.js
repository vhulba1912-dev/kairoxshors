// Loop 02 "The Perfect Fit": candy pieces drop into a tray on the beat, each one a note of a tune.
// The last piece arrives turned the wrong way, bumps the rim, turns, and drops in with zero clearance.
// The full tray slides away and an empty one slides in. Two trays (mirrored layout, two palettes) = one seamless loop.
import{RoundedBoxGeometry as RB}from'three/addons/geometries/RoundedBoxGeometry.js';
export default function(E){const{THREE,R,scene,cam,S,cue,cl,lerp,eo,eio,back}=E;
R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.0;// keeps candy colours saturated (ACES washes them pastel)
const B=.5,C=12*B,NT=2;S.T=C*NT;// 120 BPM; 12 beats per tray
const COLS=4,ROWS=5,GAP=.05,HP=.62,BV=.07,HR=.5,RIM=.42,DZ=13;// grid, clearance, piece height, bevel, rim height/width, tray spacing
const LAY=[[[0,0],[1,0],[0,1],[1,1]],[[2,0],[3,0],[3,1],[3,2]],[[0,2],[0,3],[0,4]],[[1,2],[2,2],[2,1]],[[1,3],[1,4],[2,4]],[[2,3],[3,3],[3,4]]];
const PALS=[['#ff4d6d','#ff8c42','#ffc93c','#4ade80','#38bdf8','#8b5cf6'],['#6366f1','#22d3ee','#34d399','#fde047','#fb923c','#f43f5e']];
const LAND=[2,3,4,5,6].map(b=>b*B),F={arrive:6*B,bump:6.7*B,turn0:7*B,turn1:7.7*B,land:8*B},GO=C-2.2*B;// GO: tray starts sliding away
// ---- geometry: polyomino outline -> inset -> rounded corners -> bevelled extrusion
function outline(cells){const E=new Map(),k=(a,b)=>a+','+b;
 for(const[c,r]of cells){const y0=-r-1,y1=-r,q=[[c,y0],[c+1,y0],[c+1,y1],[c,y1]];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],rev=k(b,a)+'>'+k(a,b);if(E.has(rev))E.delete(rev);else E.set(k(a,b)+'>'+k(b,a),[a,b]);}}
 const nx=new Map([...E.values()].map(([a,b])=>[k(...a),b]));let p=[...E.values()][0][0],pts=[];
 do{pts.push(p);p=nx.get(k(...p));}while(k(...p)!==k(...pts[0]));
 return pts.filter((v,i)=>{const a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length];return(v[0]-a[0])*(b[1]-v[1])-(v[1]-a[1])*(b[0]-v[0])!==0;});}
function pieceGeo(cells,cx,cy){const pts=outline(cells),n=pts.length,s=GAP/2+BV,rr=.13,dir=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[dx/l,dy/l];};
 const P=pts.map((v,i)=>{const d1=dir(pts[(i+n-1)%n],v),d2=dir(v,pts[(i+1)%n]);return[v[0]+s*(-d1[1]-d2[1]),v[1]+s*(d1[0]+d2[0])];});
 const sh=new THREE.Shape();P.forEach((v,i)=>{const d1=dir(P[(i+n-1)%n],v),d2=dir(v,P[(i+1)%n]),a=[v[0]-d1[0]*rr-cx,v[1]-d1[1]*rr-cy],b=[v[0]+d2[0]*rr-cx,v[1]+d2[1]*rr-cy];
  i?sh.lineTo(...a):sh.moveTo(...a);sh.quadraticCurveTo(v[0]-cx,v[1]-cy,...b);});
 const g=new THREE.ExtrudeGeometry(sh,{depth:HP-2*BV,bevelEnabled:true,bevelThickness:BV,bevelSize:BV,bevelSegments:5,curveSegments:8});
 g.rotateX(-Math.PI/2);g.translate(0,BV,0);g.computeVertexNormals();return g;}
// ---- trays: graphite rim around a recessed floor; pieces are children so they ride the tray
const rimMat=new THREE.MeshPhysicalMaterial({color:'#24222c',roughness:.32,metalness:.2,clearcoat:.8,clearcoatRoughness:.2});
const floorMat=new THREE.MeshStandardMaterial({color:'#15141b',roughness:.75});
function rimGeo(){const w=COLS/2,d=ROWS/2,o=RIM,R=.3,sh=new THREE.Shape(),rr=(p,x0,y0,x1,y1,r)=>{p.moveTo(x0+r,y0);p.lineTo(x1-r,y0);p.quadraticCurveTo(x1,y0,x1,y0+r);p.lineTo(x1,y1-r);p.quadraticCurveTo(x1,y1,x1-r,y1);p.lineTo(x0+r,y1);p.quadraticCurveTo(x0,y1,x0,y1-r);p.lineTo(x0,y0+r);p.quadraticCurveTo(x0,y0,x0+r,y0);};
 rr(sh,-w-o,-d-o,w+o,d+o,R);const h=new THREE.Path();rr(h,-w,-d,w,d,.04);sh.holes.push(h);
 const g=new THREE.ExtrudeGeometry(sh,{depth:HR-.08,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:4,curveSegments:8});g.rotateX(-Math.PI/2);g.translate(0,.04,0);return g;}
const RG=rimGeo(),FG=new RB(COLS+.02,.3,ROWS+.02,2,.02);
const trays=PALS.map((pal,ti)=>{const g=new THREE.Group();scene.add(g);
 const rim=new THREE.Mesh(RG,rimMat);rim.castShadow=rim.receiveShadow=true;const fl=new THREE.Mesh(FG,floorMat);fl.position.y=-.15;fl.receiveShadow=true;g.add(rim,fl);
 const pcs=LAY.map((cells,pi)=>{const cs=cells.map(([c,r])=>[ti?COLS-1-c:c,r]);// tray 2: mirrored layout
  const cx=cs.reduce((a,v)=>a+v[0]+.5,0)/cs.length,cz=cs.reduce((a,v)=>a+v[1]+.5,0)/cs.length;
  const mat=new THREE.MeshPhysicalMaterial({color:pal[pi],roughness:.3,clearcoat:1,clearcoatRoughness:.08,sheen:.4,sheenRoughness:.5,sheenColor:'#ffffff',emissive:pal[pi],emissiveIntensity:0});
  const m=new THREE.Mesh(pieceGeo(cs,cx,-cz),mat);m.castShadow=m.receiveShadow=true;g.add(m);
  return{m,mat,x:cx-COLS/2,z:cz-ROWS/2};});
 return{g,pcs};});
// ---- stage: dark floor, pool of light, cool rim light
const ground=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({color:'#1a1720',roughness:.9}));ground.rotation.x=-Math.PI/2;ground.position.y=-.3;ground.receiveShadow=true;scene.add(ground);
scene.add(new THREE.HemisphereLight('#f4ecff','#1a1622',.55));
const key=new THREE.SpotLight('#fff3e6',520,60,.42,.75,2);key.position.set(-6,16,6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0003;key.shadow.normalBias=.02;key.shadow.radius=6;scene.add(key,key.target);
const back_=new THREE.DirectionalLight('#9fb4ff',1.1);back_.position.set(5,6,-10);scene.add(back_);
scene.environmentIntensity=.8;S.vig=.45;
const D=29,EL=.84,FOV=23;cam.fov=FOV;cam.updateProjectionMatrix();
// ---- motion
const DROP=12,FD=.55,fall=(tau,t0)=>{const k=cl((tau-(t0-FD))/FD);return DROP*(1-k*k);};// enters from above the frame// gravity drop that lands at t0
const squash=a=>a<0?0:Math.exp(-a*14)*Math.sin(a*38);// landing spring
S.blur=t=>{const u=t%C;return u>GO-.05&&u<C+.05?5:1;};
S.draw=t=>{const sc=t/C,k=Math.floor(sc),u=t-k*C,sl=eio(cl((u-GO)/(C-GO)));// tray k sits at z=0 until GO, then slides toward the camera
 const yaw=Math.PI/4*0+.035*Math.sin(2*Math.PI*t/S.T);cam.position.set(Math.sin(yaw)*Math.cos(EL)*D,Math.sin(EL)*D,Math.cos(yaw)*Math.cos(EL)*D+.6);cam.lookAt(0,0,.6);
 trays.forEach((tr,ti)=>{tr.g.visible=false;});
 for(const m of[k,k+1]){const ti=((m%NT)+NT)%NT,tr=trays[ti],tau=t-m*C;// tau: time inside tray m's own cycle
  tr.g.visible=true;tr.g.position.set(0,0,(m===k?sl:sl-1)*DZ);
  let dip=0;for(const L of[...LAND,F.land])dip+=squash(tau-L)*.035;tr.g.position.y=-dip;
  tr.pcs.forEach((p,pi)=>{const M=p.m;let y,rot=0,sq;
   if(pi<5){const L=LAND[pi];y=tau<L?fall(tau,L):0;sq=squash(tau-L);}
   else{const{arrive,bump,turn0,turn1,land}=F,hov=1.25,top=HR+.06,wrong=ti?-Math.PI/2:Math.PI/2;
    if(tau<arrive)y=lerp(DROP,hov,eo(cl((tau-(arrive-.55))/.55)));// lowered in, turned the wrong way
    else if(tau<bump)y=lerp(hov,top,cl((tau-arrive)/(bump-arrive))**2);// tries to go in...
    else if(tau<turn0){const a=(tau-bump)/(turn0-bump);y=top+.42*Math.sin(Math.PI*Math.min(1,a*1.25))*(1-a*.3);}// ...bumps the rim
    else if(tau<land-.12)y=top+.3+.1*Math.sin(Math.PI*cl((tau-turn0)/(turn1-turn0)));
    else if(tau<land)y=lerp(top+.3,0,cl((tau-(land-.12))/.12)**2);else y=0;
    rot=tau<turn0?wrong:tau<turn1?wrong*(1-back((tau-turn0)/(turn1-turn0),1.4)):0;
    sq=squash(tau-land);if(tau>=bump&&tau<turn0)M.rotation.z=.08*Math.sin((tau-bump)*40)*Math.exp(-(tau-bump)*9);else M.rotation.z=0;}
   // ripple after the last piece locks: every piece pulses in turn, then a light sweep crosses the tray
   const dist=Math.hypot(p.x-tr.pcs[5].x,p.z-tr.pcs[5].z),rp=tau-F.land-.06-dist*.05;if(pi<5&&rp>0)sq+=squash(rp)*.6;
   const sw=(tau-F.land-.15)*7-(p.x-p.z+5);p.mat.emissiveIntensity=.55*Math.exp(-sw*sw*.6);
   M.position.set(p.x,y,p.z);M.rotation.y=rot;M.scale.set(1+sq*.015,1-sq*.16,1+sq*.015);M.visible=pi<5?tau>LAND[pi]-FD:tau>F.arrive-.56;});}
 key.target.position.set(0,0,0);};
// ---- sound: the tune is the landings. 2 trays = question (I) and answer (IV), 120 BPM, D major pentatonic. Mallet sample is A4.
const st=x=>Math.pow(2,x/12);
const TUNE=[[5,9,12,14,12],[7,9,12,17,14]],CHORD=[[5,9,12,17],[-2,10,14,17]];
for(let m=0;m<NT;m++){const t0=m*C,mir=m?-1:1;
 cue(t0,'f_thock',.32,.62,0);// empty tray settles
 LAND.forEach((L,i)=>{const p=trays[m].pcs[i],pan=cl(p.x*.18,-.5,.5);cue(t0+L,'f_mallet',.55,st(TUNE[m][i]),pan);cue(t0+L,'f_thock',.6,1+i*.04,pan*.6);});
 cue(t0+F.arrive-.5,'l_whoosh_heavy',.07,1.8,0);
 cue(t0+F.bump,'f_tok',.62,1,trays[m].pcs[5].x*.18);cue(t0+F.bump,'f_thock',.3,1.5,0);
 [0,.12,.24,.36].forEach((d,i)=>cue(t0+F.turn0+.04+d,'tick',.16,1.25+i*.05,.15*mir));
 cue(t0+F.land,'f_click',.7,1,0);cue(t0+F.land,'f_thock',.7,.75,0);CHORD[m].forEach((n,i)=>cue(t0+F.land+i*.012,'f_mallet',.42,st(n),[-.35,.35,-.15,.15][i]));
 [0,1,2,3,4,5].forEach(i=>cue(t0+F.land+.18+i*.055,'l_tick_glass',.11*Math.pow(.88,i),st(12+[0,2,4,7,9,12][i]),-.4+i*.16));
 cue(t0+GO+.05,'l_whoosh_heavy',.26,1,0);}
}
