'use strict';
// ---------- one frame: floor marks, light, solids, then effects on top ----------
const ceil=Math.ceil,tan_=Math.tan;
const lit2=(x,y,r,c,a=1,h=58,own)=>{if(a>.12&&c.length===7&&V3.pl.length<90)V3.pl.push({x,y,r,c,a:min(a,1),z:(own?P.gz:gzo(x,y,P.gz))+h,own});lx.globalAlpha=a;lx.drawImage(glow(c),x-r,y-r,r*2,r*2)};
const hz=o=>o.gz??(o.gz=gzo(o.x,o.y,P?P.gz:0)); // height of the floor under something that does not move
// Effects are drawn in room units. These two set the screen so that room units land in the right place in 3D:
// flatAt lies on the floor (or level above it), upAt stands up and faces you
function flatAt(x,y,z=0){const p=proj(x,y,z),a=proj(x+30,y,z),b=proj(x,y+30,z),k=DPR/30;cx.setTransform((a[0]-p[0])*k,(a[1]-p[1])*k,(b[0]-p[0])*k,(b[1]-p[1])*k,p[0]*DPR,p[1]*DPR);cx.translate(-x,-y)}
function upAt(x,y,z=0){const p=proj(x,y,z),k=p[2]*DPR,c=G.cam.a;cx.setTransform(1,0,0,1,p[0]*DPR,p[1]*DPR);if(c)cx.rotate(c);cx.scale(k,k*UPK);cx.translate(-x,-y)}
const scr=(x,y,z)=>{const p=proj(x,y,z);return[p[0]*DPR,p[1]*DPR,p[2]*DPR]};
const shadow=(x,y,r,a=.45)=>{cx.globalAlpha=a;cx.fillStyle='#000';cx.beginPath();cx.ellipse(x,y,r,r*.8,0,0,TAU);cx.fill();cx.globalAlpha=1};
// old flat pictures inside effects still go straight to the screen
function spr(n,x,y,h,o={}){const s=SP[n];if(!s)return;const k=h/s.h*(o.sc||1),w=s.w*k,H=s.h*k;cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.scale((o.fl?-1:1)*(o.sx||1),o.sy||1);if(o.a!==undefined)cx.globalAlpha=o.a;cx.drawImage(s.c,-w/2,-H,w,H);cx.restore()}
const gw=(x,y,z,r,c,a=1)=>a>.01&&V3.glow(x,y,z,r,c,a);
const XR='#ff5a4a',XM='#8fd0ff';
function drawEnemy(e){
  if(e.hidn)return;const z0=(e.gz??0)+(e.z||0);if(e.k==='broke'){const c=(Net.client&&[...Net.mates.values()].find(m=>m.host)||{}).cls||run.cls,q=e.pup||(e.pup={t:0,gait:0,ph:0});Object.assign(q,{x:e.x,y:e.y,z:e.z||0,gz:e.gz,vx:e.vx+(e.lg?e.lg.vx*.3:0),vy:e.vy+(e.lg?e.lg.vy*.3:0),a:e.face,fl:e.fl>.075?.1:0,t:G.t,dt:e.dodge>G.t?.1:0,dx:cos(e.face),dy:sin(e.face)});
    const u=G.t-(e.sw||-9);q.atk=u<.5?{w:'maul',i:0,t:u,h:.05,d:.5,big:1}:null;q.ch=e.s==='wind'?1-e.st/e.wt:0;gw(e.x,e.y-14,z0+50,e.crk>0?100:85,e.crk>0?'#cfe3ff':'#8a1420',.6);hero(q,c,'maul',{dark:1,k:1.25,xr:XR,a:e.dead?max(0,1-e.dt/.3):undefined});return}
  if(e.born>0)return;
  const vis=(has('sound')||has('shadow')||B('c4'))&&!e.big?seen(e):1,h=e.h*1.12,v=hypot(e.vx,e.vy)+(e.lg?420:0),o={tint:[1,.82,.62],hit:min(e.big?.12:.24,max(0,e.fl||0)*5),xray:vis>.5?XR:0,tm:G.t*(e.k==='wasp'?38:e.k==='jelly'?4:15)+e.ph};let z=z0;
  e.ya=e.ya===undefined?e.face:e.ya+angd(e.face,e.ya)*.28;e.gt=lerp(e.gt||0,min(1,v/70),.2);e.gp=(e.gp||e.ph)+min(v,320)*.0016*(60/h+.5);o.ph=e.gp;o.g=e.gt;if(e.k==='orrery'||e.k==='metronome')o.g=max(.25,o.g);
  if(e.dead)return;
  if(e.fly)z+=30+sin(G.t*5+e.ph)*6;if(e.float>0){z+=36+sin(G.t*4+e.ph)*6;o.rot=sin(G.t*2+e.ph)*.5;o.rx=G.t*1.3%TAU*.12;o.g=.6;o.ph=G.t*9}
  // winding up: draws back and lifts its arms, then throws its whole body forward
  let b=.12*e.gt,w=0;if(e.s==='wind'){const k=1-e.st/e.wt,q=1-(1-k)*(1-k);b=-.4*q;w=-.7*q;o.arm=q;if(!o.hit){o.hit=.28*k*(.6+.4*sin(G.t*26));o.tint=[1,.25,.15]}}else if(e.lg||e.hop||e.pz>G.t){b=/chand|metro|orr|spider|bob|jelly/.test(e.k)?.2:.42;w=.6;o.arm=.35;o.sx=.94;o.sy=1.04}
  if(e.crk>0){gw(e.x,e.y-22,z+h*.45,h*.85,'#cfe3ff',.6+.3*sin(G.t*14));b=.5+sin(G.t*30)*.05}if(e.stun>0&&e.crk<=0)w=sin(G.t*11)*.5;if((e.fl||0)>0)b-=.35*min(1,e.fl*8);
  o.b=e.bb=lerp(e.bb||0,b,.4);o.tw=e.bt=lerp(e.bt||0,w,.4);if(e.k==='bob')o.rot=sin(G.t*2.2)*.3;
  const Y=e.y-22;if(e.ax)gw(e.x,Y,z+h*.4,h*.8,AX[e.ax].c,.42+.1*sin(G.t*5));if(e.arm>0)gw(e.x,Y,z+h*.45,h*.72,'#ffc35a',.4+.1*sin(G.t*5));if(e.cold>0&&!o.hit){o.hit=min(.5,.13*e.cold);o.tint=[.35,.75,1]}
  if(e.burn>0)gw(e.x+sin(G.t*9)*8,e.y+8,z+h*.4,h*.5,'#ff7a2e',.5);if(e.fake)o.a=.85;if(!e.hop&&!e.fly)z+=abs(cos(e.gp))*h*.02*e.gt;
  put3(e.k==='copy'?'draft':e.k,e.x,e.y,z,h,e.ya,o)}
// what is drawn over a monster on the screen: shards it is born from, cracks, needles
function enemyFx(e){if(e.dead||e.hidn)return;
  if(e.born>0){const k=1-e.born/.75;cx.globalAlpha=.8*k;cx.strokeStyle='#c8b8ff';cx.lineWidth=2.5;for(let i=0;i<6;i++){const a=e.ph+i*TAU/6;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+cos(a+.2)*e.r*k,e.y+sin(a+.2)*e.r*.5*k);cx.lineTo(e.x+cos(a)*e.r*2*k,e.y+sin(a)*e.r*k);cx.stroke()}cx.globalAlpha=1;return}
  const h=e.h,y=e.y-(e.fly?30:0);
  if(e.crk>0){cx.strokeStyle='#f0f6ff';cx.lineWidth=2.4;cx.beginPath();for(let i=0;i<4;i++){const a=e.ph+i*1.6;cx.moveTo(e.x,y-h*.5);cx.lineTo(e.x+cos(a)*h*.16,y-h*.5+sin(a)*h*.18);cx.lineTo(e.x+cos(a+.4)*h*.32,y-h*.5+sin(a+.4)*h*.34)}cx.stroke()}
  if(e.stk)for(let i=0;i<e.stk;i++){const a=hash(i*7.3)*TAU,q=hash(i*3.1);cx.strokeStyle='#ff8fb8';cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x+cos(a)*8*q,y-h*.4+sin(a)*14*q);cx.lineTo(e.x+cos(a)*26,y-h*.4+sin(a)*30);cx.stroke()}}
function overEnemy(e){if(e.dead||e.born>0||e.big)return;const vis=has('sound')||has('shadow')||B('c4')?seen(e):1;if(vis<.25)return;
  if(e.ax){cx.globalAlpha=vis;cx.font='800 14px "Alegreya Sans"';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=AX[e.ax].c;const y=e.y-e.h-(e.fly?40:24);cx.strokeText(AX[e.ax].n,e.x,y);cx.fillText(AX[e.ax].n,e.x,y);cx.globalAlpha=1}
  if(e.arm>0){const w=e.r*2.2,y=e.y-e.h-(e.fly?33:17);cx.globalAlpha=vis;cx.fillStyle='#000a';cx.fillRect(e.x-w/2-1,y-1,w+2,6);cx.fillStyle='#ffc35a';cx.fillRect(e.x-w/2,y,w*e.arm/(e.mha||e.arm),4);cx.globalAlpha=1}
  if(e.hp<e.mh){const w=e.r*2.2,y=e.y-e.h-(e.fly?26:10);cx.globalAlpha=vis;cx.fillStyle='#000a';cx.fillRect(e.x-w/2-1,y-1,w+2,6);cx.fillStyle=e.crk>0?'#dfeaff':'#b3342f';cx.fillRect(e.x-w/2,y,w*max(0,e.hp/e.mh),4);cx.globalAlpha=1}
  }
const seen=e=>{if(run.cls==='bellringer')return 1;if(has('sound')){let v=hypot(e.x-P.x,e.y-P.y)<150?1:0;for(const p of G.pulses)v=max(v,1-abs(hypot(e.x-p.x,e.y-p.y)-p.r)/110);if(e.fl>0||e.crk>0)v=1;e.rv=max(e.rv-.012,v);return e.rv}return lit(e.x,e.y)?1:.0};
const people=()=>Couch.on1?[ME]:[ME,...Net.list().map(m=>m.P)];
function draw(){const R=G.room;if(!R||V3.dead||!V3.r)return;V3.aimCam();
  marks(R);lights(R);V3.begin();solids(R);cx=ov;if(Look.on){cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height)}else over(R);V3.end()}
// ---------- on the floor ----------
function marks(R){cx=mx2;const S=WIN.s;cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,mkc.width,mkc.height);cx.setTransform(S,0,0,S,-WIN.x*S,-WIN.y*S);
  if(R.id==='tilted'||R.tilty){const g=G.grav;if(g){cx.save();cx.translate(R.cx,R.cy);cx.rotate(atan2(g.y,g.x));cx.fillStyle='#e9d6ff';const o=(G.t*60)%40;for(let i=0;i<3;i++){const x=i*40-60+o;cx.globalAlpha=.7*sin(clamp((x+60)/160)*PI);cx.beginPath();cx.moveTo(x+30,0);cx.lineTo(x,-28);cx.lineTo(x+10,0);cx.lineTo(x,28);cx.fill()}cx.restore()}}
  // things stand on the floor with a soft dark patch under them
  for(const o of R.obs)shadow(o.x,o.y+4,o.r*1.35,.55);for(const l of R.lamps)shadow(l.x,l.y,32,.5);for(const w of R.weights)shadow(w.x,w.y,w.r*1.2,.5);for(const b of R.boxes)shadow(b.x,b.y,36,.5);
  for(const e of G.en)if(!e.fake&&!e.dead&&!(e.born>0)&&!e.hidn)shadow(e.x,e.y,e.r*1.15,e.z||e.fly?.28:.5);for(const p of people())shadow(p.x,p.y,24,gzo(p.x,p.y,p.gz)<p.gz-20?.7:.5);for(const i of G.dr)shadow(i.x,i.y,26,.35);
  for(const t of R.traps){cx.globalAlpha=.75;cx.fillStyle='#0b0a0c';cx.fillRect(t.x-42,t.y-42,84,84);cx.globalAlpha=1;cx.strokeStyle=trapUp(t)?'#ff5a3a':'#6a6470';cx.lineWidth=5;cx.strokeRect(t.x-42,t.y-42,84,84);cx.fillStyle='#3a3640';for(let i=0;i<16;i++){cx.beginPath();cx.arc(t.x-33+(i%4)*22,t.y-33+(i>>2)*22,6,0,TAU);cx.fill()}}
  for(const a of G.al){
    if(a.k==='ink')inkPath(a.pts,a.hot?'#ff7a2e':'#08070a',min(1,a.t));
    if(a.k==='fire')gl(a.x,a.y,42*min(1,a.t*2),'#ff7a2e',.75);
    if(a.k==='pin'){cx.fillStyle='#ff8fb8';cx.globalAlpha=min(1,a.t);cx.beginPath();cx.arc(a.x,a.y,5,0,TAU);cx.fill();cx.globalAlpha=1}
    if(a.k==='wax'){cx.globalAlpha=min(.5,a.t);cx.fillStyle='#c9a86a';cx.beginPath();cx.ellipse(a.x,a.y,46,34,0,0,TAU);cx.fill();cx.globalAlpha=1}
    if(a.k==='well')for(let i=0;i<3;i++){const r=(a.t*300+i*80)%260;cx.strokeStyle='#9a82d8';cx.lineWidth=4;cx.globalAlpha=.6;cx.beginPath();cx.arc(a.x,a.y,r,0,TAU);cx.stroke();cx.globalAlpha=1}
    if(a.k==='crumb')for(let i=0;i<9;i++){cx.fillStyle='#d9b777';cx.beginPath();cx.arc(a.x+cos(i*2.4)*i*6,a.y+sin(i*2.4)*i*5,4+hash(i)*4,0,TAU);cx.fill()}
    if(a.k==='grasp'){const r=150*areaR()*min(1,(2.5-a.t)*6)*min(1,a.t*4);cx.globalAlpha=.85;cx.fillStyle='#08060f';cx.beginPath();for(let i=0;i<30;i++){const q=r*(.92+.09*sin(i*2.7+G.t*5));cx.lineTo(a.x+cos(i*TAU/30)*q,a.y+sin(i*TAU/30)*q)}cx.fill();cx.globalAlpha=.9;cx.strokeStyle='#9a7cff';cx.lineWidth=4;cx.stroke();cx.globalAlpha=1}
    if(a.k==='hole'){const r=min(1,(3-a.t)*4)*min(1,a.t*3);for(let i=0;i<5;i++){const q=(G.t*.9+i/5)%1;cx.strokeStyle=i%2?'#8f7cff':'#ffb070';cx.globalAlpha=q*.75*r;cx.lineWidth=7*q+1;cx.beginPath();cx.arc(a.x,a.y,(1-q)*250*r+20,G.t*2+i,G.t*2+i+4.6);cx.stroke()}cx.globalAlpha=1;cx.fillStyle='#000';cx.beginPath();cx.arc(a.x,a.y,64*r,0,TAU);cx.fill()}}
  for(const f of G.fx){if(f.k==='crack')crackFx(f);if(f.k==='sigil')sigil(f);if(f.k==='nova'){const k=1-f.t/f.m,r=f.r*min(1,k*2.4);cx.globalAlpha=.18*(f.t/f.m);cx.fillStyle=f.c||'#bfe9ff';cx.beginPath();for(let i=0;i<48;i++){const q=r*(.8+.2*hash(i*3.7));cx.lineTo(f.x+cos(i*TAU/48)*q,f.y+sin(i*TAU/48)*q)}cx.fill();cx.lineWidth=7*(1-k);cx.globalAlpha=1-k;cx.strokeStyle='#fff';cx.stroke()}}cx.globalAlpha=1;
  if(P.ink)inkPath(P.ink.pts,'#08070a',1);
  for(const z of G.zn){teleg(z);teleg(z,1)}
  if(R.exit&&!R.done)gl(R.exit.x,R.exit.y,150,'#7f8cff',.5);for(const p of G.doors)gl(p.x,p.y+10,130*min(1,p.t*2),doorOf(p.r)[1],.45);
  for(const r of G.rg){cx.strokeStyle=r.c;cx.globalAlpha=(1-r.r/r.m)*.8+.15;cx.lineWidth=r.w*.55;cx.beginPath();cx.arc(r.x,r.y,r.r,0,TAU);cx.stroke();cx.lineWidth=3;cx.globalAlpha=1;cx.stroke()}
  for(const m of Couch.n>1?Couch.S:Net.list()){const p=m.P;cx.strokeStyle=MATE[Net.index2(m.id)];cx.globalAlpha=.8;cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y,28,0,TAU);cx.stroke();cx.globalAlpha=1}
  if(P.twin>0){cx.strokeStyle='#cfd8ff66';cx.lineWidth=3;cx.beginPath();cx.moveTo(P.ax,R.ins[1]);cx.lineTo(P.ax,R.ins[3]);cx.stroke()}
  if(R.act>=0&&R.kind!=='boss'){const I=R.ins;cx.strokeStyle='#ff8a4a';for(const[w,a]of[[30,.05],[14,.09],[3,.4]]){cx.globalAlpha=a*(1+.3*sin(G.t*3));cx.lineWidth=w;cx.strokeRect(I[0]+7,I[1]+7,I[2]-I[0]-14,I[3]-I[1]-14)};cx.globalAlpha=1}
}
// ---------- light, seen from above ----------
function lights(R){
  const dark=B('c4')?'#171a2a':RL[R.id].amb,k=lc.width/WIN.w;lx.setTransform(1,0,0,1,0,0);lx.globalAlpha=1;lx.globalCompositeOperation='source-over';lx.fillStyle=R.id==='boss'&&R.lamps.every(l=>!l.on)?'#1f2432':G.zn.some(z=>z.k==='S')?'#22283a':dark;lx.fillRect(0,0,lc.width,lc.height);
  lx.setTransform(k,0,0,k,-WIN.x*k,-WIN.y*k);lx.globalCompositeOperation='lighter';
  if(R.id==='sound'){lit2(P.x,P.y-20,170,'#8fb4bf',P.snuff>0?.35:.95);for(const p of G.pulses){const a=(1-p.r/p.m);for(const[w,q]of[[90,.12],[44,.3],[12,.7]]){lx.globalAlpha=a*q;lx.strokeStyle='#9fe8f5';lx.lineWidth=w;lx.beginPath();lx.arc(p.x,p.y,p.r,0,TAU);lx.stroke()}}
    for(const e of G.en)if(!e.dead&&e.born<=0&&seen(e)>.1)lit2(e.x,e.y-e.h*.4,e.h*.9,'#86c9d6',.75*seen(e));for(const b of R.boxes)lit2(b.x,b.y-20,b.on?70+b.p*120:40,'#e0b060',b.on?.6:.2);if(R.done)lit2(P.x,P.y,700,'#7fa8b0',.8)}
  else{const fk=1+sin(G.t*9)*.015+sin(G.t*23)*.01;if(P.snuff<=0)lantern(R,P.view*fk*1.45,k);else lit2(P.x,P.y,140,'#5f6f9a',.6);if(R.id!=='shadow'&&!B('c4'))for(const e of G.en)if(!e.dead&&e.born<=0)lit2(e.x,e.y-e.h*.4,e.h*(e.big?.9:1.1),'#c9bda8',.42);if(R.done&&R.id==='shadow')lit2(P.x,P.y,900,'#8a90b0',.6)}
  if(P.snuff<=0)lit2(P.x-34,P.y+40,330,'#ffc48a',.55,105,1);
  for(const m of Net.list())if(!m.P.down)lit2(m.P.x,m.P.y-20,(R.id==='sound'?170:m.P.view*1.3),'#ffc080',.9);
  for(const l of R.lamps)if(l.on)lit2(l.x,l.y-40,290+sin(G.t*8+l.x)*8,'#ff9a4a',G.state==='lobby'?.5:.95,96);
  if(R.id!=='sound'||R.done)for(const c of R.cand||[])if(c.l&&abs(c.x-P.x)<1100&&abs(c.y-P.y)<800)lit2(c.x,c.y+26,190+sin(G.t*9+c.x)*6,'#ff9440',.6,c.h+16);
  for(const a of G.al){if(a.k==='candle')lit2(a.x,a.y-60,240,'#ffc070',1);if(a.k==='flare')lit2(a.x,a.y,480,'#fff0d0',min(1,a.t));if(a.k==='wyrm')for(let i=0;i<a.tr.length;i+=9)lit2(a.tr[i][0],a.tr[i][1],130,'#ff8a3c',.8);if(a.k==='swords')lit2(a.x,a.y,220,'#ffe9b0',.6);if(a.k==='prism')lit2(a.x,a.y-30,130,'#9fe8ff',.8)}
  const nb=1/Math.sqrt(max(1,G.bl.length/3));for(const b of G.bl)lit2(b.x,b.y,b.k==='fire'?170:b.k==='skull'?130:70,b.c.length===7?b.c:'#ff8a5a',(b.team?.7:.32)*nb);for(const f of G.fx){if(f.k==='blast')lit2(f.x,f.y,f.r*1.7,f.c,f.t/f.m*.6);if(f.k==='bolt')lit2(f.x,f.y-60,330,'#cfeaff',f.t/f.m*1.2>1?1:f.t/f.m);if(f.k==='nova')lit2(f.x,f.y,f.r*1.4,f.c||'#a9e4ff',f.t/f.m*.4);if(f.k==='beam')lit2((f.x+f.x2)/2,(f.y+f.y2)/2,170,f.c,.12)}
  for(const i of G.dr)lit2(i.x,i.y-10,46,i.k==='word'?WORDS[i.w].c:i.k==='relic'?RQ[RELIC[i.id].q].c:'#ffb469',/unl|relic/.test(i.k)?1:.75);if(G.portal)lit2(G.portal.x,G.portal.y-40,260,'#8f9cff',.9);for(const p of G.doors)lit2(p.x,p.y-50,270,doorOf(p.r)[1],.95);for(const a of G.al)if(a.k==='fire')lit2(a.x,a.y-10,95,'#ff8a3c',.6);for(const o of R.obs)if(o.k==='barrel')lit2(o.x,o.y-20,80,'#ff9a4a',.5);if(R.exit&&!R.done)lit2(R.exit.x,R.exit.y-40,260,'#8f9cff',.7);
  for(const e of G.en)if(e.burn>0||e.k==='chandelier'||e.k==='lampeater'&&!has('shadow'))lit2(e.x,e.y-e.h*.5,110,'#ff9a4a',.6);
  for(const w of R.glass||[]){const c=V3.tone.win;lit2(w.x+70,w.y+120,230,c,.5);lit2(w.x+130,w.y+260,190,c,.38)}
}
// ---------- everything solid ----------
function solids(R){
  for(const o of R.obs){const z=o.z??hz(o);if(o.k==='pillar'){V3.shape('pillar',o.x,o.y,z,o.r/34,0,o.r/34*1.05)}else if(o.k==='planet'){V3.shape('planet',o.x,o.y,z+o.r+14+sin(G.t+o.x)*5,o.r*1.1,G.t*.3+o.x)}else if(PROP3.test(o.k))prop3(o.k,o.x,o.y,z,o.k==='chest'?56:o.h*1.05,o.k==='chest'?0:o.x*.7);else put(o.k,o.x,o.y,z,o.h*1.08,{fat:/tomb|chest|barrel|urn|cup|bread/.test(o.k)?.42:.3});if(o.k==='barrel')gw(o.x+6,o.y+16,z+30,30,'#ff8a2e',.35+.12*sin(G.t*6+o.x))}
  for(const l of R.lamps){const z=l.z??hz(l);put('brazier',l.x,l.y,z,104,{fat:.4});if(l.on)for(let i=0;i<4;i++){const q=(G.t*1.6+i*.25)%1;gw(l.x+sin(G.t*7+i*2)*7,l.y,z+84+q*46,34*(1-q)+9,'#ff8a2e',.85*(1-q))}}
  for(const c of R.cand||[])if(abs(c.x-P.x)<1100&&abs(c.y-P.y)<800){prop3('candle',c.x,c.y,c.z,c.h,c.x);if(R.id!=='sound'||R.done)gw(c.x,c.y+3,c.z+c.h+3,13+sin(G.t*11+c.x*3),'#ffb050',.85)}
  for(const w of R.weights){const z=w.gz??hz(w);prop3('weight',w.x,w.y,z,w.r*2.7,0,{rot:-clamp((w.vx||0)/900,-.5,.5)});if(G.hint)gw(w.x,w.y+20,z+30,60,'#fff2c0',.3+.2*sin(G.t*6))}
  for(const b of R.boxes){const z=b.z??hz(b);prop3('box',b.x,b.y,z,76,0,{lit:b.on?.15:0});if(b.on)gw(b.x,b.y+20,z+40,60,'#ffd98a',.25+.15*sin(G.t*5))}
  for(const t of R.traps){const u=trapUp(t);t.zu=lerp(t.zu||0,u>0?1:u<0?.22:0,.35);if(t.zu>.03)V3.shape('spike',t.x,t.y,hz(t)-34*(1-t.zu)*.98,1)}
  for(const e of G.en)drawEnemy(e);
  for(const a of G.al){const z=a.gz??hz(a);if(a.k==='candle'){prop3('candle',a.x,a.y,z,100,a.x,{a:min(1,a.t)});gw(a.x,a.y+4,z+100,40,'#ffb050',.8)}if(a.k==='ant')put3('ant',a.x,a.y,z,30,a.a,{g:1,ph:G.t*16+a.x});if(a.k==='prism'){arm3d('prism',WM.makeRotationY(G.t*2).multiply(T1.makeRotationZ(PI/2)).multiply(T2.makeScale(1.5,1.5,1.5)).setPosition(a.x,z+46+sin(G.t*3)*4,a.y),{x:a.x,y:a.y,z},{lit:.4});gw(a.x,a.y,z+46,70,'#9fe8ff',.5)}
    if(a.k==='fire'){a.gz??=hz(a);for(let i=0;i<9;i++){const h=hash(a.x+i*3),q=(G.t*(1.2+h)+h)%1;gw(a.x+(hash(i*7+a.y)-.5)*46*(1-q*.5)+sin(G.t*7+i*2)*4,a.y+(h-.5)*26,a.gz+14+q*62,(15*(1-q)+4)*min(1,a.t*2),i%3?'#ff6a1e':'#ffb04a',.75*(1-q))}}
    if(a.k==='hole'){const r=min(1,(3-a.t)*4)*min(1,a.t*3);gw(a.x,a.y,z+44,120*r,'#7a5cff',.9);V3.shape('ball',a.x,a.y,z+44,36*r)}
    if(a.k==='orbit')for(let i=0;i<3;i++){const x=a.x+cos(a.a+i*TAU/3)*112,y=a.y+sin(a.a+i*TAU/3)*112,q=(P.gz||0)+34;put('meteor',x,y,q-16,40,{a:min(1,a.t*2),fat:.45,lit:.6,noShadow:1});gw(x,y+8,q+4,46,'#ff8a3a',.7)}
    if(a.k==='swords'){const q=1-a.t/a.m;for(let i=0;i<a.n;i++){const out=a.m-a.t-.45-i*.09;if(out>0)continue;const b=P.a+PI+(i-(a.n-1)/2)*.28,s=min(1,(a.m-a.t)*4);arm3d('blade',WM.makeRotationY(-P.a).multiply(T2.makeScale(.62*s,.62*s,.62*s)).setPosition(a.x+cos(b)*70*s,(P.gz||0)+70+sin(G.t*4+i)*5,a.y+sin(b)*70*s),{x:a.x,y:a.y,z:P.gz||0},{lit:.7});gw(a.x+cos(b)*70*s,a.y+sin(b)*70*s,(P.gz||0)+70,34,'#ffe9b0',.55)}}
    if(a.k==='grasp')for(let i=0;i<11;i++){const b=i*2.4,q=40+hash(i)*95,x=a.x+cos(b)*q,y=a.y+sin(b)*q,s=min(1,(2.5-a.t)*5)*min(1,a.t*4);V3.shape('rock',x,y,z,11,G.t*3+i,(66+18*sin(G.t*9+i*2))*s);gw(x,y,z+50*s,22,'#8a6cff',.5*s)}
    if(a.k==='wyrm')a.tr.forEach((p,i)=>{if(i%2)return;const k=1-i/a.tr.length,s=min(1,a.t);gw(p[0],p[1],p[2]+30+sin(G.t*8-i*.45)*12,(30*k+9)*s,i<3?'#ffd98a':'#ff6a1e',.95*k*s)});
    if(a.k==='ghost')ghost3(a.x,a.y,z,.55*min(1,a.t))}
  for(const i of G.dr)drop3(i);
  if(G.portal){const p=G.portal,z=hz(p);gw(p.x,p.y-20,z+80,170,'#7f8cff',.6+.15*sin(G.t*3));put('portal',p.x,p.y,z,min(1,p.t*2)*180,{lit:.55})}
  for(const p of G.doors){const k=min(1,p.t*2.2),c=doorOf(p.r),z=hz(p);gw(p.x,p.y-24,z+90,170*k,c[1],.5+.1*sin(G.t*3));put('door',p.x,p.y,z,206*k,{fat:.3,lit:.25});if(k>=1){gw(p.x,p.y+18,z+72,70,c[1],.8);if(c[3])put(c[3],p.x,p.y+24,z+48+sin(G.t*2.4)*3,46,{yaw:sin(G.t*1.5)*.6,lit:.7,noShadow:1})}}
  if(R.exit&&!R.done){const z=hz(R.exit);put('portal',R.exit.x,R.exit.y,z,160,{a:.8,lit:.5})}
  for(const f of G.fx){if(f.k==='spike'){const g=min(1,(1-f.t/f.m)*7)*min(1,f.t/f.m*3.4);if(f.one)V3.shape('pillar',f.x,f.y,hz(f)-170*(1-g),1.15);else for(let i=0;i<4;i++)V3.shape('rock',f.x+(hash(f.s+i)-.5)*62,f.y+(hash(f.s+i*9)-.5)*40,hz(f),13+hash(f.s*2+i)*10,i,f.h*g*(.55+.45*hash(f.s*5+i)))}if(f.k==='soul')halves(f);if(f.k==='ghost')ghost3(f.x,f.y,hz(f),f.t/f.m*.6,f.cls,f.pz)}
  for(const z of G.zn)zone3(z);
  if(P.twin>0){const t=P.pup||(P.pup={});Object.assign(t,{dy:P.dy,x:P.tx,y:P.y,gz:P.gz,vx:-P.vx,vy:P.vy,a:PI-P.a,atk:P.atk?{...P.atk,a:PI-P.atk.a}:null,t:P.t,dt:P.dt,dx:-P.dx});hero(t,run.cls,run.w,{a:.55})}
  for(const p of people()){const m=p===ME?null:Net.list().find(m=>m.P===p);hero(p,m?m.cls:run.cls,m?m.run.w:run.w,{xr:XM,trail:1,wh:p.inv>0&&!(p.dt>0)&&!(p.air>0)?.04+.04*sin(G.t*30):0,a:p.snuff>0?.45:undefined})}
}
function ghost3(x,y,z,a,cls,f){hero({x,y,gz:z,vx:0,vy:0,a:P.a,t:G.t,...f},cls||run.cls,run.w,{a,gh:1,noW:1})}
function drop3(i){const z=hz(i),b=sin(G.t*3+i.x)*4;
  if(i.k==='light'){prop3('jar',i.x,i.y,z+6+b,44,G.t,{lit:.6});gw(i.x,i.y,z+28,46,'#ffb469',.5)}
  else if(i.k==='wep'){const pr=[run.E,run.R].some(k=>k&&pairOf(i.w,k)),c=pr?'#ff9a4a':'#8f9cff';const k_=i.near?1.15:1;arm3d(i.w,WM.makeRotationY(G.t*1.3+i.x).multiply(T1.makeRotationZ(/prism|bell|moth/.test(i.w)?0:PI/2)).multiply(T2.makeScale(k_,k_,k_)).setPosition(i.x,z+(/spear|staff|maul/.test(i.w)?76:62)+b,i.y),{x:i.x,y:i.y,z},{lit:.35});gw(i.x,i.y-10,z+60,i.near?90:66,c,.55)}
  else if(i.k==='relic'){const q=RQ[RELIC[i.id].q].c;V3.shape('gem',i.x,i.y,z+52+b,20,G.t*1.6);gw(i.x,i.y,z+52,100+sin(G.t*4)*8,q,.8);gw(i.x,i.y,z+52,34,'#ffffff',.7)}
  else if(i.k==='spark'){for(let k=0;k<3;k++){const a=G.t*3+k*TAU/3;gw(i.x+cos(a)*20,i.y+sin(a)*20,z+42+sin(a*2)*8,9,'#ffd48a',.9)}gw(i.x,i.y,z+44,46,'#ff9a3a',.6);V3.shape('gem',i.x,i.y,z+44+b,11,G.t*1.6)}
  else if(i.k==='unl'){V3.shape('gem',i.x,i.y,z+44+b,22,G.t*1.6);gw(i.x,i.y,z+44,84+sin(G.t*4)*6,'#ffe2a0',.8)}
  else if(i.k==='word')gw(i.x,i.y,z+40,54,WORDS[i.w].c,.6)}
// warnings with something solid in them
function zone3(z){const k=clamp(1-z.t/z.m),g=()=>hz(z);
  if(z.live||(z.life>0&&z.t<=0)){if(z.ball&&z.k==='b')put3('bob',z.x+cos(z.a)*z.len*.8,z.y+sin(z.a)*z.len*.8,g(),150,PI/2);
    if(z.k==='O')for(let i=0;i<z.n;i++){const a=z.a+i*TAU/z.n,x=z.x+cos(a)*z.r,y=z.y+sin(a)*z.r*.86;V3.shape('planet',x,y,g()+z.w,z.w*1.05,G.t);gw(x,y-10,g()+z.w,z.w*2,'#ff7a5a',.6)}
    if(z.k==='w'){const I=G.room.ins,q=(a,b)=>{const l=z.ax?I[2]-I[0]:I[3]-I[1];if(b-a<8)return;const m=V3.shape('wave',z.ax?(a+b)/2:z.p,z.ax?z.p:(a+b)/2,G.room.halls[G.room.act]?.z||0,1);const h0=G.room.halls[G.room.act]?.z||0;m.matrix.makeRotationY(z.ax?0:PI/2).scale(V_.set(b-a,74+8*sin(G.t*5),62)).setPosition(z.ax?(a+b)/2:z.p,h0+8,z.ax?z.p:(a+b)/2);for(let u=a+14;u<b;u+=34){const f=(G.t*1.5+hash(u))%1,U=u+sin(G.t*5+u)*6;gw(z.ax?U:z.p,z.ax?z.p:U,h0+34+f*40,24*(1-f)+7,'#ff7a22',.75*(1-f))}};q(I[z.ax?0:1],z.g-z.gs);q(z.g+z.gs,I[z.ax?2:3])}return}
  if(z.fall===3&&k>.45){const q=(k-.45)/.55;put('boot',z.x+20,z.y+20,g()+(1-q*q)*820,300,{fat:.4})}
  if(z.fall===2)prop3('weight',z.x,z.y,g()+(1-k*k)*560,84);
  if(z.fall===1){const b=z.big?2:1,X=z.x-(1-k)*190*b,q=g()+(1-k)*620;for(let i=1;i<7;i++)gw(X-i*13*b,z.y,q+20+i*36*b,(50-i*5)*b,'#ff6a1e',.75-i*.09);put('meteor',X,z.y,q,56*b,{fat:.45,lit:.6});gw(X,z.y+20,q+20,58*b,'#ff7a2e',.6)}
  if(z.swoop&&k>.8){const q=(k-.8)*5;put3('soot',z.x+cos(z.a)*z.len*q,z.y+sin(z.a)*z.len*q,g()+30,190,z.a,{a:.8,tm:G.t*20})}}
// ---------- effects, over the world ----------
function over(R){const W=cv.width,H=cv.height;cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,W,H);
  // eyes in the dark
  if(R.id==='shadow'||B('c4'))for(const e of G.en)if(!e.dead&&e.born<=0&&!e.hidn&&!lit(e.x,e.y)){upAt(e.x,e.y,e.gz||0);const y=e.y-e.h*.66-(e.fly?30:0),d=cos(e.face)<0?-1:1;cx.fillStyle='#e8efff';cx.globalAlpha=.85;for(const q of[2,11]){cx.beginPath();cx.ellipse(e.x+d*q*(e.big?2.4:1),y,3*(e.big?2:1),2.6*(e.big?2:1),0,0,TAU);cx.fill()}cx.globalAlpha=1}
  cx.globalCompositeOperation='lighter';
  if(run.cls==='bellringer'&&!has('sound')&&R.id==='shadow')for(const e of G.en)if(!e.dead&&!lit(e.x,e.y)&&hypot(e.x-P.x,e.y-P.y)<620){upAt(e.x,e.y,e.gz||0);gl(e.x,e.y-e.h*.4,e.h*.4,'#7fd0dd',.3)}
  cx.globalCompositeOperation='source-over';
  for(const e of G.en){upAt(e.x,e.y,(e.gz||0)+(e.z||0));enemyFx(e)}
  for(const z of G.zn){upAt(z.x,z.y,hz(z));zoneUp(z)}
  cx.globalCompositeOperation='lighter';
  for(const p of people()){const m=Net.list().find(m=>m.P===p);trail(p,m?m.run.w:run.w)}for(const e of G.en)if(e.pup)trail(e.pup,'maul')
  for(const b of G.bl){flatAt(b.x,b.y,(b.gz??P.gz)+30);bullet(b)}
  for(const f of G.fx)fx(f);cx.globalAlpha=1;
  for(const p of G.pt)if(p.c!=='#111'){const q=scr(p.x,p.y,(p.gz??(p.gz=gzo(p.x,p.y,P.gz)))+p.z);if(q[0]<-20||q[0]>W+20||q[1]<-20||q[1]>H+20)continue;const r=p.r*q[2];if(p.sm){cx.globalAlpha=min(.35,p.t*1.2);cx.drawImage(glow('#dfe9ea'),q[0]-r*2.2,q[1]-r*2.2,r*4.4,r*4.4);continue}const b=scr(p.x-p.vx*.045,p.y-p.vy*.045,p.gz+max(0,p.z-p.vz*.045)),dx=b[0]-q[0],dy=b[1]-q[1],l=hypot(dx,dy)||1,n=max(1,r*.8/l);cx.lineCap='round';for(const[w,a,c,m]of[[1.5,.35,p.c,1],[.8,1,p.c,.8],[.32,1,'#fff',.45]]){cx.globalAlpha=a*min(1,p.t*3);cx.strokeStyle=c;cx.lineWidth=r*w;cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(q[0]+dx*n*m,q[1]+dy*n*m);cx.stroke()}}
  // dust and embers in the air
  const mo=R.id==='space'?0:26,mc=R.id==='shadow'||R.id==='boss'?'#ffb070':V3.tone.win;for(let i=0;i<mo;i++){const u=(hash(i)*1400+G.t*(6+hash(i*3)*14))%1400-700,w=(hash(i*7)*1100-G.t*8*hash(i*5))%1100,x=G.cam.x+u-(G.cam.x*.3)%200,q=scr(x,G.cam.y+w+(w<-550?1100:0)-100,G.cam.z+30+hash(i*11)*190+sin(G.t+i)*10);cx.globalAlpha=.16+.22*abs(sin(G.t*.7+i));const r=(2+hash(i*13)*3.5)*q[2];cx.drawImage(glow(mc),q[0]-r,q[1]-r,r*2,r*2)}
  upAt(P.x,P.y,P.gz||0);cx.globalAlpha=1;if(P.fb>0){cx.strokeStyle='#9fe8ff';cx.lineWidth=5;cx.beginPath();cx.arc(P.x,P.y-42,56+sin(G.t*20)*3,0,TAU);cx.stroke()}if(P.parry>0){cx.strokeStyle='#ffe0a0';cx.lineWidth=6;cx.beginPath();cx.arc(P.x,P.y-42,48,P.a-1.1,P.a+1.1);cx.stroke()}
  if(P.flow>=25){gl(P.x,P.y-38,60+rank()*10,'#e8a03a',.09*rank());for(let i=0;i<rank()*2;i++){const q=(G.t*.9+hash(i))%1;gl(P.x+sin(G.t*2+i*2.6)*22,P.y-q*95,5,'#ffcf80',(1-q)*.9)}}
  cx.globalCompositeOperation='source-over';
  for(const p of people())if(p.down){upAt(p.x,p.y,p.gz||0);cx.strokeStyle='#ffb469';cx.lineWidth=6;cx.globalAlpha=.35;cx.beginPath();cx.arc(p.x,p.y-10,42,0,TAU);cx.stroke();cx.globalAlpha=1;cx.beginPath();cx.arc(p.x,p.y-10,42,-PI/2,-PI/2+(p.rv||0)*TAU);cx.stroke()}
  for(const e of G.en){upAt(e.x,e.y,(e.gz||0)+(e.z||0));overEnemy(e);if(e.leash&&!e.dead&&!e.leash.dead&&e.x<e.leash.x){const a=scr(e.x,e.y,(e.gz||0)+34),b=scr(e.leash.x,e.leash.y,(e.leash.gz||0)+34);cx.setTransform(1,0,0,1,0,0);cx.strokeStyle='#ff6d95';cx.lineWidth=3*DPR;cx.beginPath();cx.moveTo(a[0],a[1]);cx.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+20*DPR,b[0],b[1]);cx.stroke()}}
  cx.textAlign='center';cx.lineJoin='round';for(const p of G.doors)if(p.t>.45){upAt(p.x,p.y,hz(p));door(p)}
  for(const i of G.dr){if(!(i.near||/word|unl|relic|spark/.test(i.k)))continue;upAt(i.x,i.y,hz(i));const T=(t,y,c,f)=>{cx.font=f;cx.lineWidth=5;cx.strokeStyle='#000';cx.fillStyle=c;cx.strokeText(t,i.x,y);cx.fillText(t,i.x,y)},big='700 25px "Grenze Gotisch",serif',sm='800 16px "Alegreya Sans"',key=touch.on?'Tap Take':label('take');
    if(i.k==='word'){T(i.w,i.y-34+sin(G.t*3)*4,WORDS[i.w].c,big);if(i.near)T(key+' to swap out '+run.words[0],i.y+6,'#fff',sm)}
    if(i.k==='relic')T(RELIC[i.id].n,i.y-104,RQ[RELIC[i.id].q].c,big);if(i.k==='spark')T('Upgrade',i.y-88,'#ffd98a',big);
    if(i.k==='wep'&&i.near){const q=[run.E,run.R].some(k=>k&&pairOf(i.w,k));T(WP[i.w].n,i.y-128,q?'#ffbe85':'#f3ecdc',big);T(key+(q?' to take it. Works with your ability':' to take it, '+WP[i.w].d+' a hit'),i.y+34,'#fff',sm)}
    if(i.k==='unl'){T(i.near?(i.wp?WP:SK)[i.id].n:'Shard',i.y-92,'#ffe9b0',big);if(i.near)T(key+(i.wp?' to unlock this weapon for every run':' to unlock this ability for every run'),i.y+34,'#fff',sm)}}
  if(G.state!=='lobby')for(const m of Net.list()){const p=m.P;upAt(p.x,p.y,p.gz||0);cx.font='800 15px "Alegreya Sans"';cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=MATE[Net.index2(m.id)];cx.strokeText(m.name,p.x,p.y-124);cx.fillText(m.name,p.x,p.y-124);const w=50,h=clamp(p.hp/p.mh);cx.fillStyle='#000b';cx.fillRect(p.x-w/2-1,p.y-119,w+2,6);cx.fillStyle='#f0883a';cx.fillRect(p.x-w/2,p.y-118,w*h,4)}
  for(const b of R.boxes)if(b.p>0&&b.on){upAt(b.x,b.y,hz(b));cx.strokeStyle='#ffd98a';cx.lineWidth=7;cx.beginPath();cx.arc(b.x,b.y-36,54,-PI/2,-PI/2+b.p*TAU);cx.stroke()}
  for(const t of G.tx){upAt(t.x,t.y,t.gz??(t.gz=gzo(t.x,t.y,P.gz)));cx.globalAlpha=min(1,(.8-t.t)*4);cx.font=`700 ${t.z*(1+max(0,.12-t.t)*4)}px "Alegreya Sans",sans-serif`;cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=t.c;cx.strokeText(t.s,t.x,t.y-t.t*46);cx.fillText(t.s,t.x,t.y-t.t*46)}cx.globalAlpha=1;
  if(!touch.on&&inPlay()&&!(Couch.n&&Couch.S[0].pad!==undefined)&&(!Pad.on||hypot(Pad.ax,Pad.ay)>.3)){flatAt(aim.x,aim.y,(P.gz||0)+26);cx.strokeStyle='#f3ecdc';cx.lineWidth=2.4;cx.globalAlpha=.85;cx.beginPath();cx.arc(aim.x,aim.y,11,0,TAU);cx.stroke();cx.fillStyle='#f3ecdc';cx.beginPath();cx.arc(aim.x,aim.y,2.5,0,TAU);cx.fill();cx.globalAlpha=1}
  cx.setTransform(1,0,0,1,0,0);
  for(const f of G.fx){if(f.k==='red'){cx.globalAlpha=f.t*.8;cx.fillStyle='#8a1010';cx.fillRect(0,0,W,H)}if(f.k==='tipwarn'){cx.save();cx.translate(W/2,H/2);cx.rotate(f.a);cx.globalAlpha=.55+.4*sin(G.t*20);cx.fillStyle='#e9d6ff';const q=min(W,H)*.3;cx.beginPath();cx.moveTo(q+50*DPR,0);cx.lineTo(q,-46*DPR);cx.lineTo(q+14*DPR,0);cx.lineTo(q,46*DPR);cx.fill();cx.restore()}cx.globalAlpha=1}
  for(const f of G.fx)if(f.k==='bolt'&&f.t/f.m>.75){cx.globalAlpha=.06;cx.fillStyle='#dff4ff';cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  // point toward what matters when it is off screen
  const t=goal();if(t&&!(R.act>=0&&!G.hint&&G.idle<4)){const q=scr(t.x,t.y,t.gz??gzo(t.x,t.y)),x=q[0]-W/2,y=q[1]-H/2;if(abs(x)>W/2-20||abs(y)>H/2-20){const n=R.act<0&&!R.done?wayTo(t):null,p=n?scr(n.x,n.y,gzo(n.x,n.y,P.gz)):null,a=p?atan2(p[1]-H/2,p[0]-W/2):atan2(y,x),k=min((W/2-46*DPR)/abs(cos(a)||.01),(H/2-46*DPR)/abs(sin(a)||.01));cx.save();cx.translate(W/2+cos(a)*k,H/2+sin(a)*k);cx.rotate(a);cx.fillStyle=R.act<0?'#ffd9a0':'#d8604a';cx.globalAlpha=.9;cx.beginPath();cx.moveTo(20*DPR,0);cx.lineTo(-12*DPR,-14*DPR);cx.lineTo(-5*DPR,0);cx.lineTo(-12*DPR,14*DPR);cx.fill();cx.restore();cx.globalAlpha=1}}
}
// the arrow follows the walkable way, not the straight line
function wayTo(t){if(G.t-(wayTo.t||-9)<.3&&wayTo.g===t)return wayTo.p;wayTo.t=G.t;wayTo.g=t;const g=G.room.g,f=field(t.x,t.y),D=[1,-g.w,g.w,-1];let c=at(P.x,P.y);if(!f||c<0||f[c]===65535)return wayTo.p=null;for(let s=0;s<9&&f[c]>0;s++){let n=c;for(let d=0;d<4;d++)if(g.out[c]>>d&1&&f[c+D[d]]<f[n])n=c+D[d];c=n}return wayTo.p={x:(c%g.w+.5)*C,y:(floor(c/g.w)+.5)*C}}
// your lantern: what stands near you throws a long shadow away from it
function lantern(R,r,k){const q=px2;q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,pc.width,pc.height);q.setTransform(k,0,0,k,-WIN.x*k,-WIN.y*k);const g=(x,y,l,c,a)=>{q.globalAlpha=a;q.drawImage(glow(c),x-l,y-l,l*2,l*2)};q.globalCompositeOperation='lighter';g(P.x,P.y-10,r,'#ffc080',1);g(P.x,P.y-10,r*.6,'#ffe6bc',.8);
  q.globalCompositeOperation='destination-out';q.fillStyle='#000';for(const o of[...R.obs,...R.lamps.filter(l=>!l.on).map(l=>({x:l.x,y:l.y,r:20})),...R.weights,...G.en.filter(e=>!e.dead&&e.born<=0&&!e.fly&&!e.fake&&!e.hidn).map(e=>({x:e.x,y:e.y,r:e.r*.7}))]){const dx=o.x-P.x,dy=o.y-P.y,d=hypot(dx,dy);if(d<o.r+16||d>r)continue;const nx=-dy/d*o.r*.85,ny=dx/d*o.r*.85,f=1+(150+o.r*3)/d,w=1.35;q.globalAlpha=.55;for(const e of[1,.72]){q.beginPath();q.moveTo(o.x+nx,o.y+ny);q.lineTo(P.x+dx*f*e+nx*w*f*e,P.y+dy*f*e+ny*w*f*e);q.lineTo(P.x+dx*f*e-nx*w*f*e,P.y+dy*f*e-ny*w*f*e);q.lineTo(o.x-nx,o.y-ny);q.fill()}}
  const T=lx.getTransform();lx.setTransform(1,0,0,1,0,0);lx.globalAlpha=1;lx.drawImage(pc,0,0);lx.setTransform(T)}
const MATE=['#7fd0ff','#ffb469','#b7f08a','#e79aff'];Net.index2=function(id){if(Couch.n)return Couch.S.findIndex(s=>s.id===id)&3;return [this.me,...this.mates.keys()].sort().indexOf(id)&3};
const SKC={flare:'#ffe2b0',snuff:'#5f6f9a',candle:'#ffc070',tilt:'#b9a4ff',anvil:'#9a9aa8',float:'#b9a4ff',boot:'#d9b777',crumb:'#d9b777',ants:'#c98a5a',toll:'#9fe8ff',hush:'#8fb4bf',feedback:'#9fe8ff',star:'#ff9a4a',hole:'#8f7cff',orbit:'#9db4ff',pyre:'#ff7a2e',leash:'#ff6d95',ink:'#d9a94a',reflect:'#cfd8ff',wraith:'#8fd8ff',quake:'#b9a4ff',knives:'#fff0cf',storm:'#a8f0ff',nova:'#a9e4ff'};
function door(p){const[n,c,t]=doorOf(p.r),T=(s,y,f,q)=>{cx.font=f;cx.lineWidth=5;cx.strokeStyle='#000';cx.fillStyle=q;cx.strokeText(s,p.x,y);cx.fillText(s,p.x,y)};
  T(n,p.y+38,'700 28px "Grenze Gotisch",serif',c);if(p.hd)T('Danger: harder level, two upgrades',p.y+58,'800 15px "Alegreya Sans"','#ff8a7a');else if(hypot(ME.x-p.x,ME.y-p.y)<150)T(t,p.y+58,'800 15px "Alegreya Sans"','#fff')}
function inkPath(p,c,a){if(p.length<2)return;cx.globalAlpha=a;cx.lineCap=cx.lineJoin='round';for(const[w,q]of[[26,'#d9a94a66'],[18,c]]){cx.strokeStyle=q;cx.lineWidth=w;cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(const i of p)cx.lineTo(i[0],i[1]);cx.stroke()}cx.globalAlpha=1}
function crackFx(f){const k=clamp(f.t/f.m*2);cx.globalAlpha=.75*k;cx.strokeStyle=f.c;cx.lineCap='round';for(let i=0;i<8;i++){let a=hash(f.s+i)*.6+i*TAU/8,x=f.x,y=f.y;for(let j=1;j<7;j++){cx.lineWidth=5.5-j*.8;cx.beginPath();cx.moveTo(x,y);a+=(hash(f.s+i*3+j)-.5)*1.2;x+=cos(a)*f.r/6;y+=sin(a)*f.r/6;cx.lineTo(x,y);cx.stroke()}}cx.globalAlpha=1}
function sigil(f){const k=f.t/f.m,r=f.r*(1.15-k*.35);cx.save();cx.translate(f.x,f.y);cx.rotate(G.t*2.2);cx.globalAlpha=k;cx.strokeStyle=f.c;cx.lineWidth=4;cx.beginPath();cx.arc(0,0,r,0,TAU);cx.stroke();cx.lineWidth=2;cx.beginPath();cx.arc(0,0,r*.8,0,TAU);for(let i=0;i<=5;i++){const a=i*2*TAU/5;cx[i?'lineTo':'moveTo'](cos(a)*r*.8,sin(a)*r*.8)}cx.stroke();cx.restore();gl(f.x,f.y,r*1.3,f.c,k*.4)}
// ---------- warnings: red is where it will hurt ----------
function zPath(z,x=1){cx.beginPath();switch(z.k){
  case'c':case'h':cx.arc(z.x,z.y,z.r*x,0,TAU);break;
  case'a':cx.moveTo(z.x,z.y);cx.arc(z.x,z.y,z.r*x,z.a-z.w/2,z.a+z.w/2);cx.closePath();break;
  case'o':cx.arc(z.x,z.y,1900,0,TAU);cx.arc(z.x,z.y,z.r,0,TAU,true);break;
  case'f':cx.rect(z.x,z.y,z.w,z.h);break;
  case'l':{const c=cos(z.a),s=sin(z.a),w=z.w*x;cx.moveTo(z.x-s*w,z.y+c*w);cx.lineTo(z.x+c*z.len-s*w,z.y+s*z.len+c*w);cx.lineTo(z.x+c*z.len+s*w,z.y+s*z.len-c*w);cx.lineTo(z.x+s*w,z.y-c*w);cx.closePath();break}
  case'b':for(let i=0;i<(z.n||1);i++){const a=z.a+i*TAU/(z.n||1),c=cos(a),s=sin(a),w=z.w*x;cx.moveTo(z.x-s*w,z.y+c*w);cx.lineTo(z.x+c*z.len-s*w,z.y+s*z.len+c*w);cx.lineTo(z.x+c*z.len+s*w,z.y+s*z.len-c*w);cx.lineTo(z.x+s*w,z.y-c*w);cx.closePath()}break;
  case'S':cx.rect(G.room.ins[0],G.room.ins[1],G.room.ins[2]-G.room.ins[0],G.room.ins[3]-G.room.ins[1]);for(const l of G.room.lamps)if(l.on){cx.moveTo(l.x+165,l.y);cx.arc(l.x,l.y,165,0,TAU,true)}break}}
function teleg(z,over){
  const k=clamp(1-z.t/z.m),bad=z.team;if(over&&!bad&&!z.fall)return;
  if(z.live||(z.life>0&&z.t<=0))return over?liveOver(z):liveUnder(z);
  if(z.k==='G'){if(!over){cx.strokeStyle='#b9a4ff';cx.lineWidth=4;for(let i=0;i<4;i++){const q=1-(G.t*.8+i/4)%1;cx.globalAlpha=(1-q)*.7;cx.beginPath();cx.arc(z.x,z.y,q*620,0,TAU);cx.stroke()}cx.globalAlpha=1}return}
  if(z.k==='h')return;
  if(z.k==='w'){if(over)return;const I=G.room.ins;cx.globalAlpha=.3+.25*sin(G.t*18);cx.fillStyle='#ffcf80';if(z.ax)cx.fillRect(I[0],z.p-26,I[2]-I[0],52);else cx.fillRect(z.p-26,I[1],52,I[3]-I[1]);cx.globalAlpha=1;return}
  if(z.k==='O'){if(!over)for(let i=0;i<z.n;i++){const a=z.a+i*TAU/z.n;cx.globalAlpha=.4;cx.fillStyle='#c01f24';cx.beginPath();cx.arc(z.x+cos(a)*z.r,z.y+sin(a)*z.r*.86,z.w*k,0,TAU);cx.fill()}cx.globalAlpha=1;return}
  if(!over){
    if(z.pen&&!z.warn){cx.globalAlpha=.8;cx.strokeStyle='#0c0a0c';cx.lineWidth=7;cx.beginPath();cx.moveTo(z.x,z.y);cx.lineTo(z.x+cos(z.a)*z.len*k,z.y+sin(z.a)*z.len*k);cx.stroke()}
    cx.globalAlpha=bad?(z.warn?.12:.17):.12;cx.fillStyle=bad?(z.col||'#c01f24'):'#e8b06a';zPath(z);cx.fill();
    if(z.k!=='S'&&z.k!=='o'&&z.k!=='b'){cx.globalAlpha=bad?.34:.2;if(z.k==='f'){cx.fillRect(z.x+z.w/2*(1-k),z.y+z.h/2*(1-k),z.w*k,z.h*k)}else{zPath(z,k);cx.fill()}}
    if(z.k==='S'){for(const l of G.room.lamps)if(l.on){cx.globalAlpha=.9;cx.strokeStyle='#ffe2a0';cx.lineWidth=5;cx.beginPath();cx.arc(l.x,l.y,165,0,TAU);cx.stroke()}}
    cx.globalAlpha=1;return}
  if(z.k!=='S'){if(bad){cx.globalAlpha=(has('sound')?.24:.1)*(z.warn?.6:1);cx.fillStyle='#d8262a';zPath(z,z.k==='f'||z.k==='o'?1:k);cx.fill()}cx.globalAlpha=bad?.9:.45;cx.strokeStyle=bad?'#ff5a4a':'#ffd9a0';cx.lineWidth=2.6;zPath(z);cx.stroke();cx.globalAlpha=1}
  if(z.rub&&k>.6){cx.globalAlpha=(k-.6)*1.6;cx.fillStyle='#e9e0cc';cx.fillRect(z.x,z.y,z.w,z.h);cx.globalAlpha=1}
}
function zoneUp(z){const k=clamp(1-z.t/z.m);if(z.live||(z.life>0&&z.t<=0))return;
  if(z.paw&&k>.65){const q=(k-.65)/.35;cx.globalAlpha=q;cx.fillStyle='#1a1416';const y=z.y-(1-q)*210,r=z.r*.5;cx.beginPath();cx.ellipse(z.x,y+r*.25,r*.75,r*.6,0,0,TAU);cx.fill();for(let i=0;i<4;i++){cx.beginPath();cx.arc(z.x+(i-1.5)*r*.52,y-r*(i%3?.62:.36),r*.27,0,TAU);cx.fill();cx.strokeStyle='#ffe9c9';cx.lineWidth=4;cx.beginPath();cx.moveTo(z.x+(i-1.5)*r*.52,y-r*(i%3?.8:.54));cx.lineTo(z.x+(i-1.5)*r*.6,y-r*(i%3?1.15:.88));cx.stroke()}cx.globalAlpha=1}
  if(z.eyes){cx.globalAlpha=min(1,k*2);for(const q of[-26,26]){gl(z.x+q,z.y-90,30,'#ffcf6a',.8);cx.fillStyle='#ffe9a0';cx.beginPath();cx.ellipse(z.x+q,z.y-90,13,9*(.4+.6*abs(sin(G.t*2))),0,0,TAU);cx.fill();cx.fillStyle='#000';cx.beginPath();cx.ellipse(z.x+q,z.y-90,3,9,0,0,TAU);cx.fill()}cx.globalAlpha=1}
  if(z.cocoon){const q=.5+k*.5;cx.fillStyle='#4a4358';cx.strokeStyle='#a89fc0';cx.lineWidth=2.5;cx.save();cx.translate(z.x,z.y-24);cx.rotate(sin(G.t*(6+k*16))*.08*(1+k));cx.scale(q,q);cx.beginPath();cx.ellipse(0,0,24,36,0,0,TAU);cx.fill();for(let i=-2;i<3;i++){cx.beginPath();cx.ellipse(0,i*13,23-abs(i)*4,5,.2,0,PI);cx.stroke()}cx.restore()}
}
function liveUnder(z){
  if(z.k==='h'){const q=min(1,z.life*2)*(z.ink?1:.9);cx.globalAlpha=q*(z.ink?.95:.6);cx.fillStyle=z.c||'#c01f24';cx.beginPath();for(let i=0;i<14;i++){const r=z.r*(.88+.14*sin(i*2.4+G.t*2+z.x));cx.lineTo(z.x+cos(i*TAU/14)*r,z.y+sin(i*TAU/14)*r*.9)}cx.fill();cx.globalAlpha=q*.6;cx.strokeStyle=z.ink?'#c2463a':'#e4d8ff';cx.lineWidth=1.8;cx.stroke();cx.globalAlpha=1}}
function liveOver(z){
  if(z.k==='b'){cx.globalAlpha=.32;cx.fillStyle=z.c||'#ff5a4a';zPath(z,1.7);cx.fill();cx.globalAlpha=.85;zPath(z,.85);cx.fill();cx.fillStyle='#fff';cx.globalAlpha=.8;zPath(z,.28+.08*sin(G.t*40));cx.fill();cx.globalCompositeOperation='source-over';cx.globalAlpha=1;}
}
function bullet(b){const a=atan2(b.vy,b.vx);cx.save();cx.translate(b.x,b.y);
  if(b.k==='wave'){cx.rotate(a);const r=b.r;cx.globalAlpha=min(1,b.life*4);for(let i=0;i<3;i++){cx.strokeStyle=i===2?'#fff':b.c;cx.globalAlpha=min(1,b.life*4)*(i===2?1:.45);cx.lineWidth=[20,11,3.5][i];cx.beginPath();cx.arc(-r*1.1-i*2,0,r*2,-1.05,1.05);cx.stroke()}for(let i=1;i<4;i++){cx.globalAlpha=.16;cx.lineWidth=8;cx.strokeStyle=b.c;cx.beginPath();cx.arc(-r*1.1-i*17,0,r*2,-.9,.9);cx.stroke()}}
  else if(b.k==='arrow'||b.k==='needle'){cx.rotate(a);const L=b.k==='arrow'?46:24,g=cx.createLinearGradient(-L*3,0,L*.4,0);g.addColorStop(0,b.c+'00');g.addColorStop(1,b.c);cx.fillStyle=g;const w=b.k==='arrow'?(b.crit?13:8):4;cx.beginPath();cx.moveTo(-L*3,0);cx.lineTo(0,-w);cx.lineTo(L*.5,0);cx.lineTo(0,w);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(-L*.8,0);cx.lineTo(L*.1,-w*.4);cx.lineTo(L*.55,0);cx.lineTo(L*.1,w*.4);cx.fill()}
  else if(b.k==='moth'){cx.rotate(a);const f=abs(sin(G.t*24+b.x));cx.fillStyle=b.c;cx.globalAlpha=.9;cx.beginPath();cx.moveTo(4,0);cx.lineTo(-8,-13*f-2);cx.lineTo(-3,0);cx.lineTo(-8,13*f+2);cx.fill();cx.globalAlpha=.5;cx.drawImage(glow(b.c),-20,-20,40,40)}
  else if(b.k==='skull'){for(let i=1;i<7;i++)cx.globalAlpha=.55-i*.08,cx.drawImage(glow(b.c),-cos(a)*i*15-24+i*2+sin(G.t*20+i)*4,-sin(a)*i*15-24+i*2,48-i*4,48-i*4);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;if(cos(a)<0)cx.scale(-1,1);cx.fillStyle='#e8f6ff';cx.beginPath();cx.arc(0,-3,14,0,TAU);cx.fill();cx.fillRect(-4,6,13,9);cx.fillStyle='#0a1a2a';for(const x of[-1,8]){cx.beginPath();cx.ellipse(x,-3,3.6,4.8,0,0,TAU);cx.fill()}for(let i=0;i<3;i++)cx.fillRect(-2+i*4,9,1.6,6)}
  else if(b.k==='knife'){cx.globalCompositeOperation='source-over';cx.rotate(a);cx.globalAlpha=.35;cx.fillStyle='#fff';cx.fillRect(-70,-2,60,4);cx.globalAlpha=1;cx.fillStyle='#dfe6ee';cx.beginPath();cx.moveTo(-6,-4);cx.lineTo(22,-3);cx.lineTo(32,3);cx.lineTo(-6,4);cx.fill();cx.fillStyle='#5a3522';cx.fillRect(-20,-3.5,14,7)}
  else if(b.k==='sword'){cx.rotate(a);const g=cx.createLinearGradient(-120,0,30,0);g.addColorStop(0,'#ffe9b000');g.addColorStop(1,'#ffe9b0');cx.fillStyle=g;cx.beginPath();cx.moveTo(-120,0);cx.lineTo(10,-9);cx.lineTo(52,0);cx.lineTo(10,9);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(-26,-3.5);cx.lineTo(38,-3);cx.lineTo(50,0);cx.lineTo(38,3);cx.lineTo(-26,3.5);cx.fill();cx.fillRect(-28,-12,5,24)}
  else if(b.k==='yarn'){cx.globalCompositeOperation='source-over';shadow(0,b.r,b.r,.4);cx.rotate(b.life*7);cx.fillStyle='#a02a24';cx.beginPath();cx.arc(0,0,b.r,0,TAU);cx.fill();cx.strokeStyle='#ff8a78';cx.lineWidth=2.5;for(let i=0;i<4;i++){cx.rotate(.8);cx.beginPath();cx.ellipse(0,0,b.r*.95,b.r*(.25+i*.16),0,0,TAU);cx.stroke()}}
  else if(b.k==='letter'){cx.globalCompositeOperation='source-over';cx.fillStyle='#120c0a';cx.beginPath();cx.arc(0,0,b.r+5,0,TAU);cx.fill();cx.strokeStyle='#ff6a4d';cx.lineWidth=2;cx.stroke();cx.fillStyle='#ffe9c0';cx.font='700 17px "Grenze Gotisch",serif';cx.textAlign='center';cx.fillText('isaude'[abs(floor(b.vx+b.vy))%6],0,6)}
  else if(b.k==='lantern'){cx.globalCompositeOperation='source-over';cx.rotate(G.t*16);const s=SP['h-lantern'];s&&cx.drawImage(s.c,-28,-34,56,68);cx.globalCompositeOperation='lighter';cx.globalAlpha=.7;cx.drawImage(glow('#ff9d4a'),-60,-60,120,120)}
  else{const r=b.r,L=b.k==='fire'?6:3;cx.globalAlpha=.5;for(let i=1;i<=L;i++){const q=r*(2-i*.2);cx.globalAlpha=.5-i*.07;cx.drawImage(glow(b.c),-cos(a)*i*r*.8-q+(b.k==='fire'?rnd(-3,3):0),-sin(a)*i*r*.8-q,q*2,q*2)}cx.globalAlpha=.8;cx.drawImage(glow(b.c),-r*2.6,-r*2.6,r*5.2,r*5.2);cx.globalAlpha=1;cx.fillStyle=b.team?'#ffe2d6':'#fff3cf';cx.beginPath();cx.arc(0,0,r*(b.team?.62:.5),0,TAU);cx.fill();if(b.team){cx.globalCompositeOperation='source-over';cx.strokeStyle='#8a1410';cx.lineWidth=2;cx.stroke()}}
  cx.restore()}
const FLATFX=/^(slash|thrust|blast|zhit)$/;
function ray3(f,h,w,q){const a=scr(f.x,f.y,f.g1??(f.g1=gzo(f.x,f.y,P.gz)+h)),b=scr(f.x2,f.y2,f.g2??(f.g2=gzo(f.x2,f.y2,P.gz)+h));cx.setTransform(1,0,0,1,0,0);cx.lineWidth=w*(a[2]+b[2])/2;cx.beginPath();cx.moveTo(a[0],a[1]);for(let i=1;i<q;i++)cx.lineTo(lerp(a[0],b[0],i/q)+rnd(-16,16)*DPR,lerp(a[1],b[1],i/q)+rnd(-16,16)*DPR);cx.lineTo(b[0],b[1]);cx.stroke()}
function fx(f){const k=f.t/f.m;if(f.x===undefined||/^(spike|ghost|crack|sigil|red|tipwarn)$/.test(f.k))return;if(f.k==='zhit'){if(/[SoO]/.test(f.z.k))return;flatAt(f.z.x,f.z.y,hz(f.z)+2)}else if(FLATFX.test(f.k))flatAt(f.x,f.y,(f.gz??=gzo(f.x,f.y,P.gz))+(f.k==='blast'?6:30));else if(f.k!=='mote')upAt(f.x,f.y,hz(f));cx.globalAlpha=k;
  if(f.k==='slash'){cx.save();cx.translate(f.x,f.y);if(f.w<=6)cx.rotate(f.a);const w=min(f.w,TAU)/2,d=f.f?-1:1,h=1-k;cx.scale(1,d);cx.globalAlpha=k*(f.c==='#7fe6d2'?.6:.26);const a0=-w+h*w*.8,a1=-w+min(1,h*2.6+.3)*w*2;cx.beginPath();cx.arc(0,0,f.r,a0,a1);cx.arc(f.r*.12,0,f.r*.6,a1,a0,true);cx.closePath();const g=cx.createRadialGradient(0,0,f.r*.45,0,0,f.r);g.addColorStop(0,f.c+'00');g.addColorStop(.72,f.c+'aa');g.addColorStop(.93,f.c);g.addColorStop(1,'#fff');cx.fillStyle=g;cx.fill();cx.strokeStyle='#fff';cx.lineWidth=3*k;cx.beginPath();cx.arc(0,0,f.r,max(a0,a1-1.1),a1);cx.stroke();cx.restore()}
  else if(f.k==='thrust'){cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);const w=(f.w||9)*1.1;cx.fillStyle=f.c;cx.globalAlpha=k*.5;cx.beginPath();cx.moveTo(10,-w*1.5*k);cx.lineTo(f.r*1.04,0);cx.lineTo(10,w*1.5*k);cx.fill();cx.globalAlpha=k;cx.beginPath();cx.moveTo(25,-w*.7*k);cx.lineTo(f.r,0);cx.lineTo(25,w*.7*k);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(40,-w*.25*k);cx.lineTo(f.r,0);cx.lineTo(40,w*.25*k);cx.fill();cx.restore()}
  else if(f.k==='blast'){const u=1-k,r=f.r*(.5+.5*ease(min(1,u*1.6)));cx.globalAlpha=k*.24;cx.drawImage(glow(f.c),f.x-r*1.15,f.y-r*1.15,r*2.3,r*2.3);if(k>.78){cx.globalAlpha=(k-.78)*(f.r>90?1:1.8);cx.drawImage(glow('#ffffff'),f.x-r*.5,f.y-r*.5,r,r)}const g=cx.createRadialGradient(f.x,f.y,r*.8,f.x,f.y,r*1.04),s=f.x*.7+f.y,h=f.c.length===4?f.c.replace(/\w/g,'$&$&'):f.c;g.addColorStop(0,h+'00');g.addColorStop(.5,h+'22');g.addColorStop(.85,h+'cc');g.addColorStop(1,h+'00');cx.globalAlpha=k*.8;cx.fillStyle=g;cx.beginPath();cx.arc(f.x,f.y,r*1.04,0,TAU);cx.fill();if(f.r>60){cx.lineCap='round';const n=min(60,round(f.r/2.6));for(const[c,w,a]of[[f.c,5,.55],['#fff',1.8,.9]]){cx.strokeStyle=c;cx.lineWidth=w*(.4+k);cx.globalAlpha=k*a;cx.beginPath();for(let i=0;i<n;i++){const a=(i+hash(s+i))/n*TAU,v=hash(s*2+i),l=r*(.3+.95*v),q=l*(.08+.3*hash(s*3+i)*v)*k;cx.moveTo(f.x+cos(a)*l,f.y+sin(a)*l);cx.lineTo(f.x+cos(a)*(l-q),f.y+sin(a)*(l-q))}cx.stroke()}}}
  else if(f.k==='beam'){cx.lineCap='round';for(const[a,w,c]of[[.35,4,f.c],[.8,1.8,f.c],[1,.7,'#fff']]){cx.globalAlpha=k*a;cx.strokeStyle=c;ray3(f,32,f.w*w,1)}upAt(f.x2,f.y2,f.g2);gl(f.x2,f.y2,f.w*5,f.c,k)}
  else if(f.k==='arc'){cx.lineCap='round';for(const[w,c]of[[9,f.c+'55'],[3,'#fff']]){cx.strokeStyle=c;ray3(f,40,w,6)}}
  else if(f.k==='chain'){cx.lineCap='round';cx.strokeStyle='#000';ray3(f,40,9,1);cx.strokeStyle=f.c;cx.setLineDash([10*DPR,6*DPR]);ray3(f,40,6,1);cx.setLineDash([])}
  else if(f.k==='bolt'){cx.lineCap='round';const p=[];let x=f.x+(hash(f.s)-.5)*150;for(let i=0;i<=9;i++)p.push([lerp(x,f.x,i/9)+(i&&i<9?(hash(f.s+i+floor(G.t*30))-.5)*56:0),f.y-(1-i/9)*760]);for(const[w,c]of[[30,f.c+'44'],[12,f.c],[4,'#fff']]){cx.strokeStyle=c;cx.lineWidth=w*k;cx.beginPath();p.forEach((q,i)=>cx[i?'lineTo':'moveTo'](q[0],q[1]));cx.stroke()}gl(f.x,f.y,120,f.c,k)}
  else if(f.k==='spark'){cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);cx.fillStyle=f.c;for(let i=0;i<5;i++){const a=(hash(f.x+i*7)-.5)*1.5,l=f.r*(.5+hash(f.y+i*3)*.7)*(1.25-k*.5);cx.beginPath();cx.moveTo(cos(a-.12)*8,sin(a-.12)*8);cx.lineTo(cos(a)*l,sin(a)*l);cx.lineTo(cos(a+.12)*8,sin(a+.12)*8);cx.fill()}cx.restore();gl(f.x,f.y,f.r*.4,'#ffffff',k*.5)}
  else if(f.k==='cut'){cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);cx.fillStyle=f.c;const w=17*k;cx.beginPath();cx.moveTo(-f.r,0);cx.lineTo(0,-w);cx.lineTo(f.r,0);cx.lineTo(0,w);cx.fill();cx.restore()}
  else if(f.k==='mote'){const u=1-k,p=scr(lerp(f.x,ME.x,u*u),lerp(f.y,ME.y,u*u),lerp(f.gz??=gzo(f.x,f.y,P.gz),ME.gz||0,u*u)+44+sin(u*PI)*40);cx.setTransform(1,0,0,1,0,0);gl(p[0],p[1],13*p[2],f.c,.9);gl(p[0],p[1],5*p[2],'#ffffff',1)}
  else if(f.k==='zhit'){cx.fillStyle=f.z.c||'#ff5a4a';cx.globalAlpha=k*.55;if(f.z.k==='S'){cx.fillStyle='#05060c';cx.globalAlpha=k}zPath(f.z);cx.fill()}}
