'use strict';
// ---------- a close look at a hero (character screen, inventory), and everything a hero carries ----------
const SPARE=2,JARS=3;
// while Look.on, the camera stands in front of p instead of above the room. side: where the hero stands on screen, 0 to 1
const Look={on:null,t0:0,
  start(p,side=.3){if(this.on!==p){if(!this.on)this.t0=G.t;p.yw=p.yw??p.a;this.y0=p.a;p.a=p.yw=PI/2-.35}this.on=p;this.side=side},
  stop(){if(!this.on)return;this.on.a=this.y0;this.on=null;G.t=this.t0;for(const p of people())p.pt=undefined;G.cam.p=undefined},
  turn(d){const p=this.on||(Couch.V.length===1&&Couch.V[0].P);if(p){p.a+=d;p.yw=p.a}},
  // k: 0 close to the face, 1 the hero from the knees up. Showing a move steps back to make room
  k:1,z:0,o:0,aim(p,side,dt){const c=G.cam,W=innerWidth,H=innerHeight,tall=H>W*1.1,busy=Couch.sh&&!this.on;this.k=min(1,this.k+dt/2.6);this.z+=((busy?1:0)-this.z)*(1-Math.exp(-4*dt));const u=this.k<.35?0:(this.k-.35)/.65,e=u*u*(3-2*u),vis=lerp(lerp(66,122,e),this.on?165:250,this.on?1:this.z);
    const o=busy||touch.on?0:clamp(mouse.x/W-side,-.5,.6)*-.7;p.a-=this.o;this.o+=(o-this.o)*(1-Math.exp(-5*dt));p.a+=this.o;if(!p.atk)p.yw=p.a;
    c.p=lerp(.12,.24,e);c.s=(tall?H*.4:H)/vis;c.x=p.x;c.y=p.y;c.z=(p.gz||0)+lerp(lerp(104,76,e),59,this.on?1:this.z);c.a=0;c.sx=tall?0:(side-.5)*W;c.sy=tall?-H*(this.on?.31:.19):H*.02;if(Pad.on&&abs(Pad.ax)>.2)this.turn(-Pad.ax*dt*3)},
  frame(dt){G.t+=dt;this.on.vx=this.on.vy=0;this.aim(this.on,this.side,dt);draw();V3.render(dt)}};
// drag the hero round
{let x=null;addEventListener('pointerdown',e=>{x=/^lobby solo|^bag/.test(ui.dataset.s||'')&&!e.target.closest('button,input,.pnl')?e.clientX:null});addEventListener('pointermove',e=>{if(x===null)return;Look.turn((x-e.clientX)*.012);x=e.clientX});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>x=null)}

// ---------- taking, swapping and using what is in the bag ----------
function wield(w){run.w=w;P.ch=P.heat=P.hot=P.en=P.nsh=0;P.atk=null;P.last=null;P.trail=[];UI.hud(1)}
function takeWeapon(w,x,y){const o=run.w;if(run.bag.length<SPARE)run.bag.push(o);else G.dr.push({k:'wep',w:o,x,y:y+4,t:0});wield(w);P.spc=0}
function swapWeapon(){if(!run.bag.length||P.atk&&!P.atk.done||P.dt>0)return;run.bag.push(run.w);wield(run.bag.shift());P.spc=max(P.spc,.4);Snd.play('swing');G.fx.push({k:'sigil',x:P.x,y:P.y,r:64,t:.35,m:.35,c:'#ffd9a0'});text(P.x,P.y-120,WP[run.w].n,'#ffe2a0',18)}
function drinkJar(){if(!run.jars||P.hp<=0||P.hp>=P.mh)return false;run.jars--;heal(22);Snd.play('mend');G.fx.push({k:'nova',x:P.x,y:P.y,r:90,t:.4,m:.4,c:'#ffb469'});UI.hud(1);return true}
function bagStep(){if(pressed.KeyX||touch.X){pressed.KeyX=touch.X=0;swapWeapon()}if(pressed.KeyV||touch.V){pressed.KeyV=touch.V=0;drinkJar()}}

// ---------- the screen ----------
let bagSel=null;
function showBag(back){if(!back&&(!inPlay()||ME.hp<=0&&!multi()))return;G.state='pause';const live=Net.on;if(!live)Look.start(ME,(1-min(820/innerWidth,.64))/2);
  const close=()=>{Look.stop();if(back)back();else play()};UI.bagClose=close;
  const jar={k:'jar',n:'Jar of Light',s:`${run.jars} of ${JARS}`,i:'<img src="img/jar.webp" alt="">',h:()=>`<h3>Jar of Light</h3><p>Light you found while you were already full. Drink one to get 22 back. ${touch.on?'':`In a fight, press <kbd>${label('jar')}</kbd>.`}</p>${run.jars?btn(P.hp<P.mh?'Drink one':'You are full already',()=>{drinkJar();draw()},{c:P.hp<P.mh?'go':'go no'}):'<p class="dim">You have none. Pick up light when you do not need it, and it goes in here.</p>'}`};
  const wep=(w,i)=>({k:'w'+w+i,n:WP[w].n,s:i<0?'In your hand':'Spare',i:`<img src="img/w-${w}.webp" alt="">`,on:i<0,h:()=>(i<0?'':`<div class="foot">${btn('Hold this one',()=>{run.bag[i]=run.w;wield(w);bagSel='w'+w+-1;draw()})}${btn('Leave it here',()=>{run.bag.splice(i,1);const p=floorNear(ME.x+60,ME.y,20);G.dr.push({k:'wep',w,...p,t:0});bagSel=null;draw()},{c:'sec'})}</div>`)+info('w',w,[run.w,run.E,run.R].slice(i<0?0:1))+(run.rfs[w]?`<div class="inf"><p><b>Reforged: ${RF[w][run.rfs[w]-1][0]}.</b> ${RF[w][run.rfs[w]-1][1]}</p></div>`:'')+(run.tmp?`<div class="inf"><p><b>Tempered ×${run.tmp}.</b> +${20*run.tmp}% weapon damage.</p></div>`:'')});
  const abl=(k,s)=>({k:'s'+k,n:SK[k].n,s,i:med(ic(k),SKC[k]),h:()=>info('s',k,[run.w])+(run.dbl[k]?`<div class="inf"><p><b>Practised.</b> ${TWICE.includes(k)?'It goes off twice.':'It comes back in half the time.'}</p></div>`:'')}),pl=(k,n,s,i,t)=>({k,n,s,i,h:()=>`<div class="inf"><h3>${n} <small>${s}</small></h3><p>${t}</p></div>`});
  const parts=()=>[['Ready to use',[wep(run.w,-1),...run.bag.map(wep),...Array(SPARE-run.bag.length).fill(0).map((_,i)=>({k:'e'+i,n:'Empty',s:'Room for a weapon',i:'',e:1,h:()=>'<div class="inf"><p>Pick up a weapon and the one you hold goes in here, so you can switch in the middle of a fight.</p></div>'})),abl(run.E,'You keep this'),...(run.R?[abl(run.R,'This realm')]:[]),...(run.steal&&run.steal.n>0?[pl('steal',STEAL[run.steal.k],'Stolen, ×'+run.steal.n,med(ic('steal'),'#ff9dbb'),'A move you took from a monster you shattered. It works a few times, then it is gone.')]:[]),pl('ult',UL[run.cls].n,'Ultimate',med(ic('u-'+run.cls),'#ffd26a'),UL[run.cls].t),jar]],
    ['Rare finds',Object.keys(run.rel).map(k=>pl('r'+k,RELIC[k].n,RQ[RELIC[k].q].n,med(ic('r-'+k),RQ[RELIC[k].q].c),RELIC[k].t)),'Nothing yet. Relics are rare: guardians, bosses, elites and side room chests are your best chance.'],
    ['Words on your weapon',run.words.map((w,i)=>pl('o'+w+i,w[0]+w.slice(1).toLowerCase(),'Word',med(ic('W-'+w),WORDS[w].c),WORDS[w].d+COMB.filter(c=>c[0].includes(w)&&c[0].every(x=>run.words.includes(x))).map(c=>`<br><b>${c[1]}.</b> ${c[2]}`).join(''))),`None yet. You can carry ${slots()}.`],
    ['Upgrades',Object.keys(run.b).map(k=>{const f=FAM[BO[k][0]],n=Object.keys(run.b).filter(q=>BO[q][0]===BO[k][0]).length;return pl('b'+k,BO[k][1],f[0],med(ic(k)+(run.b[k]>1?`<sub>×${run.b[k]}</sub>`:''),f[1]),BO[k][2]+(run.b[k]>1?` <b>${RAR[run.b[k]]||'×'+run.b[k]}.</b>`:'')+(f[2]?`<br><span class="dim">${min(n,3)} of 3 ${f[0]} upgrades. ${n>2?'Awake':'At three'}: ${f[2]}</span>`:''))}),'None yet. You choose one after each level.'],
    ...(run.found.length?[['Unlocked for good on this run',run.found.map(k=>pl('f'+k,(WP[k]||SK[k]).n,WP[k]?'Weapon':'Ability',WP[k]?wimg(k):med(ic(k),SKC[k]),(WP[k]||SK[k]).t))]]:[])];
  const draw=()=>{if(!live)G.state='pause';const L=parts(),all_=L.flatMap(p=>p[1]),s=all_.find(i=>i.k===bagSel)||all_[0];bagSel=s.k;const c=CL[run.cls];
    screen('bag'+(live?' live':''),()=>`<div class="pnl"><div class="ltop"><h2>${c.n}</h2><p><b class="wx">${Math.round(run.wax)} wax</b></p></div><div class="st"><span><b>${Math.ceil(P.hp)}</b> of ${Math.round(P.mh)} light</span><span><b>${P.md}</b> ${P.md>1?'dashes':'dash'}</span><span><b>${run.kills}</b> shattered</span></div>${live?'<p>The fight goes on without you while this is open.</p>':''}
      <div class="bagg"><div class="items">${L.map(([h,I,none])=>`<h3>${h}</h3>${I.length?`<div class="its">${I.map(i=>btn(`<span class="ic">${i.i}</span><b>${i.n}</b><small>${i.s}</small>`,()=>{bagSel=i.k;draw()},{c:'itm'+(i.e?' em':'')+(i.on?' eq':''),p:i.k===s.k})).join('')}</div>`:`<p class="dim">${none}</p>`}`).join('')}</div><div class="dtl">${s.h()}</div></div>
      <div class="foot">${btn('Back',close,{c:'sec'})}</div></div>`);if(live)return;G.state='pause'};draw()}
