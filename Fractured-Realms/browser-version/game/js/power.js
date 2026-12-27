'use strict';
// ---------- ultimates, reforged weapons, elites, doors and things to smash ----------
const bolt=(x,y,d)=>{G.fx.push({k:'bolt',x,y,s:rnd(99),t:.26,m:.26,c:'#a8f0ff'});blast(x,y,62,d,0,{col:'#9fe8ff',kn:110,po:1.6,stun:.35});Snd.play('crit')};
const bolts=(n,d)=>near(P.x,P.y,560,n).forEach((e,i)=>later(.05+i*.09,()=>bolt(e.x,e.y,d)));
const fire=(x,y,t=2.4)=>G.al.push(tagV({k:'fire',x,y,t,tk:0}));

// ---------- one per class, on C, when the meter is full ----------
const UL={
  glassblower:{n:'Seven Worlds',t:'Seven punches, each in the shape of another realm. The last one breaks the glass.',f(){const p=P,me=!VIS;if(me)P.inv=1.8;[['tilted','#b9a4ff'],['tiny','#ffb347'],['sound','#3fe0ee'],['space','#7fb4ff'],['draft','#f3ecdc'],['self','#ffd27a'],['shadow','#ff6a2e']].forEach(([w,c],i)=>later(i*.2,()=>{p.form=w;p.formT=G.t+.24;const e=near(P.x,P.y,620,1)[0],z=i===6;if(e&&me){const a=atan2(P.y-e.y,P.x-e.x);P.x=e.x+cos(a)*(e.r+38);P.y=e.y+sin(a)*(e.r+38);inside(P,18);solid(P,17);P.a=a+PI}const x=e?e.x:P.x+cos(P.a)*70,y=e?e.y:P.y+sin(P.a)*70;blast(x,y,z?240:135,z?95:32,0,{kn:z?460:50,po:z?5:1.5,burn:z,col:c});Snd.play(z?'slam':'heavy');shake(z?12:4);if(z&&me)Shift.crack()}))}},
  lamplighter:{n:'Daybreak',t:'Three walls of light roll out from you, burn away every shot and give back 25 light.',f(){heal(25);for(let i=0;i<3;i++)later(i*.3,()=>{G.bl=G.bl.filter(b=>!b.team);ring(P.x,P.y,680,980,62,{team:0,w:36,c:'#ffcf7a',st:.7,kn:430});for(let k=0;k<8;k++)shot(P.x,P.y,P.a+k*TAU/8+i*.4,560,{team:0,r:30,d:20,life:.8,pierce:1,k:'wave',c:'#ffb05e'});Snd.play('bell')})}},
  kindler:{n:'Cinderfall',t:'Ten burning rocks fall on whoever is near.',f(){const L=near(P.x,P.y,720,9);for(let i=0;i<10;i++)later(i*.14,()=>{const e=L.length?L[i%L.length]:null,x=(e?e.x:aim.x)+rnd(-60,60),y=(e?e.y:aim.y)+rnd(-50,50);zone(x,y,112,.45,0,{team:0,fall:1,cb:z=>{blast(z.x,z.y,112,38,0,{burn:1,kn:210,col:'#ff7a2e'});fire(z.x,z.y)}})})}},
  cutter:{n:'Thousand Cuts',t:'You vanish and cut everyone in the room, one after another.',f(){const me=!VIS;if(me)P.inv=1.5;for(let i=0;i<14;i++)later(i*.08,()=>{const e=near(P.x,P.y,900,12)[i%5]||near(P.x,P.y,900,1)[0];if(!e)return;const a=rnd(TAU);G.fx.push({k:'cut',x:e.x,y:e.y-e.h*.4,a,r:190,t:.26,m:.26,c:'#dff6ff'},{k:'ghost',x:P.x,y:P.y,t:.3,m:.3});if(me){P.x=e.x+cos(a)*(e.r+40);P.y=e.y+sin(a)*(e.r+40);inside(P,18);P.inv=.5}hit(e,24,{w:1,crit:1,back:1,x:P.x,y:P.y,kn:80,po:1.4});Snd.play('swing')});later(1.2,()=>blast(P.x,P.y,190,45,0,{kn:420,col:'#a7ecff'}))}},
  leadsmith:{n:'Cathedral Falls',t:'The roof comes down in seven places, then the whole room tips the way you aim.',f(){const L=near(P.x,P.y,700,7);for(let i=0;i<7;i++)later(i*.14,()=>{const e=L[i],x=e?e.x:P.x+cos(i*.9)*230,y=e?e.y:P.y+sin(i*.9)*190;zone(x,y,128,.4,0,{team:0,fall:2,cb:z=>{blast(z.x,z.y,128,85,0,{kn:300,po:5,col:'#b9a4ff'});G.fx.push({k:'crack',x:z.x,y:z.y,r:120,s:rnd(99),t:1.4,m:1.4,c:'#0b0910'});shake(10)}})});later(1.5,()=>tip(P.a,950,2000))}},
  watcher:{n:'Still Life',t:'Time stops for three seconds. Your shots hang in the air, then all land at once, and your next twelve hits are critical.',f(){hold(3,3);P.crits=12;G.fx.push({k:'nova',x:P.x,y:P.y,r:500,t:.8,m:.8,c:'#a9c4ff'})}},
  seamstress:{n:'Stitch the World',t:'Thread catches everyone at once, drags them into a heap and pulls tight.',f(){const L=near(P.x,P.y,900,20),x=P.x+cos(P.a)*170,y=P.y+sin(P.a)*170;L.forEach(e=>{G.fx.push({k:'arc',x:e.x,y:e.y-30,x2:x,y2:y-20,t:.5,m:.5,c:'#ff4d7d'});e.stk=min(14,e.stk+6);if(!e.big){const a=atan2(y-e.y,x-e.x);e.kx=cos(a)*hypot(x-e.x,y-e.y)*3;e.ky=sin(a)*hypot(x-e.x,y-e.y)*3}e.stun=max(e.stun,e.big?.6:1.7)});later(.55,()=>{blast(x,y,240,150,0,{po:6,kn:60,col:'#ff4d7d'});Snd.play('finish')})}},
  bellringer:{n:'The Great Bell',t:'Four tolls shake the whole room. Everyone they pass is stunned.',f(){for(let i=0;i<4;i++)later(i*.45,()=>{G.bl=G.bl.filter(b=>!b.team);ring(P.x,P.y,1000,1250,60,{team:0,w:40,c:'#ffd98a',st:1.2,kn:240,toll:1});G.pulses.push({x:P.x,y:P.y,r:0,m:1100});shake(9);Snd.play('bell')})}},
  inkwright:{n:'Black Page',t:'You strike the page through. Ten lines of ink cross out everyone they touch.',f(){for(let i=0;i<10;i++)later(i*.1,()=>{const e=near(P.x,P.y,800,8)[i%4],a=i*2.4,X=e?e.x:P.x,Y=e?e.y:P.y,x=X-cos(a)*520,y=Y-sin(a)*520;G.fx.push({k:'cut',x:X,y:Y-20,a,r:560,t:.45,m:.45,c:'#f1dfb0'},{k:'crack',x:X,y:Y,r:90,s:rnd(99),t:1.3,m:1.3,c:'#050407'});lineHit({x,y,a,len:1040,w:34,d:44,o:{area:1,po:2,kn:60}});near(X,Y,150,9).forEach(q=>q.stun=max(q.stun,.6));Snd.play('swing')})}},
  lensgrinder:{n:'White Light',t:'Four beams turn round you for three seconds and burn through everyone.',f(){for(let i=0;i<36;i++)later(i*.085,()=>{for(let k=0;k<4;k++){const a=i*.1+k*TAU/4,x=P.x,y=P.y;G.fx.push({k:'beam',x,y:y-34,x2:x+cos(a)*760,y2:y+sin(a)*760-34,t:.13,m:.13,c:['#ffd0d0','#fff3b0','#c4ffd8','#c9d4ff'][k],w:9});lineHit({x,y,a,len:760,w:18,d:20,o:{area:1,po:.6,kn:30}})}if(i%3===0)Snd.play('beam')})}}
};
function ultimate(){P.ult=0;P.inv=max(P.inv,rel('crown')?3:1);Net.act(['u']);const u=UL[run.cls];
  G.fx.push({k:'sigil',x:P.x,y:P.y,r:150,t:1,m:1,c:'#ffe2a0'},{k:'blast',x:P.x,y:P.y,r:210,t:.4,m:.4,c:'#ffe2a0'});shake(10);Snd.play('power');Snd.play('finish');if(!multi())G.hs=.38;UI.cut(run.cls,u.n);u.f()}
const gain=n=>{if(rel('crown'))n*=2;if(P.ult<100&&(P.ult=min(100,P.ult+n))>=100&&!VIS){Snd.play('mend');text(P.x,P.y-120,UL[run.cls].n+' is ready','#ffe2a0',22)}};

// ---------- a forge turns a weapon into one of two others: [name, what it does, swing time, the change] ----------
const bleed=(e,d)=>{if(e.bld>G.t)return;e.bld=G.t+1;for(let i=1;i<4;i++)later(i*.33,()=>hit(e,d,{dot:1,po:0}))};
const RF={
  blade:[['Twin Dawn','Every cut throws a wave of light, not only the last.',1,(s,st,ch,f)=>{f(s,st,ch);if(st%3!==2)shot(s.x+cos(s.a)*50,s.y+sin(s.a)*50,s.a,640,{team:0,r:20,d:12*s.m,life:.5,pierce:1,k:'wave',c:'#ffb05e',ghost:s.ghost})}],
    ['Greatblade','Slower swings that reach a third further and hit 55% harder.',1.35,(s,st,ch,f)=>f({...s,m:s.m*1.55,rg:1.35},st,ch)]],
  cutters:[['Whirl','Every cut goes all the way round you.',1,(s,st,ch,f)=>{f(s,st,ch);arc(s,104,7,6,{kn:30,po:.4,c:'#a7ecff'})}],
    ['Paper Knives','Each cut also throws two knives.',1,(s,st,ch,f)=>{f(s,st,ch);for(const q of[-.12,.12])shot(s.x,s.y-10,s.a+q,900,{team:0,r:9,d:7*s.m,life:.45,k:'knife',c:'#dff6ff',po:.4,kn:30,ghost:s.ghost})}]],
  maul:[['Fault Finder','A full swing splits the floor in front of you.',1,(s,st,ch,f)=>{f(s,st,ch);if(st===99||ch>.95)for(let i=0;i<5;i++)later(i*.06,()=>{const x=s.x+cos(s.a)*(130+i*66),y=s.y+sin(s.a)*(130+i*66);blast(x,y,70,34*s.m,0,{kn:280,po:2,quiet:i%2,col:'#b9a4ff',ghost:s.ghost});G.fx.push({k:'spike',x,y,h:90+rnd(40),s:rnd(9),t:.6,m:.6})})}],
    ['Falling Hammer','Charges in half the time, but the blow is a quarter weaker.',.5,(s,st,ch,f)=>f({...s,m:s.m*.75},st,ch)]],
  spear:[['Javelin','Every thrust also throws a pen that goes through everyone.',1,(s,st,ch,f)=>{f(s,st,ch);shot(s.x+cos(s.a)*60,s.y+sin(s.a)*60,s.a,1000,{team:0,r:10,d:13*s.m,life:.6,pierce:1,k:'arrow',c:'#e3d3ff',po:.7,kn:60,ghost:s.ghost})}],
    ['Exclamation','The spin and the dash strike come down like a hammer on everyone near.',1,(s,st,ch,f)=>{f(s,st,ch);if(st===99||st%3===2)later(.08,()=>{blast(s.x+cos(s.a)*90,s.y+sin(s.a)*90,150,52*s.m,0,{kn:420,po:4,col:'#e3d3ff',ghost:s.ghost});shake(7)})}]],
  chain:[['Sun Chain','Your swings set enemies alight and leave fire on the floor.',1,(s,st,ch,f)=>{f(s,st,ch);near(s.x,s.y,170,20).forEach(e=>burn(e,3));fire(s.x+cos(s.a)*110,s.y+sin(s.a)*110)}],
    ['Long Chain','Reaches 40% further and drags everyone towards you.',1.1,(s,st,ch,f)=>{f({...s,rg:1.4,m:s.m*1.1},st,ch);near(s.x,s.y,235,20).forEach(e=>{if(!e.big){const a=atan2(s.y-e.y,s.x-e.x);e.kx=cos(a)*330;e.ky=sin(a)*330}})}]],
  kiln:[['Volcano','The last punch bursts three times, further each time.',1,(s,st,ch,f)=>{f(s,st,ch);if(st===99||st%4===3)for(let i=1;i<4;i++)later(i*.09,()=>blast(s.x+cos(s.a)*(66+i*78),s.y+sin(s.a)*(66+i*78),92,30*s.m,0,{burn:1,kn:260,po:2,ghost:s.ghost,col:'#ff7a2e'}))}],
    ['Flurry','Punch 45% faster.',.69,(s,st,ch,f)=>f(s,st,ch)]],
  bow:[['Split Shot','Lets go of five arrows at once, each weaker.',1,(s,st,ch,f)=>{for(let i=-2;i<3;i++)f({...s,a:s.a+i*.13,m:s.m*.42},st,ch)}],
    ['Heavy String','Takes longer to draw. A full draw goes across the whole room at once.',1.35,(s,st,ch,f)=>{if(ch<.95)return f(s,st,ch);Snd.play('laser');G.fx.push({k:'beam',x:s.x,y:s.y-34,x2:s.x+cos(s.a)*1500,y2:s.y+sin(s.a)*1500-34,t:.3,m:.3,c:'#9fe0ff',w:14});shake(6);lineHit({x:s.x,y:s.y,a:s.a,len:1500,w:26,d:78*s.m,o:{w:1,crit:P.perf&&!s.ghost,kn:420,po:4,ghost:s.ghost}})}]],
  needle:[['Thread Storm','Three needles at a time, each weaker.',1,(s,st,ch,f)=>{for(const q of[-.16,0,.16])f({...s,a:s.a+q,m:s.m*.5},st,ch)}],
    ['Barbs','Needles leave wounds that bleed.',1,(s,st,ch,f)=>{f(s,st,ch);const e=near(s.x+cos(s.a)*180,s.y+sin(s.a)*180,190,1)[0];e&&bleed(e,8)}]],
  prism:[['Cold Lens','The beam slows and freezes what it touches.',1,(s,st,ch,f)=>{f(s,st,ch);const e=near(s.x+cos(s.a)*220,s.y+sin(s.a)*220,230,9).find(e=>segDist(e.x,e.y,s.x,s.y,s.x+cos(s.a)*560,s.y+sin(s.a)*560)<e.r+14);if(e){e.cold=min(8,e.cold+.5);e.coldT=2;if(e.cold>=6&&!e.big){e.cold=0;e.stun=1.2;text(e.x,e.y-e.h,'Frozen','#8fd8ff')}}}],
    ['Rainbow','Three beams in a fan, each a little weaker.',1,(s,st,ch,f)=>{for(const q of[-.3,0,.3])f({...s,a:s.a+q,m:s.m*.55},st,ch)}]],
  pipe:[['Cluster','Every bubble bursts into five smaller ones.',1,(s,st,ch,f)=>f({...s,cl:1},st,ch)],
    ['Demijohn','Slow, huge bubbles that hit 80% harder.',1.55,(s,st,ch,f)=>f({...s,m:s.m*1.8,big:1},st,ch)]],
  bell:[['Double Toll','Every ring is followed by a second one.',1,(s,st,ch,f)=>{f(s,st,ch);later(.22,()=>f({...s,m:s.m*.65,...(s.ghost?{}:{x:P.x,y:P.y})},st,ch))}],
    ['Cracked Bell','Rings hit hard enough to crack almost anyone, and throw them back.',1.25,(s,st,ch,f)=>{f(s,st,ch);near(s.x,s.y,190,20).forEach(e=>hit(e,8*s.m,{x:s.x,y:s.y,area:1,po:3,kn:330,ghost:s.ghost}))}]],
  moth:[['Death’s Head','Every fourth moth is a burning skull that passes through everyone.',1,(s,st,ch,f)=>{if(st%4)return f(s,st,ch);shot(s.x,s.y-10,s.a,340,{team:0,r:16,d:22*s.m,life:2.2,home:1,k:'skull',c:'#8fd8ff',pierce:1,po:1.5,kn:90,ghost:s.ghost})}],
    ['Lamp Fever','Two moths at a time, and they set enemies alight.',1,(s,st,ch,f)=>{for(const q of[-.5,.5])f({...s,a:s.a+q,m:s.m*.62},st,ch);if(st%3===0){const e=near(s.x,s.y,320,1)[0];e&&burn(e,2)}}]],
  staff:[['Comet','Your fireballs hunt, and leave fire where they burst.',1,(s,st,ch,f)=>f({...s,home:1,cl:2},st,ch)],
    ['Three Sisters','Three smaller fireballs at once.',1,(s,st,ch,f)=>{for(const q of[-.26,0,.26])f({...s,a:s.a+q,m:s.m*.48},st,ch)}]]
};
const rf=()=>{const i=run.rfs&&run.rfs[run.w];return i?RF[run.w][i-1]:null},pace=()=>{const r=rf();return r?r[2]:1};
for(const k in RF){const f=WF[k];WF[k]=(s,st,ch)=>{const r=rf();r&&run.w===k?r[3](s,st,ch,f):f(s,st,ch)}}

// ---------- elites: each has a power of its own ----------
const AX=[null,{n:'Volatile',c:'#ff8a4a'},{n:'Warded',c:'#ffd27a'},{n:'Swift',c:'#9be8ff'},{n:'Frostbound',c:'#7fb8ff'},{n:'Splitting',c:'#d09aff'},{n:'Leeching',c:'#ff6d85'}];
function elite(e,dt){
  if(e.ax===4&&(e.axT=(e.axT||0)+dt)>.75){e.axT=0;haz({k:'h',x:e.x,y:e.y,r:32,t:.35,life:2.4,d:5*e.dm,c:'#5fb8ff'})}
  if(e.ax===6){if(e.fl>0)e.lh=G.t;if(!(G.t-(e.lh||0)<1.3)&&e.hp<e.mh){e.hp=min(e.mh,e.hp+e.mh*.09*dt);if(rnd()<.2)G.pt.push({x:e.x+rnd(-15,15),y:e.y,z:rnd(50),vx:0,vy:0,vz:90,r:3,a:0,c:'#ff6d85',t:.4})}}
}
function eliteDies(e){
  if(Net.client)return;
  if(e.ax===1)zone(e.x,e.y,125,.85,dmgOf(e)*1.2,{both:1,col:'#ff7a2e'});
  if(e.ax===5&&!e.split)for(let i=0;i<2;i++)later(.05,()=>{const q=spawn(e.k,e.x+(i?34:-34),e.y,{now:1,split:1});q.h*=.72;q.r*=.8;q.hp=q.mh*=.4;inside(q,q.r)});
}

// ---------- things that break ----------
const PROP={urn:{r:20,h:58},barrel:{r:24,h:70},pew:{r:32,h:66},chest:{r:26,h:54}};
const PROPS={shadow:'urn urn urn pew barrel barrel urn',tilted:'barrel barrel barrel urn urn',tiny:'urn urn urn chest',sound:'urn urn pew pew urn barrel',space:'urn barrel barrel urn'};
const TRAP=3.4,trapUp=t=>{const q=(G.room.t+t.ph)%TRAP;return q<TRAP-1.4?0:q<TRAP-.7?-1:1}; // 0 down, -1 about to rise, 1 up
function traps(){for(const t of G.room.traps){const u=trapUp(t);if(u===1){if(!t.up){t.up=1;Snd.play('tick',pan(t.x));t.hs=new Set}
    Couch.each(()=>{if(abs(ME.x-t.x)<50&&abs(ME.y-t.y)<46&&ME.dt<=0)hurt(9*DF().dm,{x:t.x,y:t.y})});
    if(!Net.client)for(const e of G.en)if(!e.dead&&e.born<=0&&!e.fly&&!e.hop&&!e.big&&!t.hs.has(e)&&abs(e.x-t.x)<50+e.r*.5&&abs(e.y-t.y)<36+e.r*.5){t.hs.add(e);hit(e,34,{x:t.x,y:t.y,kn:120,po:2,back:1})}}else t.up=0}}
function smash(test){if(VIS)return;for(const o of G.room.obs)if(o.br&&!o.gone&&test(o)){Net.act(['b',o.id]);shatter(o)}}
function shatter(o){if(!o||o.gone)return;o.gone=1;G.room.obs=G.room.obs.filter(q=>q!==o);decal(o.x,o.y,o.r*1.5,'#0a0706');Snd.play('shatter',pan(o.x));noise(o.x,o.y,340);
  shards(o.x,o.y-20,o.k==='urn'?14:20,o.k==='urn'?['#7a4a35','#a56a4a','#4a2c20']:['#6b4628','#8a5f38','#3c2616'],320);
  if(o.k==='barrel'){const dm=DF().dm;later(.1,()=>{blast(o.x,o.y,150,17*dm,1,{both:1});for(let i=0;i<4;i++)fire(o.x+cos(i*1.6)*46,o.y+sin(i*1.6)*36,3)})}
  const wax=n=>{run.wax+=n;for(let i=0;i<min(10,n);i++)G.fx.push({k:'mote',x:o.x+rnd(-20,20),y:o.y-20,t:.45+i*.04,m:.45+i*.04,c:'#ffc070'})};
  if(o.k==='urn'){const q=Math.random();if(q<.1)G.dr.push({k:'light',x:o.x,y:o.y,t:0});else if(q<.6)wax(2)}
  if(o.k==='chest'){wax(14);if(o.rich&&!dropRelic('chest',o.x,o.y+40)&&Math.random()<.5)dropWord(o.x+30,o.y+30);if(Math.random()<.6)dropWord(o.x,o.y);else G.dr.push({k:'light',x:o.x-14,y:o.y,t:0},{k:'light',x:o.x+14,y:o.y,t:0})}}

// ---------- doors: each shows what waits behind it ----------
const DOOR={forge:['Forge','#ff9a4a','Reforge your weapon, or temper it','anvil'],word:['Words','#ff8fd0','Choose a word for your weapon'],heal:['Light','#ffb469','Refill 45 light, and carry 8 more','jar'],wax:['Wax','#e0b060','A chest of wax for the workshop','chest'],skill:['Practice','#9fe8ff','Make one of your abilities stronger']};
const doorOf=r=>r.startsWith('fam:')?[FAM[r.slice(4)][0],FAM[r.slice(4)][1],'An upgrade from '+FAM[r.slice(4)][0]]:DOOR[r];
function makeDoors(R){ // same dice as the room
  const F=shuffle(Object.keys(FAM).filter(f=>f!=='curse'&&f!=='plain')).map(f=>'fam:'+f),X=shuffle(['forge','word','heal','skill','wax']);
  if(R.id==='shadow'&&!R.n)X.unshift('forge');const L=[{r:F[0]},{r:X[0]},{r:F[1],hd:1}];
  const h=R.halls[R.last];return L.map((d,i)=>({...d,t:0,x:h.cx+(i-1)*290,y:h.ins[1]+110}));
}
function reward(r,hd,next){
  if(r.startsWith('fam:'))return UI.boon(next,{fam:r.slice(4),n:hd?2:1});
  if(r==='forge')return UI.forge(next);if(r==='word')return UI.words(next);if(r==='skill')return UI.skill(next);
  if(r==='heal'){P.mh+=8;heal(53)}else run.wax+=round((22+14*run.idx)*DIFF[run.dif].wax*(1+.12*up('greed')));Snd.play('mend');next();
}
// abilities that can be cast twice in a row; the others come back in half the time
const TWICE=['flare','anvil','boot','ants','toll','star','wraith','quake','knives','storm','nova','pyre','tilt','float'];

// ---------- marks that stay on the floor ----------
function decal(x,y,r,c){const R=G.room;if(!R)return;if(!R.dc){R.dc=document.createElement('canvas');R.dc.width=R.w/4;R.dc.height=R.h/4}R.dcd=1;const g=R.dc.getContext('2d');for(let i=0;i<9;i++){const a=rnd(TAU),q=rnd(r),s=r*rnd(.12,.5);g.globalAlpha=rnd(.4,.8);g.drawImage(glow(c),(x+cos(a)*q-s)/4,(y+sin(a)*q-s)/4,s/2,s/2)}}
