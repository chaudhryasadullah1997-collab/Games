'use strict';
const lc=document.createElement('canvas'),lx=lc.getContext('2d');let DPR=1;
function resize(){DPR=min(devicePixelRatio||1,1.5);cv.width=innerWidth*DPR;cv.height=innerHeight*DPR;lc.width=innerWidth/4|0;lc.height=innerHeight/4|0}
addEventListener('resize',resize);resize();
const lit2=(x,y,r,c,a=1)=>{lx.globalAlpha=a;lx.drawImage(glow(c),x-r,y-r,r*2,r*2)};
function spr(n,x,y,h,o={}){ // feet at x,y
  const s=SP[n];if(!s)return;const k=h/s.h*(o.sc||1),w=s.w*k,H=s.h*k;cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.scale((o.fl?-1:1)*(o.sx||1),o.sy||1);if(o.a!==undefined)cx.globalAlpha=o.a;
  cx.drawImage(s.c,-w/2,-H,w,H);if(o.hit>0){cx.globalAlpha=min(o.big?.22:.5,o.hit*6);cx.drawImage(s.f,-w/2,-H,w,H)}cx.restore()}
const shadow=(x,y,r,a=.45)=>{cx.globalAlpha=a;cx.fillStyle='#000';cx.beginPath();cx.ellipse(x,y,r,r*.42,0,0,TAU);cx.fill();cx.globalAlpha=1};
const WLEN={blade:86,cutters:62,maul:104,spear:122,chain:80,kiln:52,bow:84,needle:50,prism:50,pipe:88,bell:46,moth:46,staff:100};
function weapon(a,o={}){const w=run.w,s=SP['w-'+w];if(!s)return;const L=WLEN[w],k=L/hypot(s.w,s.h),sw=P.sw||0,up=/prism|bell|moth|kiln/.test(w),fl=cos(a)<0?-1:1;
  cx.save();const y=P.y-38,ch=P.ch||0,back=min(1,ch)*(w==='maul'?1.1:0);
  if(up){cx.translate(P.x+cos(a)*(30+sw*(w==='kiln'?26:8)),y+sin(a)*22);if(w==='bell')cx.rotate(sin(G.t*18)*sw*.6);cx.scale(fl,1);cx.drawImage(s.c,-s.w*k/2,-s.h*k/2,s.w*k,s.h*k)}
  else{const spin=w==='chain'&&sw>0?G.t*22:0,sweep=/blade|cutters|maul|chain/.test(w)?(sw*2.3-1.05)*P.sf*fl:0;
    cx.translate(P.x+cos(a)*(14+(w==='spear'?sw*36:0)),y+sin(a)*10);cx.rotate(a+(sweep-back*P.sf)*(sw>0||back?1:.35)+spin);cx.scale(1,fl);cx.rotate(PI/4);
    const ox=/bow|needle/.test(w)?-s.w*k*.4:-s.w*k*.12,oy=/bow|needle/.test(w)?-s.h*k*.6:-s.h*k*.88;cx.drawImage(s.c,ox,oy,s.w*k,s.h*k)}
  cx.restore();
  if(ch>0){cx.strokeStyle=ch>=1?'#fff1c9':'#e8873a';cx.lineWidth=5;cx.beginPath();cx.arc(P.x,P.y-38,34,-PI/2,-PI/2+min(1,ch)*TAU);cx.stroke()}}
function hero(o={}){const p=P,mv=hypot(p.vx,p.vy)>10,b=mv?abs(sin(G.t*11))*5:sin(G.t*2.4)*1.2,fl=cos(p.a)<0;
  shadow(p.x,p.y,24);const back=sin(p.a)<-.35;if(back&&!o.noW)weapon(p.a);
  spr(run.cls,p.x,p.y-(p.hop||0)-b,run.cls==='leadsmith'?106:96,{fl,rot:mv?(p.vx>0?.05:-.05):0,hit:p.fl,a:p.snuff>0?.45:p.inv>0&&sin(G.t*40)>0?.55:1,sy:p.dt>0?.86:1,sx:p.dt>0?1.2:1});if(!back&&!o.noW)weapon(p.a)}
function drawEnemy(e){
  if(e.born>0){const k=1-e.born/.75;cx.globalAlpha=.8*k;cx.strokeStyle='#c8b8ff';cx.lineWidth=2.5;for(let i=0;i<6;i++){const a=e.ph+i*TAU/6;cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+cos(a+.2)*e.r*k,e.y+sin(a+.2)*e.r*.5*k);cx.lineTo(e.x+cos(a)*e.r*2*k,e.y+sin(a)*e.r*k);cx.stroke()}cx.globalAlpha=1;return}
  let y=e.y-(e.z||0),h=e.h,o={fl:cos(e.face)<0,hit:e.fl,big:e.big},mv=hypot(e.vx,e.vy)>12;
  if(e.dead){o.a=1-e.dt/.3;o.sy=1-e.dt;o.sx=1+e.dt*1.4;spr(e.k,e.x,y,h,o);return}
  if(e.fly)y-=16+sin(G.t*5+e.ph)*6;if(e.float>0){y-=36+sin(G.t*4+e.ph)*6;o.rot=sin(G.t*2+e.ph)*.35}
  else if(mv&&!e.fly){y-=abs(sin(G.t*9+e.ph))*(e.big?6:4);o.rot=sin(G.t*9+e.ph)*.05}
  if(e.fly){o.sy=1+sin(G.t*(e.k==='wasp'?42:17)+e.ph)*.07}
  if(e.s==='wind'){const k=1-e.st/e.wt;o.sx=1+.13*k;o.sy=1-.13*k;o.rot=(o.rot||0)+rnd(-.03,.03)}
  if(e.lg){o.sx=1.18;o.sy=.88}if(e.k==='bob')o.rot=sin(G.t*2.2)*.22;
  shadow(e.x,e.y,e.r*1.15,e.z||e.fly?.28:.45);
  if(e.crk>0){gl(e.x,y-h*.45,h*.75,'#cfe3ff',.45+.25*sin(G.t*14));o.rot=(o.rot||0)+sin(G.t*30)*.03}
  if(e.stun>0&&e.crk<=0)o.rot=(o.rot||0)+sin(G.t*20)*.05;
  spr(e.k,e.x,y,h,o);
  if(e.cold>0){cx.globalCompositeOperation='lighter';gl(e.x,y-h*.4,h*.55,'#3b7fb0',.13*e.cold);cx.globalCompositeOperation='source-over'}
  if(e.crk>0){cx.strokeStyle='#f0f6ff';cx.lineWidth=2.4;cx.beginPath();for(let i=0;i<4;i++){const a=e.ph+i*1.6;cx.moveTo(e.x,y-h*.5);cx.lineTo(e.x+cos(a)*h*.16,y-h*.5+sin(a)*h*.18);cx.lineTo(e.x+cos(a+.4)*h*.32,y-h*.5+sin(a+.4)*h*.34)}cx.stroke()}
  if(e.stk)for(let i=0;i<e.stk;i++){const a=hash(i*7.3)*TAU,q=hash(i*3.1);cx.strokeStyle='#ff8fb8';cx.lineWidth=2;cx.beginPath();cx.moveTo(e.x+cos(a)*8*q,y-h*.4+sin(a)*14*q);cx.lineTo(e.x+cos(a)*26,y-h*.4+sin(a)*30);cx.stroke()}
}
function overEnemy(e){if(e.dead||e.born>0||e.big)return;const vis=has('sound')||has('shadow')||B('c4')?seen(e):1;if(vis<.25)return;
  if(e.hp<e.mh){const w=e.r*2.2,y=e.y-e.h-(e.fly?26:10);cx.globalAlpha=vis;cx.fillStyle='#000a';cx.fillRect(e.x-w/2-1,y-1,w+2,6);cx.fillStyle=e.crk>0?'#dfeaff':'#b3342f';cx.fillRect(e.x-w/2,y,w*max(0,e.hp/e.mh),4);cx.globalAlpha=1}
  if(e.elite){cx.fillStyle='#ffb469';cx.font='700 14px "Alegreya Sans"';cx.textAlign='center';cx.fillText('Night-touched',e.x,e.y-e.h-18)}}
const seen=e=>{if(run.cls==='bellringer')return 1;if(has('sound')){let v=hypot(e.x-P.x,e.y-P.y)<150?1:0;for(const p of G.pulses)v=max(v,1-abs(hypot(e.x-p.x,e.y-p.y)-p.r)/110);if(e.fl>0||e.crk>0)v=1;e.rv=max(e.rv-.012,v);return e.rv}return lit(e.x,e.y)?1:.0};
function draw(){
  const R=G.room,c=G.cam,W=cv.width,H=cv.height,s=c.s*DPR;cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#040407';cx.fillRect(0,0,W,H);if(!R)return;
  const sx=(rnd(-1,1)*G.shake),sy=(rnd(-1,1)*G.shake);
  const T=(x,S,w,h)=>{x.setTransform(1,0,0,1,0,0);x.translate(w/2,h/2);x.rotate(c.a);x.scale(S,S);x.translate(-c.x+sx,-c.y+sy)};
  T(cx,s,W,H);
  const f=IMG['f-'+R.id];for(let i=0;i*1920<R.w;i++){cx.save();cx.translate(i*1920+(i%2?1920:0),0);cx.scale(i%2?-1:1,1);if(f.width)cx.drawImage(f,0,0,1920,1081);cx.restore()}
  if(R.id==='tilted'||R.tilty){const g=G.grav;if(g){const a=atan2(g.y,g.x);cx.save();cx.translate(R.w/2,R.h/2);cx.rotate(a);cx.globalAlpha=.75;cx.fillStyle='#e9d6ff';const o=(G.t*60)%40;for(let i=0;i<3;i++){const x=i*40-60+o;cx.globalAlpha=.7*sin(clamp((x+60)/160)*PI);cx.beginPath();cx.moveTo(x+30,0);cx.lineTo(x,-28);cx.lineTo(x+10,0);cx.lineTo(x,28);cx.fill()}cx.restore()}}
  // floor marks
  for(const a of G.al){
    if(a.k==='ink'||0)inkPath(a.pts,a.hot?'#ff7a2e':'#08070a',min(1,a.t));
    if(a.k==='pin'){cx.strokeStyle='#ff8fb8';cx.lineWidth=2.5;cx.globalAlpha=min(1,a.t);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(a.x+5,a.y-20);cx.stroke();cx.globalAlpha=1}
    if(a.k==='wax'){cx.globalAlpha=min(.5,a.t);cx.fillStyle='#c9a86a';cx.beginPath();cx.ellipse(a.x,a.y,46,24,0,0,TAU);cx.fill();cx.globalAlpha=1}
    if(a.k==='well'){cx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){cx.strokeStyle='#9a82d8';cx.lineWidth=4;cx.globalAlpha=.6;cx.beginPath();cx.ellipse(a.x,a.y,(a.t*300+i*80)%260,((a.t*300+i*80)%260)*.8,0,0,TAU);cx.stroke()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
    if(a.k==='crumb'){for(let i=0;i<9;i++){cx.fillStyle='#d9b777';cx.beginPath();cx.arc(a.x+cos(i*2.4)*i*6,a.y+sin(i*2.4)*i*4,4+hash(i)*4,0,TAU);cx.fill()}}
  }
  if(P.ink)inkPath(P.ink.pts,'#08070a',1);
  for(const z of G.zn)teleg(z);
  if(R.exit&&!R.done){gl(R.exit.x,R.exit.y,150,'#7f8cff',.5)}
  // things that stand up, back to front
  const L=[];for(const o of R.obs)L.push([o.y,()=>{shadow(o.x,o.y+4,o.r*1.25,.5);spr(o.k,o.x,o.y+o.r*.55,o.h)}]);
  for(const l of R.lamps)L.push([l.y,()=>{shadow(l.x,l.y,30,.5);spr('brazier',l.x,l.y+8,104);if(l.on){cx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const q=(G.t*1.6+i*.25)%1;gl(l.x+sin(G.t*7+i*2)*7,l.y-88-q*44,30*(1-q)+8,'#ff8a2e',.8*(1-q))}cx.globalCompositeOperation='source-over'}}]);
  for(const w of R.weights)L.push([w.y,()=>{shadow(w.x,w.y+4,w.r*1.2,.5);cx.save();cx.translate(w.x,w.y-20);cx.rotate((w.a||0)%TAU);cx.translate(0,w.r+7);cx.translate(-w.x,-w.y);spr('weight',w.x,w.y,w.r*2.9);cx.restore();if(G.hint){gl(w.x,w.y-20,50,'#fff2c0',.3+.2*sin(G.t*6))}}]);
  for(const b of R.boxes)L.push([b.y,()=>{shadow(b.x,b.y,34,.5);spr('box',b.x,b.y+10,78,{a:b.on?1:.5})}]);
  for(const e of G.en)L.push([e.y,()=>drawEnemy(e)]);
  for(const a of G.al){if(a.k==='candle')L.push([a.y,()=>{shadow(a.x,a.y,16);spr('candle',a.x,a.y,104,{a:min(1,a.t)})}]);if(a.k==='ant')L.push([a.y,()=>{shadow(a.x,a.y,14);spr('ant',a.x,a.y,34,{fl:cos(a.a)<0})}]);if(a.k==='prism')L.push([a.y,()=>{shadow(a.x,a.y,18);spr('w-prism',a.x,a.y-10-sin(G.t*3)*4,70)}]);if(a.k==='ghost')L.push([a.y,()=>ghost(a.x,a.y,.55*min(1,a.t))])}
  for(const i of G.dr)L.push([i.y,()=>drop(i)]);
  if(G.portal){const p=G.portal;L.push([p.y-6,()=>{gl(p.x,p.y-60,150,'#7f8cff',.55+.15*sin(G.t*3));spr('portal',p.x,p.y+10,min(1,p.t*2)*170)}])}
  if(R.exit&&!G.portal)L.push([R.exit.y,()=>spr('portal',R.exit.x,R.exit.y+10,150,{a:.75})]);
  if(P.twin>0)L.push([P.y,()=>ghost(P.tx,P.y,.7,1)]);
  L.push([P.y,()=>hero()]);L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  // light
  const dark=B('c4')?'#171a2a':RL[R.id].amb,k=lc.width/innerWidth;lx.setTransform(1,0,0,1,0,0);lx.globalAlpha=1;lx.globalCompositeOperation='source-over';lx.fillStyle=R.id==='boss'&&R.lamps.every(l=>!l.on)?'#30364a':dark;lx.fillRect(0,0,lc.width,lc.height);
  T(lx,c.s*k,lc.width,lc.height);lx.globalCompositeOperation='lighter';
  if(R.id==='sound'){lit2(P.x,P.y-20,170,'#8fb4bf',P.snuff>0?.35:.95);for(const p of G.pulses){const a=(1-p.r/p.m);for(const[w,q]of[[90,.12],[44,.3],[12,.7]]){lx.globalAlpha=a*q;lx.strokeStyle='#9fe8f5';lx.lineWidth=w;lx.beginPath();lx.arc(p.x,p.y,p.r,0,TAU);lx.stroke()}}
    for(const e of G.en)if(!e.dead&&e.born<=0&&seen(e)>.1)lit2(e.x,e.y-e.h*.4,e.h*.9,'#86c9d6',.75*seen(e));for(const b of R.boxes)lit2(b.x,b.y-20,b.on?70+b.p*120:40,'#e0b060',b.on?.6:.2);if(R.done)lit2(P.x,P.y,700,'#7fa8b0',.8)}
  else{const fk=1+sin(G.t*9)*.015+sin(G.t*23)*.01;if(P.snuff<=0){lit2(P.x,P.y-20,P.view*fk*1.45,'#ffc080',1);lit2(P.x,P.y-20,P.view*.75,'#fff0d0',.55)}else lit2(P.x,P.y,140,'#5f6f9a',.6);if(R.id!=='shadow'&&!B('c4'))for(const e of G.en)if(!e.dead&&e.born<=0)lit2(e.x,e.y-e.h*.4,e.h*(e.big?.9:1.1),'#c9bda8',.42);if(R.done&&R.id==='shadow')lit2(R.w/2,R.h/2,900,'#8a90b0',.7)}
  for(const l of R.lamps)if(l.on)lit2(l.x,l.y-40,290+sin(G.t*8+l.x)*8,'#ff9a4a',.95);
  for(const a of G.al){if(a.k==='candle')lit2(a.x,a.y-60,240,'#ffc070',1);if(a.k==='flare')lit2(a.x,a.y,480,'#fff0d0',min(1,a.t));if(a.k==='prism')lit2(a.x,a.y-30,130,'#9fe8ff',.8)}
  for(const b of G.bl)lit2(b.x,b.y,b.k==='fire'?150:70,b.c.length===7?b.c:'#ff8a5a',.7);for(const f of G.fx){if(f.k==='blast')lit2(f.x,f.y,f.r*1.7,f.c,f.t/f.m);if(f.k==='beam')lit2((f.x+f.x2)/2,(f.y+f.y2)/2,170,f.c,.35)}
  for(const i of G.dr)lit2(i.x,i.y-10,46,i.k==='word'?WORDS[i.w].c:'#ffb469',.6);if(G.portal)lit2(G.portal.x,G.portal.y-40,260,'#8f9cff',.9);if(R.exit)lit2(R.exit.x,R.exit.y-40,260,'#8f9cff',.7);
  for(const e of G.en)if(e.burn>0||e.k==='chandelier'||e.k==='lampeater'&&!has('shadow'))lit2(e.x,e.y-e.h*.5,110,'#ff9a4a',.6);
  cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='multiply';cx.globalAlpha=1;cx.drawImage(lc,0,0,W,H);cx.globalCompositeOperation='source-over';T(cx,s,W,H);
  // eyes in the dark
  if(R.id==='shadow'||B('c4'))for(const e of G.en)if(!e.dead&&e.born<=0&&!lit(e.x,e.y)){const y=e.y-e.h*.66-(e.fly?10:0),d=cos(e.face)<0?-1:1;cx.fillStyle='#e8efff';cx.globalAlpha=.85;for(const q of[2,11]){cx.beginPath();cx.ellipse(e.x+d*q*(e.big?2.4:1),y,3*(e.big?2:1),2*(e.big?2:1),0,0,TAU);cx.fill()}cx.globalAlpha=1}
  if(run.cls==='bellringer'&&!has('sound')&&(R.id==='shadow'))for(const e of G.en)if(!e.dead&&!lit(e.x,e.y)&&hypot(e.x-P.x,e.y-P.y)<620)gl(e.x,e.y-e.h*.4,e.h*.4,'#7fd0dd',.3);
  for(const z of G.zn)teleg(z,1);
  // glow
  cx.globalCompositeOperation='lighter';
  for(const r of G.rg){cx.strokeStyle=r.c;cx.globalAlpha=(1-r.r/r.m)*.8+.15;cx.lineWidth=r.w*.55;cx.beginPath();cx.arc(r.x,r.y,r.r,0,TAU);cx.stroke();cx.lineWidth=2.5;cx.globalAlpha=1;cx.stroke()}
  for(const b of G.bl)bullet(b);
  for(const f of G.fx)fx(f);cx.globalAlpha=1;
  for(const p of G.pt)if(p.c!=='#111'){cx.globalAlpha=min(1,p.t*3);cx.fillStyle=p.c;cx.beginPath();cx.moveTo(p.x+cos(p.a)*p.r*1.6,p.y-p.z+sin(p.a)*p.r*1.6);cx.lineTo(p.x+cos(p.a+2.2)*p.r,p.y-p.z+sin(p.a+2.2)*p.r);cx.lineTo(p.x+cos(p.a+4)*p.r,p.y-p.z+sin(p.a+4)*p.r);cx.fill()}
  cx.globalAlpha=1;if(P.fb>0){cx.strokeStyle='#9fe8ff';cx.lineWidth=5;cx.beginPath();cx.arc(P.x,P.y-36,56+sin(G.t*20)*3,0,TAU);cx.stroke()}if(P.parry>0){cx.strokeStyle='#ffe0a0';cx.lineWidth=6;cx.beginPath();cx.arc(P.x,P.y-36,48,P.a-1.1,P.a+1.1);cx.stroke()}
  if(P.flow>=25)gl(P.x,P.y-38,60+rank()*10,'#e8a03a',.1*rank());
  cx.globalCompositeOperation='source-over';
  if(P.twin>0){cx.strokeStyle='#cfd8ff66';cx.lineWidth=2;cx.beginPath();cx.moveTo(P.ax,R.ins[1]);cx.lineTo(P.ax,R.ins[3]);cx.stroke()}
  for(const e of G.en){overEnemy(e);if(e.leash&&!e.dead&&!e.leash.dead&&e.x<e.leash.x){cx.strokeStyle='#ff6d95';cx.lineWidth=3;cx.beginPath();cx.moveTo(e.x,e.y-30);cx.quadraticCurveTo((e.x+e.leash.x)/2,(e.y+e.leash.y)/2+20,e.leash.x,e.leash.y-30);cx.stroke()}}
  for(const i of G.dr)if(i.k==='word'){cx.font='700 25px "Grenze Gotisch",serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#000';cx.fillStyle=WORDS[i.w].c;const y=i.y-20+sin(G.t*3)*4;cx.strokeText(i.w,i.x,y);cx.fillText(i.w,i.x,y);if(i.near){cx.font='700 15px "Alegreya Sans"';cx.fillStyle='#fff';const t=(touch.on?'Tap Swap':'F')+' to swap out '+run.words[0];cx.strokeText(t,i.x,y+24);cx.fillText(t,i.x,y+24)}}
  for(const b of R.boxes)if(b.p>0&&b.on){cx.strokeStyle='#ffd98a';cx.lineWidth=7;cx.beginPath();cx.arc(b.x,b.y-26,52,-PI/2,-PI/2+b.p*TAU);cx.stroke()}
  cx.textAlign='center';cx.lineJoin='round';for(const t of G.tx){cx.globalAlpha=min(1,(.8-t.t)*4);cx.font=`700 ${t.z*(1+max(0,.12-t.t)*4)}px "Alegreya Sans",sans-serif`;cx.lineWidth=4;cx.strokeStyle='#000';cx.fillStyle=t.c;cx.strokeText(t.s,t.x,t.y-t.t*46);cx.fillText(t.s,t.x,t.y-t.t*46)}cx.globalAlpha=1;
  if(!touch.on&&inPlay()){cx.strokeStyle='#f3ecdc';cx.lineWidth=2/c.s;cx.globalAlpha=.8;cx.beginPath();cx.arc(aim.x,aim.y,9/c.s,0,TAU);cx.stroke();cx.fillStyle='#f3ecdc';cx.beginPath();cx.arc(aim.x,aim.y,2/c.s,0,TAU);cx.fill();cx.globalAlpha=1}
  // screen edge
  cx.setTransform(1,0,0,1,0,0);const v=cx.createRadialGradient(W/2,H/2,min(W,H)*.42,W/2,H/2,hypot(W,H)*.56);v.addColorStop(0,'#0000');v.addColorStop(1,P.hp/P.mh<.3?'#3a0508dd':'#000c');cx.fillStyle=v;cx.fillRect(0,0,W,H);
  for(const f of G.fx){if(f.k==='red'){cx.globalAlpha=f.t;cx.fillStyle='#8a1010';cx.fillRect(0,0,W,H)}if(f.k==='tipwarn'){cx.save();cx.translate(W/2,H/2);cx.rotate(f.a);cx.globalAlpha=.55+.4*sin(G.t*20);cx.fillStyle='#e9d6ff';const q=min(W,H)*.3;cx.beginPath();cx.moveTo(q+50*DPR,0);cx.lineTo(q,-46*DPR);cx.lineTo(q+14*DPR,0);cx.lineTo(q,46*DPR);cx.fill();cx.restore()}cx.globalAlpha=1}
  if(G.stop>0){cx.fillStyle='#4a78c022';cx.fillRect(0,0,W,H)}
  // point toward what matters when it is off screen
  let t=null;if(G.portal)t=G.portal;else if(R.exit)t=R.exit;else if(R.kind==='waves'||G.hint)t=(R.boxes.filter(b=>b.on)[0])||G.en.filter(e=>!e.dead&&e.born<=0).sort((a,b)=>hypot(a.x-P.x,a.y-P.y)-hypot(b.x-P.x,b.y-P.y))[0];
  if(t){const x=(t.x-c.x)*s,y=(t.y-c.y)*s;if(abs(x)>W/2-20||abs(y)>H/2-20){const a=atan2(y,x),k=min((W/2-46*DPR)/abs(cos(a)||.01),(H/2-46*DPR)/abs(sin(a)||.01));cx.save();cx.translate(W/2+cos(a)*k,H/2+sin(a)*k);cx.rotate(a);cx.fillStyle=t===G.portal||t===R.exit?'#a9b4ff':'#d8604a';cx.globalAlpha=.85;cx.beginPath();cx.moveTo(16*DPR,0);cx.lineTo(-10*DPR,-11*DPR);cx.lineTo(-4*DPR,0);cx.lineTo(-10*DPR,11*DPR);cx.fill();cx.restore();cx.globalAlpha=1}}
}
function ghost(x,y,a,w){cx.save();cx.globalCompositeOperation='lighter';const s=SP[run.cls];if(s){const k=96/s.h;cx.globalAlpha=a*.55;cx.translate(x,y);if((cos(P.a)<0)!==!!w)cx.scale(-1,1);cx.filter='none';cx.drawImage(s.c,-s.w*k/2,-96,s.w*k,96);cx.globalAlpha=a*.25;cx.drawImage(s.f,-s.w*k/2,-96,s.w*k,96)}cx.restore();gl(x,y-40,60,'#4fd8c0',a*.35)}
function inkPath(p,c,a){if(p.length<2)return;cx.globalAlpha=a;cx.lineCap=cx.lineJoin='round';for(const[w,q]of[[26,'#d9a94a66'],[18,c]]){cx.strokeStyle=q;cx.lineWidth=w;cx.beginPath();cx.moveTo(p[0][0],p[0][1]);for(const i of p)cx.lineTo(i[0],i[1]);cx.stroke()}cx.globalAlpha=1}
function drop(i){const b=sin(G.t*4+i.x)*3;if(i.k==='wax'){gl(i.x,i.y-8,16,'#ffb05e',.8);cx.fillStyle='#ffdca0';cx.beginPath();cx.arc(i.x,i.y-8+b,3.6,0,TAU);cx.fill()}else if(i.k==='light')spr('jar',i.x,i.y+b,44);else shadow(i.x,i.y,30,.3)}
function teleg(z,over){
  const k=1-z.t/z.m,bad=z.team;if(over&&!bad&&!z.fall)return;
  if(z.k==='c'){if(!over){cx.globalAlpha=bad?.32:.2;cx.fillStyle=bad?(z.col||'#c01f24'):'#e8b06a';cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.fill();cx.globalAlpha=bad?.4:.25;cx.beginPath();cx.arc(z.x,z.y,z.r*k,0,TAU);cx.fill()}
    else{cx.globalAlpha=bad?.95:.5;cx.strokeStyle=bad?'#ff5a4a':'#ffd9a0';cx.lineWidth=3;cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.stroke()}
    cx.globalAlpha=1;
    if(over&&z.fall===3&&k>.45){const q=(k-.45)/.55;spr('boot',z.x+20,z.y+34-(1-q*q)*760,300)}
    if(over&&z.fall===2)spr('weight',z.x,z.y+20-(1-k*k)*500,84);
    if(over&&z.fall===1){cx.globalCompositeOperation='lighter';gl(z.x-(1-k)*170,z.y-(1-k)*480,46,'#ff7a2e',1);gl(z.x-(1-k)*170,z.y-(1-k)*480,22,'#fff0c0',1);cx.globalCompositeOperation='source-over'}
    if(over&&z.paw&&k>.7)spr('cat',z.x,z.y+20-(1-(k-.7)/.3)*160,120,{a:(k-.7)/.3})}
  else{cx.save();cx.translate(z.x,z.y);cx.rotate(z.a);if(!over){cx.globalAlpha=.3;cx.fillStyle='#c01f24';cx.fillRect(0,-z.w,z.len,z.w*2);cx.globalAlpha=.35;cx.fillRect(0,-z.w,z.len*k,z.w*2)}else{cx.globalAlpha=.75;cx.strokeStyle='#ff5a4a';cx.lineWidth=2;cx.strokeRect(0,-z.w,z.len,z.w*2)}cx.restore();cx.globalAlpha=1}
}
function bullet(b){const a=atan2(b.vy,b.vx);cx.save();cx.translate(b.x,b.y);
  if(b.k==='wave'){cx.rotate(a);cx.strokeStyle=b.c;cx.lineWidth=8;cx.globalAlpha=min(1,b.life*4);cx.beginPath();cx.arc(-b.r,0,b.r*1.5,-1,1);cx.stroke();cx.lineWidth=3;cx.strokeStyle='#fff';cx.stroke()}
  else if(b.k==='arrow'||b.k==='needle'){cx.rotate(a);cx.strokeStyle=b.c;cx.lineWidth=b.k==='arrow'?6:3;const L=b.k==='arrow'?46:24;cx.globalAlpha=.35;cx.beginPath();cx.moveTo(-L*2,0);cx.lineTo(0,0);cx.stroke();cx.globalAlpha=1;cx.beginPath();cx.moveTo(-L*.6,0);cx.lineTo(L*.4,0);cx.stroke()}
  else if(b.k==='moth'){cx.rotate(a);const f=abs(sin(G.t*24+b.x));cx.fillStyle=b.c;cx.globalAlpha=.9;cx.beginPath();cx.moveTo(4,0);cx.lineTo(-8,-13*f-2);cx.lineTo(-3,0);cx.lineTo(-8,13*f+2);cx.fill();cx.globalAlpha=.5;cx.drawImage(glow(b.c),-20,-20,40,40)}
  else if(b.k==='lantern'){cx.globalCompositeOperation='source-over';cx.rotate(G.t*16);const s=SP['w-chain'];s&&cx.drawImage(s.c,-34,-34,68,68)}
  else{const r=b.r;cx.globalAlpha=.8;cx.drawImage(glow(b.c),-r*2.6,-r*2.6,r*5.2,r*5.2);cx.globalAlpha=1;cx.fillStyle=b.team?'#ffe2d6':'#fff3cf';cx.beginPath();cx.arc(0,0,r*(b.team?.62:.5),0,TAU);cx.fill();if(b.team){cx.globalCompositeOperation='source-over';cx.strokeStyle='#8a1410';cx.lineWidth=2;cx.stroke()}}
  cx.restore()}
function fx(f){const k=f.t/f.m;cx.globalAlpha=k;
  if(f.k==='slash'){cx.save();cx.translate(f.x,f.y+12);if(f.w<=6)cx.rotate(f.a);const w=min(f.w,TAU)/2,d=f.f?-1:1,h=1-k;cx.scale(1,d);cx.beginPath();const a0=-w+h*w*.5,a1=-w+min(1,h*2.2+.25)*w*2;cx.arc(0,0,f.r,a0,a1);cx.arc(f.r*.1,0,f.r*.55,a1,a0,true);cx.closePath();const g=cx.createRadialGradient(0,0,f.r*.4,0,0,f.r);g.addColorStop(0,f.c+'00');g.addColorStop(.75,f.c);g.addColorStop(1,'#fff');cx.fillStyle=g;cx.fill();cx.restore()}
  else if(f.k==='thrust'){cx.save();cx.translate(f.x,f.y+14);cx.rotate(f.a);cx.fillStyle=f.c;cx.beginPath();cx.moveTo(30,-9*k);cx.lineTo(f.r,0);cx.lineTo(30,9*k);cx.fill();cx.restore()}
  else if(f.k==='blast'){const r=f.r*(1.05-k*.45);cx.drawImage(glow(f.c),f.x-r,f.y-r,r*2,r*2);cx.strokeStyle=f.c;cx.lineWidth=9*k+1;cx.beginPath();cx.arc(f.x,f.y,r,0,TAU);cx.stroke()}
  else if(f.k==='beam'){cx.lineCap='round';cx.strokeStyle=f.c;cx.globalAlpha=k*.4;cx.lineWidth=f.w*3;cx.beginPath();cx.moveTo(f.x,f.y);cx.lineTo(f.x2,f.y2);cx.stroke();cx.globalAlpha=k;cx.lineWidth=f.w;cx.strokeStyle='#fff';cx.stroke()}
  else if(f.k==='arc'){cx.strokeStyle=f.c;cx.lineWidth=3.5;cx.beginPath();cx.moveTo(f.x,f.y);for(let i=1;i<5;i++)cx.lineTo(lerp(f.x,f.x2,i/5)+rnd(-14,14),lerp(f.y,f.y2,i/5)+rnd(-14,14));cx.lineTo(f.x2,f.y2);cx.stroke()}
  else if(f.k==='ghost')ghost(f.x,f.y,k*.6)}
