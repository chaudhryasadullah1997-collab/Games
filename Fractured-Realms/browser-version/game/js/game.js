'use strict';
// ---------- state ----------
const cv=document.getElementById('cv'),ov=cv.getContext('2d');let cx=ov;
const G={state:'menu',t:0,en:[],bl:[],zn:[],rg:[],fx:[],pt:[],tx:[],dr:[],tm:[],al:[],room:null,shake:0,hs:0,slow:0,stop:0,grav:null,noise:null,pulses:[],idle:0,hint:0,cam:{x:0,y:0,z:0,s:1,a:0,sx:0,sy:0}};
// P is whoever is acting right now; ME is the person at this screen. VIS is set while replaying a teammate's move, which only shows and never hurts.
let P=null,run=null,ME=null,VIS=null;
const inPlay=()=>G.state==='play';
const running=()=>inPlay()||(Net.on&&G.room&&G.state==='pause');
function as(m,f){const p=P,r=run,v=VIS,en=G.en;P=m.P;run=m.run;VIS=m;G.en=[];try{f()}finally{P=p;run=r;VIS=v;G.en=G.en.length?en.concat(G.en):en}}
const all=()=>[ME,...Net.list().map(m=>m.P)].filter(p=>!p.down&&p.hp>0);
const B=id=>run.b[id]||0, pair=(w,s)=>run.w===w&&(run.E===s||run.R===s);
const has=id=>G.room&&G.room.id===id;
const later=(t,f)=>G.tm.push({t,f,p:P,v:VIS,c:CO});
const areaMul=()=>1+.06*up('area')+.25*B('p3')+(run.cls==='kindler'?.25:0), areaR=()=>1+.03*up('area')+.12*B('p3');
const rank=()=>P?min(4,floor(P.flow/25)):0;
const RANKS=['','Lit','Bright','Blazing','Radiant'];

// ---------- art ----------
const IMG={},SP={};
const MODELS='lamplighter glassblower cutter leadsmith watcher seamstress bellringer inkwright lensgrinder kindler ant bat bob cat chandelier choir draft gazer goat imp jelly lampeater listener metronome moth orrery snuffer spider wasp wickless broke'.split(' ');
const NAMES=('shadow tilted tiny sound space draft boss'.split(' ').flatMap(r=>[...'fwsg'].map(k=>`t-${r}-${k}`)).join(' ')+' '+MODELS.map(k=>'m-'+k).join(' ')+' urn barrel pew angel chest door anvil spikes moth lampeater wickless soot goat imp chandelier bob ant spider wasp cat bat listener choir metronome jelly hound gazer orrery draft snuffer meteor planet brazier weight box pillar tomb cup bread boot candle portal jar wax lamplighter kindler cutter leadsmith watcher seamstress bellringer inkwright lensgrinder w-blade w-cutters w-maul w-spear w-chain w-kiln w-bow w-needle w-prism w-pipe w-bell w-moth w-staff h-blade h-cutters h-maul h-spear h-chain h-lantern h-kiln h-bow h-needle h-pipe h-staff').split(' ');
let loaded=0;
const loadArt=cb=>{const all_=NAMES.length+MODELS.length,one=()=>cb(++loaded/all_);
  for(const n of MODELS){const s=document.createElement('script');s.src='js/m/'+n+'.js';s.onload=s.onerror=one;document.body.append(s)}
  for(const n of NAMES){const i=new Image();i.onload=i.onerror=()=>{if(i.width&&!/^[tm]-/.test(n))SP[n]=prep(i,/^[wh]-|brazier|weight|box|pillar|urn|barrel|pew|angel|chest|door|anvil|spikes|tomb|cup|bread|boot|candle|portal|jar|wax|meteor|planet/.test(n)?null:MO[n]?'#c98d86':'#9fb4d8');one()};i.src='img/'+n+'.webp';IMG[n]=i}};
// sprites get a thin rim so dark monsters read on dark floors, and a white copy for hit flashes
function prep(i,rim,ra=.42){
  const p=4,w=i.width+p*2,h=i.height+p*2,mk=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const sil=col=>{const c=mk(),x=c.getContext('2d');x.drawImage(i,p,p);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);return c};
  const c=mk(),x=c.getContext('2d');
  if(rim){const s=sil(rim);x.globalAlpha=ra;for(let k=0;k<8;k++)x.drawImage(s,cos(k*PI/4)*2.2,sin(k*PI/4)*2.2);x.globalAlpha=1}
  x.drawImage(i,p,p);return{c,f:sil('#fff'),w,h};
}
const glowC={};
function glow(col){if(glowC[col])return glowC[col];if(col.length===4)return glowC[col]=glow('#'+[...col.slice(1)].map(c=>c+c).join(''));const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,col);g.addColorStop(.35,col+'88');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,128,128);return glowC[col]=c}
const gl=(x,y,r,col,a=1)=>{cx.globalAlpha=a;cx.drawImage(glow(col),x-r,y-r,r*2,r*2);cx.globalAlpha=1};

// ---------- small helpers ----------
const shake=n=>{if(VIS)n*=.3;if(meta.shake)G.shake=max(G.shake,n)};
const pan=x=>P?clamp((x-P.x)/600,-1,1):0;
function text(x,y,s,c='#e6dfd0',z=17){if(isNaN(s)&&G.tx.some(t=>t.s===s&&t.t<.45&&hypot(t.x-x,t.y-y)<90))return;G.tx.push({x:x+rnd(-8,8),y,s,c,z,t:0});if(G.tx.length>50)G.tx.shift()}
function shards(x,y,n,c,sp=260){for(let i=0;i<n&&G.pt.length<420;i++){const a=rnd(TAU),v=rnd(.25,1)*sp;G.pt.push({x,y,z:rnd(10,40),vx:cos(a)*v,vy:sin(a)*v*.7,vz:rnd(60,240),r:rnd(2,6),a:rnd(TAU),c:Array.isArray(c)?pick(c):c,t:rnd(.35,.9)})}}
const near=(x,y,r,n=1,skip)=>G.en.filter(e=>!e.dead&&e.born<=0&&e!==skip&&hypot(e.x-x,e.y-y)<r+e.r).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y)).slice(0,n);
function noise(x,y,r){if(!has('sound'))return;G.pulses.push({x,y,r:0,m:r});if(P.hush<=0)G.noise={x,y,t:4}}
function lit(x,y){for(const p of all())if(!(p.snuff>0)&&hypot(p.x-x,p.y-y)<p.view*.82)return true;for(const l of G.room.lamps||[])if(l.on&&hypot(l.x-x,l.y-y)<210)return true;return G.al.some(a=>(a.k==='candle'||a.k==='flare')&&hypot(a.x-x,a.y-y)<(a.k==='flare'?380:200))||G.bl.some(b=>b.team===0&&hypot(b.x-x,b.y-y)<90)}

// ---------- damage to enemies ----------
// o: x,y origin of the knock; kn knockback; w weapon hit; po how hard it cracks; area; crit; who
function hit(e,d,o={}){
  if(VIS||e.dead||e.born>0)return 0;
  let m=1+.05*up('dmg'),crit=o.crit;
  m*=1+rank()*(.08+.09*B('f3'));
  if(rel('heart'))m*=1.45;if(rel('hammer')&&e.big)m*=1.25;if(rel('lens')&&!crit&&!o.dot&&rnd()<.125)crit=1;
  if(B('c1'))m*=1.7;if(B('c4'))m*=1.4;
  if(o.area)m*=areaMul();if(P.gz-e.gz>60&&!o.dot)m*=1.2; // the high ground
  if(o.ghost)m*=1+.6*B('e4');
  if(e.float>0){m*=1.5;if(o.w&&run.w==='bow')crit=1;if(o.w&&run.w==='staff')m*=2}
  if(B('v1')&&e.hp<e.mh*.5)m*=1+.3*B('v1');
  if(o.w){m*=1+.2*(run.tmp||0);
    if(P.ctr>0){P.ctr=0;crit=1;text(e.x,e.y-e.h-14,'Counter','#cfe9ff',24);const x=e.x,y=e.y;later(.03,()=>blast(x,y,125,26,0,{kn:330,po:2.5,col:'#bfe4ff'}))}
    if(P.crits>0){P.crits--;crit=1}
    if(run.w!=='cutters'&&!o.back&&!o.ghost&&!e.big&&cos(angd(e.face,atan2(e.y-P.y,e.x-P.x)))>.6){m*=1.25;if(e.wake>1)text(e.x,e.y-e.h-14,'From behind','#c9d4ff',14)}
    if(P.snuffHit){m*=pair('cutters','snuff')?6:3;P.snuffHit=0;P.snuff=0;text(e.x,e.y-e.h,'From the dark','#b9c4ff',19)}
    if(run.w==='cutters'&&(e.turn>0||e.crk>0||e.stun>0||P.hush>0||(e.holeT>G.t&&pair('cutters','hole'))||cos(angd(e.face,atan2(e.y-P.y,e.x-P.x)))>.25)){m*=2;crit=crit||0;o.back=1}
    if(run.cls==='watcher'&&P.still>1){m*=1.6}
    if(G.t<e.crumbT&&(run.w==='chain'||run.w==='staff')&&pair(run.w,'crumb'))m*=2;
    if(e.stun>0&&(pair('spear','storm')||pair('blade','nova')))crit=1;
    if(e.holeT>G.t&&(run.w==='staff'||run.w==='maul')&&pair(run.w,'hole'))m*=2;
    if(o.crit&&run.w==='bow'&&pair('bow','star')&&!o.ghost)later(.1,()=>zone(e.x,e.y,70,.4,0,{team:0,fall:1,cb:z=>blast(z.x,z.y,70,40,0,{kn:120})}));
  }
  if(crit){m*=2;if(B('z1')&&!o.chn&&!o.dot)near(e.x,e.y,210,2,e).forEach(f=>{G.fx.push({k:'arc',x:e.x,y:e.y-30,x2:f.x,y2:f.y-30,t:.16,m:.16,c:'#7fd4ff'});later(.04,()=>hit(f,14*B('z1'),{chn:1,x:e.x,y:e.y}))})}
  if(e.shieldUp&&!o.slam&&!o.back&&cos(angd(e.face,atan2((o.y??P.y)-e.y,(o.x??P.x)-e.x)))>.35&&!(o.po>2)){m*=.25;if(o.w)text(e.x,e.y-e.h,'Blocked','#999',14)}
  if((has('shadow')||B('c4'))&&!lit(e.x,e.y)&&!o.dot)m*=.5;
  if(e.dodge>G.t){text(e.x,e.y-e.h,'Dodged','#ffb4a8',15);return 0}
  d*=m;if(e.arm>0){const a=min(e.arm,d);e.arm-=d;e.hp-=d-a;if(e.arm<=0){e.arm=0;text(e.x,e.y-e.h-10,'Armour gone','#ffd27a',18);shards(e.x,e.y-e.h*.5,16,['#ffd27a','#b98a4a','#fff']);Snd.play('shatter',pan(e.x));e.stun=max(e.stun,.5)}}
  else{e.hp-=d;if(!e.big&&!o.dot&&d>1){const h=d>e.mh*.16||(o.kn||0)>250;if(h||e.s!=='wind')e.stun=max(e.stun,h?.34:.13)}}
  e.fl=.09;if(o.w&&!o.ghost){const hv=crit||(o.kn||0)>280;G.hs=max(G.hs,hv?.075:.035);if(hv&&!VIS)G.cam.pop=.018;const a=atan2(e.y-(o.y??P.y),e.x-(o.x??P.x));G.fx.push({k:'spark',x:e.x,y:e.y-e.h*.42,a,r:crit?90:58,t:.14,m:.14,c:crit?'#ffe9b0':'#ffb878'})}
G.idle=max(0,G.idle-2);
  if(d>=1&&!o.dot)text(e.x,e.y-e.h*.8,round(d),crit?'#ffd27a':o.ghost?'#8fe6d4':'#e6dfd0',crit?25:16);
  if(!e.wake)e.wake=1;
  const kn=(o.kn||0)*(1+.5*B('s1'))*(run.words.includes('BOUNCING')&&o.w?1.35:1)/(e.big?7:1);
  if(kn&&!e.sureNow){const a=atan2(e.y-(o.y??P.y),e.x-(o.x??P.x));e.kx+=cos(o.ka??a)*kn;e.ky+=sin(o.ka??a)*kn}
  // cracking
  if(!e.crk){e.poise-=(o.po??1)*(o.w&&run.words.includes('HEAVY')?1.8:1);
    if(e.poise<=0||(!e.big&&e.hp<e.mh*(.24+.14*B('t4'))&&e.hp>0)){e.crk=(e.big?3.6:2.8)*(1+.5*B('t4'));e.s='go';e.lg=null;Snd.play('crit',pan(e.x));shards(e.x,e.y-e.h*.5,8,['#cfe3ff','#fff']);G.zn=G.zn.filter(z=>z.own!==e)}}
  if(o.w&&!o.ghost&&run.cls==='glassblower'&&(P.hot=(P.hot||0)+1)%6===0)later(.03,()=>blast(P.x,P.y,125,18,0,{burn:1,kn:170,col:'#ff7a2e'}));
  if(o.w){onWeaponHit(e,d,o);if(!e.big&&e.hp>0&&rel('hammer')&&rnd()<.05){e.hp=0;text(e.x,e.y-e.h,'Shattered','#ffb93a',22);G.fx.push({k:'cut',x:e.x,y:e.y-e.h*.4,a:rnd(TAU),r:200,t:.3,m:.3,c:'#ffe2a0'})}if(!e.big&&e.hp>0&&e.hp<e.mh*.2&&aw('hunger')){e.hp=0;text(e.x,e.y-e.h,'Devoured','#ff5a78',18)}}
  if(e.leash&&!o.lsh&&!e.leash.dead)hit(e.leash,d/m*(o.rip&&pair('needle','leash')?2:1),{...o,w:0,lsh:1,kn:0});
  if(e.hp<=0)kill(e,o);
  return d;
}
function onWeaponHit(e,d,o){
  Snd.play(o.crit?'crit':'hit',pan(e.x));noise(e.x,e.y,150);
  shards(e.x,e.y-e.h*.45,2,['#e8873a','#ffd9a0','#b33']);
  if(!o.ghost){P.flow=min(100,P.flow+(WP[run.w].fg||4)*(1+.6*B('f1')));P.fd=0;gain(min(3.5,d*.045));if(aw('storm')&&++P.zc%5===0&&!o.chn){const x=e.x,y=e.y;later(.05,()=>bolt(x,y,26))}if(B('v2'))bleed(e,4*B('v2'));if(aw('flow')&&rank()>=2)P.dash=P.md}
  const W=run.words,n=w=>W.filter(x=>x===w).length;
  if(n('BURNING')||run.w==='kiln'||run.w==='staff'||o.burn)burn(e,3+2*n('BURNING'));
  if(n('FREEZING')){e.cold=min(8,(e.cold||0)+n('FREEZING'));e.coldT=2.5;if(e.cold>=6&&!e.big){e.stun=max(e.stun,1.3);e.cold=0;text(e.x,e.y-e.h,'Frozen','#8fd8ff');if(e.burn>0){blast(e.x,e.y,90,30,0,{col:'#cfe9ff'})}}}
  if(n('CHAINING')&&!o.chn)near(e.x,e.y,190,2*n('CHAINING'),e).forEach(f=>{G.fx.push({k:'arc',x:e.x,y:e.y-e.h*.5,x2:f.x,y2:f.y-f.h*.5,t:.16,m:.16,c:'#ffe45c'});hit(f,d*.3,{chn:1});if(n('BURNING'))burn(f,3)});
  if(n('THIRSTY')&&++P.th>=10/n('THIRSTY')){P.th=0;heal(1)}
}
const burn=(e,t)=>{e.burn=max(e.burn||0,t)};
const aw=f=>Object.keys(run.b).filter(k=>BO[k][0]===f).length>=3;
function kill(e,o={}){
  if(e.dead)return;e.dead=1;e.dt=0;run.kills++;if(Net.client){if(!Net.gone.has(e.id)){Net.gone.add(e.id);Net.send(['k',e.id])}}else if(e.k==='jelly')burst(e.x,e.y,rnd(TAU),TAU,8,210,{d:7*e.dm,c:'#a9f0e0',r:8});G.idle=0;G.hint=0;
  Snd.play('shatter',pan(e.x));shards(e.x,e.y-e.h*.4,e.big?60:14,['#a9c6ff','#e8873a','#f3ecdc','#6b2b2b'],e.big?480:300);G.hs=max(G.hs,e.big?.2:.06);shake(e.big?14:3);
  const v=(e.fake?0:e.big?(e.big>1?60:24):e.c*(e.elite?4:.9))*DIFF[run.dif].wax*(rel('coin')?1.5:1);if(!e.fake)dropRelic(e.big>1?'boss':e.big?'guard':e.elite?'elite':'monster',e.x,e.y);
  if(v){run.wax+=v*(1+.12*up('greed'));for(let i=0;i<min(e.big?18:4,v);i++)G.fx.push({k:'mote',x:e.x+rnd(-24,24),y:e.y-e.h*.4+rnd(-20,20),t:.45+i*.05,m:.45+i*.05,c:'#ffc070'})}
  if(!e.fake){gain(e.big?25:2);if(B('v3'))heal(1)}decal(e.x,e.y,e.r*(e.big?3:1.7),has('space')?'#101430':'#160708');if(e.ax)eliteDies(e);
  G.fx.push({k:'soul',x:e.x,y:e.y,h:e.h,t:.6,m:.6,n:e.k,a:e.ya??e.face,gz:(e.gz||0)+(e.z||0)+(e.fly?30:0)});if(!e.big)G.fx.push({k:'blast',x:e.x,y:e.y-e.h*.35,r:e.r*3,t:.22,m:.22,c:'#ffb878'});
  if(e.big){const{x,y}=floorNear(e.x,e.y,80);dropUnlock(x,y)}else if(e.elite&&Math.random()<.1)dropUnlock(e.x,e.y);
  if(Math.random()<.09&&!e.big)G.dr.push({k:'light',x:e.x,y:e.y,t:0});
  if(Math.random()<.025||(e.word))dropWord(e.x,e.y);
  if(B('c4'))heal(1);
  if(run.cls==='lensgrinder')P.heat=max(0,P.heat-.35);
  if(e.burn>0&&aw('ember'))later(.05,()=>blast(e.x,e.y,110,35,0,{col:'#ff8a3c',burn:1}));
  if(run.cls==='kindler'&&e.burn>0)near(e.x,e.y,160,2,e).forEach(f=>burn(f,4));
  if(e.stk)for(let i=0;i<e.stk;i++)G.al.push({k:'pin',x:e.x+rnd(-20,20),y:e.y+rnd(-20,20),t:14});
  G.zn=G.zn.filter(z=>z.own!==e);
  if(e.big){G.en.forEach(f=>{if(f!==e&&!f.dead){f.fake=1;later(rnd(.1,.6),()=>kill(f))}});G.bl=G.bl.filter(b=>!b.team);G.zn=G.zn.filter(z=>!z.team);if(!Net.on)G.slow=1.1}
}
function dropWord(x,y){G.dr.push({k:'word',w:pick(Object.keys(WORDS)),x,y,t:0})}
function heal(n){if(P.hp<=0)return;const h=min(P.mh-P.hp,n);P.hp+=h;if(h>=2)text(P.x,P.y-100,'+'+round(h),'#ffb469',18)}
function blast(x,y,r,d,team,o={}){
  const R=team?r:r*areaR();smash(b=>hypot(b.x-x,b.y-y)<R*.9+b.r);if(R>80)decal(x,y,R*.6,'#07050a');
  G.fx.push({k:'blast',x,y,r:R,t:.32,m:.32,c:o.col||(team?'#c8313a':'#ffab5e')});
  if(!o.quiet){Snd.play('slam',pan(x));shake(min(9,2+d/14));noise(x,y,380)}
  if(!team){for(const e of G.en)if(!e.dead&&e.born<=0&&hypot(e.x-x,(e.y-y))<R+e.r){hit(e,d*(o.mul?o.mul(e):1),{x,y,area:1,kn:o.kn??260,po:o.po??2,w:o.w,ghost:o.ghost,back:1});if(o.stun)e.stun=max(e.stun,o.stun/(e.big?3:1));if(o.burn)burn(e,3)}
    for(const w of G.room.weights||[]){const q=hypot(w.x-x,w.y-y);if(q<R+w.r){w.vx+=(w.x-x)/(q||1)*300;w.vy+=(w.y-y)/(q||1)*300}}}
  else{if(hypot(P.x-x,P.y-y)<R+8)hurt(d,{x,y});if(o.both&&!Net.client)for(const e of G.en)if(!e.dead&&e.born<=0&&!e.big&&hypot(e.x-x,e.y-y)<R+e.r)hit(e,d*3,{x,y,area:1,kn:200})}
}
// ---------- damage to the player ----------
function hurt(d,o={}){
  if(VIS||P.hp<=0||!running())return;
  if(P.dt>0){if(!P.slip){P.slip=1;P.flow=min(100,P.flow+8);if(!o.nokn){P.ctr=1.8;gain(6);if(rel('watch')){gain(20);for(const k in P.cool)P.cool[k]=max(0,P.cool[k]-3)}if(!multi())G.slow=max(G.slow,.28);text(P.x,P.y-112,'Perfect','#cfe9ff',22);Snd.play('crit');G.fx.push({k:'nova',x:P.x,y:P.y,r:120,t:.35,m:.35,c:'#cfe9ff'});if(B('z4'))bolts(5,24)}if(B('h1'))hold(.9,.35);if(aw('hour')){hold(1.1,1);P.crits=3;text(P.x,P.y-110,'Time holds its breath','#8fbcff',20)}}return}
  if(P.inv>0)return;
  if(P.parry>0){P.flow=min(100,P.flow+20);P.parry=0;P.inv=.5;P.spc=0;Snd.play('crit');text(P.x,P.y-110,'Parry','#ffd27a',24);if(P.fb>0)P.fbA+=d*2;for(const b of G.bl)if(b.team&&hypot(b.x-P.x,b.y-P.y)<260)Object.assign(b,{team:0,vx:-b.vx*1.6,vy:-b.vy*1.6,d:b.d*3,c:'#ffd27a',life:2,hs:null});blast(P.x,P.y,150,WP.blade.sd,0,{kn:480,w:0});G.hs=.08;return}
  if(run.cls==='leadsmith')d*=.85;
  if(P.fb>0){P.fbA+=d;d*=.25}
  P.hp-=d;P.inv=.75;P.fl=.15;P.flow*=B('f2')||run.cls==='lamplighter'?.75:.5;
  shake(8);Snd.play('hurt');shards(P.x,P.y-40,10,['#7a1a1a','#c8313a','#ffab5e']);text(P.x,P.y-100,'-'+max(1,round(d)),'#ff6a5e',22);
  G.fx.push({k:'red',t:.35,m:.35});
  if(o.x!==undefined&&!o.nokn){const a=atan2(P.y-o.y,P.x-o.x);P.kx+=cos(a)*230;P.ky+=sin(a)*230}
  Pad.rumble(.9,180);if(rel('thorn'))blast(P.x,P.y,190,45,0,{kn:300,col:'#ff6d85'});
  if(B('l3'))blast(P.x,P.y,150,50,0,{burn:1});
  if(P.hp<=0&&rel('night')){delete run.rel.night;P.hp=P.mh;P.inv=2.5;blast(P.x,P.y,340,90,0,{kn:560});text(P.x,P.y-120,'The bottle breaks','#ffb93a',28);return}
  if(P.hp<=0){
    if(up('revive')&&!run.revived){run.revived=1;P.hp=P.mh*.4;P.inv=2;blast(P.x,P.y,300,40,0,{kn:500});text(P.x,P.y-120,'Still lit','#ffab5e',28);return}
    P.hp=0;Snd.play('die');if(multi()){P.down=1;P.rv=0;P.ch=0;P.ink=null;text(P.x,P.y-120,'Down','#ff6a5e',28);if(Net.list().some(m=>!m.P.down))UI.toast('You are down','A teammate can stand by you to light you again.')}else{G.slow=2;later(.55,()=>UI.death())}
  }
}
// ---------- things in the air and on the floor ----------
// what someone made remembers its maker: vis for a teammate online, co for another seat at this computer
const tagV=o=>{if(VIS){o.vis=1;o.o=VIS}else if(CO)o.co=CO;return o},maker=o=>{const c=o.co;if(c){P=c.P;run=c.run}return c||null};
const shot=(x,y,a,v,o)=>{const b=tagV({x,y,vx:cos(a)*v,vy:sin(a)*v,r:7,life:3,team:1,d:9,c:'#ff6a4d',...o});G.bl.push(b);if(b.team&&Net.cast&&!o.quiet)Net.ev(['s',x,y,a,v,o])};
// n shots spread over an arc w (a full circle when w is TAU); gap leaves out that many
function burst(x,y,a,w,n,v,o={}){Snd.play('shot',pan(x));for(let i=0;i<n;i++){if(o.gap&&i<o.gap)continue;shot(x,y,a+(w>=TAU?i/n*TAU:(i/(n-1||1)-.5)*w),v,{...o,quiet:1})}if(Net.cast)Net.ev(['u',x,y,a,w,n,v,o])}
function hold(slow,stop){if(!multi()){if(stop>=1)G.stop=stop;else G.slow=max(G.slow,slow)}else for(const e of G.en)if(!e.dead&&e.born<=0&&!e.big)e.stun=max(e.stun,stop)}
const own=k=>a=>a.k!==k||(a.o||0)!==(VIS||0);
const zone=(x,y,r,t,d,o={})=>{const z=tagV({k:'c',x,y,r,t,m:t,d,team:1,...o});G.zn.push(z);if(z.team&&Net.cast)Net.zone(z);return z};
const haz=o=>{const z={m:o.t||.01,team:1,x:0,y:0,...o};G.zn.push(z);if(Net.cast)Net.zone(z);return z};
const line=(x,y,a,len,w,t,d,o={})=>{const z=tagV({k:'l',x,y,a,len,w,t,m:t,d,team:1,...o});G.zn.push(z);if(z.team&&Net.cast)Net.zone(z);return z};
const ring=(x,y,m,v,d,o={})=>{const r=tagV({x,y,r:o.r0||10,m,v,d,w:18,team:1,hit:new Set,...o});G.rg.push(r);if(r.team&&Net.cast)Net.ev(['r',x,y,m,v,d,o])};
function lineHit(z){smash(b=>segDist(b.x,b.y,z.x,z.y,z.x+cos(z.a)*z.len,z.y+sin(z.a)*z.len)<z.w+b.r);for(const e of G.en)if(!e.dead&&e.born<=0&&segDist(e.x,e.y,z.x,z.y,z.x+cos(z.a)*z.len,z.y+sin(z.a)*z.len)<z.w+e.r)hit(e,z.d,{...z.o,x:z.x,y:z.y})}

// ---------- weapons ----------
function arc(s,rg,wd,d,o={}){rg*=s.rg||1;smash(b=>hypot(b.x-s.x,b.y-s.y)<rg+b.r&&(wd>6||abs(angd(atan2(b.y-s.y,b.x-s.x),s.a))<wd/2+.3));
  G.fx.push({k:'slash',x:s.x,y:s.y-34,a:s.a,r:rg,w:wd,t:.17,m:.17,c:s.ghost?'#7fe6d2':o.c||'#ffb05e',f:s.flip});
  let n=0;for(const e of G.en)if(!e.dead&&e.born<=0&&hypot(e.x-s.x,e.y-s.y)<rg+e.r&&(wd>6||abs(angd(atan2(e.y-s.y,e.x-s.x),s.a))<wd/2+.15)){hit(e,d*s.m,{w:1,x:s.x,y:s.y,ghost:s.ghost,...o});n++}
  for(const w of G.room.weights||[])if(hypot(w.x-s.x,w.y-s.y)<rg+w.r+6&&(wd>6||abs(angd(atan2(w.y-s.y,w.x-s.x),s.a))<wd/2+.3)){const k=(o.kn||160)*1.5;w.vx=cos(s.a)*k;w.vy=sin(s.a)*k;w.p=1;if(run.w==='maul'&&w.anvil&&pair('maul','anvil')){w.vx=cos(s.a)*1100;w.vy=sin(s.a)*1100;w.d=145}}
  return n;
}
const WF={
  maul(s,st,ch){Snd.play('heavy');const full=ch>.95;arc(s,120,2.5,22+48*ch,{kn:300+620*ch,po:2+4*ch,area:1,c:'#b9a4ff'});shake(3+6*ch);if(full){const x=s.x+cos(s.a)*85,y=s.y+sin(s.a)*85;G.fx.push({k:'blast',x,y,r:105,t:.3,m:.3,c:'#b9a4ff'});Snd.play('slam')}},
  bow(s,st,ch){Snd.play('bow');const c=P.perf&&!s.ghost;shot(s.x+cos(s.a)*30,s.y+sin(s.a)*30,s.a,620+560*ch,{team:0,r:10,d:(14+34*ch)*s.m,life:1.1,pierce:1,k:'arrow',c:c?'#ffe9b0':'#9fe0ff',crit:c,po:1+2*ch,kn:120+160*ch,ghost:s.ghost})},
  needle(s,st){Snd.play('needle');shot(s.x+cos(s.a)*30,s.y+sin(s.a)*30,s.a+rnd(-.05,.05),980,{team:0,r:6,d:9*s.m,life:.55,k:'needle',c:'#ff8fb8',po:.35,kn:25,ghost:s.ghost})},
  prism(s,st){Snd.play('beam');beam(s,s.x+cos(s.a)*34,s.y+sin(s.a)*34,s.a,560,6*s.m*(pair('prism','reflect')&&P.twin>0?2:1),2,null)},
  pipe(s,st){Snd.play('bow');const big=s.big||pair('pipe','flare')&&G.al.some(a=>a.k==='flare');shot(s.x+cos(s.a)*34,s.y+sin(s.a)*34,s.a,430,{team:0,r:big?24:14,d:40*s.m*(big?1.7:1),R:big?165:92,life:1.05,k:'bubble',c:'#ff8a3c',bn:1,cl:s.cl,ghost:s.ghost})},
  bell(s,st){Snd.play('tick');Snd.tone(420+st%4*60,.5,{v:.06});ring(s.x,s.y,235*areaR(),560,14*s.m,{team:0,w:20,c:'#d8bb74',wp:1,ghost:s.ghost,a:s.a});noise(s.x,s.y,300)},
  moth(s,st){Snd.play('needle');shot(s.x,s.y,s.a+rnd(-.7,.7),330,{team:0,r:8,d:7*s.m,life:2,home:1,k:'moth',c:'#c9f2c0',po:.4,kn:15,ghost:s.ghost})},
  staff(s,st){Snd.play('bow');const big=(P.pyreT>0&&pair('staff','pyre'))?1.5:1;shot(s.x+cos(s.a)*44,s.y+sin(s.a)*44,s.a,560,{team:0,r:13,d:34*s.m,R:92*big,life:s.home?1.5:1,home:s.home,cl:s.cl,k:'fire',c:'#ff7a2e',ghost:s.ghost})}
};
Object.entries({blade:8,cutters:3.2,maul:18,spear:7,chain:4.5,kiln:4,bow:16,needle:3.5,prism:1.6,pipe:10,bell:5,moth:3,staff:10}).forEach(([k,v])=>WP[k].fg=v);
const HOLD={maul:.85,bow:.62};
function beam(s,x,y,a,len,d,split,skip){
  let best=null,bd=len;smash(b=>segDist(b.x,b.y,x,y,x+cos(a)*len*.8,y+sin(a)*len*.8)<b.r);
  for(const e of G.en)if(!e.dead&&e.born<=0&&e!==skip){const t=(e.x-x)*cos(a)+(e.y-y)*sin(a);if(t>0&&t<bd&&abs((e.x-x)*sin(a)-(e.y-y)*cos(a))<e.r+12){bd=t;best=e}}
  let pr=null;if(split)for(const l of G.al)if(l.k==='prism'){const t=(l.x-x)*cos(a)+(l.y-y)*sin(a);if(t>0&&t<bd&&abs((l.x-x)*sin(a)-(l.y-y)*cos(a))<34){bd=t;pr=l}}
  const X=x+cos(a)*bd,Y=y+sin(a)*bd;G.fx.push({k:'beam',x,y:y-34,x2:X,y2:Y-34,t:.11,m:.11,c:s.ghost?'#7fe6d2':'#bdf3ff',w:split?7:4});
  if(pr){for(let i=0;i<5;i++)beam(s,pr.x,pr.y,a+(i-2)*.32,520,d*1.1,0,null);return}
  if(best){hit(best,d,{w:1,po:.35,kn:18,ghost:s.ghost,x:s.x,y:s.y,burn:pair('prism','candle')&&G.al.some(q=>q.k==='candle')});if(split)near(best.x,best.y,230,2,best).forEach(f=>beam(s,best.x,best.y,atan2(f.y-best.y,f.x-best.x),240,d*.6,0,best))}
}
function strike(ch=0,force){
  const w=run.w,q=P.st++,st=force??q,s={x:P.x,y:P.y,a:P.a,m:P.pat?1+1.4*B('h4'):1,flip:st%2};
  Net.act(['a',w,st,ch,P.perf?1:0]);WF[w](s,st,ch);P.sw=1;P.sf=-P.sf;noise(P.x,P.y,w==='maul'?420:300);
  const again=(t,m,g)=>later(t,()=>{if(P.hp>0)WF[w]({...s,m,ghost:g,...(g?{}:{x:P.x,y:P.y,a:P.a})},st,ch)});
  const n=k=>run.words.filter(x=>x===k).length;
  for(let i=0;i<n('DOUBLE');i++)again(.1+.06*i,.45,0);
  for(let i=0;i<n('ECHOING');i++)again(.6+.2*i,.5,1);
  if(B('e2')&&q%4===3)again(.25,1,1);
  if(aw('echo')){const h=P.hist[max(0,P.hist.length-30)]||s;later(.05,()=>WF[w]({x:h.x,y:h.y,a:P.a,m:.5,ghost:1},st,ch))}
  if(P.twin>0)WF[w]({x:P.tx,y:P.y,a:PI-P.a,m:.6,ghost:1},st,ch);
  for(const g of G.al)if(g.k==='ghost'){const e=near(g.x,g.y,420,1)[0];if(e)WF[w]({x:g.x,y:g.y,a:atan2(e.y-g.y,e.x-g.x),m:.55,ghost:1},st,ch)}
  P.still2=0;P.pat=0;
}
const WS={
  blade(){P.parry=.42;Snd.play('tick')},
  cutters(){const a=P.a,l=min(300,max(120,hypot(aim.x-P.x,aim.y-P.y))),x=P.x,y=P.y;P.x+=cos(a)*l;P.y+=sin(a)*l;inside(P,18);solid(P,17);P.inv=max(P.inv,.25);const L=hypot(P.x-x,P.y-y);G.fx.push({k:'beam',x,y:y-34,x2:P.x,y2:P.y-34,t:.22,m:.22,c:'#a7ecff',w:12});lineHit({x,y,a,len:L,w:36,d:35,o:{w:1,back:1,po:3,kn:60}});Snd.play('dash');G.en.forEach(e=>{if(hypot(e.x-P.x,e.y-P.y)<160)e.turn=1.2})},
  maul(){const x=aim.x,y=aim.y;G.al.push(tagV({k:'well',x,y,t:.75}));Snd.play('power');later(.75,()=>blast(x,y,150,55,0,{kn:120,po:4,col:'#9a82d8'}))},
  spear(){const s={x:P.x,y:P.y,a:P.a};G.fx.push({k:'thrust',x:s.x,y:s.y-34,a:s.a,r:380,t:.3,m:.3,c:'#fff'});lineHit({...s,len:380,w:34,d:40,o:{w:1,kn:320,po:3}});Snd.play('heavy');for(const a of G.al)if(a.k==='ink')a.hot=1},
  chain(){shot(P.x,P.y,P.a,620,{team:0,r:24,d:45,life:1.1,k:'lantern',c:'#ff9d4a',pierce:1,boom:1,po:2,kn:160,re:1});Snd.play('dash')},
  kiln(){Snd.play('heavy');arc({x:P.x,y:P.y,a:P.a,m:1},115,2.2,60,{kn:40,po:4,c:'#ffb05e'});near(P.x+cos(P.a)*60,P.y+sin(P.a)*60,95,9).forEach(e=>{if(!e.big){e.float=max(e.float,1.4);e.air=1.4}});P.kx+=cos(P.a)*200;P.ky+=sin(P.a)*200},
  bow(){const x=aim.x,y=aim.y;for(let i=0;i<9;i++)later(.12+i*.07,()=>{const a=rnd(TAU),r=rnd(95);zone(x+cos(a)*r,y+sin(a)*r,46,.18,0,{team:0,cb:z=>blast(z.x,z.y,46,24,0,{kn:40,col:'#9fe0ff',quiet:i%3,po:1})})})},
  needle(){let k=0;for(const a of G.al)if(a.k==='pin'){a.t=0;k++;const A=atan2(P.y-a.y,P.x-a.x);shot(a.x,a.y,A,1250,{team:0,r:12,d:14,life:hypot(P.x-a.x,P.y-a.y)/1250,k:'needle',c:'#ff4d7d',pierce:1,po:.7,rip:1})}
    G.en.forEach(e=>{if(e.stk&&!e.dead){const n=e.stk;e.stk=0;k+=n;G.fx.push({k:'arc',x:e.x,y:e.y-30,x2:P.x,y2:P.y-34,t:.2,m:.2,c:'#ff4d7d'});hit(e,14*n,{w:1,rip:1,po:n*.6,kn:-160})}});if(k)Snd.play('finish');else P.spc=.2},
  prism(){G.al=G.al.filter(own('prism'));G.al.push(tagV({k:'prism',x:aim.x,y:aim.y,t:9}));Snd.play('power')},
  pipe(){for(let i=0;i<5;i++)WF.pipe({x:P.x,y:P.y,a:P.a+(i-2)*.22,m:.6,flip:0},0)},
  bell(){ring(P.x,P.y,380*areaR(),620,50,{team:0,w:30,c:'#ffd98a',st:1,kn:520});Snd.play('bell');noise(P.x,P.y,900)},
  moth(){for(let i=0;i<10;i++)shot(P.x,P.y,i*TAU/10,380,{team:0,r:8,d:9,life:3,home:1,k:'moth',c:'#c9f2c0',po:.5});Snd.play('power')},
  staff(){const x=aim.x,y=aim.y;Snd.play('power');for(let i=0;i<4;i++)later(i*.22,()=>zone(x+(i?rnd(-110,110):0),y+(i?rnd(-80,80):0),95,.42,0,{team:0,fall:1,cb:z=>blast(z.x,z.y,95,45,0,{burn:1,kn:200,w:0,col:'#ff7a2e'})}))}
};

// ---------- abilities ----------
let aim={x:0,y:0};
const SF={
  flare(){G.al.push(tagV({k:'flare',x:P.x,y:P.y,t:3.5}));blast(P.x,P.y,270,20,0,{stun:1.3,kn:160,col:'#ffe2b0'});G.bl=G.bl.filter(b=>!b.team);Snd.play('power')},
  snuff(){P.snuff=5;P.snuffHit=1;Snd.play('dash')},
  candle(){G.al=G.al.filter(own('candle'));G.al.push(tagV({k:'candle',x:aim.x,y:aim.y,t:9,tk:0}));Snd.play('power')},
  tilt(){const a=P.a;tip(a,820,2000);P.skT='tilt'},
  anvil(){const x=aim.x,y=aim.y;zone(x,y,72,.35,0,{team:0,fall:2,cb:()=>{blast(x,y,78,75,0,{kn:260,po:4});(G.room.weights=G.room.weights||[]).push({x,y,r:27,vx:0,vy:0,anvil:1,t:12,d:60})}})},
  float(){near(aim.x,aim.y,165*areaR(),30).forEach(e=>{e.float=e.big?1.5:3;if(!e.big){e.s='go';G.zn=G.zn.filter(z=>z.own!==e)}});G.fx.push({k:'blast',x:aim.x,y:aim.y,r:165*areaR(),t:.6,m:.6,c:'#b9a4ff'});Snd.play('power')},
  boot(){const x=aim.x,y=aim.y,pop=pair('pipe','boot');zone(x,y,125*areaR(),.6,0,{team:0,fall:3,cb:()=>{blast(x,y,125,110,0,{kn:200,po:5,mul:e=>e.air>0||(e.float>0&&run.w==='kiln')?2:1});shake(12);if(pop)G.bl.forEach(b=>{if(b.k==='bubble')b.life=0})}})},
  crumb(){G.al=G.al.filter(own('crumb'));G.al.push(tagV({k:'crumb',x:aim.x,y:aim.y,t:4}));Snd.play('pickup')},
  ants(){const q=pair('bell','ants')?2:1;for(let i=0;i<6;i++)G.al.push(tagV({k:'ant',x:P.x-cos(P.a)*i*34,y:P.y-sin(P.a)*i*34,a:P.a,t:3.6,q,cd:0}));Snd.play('power')},
  toll(){ring(P.x,P.y,430*areaR(),760,25,{team:0,w:26,c:'#9fe8ff',st:.9,kn:460,toll:1});Snd.play('bell');G.pulses.push({x:P.x,y:P.y,r:0,m:900})},
  hush(){P.hush=4;G.noise=null;Snd.play('tick');text(P.x,P.y-100,'Hush','#9fe8ff',20)},
  feedback(){P.fb=2;P.fbA=5;later(2,()=>{const d=clamp(P.fbA*3,15,pair('blade','feedback')?180:90);blast(P.x,P.y,230,d,0,{kn:480,po:4,col:'#9fe8ff'});P.fb=0})},
  pyre(){P.pyreT=5;for(let i=0;i<3;i++)later(i*.24,()=>{blast(P.x,P.y,105+i*75,18,0,{burn:1,kn:130,col:'#ff7a2e',quiet:i})});Snd.play('power')},
  leash(){const t=near(aim.x,aim.y,420,2);if(t.length<2){P.cool.leash=.4;return}const[a,b]=t;a.leash=b;b.leash=a;a.lt=b.lt=6;Snd.play('power')},
  ink(){P.ink={pts:[],len:0};if(touch.on){const e=near(P.x,P.y,460,1)[0]||{x:aim.x,y:aim.y};for(let i=0;i<=20;i++)P.ink.pts.push([e.x+cos(i*TAU/20)*85,e.y+sin(i*TAU/20)*70]);endInk()}},
  wraith(){Snd.play('power');for(let i=0;i<5;i++)later(i*.09,()=>shot(P.x,P.y-10,P.a+(i-2)*.5,300,{team:0,r:17,d:34,life:3.2,home:1,k:'skull',c:'#8fd8ff',pierce:1,po:2,kn:120}));if(pair('moth','wraith'))for(let i=0;i<10;i++)shot(P.x,P.y,rnd(TAU),340,{team:0,r:8,d:9,life:3,home:1,k:'moth',c:'#c9f2c0',po:.5})},
  quake(){const a=P.a,x=P.x,y=P.y,n=pair('maul','quake')?18:9;Snd.play('slam');for(let j=0;j<n;j++){const i=j%9;later(i*.055+(j>8?.75:0),()=>{const q=70+i*66,X=x+cos(a)*q,Y=y+sin(a)*q;blast(X,Y,72,46,0,{kn:330,po:3,quiet:i%2,col:'#b9a4ff'});G.fx.push({k:'spike',x:X,y:Y,h:95+rnd(50),s:rnd(9),t:.7,m:.7,c:'#8a78c0'},{k:'crack',x:X,y:Y,r:60,s:rnd(99),t:1.2,m:1.2,c:'#0b0910'})})}},
  knives(){if(pair('cutters','knives'))P.crits=5;Snd.play('swing');for(let i=0;i<14;i++)later(i*.035,()=>shot(P.x,P.y-10,P.a+(i-6.5)*.13,820,{team:0,r:11,d:19,life:.9,k:'knife',c:'#fff0cf',w0:1,pierce:1,po:1,kn:90}))},
  storm(){Snd.play('power');const n=VIS?6:0,L=n?[...Array(n)].map(()=>({x:aim.x+rnd(-260,260),y:aim.y+rnd(-200,200)})):near(P.x,P.y,620,8);for(let i=0;i<8;i++)later(.06+i*.1,()=>{const e=L.length?L[i%L.length]:{x:aim.x+rnd(-150,150),y:aim.y+rnd(-100,100)};G.fx.push({k:'bolt',x:e.x,y:e.y,s:rnd(99),t:.26,m:.26,c:'#a8f0ff'},{k:'crack',x:e.x,y:e.y,r:55,s:rnd(99),t:1,m:1,c:'#0b1216'});blast(e.x,e.y,66,42,0,{col:'#9fe8ff',kn:120,po:2,stun:.5});Snd.play('crit')})},
  nova(){Snd.play('shatter');G.fx.push({k:'nova',x:P.x,y:P.y,r:300*areaR(),t:.8,m:.8,c:'#a9e4ff'});ring(P.x,P.y,310*areaR(),900,38,{team:0,w:30,c:'#a9e4ff',st:2.1,kn:60})},
  star(){const x=aim.x,y=aim.y;Snd.play('power');zone(x,y,150*areaR(),.75,0,{team:0,fall:1,big:1,cb:()=>{blast(x,y,150,90,0,{burn:1,kn:420,po:5});shake(12)}})},
  hole(){G.al=G.al.filter(own('hole'));G.al.push(tagV({k:'hole',x:aim.x,y:aim.y,t:3,tk:0}));Snd.play('power')},
  orbit(){G.al=G.al.filter(own('orbit'));G.al.push(tagV({k:'orbit',x:P.x,y:P.y,t:7,a:0,h:{}}));Snd.play('power')},
  reflect(){P.twin=7;P.ax=P.x+cos(P.a)*130;Snd.play('power')}
};
function endInk(){const k=P.ink;P.ink=null;if(!k||k.pts.length<2)return;Net.act(['i',k.pts.filter((p,i)=>i%3===0||i===k.pts.length-1).map(p=>[round(p[0]),round(p[1])])]);const f=k.pts[0],l=k.pts[k.pts.length-1];G.al.push(tagV({k:'ink',pts:k.pts,t:6,tk:0}));
  if(hypot(f[0]-l[0],f[1]-l[1])<75&&k.pts.length>8){const inP=(x,y)=>{let c=false;for(let i=0,j=k.pts.length-1;i<k.pts.length;j=i++){const[a,b]=k.pts[i],[d,e]=k.pts[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
    G.en.forEach(e=>{if(!e.dead&&e.born<=0&&inP(e.x,e.y)){hit(e,60,{area:1,po:4});e.stun=max(e.stun,.8);shards(e.x,e.y-20,8,['#111','#e8dfc8'])}});Snd.play('slam');shake(6)}}
function tip(a,f,r){ // throw everything loose one way
  Snd.play('power');shake(8);G.fx.push({k:'tip',a,t:.5,m:.5});
  const go=()=>{for(const e of G.en)if(!e.dead&&e.born<=0&&hypot(e.x-P.x,e.y-P.y)<r){e.kx+=cos(a)*f/(e.big?5:1);e.ky+=sin(a)*f/(e.big?5:1);e.s='go';if(!e.big)G.zn=G.zn.filter(z=>z.own!==e)}
    for(const w of G.room.weights||[]){w.vx+=cos(a)*f*.8;w.vy+=sin(a)*f*.8}};
  go();if(pair('maul','tilt'))later(.6,go);
  if(pair('needle','tilt'))G.al.forEach(p=>{if(p.k==='pin'){p.t=0;shot(p.x,p.y,a,800,{team:0,r:9,d:9,life:.45,k:'needle',c:'#ff8fb8',pierce:1})}});
  if(has('tilted'))G.grav={x:cos(a),y:sin(a)};
}
function cast(id){if(!id||P.cool[id]>0||P.hp<=0)return;const tw=run.dbl&&run.dbl[id];P.cool[id]=SK[id].cd*(1-.05*up('haste'))*(B('h2')?.65:1)*(tw&&!TWICE.includes(id)?.5:1);noise(P.x,P.y,360);if(rel('bellows')&&rnd()<.33){P.cool[id]=.4;text(P.x,P.y-110,'Again','#d08aff',18)}const go=()=>{if(id!=='ink')Net.act(['c',id]);SF[id]()};go();if(tw&&TWICE.includes(id))later(.5,()=>P.hp>0&&go())}
// stolen moves
const SM={
  swarm(m){for(let i=0;i<7;i++)shot(P.x,P.y,P.a+(i-3)*.35,360,{team:0,r:8,d:13*m,life:2.4,home:1,k:'moth',c:'#d9d3c4'})},
  lunge(m){P.dt=.24;P.slip=1;P.dx=cos(P.a);P.dy=sin(P.a);P.lun=38*m;P.lh=new Set},
  slam(m){const x=aim.x,y=aim.y;zone(x,y,115,.3,0,{team:0,cb:()=>blast(x,y,115,60*m,0,{kn:380,po:4})})},
  rain(m){for(let i=0;i<7;i++)later(i*.08,()=>{const a=rnd(TAU),r=rnd(120);zone(aim.x+cos(a)*r,aim.y+sin(a)*r,52,.3,0,{team:0,cb:z=>blast(z.x,z.y,52,24*m,0,{burn:1,quiet:1,kn:60})})})},
  star(m){for(let i=0;i<3;i++)later(i*.16,()=>{const x=aim.x+(i?rnd(-90,90):0),y=aim.y+(i?rnd(-70,70):0);zone(x,y,92,.4,0,{team:0,fall:1,cb:z=>blast(z.x,z.y,92,42*m,0,{burn:1,kn:220})})})},
  shots(m){for(let i=0;i<9;i++)shot(P.x,P.y,P.a+(i-4)*.12,640,{team:0,r:8,d:14*m,life:.8,k:'needle',c:'#ffd27a'})},
  ring(m){ring(P.x,P.y,330,560,36*m,{team:0,w:24,c:'#ffb0c4',kn:360,st:.5});Snd.play('bell')}
};
function useSteal(){const q=run.steal;if(!q||q.n<=0)return;q.n--;Net.act(['q',q.k]);SM[q.k](1+.6*B('t2'));Snd.play('power');noise(P.x,P.y,360)}
