import {createRequire} from 'module';import fs from 'fs';const {chromium}=createRequire(import.meta.url)('playwright');
// node render.mjs outdir worker nworkers | node render.mjs outdir list t1,t2
const [,,dir,a,b]=process.argv;fs.mkdirSync(dir,{recursive:true});
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,300)));
await p.setContent('<canvas id=c></canvas>');await p.addScriptTag({path:'bundle.js'});await p.waitForFunction('window.ready');
let L=[];if(a=='list')L=b.split(',').map(t=>[+t,'t'+(+t).toFixed(2)]);else for(let i=+a;i<Math.round(43.75*24);i+=+b)L.push([i/24,String(i).padStart(5,'0')]);
const t0=Date.now();let n=0;for(const[t,name]of L){const f=`${dir}/${name}.jpg`;if(a!='list'&&fs.existsSync(f))continue;const d=await p.evaluate(t=>{frame(t);return document.getElementById('c').toDataURL('image/jpeg',.94)},t+1e-4);fs.writeFileSync(f+'~',Buffer.from(d.slice(23),'base64'));fs.renameSync(f+'~',f);n++}
console.log(n,'frames',((Date.now()-t0)/1000/n).toFixed(2),'s/frame');await br.close();
