// wi02 motion preview (~16 s): walk -> chase -> both jump the bin -> sneeze mid-run -> POP (slow-mo) -> rival dives on air -> pond -> duck stare -> rival confused
import * as X from '../../longform/world.js';
export default function(K){
const{T,film,wt,W,H,o,cl,eo,lerp}=K,{THREE}=X;
const shots=[],sh=(at,f,x={})=>shots.push({at,f,...x});
X.look('day');const ST=X.street();
const hero=X.makeChar({pants:'#6f8fd8',shoe:'#e9e4f4'});
const pip=X.makeChar({hood:'#8e6bd6',hair:'#5a3b26',style:'bowl',glasses:1,h:.92,pants:'#2e3550'});
pip.held.add(new THREE.Mesh(new THREE.BoxGeometry(.13,.24,.02),X.toon('#1c1a24')));
const dash=X.makeChar({hood:'#e2403e',stripe:'#ffffff',pants:'#e2403e',hair:'#d9822b',style:'spike',band:'#ffffff',h:1.06,shoe:'#2a2730'});
const ducks=[[43,-12,1],[48,-15.5,-2],[45.5,-16.8,2.5],[49,-12.5,.5],[46.6,-12.2,0]].map(([x,z,r])=>X.duck(X.scene,x,z,r));
const JX=18;X.bin(X.scene,JX,-4.1);
const sn=wt('sn','CHOO'),POP=sn+.08,ARR=POP+1.25;
// ---- time warp: 0.5 s of real time shows 0.15 s of scene after the POP (slow-mo), then the scene runs 0.35 s behind ----
const SL=.5,SF=.3,LAG=SL*(1-SF);
const Wt=t=>t<POP?t:t<POP+SL?POP+(t-POP)*SF:t-LAG;// real -> scene
const R=ts=>ts<POP?ts:ts<POP+SL*SF?POP+(ts-POP)/SF:ts+LAG;// scene -> real
// ---- hero: walk out of the door, run east along the sidewalk, sneeze mid-stride ----
const P1=X.path([[0,-6.6],[0,-4.6],[1.4,-4.1],[60,-4.1]]),t1=2.4;// already out of the door when the shot opens
const dWalk=t=>X.travel(t,0,P1.L,1.7,.3);const d1=dWalk(t1);
const dRun=t=>t<t1?dWalk(t):d1+1.7*(t-t1)+X.travel(t,t1,99,5.6-1.7,.5);
const speed=(f,t)=>(f(t+.02)-f(t-.02))/.04;
const cross=(f,x)=>{for(let t=0;t<20;t+=.005)if(P1.at(f(t)).x>=x)return t;return 99;};
const JD=.6,tj=cross(dRun,JX-1.15);
const GB=[4.7,5.4];// glance back at Dash, once he is on screen
function locomote(f,t,str=[1.35,2.8]){const sp=speed(f,t),run=cl((sp-1.4)/3.4),d=f(t),ph=d/lerp(str[0],str[1],run)*Math.PI*2;
 let J=sp>.15?X.gait(ph,run):X.idle(t);if(sp>.15&&sp<1)J=X.mixJ(X.idle(t),J,sp);return[J,run];}
function heroPose(t){const p=P1.at(dRun(t));let[J,run]=locomote(dRun,t),lift=0;
 if(t>tj&&t<tj+JD){const[jj,l]=X.jumpJ((t-tj)/JD,X.J0(),.85);J=X.mixJ(J,jj,cl(Math.min((t-tj)/.08,(tj+JD-t)/.08)));lift=l;}
 let F=run<.3?{mouth:'smile'}:{mouth:'flat',squint:.3,worry:.25};
 if(t>GB[0]&&t<GB[1]){const k=Math.sin(Math.PI*(t-GB[0])/(GB[1]-GB[0]));J.hy=-1.25*k;F={mouth:'O',talk:.7,wide:1.15,browUp:1.3,look:[-.8,0]};}
 if(t>sn-1.35){const[sj,sf]=X.sneezeJ(t,sn),k=cl((t-(sn-1.35))/.25);// upper body sneezes, legs keep running
  for(const n of['sh','shz','el'])J[n]=J[n].map((v,i)=>lerp(v,sj[n][i],k));J.hp=lerp(J.hp,sj.hp,k);J.lean=lerp(J.lean,sj.lean+.2,k);F=sf;}
 return{J,F,x:p.x,z:p.z,rot:p.rot,lift,scale:t<POP?1:0};}
// arrival: drop from 1.6 m into the pond, facing the park entrance; then stand there, dripping
const HX=45,HZ=-13.5,HR=-.65;
function heroPond(t){const u=t-ARR,J=X.J0(),k=cl((u-.9)/.4);J.sh=[lerp(2.6,.35,k),lerp(2.6,.35,k)];J.shz=[lerp(.5,.3,k),lerp(.5,.3,k)];J.el=[.2,.2];J.hip=[.4*(1-k),.4*(1-k)];J.knee=[.6*(1-k),.6*(1-k)];
 const F=u<1.1?{mouth:'O',talk:.8,wide:1.15,browUp:1.4}:{mouth:'flat',worry:.6,browUp:.4,open:(u%2.2>2.05)?.1:1,look:[0,-.2]};
 return{J,F,x:HX,z:HZ,rot:HR,lift:Math.max(-.95,1.6-4.9*Math.max(0,u)**2),scale:u<0?0:cl(u/.15)};}
// ---- Dash: closes the gap, jumps the bin too, reaches for the hero, dives at the spot where he vanished ----
const gap=t=>lerp(12,1.5,eo(cl((t-1.8)/(sn-1.8))));
const hx=t=>P1.at(dRun(Math.min(t,POP))).x;
const DV=t=>t<POP?hx(t)-gap(t)+16:hx(POP)-gap(POP)+16+X.travel(t,POP,2.6,6,.0001);// distance from x=-16
const PD=X.path([[-16,-4.1],[80,-4.1]]);const tjd=(()=>{for(let t=0;t<20;t+=.005)if(DV(t)-16>=JX-1.15)return t;return 99;})();
const TD=POP+.05,SU=ARR+3.4;// dive; sit up and look around
function dashPose(t){let dx=0;let[J]=locomote(DV,t,[1.45,2.9]),lift=0,pitch=0,F={mouth:'grin',squint:.35};
 if(t>tjd&&t<tjd+JD){const[jj,l]=X.jumpJ((t-tjd)/JD,X.J0(),.97);J=X.mixJ(J,jj,cl(Math.min((t-tjd)/.08,(tjd+JD-t)/.08)));lift=l;}
 if(t>sn-.5&&t<=TD){const k=eo(cl((t-(sn-.5))/.25));J.sh[1]=lerp(J.sh[1],1.55,k);J.el[1]=lerp(J.el[1],.15,k);J.shz[1]=.1;F={mouth:'grin',squint:.15,wide:1.1};}
 if(t>TD){const u=t-TD,k=eo(u/.35);J=X.J0();J.sh=[2.9,2.9];J.shz=[.25,.25];J.el=[.1,.1];J.hip=[-.35,-.2];J.knee=[.5,.3];pitch=1.48*k;lift=u<.45?.55*Math.sin(Math.PI*u/.45)+.25*k:.25;
  F={mouth:'O',talk:.9,browUp:1.5,wide:1.1};
  if(t>SU){const v=t-SU,k=eo(cl(v/.55)),S=X.J0();S.crouch=.63;S.hip=[1.5,1.5];S.knee=[.5,.5];S.sh=[-.55,-.55];S.shz=[.35,.35];S.el=[.3,.3];S.lean=-.1;
   J=X.mixJ(J,S,k);pitch*=1-k;lift*=1-k;dx=.75*k;const w=Math.max(0,v-.6);J.hy=.75*Math.sin(w*2.3)*cl(w/.3);J.hp=-.1;
   F={mouth:'flat',worry:.8,browUp:1,look:[Math.sin(w*2.3)*.9,0]};}}
 const q=PD.at(DV(t)+dx);return{J,F,x:q.x,z:q.z,rot:q.rot,lift,pitch};}
// Pip films from her lawn, phone tracking the hero, then Dash
const PX=7.3,PZ=-7.6;
function pipPose(t){const J=X.idle(t+1.3);J.sh=[0,1.45];J.el=[.2,1.25];J.hy=-.1;const s=t<POP?heroPose(t):dashPose(t);
 return{J,F:{mouth:'grin',squint:.2},x:PX,z:PZ,rot:Math.atan2(s.x-PX,s.z-PZ)};}
function put(c,s){X.applyJ(c,s.J,{x:s.x,z:s.z,rot:s.rot,lift:s.lift??0,scale:s.scale??1,pitch:s.pitch??0});c.face(s.F);}
function frame(t,pond=false){const h=heroPose(t),d=dashPose(t);put(hero,pond?heroPond(t):h);put(dash,d);put(pip,pipPose(t));
 ST.life(t,t<POP?[h.x,h.z]:[d.x,d.z]);
 ducks.forEach((d,i)=>{d.position.y=.08+.03*Math.sin(t*3+i);if(i<4)d.rotation.y=[1,-2,2.5,.5][i]+.4*Math.sin(t*.4+i);});
 const sd=ducks[4],q=t-(ARR+3.05);sd.rotation.y=Math.atan2(45-46.6,-13.5+12.2)+(q>0?.35*Math.sin(q*9)*Math.exp(-q*3):0);}
const hp=t=>{const s=heroPose(Math.min(t,POP-.01));return[s.x,0,s.z];};
// ---- shots (real time t; the scene time is Wt(t)) ----
const S3=f=>T.draw((t,u,d)=>f(Wt(t),t,u,d));
sh(0,S3(t=>{frame(t);X.shoot([7.5,3.4,5.5],[2.2,1.1,-5.2],42);X.draw3D();}),{name:'wide'});
sh(.9,S3(t=>{frame(t);X.follow(hp,t,{off:[-2.2,1.7,7.6],lag:.1,ahead:.1,fov:40,dy:1});X.draw3D();}),{name:'track'});
sh(tj-.5,S3(t=>{frame(t);X.shoot([JX+5.2,.55,.2],[JX-.4,1.1,-4.1],40);X.draw3D();}),{name:'jump-low'});
sh(tj+JD-.04,S3(t=>{frame(t);X.follow(hp,t,{off:[6.2,1.5,1.6],lag:0,ahead:0,fov:34,dy:1.3});X.draw3D();}),{name:'front'});
// nose twitch: tight on the face, camera running with him
sh(sn-1.05,S3(t=>{frame(t);const s=heroPose(t);X.shoot([s.x+2.1,1.9,s.z+.85],[s.x,1.72+s.lift,s.z],26);X.draw3D();}),{name:'twitch'});
// what he is looking at: the pond (first person, hero hidden)
sh(sn-.6,S3((t,_,u)=>{frame(t);const s=heroPose(t);hero.root.visible=false;X.shoot([s.x-1.1,2.3,s.z+1.2],[45,.6,-14],26);X.draw3D();hero.root.visible=true;
 const[px,py]=X.proj(46,.4,-14);const k=eo(u/.2);o.strokeStyle='#ffd23f';o.lineWidth=10;o.beginPath();o.ellipse(px,py,200*k,60*k,0,0,7);o.stroke();}),{name:'pov',cutG:.1});
// CHOO: side-on two-shot, Dash reaching in; the vanish plays in slow motion, then Dash launches into the empty air
const PH=P1.at(dRun(POP-.01)).x;
sh(sn-.28,S3(t=>{frame(t);const hx0=Math.min(P1.at(dRun(Math.min(t,POP-.01))).x,PH);X.shoot([hx0+3.2,1.5,-4.1+2.6],[hx0-.6,1.35,-4.1],36);X.draw3D();
 if(t>=POP){const[px,py]=X.proj(PH,1.3,-4.1);X.popFx(t,POP,px,py,1.3);}}),{name:'choo',cut:false});
// the dive: side-on, tracking him through the air onto the sidewalk; dust where he lands
const TL=TD+.45;
sh(POP+SL,S3(t=>{frame(t);const s=dashPose(Math.min(t,TL));X.shoot([s.x+.4,1.0,s.z+4.8],[s.x+.4,.6,s.z],40);X.draw3D();
 if(t>TL){const u=t-TL,[px,py]=X.proj(s.x+.6,.1,s.z);o.save();o.globalAlpha=cl(1-u/.7);o.fillStyle='#efe7d6';
  for(let i=0;i<9;i++){const a=Math.PI*(i/8),r=(50+K.rnd(i)*60)*eo(cl(u/.5));o.beginPath();o.arc(px+Math.cos(a)*r*2.2-60,py-Math.sin(a)*r*.6,(22+K.rnd(i*3)*20)*(1+u),0,7);o.fill();}o.restore();}}),{name:'dive',cutG:.08});
// the pond: he drops in, facing us
sh(R(ARR-.3),S3(t=>{frame(t,true);X.shoot([39.5,2.6,-6.2],[45.5,.7,-13.6],40);X.draw3D();const[px,py]=X.proj(HX,1.6,HZ);X.popFx(t,ARR,px,py,1,{word:'',arrive:true});
 const ts=ARR+.57;if(t>ts){const u=t-ts,[sx,sy]=X.proj(HX,0,HZ);o.save();o.globalAlpha=cl(1-u/.9);o.strokeStyle='#e8f7ff';o.lineWidth=10;
  for(const r of[1,1.6]){o.beginPath();o.ellipse(sx,sy,(90+u*260)*r,(26+u*70)*r,0,0,7);o.stroke();}
  o.fillStyle='#e8f7ff';for(let i=0;i<14;i++){const a=-Math.PI*(i+.5)/14,v=300+K.rnd(i)*260;o.beginPath();o.arc(sx+Math.cos(a)*v*u,sy+Math.sin(a)*v*u+900*u*u,10,0,7);o.fill();}o.restore();
  K.sfxWord('SPLOOSH!',sx+170,sy-230,120,ts,t,{fill:'#ffffff'});}}),{name:'pond'});
// close on his face: soaked, a lily pad on his head, drips
const pad=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.02,14,1,false,0,5.8),X.toon('#4f9a5f'));hero.head.add(pad);pad.position.set(.05,.46,-.02);pad.rotation.set(.15,0,-.2);pad.visible=false;
sh(R(ARR+1.4),S3(t=>{frame(t,true);pad.visible=true;const hy=-.95+1.72;X.shoot([HX-1.05,hy+.15,HZ+1.4],[HX,hy,HZ],30);X.draw3D();pad.visible=false;
 o.save();o.fillStyle='rgba(232,247,255,.95)';o.strokeStyle='rgba(60,120,160,.6)';o.lineWidth=3;
 for(let i=0;i<6;i++){const u=((t*1.3+K.rnd(i))%1),x=W*.36+K.rnd(i*7)*W*.28,y=H*.18+u*H*.55;o.beginPath();o.ellipse(x,y,7,11,0,0,7);o.fill();o.stroke();}o.restore();}),{name:'wet'});
// the duck: deadpan stare, then a quack
const DQ=ARR+3.05;
sh(R(ARR+2.45),S3((t,tr)=>{frame(t,true);X.shoot([45.55,.6,-10.9],[46.05,.55,-12.8],38);X.draw3D();
 K.sfxWord('QUACK.',W*.3,H*.28,90,R(DQ),tr,{fill:'#ffffff',life:1.2});}),{name:'duck'});
// back on the street: Dash sits up, looks around, nothing there
sh(R(ARR+3.5),S3((t,tr)=>{frame(t,true);const s=dashPose(t);X.shoot([s.x+3.4,1.15,s.z+2.7],[s.x+.2,.7,s.z],38);X.draw3D();
 const[px,py]=X.proj(s.x,1.75,s.z);K.sfxWord('?',px+150,py+10,130,R(SU+1.3),tr,{fill:'#ffd23f',life:2});}),{name:'dash-lost'});
// ---- sound: footsteps from gait phase (panned by foot), jumps, pops, the park ----
const steps=(f,str,t0,t1,g,pan)=>{let last=null;for(let t=t0;t<t1;t+=1/60){const sp=speed(f,t),k=Math.floor(f(t)/lerp(str[0],str[1],cl((sp-1.4)/3.4))*2+.5);if(last!==null&&k!==last)K.cue(t,'step',g,1+((k%3)-1)*.06,pan+(k%2?.12:-.12));last=k;}};
steps(dRun,[1.35,2.8],.5,tj,.28,.1);steps(dRun,[1.35,2.8],tj+JD,POP,.28,.1);steps(DV,[1.45,2.9],1.8,tjd,.2,-.35);steps(DV,[1.45,2.9],tjd+JD,TD,.2,-.35);
K.cue(tj,'swish',.3,1,.1);K.cue(tj+JD-.05,'thud',.3,1,.1);K.cue(tjd+JD-.05,'thud',.25,1,-.3);
K.cue(POP,'pop',.9);K.cue(R(TL),'bodyfall',.55,1,.1);K.cue(R(ARR),'pop',.5,1.3);K.cue(R(ARR+.57),'splash',.7);K.cue(R(DQ),'quack',.55,1,.3);K.cue(R(SU+1.3),'pop',.3,1.7,-.1);
K.cue(2.9,'yap',.22,1,-.5);for(const[t,p]of[[.3,-.6],[2.9,.6],[R(ARR+.2),-.5],[R(ARR+2.6),.6],[R(SU+.2),-.6]])K.cue(t,'robin',.1,1,p);K.cue(R(13.6)-3,'carby',.14,1,.4);
film({shots,chapters:[{at:.1,tag:'PREVIEW',intro:false}],end:R(ARR+5.3),music:[[0,R(ARR+5.0),'drive']]});}
