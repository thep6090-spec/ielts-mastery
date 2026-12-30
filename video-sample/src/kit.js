import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const back=(a,b,x)=>{x=cl((x-a)/(b-a));const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const wob=(t,s=0)=>Math.sin(t*7.3+s)*.5+Math.sin(t*12.7+s*2.1)*.3+Math.sin(t*23.1+s*3.7)*.2;
const g=new THREE.DataTexture(new Uint8Array([0,0,0,255, 255,255,255,255]),2,1);g.minFilter=g.magFilter=THREE.NearestFilter;g.needsUpdate=true;
export const toon=(c,o={})=>new THREE.MeshToonMaterial({color:c,gradientMap:g,...o});
const inks={};
export const ink=(w=2.6,c=0x17132b)=>inks[w+'_'+c]??=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:w},c:{value:new THREE.Color(c)}},
 vertexShader:`uniform float w;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);m.xyz+=n*w*.00078*max(1.2,-m.z);gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
export function smoothGeo(geo){let q=geo.clone();for(const k of Object.keys(q.attributes))if(k!='position')q.deleteAttribute(k);q=mergeVertices(q,1e-4);q.computeVertexNormals();return q}
export function mesh(geo,mat,w=2.6,shadow=true){const m=new THREE.Mesh(geo,typeof mat=='number'?toon(mat):mat);m.castShadow=m.receiveShadow=shadow;
 if(w){const o=new THREE.Mesh(smoothGeo(geo),ink(w));m.add(o)}return m}
// --- deformable tube
const NR=16,NS=12,CAP=4;
export class Tube{constructor(mat,w=3){this.n=NS+1+CAP*2;const geo=this.geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array((this.n*NR)*3),3));const ix=[];
  for(let i=0;i<this.n-1;i++)for(let j=0;j<NR;j++){const a=i*NR+j,b=i*NR+(j+1)%NR,c=a+NR,d=b+NR;ix.push(a,b,c,b,d,c)}
  geo.setIndex(ix);this.m=new THREE.Mesh(geo,toon(mat));this.m.castShadow=this.m.receiveShadow=true;const o=new THREE.Mesh(geo,ink(w));this.m.add(o);this.m.frustumCulled=o.frustumCulled=false}
 set(p0,p1,p2,rad,ref=V(1,0,0),flat=1,cp=.7){const c=new THREE.QuadraticBezierCurve3(p0,p1,p2),P=this.geo.attributes.position;let r=0;
  const R=u=>{const f=u*(rad.length-1),i=Math.min(rad.length-2,Math.floor(f));return lerp(rad[i],rad[i+1],ss(0,1,f-i))};
  const ring=(u,off,k)=>{const T=c.getTangent(cl(u,.001,.999)).normalize(),p=c.getPoint(u).addScaledVector(T,off);let S=ref.clone().addScaledVector(T,-ref.dot(T));if(S.length()<.15)S=V(0,0,1).addScaledVector(T,-T.z);S.normalize();const B=T.clone().cross(S),q=R(u)*k;
   for(let j=0;j<NR;j++){const a=j/NR*Math.PI*2,x=Math.cos(a)*q,y=Math.sin(a)*q*flat;P.setXYZ(r*NR+j,p.x+S.x*x+B.x*y,p.y+S.y*x+B.y*y,p.z+S.z*x+B.z*y)}r++};
  for(let k=0;k<CAP;k++){const a=(k+.05)/CAP*Math.PI/2;ring(0,-R(0)*Math.cos(a)*cp,Math.sin(a))}
  for(let i=0;i<=NS;i++)ring(i/NS,0,1);
  for(let k=CAP-1;k>=0;k--){const a=(k+.05)/CAP*Math.PI/2;ring(1,R(1)*Math.cos(a)*.7,Math.sin(a))}
  P.needsUpdate=true;this.geo.computeVertexNormals();this.end=c.getTangent(.999).normalize()}}
// --- face
export function drawFace(x,f,skin){const W=1024;x.fillStyle=skin;x.fillRect(0,0,W,W);x.lineCap=x.lineJoin='round';const K='#1c1730';
 const S=(w,fn,c=K)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();fn();x.stroke()};
 if(f.blush){x.fillStyle=`rgba(255,110,95,${f.blush})`;for(const s of[-1,1]){x.beginPath();x.ellipse(512+s*285,590,75,42,0,0,7);x.fill()}}
 for(const s of[-1,1]){const ex=512+s*165,ey=470,o=f.open,ew=f.big?86:46,eh=(f.big?98:74)*o;
  if(f.dead){S(22,()=>{x.moveTo(ex-48,ey-48);x.lineTo(ex+48,ey+48);x.moveTo(ex+48,ey-48);x.lineTo(ex-48,ey+48)})}
  else if(o<.12){S(20,()=>{x.moveTo(ex-62,ey);x.quadraticCurveTo(ex,ey+(f.squeeze?-34:26),ex+62,ey)})}
  else if(f.big){x.fillStyle='#fff';x.beginPath();x.ellipse(ex,ey,ew,eh,0,0,7);x.fill();S(14,()=>x.ellipse(ex,ey,ew,eh,0,0,7));x.fillStyle=K;x.beginPath();const p=f.pupil??26;x.ellipse(ex+f.lx*40,ey+f.ly*50,p,p*1.15,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ex+f.lx*40-8,ey+f.ly*50-10,8,0,7);x.fill()}
  else{x.save();x.beginPath();x.ellipse(ex+f.lx*34,ey+f.ly*34,ew,74,0,0,7);x.clip();x.fillStyle=K;x.fillRect(ex-200,ey-200,400,400);x.fillStyle='#fff';x.beginPath();x.arc(ex+f.lx*44-14,ey+f.ly*34-26,15,0,7);x.fill();x.fillStyle=skin;x.fillRect(ex-200,ey-200,400,126+148*(1-o)+f.ly*34);x.restore();if(o<.85)S(16,()=>{const y=ey-74+148*(1-o)+f.ly*34;x.moveTo(ex-60+f.lx*34,y);x.lineTo(ex+60+f.lx*34,y)})}
  const by=ey-128-f.brow*40,k=f.angry*34;S(24,()=>{x.moveTo(ex-s*62,by+k+(f.worry||0)*-34);x.quadraticCurveTo(ex,by-16,ex+s*62,by-k+(f.worry||0)*30)})}
 const mx=512+f.lx*18,my=672;x.fillStyle=K;const m=f.mouth;
 if(m=='flat')S(18,()=>{x.moveTo(mx-55,my);x.lineTo(mx+55,my)});
 if(m=='smile')S(18,()=>{x.moveTo(mx-75,my-14);x.quadraticCurveTo(mx,my+56,mx+75,my-14)});
 if(m=='sad')S(18,()=>{x.moveTo(mx-65,my+22);x.quadraticCurveTo(mx,my-38,mx+65,my+22)});
 if(m=='wavy')S(18,()=>{x.moveTo(mx-95,my);for(let i=1;i<=6;i++)x.quadraticCurveTo(mx-95+(i-.5)*31.6,my+(i%2?-30:30),mx-95+i*31.6,my)});
 if(m=='o'){x.beginPath();x.ellipse(mx,my+14,46,60,0,0,7);x.fill();x.fillStyle='#e0525c';x.beginPath();x.ellipse(mx,my+46,28,22,0,0,7);x.fill()}
 if(m=='yell'){x.beginPath();x.moveTo(mx-90,my-40);x.quadraticCurveTo(mx,my-70,mx+90,my-40);x.quadraticCurveTo(mx+76,my+100,mx,my+106);x.quadraticCurveTo(mx-76,my+100,mx-90,my-40);x.fill();x.fillStyle='#e0525c';x.beginPath();x.ellipse(mx,my+72,46,26,0,0,7);x.fill()}
 if(m=='grit'){x.fillStyle='#fff';x.beginPath();x.roundRect(mx-98,my-34,196,76,30);x.fill();S(16,()=>x.roundRect(mx-98,my-34,196,76,30));S(9,()=>{x.moveTo(mx-95,my+4);x.lineTo(mx+95,my+4);for(let i=-2;i<=2;i++){x.moveTo(mx+i*36,my-32);x.lineTo(mx+i*36,my+40)}})}
 for(let i=0;i<(f.sweat||0);i++){const sx=[215,815,300,760][i],sy=[330,380,250,270][i]+((f.t*140+i*70)%130);x.fillStyle='#8fdcff';x.beginPath();x.moveTo(sx,sy-38);x.quadraticCurveTo(sx+34,sy+18,sx,sy+26);x.quadraticCurveTo(sx-34,sy+18,sx,sy-38);x.fill();S(8,()=>{x.moveTo(sx,sy-38);x.quadraticCurveTo(sx+34,sy+18,sx,sy+26);x.quadraticCurveTo(sx-34,sy+18,sx,sy-38)})}
}
const sgnp=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
export class Char{constructor(o={}){const c=this.c={skin:'#fff0d2',top:0xff6a3d,hem:0xd94a26,pants:0x33406b,shoe:0xf4f4ff,...o};const G=this.g=new THREE.Group();
  this.torso=new Tube(c.top,3.4);this.hem=new Tube(c.hem,3);this.neck=new Tube(c.skin,3);this.arms=[0,1].map(()=>new Tube(c.top,3.2));this.cuffs=[0,1].map(()=>new Tube(c.hem,2.6));this.legs=[0,1].map(()=>new Tube(c.pants,3.2));
  for(const t of[this.torso,this.hem,this.neck,...this.arms,...this.cuffs,...this.legs])G.add(t.m);
  // head : rounded tofu block
  this.cv=document.createElement('canvas');this.cv.width=this.cv.height=1024;this.fx=this.cv.getContext('2d');this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=8;
  const h=new THREE.SphereGeometry(1,64,48),p=h.attributes.position,uv=h.attributes.uv;const e=.5;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.pow(Math.pow(Math.abs(x),3.3)+Math.pow(Math.abs(y),3.3)+Math.pow(Math.abs(z),3.3),1/3.3);x/=l;y/=l;z/=l;if(z>.05)uv.setXY(i,x*.5+.5,y*.5+.5);else uv.setXY(i,.02,.02);p.setXYZ(i,x*.44,y*.41,z*.37)}h.computeVertexNormals();
  this.head=new THREE.Group();const hm=new THREE.Mesh(h,toon(0xffffff,{map:this.tex}));hm.castShadow=true;hm.receiveShadow=false;hm.add(new THREE.Mesh(smoothGeo(h),ink(3.6)));this.head.add(hm);this.hm=hm;G.add(this.head);
  if(!o.helmet){this.stem=new Tube(0x4f9e3a,2.6);this.leaf=[0,1].map(()=>new Tube(0x7ed957,2.6));this.head.add(this.stem.m,...this.leaf.map(l=>l.m))}
  else{const hs=new THREE.SphereGeometry(.53,40,24,0,7,0,1.5);const H=mesh(hs,toon(0xdfe5ea,{side:2}),0);H.scale.set(1,.98,.95);H.position.set(0,.03,-.03);H.rotation.x=-.42;H.add(new THREE.Mesh(hs,ink(3.6)));this.head.add(H);const st=mesh(new THREE.TorusGeometry(.515,.035,10,48),0xff4d5e,2.6);st.rotation.x=Math.PI/2-.42;st.position.set(0,.05,-.02);this.head.add(st);
   const vz=mesh(new THREE.TorusGeometry(.4,.05,10,40,Math.PI),0x2b3350,2.6);vz.position.set(0,.16,.3);vz.rotation.x=-.5;vz.scale.y=.75;this.head.add(vz)}
  // hands
  this.hands=[0,1].map(i=>{const g=new THREE.Group(),M=c.glove??c.skin;const palm=mesh(new THREE.SphereGeometry(.085,20,16),toon(M),2.8);palm.scale.set(1,1.05,.62);g.add(palm);g.f=[];
   for(let k=0;k<3;k++){const f=mesh(new THREE.CapsuleGeometry(.03,.07,4,10),toon(M),2.6);f.position.set((k-1)*.052,.105,0);f.rotation.z=-(k-1)*.22;g.add(f);g.f.push(f)}const th=mesh(new THREE.CapsuleGeometry(.03,.055,4,10),toon(M),2.6);th.position.set(i?-.09:.09,.03,.02);th.rotation.z=i?.9:-.9;g.add(th);g.th=th;G.add(g);return g});
  this.feet=[0,1].map(()=>{const g=new THREE.Group();const s=mesh(new THREE.SphereGeometry(1,24,16),c.shoe,3);s.scale.set(.105,.085,.17);s.position.set(0,.075,.06);const so=mesh(new THREE.CylinderGeometry(1,1,1,24),0xff6a3d,2.4);so.scale.set(.108,.04,.175);so.position.set(0,.02,.06);g.add(s,so);G.add(g);return g});
  this.hood=mesh(new THREE.TorusGeometry(.17,.075,12,28),c.hem,3);G.add(this.hood);
  G.traverse(o=>o.layers.set(2))}
 pose(p,t){const q={hip:V(0,.62,0),chest:V(0,1.08,0),head:V(0,1.62,.02),hr:[0,0,0],hs:[1,1,1],hl:V(-.36,.62,.08),hrr:V(.36,.62,.08),fl:V(-.15,0,0),fr:V(.15,0,0),bend:V(0,0,1),abend:null,droop:0,fist:0,foot:[0,0],face:{},...p};
  this.torso.set(q.hip,q.hip.clone().lerp(q.chest,.5).add(q.mid||V()),q.chest,[.245,.235,.235,.2],V(1,0,0),.84,.1);
  const d=q.chest.clone().sub(q.hip).normalize();this.hem.set(q.hip.clone().addScaledVector(d,-.1),q.hip.clone().addScaledVector(d,-.065),q.hip.clone().addScaledVector(d,-.03),[.235,.262,.25],V(1,0,0),.88,.08);
  this.neck.set(q.chest,q.chest.clone().lerp(q.head,.4),q.chest.clone().lerp(q.head,.6),[.08,.075,.075]);
  this.hood.position.copy(q.chest).addScaledVector(d,.13);this.hood.quaternion.setFromUnitVectors(V(0,0,1),d);
  this.head.position.copy(q.head);this.head.rotation.set(...q.hr,'YXZ');this.head.scale.set(...q.hs);
  const X=V(1,0,0);
  [q.hl,q.hrr].forEach((h,i)=>{const s=i?1:-1,a=q.chest.clone().add(V(s*.2,0,0)).addScaledVector(d,.02),L=.62,dd=a.distanceTo(h),b=(q.abend?.[i]??V(s,-.15,-.45)).clone().normalize(),m=a.clone().lerp(h,.5).addScaledVector(b,Math.sqrt(Math.max(.0009,(L*L-dd*dd)/4))*1.5);
   this.arms[i].set(a,m,h,[.095,.085,.08,.088]);const T=this.arms[i].end;this.cuffs[i].set(h.clone().addScaledVector(T,.0),h.clone().addScaledVector(T,.02),h.clone().addScaledVector(T,.04),[.088,.09,.086]);
   const H=this.hands[i];H.position.copy(h).addScaledVector(T,.13);H.quaternion.setFromUnitVectors(V(0,1,0),q.hd?.[i]??T);const fi=q.fist;H.f.forEach(f=>{f.rotation.x=fi*1.9;f.position.y=.105-fi*.04;f.position.z=fi*.05})});
  [q.fl,q.fr].forEach((f,i)=>{const s=i?1:-1,a=q.hip.clone().add(V(s*.11,-.1,0)),an=f.clone().add(V(0,.11,0)),L=.5,dd=a.distanceTo(an),m=a.clone().lerp(an,.5).addScaledVector((q.lbend?.[i]??q.bend).clone().normalize(),Math.sqrt(Math.max(.0004,(L*L-dd*dd)/4))*1.6);
   this.legs[i].set(a,m,an,[.105,.108,.1,.105]);this.feet[i].position.copy(f);this.feet[i].rotation.set(q.foot[0],s*.18,0)});
  if(this.stem){const r=q.droop,w=wob(t,3)*.03*(1-r*.7),top=V(w+.12*r,.41+.2-.17*r,.02),b=V(0,.38,0);this.stem.set(b,V(w*.4,.41+.16-.06*r,0),top,[.022,.018,.018]);
   [-1,1].forEach((s,i)=>this.leaf[i].set(top,top.clone().add(V(s*.1,.1-.09*r,0)),top.clone().add(V(s*.2,.07-.26*r+w,0)),[.012,.06,.055,.012],V(0,0,1),.35))}
  const f={open:1,lx:0,ly:0,brow:0,angry:0,mouth:'flat',t,...q.face};drawFace(this.fx,f,this.c.skin);this.tex.needsUpdate=true}}
// --- props
export function canvasTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export function tree(s,h=3.2){const g=new THREE.Group();const st=mesh(new THREE.CylinderGeometry(.17,.25,1.1,12),0x8a5a3c,3);st.position.y=.55;g.add(st);const top=new THREE.Group();top.position.y=1.05;g.add(top);g.top=top;const tr=mesh(new THREE.CylinderGeometry(.13,.17,h*.45,12),0x8a5a3c,3);tr.position.y=h*.2;top.add(tr);
 const cs=[0x4fb35a,0x3f9f55,0x66c45f];for(let i=0;i<6;i++){const r=.62+rnd(s+i)*.35,b=mesh(new THREE.IcosahedronGeometry(r,3),cs[i%3],3.2);const a=i/5*6.28;b.position.set(i==5?0:Math.cos(a)*.62,h*.5+.35+(i==5?.75:rnd(s+i*3)*.35),i==5?0:Math.sin(a)*.55);top.add(b)}return g}
export function lamp(){const g=new THREE.Group();const p=mesh(new THREE.CylinderGeometry(.05,.07,1.6,10),0x2c3352,3);p.position.y=.8;g.add(p);const t=new THREE.Group();t.position.y=1.6;g.add(t);g.top=t;const p2=mesh(new THREE.CylinderGeometry(.045,.05,1.4,10),0x2c3352,3);p2.position.y=.7;t.add(p2);const b=mesh(new THREE.SphereGeometry(.2,16,12),new THREE.MeshBasicMaterial({color:0xfff2b8}),3);b.position.y=1.5;t.add(b);return g}
export function bench(){const g=new THREE.Group();const B=(w,h,d,x,y,z,c)=>{const m=mesh(new THREE.BoxGeometry(w,h,d),c,3);m.position.set(x,y,z);g.add(m)};for(const z of[-.2,0,.2])B(1.9,.07,.16,0,.5,z,0xc98a4f);for(const y of[.78,.98])B(1.9,.14,.07,0,y,-.32,0xc98a4f);for(const x of[-.75,.75]){B(.08,.5,.45,x,.25,0,0x2c3352);B(.08,.65,.07,x,.75,-.36,0x2c3352)}return g}
export function building(s,w,h,d,c){const t=canvasTex(256,512,(x,W,H)=>{x.fillStyle=c;x.fillRect(0,0,W,H);const nx=3+Math.floor(rnd(s)*2),ny=Math.round(h/1.25);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){x.fillStyle=rnd(s+i*7+j*13)>.75?'#ffe9a0':'#5d7ba8';const a=W/nx,b=H/ny;x.fillRect(i*a+a*.24,j*b+b*.22,a*.52,b*.54);x.strokeStyle='#2a2747';x.lineWidth=4;x.strokeRect(i*a+a*.24,j*b+b*.22,a*.52,b*.54)}});
 const m=mesh(new THREE.BoxGeometry(w,h,d),toon(0xffffff,{map:t}),2.4);m.position.y=h/2;const g=new THREE.Group();g.add(m);const r=mesh(new THREE.BoxGeometry(w*1.06,.3,d*1.06),0xe8d9d0,2.4);r.position.y=h;g.add(r);return g}
export function crackDecal(seed,size,hole=.0){const t=canvasTex(1024,1024,(x,W)=>{x.lineCap='round';x.strokeStyle='#1c1730';if(hole){x.fillStyle='#1c1730';x.beginPath();for(let i=0;i<24;i++){const a=i/24*6.283,r=W*hole*(.8+rnd(seed+i)*.4);x.lineTo(512+Math.cos(a)*r,512+Math.sin(a)*r)}x.fill()}
  for(let i=0;i<13;i++){let a=i/13*6.283+rnd(seed+i)*.4,px=512+Math.cos(a)*W*hole*.8,py=512+Math.sin(a)*W*hole*.8;const n=5+Math.floor(rnd(seed+i*2)*4);for(let k=0;k<n;k++){const l=(.5-hole)*W/9*(.7+rnd(seed+i*9+k)*.6);a+=(rnd(seed+i*5+k*3)-.5)*1.1;const qx=px+Math.cos(a)*l,qy=py+Math.sin(a)*l;x.lineWidth=20*(1-k/n)+2;x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();if(k==2){x.lineWidth=5;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+1)*l,py+Math.sin(a+1)*l);x.stroke()}px=qx;py=qy}}});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.y=.012;return m}
export {THREE};
