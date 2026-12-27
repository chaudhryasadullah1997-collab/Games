'use strict';
// ---------- several players at one computer. Seat 1 has keyboard, mouse or a controller; every other seat has its own controller ----------
// The whole game is written for "the person at this screen" (ME, P, run, and the inputs). sit() lends all of that to one seat for a moment.
const DYES=[['Own colours',null],['Blood','#e0343c'],['Moss','#5fc058'],['Night','#5a74ff'],['Ash','#8a8a98'],['Gilt','#ffc23a'],['Plum','#c050e0']];
if(!DYES[meta.dye])meta.dye=0;
const newIn=()=>({keys:{},pressed:{},mouse:{x:0,y:0,l:false,r:false,lp:false,rp:false},touch:{on:false,mx:0,my:0,ax:0,ay:0,fire:false},aim:{x:0,y:0},on:true,ax:0,ay:0,was:[],rdy:0,nav:0});
let CO=null; // the seat that is acting right now, when several share the screen
const Couch={S:[],cur:null,
  get n(){return this.S.length},
  on1:null,get V(){return this.on1?[this.on1]:this.S}, // whoever stands in the chapel: the seats, or you alone before an online game
  sit(s,f){if(CO===s)return f();const v=[ME,P,run,CO,keys,pressed,mouse,touch,aim,Pad.on,Pad.ax,Pad.ay,Pad.gp],i=s.in;ME=P=s.P;run=s.run;CO=s;keys=i.keys;pressed=i.pressed;mouse=i.mouse;touch=i.touch;aim=i.aim;if(s.id!=='me'||s.pad!==undefined){Pad.on=i.on;Pad.ax=i.ax;Pad.ay=i.ay;Pad.gp=s.gp||null}
    try{return f()}finally{s.run=run;s.P=ME;[ME,P,run,CO,keys,pressed,mouse,touch,aim,Pad.on,Pad.ax,Pad.ay,Pad.gp]=v}},
  // give the screen to one seat for as long as it takes to choose something
  hold(s){this.cur=s;if(s){ME=P=s.P;run=s.run;CO=s}else if(this.n){const a=this.S[0];ME=P=a.P;run=a.run;CO=null}},
  turns(f,done){if(!this.n)return f(done);let i=0;const go=()=>{this.keep();if(i>=this.S.length){this.hold(null);return done()}this.hold(this.S[i++]);f(go)};go()},
  keep(){if(this.cur){this.cur.run=run;this.cur.P=ME}},
  each(f){if(!this.n)return f();for(const s of this.S)this.sit(s,f)},
  list(){return this.S.filter(s=>s.P&&s.P!==ME)},
  // things the group shares live in the first seat's run
  share(a,b){for(const k of['wax','kills','idx','realmN','done','found','dif','t','only'])Object.defineProperty(b,k,{get:()=>a[k],set:v=>{a[k]=v},enumerable:true});return b},
  begin(only,dif){const L=this.S.map((s,i)=>{selC=s.cls;this.mk=s;const r=makeHero(only,dif);this.mk=null;Object.assign(s,r);if(i){this.share(this.S[0].run,s.run)}return r});selC=this.S[0].cls;ME=P=L[0].P;run=L[0].run;if(only)for(const s of this.S)this.sit(s,()=>headStart(only));this.hold(null)},
  end(){this.on1=null;this.S=[];this.cur=null;CO=null},
  // nobody runs off the shared screen
  leash(p,x,y){if(this.n<2)return;const L=all();if(L.length<2)return;const cx_=L.reduce((s,q)=>s+q.x,0)/L.length,cy_=L.reduce((s,q)=>s+q.y,0)/L.length,d=q=>hypot((q.x-cx_)*.72,q.y-cy_);if(d(p)>400&&d(p)>d({x,y})){p.x=x;p.y=y;if(d(p)>620){const q=floorNear(cx_,cy_,20),t=L.find(q=>q!==p);G.fx.push({k:'ghost',x:p.x,y:p.y,t:.5,m:.5});p.x=okAt(cx_,cy_)?q.x:t.x;p.y=okAt(cx_,cy_)?q.y:t.y;p.gz=gzo(p.x,p.y);p.inv=max(p.inv,.8)}}},
  tickIn(){for(const s of this.S){const i=s.in;for(const k in i.pressed)i.pressed[k]=false;i.mouse.lp=i.mouse.rp=false}},
  // controllers during a fight: each one moves its own hero
  feed(pads){const f=this.S[0];if(f.pad!==undefined&&!Pad.on){Pad.on=true;Pad.ps=f.ps;UI.hud(1)}for(const s of this.S){if(s.pad===undefined)continue;const g=pads.find(g=>g.index===s.pad);s.gp=g||null;if(!g)continue;const i=s.in,b=g.buttons.map(b=>b.pressed||b.value>.4);[i.touch.mx,i.touch.my]=dead(g.axes[0]||0,g.axes[1]||0);[i.ax,i.ay]=dead(g.axes[2]||0,g.axes[3]||0);
      for(const a in meta.pad){const n=meta.pad[a],k=CODE[a];if(b[n]&&!i.was[n]){if(a==='pause'||a==='bag'){this.hold(s);a==='bag'?showBag():showPause();break}i.keys[k]=i.pressed[k]=true;if(k==='Mouse0')i.mouse.l=i.mouse.lp=true;if(k==='Mouse2')i.mouse.r=i.mouse.rp=true}else if(!b[n]&&i.was[n]){i.keys[k]=false;if(k==='Mouse0')i.mouse.l=false;if(k==='Mouse2')i.mouse.r=false}}
      i.was=b}},
  // ---------- the lobby ----------
  open(only){this.end();Look.k=0;this.only=only;G.state='lobby';selC=meta.cls;this.add(undefined);if(Pad.on&&Pad.gp)this.S[0].pad=Pad.gp.index;lobbyRoom();Snd.realm='title';this.draw()},
  add(pad){const used=this.S.map(s=>s.cls),cls=this.S.length?Object.keys(CL).find(k=>!used.includes(k)):selC,s={id:this.S.length?'p'+(this.S.length+1):'me',name:'Player '+(this.S.length+1),cls,dye:this.S.length?0:meta.dye,pad,in:newIn(),rdy:0};if(!this.S.length){Object.assign(s.in,{keys,pressed,mouse,touch,aim})}this.S.push(s);this.dress(s);return s},
  dress(s){const c=CL[s.cls];s.run={cls:s.cls,w:c.w,E:c.s,R:null,b:{},words:[],rfs:{},dbl:{},rel:{},bag:[],jars:0,tmp:0,t:0,kills:0,dif:meta.dif,realmN:0,dye:s.dye};const o=s.P;s.P=newP(s.cls);s.P.dye=s.dye;s.P.a=PI/2-.4;if(o){s.P.x=o.x;s.P.y=o.y;s.P.gz=o.gz}this.place()},
  place(){const h=G.room&&G.room.halls&&G.room.halls[0],n=this.V.length;this.V.forEach((s,i)=>{if(h&&s.P){s.P.x=h.cx+(i-(n-1)/2)*this.gap();s.P.y=h.cy+10;s.P.gz=gzo(s.P.x,s.P.y)}});ME=P=this.V[0].P;run=this.V[0].run},
  gap(){return min(innerWidth-48,1192)/max(1,this.n)/(G.cam.s||1)},
  change(s,d,k='cls'){if(s.rdy)return;if(this.V.length===1)this.quiet();if(k==='cls')Look.k=0;if(k==='cls'){const L=Object.keys(CL);s.cls=L[(L.indexOf(s.cls)+d+L.length)%L.length]}else s.dye=(s.dye+d+DYES.length)%DYES.length;if(s===this.S[0]){selC=meta.cls=s.cls;meta.dye=s.dye;saveMeta()}Snd.play('tick');this.dress(s);G.fx.push({k:'sigil',x:s.P.x,y:s.P.y,r:70,t:.5,m:.5,c:'#ffb05e'});s.P.cast=.35;this.draw()},
  ready(s,v=!s.rdy){s.rdy=v?1:0;Snd.play(v?'power':'ui');if(v){s.P.atk={i:0,t:0,d:.5,h:.06,a:s.P.a,w:s.run.w,s:0,done:1};s.P.trail=[]}this.draw();if(this.S.every(q=>q.rdy))this.go()},
  go(){if(this.gone)return;this.gone=1;setTimeout(()=>{this.gone=0;if(G.state!=='lobby'||!this.S.every(q=>q.rdy))return;const o=this.only,solo=this.S.length===1;meta.cls=selC=this.S[0].cls;saveMeta();if(this.S[0].pad!==undefined&&solo)this.S[0].pad=undefined;for(const s of this.S)s.rdy=0;const go=()=>{if(solo)this.end();start(o)};G.room=null;o||meta.runs?go():UI.intro(go)},700)},
  drop(s){if(s===this.S[0]){this.end();G.room=null;return UI.title()}this.S=this.S.filter(q=>q!==s);this.S.forEach((q,i)=>{if(i){q.id='p'+(i+1);q.name='Player '+(i+1)}});this.place();this.draw()},
  draw(){if(this.info)return this.sheet(this.info);if(this.n===1)return this.solo();const seat=(s,i)=>{const c=CL[s.cls],n=(d,k)=>()=>this.change(s,d,k),N_=s.pad===undefined?null:s.ps?PADN.ps:PADN.xbox;return`<div class="seat${s.rdy?' rdy':''}" style="--c:${MATE[i]}"><div class="who"><b>${s.name}</b><span>${s.pad===undefined?touch.on?'Touch':'Keyboard and mouse':s.ps?'PlayStation controller':'Controller'}</span></div>
      <div class="sw">${btn('‹',n(-1),{c:'ar_',l:'Previous class'})}<h3>${c.n}</h3>${btn('›',n(1),{c:'ar_',l:'Next class'})}</div>
      <div class="sw dy">${btn('‹',n(-1,'dye'),{c:'ar_',l:'Previous coat'})}<span>Coat: ${DYES[s.dye][0]}</span>${btn('›',n(1,'dye'),{c:'ar_',l:'Next coat'})}</div>
      <div class="kit k3"><div>${wimg(c.w)}<b>${WP[c.w].n}</b></div><div>${ic(c.s,SKC[c.s])}<b>${SK[c.s].n}</b></div><div>${ic('u-'+s.cls,'#ffd26a')}<b>${UL[s.cls].n}</b></div></div><div class="sbs">${bar_('hp','Health',c.hp/150,c.hp)+bar_('speed','Speed',(c.sp-.7)*2,Math.round(c.sp*100))+bar_('dmg','Power',Math.sqrt(WP[c.w].d/70),WP[c.w].d)}</div>
      <div class="foot">${btn(s.rdy?'Ready':'I am ready'+(N_?` <small>${N_[0]}</small>`:''),()=>this.ready(s),{k:i?undefined:1,p:!!s.rdy})}${btn('Details'+(N_?` <small>${N_[3]}</small>`:''),()=>this.sheet(s),{c:'sec'})}</div></div>`};
    const w=this.wait_();screen('lobby',()=>`<div class="ltop"><div><h2>Who carries the lantern?</h2><p>${this.only?RL[this.only].n+', practice. ':''}${this.n>1?`${this.n} players on this screen. The run starts when everyone is ready.`:'Up to four can play on this screen. Everyone after the first needs a controller.'}</p></div>${difPick(()=>this.draw())}</div>
      <div class="seats" style="--n:${this.n}">${this.S.map(seat).join('')}${this.n<4?'':''}</div>${this.n<4?`<p class="dim">${joinTip(w)}</p>`:''}<div class="foot">${btn('Back',()=>{this.end();G.room=null;UI.title()},{c:'sec'})}</div>`);G.state='lobby';ui.style.backgroundImage='none'},
  // alone on this screen: one hero, large, with everything about them beside it
  solo(){const s=this.S[0],N_=s.pad===undefined?null:s.ps?PADN.ps:PADN.xbox;screen('lobby solo',()=>`<div class="lft"><h2>Who carries the lantern?</h2>${this.only?`<p>${RL[this.only].n}, practice.</p>`:''}${difPick(()=>this.draw())}<p class="dim jt">${joinTip(this.wait_())}</p></div>${charPanel(s,(k,v)=>{if(!k)return this.draw();if(s.rdy)return;s[k]=v;this.change(s,0)})}
    <div class="foot">${btn(s.rdy?'Ready':'I am ready'+(N_?` <small>${N_[0]}</small>`:''),()=>this.ready(s),{k:1,p:!!s.rdy})}${btn('Back',()=>{this.end();G.room=null;UI.title()},{c:'sec'})}</div>`);G.state='lobby';ui.style.backgroundImage='none'},
  wait_(){return Pad.free&&Pad.free()?(Pad.free().ps?PADN.ps:PADN.xbox)[0]:''},
  sheet(s){this.info=s;const c=CL[s.cls];screen('wide mid',()=>`<div class="ih">${med(`<img src="img/p-${s.cls}.webp" alt="">`)}<div><h2>${c.n}</h2><p>${c.d}</p></div></div><div class="two"><div class="sbs">${cbars(s.cls)}</div><div class="tips"><div>${med(ic('t-'+s.cls))}<p><b>${c.tr}</b><br>${c.tt}</p></div><div>${med(ic('u-'+s.cls),'#ffd26a')}<p><b>${UL[s.cls].n}</b><br>${UL[s.cls].t}</p></div></div></div><div class="two">${info('w',c.w,[c.s])}${info('s',c.s,[c.w])}</div><div class="foot">${btn('Back',()=>{this.info=null;this.draw()},{c:'sec',k:1})}</div>`,'shop');G.state='lobby'},
  // controllers in the lobby: each one steers its own seat, a new one takes a place
  menu(pads){for(const g of pads){let s=this.S.find(s=>s.pad===g.index);const b=g.buttons.map(b=>b.pressed||b.value>.4),w=(s?s.in:Pad.jw||(Pad.jw={}));const was=s?s.in.was:(Pad.jw[g.index]||[]),hit=i=>b[i]&&!was[i];
      if(!s){Pad.jw[g.index]=b;if(b.some((q,i)=>hit(i))&&was.length){if(this.n===1&&this.S[0].pad===undefined&&!this.S[0].used&&Pad.first){this.S[0].pad=g.index;s=this.S[0]}else if(this.n<4)s=this.add(g.index);else continue;s.ps=isPS(g);s.in.was=b;Snd.play('mend');this.draw()}continue}
      s.ps=isPS(g);if(this.info){if(hit(0)||hit(1)||hit(3)){this.info=null;this.draw()}s.in.was=b;continue}
      const now=performance.now(),x=b[14]?-1:b[15]?1:abs(g.axes[0])>.6?sign(g.axes[0]):0,y=b[12]?-1:b[13]?1:abs(g.axes[1]||0)>.6?sign(g.axes[1]):0;if(!x&&!y)s.in.nav=0;else if(now>s.in.nav){s.in.nav=now+300;x?this.change(s,x):this.change(s,y,'dye')}
      if(hit(0)||hit(9))this.ready(s);if(hit(3))this.sheet(s);if(hit(1)){if(s.rdy)this.ready(s,false);else{s.in.was=b;return this.drop(s)}}s.in.was=b}},
  step(d){const h=G.room&&G.room.halls&&G.room.halls[0];if(!h)return;if(this.V.length===1){for(this.ac=min(.1,(this.ac||0)+d);this.ac>=1/60;this.ac-=1/60)this.act(1/60);return Look.aim(this.V[0].P,innerWidth>1100?.43:.36,d)}
    G.t+=d;for(const s of this.V){const p=s.P;p.t+=d;if(p.cast>0)p.cast-=d;if(p.atk&&(p.atk.t+=d)>p.atk.d)p.atk=null}G.fx=G.fx.filter(f=>(f.t-=d)>0);
    this.place();const c=G.cam,W=innerWidth,H=innerHeight;c.p=.3;c.s=min(H/330,W/(this.n*92));c.x=h.cx;c.z=h.z+60;c.y=h.cy;c.a=0;c.sx=0;c.sy=-H*.24;this.place()},
  // the hero on the character screen shows a move: the same code as in a fight. An ultimate gets a few unseen targets
  show(k){const s=this.V[0],p=s.P;if(!p||s.rdy)return;this.quiet();this.place();const f=()=>{aim.x=p.x+cos(p.a)*230;aim.y=p.y+sin(p.a)*230;p.cool={};p.spc=0;p.yw=p.a};f();this.sh={k,t:0,n:k==='atk'?RANGED.test(run.w)||HOLD[run.w]?1.3:1.7:0};if(k==='sp')special(0);if(k==='dx'||k==='en')special(k==='dx'?1:2);if(k==='ds'){p.dEnd=.2;this.sh.n=.05}if(k==='s')cast(run.E);
    if(k==='u'){for(let i=0;i<5;i++)spawn(ROST.shadow[0],p.x+cos(i*2.4+.6)*(150+i*22),p.y-60+sin(i*2.4+.6)*70);for(const e of G.en)Object.assign(e,{born:0,hp:1e9,mh:1e9,poise:1e9,mxp:1e9});this.sh.en=G.en;G.fx.push({k:'sigil',x:p.x,y:p.y,r:150,t:1,m:1,c:'#ffe2a0'},{k:'blast',x:p.x,y:p.y,r:210,t:.4,m:.4,c:'#ffe2a0'});Snd.play('power');UL[s.cls].f()}},
  quiet(){Object.assign(G,{en:[],bl:[],zn:[],rg:[],fx:[],dr:[],tm:[],al:[],tx:[],pt:[],pulses:[],hold:0,shake:0,slow:0,stop:0,hs:0});if(G.room)G.room.weights=[];this.sh=null},
  act(d){const p=this.V[0].P,m=[mouse.l,touch.fire],q=this.sh;run=this.V[0].run;ME=P=p;G.t+=d;p.t+=d;G.en=q&&q.en||[];if(q){q.t+=d;mouse.l=q.t<q.n;touch.fire=false;if(q.t<q.n&&!p.atk)p.buf=.1;attack(d,true);[mouse.l,touch.fire]=m;if(q.t>5)this.quiet()}else if(p.atk&&(p.atk.t+=d)>p.atk.d)p.atk=null;
    for(const k of['cast','parry','twin','late'])if(p[k]>0)p[k]-=d;p.dEnd=max(0,p.dEnd-d);p.inv=0;timers(d,G.room);allies(d);bullets(d);zones(d);rings(d);fxStep(d);G.shake=0;p.kx=p.ky=0;p.hp=p.mh;p.heat=min(p.heat,.8);G.en=[];this.place()}
};
const joinTip=w=>w?`Second player: press ${w} on your controller to join.`:'Up to four can play on this screen. Connect an Xbox or PlayStation controller and press any button on it to join.';
// who you can be, and everything about the one you picked
let kit_='w';
const faceBtns=(s,set)=>`<div class="tiles">${Object.keys(CL).map(k=>btn(`<img src="img/p-${k}.webp" alt=""><span>${CL[k].n}</span>`,()=>set('cls',k),{c:'por',p:k===s.cls})).join('')}</div>`;
const cbars=k=>{const c=CL[k],hp=c.hp+8*up('hp'),sp=Math.round(c.sp*100)+3*up('speed'),n=c.da+up('dash');return bar_('hp','Health',hp/150,hp)+bar_('speed','Speed',(sp-70)/50,sp)+wbars(c.w)+`<div class="sb"><span>${ic('dash')}Dashes</span><i class="pips">${'<i class="on"></i>'.repeat(n)}</i></div>`};
const charPanel=(s,set)=>{const c=CL[s.cls],pr=pairOf(c.w,c.s),K=[['w',wimg(c.w),WP[c.w].n,'Weapon','atk'],['s',ic(c.s,SKC[c.s]),SK[c.s].n,'Ability','s'],['u',ic('u-'+s.cls,'#ffd26a'),UL[s.cls].n,'Ultimate','u'],['t',ic('t-'+s.cls,'#cfe3ff'),c.tr,'Trait','']];
  return faceBtns(s,set)+`<div class="pnl"><div><h2>${c.n}</h2><p>${c.d}</p></div><div class="sbs">${cbars(s.cls)}</div>
  <div class="kit">${K.map(([k,p,n,l,d])=>btn(`${p}<b>${n}</b><small>${l}</small>`,()=>{kit_=k;set();if(d&&k!=='w')Couch.show(d)},{c:'kt',p:k===kit_})).join('')}</div>
  <div class="kd">${{w:()=>moves(c.w),s:()=>`<p>${SK[c.s].t}</p><div class="chips"><span>${ic('dmg')}${SK[c.s].d}</span><span>${ic('haste')}${SK[c.s].cd} s</span></div>${pr?`<p class="pr_">${wimg(c.w)}<span><b>${pr[2]}.</b> ${pr[3]}</span></p>`:''}`,u:()=>`<p>${UL[s.cls].t}</p><p class="dim">Fight well to fill its bar.</p>`,t:()=>`<p>${c.tt}</p>`}[kit_]()}</div>
  <div class="dyes" role="group" aria-label="Coat">${DYES.map((d,i)=>btn('',()=>set('dye',i),{c:'dye_',l:d[0]+' coat',p:i===s.dye}).replace('<button','<button style="--c:'+(d[1]||'linear-gradient(135deg,#b98a5a,#4a5a72)')+'"')).join('')}</div></div>`};
const multi=()=>Net.on||Couch.n>0;
const dead=(x,y)=>{const l=hypot(x,y);if(l<.18)return[0,0];const k=min(1,(l-.18)/.74)/l;return[x*k,y*k]};
const isPS=g=>/054c|sony|playstation|dualsense|dualshock|wireless controller/i.test(g.id);
// a small chapel to stand in before the run
function lobbyRoom(){const w=22,h=17,g={w,h,k:new Uint8Array(w*h),z:new Float32Array(w*h),rx:new Int8Array(w*h),ry:new Int8Array(w*h),rs:new Float32Array(w*h),out:new Uint8Array(w*h)};for(let j=5;j<13;j++)for(let i=2;i<20;i++)g.k[j*w+i]=FLOOR;for(let i=2;i<20;i++)g.k[4*w+i]=WALL;
  const H={kind:'land',i:2,j:5,w:18,h:8,z:0,ins:[160,400,1600,1040],cx:880,cy:560,st:0},R=G.room={id:'shadow',n:0,w:w*C,h:h*C,g,halls:[H],cor:[],obs:[],weights:[],boxes:[],traps:[],lamps:[-470,-250,250,470].map(x=>({x:H.cx+x,y:H.cy-95,z:0,on:1})),kind:'land',act:-1,done:0,t:0,ins:[0,0,w*C,h*C],cx:H.cx,cy:H.cy};
  for(const x of[-625,625])R.obs.push({x:H.cx+x,y:H.cy-60,z:0,k:'pillar',r:34,h:150});Object.assign(G,{en:[],bl:[],zn:[],rg:[],fx:[],dr:[],tm:[],al:[],pulses:[],tx:[],pt:[],portal:null,doors:[],grav:null,shake:0,slow:0,stop:0,hint:0,idle:0});G.cam.s=1.5;Couch.V.forEach(s=>Couch.dress(s));Couch.step(0);V3.level(R)}
