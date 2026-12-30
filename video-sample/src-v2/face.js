export function drawFace(x,f,skin,hu){if(hu)return drawHuman(x,f,skin,hu);const W=1024;x.fillStyle=skin;x.fillRect(0,0,W,W);x.lineCap=x.lineJoin='round';const K='#1c1730';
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
const shade=(h,k)=>{const n=parseInt(h.slice(1),16);return `rgb(${[16,8,0].map(s=>Math.max(0,Math.min(255,Math.round(((n>>s)&255)*k)))).join()})`};
function drawHuman(x,f,skin,hu){const K='#1d1226',W=1024;x.fillStyle=skin;x.fillRect(0,0,W,W);x.lineCap=x.lineJoin='round';const S=(w,c,fn)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();fn();x.stroke()};
 x.fillStyle=`rgba(230,80,70,${.16+(f.blush||0)*.4})`;for(const s of[-1,1]){x.beginPath();x.ellipse(512+s*235,640,95,58,0,0,7);x.fill()}
 for(const s of[-1,1]){const ex=512+s*188,ey=478,o=f.open,hw=92,hh=76*o*(f.big?1.25:1);
  if(o<.12){S(17,K,()=>{x.moveTo(ex-hw,ey);x.quadraticCurveTo(ex,ey+30,ex+hw,ey)})}else{
  x.save();x.beginPath();x.moveTo(ex-hw,ey+6);x.quadraticCurveTo(ex-s*10,ey-hh*1.7,ex+hw,ey);x.quadraticCurveTo(ex,ey+hh*1.35,ex-hw,ey+6);x.fillStyle='#fff';x.fill();x.clip();const ix=ex+f.lx*34,iy=ey+f.ly*24-4;x.fillStyle=hu.eye||'#6a4326';x.beginPath();x.arc(ix,iy,f.big?34:47,0,7);x.fill();x.fillStyle=K;x.beginPath();x.arc(ix,iy,f.big?15:21,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(ix-12,iy-14,9,0,7);x.fill();x.fillStyle='rgba(60,30,80,.28)';x.fillRect(ex-120,ey-120,240,120-hh*.35);x.restore();
  S(16,K,()=>{x.moveTo(ex-hw,ey+4);x.quadraticCurveTo(ex-s*10,ey-hh*1.7,ex+hw+s*6,ey-4)});if(hu.fem)S(12,K,()=>{x.moveTo(ex+s*hw,ey-4);x.lineTo(ex+s*(hw+30),ey-26)});S(6,shade(skin,.6),()=>{x.moveTo(ex-hw*.6,ey+hh*.75);x.quadraticCurveTo(ex,ey+hh*.95,ex+hw*.6,ey+hh*.7)})}
  const by=ey-118-f.brow*34,k=(f.angry||0)*30-(f.worry||0)*30;S(hu.fem?20:30,shade(hu.color||'#33231c',.8),()=>{x.moveTo(ex-s*82,by+k);x.quadraticCurveTo(ex+s*10,by-26,ex+s*86,by+8-k*.4)})}
 S(9,shade(skin,.62),()=>{x.moveTo(486,640);x.quadraticCurveTo(512,662,540,640)});
 const mx=512,my=768,m=f.mouth;const lip=hu.fem?'#c2454f':shade(skin,.55);
 if(m=='smile')S(13,lip,()=>{x.moveTo(mx-88,my-14);x.quadraticCurveTo(mx,my+44,mx+88,my-14)});else if(m=='o'||m=='yell'){x.fillStyle='#4a1420';x.beginPath();x.ellipse(mx,my+16,m=='o'?44:78,m=='o'?54:72,0,0,7);x.fill();x.fillStyle='#fff';x.fillRect(mx-36,my-(m=='o'?30:44),72,16);x.fillStyle='#d8606a';x.beginPath();x.ellipse(mx,my+52,34,20,0,0,7);x.fill()}else if(m=='grit'){x.fillStyle='#fff';x.beginPath();x.roundRect(mx-80,my-24,160,52,20);x.fill();S(11,K,()=>x.roundRect(mx-80,my-24,160,52,20));S(6,K,()=>{x.moveTo(mx-78,my+2);x.lineTo(mx+78,my+2)})}else S(13,lip,()=>{x.moveTo(mx-56,my+(m=='sad'?14:0));x.quadraticCurveTo(mx,my+(m=='sad'?-18:4),mx+56,my+(m=='sad'?14:0))});
 for(let i=0;i<(f.sweat||0);i++){const sx=[190,840,330,720][i],sy=[300,340,240,250][i]+((f.t*140+i*70)%130);x.fillStyle='#9fe4ff';x.beginPath();x.moveTo(sx,sy-34);x.quadraticCurveTo(sx+30,sy+16,sx,sy+24);x.quadraticCurveTo(sx-30,sy+16,sx,sy-34);x.fill();S(7,K,()=>{x.moveTo(sx,sy-34);x.quadraticCurveTo(sx+30,sy+16,sx,sy+24);x.quadraticCurveTo(sx-30,sy+16,sx,sy-34)})}}
