'use strict';
// ---------- playing together ----------
// One player hosts and runs the monsters. Everyone runs their own hero, checks only what hits them, and tells the host what they hit.
// All of it travels as presence, which can skip states, so every event carries a number and is repeated until the others confirm it.
const KIND=Object.keys(MO),num=(v,d=0)=>typeof v==='number'&&isFinite(v)?v:d,R1=v=>round(v*10)/10,txt=s=>String(s??'').slice(0,16);
const Net={on:false,host:false,client:false,cast:false,me:'me',root:null,room:null,code:'',mates:new Map,gone:new Set,hits:new Map,out:[],seq:0,ack:{},last:0,started:false,hostId:null,applied:0,pend:[],
  list(){return Couch.n?Couch.list():this.on?[...this.mates.values()].filter(m=>m.P):[]},
  count(){return Couch.n||(this.on?1+this.list().length:1)},
  index(){return this.on?[this.me,...this.mates.keys()].sort().indexOf(this.me):0},
  byId(id){const s=Couch.S.find(s=>s.id===id);if(s)return s.P;return id===this.me?ME:this.mates.get(id)?.P},
  send(e){if(this.on)this.out.push([++this.seq,Flow.step.q,e])},
  ev(e){if(this.cast)this.send(['e',e.map(v=>typeof v==='number'?R1(v)===v?v:round(v*100)/100:v&&v.hit?undefined:v)])},
  act(e){if(this.on&&!VIS&&running())this.send(['a',e,[round(P.x),round(P.y),round(P.a*100)/100,round(aim.x),round(aim.y)]])},
  zone(z){const o={};for(const k in z){const v=z[k];if(k==='own')o.own=v&&v.id;else if(k==='m'&&z.t)continue;else if(typeof v==='number')o[k]=round(v*100)/100;else if(typeof v==='string'||v===true)o[k]=v}this.send(['e',['z',o]])},
  fxText(x,y,s){this.ev(['x',round(x),round(y),s])},say(a,b){this.ev(['m',a,b])},
  // ----- the lobby -----
  async open(){if(this.root!==null)return this.root;let r=null;try{r=window.claude&&await claude.use('room')}catch(e){}this.root=r||false;if(r)r.onPeers(()=>UI.lobbyTick&&UI.lobbyTick());return this.root},
  games(){const L=[];if(this.root)for(const p of this.root.peers()){const g=p.presence&&p.presence.g;if(g&&!p.sameTab&&/^[a-z0-9]{4,8}$/.test(g.c)&&g.o)L.push({c:g.c,n:txt(g.n)||'Someone',k:clamp(num(g.k,1),1,4),d:DIFF[g.d]?DIFF[g.d].n:''})}return L},
  join(code,host){if(!this.root)return false;this.leave();this.code=code;this.room=this.root.join('fr-'+code);if(!this.room)return false;this.on=true;this.host=this.cast=host;this.client=!host;this.started=false;this.hostId=null;this.out=[];this.seq=0;this.ack={};this.mates.clear();this.applied=0;this.joined=performance.now();
    this.pub={v:1,b:floor(rnd(1e9))};this.off=this.room.onPeers(()=>this.read());this.read();this.publish(1);return true},
  leaveSoon(){const c=this.code;if(this.on)setTimeout(()=>this.code===c&&this.leave(),1500)},
  leave(){if(this.room){try{this.off&&this.off();this.room.leave()}catch(e){}}if(this.root)try{this.root.presence({g:null})}catch(e){}this.on=this.host=this.client=this.cast=false;this.room=null;this.mates.clear();this.code='';this.started=false},
  read(){if(!this.room)return;const now=performance.now(),seen=new Set;
    const peers=this.room.peers();for(const p of peers){if(p.sameTab){this.me=String(p.peer);continue}}
    for(const p of peers){const d=p.presence;if(p.sameTab||!d||d.v!==1)continue;const id=String(p.peer);seen.add(id);let m=this.mates.get(id);
      if(!m){if(this.started&&!d.rn||this.mates.size>=3)continue;m={id,P:null,run:null,name:'',seq:0,boot:d.b};this.mates.set(id,m)}
      if(m.boot!==d.b){m.boot=d.b;m.seq=0}if(m.d===d)continue;m.d=d;m.at=now;m.name=txt(d.n)||'Someone';m.host=!!d.h;m.rdy=num(d.r);if(m.host)this.hostId=id;this.apply(m,d)}
    for(const[id,m]of this.mates)if(!seen.has(id)&&now-(m.at||0)>3500){this.mates.delete(id);if(m.host&&this.client)Flow.lost();else Flow.check()}
    if(this.host&&this.started)Flow.check();UI.lobbyTick&&UI.lobbyTick()},
  apply(m,d){const i=Array.isArray(d.i)?d.i:[];m.cls=CL[i[0]]?i[0]:'lamplighter';
    if(!m.run)m.run={cls:m.cls,w:'blade',E:null,R:null,b:{},words:[],steal:null,wax:0,kills:0};Object.assign(m.run,{cls:m.cls,w:WP[i[1]]?i[1]:'blade',E:SK[i[2]]?i[2]:null,R:SK[i[3]]?i[3]:null,words:Array.isArray(i[4])?i[4].filter(w=>WORDS[w]).slice(0,6):[],rfs:{[i[1]]:clamp(num(i[5]),0,2)}});
    const a=Array.isArray(d.p)?d.p:null;if(a){if(!m.P)m.P=Object.assign(newP(m.cls),{x:num(a[0]),y:num(a[1])});const p=m.P;p.dye=DYES[num(i[6])]?num(i[6]):0;m.tx=num(a[0]);m.ty=num(a[1]);if(hypot(p.x-m.tx,p.y-m.ty)>260){p.x=m.tx;p.y=m.ty}p.vx=num(a[2]);p.vy=num(a[3]);p.a=num(a[4]);p.hp=num(a[5],1);p.mh=max(1,num(a[6],100));const f=num(a[7]);p.down=f&1;if(f&2&&p.dt<=0){p.dt=.17;const l=hypot(p.vx,p.vy)||1;p.dx=p.vx/l;p.dy=p.vy/l}p.snuff=f&4?.3:0;p.hush=f&8?.3:0;p.fb=f&16?.3:0;p.rv=num(a[8]);p.ch=num(a[9]);p.view=num(a[10],300)}
    if(d.ak&&num(d.ak[this.me])>=0){m.ack=num(d.ak[this.me]);const lo=min(...[...this.mates.values()].map(q=>q.ack||0));this.out=this.out.filter(e=>e[0]>lo)}
    if(m.host&&this.client){if(d.s&&typeof d.s==='object')Flow.follow(d.s);if(d.z&&num(d.z.q)===Flow.step.q&&G.room)this.snap(d.z,num(d.ak&&d.ak[this.me]))}
    if(Array.isArray(d.ev))for(const e of d.ev){if(!Array.isArray(e)||num(e[0])<=m.seq)continue;if(num(e[1])>Flow.step.q)break;m.seq=e[0];if(e[1]===Flow.step.q&&G.room&&running())try{this.run(m,e[2])}catch(x){}}
    this.ack[m.id]=m.seq},
  run(m,e){if(!Array.isArray(e))return;
    if(e[0]==='a')return this.replay(m,e[1],e[2]);
    if(this.host){const o=e[1];
      if(e[0]==='h'){const x=G.en.find(q=>q.id===o);if(!x||x.dead)return;const[, ,d,kx,ky,st,fl,co,bu,po,ck]=e.map(v=>num(v));let q=min(d,2500);if(x.arm>0){const a=min(x.arm,q);x.arm-=a;q-=a}x.hp-=q;x.kx+=clamp(kx,-1500,1500);x.ky+=clamp(ky,-1500,1500);x.stun=max(x.stun,min(st,3));x.float=max(x.float,min(fl,3));if(co){x.cold=min(8,x.cold+co);x.coldT=2.5}x.burn=max(x.burn,min(bu,6));if(d>0){x.fl=.09;x.wake=1;G.idle=0}
        if(ck){x.crk=0;x.poise=x.mxp}else if(!x.crk){x.poise-=min(po,40);if(x.poise<=0||(!x.big&&x.hp<x.mh*.24&&x.hp>0)){x.crk=x.big?3.6:2.8;x.s='go';x.lg=null;G.zn=G.zn.filter(z=>z.own!==x)}}if(x.hp<=0)kill(x)}
      if(e[0]==='k'){const x=G.en.find(q=>q.id===o);if(x&&!x.dead)kill(x)}
      if(e[0]==='l'){const x=G.en.find(q=>q.id===o),y=G.en.find(q=>q.id===e[2]);if(x&&y){x.leash=y;y.leash=x;x.lt=y.lt=6}}
      return}
    if(m.host&&e[0]==='e'){const v=e[1];if(!Array.isArray(v))return;const o=v[v.length-1];
      switch(v[0]){case's':shot(num(v[1]),num(v[2]),num(v[3]),num(v[4]),{...o,d:num(o.d,9)});break;case'u':burst(num(v[1]),num(v[2]),num(v[3]),num(v[4]),clamp(num(v[5]),0,40),num(v[6]),o);break;
        case'z':{const z={...o,m:num(o.t,.01)||.01,t:num(o.t)};const own=z.own;delete z.own;if(own){z.own=G.en.find(q=>q.id===own);if(!z.own){if(z.on)return;}}G.zn.push(z);break}
        case'r':ring(num(v[1]),num(v[2]),num(v[3]),num(v[4]),num(v[5]),{...o,hit:new Set});break;case'w':warnTip(num(v[1]),()=>{});break;case't':tipAll(num(v[1]));break;case'x':text(num(v[1]),num(v[2]),txt(v[3]),'#9db4ff',20);break;case'm':UI.toast(esc(String(v[1]).slice(0,60)),esc(String(v[2]).slice(0,90)));break}}},
  replay(m,e,at){if(!m.P||!Array.isArray(e)||!Array.isArray(at))return;const p=m.P,ax=aim.x,ay=aim.y,s=[p.x,p.y,p.a];p.x=num(at[0]);p.y=num(at[1]);p.a=num(at[2]);aim.x=num(at[3]);aim.y=num(at[4]);
    as(m,()=>{switch(e[0]){
      case'a':{const w=e[1];if(!WF[w])break;m.run.w=w;const st=num(e[2]),ch=clamp(num(e[3]));p.perf=e[4];const c=CB[w]&&(st===99?{d:.36,h:.05}:CB[w][st%CB[w].length]);if(c||w==='maul')p.atk={i:st,t:c?c.h:.06,d:c?c.d:.42,h:9,done:1,a:p.a,w,big:st===99};p.trail=[];p.rec=1;WF[w]({x:p.x,y:p.y,a:p.a,m:1,flip:st%2},st,ch);p.sw=1;break}
      case'u':UL[m.cls].f();G.fx.push({k:'sigil',x:p.x,y:p.y,r:150,t:1,m:1,c:'#ffe2a0'});UI.cut(m.cls,UL[m.cls].n,m.name);break;
      case'b':shatter(G.room.obs.find(o=>o.br&&o.id===e[1]));break;
      case'c':if(SF[e[1]]){p.cast=.35;G.fx.push({k:'sigil',x:p.x,y:p.y,r:74,t:.45,m:.45,c:SKC[e[1]]||'#ffb05e'});if(e[1]!=='leash')SF[e[1]]()}break;
      case'x':if(WS[e[1]]){m.run.w=e[1];special(clamp(round(num(e[2])),0,2))}break;
      case'q':if(SM[e[1]])SM[e[1]](1);break;
      case'i':if(Array.isArray(e[1])){p.ink={pts:e[1].slice(0,90).map(q=>[num(q[0]),num(q[1])]),len:0};endInk()}break}});
    if(!(e[0]==='x'&&e[1]==='cutters'&&!e[2])){p.x=s[0];p.y=s[1]}aim.x=ax;aim.y=ay},
  // ----- what the host says about the monsters -----
  shotOf(){const R=G.room;return{q:Flow.step.q,e:G.en.filter(e=>!e.dead).map(e=>[e.id,KIND.indexOf(e.k),round(e.x),round(e.y),R1(e.face),round(e.hp),round(e.mh),e.born>0?(e.hidn?4:3):e.s==='wind'?1:e.lg?2:0,R1(e.crk),round(e.arm||0),R1(e.stun),R1(e.float),R1(e.burn),e.cold|0,e.lg&&!e.lg.hit?round(e.lg.d)+(e.lg.pin?.5:0):0,round(e.z||0),R1(e.born),(e.elite?1:0)|(e.fake?2:0)|(e.dodge>G.t?4:0)|(e.ax||0)<<3]),g:G.grav?R1(atan2(G.grav.y,G.grav.x)):null,w:R.weights.filter(w=>!w.anvil).map(w=>[round(w.x),round(w.y),round(w.vx),round(w.vy)]),l:R.lamps.reduce((s,l,i)=>s|(l.on?1<<i:0),0),b:R.boxes.map(b=>b.on?R1(b.p*10):-1),d:R.done?1:0,tl:R.tilty?1:0,a:R.act,hs:R.halls.reduce((s,h,i)=>s|(h.st===2?1<<i:0),0)}},
  snap(z,acked){const R=G.room,ids=new Set;this.pend=this.pend.filter(p=>p[0]>acked);
    for(const a of Array.isArray(z.e)?z.e:[]){if(!Array.isArray(a))continue;const id=a[0],k=KIND[a[1]];if(!k)continue;ids.add(id);if(this.gone.has(id))continue;let e=G.en.find(q=>q.id===id);
      if(!e){const g=G.eid;e=spawn(k,num(a[2]),num(a[3]),{elite:num(a[17])&1?1:0,ax:num(a[17])>>3,fake:num(a[17])&2?1:0,now:1});G.eid=g;e.id=id;if(e.big&&!e.fake)UI.bossBar(e)}
      const pd=this.pend.filter(p=>p[1]===id).reduce((s,p)=>s+p[2],0);e.tx=num(a[2]);e.ty=num(a[3]);if(hypot(e.tx-e.x,e.ty-e.y)>240){e.x=e.tx;e.y=e.ty}e.face=num(a[4]);e.mh=max(1,num(a[6]));let hp=num(a[5]),ar=num(a[9]),q=pd;const s=min(q,ar);ar-=s;q-=s;e.hp=max(1,hp-q);e.arm=ar;
      const st=num(a[7]);if(st===1&&e.s!=='wind'){e.s='wind';e.st=e.wt=.6;if(has('sound'))G.pulses.push({x:e.x,y:e.y,r:0,m:180})}else if(st!==1){if(e.s==='wind')e.pz=G.t+.3;e.s='go'}e.hidn=st===4?1:0;e.born=st>=3?max(.05,num(a[16])):0;
      const ck=num(a[8]);if(ck>0&&!(e.crk>0)&&!this.pend.some(p=>p[1]===id&&p[3])){G.zn=G.zn.filter(o=>o.own!==e);Snd.play('crit',pan(e.x));e.crk=ck}else if(ck<=0)e.crk=0;else if(e.crk>0)e.crk=ck;
      e.stun=num(a[10]);e.float=num(a[11]);e.burn=num(a[12]);e.cold=num(a[13]);const L=num(a[14]);if(st===2&&L>0){if(!e.lg)e.lg={vx:0,vy:0,t:1,d:floor(L),pin:L%1>0,hit:0}}else e.lg=null;e.z=num(a[15]);e.hop=e.z>0;e.dodge=num(a[17])&4?G.t+.1:0;this.base(e)}
    for(const e of G.en)if(!e.dead&&!ids.has(e.id)&&!this.gone.has(e.id))kill(e);
    G.grav=typeof z.g==='number'?{x:cos(z.g),y:sin(z.g)}:null;R.tilty=z.tl;if(Array.isArray(z.w)){const L=R.weights.filter(w=>!w.anvil);z.w.forEach((q,i)=>{const w=L[i];if(w){w.x=lerp(w.x,num(q[0]),.3);w.y=lerp(w.y,num(q[1]),.3);w.vx=num(q[2]);w.vy=num(q[3])}})}
    R.lamps.forEach((l,i)=>{if(!(l.lock>G.t))l.on=num(z.l)>>i&1});if(Array.isArray(z.b))R.boxes.forEach((b,i)=>{const v=num(z.b[i]);if(v<0){if(b.on)boxOff(b)}else if(abs(b.p-v/10)>.2)b.p=v/10});
    const A=num(z.a,-1),hs=num(z.hs);R.halls.forEach((h,i)=>{if(hs>>i&1&&h.st!==2){if(R.act===i)openHall();h.st=2}});if(A>=0&&A<R.halls.length&&R.act!==A){if(R.act>=0)openHall();lockHall(A)}
    if(z.d&&!R.done)clearRoom()},
  base(e){e.poise=1e9;this.hits.set(e.id,[e.hp+(e.arm||0),e.kx,e.ky,e.stun,e.float,e.cold,e.burn,e.crk])},
  diff(){for(const e of G.en){if(e.dead)continue;const b=this.hits.get(e.id);if(!b)continue;const d=b[0]-(e.hp+(e.arm||0)),kx=e.kx-b[1],ky=e.ky-b[2],po=1e9-e.poise,ck=b[7]>0&&e.crk===0?1:0;if(e.leash&&!e.ls){e.ls=1;this.send(['l',e.id,e.leash.id])}if(!e.leash)e.ls=0;
      if(d>.05||abs(kx)+abs(ky)>1||po>.01||ck||e.stun>b[3]+.01||e.float>b[4]+.01||e.burn>b[6]+.01){const h=e.pq||(e.pq=[0,0,0,0,0,0,0,0,0]);h[0]+=max(0,d);h[1]+=kx;h[2]+=ky;h[3]=max(h[3],e.stun>b[3]+.01?e.stun:0);h[4]=max(h[4],e.float>b[4]+.01?e.float:0);h[5]+=max(0,e.cold-b[5]);h[6]=max(h[6],e.burn>b[6]+.01?e.burn:0);h[7]+=po;h[8]|=ck;e.kx*=.4;e.ky*=.4}this.base(e)}},
  flush(){for(const e of G.en)if(e.pq&&!e.dead){this.send(['h',e.id,...e.pq.map(R1)]);this.pend.push([this.seq,e.id,e.pq[0],e.pq[8]]);e.pq=null}},
  ghostStep(e,dt){if(e.born>0){e.born=max(.01,e.born-dt);return}const k=1-Math.exp(-13*dt),x=e.x,y=e.y;e.x+=(e.tx-e.x)*k+e.kx*dt;e.y+=(e.ty-e.y)*k+e.ky*dt;const f=Math.exp(-6*dt);e.kx*=f;e.ky*=f;const b=this.hits.get(e.id);if(b){b[1]=e.kx;b[2]=e.ky}if(ground(e,dt)<0&&e.gz===undefined)e.gz=ME.gz;e.vx=(e.x-x)/dt;e.vy=(e.y-y)/dt;if(e.s==='wind')e.st=max(.05,e.st-dt);if(e.lt>0){e.lt-=dt;if(e.lt<=0)e.leash=null}},
  // ----- every step -----
  tick(dt){if(!this.on)return;for(const m of this.list()){const p=m.P;if(m.tx!==undefined){const k=1-Math.exp(-12*dt);m.tx+=p.vx*dt;m.ty+=p.vy*dt;p.x+=(m.tx-p.x)*k;p.y+=(m.ty-p.y)*k}p.t+=dt;if(p.dt>0){p.dt-=dt;if((p.gh=(p.gh||0)+dt)>.03){p.gh=0;G.fx.push({k:'ghost',x:p.x,y:p.y,cls:m.cls,t:.26,m:.26})}}if(G.room&&G.room.g)ground(p,dt);['parry','cast','rec','twin','pyreT'].forEach(q=>{if(p[q]>0)p[q]-=dt});if(p.atk&&(p.atk.t+=dt)>=p.atk.d)p.atk=null}this.publish()},
  publish(force){if(!this.room)return;const now=performance.now();if(!force&&now-this.last<48)return;this.last=now;if(this.client&&G.room&&running())this.flush();
    const p=ME,o={...this.pub,n:meta.name||'Someone',i:run?[run.cls,run.w,run.E,run.R,run.words,run.rfs[run.w]||0,meta.dye]:[selC,0,0,0,0,0,meta.dye],r:Flow.rdy,rn:this.started?1:0,h:this.host?1:0,ak:this.ack,p:p&&run?[round(p.x),round(p.y),round(p.vx+(p.dt>0?p.dx*900:0)),round(p.vy+(p.dt>0?p.dy*900:0)),round(p.a*100)/100,R1(p.hp),round(p.mh),(p.down?1:0)|(p.dt>0?2:0)|(p.snuff>0?4:0)|(p.hush>0?8:0)|(p.fb>0?16:0),R1(p.rv||0),R1(p.ch||0),round(p.view||300)]:null,s:this.host?Flow.step:null,z:this.host&&G.room&&running()&&this.started?this.shotOf():null,ev:[]};
    if(!this.mates.size)this.out=[];let left=3850-bytes(o);for(const e of this.out){const n=bytes(e)+1;if(n>left)break;left-=n;o.ev.push(e)}
    try{this.room.presence(o)}catch(e){}
    if(this.host&&this.root&&!this.started&&now-(this.ad||0)>900){this.ad=now;try{this.root.presence({g:{c:this.code,n:meta.name||'Someone',k:this.count2(),o:this.mates.size<3?1:0,d:meta.dif}})}catch(e){}}},
  count2(){return 1+this.mates.size}
};
const enc=new TextEncoder,bytes=o=>enc.encode(JSON.stringify(o)).length;
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// screens and hidden tabs still need the messages to flow
let hidAt=performance.now();
setInterval(()=>{const now=performance.now(),d=min(1,(now-hidAt)/1000);hidAt=now;if(!Net.on)return;if(document.hidden&&running()){for(let i=0,n=round(d*60);i<n&&running();i++)tick()}else if(!inPlay())Net.publish();
  for(const[id,m]of Net.mates)if(m.at&&now-m.at>9000&&d<.9){Net.mates.delete(id);if(m.host&&Net.client)return Flow.lost();if(m.name)UI.toast(esc(m.name)+' left',Net.host?'The monsters that come next will be fewer.':'');Flow.check()}},50);

// ---------- the order of a run. The host decides when everyone moves on; alone, that is you ----------
const Flow={step:{q:0},rdy:0,
  go(k,o={}){this.set({q:this.step.q+1,k,...o})},
  set(s){this.step=s;Net.started=Net.on&&s.k!=='lobby';this.rdy=0;if(Net.host)Net.publish(1);this.play(s);if(Net.on)Net.publish(1)},
  follow(s){if(num(s.q)>this.step.q){this.set({...s})}},
  ready(){this.rdy=this.step.q;if(Net.on){Net.publish(1);UI.wait()}this.check()},
  check(){if(Net.client||this.rdy!==this.step.q)return;if(Net.on&&[...Net.mates.values()].some(m=>m.rdy!==this.step.q))return;this.advance()},
  play(s){const id=RL[s.id]?s.id:'shadow',n=clamp(num(s.n),0,2);
    if(s.k==='begin'){if(Net.client){meta.dif=DIFF[s.dif]?s.dif:'hard'}begin(Net.on?null:s.only,s.dif);return}
    if(s.k==='enter'){run.idx=clamp(num(s.idx),0,20);run.realmN=run.only?run.realmN:run.idx*.8;if(!run.done.includes(id))run.done.push(id);UI.enter(id)}
    if(s.k==='room'){makeRoom(id,n,num(s.seed,1),s.hd);play()}
    if(s.k==='boon')Couch.turns(next=>reward(DOOR[s.rw]||FAM[String(s.rw).slice(4)]?s.rw:'heal',s.hd,next),()=>this.ready());
    if(s.k==='rest')UI.memory(id);
    if(s.k==='story')UI.bossDown(id);
    if(s.k==='choose')UI.choose();
    if(s.k==='win')UI.win();
    if(s.k==='over')UI.death()},
  advance(){const s=this.step,seed=()=>floor(rnd(1e9))+1;
    if(s.k==='begin')return this.go('enter',{id:run.only||'shadow',idx:0});
    if(s.k==='enter')return this.go('room',{id:s.id,n:0,seed:seed()});
    if(s.k==='boon')return this.go('room',{id:s.id,n:s.n+1,hd:s.hd,seed:seed()});
    if(s.k==='rest'||s.k==='story'){if(run.only)return UI.done();const i=run.idx+1;if(i===2)return this.go('enter',{id:'draft',idx:i});if(i===5)return this.go('enter',{id:'boss',idx:i});if(i===7)return this.go('enter',{id:'self',idx:i});const L=this.left();if(L.length<2)return this.go('enter',{id:L[0],idx:i});return this.go('choose',{idx:i})}},
  left(){return['tilted','tiny','sound','space'].filter(r=>!run.done.includes(r))},
  pick(id){this.go('enter',{id,idx:run.idx+1})},
  cleared(d){const R=G.room;if(Net.client)return;if(R.kind==='boss')return this.go(R.id==='self'&&!run.only?'win':'story',{id:R.id});if(R.n<2)return this.go('boon',{id:R.id,n:R.n,rw:d.r,hd:d.hd?1:0});this.go('rest',{id:R.id})},
  fallen(){if(Couch.n&&running()&&!all().length){this.go('over');return}if(Net.on&&Net.host&&G.room&&running()&&ME.down&&!all().length){this.go('over')}},
  lost(){if(!Net.on)return;Net.leave();if(this.step.k==='over'||this.step.k==='win')return;if(run&&this.step.k!=='lobby'){const w=UI.bank();G.state='menu';UI.note('The host left','Your wax is safe: '+w+' kept.')}else UI.note('The host left','The game they opened is closed.')}
};
