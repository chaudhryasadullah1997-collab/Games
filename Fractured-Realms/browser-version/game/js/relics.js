'use strict';
// ---------- relics: rare things that drop now and then and change the rest of the run ----------
const RQ=[null,{n:'Rare',c:'#7fc4ff',w:70},{n:'Epic',c:'#d08aff',w:24},{n:'Legendary',c:'#ffb93a',w:6}];
const RELIC={
 oil:{q:1,n:'Everburning Oil',t:'Your light comes back by itself, 1 every four seconds.'},
 soles:{q:1,n:'Feather Soles',t:'Landing from a height hits three times as hard, and falling off the edge costs nothing.'},
 coin:{q:1,n:'Miser’s Candle',t:'Monsters leave half as much wax again.'},
 lens:{q:1,n:'Cracked Monocle',t:'One hit in eight is critical.'},
 thorn:{q:1,n:'Crown of Thorns',t:'When you are hurt, everyone near you takes 45.'},
 wings:{q:2,n:'Moth Wings',t:'One more dash, and dashes return nearly twice as fast.'},
 watch:{q:2,n:'Stopped Watch',t:'A perfect dodge takes three seconds off your abilities and fills a fifth of your ultimate.'},
 heart:{q:2,n:'Glass Heart',t:'+45% damage, but a quarter less light.'},
 bellows:{q:2,n:'Twin Bellows',t:'One ability in three is ready again at once.'},
 storm:{q:2,n:'Storm Lantern',t:'Every three seconds lightning strikes the nearest enemy for 40.'},
 hammer:{q:3,n:'The Hammer That Broke It',t:'One hit in twenty shatters an enemy outright. Bosses take 25% more.'},
 halo:{q:3,n:'Isaude’s Halo',t:'Three burning stones circle you for the whole run.'},
 night:{q:3,n:'Bottled Night',t:'The next time you would go out, you stand up again with all your light. Then the bottle is empty.'},
 crown:{q:3,n:'Crown of Lowmere',t:'Your ultimate fills twice as fast, and nothing can hurt you for three seconds after it.'}
};
// chance that each of these leaves a relic, in percent
const RATE={monster:.25,elite:3,chest:4,guard:20,boss:35};
const rel=k=>!!(run&&run.rel&&run.rel[k]);
if(!Array.isArray(meta.rel))meta.rel=[];
function dropRelic(from,x,y){if(VIS||Math.random()*100>=RATE[from])return false;const L=Object.keys(RELIC).filter(k=>!rel(k)&&!G.dr.some(d=>d.id===k)),w=L.map(k=>RQ[RELIC[k].q].w);if(!L.length)return false;let r=rnd(w.reduce((a,b)=>a+b,0));const id=L[w.findIndex(v=>(r-=v)<0)]||L[0],p=floorNear(x,y,24);
  G.dr.push({k:'relic',id,...p,t:0});const q=RELIC[id].q;Snd.play('mend');G.fx.push({k:'nova',x:p.x,y:p.y,r:160+q*50,t:.8,m:.8,c:RQ[q].c});UI.toast(`<span style="color:${RQ[q].c}">${RQ[q].n} relic</span>`,'Something rare fell. Walk over it.');return true}
function takeRelic(id){run.rel[id]=1;const R=RELIC[id];if(!meta.rel.includes(id)){meta.rel.push(id);saveMeta()}Snd.play('finish');Snd.play('mend');shake(5);G.fx.push({k:'sigil',x:P.x,y:P.y,r:130,t:1.1,m:1.1,c:RQ[R.q].c},{k:'nova',x:P.x,y:P.y,r:260,t:.8,m:.8,c:RQ[R.q].c});UI.toast(`<span style="color:${RQ[R.q].c}">${R.n}</span>`,R.t);
  if(id==='wings'){P.md++;P.dash=P.md}if(id==='heart'){P.mh=Math.ceil(P.mh*.75);P.hp=min(P.hp,P.mh)}UI.hud(1)}
function relicStep(dt){const p=P;if(rel('oil')&&p.hp<p.mh&&p.hp>0)p.hp=min(p.mh,p.hp+dt/4);
  if(rel('storm')&&(p.rs=(p.rs||0)+dt)>3){const e=near(p.x,p.y,520,1)[0];if(e){p.rs=0;bolt(e.x,e.y,40)}}
  if(rel('halo')&&!G.al.some(a=>a.k==='orbit'&&!a.vis&&a.co==CO))G.al.push(tagV({k:'orbit',x:p.x,y:p.y,t:7,a:G.t*3.4,h:{}}))}
// halfway through a level a spark gives an upgrade on the spot, so the way there pays off too
function spark(){const L=offer().filter(k=>!/^[cp]/.test(k)),k=L[0]||'p1',v=rarity(k);take(k,v);G.fx.push({k:'sigil',x:P.x,y:P.y,r:120,t:1,m:1,c:FAM[BO[k][0]][1]});UI.toast((v>1?RAR[v].split(':')[0]+': ':'')+BO[k][1],BO[k][2])}

// ---------- seven more abilities ----------
Object.assign(SK,{
 hook:{n:'Chain Hook',r:'tilted',d:'35',cd:6,area:1,t:'Throw your chain and fly to where you point, over any gap and up any ledge. You land hard.'},
 pillars:{n:'Rising Pillars',r:'space',d:'8 × 40',cd:9,area:1,t:'Eight stone columns burst out of the floor round you and throw everyone back.'},
 steam:{n:'Boiling Kettle',r:'tiny',d:'9 × 11',cd:7,area:1,t:'A long jet of scalding steam in front of you. It follows where you turn.'},
 grasp:{n:'Grasping Dark',r:'shadow',d:'14 a second',cd:11,area:1,t:'Black hands come out of the floor and hold everyone in a circle for two and a half seconds.'},
 swords:{n:'Choir of Swords',r:'sound',d:'8 × 26',cd:9,t:'Eight swords of light rise behind you, then fly at your enemies one after another.'},
 comet:{n:'Comet Ride',r:'space',d:'80',cd:9,area:1,t:'You become a comet. Nothing can touch you on the way, and you burst where you land.'},
 wyrm:{n:'Ember Wyrm',r:'shadow',d:'16 a bite',cd:12,area:1,t:'A serpent of fire winds through the hall for six seconds, biting everyone it passes.'}
});
LOCK_S.push('grasp','swords','comet','wyrm');Object.assign(SKC,{hook:'#d9a94a',pillars:'#a9b0c8',steam:'#e8f0f0',grasp:'#7a5cc8',swords:'#ffe9b0',comet:'#8fc4ff',wyrm:'#ff7a2e'});
PAIRS.push(['chain','hook','Reel it in','You land from the hook with a full swing all round you.'],['maul','pillars','Foundations','The columns hit twice as hard.'],['kiln','steam','Pressure','The steam sets everyone alight and hits half again as hard.'],['blade','swords','Full choir','Four more swords join in.'],['needle','grasp','Pincushion','Everyone the hands hold gets six needles in them.'],['staff','wyrm','Feed it','The wyrm lives twice as long.'],['spear','comet','Long sentence','You fly half as far again.']);
TWICE.push('pillars','steam','swords');
// move the player in a straight flight to a point; f runs on landing
function flyTo(x,y,t,f){if(VIS){later(t,()=>f(x,y));return}const p=P,x0=p.x,y0=p.y,z0=p.gz,q=floorNear(x,y,24),z1=gzo(q.x,q.y,z0);p.inv=max(p.inv,t+.2);p.air=t+.05;p.atk=null;const n=round(t*60);for(let i=1;i<=n;i++)later(i/60,()=>{const k=i/n;p.x=lerp(x0,q.x,k);p.y=lerp(y0,q.y,k);p.gz=max(p.gz,lerp(z0,z1,k)+sin(k*PI)*60);p.vf=0;if(i%2)G.fx.push({k:'ghost',x:p.x,y:p.y,t:.25,m:.25});if(i===n){p.gz=z1;p.air=0;f(q.x,q.y)}})}
Object.assign(SF,{
  hook(){const x=P.x,y=P.y,d=min(560,hypot(aim.x-x,aim.y-y)),X=x+cos(P.a)*d,Y=y+sin(P.a)*d;G.fx.push({k:'chain',x,y,x2:X,y2:Y,t:.4,m:.4,c:'#d9a94a'});Snd.play('dash');const twin=pair('chain','hook');flyTo(X,Y,.05+d/1500,(a,b)=>{blast(a,b,135,35,0,{kn:380,po:3,col:'#ffd98a'});if(twin)WF.chain({x:a,y:b,a:P.a,m:1.6,flip:0},99,0)})},
  pillars(){const x=P.x,y=P.y,k=pair('maul','pillars')?2:1;Snd.play('slam');shake(8);for(let i=0;i<8;i++)later((i%2)*.12,()=>{const a=i*TAU/8,X=x+cos(a)*125,Y=y+sin(a)*125;G.fx.push({k:'spike',x:X,y:Y,h:170,s:i,t:.9,m:.9,c:'#a9b0c8',one:1});blast(X,Y,78,40*k,0,{kn:480,po:3.5,quiet:i%3,col:'#a9b0c8',stun:.5})})},
  steam(){const k=pair('kiln','steam')?1.5:1;for(let i=0;i<11;i++)later(i*.07,()=>{if(P.hp<=0)return;const a=P.a+rnd(-.12,.12);for(let q=0;q<6;q++){const v=rnd(420,760);G.pt.push({x:P.x+cos(a)*30,y:P.y+sin(a)*30,z:rnd(20,50),vx:cos(a+rnd(-.2,.2))*v,vy:sin(a+rnd(-.2,.2))*v,vz:rnd(10,60),r:rnd(9,16),a:0,c:'#e8f0f0',t:rnd(.35,.6),sm:1})}if(!VIS)for(const e of G.en)if(!e.dead&&e.born<=0&&hypot(e.x-P.x,e.y-P.y)<400+e.r&&abs(angd(atan2(e.y-P.y,e.x-P.x),a))<.42){hit(e,9*k,{x:P.x,y:P.y,area:1,po:.8,kn:60});if(k>1)burn(e,3)}if(i%3===0)Snd.hiss(.25,2600,{v:.12})})},
  grasp(){G.al.push(tagV({k:'grasp',x:aim.x,y:aim.y,t:2.5,tk:0}));Snd.play('growl');Snd.play('power')},
  swords(){const n=pair('blade','swords')?12:8;Snd.play('power');for(let i=0;i<n;i++)later(.45+i*.09,()=>{const a=P.a+PI+(i-(n-1)/2)*.28,x=P.x+cos(a)*70,y=P.y+sin(a)*70,L=near(P.x,P.y,760,n),e=L[i%(L.length||1)],b=e?atan2(e.y-y,e.x-x):P.a;shot(x,y,b,1050,{team:0,r:16,d:26,life:.95,home:1,k:'sword',c:'#ffe9b0',pierce:1,po:1.2,kn:120});Snd.play('swing')});G.al.push(tagV({k:'swords',x:P.x,y:P.y,t:.45+n*.09,n,m:.45+n*.09}))},
  comet(){const L=pair('spear','comet')?640:430,d=min(L,max(180,hypot(aim.x-P.x,aim.y-P.y))),a=P.a,x=P.x,y=P.y;Snd.play('power');Snd.play('dash');const me=P;for(let i=1;i<9;i++)later(i*.035,()=>{const X=x+cos(a)*d*i/9,Y=y+sin(a)*d*i/9;G.fx.push({k:'blast',x:X,y:Y,r:60,t:.35,m:.35,c:'#8fc4ff'});if(!VIS)near(X,Y,70,9).forEach(e=>{if(!(e.cmT>G.t)){e.cmT=G.t+.4;hit(e,28,{x,y,area:1,kn:200,po:2})}})});flyTo(x+cos(a)*d,y+sin(a)*d,.34,(X,Y)=>{blast(X,Y,185,80,0,{kn:480,po:5,col:'#8fc4ff'});G.fx.push({k:'nova',x:X,y:Y,r:230,t:.6,m:.6,c:'#a9d4ff'});shake(11)})},
  wyrm(){G.al.push(tagV({k:'wyrm',x:P.x,y:P.y,a:P.a,t:pair('staff','wyrm')?12:6,tk:0,tr:[],h:{}}));Snd.play('growl');Snd.play('power')}
});
function allyMore(a,dt,m){
  if(a.k==='grasp'){a.tk+=dt;if(!m)for(const e of G.en)if(!e.dead&&e.born<=0&&hypot(e.x-a.x,e.y-a.y)<150*areaR()+e.r){if(!e.big)e.stun=max(e.stun,.2);if(!a.nd&&pair('needle','grasp'))e.stk=min(14,e.stk+6)}if(!m)a.nd=1;if(a.tk>.25){a.tk=0;if(!m)near(a.x,a.y,150*areaR(),30).forEach(e=>hit(e,3.5,{area:1,dot:1,po:.5}))}}
  if(a.k==='swords'){a.x=P.x;a.y=P.y}
  if(a.k==='wyrm'){const e=near(a.x,a.y,620,4).find(e=>!(a.h[e.id]>G.t))||near(a.x,a.y,620,1)[0],T=e||P,w=atan2(T.y-a.y,T.x-a.x);a.a+=clamp(angd(w,a.a),-5*dt,5*dt)+sin(G.t*7)*.035;a.x+=cos(a.a)*430*dt;a.y+=sin(a.a)*430*dt;a.tr.unshift([a.x,a.y,gzo(a.x,a.y,a.gz??P.gz)]);a.gz=a.tr[0][2];if(a.tr.length>46)a.tr.pop();a.tk+=dt;if(a.tk>.22){a.tk=0;fire(a.x,a.y,1.4)}
    if(!m)for(let i=0;i<a.tr.length;i+=9)for(const q of near(a.tr[i][0],a.tr[i][1],26,4))if(!(a.h[q.id]>G.t)){a.h[q.id]=G.t+.45;hit(q,16,{x:a.x,y:a.y,area:1,po:1,kn:90});burn(q,2)}}
}
