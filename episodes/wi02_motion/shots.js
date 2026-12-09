// wi02 motion test (~15 s): walk -> chase run -> both jump the bin -> sneeze mid-run -> POP -> rival dives on air -> pond splash
import * as X from '../../longform/world.js';
export default function(K){
const{T,film,wt,W,H,o,cl,eo,lerp}=K,{THREE}=X;
const shots=[],sh=(at,f,x={})=>shots.push({at,f,...x});
X.look('day');X.street();
const hero=X.makeChar({pants:'#6f8fd8',shoe:'#e9e4f4'});
const pip=X.makeChar({hood:'#8e6bd6',hair:'#5a3b26',style:'bowl',glasses:1,h:.92,pants:'#2e3550'});
pip.held.add(new THREE.Mesh(new THREE.BoxGeometry(.13,.24,.02),X.toon('#1c1a24')));
const dash=X.makeChar({hood:'#e2403e',stripe:'#ffffff',pants:'#e2403e',hair:'#d9822b',style:'spike',band:'#ffffff',h:1.06,shoe:'#2a2730'});
const ducks=[[43,-12,1],[48,-15.5,-2],[45.5,-16.8,2.5],[49,-12.5,.5]].map(([x,z,r])=>X.duck(X.scene,x,z,r));
const JX=18;X.bin(X.scene,JX,-4.1);
const sn=wt('sn','CHOO'),POP=sn+.08,ARR=POP+1.25;
// ---- hero: walk out of the door, run east along the sidewalk, sneeze mid-stride ----
const P1=X.path([[0,-7.4],[0,-4.6],[1.4,-4.1],[60,-4.1]]),t1=3.4;
const dWalk=t=>X.travel(t,.5,P1.L,1.25);const d1=dWalk(t1);
const dRun=t=>t<t1?dWalk(t):d1+1.25*(t-t1)+X.travel(t,t1,99,5.6-1.25,.5);
const speed=(f,t)=>(f(t+.02)-f(t-.02))/.04;
const cross=(f,x)=>{for(let t=0;t<20;t+=.005)if(P1.at(f(t)).x>=x)return t;return 99;};
const JD=.6,tj=cross(dRun,JX-1.15);
function locomote(f,t,str=[1.35,2.8]){const sp=speed(f,t),run=cl((sp-1.4)/3.4),d=f(t),ph=d/lerp(str[0],str[1],run)*Math.PI*2;
 let J=sp>.15?X.gait(ph,run):X.idle(t);if(sp>.15&&sp<1)J=X.mixJ(X.idle(t),J,sp);return[J,run];}
function heroPose(t){const p=P1.at(dRun(t));let[J,run]=locomote(dRun,t),lift=0,F;
 if(t>tj&&t<tj+JD){const[jj,l]=X.jumpJ((t-tj)/JD,X.J0(),.85);J=X.mixJ(J,jj,cl(Math.min((t-tj)/.08,(tj+JD-t)/.08)));lift=l;}
 if(t>t1-1&&t<t1)J.hy=-1.2*Math.sin(Math.PI*(t-(t1-1)));// glance back at Dash
 F={mouth:run>.3?'O':'smile',talk:run>.3?.25:0,look:t>t1-1&&t<t1?[-.7,0]:[0,0],worry:run>.3?.5:0};
 if(t>sn-1.35){const[sj,sf]=X.sneezeJ(t,sn),k=cl((t-(sn-1.35))/.25);// upper body sneezes, legs keep running
  for(const n of['sh','shz','el'])J[n]=J[n].map((v,i)=>lerp(v,sj[n][i],k));J.hp=lerp(J.hp,sj.hp,k);J.lean=lerp(J.lean,sj.lean+.2,k);F=sf;}
 return{J,F,x:p.x,z:p.z,rot:p.rot,lift,scale:t<POP?1:0};}
// arrival: drop from 1.6 m into the pond
function heroPond(t){const u=t-ARR,J=X.J0();J.sh=[2.6,2.6];J.shz=[.5,.5];J.el=[.2,.2];J.hip=[.4,.4];J.knee=[.6,.6];
 return{J,F:{mouth:'O',talk:.8,wide:1.15,browUp:1.4},x:45,z:-13.5,rot:2.6,lift:Math.max(-.95,1.6-4.9*Math.max(0,u)**2),scale:u<0?0:cl(u/.15)};}
// ---- Dash: closes the gap, jumps the bin too, dives at the spot where the hero vanished ----
const gap=t=>lerp(12,1.5,eo(cl((t-2.4)/(sn-2.4))));
const hx=t=>P1.at(dRun(Math.min(t,POP))).x;
const DV=t=>t<POP?hx(t)-gap(t)+16:hx(POP)-gap(POP)+16+X.travel(t,POP,2.6,6,.0001)*1;// distance from x=-16
const PD=X.path([[-16,-4.1],[80,-4.1]]);const tjd=(()=>{for(let t=0;t<20;t+=.005)if(DV(t)-16>=JX-1.15)return t;return 99;})();
const TD=POP+.05,SU=ARR+2.25;// dive, then sit up and look around
function dashPose(t){let dx=0;let[J]=locomote(DV,t,[1.45,2.9]),lift=0,pitch=0,F={mouth:'grin',squint:.35};
 if(t>tjd&&t<tjd+JD){const[jj,l]=X.jumpJ((t-tjd)/JD,X.J0(),.8);J=X.mixJ(J,jj,cl(Math.min((t-tjd)/.08,(tjd+JD-t)/.08)));lift=l;}
 if(t>TD){const u=t-TD,k=eo(u/.35);J=X.J0();J.sh=[2.9,2.9];J.shz=[.25,.25];J.el=[.1,.1];J.hip=[-.35,-.2];J.knee=[.5,.3];pitch=1.48*k;lift=u<.45?.55*Math.sin(Math.PI*u/.45)+.25*k:.25;
  F={mouth:'O',talk:.9,browUp:1.5,wide:1.1};
  if(t>SU){const v=t-SU,k=eo(cl(v/.55)),S=X.J0();S.crouch=.63;S.hip=[1.5,1.5];S.knee=[.5,.5];S.sh=[-.55,-.55];S.shz=[.35,.35];S.el=[.3,.3];S.lean=-.1;
   J=X.mixJ(J,S,k);pitch*=1-k;lift*=1-k;dx=.75*k;const w=Math.max(0,v-.6);J.hy=.75*Math.sin(w*2.3)*cl(w/.3);J.hp=-.1;
   F={mouth:'flat',worry:.8,browUp:1,look:[Math.sin(w*2.3)*.9,0]};}}
 const q=PD.at(DV(t)+dx);return{J,F,x:q.x,z:q.z,rot:q.rot,lift,pitch};}
function pipPose(t){const J=X.idle(t+1.3);J.sh=[0,1.45];J.el=[.2,1.25];J.hy=-.25;return{J,F:{mouth:'grin',squint:.2},x:7.3,z:-6.1,rot:2.6};}
function put(c,s){X.applyJ(c,s.J,{x:s.x,z:s.z,rot:s.rot,lift:s.lift??0,scale:s.scale??1,pitch:s.pitch??0});c.face(s.F);}
function frame(t,pond=false){put(hero,pond?heroPond(t):heroPose(t));put(dash,dashPose(t));put(pip,pipPose(t));ducks.forEach((d,i)=>d.position.y=.08+.03*Math.sin(t*3+i));}
const hp=t=>{const s=heroPose(Math.min(t,POP-.01));return[s.x,0,s.z];};
// ---- shots ----
sh(0,T.draw(t=>{frame(t);X.shoot([7.5,3.4,5.5],[2.2,1.1,-5.2],42);X.draw3D();}),{name:'wide'});
sh(2.75,T.draw(t=>{frame(t);X.follow(hp,t,{off:[-2.2,1.7,7.6],lag:.1,ahead:.1,fov:40,dy:1});X.draw3D();}),{name:'track'});
sh(tj-.5,T.draw(t=>{frame(t);X.shoot([JX+5.2,.55,.2],[JX-.4,1.1,-4.1],40);X.draw3D();}),{name:'jump-low'});
sh(tj+JD-.04,T.draw(t=>{frame(t);X.follow(hp,t,{off:[6.2,1.5,1.6],lag:0,ahead:0,fov:34,dy:1.3});X.draw3D();}),{name:'front'});
sh(sn-.75,T.draw((t,u,d)=>{frame(t);const s=heroPose(t);hero.root.visible=false;X.shoot([s.x-1.1,2.3,s.z+1.2],[45,.6,-14],26);X.draw3D();hero.root.visible=true;
 const[px,py]=X.proj(46,.4,-14);const k=eo(u/.25);o.strokeStyle='#ffd23f';o.lineWidth=10;o.beginPath();o.ellipse(px,py,200*k,60*k,0,0,7);o.stroke();}),{name:'pov',cutG:.1});
sh(sn-.38,T.draw(t=>{frame(t);const s=heroPose(Math.min(t,POP-.01));X.shoot([s.x+2.3,1.95,s.z+2.2],[s.x+.2,1.8,s.z],30);X.draw3D();
 if(t>=POP){const[px,py]=X.proj(s.x,1.3,s.z);X.popFx(t,POP,px,py,1.3);}}),{name:'choo',cut:false});
sh(POP+.45,T.draw(t=>{frame(t);const s=dashPose(t);X.shoot([s.x+1.5,1.1,s.z+5.2],[s.x+.6,.6,s.z],40);X.draw3D();}),{name:'dive'});
sh(ARR-.3,T.draw(t=>{frame(t,true);X.shoot([39.5,2.6,-6.2],[45.5,.7,-13.6],40);X.draw3D();const[px,py]=X.proj(45,1.6,-13.5);X.popFx(t,ARR,px,py,1,{word:'',arrive:true});
 const ts=ARR+.57;if(t>ts){const u=t-ts,[sx,sy]=X.proj(45,0,-13.5);o.save();o.globalAlpha=cl(1-u/.9);o.strokeStyle='#e8f7ff';o.lineWidth=10;
  for(const r of[1,1.6]){o.beginPath();o.ellipse(sx,sy,(90+u*260)*r,(26+u*70)*r,0,0,7);o.stroke();}
  o.fillStyle='#e8f7ff';for(let i=0;i<14;i++){const a=-Math.PI*(i+.5)/14,v=300+K.rnd(i)*260;o.beginPath();o.arc(sx+Math.cos(a)*v*u,sy+Math.sin(a)*v*u+900*u*u,10,0,7);o.fill();}o.restore();
  K.sfxWord('SPLOOSH!',sx+170,sy-230,120,ts,t,{fill:'#ffffff'});}}),{name:'pond'});
sh(ARR+1.9,T.draw(t=>{frame(t,true);const s=dashPose(t);X.shoot([s.x+3.4,1.15,s.z+2.7],[s.x+.2,.7,s.z],38);X.draw3D();}),{name:'dash-lost'});
// ---- sound: footsteps from gait phase, jumps, pops ----
const steps=(f,str,t0,t1,g)=>{let last=null;for(let t=t0;t<t1;t+=1/60){const sp=speed(f,t),k=Math.floor(f(t)/lerp(str[0],str[1],cl((sp-1.4)/3.4))*2+.5);if(last!==null&&k!==last)K.cue(t,'step',g,1+((k%3)-1)*.06);last=k;}};
steps(dRun,[1.35,2.8],.5,tj,.4);steps(dRun,[1.35,2.8],tj+JD,POP,.4);steps(DV,[1.45,2.9],2.4,tjd,.28);steps(DV,[1.45,2.9],tjd+JD,TD,.28);
K.cue(tj,'swish',.3);K.cue(tj+JD-.05,'thud',.3);K.cue(tjd+JD-.05,'thud',.25);K.cue(POP,'pop',.9);K.cue(TD+.45,'thud',.6);K.cue(ARR,'pop',.5,1.3);K.cue(ARR+.57,'thud',.5,.7);
film({shots,chapters:[{at:.1,tag:'MOTION TEST',intro:false}],end:ARR+4.4,music:[[0,ARR+4.1,'drive']]});}
