// node tests/bot.js realm|full classes difs seeds skill  -> plays headless and reports
const {chromium}=require('playwright');
const botsrc=`window.bot=()=>{const RANGE={blade:85,cutters:60,maul:90,spear:135,chain:100,kiln:55,bow:330,needle:260,prism:300,pipe:260,bell:150,moth:280,staff:280}[run.w];P=ME;
 for(const k in keys)keys[k]=false;const L=G.en.filter(e=>!e.dead&&e.born<=0&&!e.fake).concat(G.en.filter(e=>!e.dead&&e.born<=0&&e.fake));let T=L.sort((a,b)=>(hypot(a.x-P.x,a.y-P.y)-(a.crk>0?200:0))-(hypot(b.x-P.x,b.y-P.y)-(b.crk>0?200:0)))[0];
 let mx=0,my=0;const R=G.room,W=R.act<0&&G.dr.find(i=>/unl|relic|spark/.test(i.k))||(window.grab&&G.dr.find(i=>i.k==='wep'));const to=q=>{const a=steer(P,q);mx=cos(a);my=sin(a)};
 if(G.dr.some(i=>i.near&&i.k==='unl'))pressed.KeyF=true;
 if(W&&!T){to(W)}
 else if(G.portal||G.doors.length){const p=G.portal||G.doors[(run.kills+G.room.n)%G.doors.length];to(p)}
 else{const box=R.boxes.filter(b=>b.on)[0],lamp=R.lamps.filter(l=>!l.on)[0],sf=G.zn.some(z=>z.k==='S')&&R.lamps.find(l=>l.on);
  const dT=T?hypot(T.x-P.x,T.y-P.y):1e9,gl=goal();
  if(sf){to({x:sf.x,y:sf.y+60})}
  else if(R.act<0&&gl&&(R.kind==='boxes'?dT>200:dT>330)){const d=hypot(gl.x-P.x,gl.y-P.y);if(!(box&&gl===box&&d<70))to(gl)}
  else if(T){const d=dT,q=d>RANGE+T.r?1:d<RANGE*.6&&RANGE>140?-1:0,z=Math.sin(G.t*.7)*.5;if(q>0)to(T);else{mx=(T.x-P.x)/d*q-(T.y-P.y)/d*z;my=(T.y-P.y)/d*q+(T.x-P.x)/d*z}if(q>0&&d>150&&walkLine(P.x,P.y,T.x,T.y)){mx-=(T.y-P.y)/d*z;my+=(T.x-P.x)/d*z}}
  if(lamp&&!sf&&dT>300&&R.act>=0&&!R.boss){const h=R.halls[R.act].ins;const l=R.lamps.find(l=>!l.on&&l.x>h[0]&&l.x<h[2]&&l.y>h[1]&&l.y<h[3]);l&&to(l)}}
 if(G.t-(window.pt||0)>1.2){window.pt=G.t;const d=hypot(P.x-(window.px||0),P.y-(window.py||0));if(d<40&&dT_()>330)window.un=G.t+.5;window.ua=rnd(TAU);window.px=P.x;window.py=P.y}if(G.t<(window.un||0)){mx=cos(ua);my=sin(ua)}
 function dT_(){return T?hypot(T.x-P.x,T.y-P.y):1e9}
 // dodge: a person sees the red only after a moment
 const bad=(x,y,h)=>{let s=0;for(const z of G.zn)if(z.team&&(z.d||z.k==='c')&&(z.live||z.t<h)&&z.m-z.t>.18*(2-skill)&&z.k!=='S'&&inZone(z,{x,y},14))s+=z.t<.2?2:1;const i=R.ins;if(x<i[0]+20||x>i[2]-20||y<i[1]+20||y>i[3]-20||!okAt(x,y))s+=.35;for(const q of G.bl)if(q.team){const tx=q.x+q.vx*.15,ty=q.y+q.vy*.15;if(hypot(tx-x,ty-18-y)<q.r+26)s+=.7}return s};
 const l0=hypot(mx,my)||1;mx/=l0;my/=l0;let best=null,bs=1e9;for(let i=0;i<9;i++){const a=i*PI/4,c=i===8?0:cos(a),s=i===8?0:sin(a);const v=bad(P.x+c*70,P.y+s*70,.8)*2+bad(P.x+c*150,P.y+s*150,.5)*.6-(c*mx+s*my)*.7;if(v<bs){bs=v;best=[c,s]}}mx=best[0];my=best[1];
 let danger=bad(P.x,P.y,.14)>=1?1:0;for(const r of G.rg)if(r.team&&!r.hit.has(P)&&abs(hypot(P.x-r.x,P.y-r.y)-r.r)<48)danger=1;for(const e of G.en)if(e.lg&&!e.lg.hit&&hypot(e.x-P.x,e.y-P.y)<120)danger=1;
 if(mx>.35)keys.KeyD=true;if(mx<-.35)keys.KeyA=true;if(my>.35)keys.KeyS=true;if(my<-.35)keys.KeyW=true;
 if(danger&&P.dash>=1&&P.inv<=0&&P.dt<=0&&Math.random()<window.skill*.35)pressed.Space=true;
 if(T&&T.crk>0&&hypot(T.x-P.x,T.y-P.y)<220&&P.dash>=1&&P.dt<=0&&Math.random()<.2){for(const k of['KeyD','KeyA','KeyS','KeyW'])keys[k]=false;pressed.Space=true}
 if(T){[mouse.x,mouse.y]=proj(T.x,T.y,P.gz+26);const d=hypot(T.x-P.x,T.y-P.y);const inR=d<(RANGE>140?520:RANGE+T.r+45);const was=mouse.l;mouse.l=HOLD[run.w]?inR&&P.ch<1:inR;if(mouse.l&&!was)mouse.lp=true;if(inR&&d<400){if(P.en>G.t||P.dEnd>0?Math.random()<.5:Math.random()<.02)mouse.rp=true;if(Math.random()<.004)pressed.KeyX=true;if(P.hp<P.mh*.5&&run.jars)pressed.KeyV=true;if(Math.random()<.02)pressed.KeyE=true;if(Math.random()<.02)pressed.KeyR=true;if(Math.random()<.03)pressed.KeyQ=true;if(P.ult>=100&&Math.random()<.05)pressed.KeyC=true}}else mouse.l=false};
window.setup=()=>{requestAnimationFrame=()=>0;Snd.play=Snd.tone=Snd.hiss=()=>{};window.res=null;window.log=[];window.t0=0;window.bt=0;
 const mk=()=>{const n=Math.round(run.t-t0);t0=run.t;if(G.room)log.push(G.room.id+G.room.n+':'+n+'s/'+run.kills+'k/'+Math.round(ME.hp)+(G.dr.some(i=>i.k==='unl')?'u':''))};
 UI.enter=id=>{const L=Object.keys(SK).filter(k=>ROST[SK[k].r]&&k!==run.E&&(RL[id].boss||SK[k].r===id));run.R=window.wantR||L.find(k=>pairOf(run.w,k))||pick(L);window.t0=run.t;Flow.ready()};
 UI.cut=()=>{};UI.boon=(f,o={})=>{mk();for(let i=0;i<(o.n||1);i++){const L=offer(o.fam),k=L.find(k=>!/^c/.test(k))||L[0];take(k,rarity(k))}f()};UI.cards=(h,p,L,f)=>{mk();pick(L)[3]();f()};UI.memory=id=>{mk();if(run.only){res='win';return}heal(28);run.R=null;UI.boon(()=>Flow.ready())};UI.bossDown=id=>{mk();if(run.only){res='win';return}heal(45);UI.boon(()=>Flow.ready())};
 UI.choose=()=>{if(!Net.client)Flow.pick(pick(Flow.left()))};UI.death=()=>{mk();res='dead';G.state='menu'};UI.win=()=>{mk();res='WIN';G.state='menu'}};`;
module.exports={botsrc};if(require.main!==module)return;
const [,,mode='shadow',cls='lamplighter,kindler,cutter,leadsmith,watcher,seamstress,bellringer,inkwright,lensgrinder',difs='hard',N='1',skill='.8',budget='100']=process.argv;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));
await p.goto('http://localhost:8123/index.html',{waitUntil:'load'});await p.waitForFunction(()=>!document.querySelector('#load'),null,{timeout:30000});
await p.evaluate(botsrc);await p.evaluate(s=>{window.skill=s;setup()},+skill);const T=Date.now();
for(let n=0;n<+N;n++)for(const m of mode.split(','))for(const d of difs.split(','))for(const c of cls.split(',')){if(Date.now()-T>budget*1000)break;
 const x=await p.evaluate(([m,d,c,seatn])=>{meta.dif=d;selC=c;res=null;log=[];window.un=window.pt=0;try{window.draw=()=>{};window.SEATS=seatn;if(window.SEATS){Couch.end();for(let i=0;i<SEATS;i++){const s=Couch.add(i?i:undefined);s.cls=['lamplighter','leadsmith','watcher','kindler'][i]}}start(m==='full'?undefined:m);let n=0;const lim=m==='full'?60*5400:60*600;while(!res&&n++<lim){if(running()){Couch.each(bot);tick();}else break}const bad=[ME.x,ME.hp,run.wax,...G.en.map(e=>e.x+e.hp)].some(v=>!isFinite(v));return{r:res||'TIMEOUT '+G.state+' '+G.room.id+G.room.n+' '+JSON.stringify({p:[ME.x|0,ME.y|0,ME.dt,ME.root,ME.atk,ME.ch,ME.heat,ME.hot,ME.acd],por:G.portal,act:G.room.act,halls:G.room.halls.map(h=>h.kind+h.st+(h.t||'')).join(),wave:G.room.wave,done:G.room.done,hs:G.hs,stop:G.stop,m:[mouse.l,mouse.x|0,mouse.y|0],a:ME.a,k:keys,en:G.en.map(e=>[e.k,e.x|0,e.y|0,e.hp|0,e.born,e.s,e.stun,e.dead,e.hidn])}),log,rel:Object.keys(run.rel).join('+'),k:run.kills,wax:Math.round(run.wax),t:Math.round(run.t),boss:G.en.filter(e=>e.big).map(e=>Math.round(100*e.hp/e.mh)+'%').join(),f:run.found.length,bad}}catch(e){return{r:'ERR '+e.stack.slice(0,600)}}},[m,d,c,+(process.env.SEATS||0)]);
 console.log(m,d,c,x.r,(x.log||[]).join(' '),'k',x.k,'rel['+x.rel+']','wax',x.wax,'t',x.t,x.boss?'boss '+x.boss:'',x.f?'found '+x.f:'',x.bad?'NAN!':'')}
console.log([...new Set(errs)].join('\n')||'no page errors');await b.close();process.exit((errs.length||(typeof bads!=='undefined'&&bads))?1:0)})();
