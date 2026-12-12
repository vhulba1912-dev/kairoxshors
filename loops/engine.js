// Seamless 3D loop engine: vertical 1080x1920, everything a pure function of t in [0,T) with state(t)=state(t+T).
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export {THREE};
export const W=1080,H=1920;
export const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.outputColorSpace=THREE.SRGBColorSpace;
export const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;
export const cam=new THREE.PerspectiveCamera(20,W/H,.5,400);
export const S={T:8,cues:[],draw:null,vig:.35};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const eio=x=>(x=cl(x),x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2),eo=x=>1-Math.pow(1-cl(x),3);
export const back=(x,s=1.9)=>{x=cl(x)-1;return 1+(s+1)*x*x*x+s*x*x;};// overshoot ease-out
export const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
export const wrap=t=>((t%S.T)+S.T)%S.T;
// a sound at loop time t (wrapped, so the audio loops too); pan -1..1
export const cue=(t,n,g=1,r=1,pan=0)=>S.cues.push([+wrap(t).toFixed(4),n,+g.toFixed(3),+r.toFixed(4),+pan.toFixed(2)]);
const out=document.getElementById('out'),o=out.getContext('2d');
export function frame(t){S.draw(wrap(t));R.render(scene,cam);o.drawImage(R.domElement,0,0,W,H);
 if(S.vig){const g=o.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${S.vig})`);o.fillStyle=g;o.fillRect(0,0,W,H);}}
