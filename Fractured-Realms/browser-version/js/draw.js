'use strict';
const lc=document.createElement('canvas'),lx=lc.getContext('2d');let DPR=1;
function resize(){DPR=min(devicePixelRatio||1,1.5);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;lc.width=innerWidth/4|0;lc.height=innerHeight/4|0}
addEventListener('resize',resize);resize();
const ceil=Math.ceil,tan_=Math.tan;
const lit2=(x,y,r,c,a=1)=>{lx.globalAlpha=a;lx.drawImage(glow(c),x-r,y-r,r*2,r*2)};
function spr(n,x,y,h,o={}){ // feet at x,y
  const s=SP[n];if(!s)return;const k=h/s.h*(o.sc||1),w=s.w*k,H=s.h*k;cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.scale((o.fl?-1:1)*(o.sx||1),o.sy||1);if(o.a!==undefined)cx.globalAlpha=o.a;
  cx.drawImage(s.c,-w/2,-H,w,H);if(o.hit>0){cx.globalAlpha=min(o.big?.22:.5,o.hit*6);cx.drawImage(s.f,-w/2,-H,w,H)}cx.restore()}
const shadow=(x,y,r,a=.45)=>{cx.globalAlpha=a;cx.fillStyle='#000';cx.beginPath();cx.ellipse(x,y,r,r*.42,0,0,TAU);cx.fill();cx.globalAlpha=1};
// wind-up and strike pictures, and how big each is next to the standing one
const POSE={moth:[.97,.83],lampeater:[.9,.88],wickless:[.92,.8],soot:[1,.88],goat:[1.07,.93],imp:[.98,.92],chandelier:[1,1],bob:[1,1],ant:[1.1,.83],spider:[.9,.82],wasp:[.88,.75],cat:[.75,.8],bat:[.8,.86],listener:[.92,.92],choir:[.98,.96],metronome:[1,1],jelly:[1,.92],hound:[.96,1],gazer:[.85,.95],orrery:[1,1.02],snuffer:[1.02,.9],draft:[.97,.88]};
function drawEnemy(e){
  if(e.hidn)return;if(e.big>1&&e.k==='broke'||e.k==='broke'){const c=(Net.client&&[...Net.mates.values()].find(m=>m.host)||{}).cls||run.cls,q=e.pup||(e.pup={t:0,gait:0,ph:0});Object.assign(q,{x:e.x,y:e.y,z:e.z||0,vx:e.vx+(e.lg?e.lg.vx*.3:0),vy:e.vy+(e.lg?e.lg.vy*.3:0),a:e.face,fl:e.fl>.075?.1:0,t:G.t,dt:e.dodge>G.t?.1:0,dx:cos(e.face)});
    const u=G.t-(e.sw||-9);q.atk=u<.5?{w:'maul',i:0,t:u,d:.5,big:1}:e.s==='wind'?{w:'maul',i:0,t:.02,d:.5,big:1}:null;cx.save();cx.translate(e.x,e.y);cx.scale(1.25,1.25);cx.translate(-e.x,-e.y);if(e.crk>0)gl(e.x,e.y-50,95,'#cfe3ff',.5);gl(e.x,e.y-50,80,'#8a1420',.5);hero(q,c,'maul',{dark:1,a:e.dead?max(0,1-e.dt/.3):undefined});cx.restore();return}
  if(e.born>0){const k=1-e.born/.75;cx.globalAlpha=.8*k;cx.strokeStyle='#c8b8ff';cx.lineWidth=2.5;for(let i=0;i<6;i++){const a=e.ph+i*TAU/6;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+cos(a+.2)*e.r*k,e.y+sin(a+.2)*e.r*.5*k);cx.lineTo(e.x+cos(a)*e.r*2*k,e.y+sin(a)*e.r*k);cx.stroke()}cx.globalAlpha=1;return}
  let y=e.y-(e.z||0),h=e.h,o={fl:cos(e.face)<0,hit:e.fl,big:e.big},mv=hypot(e.vx,e.vy)>12;
  if(e.dead){o.a=1-e.dt/.3;o.sy=1-e.dt;o.sx=1+e.dt*1.4;spr(e.k,e.x,y,h,o);return}
  if(e.fly)y-=16+sin(G.t*5+e.ph)*6;if(e.float>0){y-=36+sin(G.t*4+e.ph)*6;o.rot=sin(G.t*2+e.ph)*.35}
  else if(mv&&!e.fly)o.rot=clamp(e.vx/900,-.08,.08);
  if(e.fly){o.sy=1+sin(G.t*(e.k==='wasp'?42:17)+e.ph)*.07}
  if(e.s==='wind'){const k=1-e.st/e.wt;o.sx=1+.13*k;o.sy=1-.13*k;o.rot=(o.rot||0)+rnd(-.03,.03)}
  if(e.lg){o.sx=1.18;o.sy=.88}if(e.k==='bob')o.rot=sin(G.t*2.2)*.22;
  if(!e.fake)shadow(e.x,e.y,e.r*1.15,e.z||e.fly?.28:.45);if(e.ax)gl(e.x,y-h*.4,h*.7,AX[e.ax].c,.3+.08*sin(G.t*5));if(e.arm>0)gl(e.x,y-h*.45,h*.62,'#ffc35a',.34+.08*sin(G.t*5));
  if(e.crk>0){gl(e.x,y-h*.45,h*.75,'#cfe3ff',.45+.25*sin(G.t*14));o.rot=(o.rot||0)+sin(G.t*30)*.03}
  if(e.stun>0&&e.crk<=0)o.rot=(o.rot||0)+sin(G.t*20)*.05;
  let nm=e.k==='copy'?'draft':e.k;if(e.fake)o.a=.9;const ps=e.s==='wind'?0:e.lg||e.hop||e.pz>G.t?1:-1;if(ps>=0&&e.crk<=0&&e.stun<=0&&POSE[nm]){o.sc=POSE[nm][ps];if(ps){o.sx=o.sy=1}spr(nm+(ps?'-s':'-w'),e.x,y,h,o)}else if(!e.fly&&!e.float&&!/bob|orrery|metronome|chandelier/.test(e.k)&&!e.hop){const v=hypot(e.vx,e.vy)+(e.lg?500:0);e.gt=lerp(e.gt||0,min(1,v/70),.2);e.gp=(e.gp||e.ph)+min(v,300)*.0011*(60/h+.45);walkSpr(nm,e.x,y,h,o,e.gp,e.gt)}else spr(nm,e.x,y,h,o);
  if(e.cold>0){cx.globalCompositeOperation='lighter';gl(e.x,y-h*.4,h*.55,'#3b7fb0',.13*e.cold);cx.globalCompositeOperation='source-over'}
  if(e.crk>0){cx.strokeStyle='#f0f6ff';cx.lineWidth=2.4;cx.beginPath();for(let i=0;i<4;i++){const a=e.ph+i*1.6;cx.moveTo(e.x,y-h*.5);cx.lineTo(e.x+cos(a)*h*.16,y-h*.5+sin(a)*h*.18);cx.lineTo(e.x+cos(a+.4)*h*.32,y-h*.5+sin(a+.4)*h*.34)}cx.stroke()}
  if(e.stk)for(let i=0;i<e.stk;i++){const a=hash(i*7.3)*TAU,q=hash(i*3.1);cx.strokeStyle='#ff8fb8';cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x+cos(a)*8*q,y-h*.4+sin(a)*14*q);cx.lineTo(e.x+cos(a)*26,y-h*.4+sin(a)*30);cx.stroke()}
}
function overEnemy(e){if(e.dead||e.born>0||e.big)return;const vis=has('sound')||has('shadow')||B('c4')?seen(e):1;if(vis<.25)return;
  if(e.ax){cx.globalAlpha=vis;cx.font='800 14px "Alegreya Sans"';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=AX[e.ax].c;const y=e.y-e.h-(e.fly?40:24);cx.strokeText(AX[e.ax].n,e.x,y);cx.fillText(AX[e.ax].n,e.x,y);cx.globalAlpha=1}
  if(e.arm>0){const w=e.r*2.2,y=e.y-e.h-(e.fly?33:17);cx.globalAlpha=vis;cx.fillStyle='#000a';cx.fillRect(e.x-w/2-1,y-1,w+2,6);cx.fillStyle='#ffc35a';cx.fillRect(e.x-w/2,y,w*e.arm/(e.mha||e.arm),4);cx.globalAlpha=1}
  if(e.hp<e.mh){const w=e.r*2.2,y=e.y-e.h-(e.fly?26:10);cx.globalAlpha=vis;cx.fillStyle='#000a';cx.fillRect(e.x-w/2-1,y-1,w+2,6);cx.fillStyle=e.crk>0?'#dfeaff':'#b3342f';cx.fillRect(e.x-w/2,y,w*max(0,e.hp/e.mh),4);cx.globalAlpha=1}
  }
const seen=e=>{if(run.cls==='bellringer')return 1;if(has('sound')){let v=hypot(e.x-P.x,e.y-P.y)<150?1:0;for(const p of G.pulses)v=max(v,1-abs(hypot(e.x-p.x,e.y-p.y)-p.r)/110);if(e.fl>0||e.crk>0)v=1;e.rv=max(e.rv-.012,v);return e.rv}return lit(e.x,e.y)?1:.0};
function draw(){
  const R=G.room,c=G.cam,W=cv.width,H=cv.height,s=c.s*DPR;cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#040407';cx.fillRect(0,0,W,H);if(!R)return;
  const sx=(rnd(-1,1)*G.shake),sy=(rnd(-1,1)*G.shake);
  const T=(x,S,w,h)=>{x.setTransform(1,0,0,1,0,0);x.translate(w/2,h/2);x.rotate(c.a);x.scale(S,S);x.translate(-c.x+sx,-c.y+sy)};
  T(cx,s,W,H);
  const f=IMG['f-'+(R.id==='self'?'boss':R.id)];if(R.id==='self'){cx.filter='none'}for(let i=0;i*1920<R.w;i++){cx.save();cx.translate(i*1920+(i%2?1920:0),0);cx.scale(i%2?-1:1,1);if(f.width)cx.drawImage(f,0,0,1920,1081);cx.restore()}
  if(R.id==='tilted'||R.tilty){const g=G.grav;if(g){const a=atan2(g.y,g.x);cx.save();cx.translate(R.w/2,R.h/2);cx.rotate(a);cx.globalAlpha=.75;cx.fillStyle='#e9d6ff';const o=(G.t*60)%40;for(let i=0;i<3;i++){const x=i*40-60+o;cx.globalAlpha=.7*sin(clamp((x+60)/160)*PI);cx.beginPath();cx.moveTo(x+30,0);cx.lineTo(x,-28);cx.lineTo(x+10,0);cx.lineTo(x,28);cx.fill()}cx.restore()}}
  if(R.dc){cx.globalAlpha=1;cx.drawImage(R.dc,0,0,R.w,R.h)}
  for(const t of R.traps){const u=trapUp(t);spr('spikes',t.x,t.y+34,74);if(u){const h=u>0?30:7;for(let i=0;i<4;i++)for(let k=0;k<3;k++){const x=t.x-36+i*24+(k-1)*3,y=t.y-14+k*15;cx.fillStyle='#8f959e';cx.beginPath();cx.moveTo(x-4,y);cx.lineTo(x,y-h);cx.lineTo(x+4,y);cx.fill();cx.fillStyle='#e9eef5';cx.beginPath();cx.moveTo(x-4,y);cx.lineTo(x,y-h);cx.lineTo(x-1,y);cx.fill()}}}
  // floor marks
  for(const a of G.al){
    if(a.k==='ink'||0)inkPath(a.pts,a.hot?'#ff7a2e':'#08070a',min(1,a.t));
    if(a.k==='fire'){cx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const q=(G.t*1.7+i*.25+hash(a.x))%1;gl(a.x+sin(G.t*6+i*2+a.x)*11,a.y-q*34,(24*(1-q)+7)*min(1,a.t*2),'#ff7a2e',.75*(1-q))}cx.globalCompositeOperation='source-over'}
    if(a.k==='pin'){cx.strokeStyle='#ff8fb8';cx.lineWidth=2.5;cx.globalAlpha=min(1,a.t);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(a.x+5,a.y-20);cx.stroke();cx.globalAlpha=1}
    if(a.k==='wax'){cx.globalAlpha=min(.5,a.t);cx.fillStyle='#c9a86a';cx.beginPath();cx.ellipse(a.x,a.y,46,24,0,0,TAU);cx.fill();cx.globalAlpha=1}
    if(a.k==='well'){cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){cx.strokeStyle='#9a82d8';cx.lineWidth=4;cx.globalAlpha=.6;cx.beginPath();cx.ellipse(a.x,a.y,(a.t*300+i*80)%260,((a.t*300+i*80)%260)*.8,0,0,TAU);cx.stroke()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    if(a.k==='crumb'){for(let i=0;i<9;i++){cx.fillStyle='#d9b777';cx.beginPath();cx.arc(a.x+cos(i*2.4)*i*6,a.y+sin(i*2.4)*i*4,4+hash(i)*4,0,TAU);cx.fill()}}
  }
  for(const a of G.al){if(a.k==='hole'){const r=min(1,(3-a.t)*4)*min(1,a.t*3);cx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const q=(G.t*.9+i/5)%1;cx.strokeStyle=i%2?'#8f7cff':'#ffb070';cx.globalAlpha=q*.75*r;cx.lineWidth=7*q+1;cx.beginPath();cx.ellipse(a.x,a.y,(1-q)*250*r+20,((1-q)*250*r+20)*.72,G.t*2+i,0,4.6);cx.stroke()}cx.globalCompositeOperation='source-over';gl(a.x,a.y,95*r,'#7a5cff',.9);cx.globalAlpha=1;cx.fillStyle='#000';cx.beginPath();cx.arc(a.x,a.y,34*r,0,TAU);cx.fill();cx.strokeStyle='#ffd9a8';cx.lineWidth=3.5;cx.beginPath();cx.ellipse(a.x,a.y,50*r,15*r,-.35+sin(G.t)*.1,0,TAU);cx.stroke()}}
  for(const f of G.fx){if(f.k==='crack')crackFx(f);if(f.k==='sigil')sigil(f);if(f.k==='nova'){const k=1-f.t/f.m,r=f.r*min(1,k*2.4);cx.globalAlpha=.5*(f.t/f.m);cx.fillStyle='#bfe9ff';cx.beginPath();for(let i=0;i<48;i++){const q=r*(.8+.2*hash(i*3.7));cx.lineTo(f.x+cos(i*TAU/48)*q,f.y+sin(i*TAU/48)*q)}cx.fill()}}cx.globalAlpha=1;
  if(P.ink)inkPath(P.ink.pts,'#08070a',1);
  for(const z of G.zn)teleg(z);
  if(R.exit&&!R.done){gl(R.exit.x,R.exit.y,150,'#7f8cff',.5)}
  // things that stand up, back to front
  const L=[];for(const o of R.obs)L.push([o.y,()=>{shadow(o.x,o.y+4,o.r*1.25,.5);spr(o.k,o.x,o.y+o.r*.55,o.h);if(o.k==='barrel')gl(o.x+6,o.y-18,24,'#ff8a2e',.3+.12*sin(G.t*6+o.x))}]);
  for(const l of R.lamps)L.push([l.y,()=>{shadow(l.x,l.y,30,.5);spr('brazier',l.x,l.y+8,104);if(l.on){cx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const q=(G.t*1.6+i*.25)%1;gl(l.x+sin(G.t*7+i*2)*7,l.y-88-q*44,30*(1-q)+8,'#ff8a2e',.8*(1-q))}cx.globalCompositeOperation='source-over'}}]);
  for(const w of R.weights)L.push([w.y,()=>{shadow(w.x,w.y+4,w.r*1.2,.5);cx.save();cx.translate(w.x,w.y-20);cx.rotate((w.a||0)%TAU);cx.translate(0,w.r+7);cx.translate(-w.x,-w.y);spr('weight',w.x,w.y,w.r*2.9);cx.restore();if(G.hint){gl(w.x,w.y-20,50,'#fff2c0',.3+.2*sin(G.t*6))}}]);
  for(const b of R.boxes)L.push([b.y,()=>{shadow(b.x,b.y,34,.5);spr('box',b.x,b.y+10,78,{a:b.on?1:.5})}]);
  for(const e of G.en)L.push([e.y,()=>drawEnemy(e)]);
  for(const a of G.al){if(a.k==='candle')L.push([a.y,()=>{shadow(a.x,a.y,16);spr('candle',a.x,a.y,104,{a:min(1,a.t)})}]);if(a.k==='ant')L.push([a.y,()=>{shadow(a.x,a.y,14);spr('ant',a.x,a.y,34,{fl:cos(a.a)<0})}]);if(a.k==='prism')L.push([a.y,()=>{shadow(a.x,a.y,18);spr('w-prism',a.x,a.y-10-sin(G.t*3)*4,70)}]);if(a.k==='ghost')L.push([a.y,()=>ghost(a.x,a.y,.55*min(1,a.t))])}
  for(const i of G.dr)L.push([i.y,()=>drop(i)]);
  if(G.portal){const p=G.portal;L.push([p.y-6,()=>{gl(p.x,p.y-60,150,'#7f8cff',.55+.15*sin(G.t*3));spr('portal',p.x,p.y+10,min(1,p.t*2)*170)}])}
  for(const p of G.doors)L.push([p.y,()=>door(p)]);
  if(R.exit&&!R.done)L.push([R.exit.y,()=>spr('portal',R.exit.x,R.exit.y+10,150,{a:.75})]);
  if(P.twin>0)L.push([P.y,()=>{const t=P.pup||(P.pup={});Object.assign(t,{x:P.tx,y:P.y,vx:-P.vx,vy:P.vy,a:PI-P.a,atk:P.atk?{...P.atk,a:PI-P.atk.a}:null,t:P.t,dt:P.dt,dx:-P.dx});hero(t,run.cls,run.w,{a:.55,noShadow:1})}]);
  for(const p of [ME,...Net.list().map(m=>m.P)]){const m=p===ME?null:Net.list().find(m=>m.P===p),c=m?m.cls:run.cls,w=m?m.run.w:run.w;L.push([p.y,()=>{if(m){cx.strokeStyle=MATE[Net.index2(m.id)];cx.globalAlpha=.8;cx.lineWidth=2.5;cx.beginPath();cx.ellipse(p.x,p.y,27,12,0,0,TAU);cx.stroke();cx.globalAlpha=1}hero(p,c,w,{a:p.snuff>0?.45:p.inv>0&&!p.dt>0&&sin(G.t*40)>.3?.72:undefined});if(p.down){cx.strokeStyle='#ffb469';cx.lineWidth=6;cx.globalAlpha=.35;cx.beginPath();cx.arc(p.x,p.y,42,0,TAU);cx.stroke();cx.globalAlpha=1;cx.beginPath();cx.arc(p.x,p.y,42,-PI/2,-PI/2+(p.rv||0)*TAU);cx.stroke()}}])}
  for(const f of G.fx)if(f.k==='spike')L.push([f.y,()=>spike(f)]);
  for(const a of G.al)if(a.k==='orbit')for(let i=0;i<3;i++){const x=a.x+cos(a.a+i*TAU/3)*112,y=a.y+sin(a.a+i*TAU/3)*92;L.push([y,()=>{shadow(x,y,16,.3);spr('meteor',x,y-16,38,{rot:0,a:min(1,a.t*2)})}])}
  L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  // light
  const dark=B('c4')?'#171a2a':RL[R.id].amb,k=lc.width/innerWidth;lx.setTransform(1,0,0,1,0,0);lx.globalAlpha=1;lx.globalCompositeOperation='source-over';lx.fillStyle=R.id==='boss'&&R.lamps.every(l=>!l.on)?'#30364a':G.zn.some(z=>z.k==='S')?'#22283a':dark;lx.fillRect(0,0,lc.width,lc.height);
  T(lx,c.s*k,lc.width,lc.height);lx.globalCompositeOperation='lighter';
  if(R.id==='sound'){lit2(P.x,P.y-20,170,'#8fb4bf',P.snuff>0?.35:.95);for(const p of G.pulses){const a=(1-p.r/p.m);for(const[w,q]of[[90,.12],[44,.3],[12,.7]]){lx.globalAlpha=a*q;lx.strokeStyle='#9fe8f5';lx.lineWidth=w;lx.beginPath();lx.arc(p.x,p.y,p.r,0,TAU);lx.stroke()}}
    for(const e of G.en)if(!e.dead&&e.born<=0&&seen(e)>.1)lit2(e.x,e.y-e.h*.4,e.h*.9,'#86c9d6',.75*seen(e));for(const b of R.boxes)lit2(b.x,b.y-20,b.on?70+b.p*120:40,'#e0b060',b.on?.6:.2);if(R.done)lit2(P.x,P.y,700,'#7fa8b0',.8)}
  else{const fk=1+sin(G.t*9)*.015+sin(G.t*23)*.01;if(P.snuff<=0){lit2(P.x,P.y-20,P.view*fk*1.45,'#ffc080',1);lit2(P.x,P.y-20,P.view*.85,'#ffe6bc',.8)}else lit2(P.x,P.y,140,'#5f6f9a',.6);if(R.id!=='shadow'&&!B('c4'))for(const e of G.en)if(!e.dead&&e.born<=0)lit2(e.x,e.y-e.h*.4,e.h*(e.big?.9:1.1),'#c9bda8',.42);if(R.done&&R.id==='shadow')lit2(R.w/2,R.h/2,900,'#8a90b0',.7)}
  if(P.snuff<=0)lit2(P.x,P.y-48,105,'#ffffff',.6);
  for(const m of Net.list())if(!m.P.down)lit2(m.P.x,m.P.y-20,(R.id==='sound'?170:m.P.view*1.3),'#ffc080',.9);
  for(const l of R.lamps)if(l.on)lit2(l.x,l.y-40,290+sin(G.t*8+l.x)*8,'#ff9a4a',.95);
  for(const a of G.al){if(a.k==='candle')lit2(a.x,a.y-60,240,'#ffc070',1);if(a.k==='flare')lit2(a.x,a.y,480,'#fff0d0',min(1,a.t));if(a.k==='prism')lit2(a.x,a.y-30,130,'#9fe8ff',.8)}
  for(const b of G.bl)lit2(b.x,b.y,b.k==='fire'?170:b.k==='skull'?130:70,b.c.length===7?b.c:'#ff8a5a',.7);for(const f of G.fx){if(f.k==='blast')lit2(f.x,f.y,f.r*1.7,f.c,f.t/f.m);if(f.k==='bolt')lit2(f.x,f.y-60,330,'#cfeaff',f.t/f.m*1.2>1?1:f.t/f.m);if(f.k==='nova')lit2(f.x,f.y,f.r*1.5,'#a9e4ff',f.t/f.m);if(f.k==='beam')lit2((f.x+f.x2)/2,(f.y+f.y2)/2,170,f.c,.35)}
  for(const i of G.dr)lit2(i.x,i.y-10,46,i.k==='word'?WORDS[i.w].c:i.k==='unl'?'#ffe9b0':'#ffb469',i.k==='unl'?1:.75);if(G.portal)lit2(G.portal.x,G.portal.y-40,260,'#8f9cff',.9);for(const p of G.doors)lit2(p.x,p.y-50,270,doorOf(p.r)[1],.95);for(const a of G.al)if(a.k==='fire')lit2(a.x,a.y-10,95,'#ff8a3c',.6);for(const o of R.obs)if(o.k==='barrel')lit2(o.x,o.y-20,80,'#ff9a4a',.5);if(R.exit&&!R.done)lit2(R.exit.x,R.exit.y-40,260,'#8f9cff',.7);
  for(const e of G.en)if(e.burn>0||e.k==='chandelier'||e.k==='lampeater'&&!has('shadow'))lit2(e.x,e.y-e.h*.5,110,'#ff9a4a',.6);
  cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='multiply';cx.globalAlpha=1;cx.drawImage(lc,0,0,W,H);cx.globalCompositeOperation='source-over';T(cx,s,W,H);
  // eyes in the dark
  if(R.id==='shadow'||B('c4'))for(const e of G.en)if(!e.dead&&e.born<=0&&!lit(e.x,e.y)){const y=e.y-e.h*.66-(e.fly?10:0),d=cos(e.face)<0?-1:1;cx.fillStyle='#e8efff';cx.globalAlpha=.85;for(const q of[2,11]){cx.beginPath();cx.ellipse(e.x+d*q*(e.big?2.4:1),y,3*(e.big?2:1),2*(e.big?2:1),0,0,TAU);cx.fill()}cx.globalAlpha=1}
  if(run.cls==='bellringer'&&!has('sound')&&(R.id==='shadow'))for(const e of G.en)if(!e.dead&&!lit(e.x,e.y)&&hypot(e.x-P.x,e.y-P.y)<620)gl(e.x,e.y-e.h*.4,e.h*.4,'#7fd0dd',.3);
  for(const z of G.zn)teleg(z,1);
  // glow
  cx.globalCompositeOperation='lighter';
  for(const r of G.rg){cx.strokeStyle=r.c;cx.globalAlpha=(1-r.r/r.m)*.8+.15;cx.lineWidth=r.w*.55;cx.beginPath();cx.arc(r.x,r.y,r.r,0,TAU);cx.stroke();cx.lineWidth=2.5;cx.globalAlpha=1;cx.stroke()}
  for(const p of[ME,...Net.list().map(m=>m.P)]){const m=Net.list().find(m=>m.P===p);trail(p,m?m.run.w:run.w)}for(const e of G.en)if(e.pup)trail(e.pup,'maul');
  for(const b of G.bl)bullet(b);
  for(const f of G.fx)fx(f);cx.globalAlpha=1;
  for(const p of G.pt)if(p.c!=='#111'){cx.globalAlpha=min(1,p.t*3);cx.fillStyle=p.c;cx.beginPath();cx.moveTo(p.x+cos(p.a)*p.r*1.6,p.y-p.z+sin(p.a)*p.r*1.6);cx.lineTo(p.x+cos(p.a+2.2)*p.r,p.y-p.z+sin(p.a+2.2)*p.r);cx.lineTo(p.x+cos(p.a+4)*p.r,p.y-p.z+sin(p.a+4)*p.r);cx.fill()}
  cx.globalAlpha=1;if(P.fb>0){cx.strokeStyle='#9fe8ff';cx.lineWidth=5;cx.beginPath();cx.arc(P.x,P.y-36,56+sin(G.t*20)*3,0,TAU);cx.stroke()}if(P.parry>0){cx.strokeStyle='#ffe0a0';cx.lineWidth=6;cx.beginPath();cx.arc(P.x,P.y-36,48,P.a-1.1,P.a+1.1);cx.stroke()}
  if(P.flow>=25){gl(P.x,P.y-38,60+rank()*10,'#e8a03a',.1*rank());for(let i=0;i<rank()*2;i++){const q=(G.t*.9+hash(i))%1;gl(P.x+sin(G.t*2+i*2.6)*22,P.y-q*95,5,'#ffcf80',(1-q)*.9)}}
  cx.globalCompositeOperation='source-over';
  if(P.twin>0){cx.strokeStyle='#cfd8ff66';cx.lineWidth=2;cx.beginPath();cx.moveTo(P.ax,R.ins[1]);cx.lineTo(P.ax,R.ins[3]);cx.stroke()}
  for(const e of G.en){overEnemy(e);if(e.leash&&!e.dead&&!e.leash.dead&&e.x<e.leash.x){cx.strokeStyle='#ff6d95';cx.lineWidth=3;cx.beginPath();cx.moveTo(e.x,e.y-30);cx.quadraticCurveTo((e.x+e.leash.x)/2,(e.y+e.leash.y)/2+20,e.leash.x,e.leash.y-30);cx.stroke()}}
  cx.textAlign='center';cx.lineJoin='round';for(const i of G.dr){const T=(t,y,c,f)=>{cx.font=f;cx.lineWidth=5;cx.strokeStyle='#000';cx.fillStyle=c;cx.strokeText(t,i.x,y);cx.fillText(t,i.x,y)},big='700 25px "Grenze Gotisch",serif',sm='800 16px "Alegreya Sans"',key=touch.on?'Tap Take':'F';
    if(i.k==='word'){T(i.w,i.y-20+sin(G.t*3)*4,WORDS[i.w].c,big);if(i.near)T(key+' to swap out '+run.words[0],i.y+6,'#fff',sm)}
    if(i.k==='wep'&&i.near){const q=[run.E,run.R].some(k=>k&&pairOf(i.w,k));T(WP[i.w].n,i.y-88,q?'#ffbe85':'#f3ecdc',big);T(key+(q?' to take it. Works with your ability':' to take it, '+WP[i.w].d+' a hit'),i.y+34,'#fff',sm)}
    if(i.k==='unl'){T(i.near?(i.wp?WP:SK)[i.id].n:'Shard',i.y-84,'#ffe9b0',big);if(i.near)T(key+(i.wp?' to unlock this weapon for every run':' to unlock this ability for every run'),i.y+34,'#fff',sm)}}
  for(const m of Net.list()){cx.font='800 15px "Alegreya Sans"';cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=MATE[Net.index2(m.id)];cx.strokeText(m.name,m.P.x,m.P.y-124);cx.fillText(m.name,m.P.x,m.P.y-124);const w=50,h=clamp(m.P.hp/m.P.mh);cx.fillStyle='#000b';cx.fillRect(m.P.x-w/2-1,m.P.y-119,w+2,6);cx.fillStyle='#f0883a';cx.fillRect(m.P.x-w/2,m.P.y-118,w*h,4)}
  for(const b of R.boxes)if(b.p>0&&b.on){cx.strokeStyle='#ffd98a';cx.lineWidth=7;cx.beginPath();cx.arc(b.x,b.y-26,52,-PI/2,-PI/2+b.p*TAU);cx.stroke()}
  cx.textAlign='center';cx.lineJoin='round';for(const t of G.tx){cx.globalAlpha=min(1,(.8-t.t)*4);cx.font=`700 ${t.z*(1+max(0,.12-t.t)*4)}px "Alegreya Sans",sans-serif`;cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=t.c;cx.strokeText(t.s,t.x,t.y-t.t*46);cx.fillText(t.s,t.x,t.y-t.t*46)}cx.globalAlpha=1;
  if(!touch.on&&inPlay()){cx.strokeStyle='#f3ecdc';cx.lineWidth=2/c.s;cx.globalAlpha=.8;cx.beginPath();cx.arc(aim.x,aim.y,9/c.s,0,TAU);cx.stroke();cx.fillStyle='#f3ecdc';cx.beginPath();cx.arc(aim.x,aim.y,2/c.s,0,TAU);cx.fill();cx.globalAlpha=1}
  // screen edge
  cx.setTransform(1,0,0,1,0,0);const v=cx.createRadialGradient(W/2,H/2,min(W,H)*.42,W/2,H/2,hypot(W,H)*.56);v.addColorStop(0,'#0000');v.addColorStop(1,P.hp/P.mh<.3?'#3a0508dd':'#000c');cx.fillStyle=v;cx.fillRect(0,0,W,H);
  for(const f of G.fx){if(f.k==='red'){cx.globalAlpha=f.t;cx.fillStyle='#8a1010';cx.fillRect(0,0,W,H)}if(f.k==='tipwarn'){cx.save();cx.translate(W/2,H/2);cx.rotate(f.a);cx.globalAlpha=.55+.4*sin(G.t*20);cx.fillStyle='#e9d6ff';const q=min(W,H)*.3;cx.beginPath();cx.moveTo(q+50*DPR,0);cx.lineTo(q,-46*DPR);cx.lineTo(q+14*DPR,0);cx.lineTo(q,46*DPR);cx.fill();cx.restore()}cx.globalAlpha=1}
  for(const f of G.fx)if(f.k==='bolt'&&f.t/f.m>.75){cx.globalAlpha=.06;cx.fillStyle='#dff4ff';cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  if(G.stop>0){cx.fillStyle='#4a78c022';cx.fillRect(0,0,W,H)}
  // point toward what matters when it is off screen
  let t=null;if(G.portal||G.doors[0])t=G.portal||G.doors[1];else if(R.exit)t=R.exit;else if(R.kind==='waves'||G.hint)t=(R.boxes.filter(b=>b.on)[0])||G.en.filter(e=>!e.dead&&e.born<=0).sort((a,b)=>hypot(a.x-P.x,a.y-P.y)-hypot(b.x-P.x,b.y-P.y))[0];
  if(t){const x=(t.x-c.x)*s,y=(t.y-c.y)*s;if(abs(x)>W/2-20||abs(y)>H/2-20){const a=atan2(y,x),k=min((W/2-46*DPR)/abs(cos(a)||.01),(H/2-46*DPR)/abs(sin(a)||.01));cx.save();cx.translate(W/2+cos(a)*k,H/2+sin(a)*k);cx.rotate(a);cx.fillStyle=R.done||t===R.exit?'#a9b4ff':'#d8604a';cx.globalAlpha=.85;cx.beginPath();cx.moveTo(16*DPR,0);cx.lineTo(-10*DPR,-11*DPR);cx.lineTo(-4*DPR,0);cx.lineTo(-10*DPR,11*DPR);cx.fill();cx.restore();cx.globalAlpha=1}}
}
const MATE=['#7fd0ff','#ffb469','#b7f08a','#e79aff'];Net.index2=function(id){return [this.me,...this.mates.keys()].sort().indexOf(id)&3};
const SKC={flare:'#ffe2b0',snuff:'#5f6f9a',candle:'#ffc070',tilt:'#b9a4ff',anvil:'#9a9aa8',float:'#b9a4ff',boot:'#d9b777',crumb:'#d9b777',ants:'#c98a5a',toll:'#9fe8ff',hush:'#8fb4bf',feedback:'#9fe8ff',star:'#ff9a4a',hole:'#8f7cff',orbit:'#9db4ff',pyre:'#ff7a2e',leash:'#ff6d95',ink:'#d9a94a',reflect:'#cfd8ff',wraith:'#8fd8ff',quake:'#b9a4ff',knives:'#fff0cf',storm:'#a8f0ff',nova:'#a9e4ff'};
function ghost(x,y,a,w,cls){const c=cls||run.cls,s=SP[c];cx.save();cx.globalCompositeOperation='lighter';if(s){const k=100/s.h;cx.globalAlpha=a*.5;cx.translate(x,y);if((cos(P.a)<0)!==!!w)cx.scale(-1,1);cx.drawImage(s.c,-s.w*k/2,-100,s.w*k,100);cx.globalAlpha=a*.3;cx.drawImage(s.f,-s.w*k/2,-100,s.w*k,100)}cx.restore();gl(x,y-40,60,'#4fd8c0',a*.35)}
function inkPath(p,c,a){if(p.length<2)return;cx.globalAlpha=a;cx.lineCap=cx.lineJoin='round';for(const[w,q]of[[26,'#d9a94a66'],[18,c]]){cx.strokeStyle=q;cx.lineWidth=w;cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(const i of p)cx.lineTo(i[0],i[1]);cx.stroke()}cx.globalAlpha=1}
function door(p){const[n,c,t,ic]=doorOf(p.r),k=min(1,p.t*2.2),near_=hypot(ME.x-p.x,ME.y-p.y)<150;gl(p.x,p.y-80,150*k,c,.4+.1*sin(G.t*3));spr('door',p.x,p.y+12,196*k);if(k<1)return;
  cx.globalCompositeOperation='lighter';gl(p.x,p.y-52,66,c,.85);gl(p.x,p.y-30,40,'#ffffff',.25);cx.globalCompositeOperation='source-over';if(ic)spr(ic,p.x,p.y-28+sin(G.t*2.4)*3,46);
  cx.textAlign='center';cx.lineJoin='round';const T=(s,y,f,q)=>{cx.font=f;cx.lineWidth=5;cx.strokeStyle='#000';cx.fillStyle=q;cx.strokeText(s,p.x,y);cx.fillText(s,p.x,y)};
  T(n,p.y+38,'700 28px "Grenze Gotisch",serif',c);if(p.hd)T('Danger: harder room, two upgrades',p.y+58,'800 15px "Alegreya Sans"','#ff8a7a');else if(near_)T(t,p.y+58,'800 15px "Alegreya Sans"','#fff')}
function drop(i){const b=sin(G.t*3+i.x)*4;
  if(i.k==='light')spr('jar',i.x,i.y+b,44);
  else if(i.k==='wep'){const s=SP['w-'+i.w],pr=[run.E,run.R].some(k=>k&&pairOf(i.w,k));shadow(i.x,i.y+6,34,.4);cx.globalCompositeOperation='lighter';gl(i.x,i.y-22,i.near?80:58,pr?'#ff9a4a':'#8f9cff',.55);const g=cx.createLinearGradient(0,i.y-190,0,i.y);g.addColorStop(0,'#0000');g.addColorStop(1,pr?'#ff9a4a66':'#8f9cff55');cx.fillStyle=g;cx.fillRect(i.x-15,i.y-190,30,190);cx.globalCompositeOperation='source-over';if(s){const k=74/max(s.w,s.h)*(i.near?1.12:1);cx.save();cx.translate(i.x,i.y-32+b);cx.rotate(sin(G.t*1.4+i.x)*.12);cx.drawImage(s.c,-s.w*k/2,-s.h*k/2,s.w*k,s.h*k);cx.restore()}}
  else if(i.k==='unl'){shadow(i.x,i.y+4,26,.4);cx.save();cx.translate(i.x,i.y-40+b);cx.globalCompositeOperation='lighter';gl(0,0,74+sin(G.t*4)*6,'#ffe2a0',.8);for(let k=0;k<8;k++){const a=G.t*.7+k*TAU/8;cx.globalAlpha=.32;cx.fillStyle='#ffe9b0';cx.beginPath();cx.moveTo(0,0);cx.lineTo(cos(a-.09)*88,sin(a-.09)*88);cx.lineTo(cos(a+.09)*88,sin(a+.09)*88);cx.fill()}cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.scale(cos(G.t*1.6)*.35+.75,1);for(const[P_,c]of[[[[0,-30],[15,-6],[0,0]],'#fff3cf'],[[[15,-6],[5,28],[0,0]],'#e0913a'],[[[5,28],[-13,8],[0,0]],'#a8541e'],[[[-13,8],[0,-30],[0,0]],'#ffc766']]){cx.fillStyle=c;cx.beginPath();P_.forEach(q=>cx.lineTo(q[0],q[1]));cx.fill()}cx.restore()}
  else shadow(i.x,i.y,30,.3)}
function crackFx(f){const k=clamp(f.t/f.m*2);cx.globalAlpha=.75*k;cx.strokeStyle=f.c;cx.lineCap='round';for(let i=0;i<8;i++){let a=hash(f.s+i)*.6+i*TAU/8,x=f.x,y=f.y;cx.lineWidth=5;cx.beginPath();cx.moveTo(x,y);for(let j=1;j<4;j++){a+=(hash(f.s+i*3+j)-.5)*1.1;x+=cos(a)*f.r/3;y+=sin(a)*f.r/3*.75;cx.lineTo(x,y)}cx.stroke()}cx.globalAlpha=1}
function sigil(f){const k=f.t/f.m,r=f.r*(1.15-k*.35);cx.save();cx.translate(f.x,f.y);cx.scale(1,.62);cx.rotate(G.t*2.2);cx.globalCompositeOperation='lighter';cx.globalAlpha=k;cx.strokeStyle=f.c;cx.lineWidth=4;cx.beginPath();cx.arc(0,0,r,0,TAU);cx.stroke();cx.lineWidth=2;cx.beginPath();cx.arc(0,0,r*.8,0,TAU);for(let i=0;i<=5;i++){const a=i*2*TAU/5;cx[i?'lineTo':'moveTo'](cos(a)*r*.8,sin(a)*r*.8)}cx.stroke();cx.restore();gl(f.x,f.y,r*1.3,f.c,k*.4)}
function spike(f){const k=1-f.t/f.m,g=min(1,k*7)*min(1,f.t/f.m*3.4),h=f.h*g;for(let i=0;i<4;i++){const x=f.x+(hash(f.s+i)-.5)*62,w=13+hash(f.s*2+i)*10,q=h*(.55+.45*hash(f.s*5+i)),l=(hash(f.s*3+i)-.5)*26;cx.fillStyle='#2a2536';cx.beginPath();cx.moveTo(x-w,f.y+6);cx.lineTo(x+l,f.y-q);cx.lineTo(x+w,f.y+6);cx.fill();cx.fillStyle='#8a78c0';cx.beginPath();cx.moveTo(x-w,f.y+6);cx.lineTo(x+l,f.y-q);cx.lineTo(x-w*.2,f.y+6);cx.fill()}}
// ---------- warnings: red is where it will hurt ----------
function zPath(z,x=1){cx.beginPath();switch(z.k){
  case'c':case'h':cx.arc(z.x,z.y,z.r*x,0,TAU);break;
  case'a':cx.moveTo(z.x,z.y);cx.arc(z.x,z.y,z.r*x,z.a-z.w/2,z.a+z.w/2);cx.closePath();break;
  case'o':cx.arc(z.x,z.y,1900,0,TAU);cx.arc(z.x,z.y,z.r,0,TAU,true);break;
  case'f':cx.rect(z.x,z.y,z.w,z.h);break;
  case'l':{const c=cos(z.a),s=sin(z.a),w=z.w*x;cx.moveTo(z.x-s*w,z.y+c*w);cx.lineTo(z.x+c*z.len-s*w,z.y+s*z.len+c*w);cx.lineTo(z.x+c*z.len+s*w,z.y+s*z.len-c*w);cx.lineTo(z.x+s*w,z.y-c*w);cx.closePath();break}
  case'b':for(let i=0;i<(z.n||1);i++){const a=z.a+i*TAU/(z.n||1),c=cos(a),s=sin(a),w=z.w*x;cx.moveTo(z.x-s*w,z.y+c*w);cx.lineTo(z.x+c*z.len-s*w,z.y+s*z.len+c*w);cx.lineTo(z.x+c*z.len+s*w,z.y+s*z.len-c*w);cx.lineTo(z.x+s*w,z.y-c*w);cx.closePath()}break;
  case'S':cx.rect(0,0,G.room.w,G.room.h);for(const l of G.room.lamps)if(l.on){cx.moveTo(l.x+165,l.y);cx.arc(l.x,l.y,165,0,TAU,true)}break}}
function teleg(z,over){
  const k=clamp(1-z.t/z.m),bad=z.team;if(over&&!bad&&!z.fall)return;
  if(z.live||(z.life>0&&z.t<=0))return over?liveOver(z):liveUnder(z);
  if(z.k==='G'){if(!over){cx.strokeStyle='#b9a4ff';cx.lineWidth=4;for(let i=0;i<4;i++){const q=1-(G.t*.8+i/4)%1;cx.globalAlpha=(1-q)*.7;cx.beginPath();cx.arc(z.x,z.y,q*620,0,TAU);cx.stroke()}cx.globalAlpha=1}return}
  if(z.k==='h')return;
  if(z.k==='w'){if(over)return;const I=G.room.ins;cx.globalAlpha=.3+.25*sin(G.t*18);cx.fillStyle='#ffcf80';if(z.ax)cx.fillRect(I[0],z.p-26,I[2]-I[0],52);else cx.fillRect(z.p-26,I[1],52,I[3]-I[1]);cx.globalAlpha=1;return}
  if(z.k==='O'){if(!over)for(let i=0;i<z.n;i++){const a=z.a+i*TAU/z.n;cx.globalAlpha=.4;cx.fillStyle='#c01f24';cx.beginPath();cx.arc(z.x+cos(a)*z.r,z.y+sin(a)*z.r*.86,z.w*k,0,TAU);cx.fill()}cx.globalAlpha=1;return}
  if(!over){
    if(z.pen&&!z.warn){cx.globalAlpha=.8;cx.strokeStyle='#0c0a0c';cx.lineWidth=7;cx.beginPath();cx.moveTo(z.x,z.y);cx.lineTo(z.x+cos(z.a)*z.len*k,z.y+sin(z.a)*z.len*k);cx.stroke()}
    cx.globalAlpha=bad?(z.warn?.2:.3):.2;cx.fillStyle=bad?(z.col||'#c01f24'):'#e8b06a';zPath(z);cx.fill();
    if(z.k!=='S'&&z.k!=='o'&&z.k!=='b'){cx.globalAlpha=bad?.38:.25;if(z.k==='f'){cx.fillRect(z.x+z.w/2*(1-k),z.y+z.h/2*(1-k),z.w*k,z.h*k)}else{zPath(z,k);cx.fill()}}
    if(z.k==='S'){for(const l of G.room.lamps)if(l.on){cx.globalAlpha=.9;cx.strokeStyle='#ffe2a0';cx.lineWidth=5;cx.beginPath();cx.arc(l.x,l.y,165,0,TAU);cx.stroke()}}
    cx.globalAlpha=1;return}
  if(z.k!=='S'){if(bad){cx.globalAlpha=(has('sound')?.24:.1)*(z.warn?.6:1);cx.fillStyle='#d8262a';zPath(z,z.k==='f'||z.k==='o'?1:k);cx.fill()}cx.globalAlpha=bad?.9:.45;cx.strokeStyle=bad?'#ff5a4a':'#ffd9a0';cx.lineWidth=2.6;zPath(z);cx.stroke();cx.globalAlpha=1}
  if(z.fall===3&&k>.45){const q=(k-.45)/.55;spr('boot',z.x+20,z.y+34-(1-q*q)*760,300)}
  if(z.fall===2)spr('weight',z.x,z.y+20-(1-k*k)*500,84);
  if(z.fall===1){const b=z.big?2:1,X=z.x-(1-k)*190*b,Y=z.y-(1-k)*560;cx.globalCompositeOperation='lighter';for(let i=1;i<7;i++)gl(X-i*13*b,Y-i*36*b,(46-i*5)*b,'#ff6a1e',.7-i*.09);cx.globalCompositeOperation='source-over';spr('meteor',X,Y+26*b,52*b);cx.globalCompositeOperation='lighter';gl(X,Y,52*b,'#ff7a2e',.6);cx.globalCompositeOperation='source-over'}
  if(z.paw&&k>.65){const q=(k-.65)/.35;cx.globalAlpha=q;cx.fillStyle='#1a1416';const y=z.y-(1-q)*210,r=z.r*.5;cx.beginPath();cx.ellipse(z.x,y+r*.25,r*.75,r*.6,0,0,TAU);cx.fill();for(let i=0;i<4;i++){cx.beginPath();cx.arc(z.x+(i-1.5)*r*.52,y-r*(i%3?.62:.36),r*.27,0,TAU);cx.fill();cx.strokeStyle='#ffe9c9';cx.lineWidth=4;cx.beginPath();cx.moveTo(z.x+(i-1.5)*r*.52,y-r*(i%3?.8:.54));cx.lineTo(z.x+(i-1.5)*r*.6,y-r*(i%3?1.15:.88));cx.stroke()}cx.globalAlpha=1}
  if(z.eyes){cx.globalAlpha=min(1,k*2);for(const q of[-26,26]){gl(z.x+q,z.y-90,30,'#ffcf6a',.8);cx.fillStyle='#ffe9a0';cx.beginPath();cx.ellipse(z.x+q,z.y-90,13,9*(.4+.6*abs(sin(G.t*2))),0,0,TAU);cx.fill();cx.fillStyle='#000';cx.beginPath();cx.ellipse(z.x+q,z.y-90,3,9,0,0,TAU);cx.fill()}cx.globalAlpha=1}
  if(z.cocoon){const q=.5+k*.5;cx.fillStyle='#4a4358';cx.strokeStyle='#a89fc0';cx.lineWidth=2.5;cx.save();cx.translate(z.x,z.y-24);cx.rotate(sin(G.t*(6+k*16))*.08*(1+k));cx.scale(q,q);cx.beginPath();cx.ellipse(0,0,24,36,0,0,TAU);cx.fill();for(let i=-2;i<3;i++){cx.beginPath();cx.ellipse(0,i*13,23-abs(i)*4,5,.2,0,PI);cx.stroke()}cx.restore()}
  if(z.swoop&&k>.8){const q=(k-.8)*5;spr('soot',z.x+cos(z.a)*z.len*q,z.y+sin(z.a)*z.len*q+60,190,{a:.8,sx:1.2})}
  if(z.rub&&k>.6){cx.globalAlpha=(k-.6)*1.6;cx.fillStyle='#e9e0cc';cx.fillRect(z.x,z.y,z.w,z.h);cx.globalAlpha=1}
}
function liveUnder(z){
  if(z.k==='h'){const q=min(1,z.life*2)*(z.ink?1:.9);cx.globalAlpha=q*(z.ink?.95:.6);cx.fillStyle=z.c||'#c01f24';cx.beginPath();for(let i=0;i<14;i++){const r=z.r*(.88+.14*sin(i*2.4+G.t*2+z.x));cx.lineTo(z.x+cos(i*TAU/14)*r,z.y+sin(i*TAU/14)*r*.9)}cx.fill();cx.globalAlpha=q*.6;cx.strokeStyle=z.ink?'#c2463a':'#e4d8ff';cx.lineWidth=1.8;cx.stroke();cx.globalAlpha=1}}
function liveOver(z){
  if(z.k==='b'){cx.globalCompositeOperation='lighter';cx.globalAlpha=.32;cx.fillStyle=z.c||'#ff5a4a';zPath(z,1.7);cx.fill();cx.globalAlpha=.85;zPath(z,.85);cx.fill();cx.fillStyle='#fff';cx.globalAlpha=.8;zPath(z,.28+.08*sin(G.t*40));cx.fill();cx.globalCompositeOperation='source-over';cx.globalAlpha=1;if(z.ball){const x=z.x+cos(z.a)*z.len*.8,y=z.y+sin(z.a)*z.len*.8;spr('bob',x,y+70,150)}}
  if(z.k==='O')for(let i=0;i<z.n;i++){const a=z.a+i*TAU/z.n,x=z.x+cos(a)*z.r,y=z.y+sin(a)*z.r*.86;gl(x,y,z.w*1.9,'#ff7a5a',.6);const s=SP.planet;if(s){const q=z.w*2.3/s.h;cx.drawImage(s.c,x-s.w*q/2,y-s.h*q/2,s.w*q,s.h*q)}}
  if(z.k==='w'){const I=G.room.ins,q=(a,b)=>{if(b<=a)return;const g=z.ax?cx.createLinearGradient(0,z.p-34,0,z.p+30):cx.createLinearGradient(z.p-34,0,z.p+34,0);g.addColorStop(0,'#8a5a22');g.addColorStop(.45,'#ffe6ae');g.addColorStop(1,'#a8702c');cx.fillStyle=g;cx.beginPath();const n=ceil((b-a)/38);if(z.ax){cx.moveTo(a,z.p+28);for(let i=0;i<=n;i++)cx.lineTo(a+(b-a)*i/n,z.p-38-13*abs(sin(i*1.9+G.t*3)));cx.lineTo(b,z.p+28)}else{cx.moveTo(z.p+28,a);for(let i=0;i<=n;i++)cx.lineTo(z.p-26-12*abs(sin(i*1.9+G.t*3)),a+(b-a)*i/n);cx.lineTo(z.p+28,b)}cx.fill()};const lo=I[z.ax?0:1],hi=I[z.ax?2:3];q(lo,z.g-z.gs);q(z.g+z.gs,hi)}}
function bullet(b){const a=atan2(b.vy,b.vx);cx.save();cx.translate(b.x,b.y);
  if(b.k==='wave'){cx.rotate(a);const r=b.r;cx.globalAlpha=min(1,b.life*4);for(let i=0;i<3;i++){cx.strokeStyle=i===2?'#fff':b.c;cx.globalAlpha=min(1,b.life*4)*(i===2?1:.45);cx.lineWidth=[20,11,3.5][i];cx.beginPath();cx.arc(-r*1.1-i*2,0,r*2,-1.05,1.05);cx.stroke()}for(let i=1;i<4;i++){cx.globalAlpha=.16;cx.lineWidth=8;cx.strokeStyle=b.c;cx.beginPath();cx.arc(-r*1.1-i*17,0,r*2,-.9,.9);cx.stroke()}}
  else if(b.k==='arrow'||b.k==='needle'){cx.rotate(a);const L=b.k==='arrow'?46:24,g=cx.createLinearGradient(-L*3,0,L*.4,0);g.addColorStop(0,b.c+'00');g.addColorStop(1,b.c);cx.fillStyle=g;const w=b.k==='arrow'?(b.crit?13:8):4;cx.beginPath();cx.moveTo(-L*3,0);cx.lineTo(0,-w);cx.lineTo(L*.5,0);cx.lineTo(0,w);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(-L*.8,0);cx.lineTo(L*.1,-w*.4);cx.lineTo(L*.55,0);cx.lineTo(L*.1,w*.4);cx.fill()}
  else if(b.k==='moth'){cx.rotate(a);const f=abs(sin(G.t*24+b.x));cx.fillStyle=b.c;cx.globalAlpha=.9;cx.beginPath();cx.moveTo(4,0);cx.lineTo(-8,-13*f-2);cx.lineTo(-3,0);cx.lineTo(-8,13*f+2);cx.fill();cx.globalAlpha=.5;cx.drawImage(glow(b.c),-20,-20,40,40)}
  else if(b.k==='skull'){for(let i=1;i<7;i++)cx.globalAlpha=.55-i*.08,cx.drawImage(glow(b.c),-cos(a)*i*15-24+i*2+sin(G.t*20+i)*4,-sin(a)*i*15-24+i*2,48-i*4,48-i*4);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;if(cos(a)<0)cx.scale(-1,1);cx.fillStyle='#e8f6ff';cx.beginPath();cx.arc(0,-3,14,0,TAU);cx.fill();cx.fillRect(-4,6,13,9);cx.fillStyle='#0a1a2a';for(const x of[-1,8]){cx.beginPath();cx.ellipse(x,-3,3.6,4.8,0,0,TAU);cx.fill()}for(let i=0;i<3;i++)cx.fillRect(-2+i*4,9,1.6,6)}
  else if(b.k==='knife'){cx.globalCompositeOperation='source-over';cx.rotate(a);cx.globalAlpha=.35;cx.fillStyle='#fff';cx.fillRect(-70,-2,60,4);cx.globalAlpha=1;cx.fillStyle='#dfe6ee';cx.beginPath();cx.moveTo(-6,-4);cx.lineTo(22,-3);cx.lineTo(32,3);cx.lineTo(-6,4);cx.fill();cx.fillStyle='#5a3522';cx.fillRect(-20,-3.5,14,7)}
  else if(b.k==='yarn'){cx.globalCompositeOperation='source-over';shadow(0,b.r,b.r,.4);cx.rotate(b.life*7);cx.fillStyle='#a02a24';cx.beginPath();cx.arc(0,0,b.r,0,TAU);cx.fill();cx.strokeStyle='#ff8a78';cx.lineWidth=2.5;for(let i=0;i<4;i++){cx.rotate(.8);cx.beginPath();cx.ellipse(0,0,b.r*.95,b.r*(.25+i*.16),0,0,TAU);cx.stroke()}}
  else if(b.k==='letter'){cx.globalCompositeOperation='source-over';cx.fillStyle='#120c0a';cx.beginPath();cx.arc(0,0,b.r+5,0,TAU);cx.fill();cx.strokeStyle='#ff6a4d';cx.lineWidth=2;cx.stroke();cx.fillStyle='#ffe9c0';cx.font='700 17px "Grenze Gotisch",serif';cx.textAlign='center';cx.fillText('isaude'[abs(floor(b.vx+b.vy))%6],0,6)}
  else if(b.k==='lantern'){cx.globalCompositeOperation='source-over';cx.rotate(G.t*16);const s=SP['h-lantern'];s&&cx.drawImage(s.c,-28,-34,56,68);cx.globalCompositeOperation='lighter';cx.globalAlpha=.7;cx.drawImage(glow('#ff9d4a'),-60,-60,120,120)}
  else{const r=b.r,L=b.k==='fire'?6:3;cx.globalAlpha=.5;for(let i=1;i<=L;i++){const q=r*(2-i*.2);cx.globalAlpha=.5-i*.07;cx.drawImage(glow(b.c),-cos(a)*i*r*.8-q+(b.k==='fire'?rnd(-3,3):0),-sin(a)*i*r*.8-q,q*2,q*2)}cx.globalAlpha=.8;cx.drawImage(glow(b.c),-r*2.6,-r*2.6,r*5.2,r*5.2);cx.globalAlpha=1;cx.fillStyle=b.team?'#ffe2d6':'#fff3cf';cx.beginPath();cx.arc(0,0,r*(b.team?.62:.5),0,TAU);cx.fill();if(b.team){cx.globalCompositeOperation='source-over';cx.strokeStyle='#8a1410';cx.lineWidth=2;cx.stroke()}}
  cx.restore()}
function fx(f){const k=f.t/f.m;cx.globalAlpha=k;
  if(f.k==='slash'){cx.save();cx.translate(f.x,f.y+12);if(f.w<=6)cx.rotate(f.a);const w=min(f.w,TAU)/2,d=f.f?-1:1,h=1-k;cx.scale(1,d);cx.globalAlpha=k*.6;const a0=-w+h*w*.8,a1=-w+min(1,h*2.6+.3)*w*2;cx.beginPath();cx.arc(0,0,f.r,a0,a1);cx.arc(f.r*.12,0,f.r*.6,a1,a0,true);cx.closePath();const g=cx.createRadialGradient(0,0,f.r*.45,0,0,f.r);g.addColorStop(0,f.c+'00');g.addColorStop(.72,f.c+'aa');g.addColorStop(.93,f.c);g.addColorStop(1,'#fff');cx.fillStyle=g;cx.fill();cx.strokeStyle='#fff';cx.lineWidth=4*k;cx.beginPath();cx.arc(0,0,f.r,max(a0,a1-1.1),a1);cx.stroke();cx.restore()}
  else if(f.k==='thrust'){cx.save();cx.translate(f.x,f.y+14);cx.rotate(f.a);const w=(f.w||9)*1.1;cx.fillStyle=f.c;cx.globalAlpha=k*.5;cx.beginPath();cx.moveTo(10,-w*1.5*k);cx.lineTo(f.r*1.04,0);cx.lineTo(10,w*1.5*k);cx.fill();cx.globalAlpha=k;cx.beginPath();cx.moveTo(25,-w*.7*k);cx.lineTo(f.r,0);cx.lineTo(25,w*.7*k);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(40,-w*.25*k);cx.lineTo(f.r,0);cx.lineTo(40,w*.25*k);cx.fill();cx.restore()}
  else if(f.k==='blast'){const u=1-k,r=f.r*(.5+.5*ease(min(1,u*1.6)));cx.globalAlpha=k*.55;cx.drawImage(glow(f.c),f.x-r*1.15,f.y-r*1.15,r*2.3,r*2.3);if(k>.78){cx.globalAlpha=(k-.78)*2.4;cx.drawImage(glow('#ffffff'),f.x-r*.5,f.y-r*.5,r,r)}cx.globalAlpha=k*.8;cx.strokeStyle=f.c;cx.lineWidth=15*k*k+1;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=4*k;cx.beginPath();cx.arc(f.x,f.y,r*.96,0,TAU);cx.stroke();if(f.r>60){cx.fillStyle=f.c;const n=10,s=f.x*.7+f.y;for(let i=0;i<n;i++){const a=hash(s+i)*TAU,l=r*(.7+.6*hash(s*2+i));cx.beginPath();cx.moveTo(f.x+cos(a-.07)*r*.3,f.y+sin(a-.07)*r*.3);cx.lineTo(f.x+cos(a)*l*1.12,f.y+sin(a)*l*1.12);cx.lineTo(f.x+cos(a+.07)*r*.3,f.y+sin(a+.07)*r*.3);cx.fill()}}}
  else if(f.k==='beam'){cx.lineCap='round';cx.strokeStyle=f.c;cx.globalAlpha=k*.35;cx.lineWidth=f.w*4;cx.beginPath();cx.moveTo(f.x,f.y);cx.lineTo(f.x2,f.y2);cx.stroke();cx.globalAlpha=k*.8;cx.lineWidth=f.w*1.8;cx.stroke();cx.globalAlpha=k;cx.lineWidth=f.w*.7;cx.strokeStyle='#fff';cx.stroke();gl(f.x2,f.y2,f.w*5,f.c,k)}
  else if(f.k==='arc'){cx.lineCap='round';const p=[];for(let i=1;i<6;i++)p.push([lerp(f.x,f.x2,i/6)+rnd(-16,16),lerp(f.y,f.y2,i/6)+rnd(-16,16)]);for(const[w,c]of[[9,f.c+'55'],[3,'#fff']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(f.x,f.y);p.forEach(q=>cx.lineTo(q[0],q[1]));cx.lineTo(f.x2,f.y2);cx.stroke()}}
  else if(f.k==='bolt'){cx.lineCap='round';const p=[];let x=f.x+(hash(f.s)-.5)*150;for(let i=0;i<=9;i++)p.push([lerp(x,f.x,i/9)+(i&&i<9?(hash(f.s+i+floor(G.t*30))-.5)*56:0),f.y-(1-i/9)*760]);for(const[w,c]of[[30,f.c+'44'],[12,f.c],[4,'#fff']]){cx.strokeStyle=c;cx.lineWidth=w*k;cx.beginPath();p.forEach((q,i)=>cx[i?'lineTo':'moveTo'](q[0],q[1]));cx.stroke()}gl(f.x,f.y,120,f.c,k)}
  else if(f.k==='spark'){cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);cx.fillStyle=f.c;for(let i=0;i<5;i++){const a=(hash(f.x+i*7)-.5)*1.5,l=f.r*(.5+hash(f.y+i*3)*.7)*(1.25-k*.5);cx.beginPath();cx.moveTo(cos(a-.12)*8,sin(a-.12)*8);cx.lineTo(cos(a)*l,sin(a)*l);cx.lineTo(cos(a+.12)*8,sin(a+.12)*8);cx.fill()}cx.restore();gl(f.x,f.y,f.r*.4,'#ffffff',k*.5)}
  else if(f.k==='cut'){cx.save();cx.translate(f.x,f.y);cx.rotate(f.a);cx.fillStyle=f.c;const w=17*k;cx.beginPath();cx.moveTo(-f.r,0);cx.lineTo(0,-w);cx.lineTo(f.r,0);cx.lineTo(0,w);cx.fill();cx.restore()}
  else if(f.k==='mote'){const u=1-k,x=lerp(f.x,ME.x,u*u),y=lerp(f.y,ME.y-45,u*u)-sin(u*PI)*36;gl(x,y,13,f.c,.9);gl(x,y,5,'#ffffff',1)}
  else if(f.k==='soul'){const s=SP[f.n==='copy'?'draft':f.n];if(s){const q=f.h/s.h,u=1-k,w=s.w*q,h=f.h,a=(hash(f.x)-.5)*.9;cx.globalCompositeOperation='source-over';for(const d of[-1,1]){cx.save();cx.translate(f.x+d*u*46,f.y-h*.5+(d>0?u*u*h*.5:u*u*h*.36-sin(u*PI)*26));cx.rotate(d*u*1.1);cx.beginPath();const y=tan_(a)*w;cx.moveTo(-w,-y);cx.lineTo(w,y);cx.lineTo(w,d*h*1.5);cx.lineTo(-w,d*h*1.5);cx.clip();if(f.fl)cx.scale(-1,1);cx.globalAlpha=min(1,k*2);cx.drawImage(s.c,-w/2,-h/2,w,h);if(k>.7){cx.globalAlpha=(k-.7)*2.6;cx.drawImage(s.f,-w/2,-h/2,w,h)}cx.restore()}cx.globalCompositeOperation='lighter'}}
  else if(f.k==='zhit'){cx.fillStyle=f.z.c||'#ff5a4a';cx.globalAlpha=k*.55;if(f.z.k==='S'){cx.fillStyle='#05060c';cx.globalAlpha=k}zPath(f.z);cx.fill()}
  else if(f.k==='ghost')ghost(f.x,f.y,k*.6,0,f.cls)}
