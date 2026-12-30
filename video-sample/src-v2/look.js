import * as THREE from 'three';
import {mergeVertices,mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export {THREE,mergeVertices,mergeGeometries};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const io=(a,b,x)=>{x=cl((x-a)/(b-a));return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
export const back=(a,b,x)=>{x=cl((x-a)/(b-a));const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
export const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
export const wob=(t,s=0)=>Math.sin(t*7.3+s)*.5+Math.sin(t*12.7+s*2.1)*.3+Math.sin(t*23.1+s*3.7)*.2;
// shared look uniforms: rim light colour/dir (view space), strength
export const LK={rimC:{value:new THREE.Color(1,.9,.7)},rimD:{value:V(1,.4,-.6)},rimS:{value:1},shC:{value:new THREE.Color('#5a4aa8')},gt:{value:0}};
const ramp=new THREE.DataTexture(new Uint8Array([0,0,0,255, 0,0,0,255, 150,150,150,255, 255,255,255,255, 255,255,255,255, 255,255,255,255]),6,1);ramp.minFilter=ramp.magFilter=THREE.LinearFilter;ramp.needsUpdate=true;
const ramp2=new THREE.DataTexture(new Uint8Array([0,0,0,255,255,255,255,255]),2,1);ramp2.minFilter=ramp2.magFilter=THREE.NearestFilter;ramp2.needsUpdate=true;
// toon with hard rim band + soft second tone. o.rim=width, o.glow = emissive multiplier
export function toon(c,o={}){const {rim=.0,spec=0,wind=0,...r}=o;const m=new THREE.MeshToonMaterial({color:c,gradientMap:ramp2,...r});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,LK);
  s.vertexShader='varying vec3 vWp;uniform float gt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(wind?`{vec3 wq=(modelMatrix*vec4(position,1.)).xyz;transformed.x+=sin(gt*2.3+wq.x*1.7+wq.y*2.)*${wind.toFixed(3)};transformed.z+=cos(gt*1.9+wq.z*1.9)*${(wind*.7).toFixed(3)};}`:'')).replace('#include <fog_vertex>','#include <fog_vertex>\n#ifndef USE_INSTANCING\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif');
  s.fragmentShader='varying vec3 vWp;uniform vec3 rimC,rimD;uniform float rimS;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   {vec3 vv=normalize(vViewPosition);float f=1.-abs(dot(normal,vv));float side=dot(normal,normalize(rimD));
    float rr=smoothstep(${(1-rim).toFixed(3)},${(1-rim+.05).toFixed(3)},f)*smoothstep(.0,.12,side);${rim?`outgoingLight=mix(outgoingLight,rimC*(.35+.9*diffuseColor.rgb)+rimC*.35,rr*rimS);`:''}
    ${spec?`float sp=smoothstep(.93,.95,dot(reflect(-vv,normal),normalize(rimD+vec3(0.,.6,.8))));outgoingLight+=sp*${spec.toFixed(2)};`:''}}
   #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>'t'+rim+'_'+spec+'_'+wind;return m}
const inks={};
export function ink(w=2.6,c='#140f26'){return inks[w+c]??=(()=>{const m=new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n#ifndef USE_ENVMAP\n#endif').replace('#include <begin_vertex>',`#include <begin_vertex>\n vec3 iN=normal;\n#ifdef USE_SKINNING\n {mat4 sm=mat4(0.);sm+=skinWeight.x*getBoneMatrix(skinIndex.x);sm+=skinWeight.y*getBoneMatrix(skinIndex.y);sm+=skinWeight.z*getBoneMatrix(skinIndex.z);sm+=skinWeight.w*getBoneMatrix(skinIndex.w);iN=(bindMatrixInverse*sm*bindMatrix*vec4(iN,0.)).xyz;}\n#endif`).replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmvPosition=instanceMatrix*mvPosition;iN=mat3(instanceMatrix)*iN;\n#endif\nmvPosition=modelViewMatrix*mvPosition;{vec3 vn=normalize(normalMatrix*iN);mvPosition.xyz+=vn*${(w*.00072).toFixed(6)}*clamp(-mvPosition.z,1.2,14.);}\ngl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'ink'+w;return m})()}
export function smoothGeo(geo){let q=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(q.attributes))if(k!='position')q.deleteAttribute(k);q.morphAttributes={};q=mergeVertices(q,1e-4);q.computeVertexNormals();return q}
export function mesh(geo,mat,w=0,sh=true){const m=new THREE.Mesh(geo,typeof mat=='number'||typeof mat=='string'?toon(mat):mat);m.castShadow=m.receiveShadow=sh;if(w){const o=new THREE.Mesh(smoothGeo(geo),ink(w));o.userData.ink=1;m.add(o)}return m}
export function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t}
// accumulates coloured primitives into one mesh
export class Build{constructor(){this.g=[]}
 add(geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){let q=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(q.attributes))if(!['position','normal'].includes(k))q.deleteAttribute(k);const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s=='number'?V(s,s,s):s);q.applyMatrix4(m);const n=q.attributes.position.count,a=new Float32Array(n*3),k=new THREE.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));this.g.push(q);return this}
 box(w,h,d,c,x,y,z,rx,ry,rz){return this.add(new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)}
 cyl(r1,r2,h,c,x,y,z,rx,ry,rz,n=16){return this.add(new THREE.CylinderGeometry(r1,r2,h,n),c,x,y,z,rx,ry,rz)}
 sph(r,c,x,y,z,s){return this.add(new THREE.SphereGeometry(r,18,14),c,x,y,z,0,0,0,s)}
 mesh(o={},w=0){const g=mergeGeometries(this.g);return mesh(g,toon(0xffffff,{vertexColors:true,...o}),w)}}
// ---- post pipeline
const FS=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Post{constructor(R,W,H){this.R=R;this.W=W;this.H=H;const o={type:THREE.HalfFloatType,colorSpace:THREE.NoColorSpace};
  const dt=new THREE.DepthTexture(W,H,THREE.FloatType);this.main=new THREE.WebGLRenderTarget(W,H,{...o,samples:4,depthTexture:dt});
  const t=(k)=>new THREE.WebGLRenderTarget(W>>k,H>>k,o);this.b1=t(1);this.b2=t(1);this.d1=t(2);this.d2=t(2);this.r1=t(2);this.g1=t(2);this.g2=t(2);this.outT=t(0);
  this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
  const M=(u,f)=>new THREE.ShaderMaterial({vertexShader:FS,fragmentShader:'varying vec2 u;\n'+f,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),depthTest:false,depthWrite:false});
  this.mb=M({t:null,d:new THREE.Vector2()},`uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture2D(t,u)*.196;for(int i=1;i<5;i++){float w=i==1?.175:i==2?.122:i==3?.069:.036;s+=(texture2D(t,u+d*float(i))+texture2D(t,u-d*float(i)))*w;}gl_FragColor=s;}`);
  this.mt=M({t:null,k:1},`uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k+.35,l),1.);}`);
  this.mr=M({t:null,z:dt,s:new THREE.Vector2(),k:1},`uniform sampler2D t,z;uniform vec2 s;uniform float k;void main(){vec3 a=vec3(0.);vec2 p=u,d=(s-u)/28.*.92;float w=1.;for(int i=0;i<28;i++){float sky=step(.99995,texture2D(z,p).r);vec3 c=min(texture2D(t,p).rgb,vec3(2.));float l=dot(c,vec3(.33));a+=c*sky*smoothstep(.55,1.1,l)*w;w*=.955;p+=d;}gl_FragColor=vec4(a/28.*k,1.);}`);
  this.mc=M({t:null,z:dt,bl:null,bb:null,gl:null,gr:null,px:new THREE.Vector2(1/W,1/H),nf:new THREE.Vector2(),foc:new THREE.Vector4(5,3,0,0),fogC:new THREE.Color(),fog:new THREE.Vector2(20,80),fogA:0,inkC:new THREE.Color('#1a1433'),inkA:.8,exp:1,sat:1.1,tint:new THREE.Color(1,1,1),lift:new THREE.Color(0,0,0),vig:.4,tm:0,bloom:.7,ray:1,ca:.0006,fl:0},`
   uniform sampler2D t,z,bl,bb,gl,gr;uniform vec2 px,nf,fog;uniform vec4 foc;uniform vec3 fogC,inkC,tint,lift;uniform float fogA,inkA,exp,sat,vig,tm,bloom,ray,ca,fl;
   float D(vec2 p){return texture2D(z,p).r;}float L(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
   float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tm*7.)*43758.5453);}
   void main(){float d=D(u),ld=L(d);vec2 e=px*1.0;float a=D(u+vec2(e.x,0.)),b=D(u-vec2(e.x,0.)),c=D(u+vec2(0.,e.y)),f=D(u-vec2(0.,e.y));
    float sc=(1.-d)+1e-7;float lx=(a+b-2.*d)/sc,ly=(c+f-2.*d)/sc;float ed=max(max(lx,ly),max(-lx,-ly)*.75);float line=smoothstep(.006,.022,ed)*(1.-smoothstep(fog.x*.7,fog.y*1.1,ld))*step(d,.99999);
    float co=clamp((abs(ld-foc.x)-foc.y)/max(foc.x,ld)*foc.z,0.,1.);if(ld>foc.x)co=min(co,foc.w);
    vec2 q=(u-.5)*ca;vec3 s=vec3(texture2D(t,u+q).r,texture2D(t,u).g,texture2D(t,u-q).b);
    s=mix(s,mix(s*.25,inkC,.75),line*inkA);
    vec3 B=mix(texture2D(bl,u).rgb,texture2D(bb,u).rgb,smoothstep(.45,1.,co));s=mix(s,B,smoothstep(.04,.4,co));
    float fg=fogA*smoothstep(fog.x,fog.y,ld)*step(d,.99999);s=mix(s,fogC,fg);
    s+=texture2D(gl,u).rgb*bloom+texture2D(gr,u).rgb*ray;s*=exp;s=s*tint+lift*(1.-clamp(s,0.,1.));
    float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,sat);s=s/(1.+max(vec3(0.),s-.82)*.75);
    vec2 v=(u-.5)*vec2(1.25,1.);s*=1.-vig*smoothstep(.25,.95,dot(v,v)*2.2);s=mix(s,vec3(1.),fl);
    s=mix(s*12.92,1.055*pow(max(s,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,s));s+=(h(gl_FragCoord.xy)-.5)*.018;gl_FragColor=vec4(s,1.);}`)}
 pass(m,rt){this.q.material=m;this.R.setRenderTarget(rt);this.R.render(this.sc,this.cam)}
 blur(src,a,b,r,n=1){const u=this.mb.uniforms;for(let i=0;i<n;i++){u.t.value=(i?b:src).texture;u.d.value.set(r/a.width,0);this.pass(this.mb,a);u.t.value=a.texture;u.d.value.set(0,r/a.height);this.pass(this.mb,b)}}
 render(S,cam,p={}){const R=this.R,c=this.mc.uniforms;R.setRenderTarget(this.main);R.clear();R.render(S,cam);
  this.blur(this.main,this.b1,this.b2,1.6,1);this.blur(this.b2,this.d1,this.d2,1.7,2);
  this.mt.uniforms.t.value=this.main.texture;this.mt.uniforms.k.value=p.thr??.95;this.pass(this.mt,this.g1);const g=this.g1;const tmp=this.r1;this.blur(g,tmp,this.g2,2.2,2);
  if(p.sun){this.mr.uniforms.t.value=this.main.texture;this.mr.uniforms.s.value.copy(p.sun);this.mr.uniforms.k.value=p.rays??1;this.pass(this.mr,this.g1);this.blur(this.g1,this.r1,this.g1,1.2,1)}else{R.setRenderTarget(this.g1);R.clear()}
  c.t.value=this.main.texture;c.bl.value=this.b2.texture;c.bb.value=this.d2.texture;c.gl.value=this.g2.texture;c.gr.value=this.g1.texture;c.nf.value.set(cam.near,cam.far);
  const f=p.focus??[5,3,0,0];c.foc.value.set(...f);c.fogC.value.set(p.fogC??'#9ab');c.fog.value.set(...(p.fog??[30,120]));c.fogA.value=p.fogA??0;c.inkA.value=p.ink??.8;c.exp.value=p.exp??1;c.sat.value=p.sat??1.12;c.tint.value.set(...(p.tint??[1,1,1]));c.lift.value.set(...(p.lift??[0,0,0]));c.vig.value=p.vig??.45;c.tm.value=(p.t??0)%10;c.bloom.value=p.bloom??.6;c.ray.value=p.sun?1:0;c.fl.value=p.flash??0;
  this.pass(this.mc,null)}}
