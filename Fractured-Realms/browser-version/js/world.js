'use strict';
// ---------- monsters: each has its own way of moving and attacking ----------
function spawn(k,x,y,o={}){
  const m=MO[k],st=run.realmN,hm=(m.big?1+.22*st:1+.24*st)*(o.elite?2:1),e={k,...m,x,y,vx:0,vy:0,kx:0,ky:0,mh:m.hp*hm,hp:m.hp*hm,dm:(1+.1*st)*(o.elite?1.25:1),mxp:m.big?46+10*st:m.c*2.4+1.2,face:PI,s:'go',st:rnd(.3,1.2),cd:rnd(.4,1.6),born:o.now?0:m.big?.1:.75,stun:0,float:0,air:0,turn:0,burn:0,cold:0,coldT:0,crk:0,stk:0,fl:0,dead:0,dt:0,ph:rnd(TAU),crumbT:0,n1:0,n2:0,rv:0,...o};
  e.name=m.n;e.poise=e.mxp;e.sureNow=m.sure;e.shieldUp=m.shield;if(o.elite)e.h*=1.22;
  if(!m.big&&run.realmN>0&&Math.random()<.07)e.word=1;G.en.push(e);return e;
}
const face=(e,T)=>{e.face=atan2(T.y-e.y,T.x-e.x)};
function go(e,T,sp,strafe=0){let a=atan2(T.y-e.y,T.x-e.x)+strafe;
  for(const b of G.room.obs){const d=hypot(b.x-e.x,b.y-e.y),n=b.r+e.r+34;if(d<n&&!e.fly&&!e.big){const q=angd(atan2(b.y-e.y,b.x-e.x),a);if(abs(q)<1.2)a-=(q>=0?1:-1)*(1.3-abs(q))}}
  e.vx+=(cos(a)*sp-e.vx)*.14;e.vy+=(sin(a)*sp-e.vy)*.14}
const wind=(e,t,fn,rest)=>{e.s='wind';e.st=t;e.wt=t;e.fn=fn;e.rest=rest;e.vx=e.vy=0};
const lunge=(e,a,v,t,d)=>{e.lg={vx:cos(a)*v,vy:sin(a)*v,t,d,hit:0};Snd.play('dash',pan(e.x))};
const dmgOf=e=>e.d*e.dm;
const AI={
  moth(e,T,d,dt){go(e,T,e.sp,sin(G.t*3+e.ph)*1.1);if(d<70&&e.cd<=0){wind(e,.28,()=>lunge(e,e.face,430,.28,dmgOf(e)),.7);e.cd=1.5}},
  lampeater(e,T,d){
    const L=(G.room.lamps||[]).filter(l=>l.on).sort((a,b)=>hypot(a.x-e.x,a.y-e.y)-hypot(b.x-e.x,b.y-e.y))[0];
    if(L&&hypot(L.x-e.x,L.y-e.y)<d*.8){go(e,L,e.sp);if(hypot(L.x-e.x,L.y-e.y)<54){L.on=0;text(L.x,L.y-90,'Swallowed','#999');Snd.play('growl')}return}
    if(d<250&&e.cd<=0){const a=e.face;line(e.x,e.y,a,300,e.r,.55,0,{own:e,warn:1});wind(e,.55,()=>lunge(e,a,640,.42,dmgOf(e)),1);e.cd=2.4;Snd.play('growl',pan(e.x))}else go(e,T,d<190?e.sp*.4:e.sp,d<230?1.3:0)},
  wickless(e,T,d){
    if(lit(e.x,e.y)&&!e.wake2){e.vx*=.8;e.vy*=.8;e.froze=1;if(d<150&&e.cd<=0){reach(e)}return}e.froze=0;
    if(d<165&&e.cd<=0)reach(e);else go(e,T,e.sp*1.25)},
  goat(e,T,d){if(d<520&&e.cd<=0){const a=e.face;line(e.x,e.y,a,520,e.r+4,.7,0,{own:e,warn:1});wind(e,.7,()=>lunge(e,a,760,.66,dmgOf(e)),1.1);e.cd=3;Snd.play('growl',pan(e.x))}else go(e,T,d<240?-e.sp*.6:e.sp,.5*sin(e.ph))},
  imp(e,T,d){if(d<340&&e.cd<=0){const x=T.x,y=T.y;zone(x,y,82,.95,dmgOf(e),{own:e,both:1});wind(e,.35,()=>{e.hop={x0:e.x,y0:e.y,x,y,t:0,m:.6}},1.6);e.cd=3.2}else go(e,T,e.sp,d<230?1.5:0)},
  chandelier(e,T,d){go(e,T,d<230?-e.sp*.5:e.sp);if(e.cd<=0&&d<620){e.cd=3.4;wind(e,.4,()=>{for(let i=0;i<5;i++)later(i*.1,()=>{if(!e.dead)zone(T.x+rnd(-130,130),T.y+rnd(-110,110),52,.8,dmgOf(e),{col:'#ffb05e',cb:z=>G.al.push({k:'wax',x:z.x,y:z.y,t:3})})})},.8)}},
  ant(e,T,d,dt){const L=e.lead&&!e.lead.dead?e.lead:null;
    if(!L){const it=G.dr.filter(i=>i.k!=='wax')[0];if(it&&hypot(it.x-e.x,it.y-e.y)<260){go(e,it,e.sp);if(hypot(it.x-e.x,it.y-e.y)<26){it.gone=1;text(e.x,e.y-60,'Carried off','#999')}return}}
    const Q=L?{x:L.x-cos(L.face)*42,y:L.y-sin(L.face)*42}:T;if(!L||hypot(Q.x-e.x,Q.y-e.y)>8)go(e,Q,e.sp*(L?1.25:1),L?0:sin(G.t+e.ph)*.5);if(d<62&&e.cd<=0){wind(e,.3,()=>lunge(e,e.face,380,.2,dmgOf(e)),.6);e.cd=1.4}},
  spider(e,T,d){if(e.cd<=0&&d<480){if(e.n1++%2){e.cd=2;wind(e,.4,()=>{Snd.play('shot',pan(e.x));for(let i=-1;i<2;i++)shot(e.x,e.y,e.face+i*.24,330,{d:6*e.dm,c:'#d8d4c4',web:1,r:9})},.5)}else{const x=T.x,y=T.y;zone(x,y,86,.85,dmgOf(e),{own:e});wind(e,.3,()=>{e.hop={x0:e.x,y0:e.y,x,y,t:0,m:.55}},1.3);e.cd=3}}else go(e,T,e.sp,d<240?1.6:0)},
  wasp(e,T,d){if(e.cd<=0&&d<560){const a=atan2(T.y+P.vy*.25-e.y,T.x+P.vx*.25-e.x);line(e.x,e.y,a,600,11,.75,0,{own:e,warn:1});wind(e,.75,()=>{lunge(e,a,1150,.5,dmgOf(e));e.lg.pin=1},1.1);e.cd=3}else go(e,T,e.sp,d<330?1.45*sign(sin(e.ph)):0)},
  bat(e,T,d){const h=hypot(P.x-e.x,P.y-e.y);if(!T.heard){go(e,{x:e.x+cos(G.t*.7+e.ph)*90,y:e.y+sin(G.t*.9+e.ph)*90},e.sp*.35);return}go(e,T,e.sp,sin(G.t*4+e.ph)*.7);if(h<80&&e.cd<=0){face(e,P);wind(e,.3,()=>lunge(e,e.face,520,.3,dmgOf(e)),.8);e.cd=1.7;yell(e)}},
  listener(e,T,d){const h=hypot(P.x-e.x,P.y-e.y);if(!T.heard){e.vx*=.8;e.vy*=.8;if(h>60)return}if(e.cd<=0&&(d<420||h<80)){const a=h<110?atan2(P.y-e.y,P.x-e.x):e.face;yell(e);line(e.x,e.y,a,430,e.r+4,.5,0,{own:e,warn:1});wind(e,.5,()=>lunge(e,a,900,.46,dmgOf(e)),1.2);e.cd=2.6}else if(d>30)go(e,T,e.sp*1.5)},
  choir(e,T,d){if(T.heard)go(e,T,e.sp);else{e.vx*=.9;e.vy*=.9}if(e.cd<=0&&(T.heard||hypot(P.x-e.x,P.y-e.y)<260)){e.cd=3.6;yell(e);wind(e,.55,()=>{Snd.play('bell',pan(e.x));ring(e.x,e.y,430,250,dmgOf(e),{c:'#e79aa8',w:15});G.pulses.push({x:e.x,y:e.y,r:0,m:430})},1)}},
  // guardians
  soot(e,T,d,dt){go(e,T,e.sp,sin(G.t*.8)*1.2);if(e.cd>0)return;const h=e.hp/e.mh,q=e.n1++%4;
    if(q===0){wind(e,.6,()=>{for(let i=0;i<(h<.5?5:3);i++)spawn('moth',e.x+rnd(-50,50),e.y+rnd(-40,40),{now:1})},.6);e.cd=3}
    else if(q===1){e.cd=3;for(const l of G.room.lamps)if(l.on&&hypot(l.x-e.x,l.y-e.y)<900){l.on=0;zone(l.x,l.y,95,.9,dmgOf(e),{own:e})}text(e.x,e.y-190,'The lamps go out','#aab',22);Snd.play('growl')}
    else if(q===2){e.cd=2.6;wind(e,.5,()=>fan(e,h<.5?13:9,1.5,300),.6)}
    else{e.cd=3;const a=e.face;line(e.x,e.y,a,620,50,.75,0,{own:e,warn:1});wind(e,.75,()=>lunge(e,a,900,.6,dmgOf(e)),1)}},
  bob(e,T,d){if(!e.lg)go(e,T,e.sp);if(e.cd>0)return;const h=e.hp/e.mh,q=e.n1++%3;
    if(q===0){e.cd=2.4;const a=pick([0,PI/2,PI,-PI/2].filter(a=>!G.grav||abs(angd(a,atan2(G.grav.y,G.grav.x)))>.1));warnTip(a,()=>{if(!e.dead)tipAll(a)})}
    else if(q===1){e.cd=h<.5?1.9:2.8;const n=h<.5?3:2;const sw=i=>{if(e.dead||i>=n)return;face(e,P);const a=e.face;line(e.x,e.y,a,760,44,.55,0,{own:e,warn:1});wind(e,.55,()=>{lunge(e,a,1150,.58,dmgOf(e));later(.75,()=>sw(i+1))},.1)};sw(0);e.cd=1+n*1.3}
    else{e.cd=3;zone(e.x,e.y,150,.8,dmgOf(e),{own:e});wind(e,.8,()=>{shake(12);ring(e.x,e.y,560,330,10*e.dm,{c:'#c79bff'});if(h<.5)later(.35,()=>ring(e.x,e.y,560,330,10*e.dm,{c:'#c79bff'}))},.7)}},
  cat(e,T,d){if(e.cd>0){go(e,T,e.sp,d<330?1.5:0);return}const h=e.hp/e.mh,q=e.n1++%4;
    if(q<2){const n=h<.5?4:3;for(let i=0;i<n;i++)later(i*.48,()=>{if(!e.dead)zone(P.x+P.vx*.22,P.y+P.vy*.22,105,.62,dmgOf(e),{own:e,paw:1})});e.cd=n*.48+1.5}
    else if(q===2){const a=e.face;line(e.x,e.y,a,720,54,.7,0,{own:e,warn:1});wind(e,.7,()=>lunge(e,a,1050,.62,dmgOf(e)),.9);e.cd=2.6}
    else{e.cd=3;wind(e,.7,()=>{Snd.play('growl');ring(e.x,e.y,500,360,8*e.dm,{c:'#ffd27a'});for(let i=0;i<(h<.5?4:2);i++)spawn('ant',e.x+rnd(-90,90),e.y+rnd(-60,60))},.7)}},
  metronome(e,T,d,dt){ // everything on the beat
    e.bt=(e.bt||0)+dt;const h=e.hp/e.mh,beat=h<.5?.82:1.05;if(e.bt<beat){e.vx*=.8;e.vy*=.8;return}e.bt=0;e.n2++;Snd.tone(e.n2%4?900:1350,.06,{v:.16,type:'square',lp:3000});G.pulses.push({x:e.x,y:e.y,r:0,m:520});G.noise={x:P.x,y:P.y,t:2};
    const q=e.n2%8,A=atan2(P.y-e.y,P.x-e.x);if(q===1||q===2)lunge(e,A,560,.32,dmgOf(e));
    else if(q===3||q===5)for(let i=-1;i<2;i++)line(e.x,e.y,A+i*.5,900,17,beat*.9,dmgOf(e),{own:e});
    else if(q===4)ring(e.x,e.y,620,330,10*e.dm,{c:'#ffd98a'});
    else if(q===6)for(let i=0;i<(h<.5?8:6);i++)line(e.x,e.y,i*TAU/(h<.5?8:6)+e.n2,900,15,beat*.9,dmgOf(e),{own:e});
    else if(q===7)zone(P.x,P.y,110,beat*.9,dmgOf(e),{own:e})},
  snuffer(e,T,d){
    const h=e.hp/e.mh;if(h<.5&&!e.n2){e.n2=1;e.cd=1.5;text(e.x,e.y-240,'Which way is down, little wick?','#ffd27a',24);UI.toast('The Snuffer turns the tower over','Watch the arrow. Everything falls, you too.');G.room.tilty=1;G.gt=2}
    if(e.cd>0){go(e,T,d<130?0:e.sp);return}const q=e.n1++%6;
    if(q===0||q===3){const n=h<.5?4:3;for(let i=0;i<n;i++)later(i*.62,()=>{if(!e.dead)zone(P.x+P.vx*.2,P.y+P.vy*.2,122,.75,dmgOf(e),{own:e,snuff:1})});e.cd=n*.62+1.3}
    else if(q===1){e.cd=3.6;wind(e,.6,()=>{for(let i=0;i<26;i++)later(i*.075,()=>{if(!e.dead){shot(e.x,e.y-20,i*.52,250,{d:9*e.dm,c:'#ffd9a0',r:9});if(h<.5)shot(e.x,e.y-20,i*.52+PI,250,{d:9*e.dm,c:'#ffd9a0',r:9})}})},2)}
    else if(q===2){e.cd=2.4;zone(e.x,e.y,215,.8,dmgOf(e),{own:e});wind(e,.8,()=>shake(10),.6)}
    else if(q===4){e.cd=2.6;for(let i=0;i<(h<.5?6:4);i++)spawn('moth',e.x+cos(i)*120,e.y+sin(i)*90)}
    else{e.cd=3;const a=e.face;line(e.x,e.y,a,760,52,.7,0,{own:e,warn:1});wind(e,.7,()=>{lunge(e,a,980,.66,dmgOf(e))},.8);later(1.5,()=>{if(!e.dead)ring(e.x,e.y,560,340,10*e.dm,{c:'#ffd9a0'})})}}
};
function reach(e){const a=e.face;line(e.x,e.y,a,215,30,.6,dmgOf(e),{own:e,grab:1});wind(e,.6,()=>{},1.2);e.cd=2.6;Snd.play('growl',pan(e.x))}
const yell=e=>{Snd.play('growl',pan(e.x));G.pulses.push({x:e.x,y:e.y,r:0,m:150})};
function fan(e,n,w,v){Snd.play('shot',pan(e.x));for(let i=0;i<n;i++)shot(e.x,e.y-10,e.face+(i/(n-1)-.5)*w,v,{d:9*e.dm,r:9,c:'#ff8a6a'})}
function warnTip(a,cb){G.fx.push({k:'tipwarn',a,t:1,m:1});Snd.play('tick');later(1,cb)}
function tipAll(a){G.grav={x:cos(a),y:sin(a)};shake(12);Snd.play('slam');for(const e of G.en)if(!e.sureNow){e.kx+=cos(a)*620;e.ky+=sin(a)*620;e.s='go'}for(const w of G.room.weights||[]){w.vx+=cos(a)*520;w.vy+=sin(a)*520}if(P.dt<=0){P.kx+=cos(a)*330;P.ky+=sin(a)*330}}

// ---------- rooms ----------
const FLOORS={shadow:[.075,.135,.925,.86],tilted:[.055,.085,.945,.895],tiny:[.012,.03,.988,.97],sound:[.07,.12,.93,.885],boss:[.09,.13,.91,.86]};
function makeRoom(id,n){
  const wide=id==='tiny'&&n<2,W=wide?3840:1920,H=1080,f=FLOORS[id],R={id,n,w:W,h:H,wide,ins:[f[0]*1920,f[1]*H,W-(1-f[2])*1920,f[3]*H],obs:[],weights:[],lamps:[],boxes:[],kind:n>=2?'guard':id==='tiny'?'cross':id==='sound'?'boxes':'waves',wave:0,done:0,t:0};
  if(id==='boss')R.kind='boss';
  Object.assign(G,{room:R,en:[],bl:[],zn:[],rg:[],fx:[],dr:[],tm:[],al:[],pulses:[],noise:null,idle:0,hint:0,grav:null,gt:7,portal:null,slow:0,stop:0});
  const ob=(x,y,k,r,h)=>R.obs.push({x,y,k,r,h});
  const free=(x,y,d)=>R.obs.every(o=>hypot(o.x-x,o.y-y)>o.r+d)&&hypot(x-P.x,y-P.y)>210&&(wide||hypot(x-W/2,y-H/2)>210);
  P.x=wide?150:W/2;P.y=wide?H/2:H*.72;P.kx=P.ky=P.vx=P.vy=0;P.hist=[];P.twin=0;P.ink=null;P.fb=0;P.snuff=0;P.hush=0;
  if(id==='shadow'){[[.24,.3],[.76,.3],[.24,.72],[.76,.72],[.5,.24]].slice(0,n===2?4:5).forEach(([x,y])=>R.lamps.push({x:x*W,y:y*H,on:0}));for(let i=0;i<6;i++)for(let k=0;k<9;k++){const x=rnd(260,W-260),y=rnd(240,H-240);if(free(x,y,120)&&R.lamps.every(l=>hypot(l.x-x,l.y-y)>150)){ob(x,y,pick(['tomb','tomb','pillar']),30,104);break}}}
  if(id==='tilted'){G.grav={x:1,y:0};if(n<2)[[.3,.35],[.7,.35],[.3,.68],[.7,.68]].forEach(([x,y])=>{if(Math.random()<.75)ob(x*W,y*H,'pillar',36,120)});for(let i=0;i<(n===2?3:4);i++)R.weights.push({x:rnd(400,W-400),y:rnd(250,H-250),r:29,vx:0,vy:0})}
  if(id==='tiny'){const c=wide?16:4;for(let i=0;i<c;i++)for(let k=0;k<12;k++){const x=rnd(420,W-320),y=rnd(150,H-130);if(free(x,y,150)){const q=pick(['cup','bread','bread']);ob(x,y,q,q==='cup'?74:62,q==='cup'?170:125);break}}if(wide)R.exit={x:W-130,y:H/2};R.bt=4}
  if(id==='sound'){for(let i=0;i<(n===2?3:7);i++)for(let k=0;k<9;k++){const x=rnd(280,W-280),y=rnd(250,H-250);if(free(x,y,120)){ob(x,y,'pillar',34,118);break}}
    if(n<2)[[.2,.28],[.8,.3],[.5,.2],[.18,.75],[.82,.75]].sort(()=>rnd()-.5).slice(0,n+2).forEach(([x,y])=>R.boxes.push({x:x*W,y:y*H,p:0,on:1,t:rnd(2)}));R.obs=R.obs.filter(o=>R.boxes.every(b=>hypot(b.x-o.x,b.y-o.y)>120))}
  if(id==='boss')[[.24,.3],[.76,.3],[.24,.74],[.76,.74]].forEach(([x,y])=>R.lamps.push({x:x*W,y:y*H,on:1}));
  if(R.kind==='waves'){R.waves=n?3:2;wave()}
  if(R.kind==='cross')for(let i=0;i<7+n*2;i++)pack(700+i*(W-1100)/(7+n*2),rnd(250,H-250),2.4+n+run.realmN*.6);
  if(R.kind==='boxes'){for(let i=0;i<3+n;i++){const x=rnd(300,W-300),y=rnd(250,H*.55);pack(x,y,2+run.realmN*.5)}}
  if(R.kind==='guard'){const g=spawn(GUARD[id],W/2,H*.32);g.cd=1.8;UI.bossBar(g)}
  if(R.kind==='boss'){const g=spawn('snuffer',W/2,H*.32);g.cd=2.2;UI.bossBar(g)}
  G.cam.x=P.x;G.cam.y=P.y;Snd.realm=id==='boss'?'boss':id;Snd.heat=1;UI.room();
}
function pack(x,y,bud){const L=[];let g=0;while(bud>0&&g++<9){const k=pick(ROST[G.room.id]);if(MO[k].c>bud+.6)continue;bud-=MO[k].c;const e=spawn(k,x+rnd(-90,90),y+rnd(-80,80));inside(e,e.r);L.push(e)}const a=L.filter(e=>e.k==='ant');a.forEach((e,i)=>{if(i)e.lead=a[i-1]})}
function wave(o){
  const R=G.room;R.wave++;let bud=6+R.n*1.7+run.realmN*2.8+R.wave;let g=0,mx=0;
  const i=R.ins;while(bud>0&&g++<30){const k=pick(ROST[R.id]);if(MO[k].c>bud+.6||(MO[k].c===3&&mx>1))continue;if(MO[k].c===3)mx++;bud-=MO[k].c;let x,y,t=0;do{x=rnd(i[0]+60,i[2]-60);y=rnd(i[1]+60,i[3]-60)}while(hypot(x-P.x,y-P.y)<330&&t++<20);spawn(k,x,y,o)}
}
function clearRoom(){const R=G.room;if(R.done)return;R.done=1;Snd.heat=0;Snd.play('mend');G.bl=G.bl.filter(b=>!b.team);G.zn=G.zn.filter(z=>!z.team);heal(3*up('heal'));if(B('c1'))heal(6);
  for(const l of R.lamps)l.on=1;if(Math.random()<.45||R.kind==='guard')dropWord(R.w/2+90,R.h/2+30);
  G.portal=R.exit?{x:R.exit.x,y:R.exit.y,t:0}:{x:R.w/2,y:R.h/2,t:0};UI.toast('The way opens','Step into the glass.')}

// ---------- the frame ----------
function update(dt){
  G.t+=dt;if(G.hs>0){G.hs-=dt;return}
  let w=dt;if(G.slow>0){G.slow-=dt;w*=.32}if(G.stop>0){G.stop-=dt;w=0}
  const R=G.room;R.t+=w;
  for(let i=G.tm.length-1;i>=0;i--){const q=G.tm[i];if(!q)continue;q.t-=w||dt*.0;if(q.t<=0){G.tm.splice(i,1);q.f();if(!inPlay())return}}
  player(G.slow>0&&P.hp>0?dt*.8:dt);
  if(P.hp<=0){fxStep(dt);cam(dt);return}
  allies(w);R_[R.id]&&R_[R.id](w);
  for(const e of G.en)enemy(e,w);
  // keep bodies apart
  for(let i=0;i<G.en.length;i++)for(let j=i+1;j<G.en.length;j++){const a=G.en[i],b=G.en[j];if(a.dead||b.dead||a.born>0||b.born>0)continue;const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.85;if(abs(dx)<m&&abs(dy)<m){const d=hypot(dx,dy)||1;if(d<m){const k=(m-d)/d*.5,wa=a.big?0:1,wb=b.big?0:1;a.x-=dx*k*wa;a.y-=dy*k*wa;b.x+=dx*k*wb;b.y+=dy*k*wb;
    const va=hypot(a.kx,a.ky),vb=hypot(b.kx,b.ky);if(max(va,vb)>330)[[a,va,b],[b,vb,a]].forEach(([p,v,q])=>{if(v>330)slam(q,v*.7,p),pair('maul','float')&&p.float>0&&hit(q,70,{x:p.x,y:p.y,kn:200,po:3})})}}}
  G.en=G.en.filter(e=>!e.dead||(e.dt+=dt)<.3);
  bullets(w);zones(w);rings(w);drops(dt);fxStep(dt);cam(dt);
  const alive=G.en.filter(e=>!e.dead).length;
  if(!R.done){
    if(R.kind==='waves'&&!alive){if(R.wave<R.waves)wave();else clearRoom()}
    if((R.kind==='guard'||R.kind==='boss')&&!G.en.some(e=>e.big&&!e.dead))clearRoom();
    if(R.kind==='boxes'&&R.boxes.every(b=>!b.on))clearRoom();
    if(R.kind==='cross'&&hypot(P.x-R.exit.x,P.y-R.exit.y)<120)clearRoom();
    G.idle+=dt;
    if(G.idle>90&&G.hint<1){G.hint=1;UI.toast('A hint',RL[R.id].hint?RL[R.id].hint[0]:'Watch its hands before it strikes.')}
    if(G.idle>180&&G.hint<2){G.hint=2;UI.toast('Tallow',RL[R.id].hint?RL[R.id].hint[1]:'Dash through it when it cracks.')}
    if(R.t>300&&!R.lean&&R.kind!=='guard'&&R.kind!=='boss'){R.lean=1;UI.toast('The night leans in','Tougher monsters. Better wax.');const k=pick(ROST[R.id]);for(let i=0;i<2;i++)spawn(k,P.x+(i?420:-420),P.y,{elite:1});G.en.forEach(e=>inside(e,e.r))}
  }else if(G.portal){G.portal.t+=dt;if(G.portal.t>.7&&hypot(P.x-G.portal.x,P.y-G.portal.y)<62){G.portal=null;later(0,()=>UI.after())}}
}
function slam(e,v,by){
  if(e.dead||e.slamT>G.t)return;e.slamT=G.t+.35;
  let d=(10+v*.042)*(1+.6*B('s1'))*(run.cls==='leadsmith'?1.4:1)*(run.words.includes('HEAVY')&&run.words.includes('BOUNCING')?2:1);
  hit(e,d,{slam:1,po:B('s4')?9:2.4,kn:0,back:1});Snd.play('slam',pan(e.x));shake(4);text(e.x,e.y-e.h-14,'Slam','#c9b4ff',15);shards(e.x,e.y-20,6,['#b9a4ff','#cfc8dd']);
  if(B('s2'))for(let i=0;i<6;i++)shot(e.x,e.y,i*TAU/6+.3,520,{team:0,r:7,d:12,life:.45,k:'needle',c:'#c9b4ff'});
}
function enemy(e,dt){
  if(e.fl>0)e.fl-=1/60;if(e.dead)return;
  if(e.born>0){e.born-=dt;return}
  e.cd-=dt*(e.big?1.15:1.2);e.turn-=dt;e.air-=dt;if(e.lt>0){e.lt-=dt;if(e.lt<=0)e.leash=null}
  if(e.coldT>0){e.coldT-=dt;if(e.coldT<=0)e.cold=0}
  if(e.burn>0){e.burn-=dt;e.bk=(e.bk||0)+dt;if(e.bk>.33){e.bk=0;hit(e,2.6*(1+.8*B('l4')),{dot:1,po:0});if(e.dead)return;if(rnd()<.5)G.pt.push({x:e.x+rnd(-12,12),y:e.y,z:rnd(10,50),vx:0,vy:0,vz:120,r:3,a:0,c:'#ff8a3c',t:.4})}}
  const sl=(e.cold>0?1-.09*e.cold:1)*(run.cls==='seamstress'&&e.stk?max(.45,1-.08*e.stk):1);
  const n0=hypot(e.kx,e.ky);
  if(e.crk>0){e.crk-=dt;if(e.crk<=0)e.poise=e.mxp}
  if(e.float>0)e.float-=dt;if(e.stun>0)e.stun-=dt;
  const calm=e.crk>0||e.stun>0||e.float>0;
  if(e.hop){const h=e.hop;h.t+=dt;const k=min(1,h.t/h.m);e.x=lerp(h.x0,h.x,k);e.y=lerp(h.y0,h.y,k);e.z=sin(k*PI)*150;if(k>=1){e.hop=null;e.z=0;solid(e,e.r)}return}
  if(calm){e.vx*=.8;e.vy*=.8;e.lg=null;if(e.s==='wind'){e.s='go';G.zn=G.zn.filter(z=>z.own!==e)}}
  else{
    let T=P;const cr=G.al.find(a=>a.k==='crumb'&&hypot(a.x-e.x,a.y-e.y)<460);if(cr){T=cr;if(hypot(cr.x-e.x,cr.y-e.y)<130)e.crumbT=G.t+.3}
    else if(has('sound')&&e.k!=='metronome'){T=G.noise?{x:G.noise.x,y:G.noise.y,heard:1}:{x:e.x+cos(e.face)*50,y:e.y+sin(e.face)*50}}
    else if(P.hush>0||P.snuff>0){T=e.lost||(e.lost={x:P.x+rnd(-90,90),y:P.y+rnd(-90,90)})}else e.lost=null;
    const d=hypot(T.x-e.x,T.y-e.y);
    if(e.s==='wind'){e.st-=dt;if(e.st<=0){e.s='rest';e.st=e.rest;e.fn&&e.fn()}}
    else if(e.lg){}
    else if(e.s==='rest'){e.st-=dt;e.vx*=.85;e.vy*=.85;if(e.st<=0)e.s='go'}
    else{if(e.turn<=0){const a=atan2(T.y-e.y,T.x-e.x);e.face+=angd(a,e.face)*min(1,dt*(e.shield?3.2:9))}if(!(cr&&d<60))AI[e.k](e,T,d,dt);else{e.vx*=.8;e.vy*=.8}}
  }
  let vx=e.vx*sl+e.kx,vy=e.vy*sl+e.ky;
  if(e.lg){const g=e.lg;g.t-=dt;vx+=g.vx;vy+=g.vy;if(!g.hit&&hypot(P.x-e.x,P.y-e.y)<e.r+24){g.hit=1;hurt(g.d,{x:e.x,y:e.y});if(g.pin&&P.dt<=0){P.root=.6}}if(P.twin>0&&0);if(g.t<=0)e.lg=null}
  if(G.grav&&!e.sureNow&&!e.fly&&(has('tilted')||G.room.tilty)){vx+=G.grav.x*(calm?120:38);vy+=G.grav.y*(calm?120:38)}
  e.x+=vx*dt;e.y+=vy*dt;const f=Math.exp(-2.9*dt);e.kx*=f;e.ky*=f;
  const n=solid(e,e.r);if(n){const q=-(e.kx*n[0]+e.ky*n[1]);if(q>250&&!e.big)slam(e,q);if(q>0){const b=run.words.includes('BOUNCING')?1.8:1.35;e.kx+=n[0]*q*b;e.ky+=n[1]*q*b}if(e.lg&&(n[0]*e.lg.vx+n[1]*e.lg.vy)<-300){e.lg=null;if(e.k==='goat'||e.k==='bob'){e.stun=max(e.stun,e.big?.8:1.2);shake(5);Snd.play('slam')}}}
  if(e.big&&P.dt<=0&&hypot(P.x-e.x,P.y-e.y)<e.r+12&&!calm)hurt(8*e.dm,{x:e.x,y:e.y});
}
function player(dt){
  const p=P;p.t+=dt;for(const k in p.cool)p.cool[k]=max(0,p.cool[k]-dt);
  ['inv','parry','snuff','hush','fb','twin','pyreT','fl','root','dim'].forEach(k=>{if(p[k]>0)p[k]-=dt});
  if(p.snuff<=0)p.snuffHit=0;if(p.spc>0)p.spc-=dt;p.sw=max(0,(p.sw||0)-dt*6);
  if(p.hp<=0)return;
  // aim
  if(touch.on){const e=near(p.x,p.y,560,1)[0];if(hypot(touch.ax,touch.ay)>.3)p.a=atan2(touch.ay,touch.ax);else if(e)p.a=atan2(e.y-p.y,e.x-p.x);else if(hypot(touch.mx,touch.my)>.2)p.a=atan2(touch.my,touch.mx);const D=e?min(420,hypot(e.x-p.x,e.y-p.y)):220;aim.x=p.x+cos(p.a)*D;aim.y=p.y+sin(p.a)*D}
  else{const c=G.cam,x=(mouse.x-innerWidth/2)/c.s,y=(mouse.y-innerHeight/2)/c.s,ca=cos(-c.a),sa=sin(-c.a);aim.x=c.x+x*ca-y*sa;aim.y=c.y+x*sa+y*ca;p.a=atan2(aim.y-(p.y-20),aim.x-p.x)}
  const i=G.room.ins;aim.x=clamp(aim.x,i[0]+20,i[2]-20);aim.y=clamp(aim.y,i[1]+20,i[3]-20);
  let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+touch.mx,my=(keys.KeyS?1:0)-(keys.KeyW?1:0)+touch.my;let l=hypot(mx,my);if(l>1){mx/=l;my/=l;l=1}
  const soft=keys.ShiftLeft||keys.ShiftRight||(touch.on&&l>0&&l<.55);
  const sp=236*CL[run.cls].sp*(1+.03*up('speed'))*(1+.03*rank())*(B('c2')?1.18:1)*(soft?.5:1)*(p.ch>0?.6:1)*(p.web>0?.5:1)*(p.root>0?0:1);if(p.web>0)p.web-=dt;
  p.vx=mx*sp;p.vy=my*sp;p.still=l>.1?0:p.still+dt;p.still2+=dt;if(B('h4')&&p.still2>1&&!p.pat){p.pat=1;G.fx.push({k:'blast',x:p.x,y:p.y,r:50,t:.3,m:.3,c:'#8fbcff'})}
  // dash
  p.dtc+=dt;if(p.dash<p.md&&p.dtc>.95){p.dash++;p.dtc=0}
  if((pressed.Space||touch.dash)&&p.dash>=1&&p.dt<=0&&!(p.root>0)){touch.dash=0;p.dash--;p.dtc=0;let a=l>.1?atan2(my,mx):p.a;
    const c=G.en.filter(e=>e.crk>0&&!e.dead&&hypot(e.x-p.x,e.y-p.y)<250&&abs(angd(atan2(e.y-p.y,e.x-p.x),a))<.7).sort((x,y)=>hypot(x.x-p.x,x.y-p.y)-hypot(y.x-p.x,y.y-p.y))[0];if(c)a=atan2(c.y-p.y,c.x-p.x);
    p.dx=cos(a);p.dy=sin(a);p.dt=c?max(.19,min(.34,hypot(c.x-p.x,c.y-p.y)/840+.06)):.19;p.slip=0;p.lun=0;p.dh=new Set;Snd.play('dash');noise(p.x,p.y,260);if(B('e1')){const g={x:p.x,y:p.y};later(.15,()=>{const e=near(g.x,g.y,360,1)[0];if(e)WF[run.w]({x:g.x,y:g.y,a:atan2(e.y-g.y,e.x-g.x),m:.8,ghost:1},2,1)});G.fx.push({k:'ghost',x:p.x,y:p.y,t:.5,m:.5})}}
  if(p.dt>0){p.dt-=dt;p.x+=p.dx*860*dt;p.y+=p.dy*860*dt;if(G.t*60%2<1)G.fx.push({k:'ghost',x:p.x,y:p.y,t:.22,m:.22});
    for(const e of G.en){if(e.dead||e.born>0||p.dh?.has(e))continue;if(hypot(e.x-p.x,e.y-p.y)<e.r+34){p.dh?.add(e);if(e.crk>0)finish(e);else{if(p.lun&&!p.lh.has(e)){p.lh.add(e);hit(e,p.lun,{x:p.x,y:p.y,kn:300,po:3})}if(run.cls==='cutter')e.turn=1.6;if(B('s3'))hit(e,8,{x:p.x-p.dx*20,y:p.y-p.dy*20,kn:520,po:1.5})}}}
    if(p.dt<=0){p.lun=0;p.inv=max(p.inv,.1);if(aw('fall'))blast(p.x,p.y,140,22,0,{kn:620,po:2,col:'#b9a4ff'})}
  }else{p.x+=(p.vx+p.kx)*dt;p.y+=(p.vy+p.ky)*dt;if(G.grav&&(has('tilted')||G.room.tilty)){p.x+=G.grav.x*36*dt;p.y+=G.grav.y*36*dt}}
  const f=Math.exp(-7*dt);p.kx*=f;p.ky*=f;solid(p,17);
  if(l>.1&&p.dt<=0){p.stp+=dt;if(p.stp>.36){p.stp=0;if(!soft)noise(p.x,p.y,105);if(has('sound')&&soft)G.pulses.push({x:p.x,y:p.y,r:0,m:60})}}
  p.hist.push({x:p.x,y:p.y});if(p.hist.length>90)p.hist.shift();
  // attack
  const W=WP[run.w],down=mouse.l||touch.fire;p.acd-=dt;
  if(p.heat>0&&!(run.w==='prism'&&down&&!p.hot))p.heat=max(0,p.heat-dt*.6);if(p.hot&&p.heat<=0)p.hot=0;
  if(HOLD[run.w]){
    if(down&&p.acd<=0&&p.dt<=0){p.ch=min(1.25,p.ch+dt/HOLD[run.w]);if(p.ch>=1&&!p.chf){p.chf=1;G.fx.push({k:'blast',x:p.x,y:p.y-30,r:46,t:.2,m:.2,c:'#fff'});Snd.play('tick')}if(touch.on&&p.ch>=1.02){rel()}}
    else if(p.ch>0)rel();
  }else if(down&&p.acd<=0&&p.dt<=0&&!p.hot){strike();p.acd=1/W.s;if(run.w==='prism'&&!(pair('prism','candle')&&G.al.some(a=>a.k==='candle'))){p.heat+=.042;if(p.heat>=1){p.hot=1;text(p.x,p.y-100,'Too hot','#ff8a5a',18);Snd.hiss(.5,3000,{v:.12})}}}
  function rel(){if(p.ch>.18){p.perf=run.w==='bow'&&p.ch>=.95&&p.ch<1.24;strike(min(1,p.ch));p.acd=.22}p.ch=0;p.chf=0}
  // special, abilities, stolen move
  if((mouse.rp||touch.sp)&&(p.spc<=0||B('c3'))){touch.sp=0;if(B('c3')&&p.spc>0){if(p.hp>8)p.hp-=4;else return}p.spc=W.cd;noise(p.x,p.y,340);WS[run.w]();if(run.w!=='blade')p.sw=1}
  for(const[key,s]of[['KeyE','E'],['KeyR','R']]){const id=run[s];if(pressed[key]||touch[s]){touch[s]=0;cast(id)}if(id==='ink'&&p.ink&&p.ink.key===undefined)p.ink.key=key}
  if(p.ink){const k=p.ink,q=k.pts[k.pts.length-1],d=q?hypot(aim.x-q[0],aim.y-q[1]):99;if(d>14){k.pts.push([aim.x,aim.y]);k.len+=q?d:0}if(k.len>780||!keys[k.key||'KeyE'])endInk()}
  if(pressed.KeyQ||touch.Q){touch.Q=0;useSteal()}
  if(run.steal&&aw('thief')){run.steal.r=(run.steal.r||0)+dt;if(run.steal.r>2.5){run.steal.r=0;run.steal.n=min(run.steal.m,run.steal.n+1)}}
  // flow, light, lantern
  p.fd+=dt;if(p.fd>2)p.flow=max(0,p.flow-dt*(B('f2')?3:6));
  if(B('c1')&&p.hp>12&&G.en.some(e=>!e.dead))p.hp-=1.4*dt;
  p.lb=(p.lb||0)+dt;const wd=aw('ember')?210:120;if((B('l1')||aw('ember'))&&p.lb>.4){p.lb=0;near(p.x,p.y,wd,20).forEach(e=>{hit(e,4,{dot:1,po:.1});burn(e,1)})}
  p.view=(has('shadow')||B('c4')?120+215*p.hp/p.mh:360)*(p.dim>0?.7:1);
  if(p.twin>0)p.tx=2*p.ax-p.x;
}
function finish(e){
  Snd.play('finish');G.hs=.09;shake(9);P.inv=max(P.inv,.4);P.flow=min(100,P.flow+15);P.dash=P.md;if(B('t3'))heal(5);
  const n=3+2*B('t1')+(aw('thief')?1:0);run.steal={k:e.steal,n,m:n};UI.steal();text(e.x,e.y-e.h-16,'Stole: '+STEAL[e.steal],'#ff9dbb',20);
  G.fx.push({k:'blast',x:e.x,y:e.y,r:130,t:.35,m:.35,c:'#fff'});near(e.x,e.y,130,9,e).forEach(f=>hit(f,24,{x:e.x,y:e.y,kn:340,area:1,po:2}));
  if(B('e3'))G.al.push({k:'ghost',x:e.x,y:e.y,t:5});
  if(e.big){e.crk=0;e.poise=e.mxp;hit(e,e.mh*(e.big>1?.05:.07),{po:0});e.s='go';e.cd=max(e.cd,.5);P.kx=-P.dx*420;P.ky=-P.dy*420;P.dt=0}else{e.hp=0;kill(e)}
}
function allies(dt){
  for(const a of G.al){a.t-=dt;
    if(a.k==='candle'){a.tk+=dt;if(a.tk>.4){a.tk=0;near(a.x,a.y,150*areaR(),30).forEach(e=>hit(e,3.2,{area:1,dot:1,po:.1}))}}
    if(a.k==='wax'&&hypot(P.x-a.x,P.y-a.y)<44&&P.dt<=0){P.web=.15}
    if(a.k==='ink'){a.tk+=dt;if(a.tk>.25){a.tk=0;for(const e of G.en)if(!e.dead&&e.born<=0&&a.pts.some(p=>hypot(p[0]-e.x,p[1]-e.y)<e.r+16)){hit(e,(a.hot?7.5:3.75),{area:1,dot:1,po:.3});e.cold=max(e.cold,3);e.coldT=.5;if(a.hot)burn(e,1)}}
      for(const b of G.bl)if(b.team&&a.pts.some(p=>hypot(p[0]-b.x,p[1]-b.y)<18))b.life=0}
    if(a.k==='ant'){const e=near(a.x,a.y,230,1)[0];if(e){a.a+=angd(atan2(e.y-a.y,e.x-a.x),a.a)*.12}a.x+=cos(a.a)*230*a.q*dt;a.y+=sin(a.a)*230*a.q*dt;a.cd-=dt;const h=near(a.x,a.y,16,1)[0];if(h&&a.cd<=0){a.cd=.4/a.q;hit(h,9,{x:a.x,y:a.y,po:.6})}}
    if(a.k==='well'){for(const e of G.en)if(!e.dead&&e.born<=0){const d=hypot(a.x-e.x,a.y-e.y);if(d<270&&d>10){const k=(e.big?90:900)*dt;e.kx+=(a.x-e.x)/d*k;e.ky+=(a.y-e.y)/d*k}}}
    if(a.k==='ghost'){const e=near(a.x,a.y,420,1)[0];a.cd=(a.cd||0)-dt;if(e){const d=hypot(e.x-a.x,e.y-a.y);if(d>85){a.x+=(e.x-a.x)/d*210*dt;a.y+=(e.y-a.y)/d*210*dt}if(a.cd<=0){a.cd=.5;arc({x:a.x,y:a.y,a:atan2(e.y-a.y,e.x-a.x),m:1,ghost:1},100,2,16,{w:0,kn:90})}}}
  }
  G.al=G.al.filter(a=>a.t>0);
  if(P.ink)for(const b of G.bl)if(b.team&&P.ink.pts.some(p=>hypot(p[0]-b.x,p[1]-b.y)<16))b.life=0;
}
function bullets(dt){
  for(const b of G.bl){
    const s=b.team?(B('h3')?.7:1):1;
    if(b.home){const e=near(b.x,b.y,420,1)[0];if(e){const v=hypot(b.vx,b.vy),a=atan2(b.vy,b.vx),n=a+clamp(angd(atan2(e.y-b.y,e.x-b.x),a),-7*dt,7*dt);b.vx=cos(n)*v;b.vy=sin(n)*v}}
    if(b.boom&&b.life<.6&&!b.bk){b.bk=1;b.hs=null}if(b.bk){const a=atan2(P.y-b.y,P.x-b.x);b.vx=cos(a)*760;b.vy=sin(a)*760;b.life=max(b.life,.05);if(hypot(P.x-b.x,P.y-b.y)<34)b.life=0}
    b.x+=b.vx*dt*s;b.y+=b.vy*dt*s;b.life-=dt;
    const i=G.room.ins;let n=null;if(b.x<i[0]||b.x>i[2])n=[1,0];else if(b.y<i[1]||b.y>i[3])n=[0,1];else for(const o of G.room.obs)if(hypot(o.x-b.x,o.y-b.y)<o.r+4){const d=hypot(o.x-b.x,o.y-b.y);n=[(b.x-o.x)/d,(b.y-o.y)/d];break}
    if(n&&b.k!=='wave'&&!b.bk){const can=(b.bn||0)+(!b.team&&run.words.includes('BOUNCING')?2:0)-(b.bd||0);if(can>0&&!b.team){b.bd=(b.bd||0)+1;const q=b.vx*n[0]+b.vy*n[1];b.vx-=2*q*n[0];b.vy-=2*q*n[1];b.x+=b.vx*dt*2;b.y+=b.vy*dt*2}else{if(b.k==='needle'&&!b.team&&!b.pierce&&run.w==='needle')G.al.push({k:'pin',x:b.x,y:b.y,t:14});b.life=0;b.wall=1}}
    if(b.team){if(b.life>0&&hypot(P.x-b.x,(P.y-18)-b.y)<b.r+13){if(P.dt<=0||!P.slip)hurt(b.d,{x:b.x-b.vx,y:b.y-b.vy});if(b.web&&P.dt<=0)P.web=1.4;if(P.dt<=0)b.life=0}}
    else if(b.life>0)for(const e of G.en){if(e.dead||e.born>0||b.hs?.has(e))continue;if(hypot(e.x-b.x,(e.y-16)-b.y)<e.r+b.r){(b.hs=b.hs||new Set).add(e);
      if(b.R){b.life=0;break}
      const m=b.k==='moth'&&pair('moth','candle')&&G.al.some(a=>a.k==='candle'&&hypot(a.x-b.x,a.y-b.y)<240)?2:1;
      hit(e,b.d*m,{w:b.w0?0:1,x:b.x-b.vx*.05,y:b.y-b.vy*.05,kn:b.kn||60,po:b.po??1,crit:b.crit,ghost:b.ghost,rip:b.rip});
      if(b.k==='needle'&&!b.pierce&&run.w==='needle'&&!e.dead){e.stk=min(14,e.stk+1)}
      if(!b.pierce){b.life=0;break}}}
    if(b.life<=0&&b.R)blast(b.x,b.y,b.R,b.d,0,{w:1,kn:210,po:2.2,burn:b.k==='fire',ghost:b.ghost,col:b.c});
    if(b.life<=0&&b.k==='needle'&&!b.wall&&!b.hs&&!b.team&&!b.pierce&&run.w==='needle')G.al.push({k:'pin',x:b.x,y:b.y,t:14});
  }
  G.bl=G.bl.filter(b=>b.life>0);
}
function zones(dt){
  for(const z of G.zn){z.t-=dt;if(z.t>0)continue;
    if(z.k==='c'){if(z.d)blast(z.x,z.y,z.r,z.d,z.team,{both:z.both});z.cb&&z.cb(z);if(z.snuff)for(const l of G.room.lamps)if(hypot(l.x-z.x,l.y-z.y)<z.r+20)l.on=0}
    else if(z.d){G.fx.push({k:'beam',x:z.x,y:z.y-10,x2:z.x+cos(z.a)*z.len,y2:z.y+sin(z.a)*z.len-10,t:.18,m:.18,c:z.grab?'#d9d3c4':'#ff5a4a',w:z.w*.8});Snd.play('laser',pan(z.x));if(segDist(P.x,P.y,z.x,z.y,z.x+cos(z.a)*z.len,z.y+sin(z.a)*z.len)<z.w+12){const f=P.dt<=0&&P.inv<=0;hurt(z.d,{x:z.x,y:z.y,nokn:z.grab});if(z.grab&&f){const a=atan2(z.y-P.y,z.x-P.x);P.kx+=cos(a)*620;P.ky+=sin(a)*620;P.dim=3}}}}
  G.zn=G.zn.filter(z=>z.t>0);
}
function rings(dt){
  for(const r of G.rg){r.r+=r.v*dt;
    if(r.team){const d=hypot(P.x-r.x,P.y-r.y);if(!r.hit.has(P)&&abs(d-r.r)<r.w){if(P.dt>0)r.hit.add(P);hurt(r.d,{x:r.x,y:r.y});r.hit.add(P)}}
    else for(const e of G.en)if(!e.dead&&e.born<=0&&!r.hit.has(e)&&abs(hypot(e.x-r.x,e.y-r.y)-r.r)<r.w+e.r){r.hit.add(e);let d=r.d,st=r.st||0;if(r.toll)e.tollT=G.t+2.5;else if(r.wp&&e.tollT>G.t&&pair('bell','toll')){e.tollT=0;d+=50;st=2;text(e.x,e.y-e.h,'Peal','#ffd98a',19)}
      hit(e,d,{w:r.wp,area:1,x:r.x,y:r.y,kn:r.kn||90,po:r.st?3:1.6,ghost:r.ghost});if(st)e.stun=max(e.stun,st/(e.big?4:1))}}
  G.rg=G.rg.filter(r=>r.r<r.m);
  for(const p of G.pulses)p.r+=640*dt;G.pulses=G.pulses.filter(p=>p.r<p.m);
}
const slots=()=>2+(run.cls==='inkwright'?1:0)+B('p2');
function drops(dt){
  for(const i of G.dr){i.t+=dt;const d=hypot(P.x-i.x,P.y-i.y);
    if(i.k==='wax'){if(i.t>.35&&(d<330||G.room.done)){const v=min(900,300+i.t*500);i.x+=(P.x-i.x)/d*v*dt;i.y+=(P.y-i.y)/d*v*dt}if(d<26&&i.t>.3){i.gone=1;run.wax+=i.v*(1+.12*up('greed'));Snd.tone(rnd(900,1200),.06,{v:.04})}}
    else if(i.k==='light'){if(d<46){i.gone=1;heal(8);Snd.play('pickup')}}
    else if(d<54){if(run.words.length<slots()){i.gone=1;takeWord(i.w)}else{i.near=1;if(pressed.KeyF||touch.F){touch.F=0;pressed.KeyF=0;i.gone=1;const o=run.words.shift();takeWord(i.w);G.dr.push({k:'word',w:o,x:P.x+rnd(-80,80),y:P.y+70,t:0})}}}else i.near=0}
  G.dr=G.dr.filter(i=>!i.gone);
}
function takeWord(w){const b=COMB.filter(c=>c[0].every(x=>run.words.includes(x))).length;run.words.push(w);Snd.play('power');UI.toast(w[0]+w.slice(1).toLowerCase(),WORDS[w].d);UI.hud(1);const c=COMB.filter(c=>c[0].every(x=>run.words.includes(x)));if(c.length>b)later(1.6,()=>UI.toast(c[c.length-1][1],c[c.length-1][2]))}
const COMB=[[['BURNING','FREEZING'],'Words combine: Thermal shock','Freezing a burning enemy bursts it.'],[['BURNING','CHAINING'],'Words combine: Wildfire','Arcs carry the fire with them.'],[['HEAVY','BOUNCING'],'Words combine: Wrecking ball','Slams hit twice as hard.']];

// ---------- what makes each realm different ----------
const R_={
  shadow(dt){lamps()},
  boss(dt){lamps();if(G.room.tilty){G.gt-=dt;if(G.gt<=0){G.gt=6;const a=pick([0,PI/2,PI,-PI/2]);warnTip(a,()=>tipAll(a))}}},
  tilted(dt){
    if(G.room.kind!=='guard'&&!G.room.done){G.gt-=dt;if(G.gt<=0){G.gt=9;const a=pick([0,PI/2,PI,-PI/2].filter(a=>abs(angd(a,atan2(G.grav.y,G.grav.x)))>.1));warnTip(a,()=>tipAll(a))}}},
  tiny(dt){const R=G.room;if(R.done||R.kind==='guard')return;R.bt-=dt;if(R.bt<=0){R.bt=max(2.2,5.2-R.t*.03);const e=G.hint>1?near(P.x,P.y,700,1)[0]:null,x=e?e.x:P.x+P.vx*.55+rnd(-40,40),y=e?e.y:P.y+P.vy*.55+rnd(-40,40);zone(x,y,138,1.35,20*(1+.1*run.realmN),{both:1,fall:3})}},
  sound(dt){const R=G.room;if(G.noise){G.noise.t-=dt;if(G.noise.t<=0)G.noise=null}
    for(const b of R.boxes){if(!b.on)continue;b.t-=dt;if(b.t<=0){b.t=G.hint?1.6:2.6;G.pulses.push({x:b.x,y:b.y,r:0,m:G.hint?420:210});const d=hypot(b.x-P.x,b.y-P.y);[0,4,7,12].forEach((n,i)=>Snd.tone(784*2**(n/12),.3,{v:.11*clamp(1.25-d/1300,.12,1),pan:pan(b.x),at:Snd.ac?Snd.ac.currentTime+i*.13:0}))}
      if(hypot(b.x-P.x,b.y-P.y)<96){b.p+=dt/2.6;if(b.p>=1){b.on=0;G.idle=0;Snd.play('mend');UI.toast('Silenced',R.boxes.filter(q=>q.on).length+' left');noise(b.x,b.y,900);G.noise={x:b.x,y:b.y,t:5};pack(b.x+(b.x<R.w/2?560:-560),R.h/2,3+run.realmN*.7);UI.room()}}else b.p=max(0,b.p-dt*.3)}}
};
function lamps(){for(const l of G.room.lamps)if(!l.on&&hypot(l.x-P.x,l.y-P.y)<70){l.on=1;heal(3);G.idle=0;Snd.play('power');shards(l.x,l.y-60,12,['#ffb05e','#ff7a2e'])}}
function weightsStep(dt){const R=G.room;
  for(const w of R.weights){if(w.t){w.t-=dt}const v0=hypot(w.vx,w.vy);if(G.grav&&(R.id==='tilted'||R.tilty)){w.vx+=G.grav.x*190*dt;w.vy+=G.grav.y*190*dt}w.x+=w.vx*dt;w.y+=w.vy*dt;const f=Math.exp(-.75*dt);w.vx*=f;w.vy*=f;w.a=(w.a||0)+w.vx*dt*.02;
    const n=solid(w,w.r);if(n){const q=-(w.vx*n[0]+w.vy*n[1]);if(q>0){w.vx+=n[0]*q*1.35;w.vy+=n[1]*q*1.35;if(q>260){Snd.play('slam',pan(w.x));shake(3)}}}
    const v=hypot(w.vx,w.vy);if(v>150)for(const e of G.en)if(!e.dead&&e.born<=0&&!e.hop&&hypot(e.x-w.x,e.y-w.y)<e.r+w.r&&!(e.wt2>G.t)){e.wt2=G.t+.5;hit(e,w.d&&v>600?w.d:22+v*.06,{x:w.x,y:w.y,kn:v*.8,po:3.5,slam:1,area:1});w.vx*=.8;w.vy*=.8;Snd.play('slam',pan(w.x))}
    const d=hypot(P.x-w.x,P.y-w.y);if(d<w.r+17){if(v>260&&!w.anvil&&!(w.p&&(w.vx*(P.x-w.x)+w.vy*(P.y-w.y))<0))hurt(11,{x:w.x,y:w.y});else{P.x=w.x+(P.x-w.x)/(d||1)*(w.r+17);P.y=w.y+(P.y-w.y)/(d||1)*(w.r+17)}}}
  R.weights=R.weights.filter(w=>w.t===undefined||w.t>0)}
function fxStep(dt){weightsStep(G.stop>0?0:G.slow>0?dt*.32:dt);
  for(const f of G.fx)f.t-=dt;G.fx=G.fx.filter(f=>f.t>0);for(const t of G.tx)t.t+=dt;G.tx=G.tx.filter(t=>t.t<.8);
  for(const p of G.pt){p.t-=dt;p.vz-=620*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=dt*7;if(p.z<0){p.z=0;p.vz*=-.4;p.vx*=.6;p.vy*=.6}}G.pt=G.pt.filter(p=>p.t>0);G.shake=max(0,G.shake-dt*34)}
function cam(dt){const c=G.cam,W=innerWidth,H=innerHeight;c.s=max(sqrt(W*H/(1180*740)),W/1920,H/1080,.42);const k=1-Math.exp(-7*dt),lx=touch.on?0:clamp((mouse.x-W/2)/W,-.5,.5)*170,ly=touch.on?0:clamp((mouse.y-H/2)/H,-.5,.5)*120;
  c.x+=(P.x+lx-c.x)*k;c.y+=(P.y-20+ly-c.y)*k;const hw=W/2/c.s,hh=H/2/c.s;c.x=clamp(c.x,min(hw,G.room.w/2),max(G.room.w-hw,G.room.w/2));c.y=clamp(c.y,min(hh,G.room.h/2),max(G.room.h-hh,G.room.h/2));
  const ta=G.grav&&(has('tilted')||G.room.tilty)?G.grav.x*.028:0;c.a+=(ta-c.a)*k*.4}
