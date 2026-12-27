'use strict';
// ---------- monsters: each has its own way of moving and attacking ----------
const N=()=>Net.count(), DF=()=>DIFF[run.dif];
function spawn(k,x,y,o={}){
  const m=MO[k],st=run.realmN,D=DF(),n=N()-1,hm=(m.big?(2.5+.5*st)*(1+.95*n):(1.15+.4*st)*(1+.3*n))*D.hp*(o.elite?1.5:1);
  const e={id:G.eid=(G.eid||0)+1,k,...m,x,y,vx:0,vy:0,kx:0,ky:0,mh:m.hp*hm,hp:m.hp*hm,dm:(m.big?1.1+.1*st:1.45+.2*st)*D.dm*(1+.08*n)*(o.elite?1.25:1),cdm:(m.big?1.1:1.15)*D.cd*(1+.08*n),mxp:(m.big?46+10*st:m.c*2.6+1.6)*(m.big?1+.6*n:1),face:PI,s:'go',st:rnd(.3,1.2),cd:rnd(.4,1.6),born:o.now?0:m.big?.1:.8,stun:0,float:0,air:0,turn:0,burn:0,cold:0,coldT:0,crk:0,stk:0,fl:0,dead:0,dt:0,ph:rnd(TAU),crumbT:0,holeT:0,n1:0,n2:0,rv:0,...o};
  e.name=m.n;e.poise=e.mxp;e.sureNow=m.sure;e.shieldUp=m.shield;if(o.elite){const x=e.ax=o.ax||1+floor(rnd(AX.length-1));e.name=AX[x].n+' '+m.n;e.h*=1.2;e.arm=e.mha=e.mh*(x===2?1.3:.4);if(x===3){e.sp*=1.35;e.cdm*=1.3}}
  G.en.push(e);return e;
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
  chandelier(e,T,d){go(e,T,d<230?-e.sp*.5:e.sp);if(e.cd<=0&&d<620){e.cd=3.4;wind(e,.4,()=>{for(let i=0;i<5;i++)later(i*.1,()=>{if(!e.dead)zone(T.x+rnd(-130,130),T.y+rnd(-110,110),52,.8,dmgOf(e),{col:'#ffb05e',end:'wax'})})},.8)}},
  ant(e,T,d,dt){const L=e.lead&&!e.lead.dead?e.lead:null;
    if(!L){const it=G.dr.filter(i=>i.k==='word'||i.k==='light')[0];if(it&&hypot(it.x-e.x,it.y-e.y)<260){go(e,it,e.sp);if(hypot(it.x-e.x,it.y-e.y)<26){it.gone=1;text(e.x,e.y-60,'Carried off','#999')}return}}
    const Q=L?{x:L.x-cos(L.face)*42,y:L.y-sin(L.face)*42}:T;if(!L||hypot(Q.x-e.x,Q.y-e.y)>8)go(e,Q,e.sp*(L?1.25:1),L?0:sin(G.t+e.ph)*.5);if(d<62&&e.cd<=0){wind(e,.3,()=>lunge(e,e.face,380,.2,dmgOf(e)),.6);e.cd=1.4}},
  spider(e,T,d){if(e.cd<=0&&d<480){if(e.n1++%2){e.cd=2;wind(e,.4,()=>{Snd.play('shot',pan(e.x));for(let i=-1;i<2;i++)shot(e.x,e.y,e.face+i*.24,330,{d:6*e.dm,c:'#d8d4c4',web:1,r:9})},.5)}else{const x=T.x,y=T.y;zone(x,y,86,.85,dmgOf(e),{own:e});wind(e,.3,()=>{e.hop={x0:e.x,y0:e.y,x,y,t:0,m:.55}},1.3);e.cd=3}}else go(e,T,e.sp,d<240?1.6:0)},
  wasp(e,T,d){if(e.cd<=0&&d<560){const a=atan2(T.y+P.vy*.25-e.y,T.x+P.vx*.25-e.x);line(e.x,e.y,a,600,11,.75,0,{own:e,warn:1});wind(e,.75,()=>{lunge(e,a,1150,.5,dmgOf(e));e.lg.pin=1},1.1);e.cd=3}else go(e,T,e.sp,d<330?1.45*sign(sin(e.ph)):0)},
  bat(e,T,d){const h=hypot(P.x-e.x,P.y-e.y);if(!T.heard){go(e,{x:e.x+cos(G.t*.7+e.ph)*90,y:e.y+sin(G.t*.9+e.ph)*90},e.sp*.35);return}go(e,T,e.sp,sin(G.t*4+e.ph)*.7);if(h<80&&e.cd<=0){face(e,P);wind(e,.3,()=>lunge(e,e.face,520,.3,dmgOf(e)),.8);e.cd=1.7;yell(e)}},
  listener(e,T,d){const h=hypot(P.x-e.x,P.y-e.y);if(!T.heard){e.vx*=.8;e.vy*=.8;if(h>60)return}if(e.cd<=0&&(d<420||h<80)){const a=h<110?atan2(P.y-e.y,P.x-e.x):e.face;yell(e);line(e.x,e.y,a,430,e.r+4,.5,0,{own:e,warn:1});wind(e,.5,()=>lunge(e,a,900,.46,dmgOf(e)),1.2);e.cd=2.6}else if(d>30)go(e,T,e.sp*1.5)},
  choir(e,T,d){if(T.heard)go(e,T,e.sp);else{e.vx*=.9;e.vy*=.9}if(e.cd<=0&&(T.heard||hypot(P.x-e.x,P.y-e.y)<260)){e.cd=3.6;yell(e);wind(e,.55,()=>{Snd.play('bell',pan(e.x));ring(e.x,e.y,430,250,dmgOf(e),{c:'#e79aa8',w:15});G.pulses.push({x:e.x,y:e.y,r:0,m:430})},1)}},
  // space
  jelly(e,T,d){go(e,T,e.sp,sin(G.t+e.ph)*1.2);if(e.cd<=0&&d<430){e.cd=4;wind(e,.7,()=>{Snd.play('laser',pan(e.x));for(let i=0;i<3;i++)line(e.x,e.y,G.t+i*TAU/3,330,11,.5,dmgOf(e))},1)}},
  hound(e,T,d){ // circles, then cuts across you and leaves cold fire behind
    if(e.cd<=0&&d<460){const a=atan2(T.y+T.vy*.3-e.y,T.x+T.vx*.3-e.x);line(e.x,e.y,a,520,e.r,.5,0,{own:e,warn:1});e.cd=2.8;Snd.play('growl',pan(e.x));wind(e,.5,()=>{lunge(e,a,980,.5,dmgOf(e));for(let i=1;i<5;i++)later(i*.1,()=>!e.dead&&haz({k:'h',x:e.x,y:e.y,r:34,t:.25,life:2.6,d:6*e.dm,c:'#5fb8ff'}))},.7)}else go(e,T,e.sp,d<330?1.35*sign(sin(e.ph)):.3)},
  gazer(e,T,d){if(e.cd<=0&&d<900){e.cd=4.2;const a=atan2(T.y+T.vy*.35-e.y,T.x+T.vx*.35-e.x);e.face=a;line(e.x,e.y-6,a,1500,12,1.05,dmgOf(e),{own:e});wind(e,1.05,()=>{},.8)}else if(d<230&&e.n1<G.t){e.n1=G.t+5;const x=e.x,y=e.y;e.hidn=1;e.born=.45;const a=atan2(e.y-T.y,e.x-T.x)+rnd(-.8,.8);e.x+=cos(a)*420;e.y+=sin(a)*420;inside(e,60);G.fx.push({k:'blast',x,y,r:70,t:.3,m:.3,c:'#9db4ff'})}else go(e,T,d<420?-e.sp:e.sp*.7,.8)},
};
function reach(e){const a=e.face;line(e.x,e.y,a,215,30,.6,dmgOf(e),{own:e,grab:1});wind(e,.6,()=>{},1.2);e.cd=2.6;Snd.play('growl',pan(e.x))}
const yell=e=>{Snd.play('growl',pan(e.x));G.pulses.push({x:e.x,y:e.y,r:0,m:150})};
function fan(e,n,w,v){Snd.play('shot',pan(e.x));for(let i=0;i<n;i++)shot(e.x,e.y-10,e.face+(i/(n-1)-.5)*w,v,{d:9*e.dm,r:9,c:'#ff8a6a'})}
function warnTip(a,cb){if(Net.cast)Net.ev(['w',a]);G.fx.push({k:'tipwarn',a,t:1,m:1});Snd.play('tick');later(1,cb)}
function tipAll(a){if(Net.cast)Net.ev(['t',a]);G.grav={x:cos(a),y:sin(a)};shake(12);Snd.play('slam');for(const e of G.en)if(!e.sureNow){e.kx+=cos(a)*620;e.ky+=sin(a)*620;e.s='go'}for(const w of G.room.weights||[]){w.vx+=cos(a)*520;w.vy+=sin(a)*520}if(P.dt<=0){P.kx+=cos(a)*330;P.ky+=sin(a)*330}}

// ---------- rooms ----------
const FLOORS={shadow:[.075,.135,.925,.86],tilted:[.055,.085,.945,.895],tiny:[.012,.03,.988,.97],sound:[.07,.12,.93,.885],boss:[.09,.13,.91,.86],self:[.09,.13,.91,.86],space:[.165,.11,.835,.875],draft:[.075,.13,.925,.85]};
function makeRoom(id,n,seed=floor(rnd(1e9))+1,hard=0){
  const mr=Math.random;Math.random=seeded(seed);try{layout(id,n)}finally{Math.random=mr}
  const R=G.room;R.hard=hard;ME.x+=(Net.index()-(N()-1)/2)*52;if(!R.wide)solid(ME,17);else ME.y+=Net.index()*50;
  if(!Net.client)populate(R);if(n<2&&R.kind!=='boss')dropWeapon(R.wide?620:R.w/2+(n?-1:1)*330,R.h/2+rnd(-60,60));
  G.cam.x=ME.x;G.cam.y=ME.y;Snd.realm=id;Snd.heat=1;UI.room();
}
function layout(id,n){
  const wide=id==='tiny'&&n<2,W=wide?3840:1920,H=1080,f=FLOORS[id],R={id,n,w:W,h:H,wide,ins:[f[0]*1920,f[1]*H,W-(1-f[2])*1920,f[3]*H],obs:[],weights:[],lamps:[],boxes:[],traps:[],kind:n>=2?'guard':id==='tiny'?'cross':id==='sound'?'boxes':'waves',wave:0,done:0,t:0};
  if(RL[id].boss)R.kind='boss';P=ME;Net.gone.clear();Net.hits.clear();
  Object.assign(G,{room:R,en:[],bl:[],zn:[],rg:[],fx:[],dr:[],tm:[],al:[],pulses:[],noise:null,idle:0,hint:0,grav:null,gt:7,portal:null,doors:[],slow:0,stop:0});
  const ob=(x,y,k,r,h)=>R.obs.push({x,y,k,r,h});
  const free=(x,y,d)=>R.obs.every(o=>hypot(o.x-x,o.y-y)>o.r+d)&&hypot(x-P.x,y-P.y)>210&&(wide||hypot(x-W/2,y-H/2)>210);
  P.x=wide?150:W/2;P.y=wide?H/2:H*.72;P.kx=P.ky=P.vx=P.vy=0;P.hist=[];P.twin=0;P.ink=null;P.fb=0;P.snuff=0;P.hush=0;P.atk=null;P.dt=0;P.ctr=0;P.mx=P.my=0;P.trail=[];if(P.down){P.down=0;P.hp=P.mh*.4}
  if(id==='shadow'){[[.24,.3],[.76,.3],[.24,.72],[.76,.72],[.5,.42]].slice(0,n===2?4:5).forEach(([x,y])=>R.lamps.push({x:x*W,y:y*H,on:0}));for(let i=0;i<6;i++)for(let k=0;k<9;k++){const x=rnd(260,W-260),y=rnd(240,H-240);if(free(x,y,120)&&R.lamps.every(l=>hypot(l.x-x,l.y-y)>150)){const q=pick(['tomb','tomb','pillar','angel']);ob(x,y,q,30,q==='angel'?142:104);break}}}
  if(id==='tilted'){G.grav={x:1,y:0};if(n<2)[[.3,.35],[.7,.35],[.3,.68],[.7,.68]].forEach(([x,y])=>{if(Math.random()<.75)ob(x*W,y*H,'pillar',36,120)});for(let i=0;i<(n===2?3:4);i++)R.weights.push({x:rnd(400,W-400),y:rnd(250,H-250),r:29,vx:0,vy:0})}
  if(id==='tiny'){const c=wide?16:4;for(let i=0;i<c;i++)for(let k=0;k<12;k++){const x=rnd(420,W-320),y=rnd(150,H-130);if(free(x,y,150)){const q=pick(['cup','bread','bread']);ob(x,y,q,q==='cup'?74:62,q==='cup'?170:125);break}}if(wide)R.exit={x:W-130,y:H/2};R.bt=4}
  if(id==='sound'){for(let i=0;i<(n===2?3:7);i++)for(let k=0;k<9;k++){const x=rnd(280,W-280),y=rnd(250,H-250);if(free(x,y,120)){ob(x,y,'pillar',34,118);break}}
    if(n<2)[[.2,.28],[.8,.3],[.5,.2],[.18,.75],[.82,.75]].sort(()=>rnd()-.5).slice(0,n+2).forEach(([x,y])=>R.boxes.push({x:x*W,y:y*H,p:0,on:1,t:rnd(2)}));R.obs=R.obs.filter(o=>R.boxes.every(b=>hypot(b.x-o.x,b.y-o.y)>120))}
  if(id==='boss')[[.24,.3],[.76,.3],[.24,.74],[.76,.74]].forEach(([x,y])=>R.lamps.push({x:x*W,y:y*H,on:1}));
  if(id==='space'){const c=n===2?0:n+2;for(let i=0;i<c;i++)for(let k=0;k<14;k++){const x=rnd(R.ins[0]+190,R.ins[2]-190),y=rnd(R.ins[1]+150,R.ins[3]-150);if(free(x,y,190)){ob(x,y,'planet',46,120);break}}}
  furnish(R,free,ob);if(R.kind!=='guard'&&R.kind!=='boss')R.next=makeDoors(R);
}
function populate(R){const{id,n,w:W,h:H}=R,D={...DF()};D.bud*=R.hard?1.75:1.35;
  if(R.kind==='waves'){R.waves=(n?3:2)+(run.dif==='hell'?1:0);wave()}
  if(R.kind==='cross')for(let i=0;i<6+n;i++)pack(760+i*(W-1150)/(6+n),rnd(250,H-250),(3.2+n*1.2+run.realmN*.8)*D.bud*(1+.4*(N()-1)));
  if(R.kind==='boxes')for(let i=0;i<3+n;i++)pack(rnd(300,W-300),rnd(250,H*.55),(3+run.realmN*.75)*D.bud*(1+.4*(N()-1)));
  if(R.kind==='guard'||R.kind==='boss'){const g=spawn(R.kind==='boss'?RL[id].boss:GUARD[id],W/2,H*.32);g.cd=2;UI.bossBar(g)}
}
const pool=()=>Object.keys(WP).filter(k=>meta.unl.includes(k)||k===CL[run.cls].w);
function dropWeapon(x,y,not=[]){const L=pool().filter(k=>k!==run.w&&!not.includes(k));if(L.length){const w=pick(L);G.dr.push({k:'wep',w,x,y,t:0});return w}}
function pack(x,y,bud){const L=[];let g=0;while(bud>0&&g++<9&&G.en.length<40){const k=pick(ROST[G.room.id]);if(MO[k].c>bud+.6)continue;bud-=MO[k].c;const e=spawn(k,x+rnd(-90,90),y+rnd(-80,80));inside(e,e.r);L.push(e)}if(L.length&&Math.random()<eliteRate())L[0]=promote(L[0]);const a=L.filter(e=>e.k==='ant');a.forEach((e,i)=>{if(i)e.lead=a[i-1]})}
const eliteRate=()=>(run.realmN||G.room.n?.1+.05*run.realmN+(run.dif==='extreme'?.1:run.dif==='hell'?.2:0):0)+(G.room.hard?.25:0);
const promote=e=>{G.en=G.en.filter(q=>q!==e);return spawn(e.k,e.x,e.y,{elite:1})};
function wave(o){
  const R=G.room;R.wave++;let bud=(6.4+R.n*1.8+run.realmN*1.8+R.wave*1.2)*DF().bud*(R.hard?1.8:1.4)*(1+.45*(N()-1));let g=0,mx=0;const er=eliteRate();
  const i=R.ins;while(bud>0&&g++<30){const k=pick(ROST[R.id]);if(MO[k].c>bud+.6||(MO[k].c===3&&mx>2))continue;if(MO[k].c===3)mx++;bud-=MO[k].c;let x,y,t=0;do{x=rnd(i[0]+60,i[2]-60);y=rnd(i[1]+60,i[3]-60)}while(all().some(p=>hypot(x-p.x,y-p.y)<330)&&t++<20);if(G.en.length<26)spawn(k,x,y,MO[k].c>1&&Math.random()<er?{elite:1}:o)}
}
function clearRoom(){const R=G.room;if(R.done)return;R.done=1;Snd.heat=0;Snd.play('mend');G.bl=G.bl.filter(b=>!b.team);G.zn=G.zn.filter(z=>!z.team);
  if(ME.down){ME.down=0;ME.hp=ME.mh*.4;ME.inv=2}heal(3*up('heal'));if(run.b.c1)heal(6);
  for(const l of R.lamps)l.on=1;const X=R.exit?R.exit.x-150:R.w/2,Y=R.exit?R.exit.y:R.h/2;if(Math.random()<.35||R.kind==='guard')dropWord(X+110,Y+90);
  if(R.kind==='guard'||R.kind==='boss'){const w=dropWeapon(X-190,Y+20);dropWeapon(X+190,Y+20,[w]);if(R.kind==='boss')dropWord(X-110,Y+90)}
  if(R.next){G.doors=R.next;R.obs=R.obs.filter(o=>G.doors.every(d=>hypot(d.x-o.x,d.y-o.y)>o.r+80));R.traps=[];return UI.toast('Choose a door','Each one shows what waits behind it.')}
  G.portal=R.exit?{x:R.exit.x,y:R.exit.y,t:0}:{x:R.w/2,y:R.h/2-(R.kind==='waves'||R.kind==='boxes'?0:60),t:0};UI.toast('The way opens',G.dr.length?'Take what is on the floor, then step into the glass.':'Step into the glass.')}
// things that unlock more for every later run
const lockedW=()=>Object.keys(WP).filter(k=>!meta.unl.includes(k)),lockedS=()=>LOCK_S.filter(k=>!meta.unl.includes(k));
function dropUnlock(x,y){const L=[...lockedW().map(id=>({id,w:1})),...lockedS().map(id=>({id}))].filter(o=>!G.dr.some(d=>d.id===o.id));if(!L.length)return false;const o=pick(L);G.dr.push({k:'unl',id:o.id,wp:o.w,x,y,t:0});return true}

// ---------- the frame ----------
function update(dt){
  G.t+=dt;Net.tick(dt);if(!running())return;if(G.hs>0){G.hs-=dt;return}
  let w=dt;if(G.slow>0){G.slow-=dt;w*=.32}if(G.stop>0){G.stop-=dt;w=0}
  const R=G.room;R.t+=w;P=ME;
  for(let i=G.tm.length-1;i>=0;i--){const q=G.tm[i];if(!q)continue;q.t-=w;if(q.t<=0){G.tm.splice(i,1);if(q.v)as(q.v,q.f);else{P=q.p;q.f()}P=ME;if(G.room!==R||!running())return}}
  player(G.slow>0&&P.hp>0?dt*.8:dt);
  if(P.hp<=0&&!Net.on){fxStep(dt);cam(dt);return}
  allies(w);R_[R.id]&&R_[R.id](w);P=ME;traps();G.wn=G.en.filter(e=>!e.big&&!e.dead&&(e.s==='wind'||e.lg)).length;
  for(const e of G.en)enemy(e,w);P=ME;
  if(!Net.client)for(let i=0;i<G.en.length;i++)for(let j=i+1;j<G.en.length;j++){const a=G.en[i],b=G.en[j];if(a.dead||b.dead||a.born>0||b.born>0||a.hop||b.hop)continue;const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.85;if(abs(dx)<m&&abs(dy)<m){const d=hypot(dx,dy)||1;if(d<m){const k=(m-d)/d*.5,wa=a.big?0:1,wb=b.big?0:1;a.x-=dx*k*wa;a.y-=dy*k*wa;b.x+=dx*k*wb;b.y+=dy*k*wb;
    const va=hypot(a.kx,a.ky),vb=hypot(b.kx,b.ky);if(max(va,vb)>330)[[a,va,b],[b,vb,a]].forEach(([p,v,q])=>{if(v>330){slam(q,v*.7);if(pair('maul','float')&&p.float>0)hit(q,70,{x:p.x,y:p.y,kn:200,po:3})}})}}}
  G.en=G.en.filter(e=>!e.dead||(e.dt+=dt)<.3);
  bullets(w);zones(w);rings(w);drops(dt);fxStep(dt);cam(dt);if(Net.client)Net.diff();
  const out=[G.portal,...G.doors].filter(p=>p);for(const p of out)p.t+=dt;if(Net.client)return;
  Flow.fallen();if(!running())return;
  const alive=G.en.filter(e=>!e.dead).length;
  if(!R.done){
    if(R.kind==='waves'&&alive<=(R.wave<R.waves?1:0)){if(R.wave<R.waves)wave();else clearRoom()}
    if((R.kind==='guard'||R.kind==='boss')&&!G.en.some(e=>e.big&&!e.dead))clearRoom();
    if(R.kind==='boxes'&&R.boxes.every(b=>!b.on))clearRoom();
    if(R.kind==='cross'&&all().some(p=>hypot(p.x-R.exit.x,p.y-R.exit.y)<120))clearRoom();
    G.idle+=dt;const H=RL[R.id].hint;
    if(G.idle>90&&G.hint<1){G.hint=1;UI.toast('A hint',H?H[0]:'Watch what it does before it strikes, and hit it just after.')}
    if(G.idle>180&&G.hint<2){G.hint=2;UI.toast('Tallow',H?H[1]:'Dash through it when it cracks.')}
    if(R.t>300&&!R.lean&&R.kind!=='guard'&&R.kind!=='boss'){R.lean=1;UI.toast('The night leans in','Tougher monsters. Better wax.');const k=pick(ROST[R.id]);for(let i=0;i<2;i++)spawn(k,ME.x+(i?420:-420),ME.y,{elite:1});G.en.forEach(e=>inside(e,e.r))}
  }else for(const p of out){const L=all(),n=L.filter(q=>hypot(q.x-p.x,q.y-p.y)<(L.length>1?95:62)).length;if(p.t>(G.dr.some(i=>i.k==='unl')?2.4:.8)&&n){p.w=(p.w||0)+dt;if(n===L.length||p.w>6){G.portal=null;G.doors=[];return Flow.cleared(p)}}}
}
function slam(e,v){
  if(e.dead||e.slamT>G.t)return;e.slamT=G.t+.35;P=ME;
  let d=(10+v*.042)*(1+.6*B('s1'))*(run.cls==='leadsmith'?1.4:1)*(run.words.includes('HEAVY')&&run.words.includes('BOUNCING')?2:1);
  hit(e,d,{slam:1,po:B('s4')?9:2.4,kn:0,back:1});Snd.play('slam',pan(e.x));shake(5);text(e.x,e.y-e.h-14,'Slam','#c9b4ff',15);shards(e.x,e.y-20,8,['#b9a4ff','#cfc8dd']);G.fx.push({k:'crack',x:e.x,y:e.y,r:46,s:rnd(99),t:.7,m:.7,c:'#0b0910'});
  if(B('s2'))for(let i=0;i<6;i++)shot(e.x,e.y,i*TAU/6+.3,520,{team:0,r:7,d:12,life:.45,k:'needle',c:'#c9b4ff'});
}
// which player this monster is after
function target(e){let b=null,bd=1e9;for(const p of all()){const d=hypot(p.x-e.x,p.y-e.y)*(e.tg===p?.7:1)+((p.snuff>0||p.hush>0)?1e5:0);if(d<bd){bd=d;b=p}}e.tg=b;return b||ME}
function contact(e,dt){ // everyone checks what touches them on their own screen
  if(e.dead||e.born>0||ME.hp<=0)return;const d=hypot(ME.x-e.x,ME.y-e.y);
  if(e.lg&&!e.lg.hit&&d<e.r+24&&!(e.z>30)){e.lg.hit=1;const f=ME.dt<=0&&ME.inv<=0;const pin=e.lg.pin;hurt(e.lg.d,{x:e.x,y:e.y});if(pin&&f)ME.root=.6}
  if(e.big&&ME.dt<=0&&d<e.r+10&&e.crk<=0&&e.stun<=0&&!e.hop)hurt(8*(e.dm||1),{x:e.x,y:e.y});
}
function enemy(e,dt){
  if(e.fl>0)e.fl-=1/60;if(e.dead)return;P=ME;
  if(Net.client){Net.ghostStep(e,dt);contact(e);return}
  if(e.born>0){e.born-=dt;if(e.born<=0)e.hidn=0;return}
  if(e.ax)elite(e,dt);
  e.cd-=dt*e.cdm;e.turn-=dt;e.air-=dt;if(e.lt>0){e.lt-=dt;if(e.lt<=0)e.leash=null}
  if(e.coldT>0){e.coldT-=dt;if(e.coldT<=0)e.cold=0}
  if(e.burn>0){e.burn-=dt;e.bk=(e.bk||0)+dt;if(e.bk>.33){e.bk=0;hit(e,2.6*(1+.8*B('l4')),{dot:1,po:0});if(e.dead)return;if(rnd()<.6)G.pt.push({x:e.x+rnd(-12,12),y:e.y,z:rnd(10,50),vx:0,vy:0,vz:120,r:3,a:0,c:'#ff8a3c',t:.4})}}
  const sl=(e.cold>0?1-.09*e.cold:1)*(e.stk?max(.45,1-.08*e.stk):1);
  if(e.crk>0){e.crk-=dt;if(e.crk<=0)e.poise=e.mxp}
  if(e.float>0)e.float-=dt;if(e.stun>0)e.stun-=dt;
  const calm=e.crk>0||e.stun>0||e.float>0,Q=target(e);
  if(e.hop){const h=e.hop;h.t+=dt;const k=min(1,h.t/h.m);e.x=lerp(h.x0,h.x,k);e.y=lerp(h.y0,h.y,k);e.z=sin(k*PI)*(h.h||150);if(k>=1){e.hop=null;e.z=0;solid(e,e.r);h.f&&h.f()}return}
  if(calm){e.vx*=.8;e.vy*=.8;e.lg=null;if(e.s==='wind'){e.s='go';G.zn=G.zn.filter(z=>z.own!==e)}}
  else{
    let T=Q;P=Q;const cr=e.big?null:G.al.find(a=>a.k==='crumb'&&hypot(a.x-e.x,a.y-e.y)<460);if(cr){T={x:cr.x,y:cr.y,vx:0,vy:0};if(hypot(cr.x-e.x,cr.y-e.y)<130)e.crumbT=G.t+.3}
    else if(has('sound')&&e.k!=='metronome'){T=G.noise?{x:G.noise.x,y:G.noise.y,heard:1,vx:0,vy:0}:{x:e.x+cos(e.face)*50,y:e.y+sin(e.face)*50,vx:0,vy:0}}
    else if(Q.hush>0||Q.snuff>0){T=e.lost||(e.lost={x:Q.x+rnd(-90,90),y:Q.y+rnd(-90,90),vx:0,vy:0})}else e.lost=null;
    const d=hypot(T.x-e.x,T.y-e.y);
    if(e.s==='wind'){e.st-=dt;if(e.st<=0){e.s='rest';e.st=e.rest;e.pz=G.t+.3;e.fn&&e.fn()}}
    else if(e.lg){}
    else if(e.s==='rest'){e.st-=dt;e.vx*=.85;e.vy*=.85;if(e.st<=0)e.s='go'}
    else{if(!e.big&&e.cd<=0&&G.wn>=3+run.realmN*.6+N()+(run.dif==='hell'?2:0))e.cd=rnd(.15,.45); // they take turns: only so many may strike at once
      if(e.turn<=0){const a=atan2(T.y-e.y,T.x-e.x);e.face+=angd(a,e.face)*min(1,dt*(e.shield?3.2:9))}if(!(cr&&d<60))AI[e.k](e,T,d,dt);else{e.vx*=.8;e.vy*=.8}}
    P=ME;
  }
  let vx=e.vx*sl+e.kx,vy=e.vy*sl+e.ky;const sp=has('space');
  if(e.lg){const g=e.lg;g.t-=dt;vx+=g.vx;vy+=g.vy;if(g.t<=0)e.lg=null}
  if(G.grav&&!e.sureNow&&!e.fly){vx+=G.grav.x*(calm?120:38);vy+=G.grav.y*(calm?120:38)}
  if(sp&&!e.big)pull(e,dt);
  e.x+=vx*dt;e.y+=vy*dt;const f=Math.exp(-(sp&&!e.big?1.1:3.1)*dt);e.kx*=f;e.ky*=f;
  const n=solid(e,e.r);if(n){const q=-(e.kx*n[0]+e.ky*n[1]);if(e.lg||q>250||e.big)smash(b=>hypot(b.x-e.x,b.y-e.y)<b.r+e.r+8);
    if(sp&&q>330&&!e.big&&!G.room.obs.some(b=>hypot(b.x-e.x,b.y-e.y)<b.r+e.r+4)){text(e.x,e.y-e.h,'Over the edge','#9db4ff',20);Net.fxText(e.x,e.y-e.h,'Over the edge');e.fell=1;kill(e);return}
    if(q>250&&!e.big)slam(e,q);if(q>0){const b=run.words.includes('BOUNCING')?1.8:1.35;e.kx+=n[0]*q*b;e.ky+=n[1]*q*b}if(e.lg&&(n[0]*e.lg.vx+n[1]*e.lg.vy)<-300){e.lg=null;if(e.k==='goat'){e.stun=max(e.stun,1.2);shake(5);Snd.play('slam')}}}
  contact(e);
}
const pull=(o,dt,m=1)=>{for(const b of G.room.obs)if(b.k==='planet'){const dx=b.x-o.x,dy=b.y-o.y,d=hypot(dx,dy);if(d<270&&d>b.r){const f=(1-d/270)*560*m*dt;o.kx+=dx/d*f;o.ky+=dy/d*f}}};

// ---------- the player ----------
// Close weapons are combos: every step has its own swing, timing and reach. d how long, h when it lands, step forward.
const CB={
 blade:[{d:.27,h:.07,s:230,f:s=>arc(s,122,2.5,22,{kn:150,po:1.1})},{d:.27,h:.07,s:230,f:s=>arc({...s,flip:1},122,2.5,22,{kn:150,po:1.1})},{d:.5,h:.17,s:420,big:1,f:s=>{arc(s,150,3.1,44,{kn:430,po:2.6});shake(5);shot(s.x+cos(s.a)*50,s.y+sin(s.a)*50,s.a,640,{team:0,r:28,d:22*s.m,life:.55,pierce:1,k:'wave',c:'#ffb05e',ghost:s.ghost})}}],
 cutters:[{d:.15,h:.04,s:150,f:s=>arc(s,88,1.9,10,{kn:40,po:.5,c:'#a7ecff'})},{d:.15,h:.04,s:150,f:s=>arc({...s,flip:1},88,1.9,10,{kn:40,po:.5,c:'#a7ecff'})},{d:.15,h:.04,s:150,f:s=>arc(s,88,1.9,10,{kn:40,po:.5,c:'#a7ecff'})},{d:.15,h:.04,s:150,f:s=>arc({...s,flip:1},88,1.9,10,{kn:40,po:.5,c:'#a7ecff'})},{d:.36,h:.1,s:480,big:1,f:s=>{arc(s,112,2.6,30,{kn:300,po:1.8,c:'#e4fbff'});arc({...s,flip:1},112,2.6,4,{kn:0,po:0,c:'#a7ecff'})}}],
 spear:[{d:.24,h:.07,s:260,f:s=>poke(s,185,16,18)},{d:.24,h:.07,s:260,f:s=>poke(s,185,16,18)},{d:.5,h:.14,s:120,big:1,f:s=>{arc(s,168,7,34,{kn:380,po:2.4,c:'#e3d3ff'});shake(4)}}],
 chain:[{d:.3,h:.1,s:90,f:s=>chainHit(s,142,3.6,18)},{d:.3,h:.1,s:90,f:s=>chainHit({...s,flip:1},142,3.6,18)},{d:.55,h:.2,s:60,big:1,f:s=>{chainHit(s,168,7,30);blast(s.x+cos(s.a)*120,s.y+sin(s.a)*120,90,26*s.m,0,{kn:260,po:2,burn:1,ghost:s.ghost})}}],
 kiln:[{d:.17,h:.05,s:210,f:s=>arc(s,82,1.5,12,{kn:60,po:.9,burn:1,c:'#ff6a2e'})},{d:.17,h:.05,s:210,f:s=>arc({...s,flip:1},82,1.5,12,{kn:60,po:.9,burn:1,c:'#ff6a2e'})},{d:.2,h:.07,s:240,f:s=>arc(s,92,2,18,{kn:120,po:1.2,burn:1,c:'#ff8a3c'})},{d:.45,h:.14,s:460,big:1,f:s=>{arc(s,96,2.2,24,{kn:300,po:2,burn:1,c:'#ffd27a'});blast(s.x+cos(s.a)*66,s.y+sin(s.a)*66,86,22*s.m,0,{burn:1,kn:320,po:1.5,ghost:s.ghost})}}]};
// attack straight out of a dash and you get a dash strike instead
const DS={
 blade:s=>{poke(s,225,26,42,'#ffcf8a');shake(4)},cutters:s=>arc(s,125,7,26,{kn:90,po:1.6,back:1,c:'#e4fbff'}),maul:s=>{const x=s.x+cos(s.a)*70,y=s.y+sin(s.a)*70;blast(x,y,135,62*s.m,0,{w:1,kn:560,po:4,ghost:s.ghost,col:'#b9a4ff'});G.fx.push({k:'crack',x,y,r:120,s:rnd(99),t:1,m:1,c:'#0b0910'})},
 spear:s=>poke(s,290,24,44,'#fff'),chain:s=>chainHit(s,190,7,28),kiln:s=>{blast(s.x+cos(s.a)*60,s.y+sin(s.a)*60,115,38*s.m,0,{w:1,burn:1,kn:420,po:3,ghost:s.ghost,col:'#ff7a2e'})}};
const poke=(s,len,w,d,c='#e3d3ff')=>{len*=s.rg||1;Snd.play('swing');G.fx.push({k:'thrust',x:s.x,y:s.y-34,a:s.a,r:len+12,t:.16,m:.16,c:s.ghost?'#7fe6d2':c,w});lineHit({x:s.x,y:s.y,a:s.a,len,w,d:d*s.m,o:{w:1,kn:190,po:1.1,ghost:s.ghost}});if(pair('spear','ink'))for(const a of G.al)if(a.k==='ink'&&a.pts.some(p=>segDist(p[0],p[1],s.x,s.y,s.x+cos(s.a)*len,s.y+sin(s.a)*len)<26))a.hot=1};
const chainHit=(s,r,w,d)=>{const hot=pair('chain','candle')&&G.al.some(a=>a.k==='candle'&&hypot(a.x-s.x,a.y-s.y)<210);arc(s,r,w,d,{kn:130,po:1,area:1,burn:hot,c:'#ff9d4a'});if(!VIS&&pair('chain','leash'))G.en.forEach(e=>{if(e.leash&&hypot(e.x-s.x,e.y-s.y)<r+40&&!e.big){const a=atan2(e.leash.y-e.y,e.leash.x-e.x);e.kx+=cos(a)*220;e.ky+=sin(a)*220}})};
for(const k in CB)WF[k]=(s,st)=>{Snd.play('swing');if(st===99)DS[k](s);else{const c=CB[k][st%CB[k].length];c.f(s);if(k==='blade'&&st%3!==2&&pair('blade','flare')&&G.al.some(a=>a.k==='flare'))shot(s.x+cos(s.a)*50,s.y+sin(s.a)*50,s.a,640,{team:0,r:20,d:12*s.m,life:.5,pierce:1,k:'wave',c:'#ffb05e',ghost:s.ghost})}};
{const m=WF.maul;WF.maul=(s,st,ch)=>st===99?DS.maul(s):m(s,st,ch)}
for(const k of['bow','needle','prism','pipe','bell','moth','staff']){const f=WF[k];WF[k]=(s,st,ch)=>{if(st===99){for(const q of[-.24,0,.24])f({...s,a:s.a+q,m:s.m*.9},0,max(.7,ch||0))}else f(s,st,ch)}}

function player(dt){
  const p=P;p.t+=dt;for(const k in p.cool)p.cool[k]=max(0,p.cool[k]-dt);
  ['inv','parry','snuff','hush','fb','twin','pyreT','fl','root','dim','buf','late','web','ctr'].forEach(k=>{if(p[k]>0)p[k]-=dt});
  if(p.snuff<=0)p.snuffHit=0;if(p.spc>0)p.spc-=dt;p.sw=max(0,(p.sw||0)-dt*6);p.vz=p.hp/p.mh;
  if(p.down){let n=0;for(const m of Net.list())if(!m.P.down&&hypot(m.P.x-p.x,m.P.y-p.y)<95)n++;p.rv=n?min(1,p.rv+dt/2.6*n):max(0,p.rv-dt*.2);p.vx=p.vy=0;if(p.rv>=1){p.down=0;p.hp=p.mh*.4;p.inv=2.2;blast(p.x,p.y,190,20,0,{kn:480});text(p.x,p.y-120,'Lit again','#ffab5e',26);Snd.play('mend')}}
  if(p.hp<=0)return;
  if(touch.on){const e=near(p.x,p.y,560,1)[0];if(hypot(touch.ax,touch.ay)>.3)p.a=atan2(touch.ay,touch.ax);else if(e)p.a=atan2(e.y-p.y,e.x-p.x);else if(hypot(touch.mx,touch.my)>.2)p.a=atan2(touch.my,touch.mx);const D=e?min(420,hypot(e.x-p.x,e.y-p.y)):220;aim.x=p.x+cos(p.a)*D;aim.y=p.y+sin(p.a)*D}
  else{const c=G.cam,x=(mouse.x-innerWidth/2)/c.s,y=(mouse.y-innerHeight/2)/c.s,ca=cos(-c.a),sa=sin(-c.a);aim.x=c.x+x*ca-y*sa;aim.y=c.y+x*sa+y*ca;p.a=atan2(aim.y-(p.y-20),aim.x-p.x)}
  const i=G.room.ins;aim.x=clamp(aim.x,i[0]+20,i[2]-20);aim.y=clamp(aim.y,i[1]+20,i[3]-20);
  const play=inPlay(),K=k=>play&&keys[k]?1:0;
  let mx=K('KeyD')-K('KeyA')+touch.mx,my=K('KeyS')-K('KeyW')+touch.my;let l=hypot(mx,my);if(l>1){mx/=l;my/=l;l=1}
  const soft=K('ShiftLeft')||K('ShiftRight')||(touch.on&&l>0&&l<.55);
  // running: quick to start, quick to stop. In the Far Pane there is nothing to stop you.
  const busy=p.atk?(p.atk.t<p.atk.d*.62?.28:.65):p.ch>0?.5:p.late>0?.6:1;
  const sp=272*CL[run.cls].sp*(1+.03*up('speed'))*(1+.03*rank())*(B('c2')?1.18:1)*(soft?.45:1)*busy*(p.web>0?.5:1)*(p.root>0?0:1),ac=1-Math.exp(-(has('space')?2.6:l>.1?20:26)*dt);
  p.mx+=(mx*sp-p.mx)*ac;p.my+=(my*sp-p.my)*ac;p.vx=p.mx;p.vy=p.my;p.still=l>.1?0:p.still+dt;p.still2+=dt;
  if(B('h4')&&p.still2>1&&!p.pat){p.pat=1;G.fx.push({k:'blast',x:p.x,y:p.y,r:50,t:.3,m:.3,c:'#8fbcff'})}
  p.dtc+=dt;if(p.dash<p.md&&p.dtc>.8){p.dash++;p.dtc=0}
  if(play&&(pressed.Space||touch.dash))p.bufD=.16;else if(p.bufD>0)p.bufD-=dt;
  if(p.bufD>0&&p.dash>=1&&p.dt<=0&&!(p.root>0)){touch.dash=0;p.bufD=0;p.dash--;p.dtc=0;p.atk=null;p.ch=0;p.chf=0;let a=l>.1?atan2(my,mx):p.a;
    const c=G.en.filter(e=>e.crk>0&&!e.dead&&hypot(e.x-p.x,e.y-p.y)<270&&abs(angd(atan2(e.y-p.y,e.x-p.x),a))<.7).sort((x,y)=>hypot(x.x-p.x,x.y-p.y)-hypot(y.x-p.x,y.y-p.y))[0];if(c)a=atan2(c.y-p.y,c.x-p.x);
    p.dx=cos(a);p.dy=sin(a);p.dt=p.dm=c?max(.17,min(.3,hypot(c.x-p.x,c.y-p.y)/1050+.05)):.17;p.slip=0;p.lun=0;p.dh=new Set;Snd.play('dash');noise(p.x,p.y,260);for(let i=0;i<7;i++)G.pt.push({x:p.x,y:p.y,z:rnd(4,20),vx:-p.dx*rnd(60,240)+rnd(-60,60),vy:-p.dy*rnd(60,240)+rnd(-40,40),vz:rnd(20,90),r:rnd(3,6),a:0,c:'#8a8590',t:.4,sm:1});
    if(B('e1')){const g={x:p.x,y:p.y};later(.15,()=>{const e=near(g.x,g.y,360,1)[0];if(e)WF[run.w]({x:g.x,y:g.y,a:atan2(e.y-g.y,e.x-g.x),m:.8,ghost:1},2,1)});G.fx.push({k:'ghost',x:p.x,y:p.y,t:.5,m:.5})}if(B('z2')){const x=p.x,y=p.y;later(.12,()=>bolt(x,y,28*B('z2')))}}
  if(p.dt>0){p.dt-=dt;p.x+=p.dx*1120*dt;p.y+=p.dy*1120*dt;p.mx=p.dx*300;p.my=p.dy*300;if((p.gh=(p.gh||0)+dt)>.03){p.gh=0;G.fx.push({k:'ghost',x:p.x,y:p.y,t:.26,m:.26});if(B('l5')&&(p.gf=!p.gf))fire(p.x,p.y,1.8);smash(b=>hypot(b.x-p.x,b.y-p.y)<b.r+30)}
    for(const e of G.en){if(e.dead||e.born>0||p.dh?.has(e))continue;if(hypot(e.x-p.x,e.y-p.y)<e.r+34){p.dh?.add(e);if(e.crk>0)finish(e);else{if(p.lun&&!p.lh.has(e)){p.lh.add(e);hit(e,p.lun,{x:p.x,y:p.y,kn:300,po:3})}if(run.cls==='cutter')e.turn=1.6;if(B('s3'))hit(e,8,{x:p.x-p.dx*20,y:p.y-p.dy*20,kn:520,po:1.5})}}}
    if(p.dt<=0){p.lun=0;p.inv=max(p.inv,.08);p.dEnd=.2;if(aw('fall'))blast(p.x,p.y,140,22,0,{kn:620,po:2,col:'#b9a4ff'})}
  }else{if(p.dEnd>0)p.dEnd-=dt;p.x+=(p.mx+p.kx)*dt;p.y+=(p.my+p.ky)*dt;if(G.grav){p.x+=G.grav.x*36*dt;p.y+=G.grav.y*36*dt}if(has('space'))pull(p,dt,.55)}
  const f=Math.exp(-(has('space')?2.4:8)*dt);p.kx*=f;p.ky*=f;solid(p,17);
  if(l>.1&&p.dt<=0){p.stp+=dt;if(p.stp>.3){p.stp=0;if(!soft)noise(p.x,p.y,105);if(has('sound')&&soft)G.pulses.push({x:p.x,y:p.y,r:0,m:60});if(!has('space')&&!soft)G.pt.push({x:p.x,y:p.y,z:2,vx:-p.vx*.1,vy:-p.vy*.1,vz:30,r:3,a:0,c:'#6d6870',t:.3,sm:1})}}
  p.hist.push({x:p.x,y:p.y});if(p.hist.length>90)p.hist.shift();
  attack(dt,play);
  if(!play){feel(dt);return}
  const W=WP[run.w];
  if((mouse.rp||touch.sp)&&(p.spc<=0||B('c3'))){touch.sp=0;if(!(B('c3')&&p.spc>0&&p.hp<=8)){if(B('c3')&&p.spc>0)p.hp-=4;p.spc=W.cd;p.atk={sp:1,t:0,d:.32,h:9,a:p.a,i:0,w:run.w};noise(p.x,p.y,340);Net.act(['x',run.w]);WS[run.w]();if(B('z3'))bolts(3,24*B('z3'))}}
  if((pressed.KeyC||touch.U)&&p.ult>=100){touch.U=0;ultimate()}
  for(const[key,s]of[['KeyE','E'],['KeyR','R']]){const id=run[s];if(pressed[key]||touch[s]){touch[s]=0;if(id&&!(p.cool[id]>0)){p.cast=.35;G.fx.push({k:'sigil',x:p.x,y:p.y,r:74,t:.45,m:.45,c:SKC[id]||'#ffb05e'})}cast(id)}if(id==='ink'&&p.ink&&p.ink.key===undefined)p.ink.key=key}
  if(p.cast>0)p.cast-=dt;
  if(p.ink){const k=p.ink,q=k.pts[k.pts.length-1],d=q?hypot(aim.x-q[0],aim.y-q[1]):99;if(d>14){k.pts.push([aim.x,aim.y]);k.len+=q?d:0}if(k.len>780||!keys[k.key||'KeyE'])endInk()}
  if(pressed.KeyQ||touch.Q){touch.Q=0;useSteal()}
  feel(dt);
}
function feel(dt){const p=P;
  if(run.steal&&aw('thief')){run.steal.r=(run.steal.r||0)+dt;if(run.steal.r>2.5){run.steal.r=0;run.steal.n=min(run.steal.m,run.steal.n+1)}}
  p.fd+=dt;if(p.fd>2)p.flow=max(0,p.flow-dt*(B('f2')?3:6));
  if(B('c1')&&p.hp>12&&G.en.some(e=>!e.dead))p.hp-=1.4*dt;
  p.lb=(p.lb||0)+dt;const wd=aw('ember')?210:120;if((B('l1')||aw('ember'))&&p.lb>.4){p.lb=0;near(p.x,p.y,wd,20).forEach(e=>{hit(e,4*(B('l1')||1),{dot:1,po:.1});burn(e,1)})}
  p.view=(has('shadow')||B('c4')?130+215*p.hp/p.mh:380)*(p.dim>0?.7:1);
  if(p.twin>0)p.tx=2*p.ax-p.x}
function attack(dt,play){const p=P,w=run.w,W=WP[w],down=play&&(mouse.l||touch.fire);
  if(play&&(mouse.lp||touch.fire))p.buf=.22;p.acd-=dt;
  if(p.heat>0&&!(w==='prism'&&down&&!p.hot))p.heat=max(0,p.heat-dt*.6);if(p.hot&&p.heat<=0)p.hot=0;
  const A=p.atk;if(A){A.t+=dt;if(!A.sp&&!A.done&&A.t>=A.h){A.done=1;if(A.s){p.kx+=cos(A.a)*A.s;p.ky+=sin(A.a)*A.s}const a=p.a;p.a=A.a;strike(0,A.i);p.a=a}if(A.t>=A.d){p.atk=null;p.last={i:A.i,t:G.t}}}
  const ds=p.dt>0||p.dEnd>0;
  if(CB[w]){
    if((p.buf>0||down)&&p.dt<=.03&&(!p.atk||(p.atk.done&&p.atk.t>p.atk.d*.7)||p.atk.sp&&p.atk.t>.18)){
      const L=p.atk||(p.last&&G.t-p.last.t<.42?p.last:null),n=CB[w].length;let st=ds?99:L&&L.i!==99&&!L.sp?(L.i+1)%n:0;const c=st===99?{d:.36,h:.05,s:380,big:1}:CB[w][st],z=pace();
      let a=p.a;const e=G.en.filter(e=>!e.dead&&e.born<=0&&hypot(e.x-p.x,e.y-p.y)<190+e.r&&abs(angd(atan2(e.y-p.y,e.x-p.x),a))<.5).sort((x,y)=>abs(angd(atan2(x.y-p.y,x.x-p.x),a))-abs(angd(atan2(y.y-p.y,y.x-p.x),a)))[0];if(e)a=atan2(e.y-p.y,e.x-p.x);
      const near_=e&&hypot(e.x-p.x,e.y-p.y)<e.r+52;p.buf=0;p.dEnd=0;p.atk={i:st,t:0,d:c.d*z,h:c.h*z,s:near_?0:c.s,a,big:c.big,w};p.trail=[]}
  }else if(HOLD[w]){
    if(ds&&p.buf>0&&p.dt<=.03&&p.acd<=0){p.buf=0;p.dEnd=0;p.atk={i:99,t:0,d:.34,h:.05,s:w==='maul'?300:0,a:p.a,big:1,w};p.trail=[];p.acd=.3}
    else if(down&&p.acd<=0&&p.dt<=0&&!p.atk){p.ch=min(1.25,p.ch+dt/HOLD[w]/pace());if(p.ch>=1&&!p.chf){p.chf=1;G.fx.push({k:'blast',x:p.x,y:p.y-30,r:52,t:.2,m:.2,c:'#fff'});Snd.play('tick')}if(touch.on&&p.ch>=1.02)rel()}
    else if(p.ch>0&&!down)rel();
  }else if(down&&p.acd<=0&&p.dt<=0&&!p.hot){const st=ds&&w!=='prism'?99:undefined;p.dEnd=0;strike(0,st);p.acd=pace()/W.s;p.late=.14;p.rec=1;if(w!=='prism'){p.kx-=cos(p.a)*46;p.ky-=sin(p.a)*46}
    if(w==='prism'&&!(pair('prism','candle')&&G.al.some(a=>a.k==='candle'))){p.heat+=.042;if(p.heat>=1){p.hot=1;text(p.x,p.y-100,'Too hot','#ff8a5a',18);Snd.hiss(.5,3000,{v:.12})}}}
  p.rec=max(0,(p.rec||0)-dt*6);
  function rel(){if(p.ch>.18){p.perf=w==='bow'&&p.ch>=.95&&p.ch<1.24;const c=min(1,p.ch);if(w==='maul'){p.atk={i:0,t:0,d:.42,h:.07,s:0,a:p.a,big:1,w,done:1};p.trail=[];p.kx+=cos(p.a)*260*c;p.ky+=sin(p.a)*260*c}else{p.rec=1;p.kx-=cos(p.a)*120*c;p.ky-=sin(p.a)*120*c}strike(c);p.acd=.22}p.ch=0;p.chf=0}
}
function finish(e){
  Snd.play('finish');G.hs=.11;shake(10);P.inv=max(P.inv,.45);P.flow=min(100,P.flow+15);P.dash=P.md;gain(8);if(B('t3'))heal(5*B('t3'));if(B('v4'))P.crits=max(P.crits,4);
  const n=3+round(2*B('t1'))+(aw('thief')?1:0);run.steal={k:e.steal,n,m:n};UI.steal();text(e.x,e.y-e.h-16,'Stole: '+STEAL[e.steal],'#ff9dbb',20);
  G.fx.push({k:'blast',x:e.x,y:e.y,r:140,t:.35,m:.35,c:'#fff'},{k:'cut',x:e.x,y:e.y-e.h*.4,a:atan2(P.dy,P.dx),r:230,t:.32,m:.32,c:'#fff'},{k:'crack',x:e.x,y:e.y,r:110,s:rnd(99),t:1,m:1,c:'#cfe3ff'});near(e.x,e.y,130,9,e).forEach(f=>hit(f,24,{x:e.x,y:e.y,kn:340,area:1,po:2}));
  if(B('e3'))G.al.push({k:'ghost',x:e.x,y:e.y,t:5});
  if(e.big){e.crk=0;e.poise=e.mxp;hit(e,e.mh*(e.big>1?.045:.06)/Math.sqrt(N()),{po:0});e.s='go';e.cd=max(e.cd,.5);P.kx=-P.dx*420;P.ky=-P.dy*420;P.dt=0}else{e.hp=0;kill(e)}
}
function allies(dt){
  for(const a of G.al){a.t-=dt;const m=a.vis?a.o:null,sv=[P,run];if(m){P=m.P;run=m.run;VIS=m}
    if(a.k==='candle'){a.tk+=dt;if(a.tk>.4){a.tk=0;if(!m)near(a.x,a.y,150*areaR(),30).forEach(e=>hit(e,3.2,{area:1,dot:1,po:.1}))}}
    if(a.k==='fire'){a.tk+=dt;if(a.tk>.3){a.tk=0;if(!m)near(a.x,a.y,30,9).forEach(e=>{hit(e,4,{dot:1,po:.1});burn(e,1)})}}
    if(a.k==='wax'&&hypot(ME.x-a.x,ME.y-a.y)<44&&ME.dt<=0)ME.web=.15;
    if(a.k==='ink'){a.tk=(a.tk||0)+dt;if(a.tk>.25&&!m){a.tk=0;for(const e of G.en)if(!e.dead&&e.born<=0&&a.pts.some(p=>hypot(p[0]-e.x,p[1]-e.y)<e.r+16)){hit(e,(a.hot?7.5:3.75),{area:1,dot:1,po:.3});e.cold=max(e.cold,3);e.coldT=.5;if(a.hot)burn(e,1)}}
      for(const b of G.bl)if(b.team&&a.pts.some(p=>hypot(p[0]-b.x,p[1]-b.y)<18))b.life=0}
    if(a.k==='ant'){const e=near(a.x,a.y,230,1)[0];if(e){a.a+=angd(atan2(e.y-a.y,e.x-a.x),a.a)*.12}a.x+=cos(a.a)*230*a.q*dt;a.y+=sin(a.a)*230*a.q*dt;a.cd-=dt;const h=near(a.x,a.y,16,1)[0];if(h&&a.cd<=0){a.cd=.4/a.q;hit(h,9,{x:a.x,y:a.y,po:.6})}}
    if((a.k==='well'||a.k==='hole')&&!m){const big=a.k==='hole';for(const e of G.en)if(!e.dead&&e.born<=0){const d=hypot(a.x-e.x,a.y-e.y);if(d<(big?320:270)&&d>10){const k=(e.big?90:big?760:900)*dt;e.kx+=(a.x-e.x)/d*k;e.ky+=(a.y-e.y)/d*k;if(big){e.kx*=.96;e.ky*=.96;if(d<170)e.holeT=G.t+.2}}}
      if(big){a.tk+=dt;if(a.tk>.25){a.tk=0;near(a.x,a.y,150*areaR(),30).forEach(e=>hit(e,3,{area:1,dot:1,po:.15}));for(const b of G.bl)if(b.team&&hypot(b.x-a.x,b.y-a.y)<150)b.life=0}}}
    if(a.k==='orbit'){const q=pair('chain','orbit')?2:1;a.x=P.x;a.y=P.y;a.a+=dt*3.4*q;if(!m)for(let i=0;i<3;i++){const x=a.x+cos(a.a+i*TAU/3)*112,y=a.y+sin(a.a+i*TAU/3)*92;for(const e of near(x,y,20,3))if(!(a.h[e.id]>G.t)){a.h[e.id]=G.t+.4;hit(e,16*q,{x:a.x,y:a.y,area:1,kn:170,po:1})}for(const b of G.bl)if(b.team&&hypot(b.x-x,b.y-y)<24)b.life=0}}
    if(a.k==='ghost'){const e=near(a.x,a.y,420,1)[0];a.cd=(a.cd||0)-dt;if(e){const d=hypot(e.x-a.x,e.y-a.y);if(d>85){a.x+=(e.x-a.x)/d*210*dt;a.y+=(e.y-a.y)/d*210*dt}if(a.cd<=0){a.cd=.5;arc({x:a.x,y:a.y,a:atan2(e.y-a.y,e.x-a.x),m:1,ghost:1},100,2,16,{w:0,kn:90})}}}
    if(m){[P,run]=sv;VIS=null}
  }
  G.al=G.al.filter(a=>a.t>0);
  if(P.ink)for(const b of G.bl)if(b.team&&P.ink.pts.some(p=>hypot(p[0]-b.x,p[1]-b.y)<16))b.life=0;
}
function bullets(dt){
  const L=G.bl,sp=has('space');
  for(const b of L){const m=b.vis?b.o:null,sv=[P,run];if(m){P=m.P;run=m.run;VIS=m}
    const s=b.team?(run.b.h3?.7:1):1;
    if(b.home){const e=near(b.x,b.y,420,1)[0];if(e){const v=hypot(b.vx,b.vy),a=atan2(b.vy,b.vx),n=a+clamp(angd(atan2(e.y-b.y,e.x-b.x),a),-7*dt,7*dt);b.vx=cos(n)*v;b.vy=sin(n)*v}}
    if(b.curl){const c=cos(b.curl*dt),q=sin(b.curl*dt),x=b.vx;b.vx=x*c-b.vy*q;b.vy=x*q+b.vy*c}
    if(sp)for(const o of G.room.obs)if(o.k==='planet'){const dx=o.x-b.x,dy=o.y-b.y,d=hypot(dx,dy);if(d<230&&d>20){b.vx+=dx/d*(1-d/230)*900*dt;b.vy+=dy/d*(1-d/230)*900*dt}}
    if(b.boom&&b.life<.6&&!b.bk){b.bk=1;b.hs=null}if(b.bk){const a=atan2(P.y-b.y,P.x-b.x);b.vx=cos(a)*760;b.vy=sin(a)*760;b.life=max(b.life,.05);if(hypot(P.x-b.x,P.y-b.y)<34)b.life=0}
    b.x+=b.vx*dt*s;b.y+=b.vy*dt*s;b.life-=dt;
    const i=G.room.ins;let n=null;if(b.x<i[0]||b.x>i[2])n=[1,0];else if(b.y<i[1]||b.y>i[3])n=[0,1];else for(const o of G.room.obs)if(hypot(o.x-b.x,o.y-b.y)<o.r+4){const d=hypot(o.x-b.x,o.y-b.y);n=[(b.x-o.x)/d,(b.y-o.y)/d];if(o.br){const q=o;later(0,()=>smash(p=>p===q));if(b.pierce)n=null}break}
    if(n&&b.k!=='wave'&&!b.bk){const can=(b.bn||0)+(!b.team&&run.words.includes('BOUNCING')?2:0)-(b.bd||0);if(can>0){b.bd=(b.bd||0)+1;const q=b.vx*n[0]+b.vy*n[1];b.vx-=2*q*n[0];b.vy-=2*q*n[1];b.x+=b.vx*dt*2;b.y+=b.vy*dt*2}else{if(b.k==='needle'&&!b.team&&!b.pierce&&run.w==='needle'&&!m)G.al.push({k:'pin',x:b.x,y:b.y,t:14});b.life=0;b.wall=1}}
    if(b.team){if(b.life>0&&ME.hp>0&&hypot(ME.x-b.x,(ME.y-18)-b.y)<b.r+13){if(ME.dt<=0||!ME.slip)hurt(b.d,{x:b.x-b.vx,y:b.y-b.vy});if(b.web&&ME.dt<=0)ME.web=1.4;if(ME.dt<=0)b.life=0}}
    else if(b.life>0)for(const e of G.en){if(e.dead||e.born>0||b.hs?.has(e))continue;if(hypot(e.x-b.x,(e.y-16)-b.y)<e.r+b.r){(b.hs=b.hs||new Set).add(e);
      if(b.R){b.life=0;break}
      const M=b.k==='moth'&&pair('moth','candle')&&G.al.some(a=>a.k==='candle'&&hypot(a.x-b.x,a.y-b.y)<240)?2:1;
      hit(e,b.d*M,{w:b.w0?0:1,x:b.x-b.vx*.05,y:b.y-b.vy*.05,kn:b.kn||60,po:b.po??1,crit:b.crit,ghost:b.ghost,rip:b.rip});
      if(!m&&b.k==='needle'&&!b.pierce&&run.w==='needle'&&!e.dead)e.stk=min(14,e.stk+1);
      if(!b.pierce){b.life=0;break}}}
    if(b.life<=0&&b.R){const en=G.en;if(m)G.en=[];blast(b.x,b.y,b.R,b.d,0,{w:1,kn:260,po:2.2,burn:b.k==='fire',ghost:b.ghost,col:b.c});if(m)G.en=en;if(b.cl===2)fire(b.x,b.y);if(b.cl===1)for(let i=0;i<5;i++)shot(b.x,b.y,i*TAU/5+.4,300,{team:0,r:8,d:b.d*.3,R:58,life:.3,k:'bubble',c:'#ffb05e',ghost:b.ghost})}
    if(b.life<=0&&!m&&b.k==='needle'&&!b.wall&&!b.hs&&!b.team&&!b.pierce&&run.w==='needle')G.al.push({k:'pin',x:b.x,y:b.y,t:14});
    if(m){[P,run]=sv;VIS=null}
  }
  G.bl=G.bl.filter(b=>b.life>0);
}
// is point p inside this attack right now
function inZone(z,p,g=0){const dx=p.x-z.x,dy=p.y-z.y;switch(z.k){
  case'c':case'h':return hypot(dx,dy)<z.r+8+g;
  case'l':return segDist(p.x,p.y,z.x,z.y,z.x+cos(z.a)*z.len,z.y+sin(z.a)*z.len)<z.w+12+g;
  case'b':return[...Array(z.n||1)].some((_,i)=>{const a=z.a+i*TAU/(z.n||1);return segDist(p.x,p.y,z.x,z.y,z.x+cos(a)*z.len,z.y+sin(a)*z.len)<z.w+10+g});
  case'a':return hypot(dx,dy)<z.r+8+g&&abs(angd(atan2(dy,dx),z.a))<z.w/2+.05;
  case'o':return hypot(dx,dy)>z.r-8-g&&hypot(dx,dy)<z.R;
  case'f':return p.x>z.x-g&&p.x<z.x+z.w+g&&p.y>z.y-g&&p.y<z.y+z.h+g;
  case'w':{const u=z.ax?p.y:p.x,v=z.ax?p.x:p.y;return abs(u-z.p)<30+g&&abs(v-z.g)>z.gs-10-g}
  case'S':return!G.room.lamps.some(l=>l.on&&hypot(l.x-p.x,l.y-p.y)<165-g);
  case'O':{for(let i=0;i<z.n;i++){const a=z.a+i*TAU/z.n;if(hypot(z.x+cos(a)*z.r-p.x,z.y+sin(a)*z.r*.86-p.y)<z.w+10+g)return true}return false}}return false}
function zones(dt){
  for(const z of G.zn){const m=z.vis?z.o:null;
    if(z.fol&&z.t>.4){const p=Net.byId(z.fol);if(p){z.x+=(p.x-z.x)*min(1,dt*7);z.y+=(p.y-z.y)*min(1,dt*7)}}
    if(z.own&&z.on&&!z.own.dead){z.x=z.own.x;z.y=z.own.y}
    z.t-=dt;if(z.k==='G'&&z.t>0){const d=hypot(z.x-ME.x,z.y-ME.y)||1;ME.kx+=(z.x-ME.x)/d*820*dt;ME.ky+=(z.y-ME.y)/d*820*dt}if(z.t>0)continue;
    if(z.life>0){if(!z.live){z.live=1;if(z.k!=='h')Snd.play('laser',pan(z.x))}z.life-=dt;z.t=0;if(z.spin)z.a+=z.spin*dt;if(z.gro)z.r+=z.gro*dt;if(z.k==='w'){z.p+=z.v*dt;const R=G.room.ins;if(z.v>0?z.p>R[z.ax?3:2]:z.p<R[z.ax?1:0])z.life=0}
      if(ME.hp>0&&inZone(z,ME))hurt(z.d,z.k==='h'?{nokn:1}:{x:z.x||ME.x,y:z.y||ME.y,nokn:z.k==='w'});if(z.life<=0)z.gone=1;continue}
    z.gone=1;
    if(z.k==='c'){if(z.d){if(m)as(m,()=>blast(z.x,z.y,z.r,z.d,z.team,{both:z.both}));else blast(z.x,z.y,z.r,z.d,z.team,{both:z.both})}if(z.cb){if(m)as(m,()=>z.cb(z));else z.cb(z)}
      if(z.snuff)for(const l of G.room.lamps)if(hypot(l.x-z.x,l.y-z.y)<z.r+20)l.on=0;if(z.end&&END[z.end])END[z.end](z);if(z.team&&z.d)G.fx.push({k:'crack',x:z.x,y:z.y,r:z.r*.9,s:rnd(99),t:1,m:1,c:'#0b0608'})}
    else if(z.d){Snd.play(z.k==='l'?'laser':'slam',pan(z.x));shake(z.k==='l'?3:9);
      if(z.k==='l')G.fx.push({k:'beam',x:z.x,y:z.y-10,x2:z.x+cos(z.a)*z.len,y2:z.y+sin(z.a)*z.len-10,t:.18,m:.18,c:z.grab?'#d9d3c4':z.c||'#ff5a4a',w:z.w*.8});else G.fx.push({k:'zhit',z,t:.3,m:.3});
      if(ME.hp>0&&inZone(z,ME)){const f=ME.dt<=0&&ME.inv<=0;hurt(z.d,{x:z.x,y:z.y,nokn:z.grab});if(z.grab&&f){const a=atan2(z.y-ME.y,z.x-ME.x);ME.kx+=cos(a)*700;ME.ky+=sin(a)*700;ME.dim=3}}
      if(z.end&&END[z.end])END[z.end](z)}
  }
  G.zn=G.zn.filter(z=>!z.gone);
}
// what an attack leaves behind when it lands
const END={wax:z=>G.al.push({k:'wax',x:z.x,y:z.y,t:3}),ink:z=>{const n=floor(z.len/64);for(let i=0;i<=n;i++)G.zn.push({k:'h',team:1,m:.01,t:0,x:z.x+cos(z.a)*i*64,y:z.y+sin(z.a)*i*64,r:27,life:z.keep||5,d:z.d*.55,c:'#0a090c',ink:1})},
  moth:z=>{if(!Net.client)for(let i=0;i<2;i++)spawn('moth',z.x+rnd(-20,20),z.y+rnd(-20,20),{now:1})}};
function rings(dt){
  for(const r of G.rg){r.r+=r.v*dt;const d=hypot(ME.x-r.x,ME.y-r.y);
    if(r.team){if(ME.hp>0&&!r.hit.has(ME)&&abs(d-r.r)<r.w&&!(r.open&&abs(angd(atan2(ME.y-r.y,ME.x-r.x),r.oa))<r.open)){r.hit.add(ME);hurt(r.d,{x:r.x,y:r.y})}}
    else if(!r.vis)for(const e of G.en)if(!e.dead&&e.born<=0&&!r.hit.has(e)&&abs(hypot(e.x-r.x,e.y-r.y)-r.r)<r.w+e.r){r.hit.add(e);let d=r.d,st=r.st||0;if(r.toll)e.tollT=G.t+2.5;else if(r.wp&&e.tollT>G.t&&pair('bell','toll')){e.tollT=0;d+=50;st=2;text(e.x,e.y-e.h,'Peal','#ffd98a',19)}
      hit(e,d,{w:r.wp,area:1,x:r.x,y:r.y,kn:r.kn||90,po:r.st?3:1.6,ghost:r.ghost});if(st)e.stun=max(e.stun,st/(e.big?4:1))}}
  G.rg=G.rg.filter(r=>r.r<r.m);
  for(const p of G.pulses)p.r+=640*dt;G.pulses=G.pulses.filter(p=>p.r<p.m);
}
const slots=()=>2+(run.cls==='inkwright'?1:0)+B('p2');
function drops(dt){
  let best=null,bd=74;for(const i of G.dr){i.t+=dt;i.near=0;const d=hypot(ME.x-i.x,ME.y-i.y);
    if(i.k==='light'){if(d<46){i.gone=1;heal(8);Snd.play('pickup')}}
    else if(i.k==='word'&&d<74&&run.words.length<slots()){i.gone=1;takeWord(i.w)}
    else if(d<bd){bd=d;best=i}}
  if(best){best.near=1;if((pressed.KeyF&&inPlay())||touch.F){touch.F=0;pressed.KeyF=0;best.gone=1;
    if(best.k==='word'){const o=run.words.shift();takeWord(best.w);G.dr.push({k:'word',w:o,x:best.x,y:best.y+8,t:0})}
    if(best.k==='wep'){const o=run.w;G.dr.push({k:'wep',w:o,x:best.x,y:best.y+4,t:0});run.w=best.w;P.ch=P.heat=P.hot=0;P.atk=null;P.last=null;P.spc=0;Snd.play('power');G.fx.push({k:'blast',x:P.x,y:P.y-30,r:90,t:.3,m:.3,c:'#ffd9a0'},{k:'sigil',x:P.x,y:P.y,r:80,t:.5,m:.5,c:'#ffd9a0'});const q=[run.E,run.R].map(k=>k&&pairOf(run.w,k)).find(x=>x);UI.toast(WP[run.w].n,q?q[2]+'. '+q[3]:WP[run.w].t);UI.hud(1)}
    if(best.k==='unl'){if(!meta.unl.includes(best.id)){meta.unl.push(best.id);run.found.push(best.id);saveMeta()}Snd.play('mend');G.fx.push({k:'sigil',x:P.x,y:P.y,r:110,t:.9,m:.9,c:'#ffe2a0'});UI.toast('Unlocked for good: '+(best.wp?WP:SK)[best.id].n,best.wp?'It can now turn up in any run.':'It can now be offered in '+RL[SK[best.id].r].n+'.')}}}
  G.dr=G.dr.filter(i=>!i.gone);
}
function takeWord(w){const b=COMB.filter(c=>c[0].every(x=>run.words.includes(x))).length;run.words.push(w);Snd.play('power');UI.toast(w[0]+w.slice(1).toLowerCase(),WORDS[w].d);UI.hud(1);const c=COMB.filter(c=>c[0].every(x=>run.words.includes(x)));if(c.length>b)later(1.6,()=>UI.toast(c[c.length-1][1],c[c.length-1][2]))}
const COMB=[[['BURNING','FREEZING'],'Words combine: Thermal shock','Freezing a burning enemy bursts it.'],[['BURNING','CHAINING'],'Words combine: Wildfire','Arcs carry the fire with them.'],[['HEAVY','BOUNCING'],'Words combine: Wrecking ball','Slams hit twice as hard.']];

// ---------- what makes each realm different ----------
const R_={
  shadow(dt){lamps()},
  boss(dt){lamps();if(G.room.tilty&&!Net.client){G.gt-=dt;if(G.gt<=0){G.gt=6;tipSoon()}}},
  tilted(dt){if(G.room.kind!=='guard'&&!G.room.done&&!Net.client){G.gt-=dt;if(G.gt<=0){G.gt=9;tipSoon()}}},
  tiny(dt){const R=G.room;if(Net.client||R.done||R.kind==='guard')return;R.bt-=dt;if(R.bt<=0){R.bt=max(1.9,4.8-R.t*.03)/(1+.25*(N()-1));const p=pick(all())||ME,e=G.hint>1?near(p.x,p.y,700,1)[0]:null;zone(e?e.x:p.x+p.vx*.55+rnd(-40,40),e?e.y:p.y+p.vy*.55+rnd(-40,40),138,1.3,20*(1+.1*run.realmN)*DF().dm,{both:1,fall:3})}},
  space(dt){const R=G.room;if(Net.client||R.done||R.kind==='guard')return;R.bt=(R.bt??5)-dt;if(R.bt<=0){R.bt=rnd(3.2,5.5);const p=pick(all())||ME;zone(p.x+rnd(-260,260),p.y+rnd(-200,200),84,1.25,15*(1+.1*run.realmN)*DF().dm,{both:1,fall:1})}},
  sound(dt){const R=G.room;if(G.noise){G.noise.t-=dt;if(G.noise.t<=0)G.noise=null}
    if(!Net.client)for(const m of Net.list()){const p=m.P;if(!p.down&&!(p.hush>0)&&hypot(p.vx,p.vy)>150){m.ft=(m.ft||0)+dt;if(m.ft>.36){m.ft=0;noise(p.x,p.y,105)}}}
    for(const[i,b]of R.boxes.entries()){if(!b.on)continue;b.t-=dt;if(b.t<=0){b.t=G.hint?1.6:2.6;G.pulses.push({x:b.x,y:b.y,r:0,m:G.hint?420:210});const d=hypot(b.x-ME.x,b.y-ME.y);[0,4,7,12].forEach((n,i)=>Snd.tone(784*2**(n/12),.3,{v:.11*clamp(1.25-d/1300,.12,1),pan:pan(b.x),at:Snd.ac?Snd.ac.currentTime+i*.13:0}))}
      const n=all().filter(p=>hypot(b.x-p.x,b.y-p.y)<96).length;
      if(n){b.p+=dt/2.6*n;if(b.p>=1){if(Net.client){b.p=.99;continue}boxOff(b);noise(b.x,b.y,900);G.noise={x:b.x,y:b.y,t:5};pack(b.x+(b.x<R.w/2?560:-560),R.h/2,(3+run.realmN*.7)*DF().bud*(1+.4*(N()-1)))}}else b.p=max(0,b.p-dt*.3)}}
};
function boxOff(b){b.on=0;b.p=1;G.idle=0;Snd.play('mend');const n=G.room.boxes.filter(q=>q.on).length;UI.toast('Silenced',n?n+' left':'That was the last one.');UI.room()}
const tipSoon=()=>{const a=pick([0,PI/2,PI,-PI/2].filter(a=>!G.grav||abs(angd(a,atan2(G.grav.y,G.grav.x)))>.1));warnTip(a,()=>tipAll(a))};
function lamps(){const h=all();for(const l of G.room.lamps)if(!l.on&&!(l.lock>G.t)&&h.some(p=>hypot(l.x-p.x,l.y-p.y)<72)){l.on=1;l.lock=G.t+.5;G.idle=0;Snd.play('power');shards(l.x,l.y-60,12,['#ffb05e','#ff7a2e']);if(hypot(l.x-ME.x,l.y-ME.y)<72&&!(l.hT>G.t)){l.hT=G.t+3;heal(3)}}}
function weightsStep(dt){const R=G.room;
  for(const w of R.weights){if(w.t){w.t-=dt}if(G.grav){w.vx+=G.grav.x*190*dt;w.vy+=G.grav.y*190*dt}w.x+=w.vx*dt;w.y+=w.vy*dt;const f=Math.exp(-.75*dt);w.vx*=f;w.vy*=f;w.a=(w.a||0)+w.vx*dt*.02;
    const n=solid(w,w.r);if(n){const q=-(w.vx*n[0]+w.vy*n[1]);if(q>0){w.vx+=n[0]*q*1.35;w.vy+=n[1]*q*1.35;if(q>260){Snd.play('slam',pan(w.x));shake(3);smash(b=>hypot(b.x-w.x,b.y-w.y)<b.r+w.r+8)}}}
    const v=hypot(w.vx,w.vy);if(v>150&&!Net.client)for(const e of G.en)if(!e.dead&&e.born<=0&&!e.hop&&hypot(e.x-w.x,e.y-w.y)<e.r+w.r&&!(e.wt2>G.t)){e.wt2=G.t+.5;hit(e,w.d&&v>600?w.d:22+v*.06,{x:w.x,y:w.y,kn:v*.8,po:3.5,slam:1,area:1});w.vx*=.8;w.vy*=.8;Snd.play('slam',pan(w.x))}
    const p=ME,d=hypot(p.x-w.x,p.y-w.y);if(d<w.r+17){if(v>260&&!w.anvil&&!(w.p&&(w.vx*(p.x-w.x)+w.vy*(p.y-w.y))<0))hurt(11,{x:w.x,y:w.y});else{p.x=w.x+(p.x-w.x)/(d||1)*(w.r+17);p.y=w.y+(p.y-w.y)/(d||1)*(w.r+17)}}}
  R.weights=R.weights.filter(w=>w.t===undefined||w.t>0)}
function fxStep(dt){weightsStep(G.stop>0?0:G.slow>0?dt*.32:dt);
  for(const f of G.fx)f.t-=dt;G.fx=G.fx.filter(f=>f.t>0);if(G.fx.length>160)G.fx.splice(0,G.fx.length-160);for(const t of G.tx)t.t+=dt;G.tx=G.tx.filter(t=>t.t<.8);
  for(const p of G.pt){p.t-=dt;if(p.sm){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.93;p.vy*=.93;p.r+=dt*14;continue}p.vz-=620*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=dt*7;if(p.z<0){p.z=0;p.vz*=-.4;p.vx*=.6;p.vy*=.6}}G.pt=G.pt.filter(p=>p.t>0);G.shake=max(0,G.shake-dt*34)}
function cam(dt){const c=G.cam,p=ME.down&&all()[0]||ME,W=innerWidth,H=innerHeight;c.s=max(sqrt(W*H/(980*610)),W/1920,H/1080,.45);const k=1-Math.exp(-8*dt),lx=touch.on?0:clamp((mouse.x-W/2)/W,-.5,.5)*150,ly=touch.on?0:clamp((mouse.y-H/2)/H,-.5,.5)*110;
  c.x+=(p.x+lx-c.x)*k;c.y+=(p.y-20+ly-c.y)*k;const hw=W/2/c.s,hh=H/2/c.s;c.x=clamp(c.x,min(hw,G.room.w/2),max(G.room.w-hw,G.room.w/2));c.y=clamp(c.y,min(hh,G.room.h/2),max(G.room.h-hh,G.room.h/2));
  const ta=G.grav?G.grav.x*.028:0;c.a+=(ta-c.a)*k*.4}
