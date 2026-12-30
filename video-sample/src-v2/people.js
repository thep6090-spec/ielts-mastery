import {THREE,V,cl,lerp,ss,rnd,wob,toon,ink,mesh,smoothGeo,mergeVertices,mergeGeometries,LK} from './look.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import {drawFace} from './face.js';
export const GL=new GLTFLoader();let RIG,CLIPS={},PARTS;
const reg=n=>/head/.test(n)?'head':/neck/.test(n)?'neck':/hand|f_|thumb/.test(n)?'hand':/forearm/.test(n)?'fore':/upper_arm/.test(n)?'arm':/shoulder|spine/.test(n)?'torso':/hips/.test(n)?'hip':/thigh/.test(n)?'thigh':/shin/.test(n)?'shin':/foot|toe/.test(n)?'foot':'torso';
export async function loadPeople(){const a=await GL.loadAsync('/x/ual1/'+encodeURIComponent('Animation Library[Standard]')+'/Godot/AnimationLibrary_Godot_Standard.glb');
 const f2='/'+['x','ual2','Universal Animation Library 2 [Standard]'].map(encodeURIComponent).join('/');let b=null;for(const p of UAL2)try{b=await GL.loadAsync(p);break}catch(e){}
 RIG=a.scene;for(const c of a.animations)CLIPS[c.name]=c;
 RIG.updateMatrixWorld(true);const sk=[];RIG.traverse(o=>o.isSkinnedMesh&&sk.push(o));const bones=sk[0].skeleton.bones,R=bones.map(b=>reg(b.name));
 const gs=sk.map(s=>{const g=s.geometry.clone();for(const k of Object.keys(g.attributes))if(!['position','skinIndex','skinWeight'].includes(k))g.deleteAttribute(k);return g});
 let g=mergeGeometries(gs);const P=g.attributes.position,I=g.index.array,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight;
 // weld by position
 const key={},map=new Int32Array(P.count),uniq=[];for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*5e3)).join();if(key[k]===undefined){key[k]=uniq.length;uniq.push(i)}map[i]=key[k]}
 const n=uniq.length,pos=uniq.map(i=>V().fromBufferAttribute(P,i)),dom=uniq.map(i=>{let m=-1,b=0;for(let k=0;k<4;k++){const w=SW.getComponent(i,k);if(w>m){m=w;b=SI.getComponent(i,k)}}return R[b]});
 const tris=[];for(let i=0;i<I.length;i+=3){const t=[map[I[i]],map[I[i+1]],map[I[i+2]]];if(t[0]!=t[1]&&t[1]!=t[2]&&t[0]!=t[2])tris.push(t)}
 console.log('verts',n,'tris',tris.length);
 PARTS=(set,it,off,o={})=>{const use=tris.filter(t=>t.filter(i=>set(dom[i],pos[i])).length>=2);const id=new Map(),L=[];const T=use.map(t=>t.map(i=>{if(!id.has(i)){id.set(i,L.length);L.push(i)}return id.get(i)}));
  let p=L.map(i=>pos[i].clone());const nb=L.map(()=>new Set());for(const[a,b,c]of T){nb[a].add(b).add(c);nb[b].add(a).add(c);nb[c].add(a).add(b)}
  const ec={};for(const t of T)for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3],q=a<b?a+'_'+b:b+'_'+a;ec[q]=(ec[q]||0)+1}const bd=new Set();for(const q in ec)if(ec[q]==1)q.split('_').forEach(v=>bd.add(+v));
  for(let k=0;k<it;k++)p=p.map((v,i)=>{const m=V();let c=0;nb[i].forEach(j=>{if(bd.has(i)&&!bd.has(j))return;m.add(p[j]);c++});return c?v.clone().lerp(m.multiplyScalar(1/c),.5):v});
  const geo=new THREE.BufferGeometry();const mk=()=>{const f=new Float32Array(p.length*3);p.forEach((v,i)=>f.set([v.x,v.y,v.z],i*3));geo.setAttribute('position',new THREE.BufferAttribute(f,3))};mk();geo.setIndex(T.flat());geo.computeVertexNormals();
  let N=geo.attributes.normal;let ns=L.map((_,i)=>V().fromBufferAttribute(N,i));for(let k=0;k<3;k++)ns=ns.map((v,i)=>{const m=v.clone();nb[i].forEach(j=>m.add(ns[j]));return m.normalize()});
  p=p.map((v,i)=>v.clone().addScaledVector(ns[i],typeof off=='function'?off(dom[L[i]],v,bd.has(i)):off));mk();geo.computeVertexNormals();
  const si=new Uint16Array(L.length*4),sw=new Float32Array(L.length*4);L.forEach((i,j)=>{for(let k=0;k<4;k++){si[j*4+k]=SI.getComponent(uniq[i],k);sw[j*4+k]=SW.getComponent(uniq[i],k)}});geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
  if(o.col){const c=new Float32Array(L.length*3);L.forEach((i,j)=>{const k=new THREE.Color(o.col(dom[i],p[j],bd.has(j)));c.set([k.r,k.g,k.b],j*3)});geo.setAttribute('color',new THREE.BufferAttribute(c,3))}return geo};
 if(b)for(const c of b.animations)CLIPS[c.name]??=c;return Object.keys(CLIPS)}
let UAL2=[];export const setUAL2=l=>UAL2=l;
const cache={};const part=(k,f)=>cache[k]??=f();
const sg=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);
export class Person{constructor(o={}){const c=this.c={skin:'#fff0d2',top:'#ff6a3d',hem:'#d94a26',pants:'#33406b',shoe:'#f4f4ff',sleeve:'long',hood:true,ow:3.4,rim:.3,scale:1,...o};
  this.g=new THREE.Group();const rig=this.rig=SU.clone(RIG);this.g.add(rig);this.g.scale.setScalar(c.scale);this.B={};let src=[];rig.traverse(q=>{if(q.isBone)this.B[q.name.replace('DEF-','').replace(/[.]/g,'')]=q;if(q.isSkinnedMesh)src.push(q)});
  const sk=src[0].skeleton,bm=src[0].bindMatrix.clone(),par=src[0].parent;src.forEach(s=>s.removeFromParent());
  const add=(geo,col,w=c.ow)=>{const m=new THREE.SkinnedMesh(geo,toon(geo.attributes.color?0xffffff:col,{rim:c.rim,vertexColors:!!geo.attributes.color}));m.bind(sk,bm);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;par.add(m);const k=new THREE.SkinnedMesh(geo,ink(w));k.bind(sk,bm);k.frustumCulled=false;par.add(k);return m};
  const sl=c.sleeve;const th=c.fat||0;
  this.mitts();add(part('neck',()=>PARTS((d,p)=>d=='neck'||d=='head'&&p.y<1.6,3,-.004)),c.skin);
  if(sl!='long')add(part('fore',()=>PARTS((d,p)=>d=='fore'||d=='arm'||d=='hand'&&Math.abs(p.x)<.8,5,.004)),c.skin);
  add(part('pants'+(c.shorts?1:0),()=>PARTS((d,p)=>d=='hip'||d=='thigh'||d=='shin'&&(!c.shorts),10,(d,p)=>d=='shin'?.024:.016)),c.pants);
  if(c.shorts)add(part('shin',()=>PARTS(d=>d=='shin'||d=='foot',5,.002)),c.skin);
  if(!c.headFn)add(part('shoe',()=>PARTS((d,p)=>d=='foot'||d=='shin'&&p.y<.14,6,(d,p)=>.02)),c.shoe);
  const tk='top'+(c.headFn?'h':'')+(c.slv??'')+sl+(c.bag??.03)+c.top+c.hem+th;add(part(tk,()=>PARTS((d,p)=>d=='torso'||d=='hip'&&p.y>1.0||d=='arm'||sl=='long'&&d=='fore',9,(d,p,b)=>(c.bag??.03)+(d=='fore'?.004:d=='hip'?.012:0)+(th*Math.exp(-Math.pow((p.y-1.1)*4,2))*(d=='torso'||d=='hip'?1:0))+(b?.006:0),{col:(d,p,b)=>((sl=='long'&&!c.headFn?Math.abs(p.x)>.675:false))?c.hem:c.slv&&Math.abs(p.x)>.235?c.slv:c.top})),c.top);
  {const hg=[[.158,-.075],[.182,-.07],[.19,-.03],[.185,.03],[.186,.09],[.17,.15]].map(q=>new THREE.Vector2(q[0]+th*.9,q[1]));const sk2=mesh(new THREE.LatheGeometry(hg,28),toon(c.hood?c.hem:c.top,{rim:c.rim,side:2}),c.ow);sk2.scale.set(1.04,1,.82);sk2.position.set(0,.955,-.005);this.att(sk2,'hips')}
  // head
  this.head=new THREE.Group();this.cv=document.createElement('canvas');this.cv.width=this.cv.height=c.lod?256:1024;this.fx=this.cv.getContext('2d');this.tex=new THREE.CanvasTexture(this.cv);this.tex.colorSpace=THREE.SRGBColorSpace;this.tex.anisotropy=8;
  if(c.headFn){c.headFn(this);this.head.position.y=-.035;this.head.scale.setScalar(c.hsc);this.hsc=c.hsc;this.setHead();this.shoes()}else if(c.human)this.human();else this.tofu();
  if(c.hood){const h=mesh(new THREE.TorusGeometry(.115,.055,12,28),toon(c.hem,{rim:c.rim}),c.ow);h.scale.set(1.15,1,1);h.rotation.x=1.25;h.position.set(0,1.515,-.045);this.att(h,'spine003');for(const s of[-1,1]){const st=mesh(new THREE.CapsuleGeometry(.008,.13,4,8),toon('#fff4e0'),2);st.position.set(s*.05,1.36,.155);st.rotation.x=-.12;this.att(st,'spine003')}if(c.headFn){const pg=new THREE.LatheGeometry([[.196,-.062],[.204,-.058],[.206,0],[.2,.052],[.192,.06]].map(q=>new THREE.Vector2(...q)),18,-.72,1.44);const pk=mesh(pg,toon(c.hem,{rim:0,side:2}),2.4);pk.scale.set(1.02,1,.86);pk.position.set(0,1.005,-.005);this.att(pk,'hips');const hb=mesh(new THREE.SphereGeometry(1,24,18),toon(c.top,{rim:c.rim}),c.ow);hb.scale.set(.15,.125,.085);hb.position.set(0,1.44,-.135);this.att(hb,'spine003');this.rig.updateMatrixWorld(true);for(const s of['L','R']){const a=V().setFromMatrixPosition(this.B['hand'+s].matrixWorld),b=V().setFromMatrixPosition(this.B['forearm'+s].matrixWorld),d=b.sub(a).normalize();const cu=mesh(new THREE.TorusGeometry(.043,.02,12,24),toon(c.hem,{rim:c.rim}),c.ow*.8);cu.quaternion.setFromUnitVectors(V(0,0,1),d);cu.position.copy(a).addScaledVector(d,.025);this.att(cu,'forearm'+s)}}else{const pk=mesh(new THREE.BoxGeometry(.24,.13,.03,1,1,1),toon(c.hem,{rim:0}),2.2);pk.position.set(0,1.06,.128);pk.rotation.x=.05;this.att(pk,'spine001')}}
  if(c.apron){const a=mesh(new THREE.CylinderGeometry(.19,.225,.5,24,1,true,-1.1,2.2),toon(c.apron,{side:2,rim:.2}),2.4);a.position.set(0,.98,-.02);this.att(a,'spine001')}
  if(c.tie){const a=mesh(new THREE.ConeGeometry(.035,.34,4),toon(c.tie),2);a.rotation.x=Math.PI-.08;a.position.set(0,1.31,.168);this.att(a,'spine003')}
  if(c.bagS){const a=mesh(new THREE.BoxGeometry(.3,.36,.16),toon(c.bagS,{rim:.3}),3);a.position.set(0,1.25,-.23);this.att(a,'spine002')}
  this.mix=new THREE.AnimationMixer(rig);this.off={}}
 mitts(){const c=this.c,k=c.human?1:1.18,mt=toon(c.hands??c.skin,{rim:c.rim}),B=this.B;this.rig.updateMatrixWorld(true);const wp=b=>V().setFromMatrixPosition(b.matrixWorld);
  const put=(b,from,to,r,r2)=>{const d=to.clone().sub(from),L=d.length();const g=new THREE.CapsuleGeometry(r,L,6,14);if(r2){const p=g.attributes.position;for(let i=0;i<p.count;i++){const q=cl(p.getY(i)/L+.5);p.setX(i,p.getX(i)*lerp(1,r2,q));p.setZ(i,p.getZ(i)*lerp(1,r2,q))}}const m=mesh(g,mt,c.ow*.8);m.position.copy(from).lerp(to,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());this.att(m,b)};
  for(const s of['L','R']){const h=B['hand'+s],w=wp(h),mid=wp(B['f_middle01'+s]),fo=wp(B['forearm'+s]);const pm=mesh(new THREE.SphereGeometry(1,22,16),mt,c.ow*.8);const dir=mid.clone().sub(w).normalize();pm.scale.set(.052*k,.026*k,.047*k);pm.position.copy(w).lerp(mid,.62);const side=wp(B['f_index01'+s]).sub(wp(B['f_pinky01'+s])).normalize(),up=V().crossVectors(side,dir).normalize();side.crossVectors(dir,up);pm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir,up,side));this.att(pm,'hand'+s);
   put('hand'+s,w.clone().addScaledVector(dir,-.05),w.clone().addScaledVector(dir,.03),.029*k);
   for(const f of['index','middle','ring','pinky']){const a=wp(B[`f_${f}01${s}`]),b=wp(B[`f_${f}02${s}`]),d=wp(B[`f_${f}03${s}`]),r=(f=='pinky'?.0125:.0145)*k;put(`f_${f}01${s}`,a,b,r);put(`f_${f}02${s}`,b,d.clone().lerp(b,-.25),r,.92)}
   const t1=wp(B['thumb01'+s]??B['f_thumb01'+s]??h),tb=B['thumb02'+s],t3=B['thumb03'+s];if(tb&&t3){put('thumb01'+s,t1,wp(tb),.018*k);put('thumb02'+s,wp(tb),wp(t3).lerp(wp(tb),-.5),.015*k,.95)}}}
 shoes(){const c=this.c;this.rig.updateMatrixWorld(true);for(const s of['L','R']){const f=V().setFromMatrixPosition(this.B['foot'+s].matrixWorld),x=f.x;const lp=(w,h0,h1,l0,l1,toe)=>{const g=new THREE.SphereGeometry(1,28,20),p=g.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),y=p.getY(i),z=p.getZ(i);const q=Math.pow(Math.abs(a)**3+Math.abs(y)**3+Math.abs(z)**3,1/3);a/=q;y/=q;z/=q;const u=(z+1)/2;const top=lerp(h1,h1*toe,Math.pow(u,1.4));p.setXYZ(i,a*w*(1+.14*Math.sin(u*3)),lerp(h0,top,(y+1)/2),lerp(l0,l1,u))}g.computeVertexNormals();return g};
   const G=new THREE.Group();G.add(mesh(lp(.058,.02,.15,-.085,.205,.52),toon(c.shoe,{rim:c.rim}),c.ow*.9),mesh(lp(.064,0,.042,-.095,.216,1),toon(c.sole??'#ff6a3d',{rim:.2}),c.ow*.9));const cu=mesh(new THREE.TorusGeometry(.052,.021,10,22),toon(c.pants,{rim:c.rim}),c.ow*.8);cu.rotation.x=Math.PI/2;cu.position.set(0,.165,-.035);G.add(cu);for(let i=0;i<3;i++){const l=mesh(new THREE.CapsuleGeometry(.0055,.05,4,8),toon(c.sole??'#ff6a3d'),0);l.rotation.z=Math.PI/2;l.position.set(0,.133-i*.0165,.035+i*.034);G.add(l)}G.position.set(x,0,f.z+.02);this.att(G,'foot'+s)}}
 att(o,b){this.rig.updateMatrixWorld(true);const B=this.B[b];const m=new THREE.Matrix4().copy(B.matrixWorld).invert();const g=new THREE.Group();g.add(o);m.multiply(this.rig.matrixWorld);g.applyMatrix4(m);B.add(g);return g}
 setHead(){this.rig.updateMatrixWorld(true);const B=this.B.head,p=V().setFromMatrixPosition(B.matrixWorld);this.hq=new THREE.Quaternion().setFromRotationMatrix(B.matrixWorld).invert();const g=new THREE.Group();g.quaternion.copy(this.hq);B.add(g);g.add(this.head);this.headG=g}
 tofu(){const c=this.c,h=new THREE.SphereGeometry(1,64,48),p=h.attributes.position,uv=h.attributes.uv;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.pow(Math.pow(Math.abs(x),3.3)+Math.pow(Math.abs(y),3.3)+Math.pow(Math.abs(z),3.3),1/3.3);x/=l;y/=l;z/=l;z>.05?uv.setXY(i,x*.5+.5,y*.5+.5):uv.setXY(i,.02,.02);p.setXYZ(i,x*.35,y*.325,z*.295)}h.computeVertexNormals();
  const m=new THREE.Mesh(h,toon(0xffffff,{map:this.tex,rim:.34}));m.castShadow=true;m.receiveShadow=true;m.add(new THREE.Mesh(smoothGeo(h),ink(5)));m.position.y=.31;this.head.add(m);this.hm=m;
  const st=this.st=new THREE.Group();st.position.y=.63;this.head.add(st);const s=mesh(new THREE.CylinderGeometry(.013,.018,.13,10),toon('#4f9e3a'),3);s.position.y=.05;st.add(s);this.lf=[-1,1].map(q=>{const g=new THREE.Group();g.position.y=.11;const e=new THREE.SphereGeometry(1,20,14);const l=mesh(e,toon('#86e05a',{rim:.4}),3);l.scale.set(.1,.022,.052);l.position.x=q*.095;g.add(l);st.add(g);g.q=q;return g});this.setHead()}
 human(){const c=this.c,hu=c.human,h=new THREE.SphereGeometry(1,40,32),p=h.attributes.position,uv=h.attributes.uv;const jw=hu.jaw??.8;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=y<0?lerp(1,jw,-y):1;const fx=x*.105*k,fy=y*(y<0?.135:.125),fz=z*.118*(y<0?lerp(1,.86,-y):1)+(y<-.4&&z>0?.012:0);z>.02?uv.setXY(i,fx/.23+.5,(fy+.02)/.26+.5):uv.setXY(i,.02,.02);p.setXYZ(i,fx,fy,fz)}h.computeVertexNormals();
  const m=new THREE.Mesh(h,toon(0xffffff,{map:this.tex,rim:c.rim}));m.castShadow=true;m.receiveShadow=true;m.add(new THREE.Mesh(smoothGeo(h),ink(c.ow)));m.position.set(0,.125,.012);this.head.add(m);this.hm=m;
  const ns=mesh(new THREE.ConeGeometry(.017,.05,8),toon(c.skin),0);ns.position.set(0,.118,.13);ns.rotation.x=-.25;this.head.add(ns);for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(.026,12,10),toon(c.skin),2);e.scale.set(.5,1.1,.8);e.position.set(s*.106,.12,0);this.head.add(e)}
  const H=[];const B=(x,y,z,r,sx=1,sy=1,sz=1)=>{const g=new THREE.IcosahedronGeometry(r,3);g.scale(sx,sy,sz);g.translate(x,y,z);H.push(g)};
  const st=hu.hair,R=q=>rnd(q+(hu.seed||0)*13);
  if(st!='bald'){const cap=new THREE.SphereGeometry(.128,28,18,0,7,0,1.75);cap.rotateX(-.42);cap.translate(0,.152,-.008);H.push(cap.index?cap:cap)}
  if(st=='messy')for(let i=0;i<15;i++){const a=i/15*6.28;B(Math.cos(a)*.085,.225+R(i)*.03,Math.sin(a)*.085,.045,1,.9+R(i+4)*.5,1)}
  if(st=='quiff'){for(let i=-2;i<=2;i++)B(i*.034,.262-Math.abs(i)*.008,.075,.044,1,1.2,1.2);for(let i=-1;i<=1;i++)B(i*.05,.265,.0,.055)}
  if(st=='bob'){for(let i=0;i<13;i++){const a=2.75+i/12*3.93;B(Math.cos(a)*.112,.1-(i%2)*.012,-Math.abs(Math.sin(a))*.1-.0,.05,1,2.1,1)}for(let i=-2;i<=2;i++)B(i*.036,.218,.103,.032,1.1,1,.7)}
  if(st=='bun'){B(0,.29,-.06,.06);B(0,.22,.09,.05,1.7,.6,.7)}
  if(st=='pony'){B(0,.22,-.14,.045);B(0,.13,-.175,.045,1,1.9,1);B(0,.04,-.17,.032,1,2,1);for(let i=-2;i<=2;i++)B(i*.036,.22,.1,.03,1.1,.9,.7)}
  if(st=='afro')for(let i=0;i<26;i++){const y=R(i)*1.2-.25,a=i*2.4,r=Math.sqrt(Math.max(.05,1-y*y*.7));B(Math.cos(a)*.115*r,.2+y*.1,Math.sin(a)*.105*r-.03,.05)}
  if(hu.beard){for(let i=0;i<9;i++){const a=.25+i/8*2.64;B(Math.cos(a)*.092,.055-Math.sin(a)*.035,.02+Math.sin(a)*.085,.03,1,1.15,.7)}}
  if(H.length){const g=mergeGeometries(H.map(q=>{const u=q.index?q.toNonIndexed():q;for(const k of Object.keys(u.attributes))if(!['position','normal'].includes(k))u.deleteAttribute(k);return u}));const hm=mesh(g,toon(hu.color,{rim:.4}),c.ow);this.head.add(hm)}
  if(hu.cap){const g=mesh(new THREE.SphereGeometry(.137,24,14,0,7,0,1.45),toon(hu.cap,{side:2,rim:.3}),c.ow);g.position.set(0,.165,0);g.rotation.x=-.1;const b=mesh(new THREE.CylinderGeometry(.11,.11,.012,20,1,false,-1.4,2.8),toon(hu.cap),2.4);b.position.set(0,.19,.075);b.rotation.x=.12;this.head.add(g,b)}
  if(hu.band){const g=mesh(new THREE.TorusGeometry(.121,.017,8,30),toon(hu.band),2.2);g.rotation.x=Math.PI/2-.12;g.position.set(0,.19,.0);this.head.add(g)}
  if(hu.glasses)for(const s of[-1,1]){const g=mesh(new THREE.TorusGeometry(.03,.005,6,20),toon('#1b1830'),0);g.position.set(s*.045,.135,.123);this.head.add(g)}this.head.scale.setScalar(1.16);this.hsc=1.16;this.setHead()}
 // clips: [[name,time,weight],...] ; rot:{bone:[x,y,z]} additive in body space
 pose(cs,o={}){this.mix.stopAllAction();const tot=cs.reduce((a,c)=>a+(c[2]??1),0);for(const[n,t,w=1]of cs){const c=CLIPS[n];if(!c)throw Error('clip '+n);const a=this.mix.clipAction(c);a.reset();a.play();a.setEffectiveWeight(w/tot);a.time=((t%c.duration)+c.duration)%c.duration;if(o.clamp)a.time=cl(t,0,c.duration-.001)}this.mix.update(0);
  for(const s of['L','R'])this.B['upper_arm'+s].position.multiplyScalar(this.c.sh??(this.c.human?.93:.84));
  if(o.hip)this.B.hips.position.add(this.hipLocal(o.hip));this.g.updateMatrixWorld(true);
  for(const[b,r]of Object.entries(o.rot||{}))this.addRot(b,r);
  for(const[s,t]of Object.entries(o.ik||{}))this.ik(s,t.p,t.pole,t.hand);
  const gq=new THREE.Quaternion();this.g.getWorldQuaternion(gq);if(o.look!==undefined){const q=gq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.look,'YXZ')));const bq=new THREE.Quaternion();this.B.head.getWorldQuaternion(bq);const cur=bq.clone().multiply(this.hq);this.headG.quaternion.copy(bq.invert().multiply(cur.slerp(q,o.lookK??1)))}else this.headG.quaternion.copy(this.hq);
  if(o.curl!==undefined)for(const s of['L','R'])for(const f of['index','middle','ring','pinky'])for(const k of['01','02','03']){const b=this.B[`f_${f}${k}${s}`];b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),o.curl*(k=='01'?.9:1.1)))}
  if(this.hm&&o.hs)this.head.scale.set(...o.hs.map(v=>v*(this.hsc??1)));else this.head.scale.setScalar(this.hsc??1);
  if(this.st){const d=o.droop??0,w=o.sway??0;this.st.rotation.set(-.1*d,0,.55*d+w);this.lf.forEach(l=>l.rotation.z=l.q*(.35-1.35*d)+w*.8)}
  const f={open:1,lx:0,ly:0,brow:0,angry:0,mouth:'flat',t:o.t??0,...(o.face||{})};const k=JSON.stringify(f);if(k!=this.fk){this.fk=k;this.fx.setTransform(1,0,0,1,0,0);this.fx.scale(this.cv.width/1024,this.cv.width/1024);(this.c.draw??drawFace)(this.fx,f,this.c.skin,this.c.human);this.tex.needsUpdate=true}}
 hipLocal(v){const p=this.B.hips.parent;p.updateWorldMatrix(true,false);const q=new THREE.Quaternion();p.getWorldQuaternion(q);const gq=new THREE.Quaternion();this.g.getWorldQuaternion(gq);const s=V();p.getWorldScale(s);return v.clone().applyQuaternion(gq).applyQuaternion(q.invert()).divide(s).multiplyScalar(this.g.scale.x)}
 addRot(b,r){const B=this.B[b];if(!B)throw Error('bone '+b);const gq=new THREE.Quaternion();this.g.getWorldQuaternion(gq);const w=gq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...r))).multiply(gq.clone().invert());const pq=new THREE.Quaternion(),cq=new THREE.Quaternion();B.parent.getWorldQuaternion(pq);B.getWorldQuaternion(cq);B.quaternion.copy(pq.invert().multiply(w.multiply(cq)));B.updateMatrixWorld(true)}
 // two-bone IK in world space. s: 'armL','legR'
 ik(s,target,pole,hand){const S=s.slice(-1),arm=s.startsWith('arm');const A=this.B[(arm?'upper_arm':'thigh')+S],B=this.B[(arm?'forearm':'shin')+S],C=this.B[(arm?'hand':'foot')+S];const gp=o=>V().setFromMatrixPosition(o.matrixWorld);
  const T=this.g.localToWorld(target.clone()),a=gp(A),b=gp(B),c=gp(C),l1=a.distanceTo(b),l2=b.distanceTo(c);let d=T.clone().sub(a);const L=cl(d.length(),Math.abs(l1-l2)+.01,l1+l2-.005);d.normalize();const e=a.clone().addScaledVector(d,L);
  const P=(pole??V(0,0,arm?-1:1)).clone().transformDirection(this.g.matrixWorld);P.addScaledVector(d,-P.dot(d)).normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x)),k=a.clone().addScaledVector(d,x).addScaledVector(P,y);
  const aim=(bone,from,to,cur)=>{const q=new THREE.Quaternion().setFromUnitVectors(cur.clone().sub(from).normalize(),to.clone().sub(from).normalize());const pq=new THREE.Quaternion(),cq=new THREE.Quaternion();bone.parent.getWorldQuaternion(pq);bone.getWorldQuaternion(cq);bone.quaternion.copy(pq.invert().multiply(q.multiply(cq)));bone.updateMatrixWorld(true)};
  aim(A,a,k,b);aim(B,gp(B),e,gp(C));if(hand){const cq=new THREE.Quaternion();C.getWorldQuaternion(cq);this.addRot((arm?'hand':'foot')+S,hand)}}
 hand(s){return V().setFromMatrixPosition(this.B['f_middle01'+s].matrixWorld)}}
