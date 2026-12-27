'use strict';
// ---------- controls: every action has a key and a controller button, and both can be changed ----------
// The game only knows the names in the third column. What you press is translated to them here.
const ACT={up:['Move up','KeyW'],left:['Move left','KeyA'],down:['Move down','KeyS'],right:['Move right','KeyD'],
  attack:['Attack','Mouse0',2],special:['Special','Mouse2',1],dash:['Dash','Space',0],abil1:['Ability 1','KeyE',3],abil2:['Ability 2','KeyR',5],steal:['Stolen move','KeyQ',4],ult:['Ultimate','KeyC',7],take:['Pick up','KeyF',12],swap:['Switch weapon','KeyX',15],jar:['Drink a jar of light','KeyV',14],bag:['Inventory','KeyI',8],quiet:['Walk quietly','ShiftLeft',6],pause:['Pause','Escape',9]};
const CODE=Object.fromEntries(Object.entries(ACT).map(([a,x])=>[a,x[1]])),PADDEF=Object.fromEntries(Object.entries(ACT).filter(x=>x[1][2]!==undefined).map(([a,x])=>[a,x[2]]));
const own_=(d,o)=>{const r={...d};if(o&&typeof o==='object')for(const k in d)if(typeof o[k]===typeof d[k])r[k]=o[k];return r};
meta.keys=own_(CODE,meta.keys);meta.pad=own_(PADDEF,meta.pad);
const PADN={xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','Left stick','Right stick','D-pad up','D-pad down','D-pad left','D-pad right','Xbox button'],ps:['Cross','Circle','Square','Triangle','L1','R1','L2','R2','Create','Options','L3','R3','D-pad up','D-pad down','D-pad left','D-pad right','PS button','Touchpad']};
const keyName=c=>({Space:'Space',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',Escape:'Esc',Mouse0:'Left mouse',Mouse1:'Middle mouse',Mouse2:'Right mouse',Mouse3:'Mouse 4',Mouse4:'Mouse 5'})[c]||c.replace(/^Key|^Digit/,'').replace('Arrow','Arrow ');
const padNames=()=>PADN[meta.padn==='ps'||(meta.padn!=='xbox'&&Pad.ps)?'ps':'xbox'];
const label=a=>Pad.on?padNames()[meta.pad[a]]||'?':keyName(meta.keys[a]); // for the device in use right now

let binding=null; // {a, dev} while the controls screen waits for a press
function press(k){keys[k]=true;pressed[k]=true;if(k==='Mouse0'){mouse.l=mouse.lp=true}if(k==='Mouse2')mouse.r=mouse.rp=true}
function release(k){keys[k]=false;if(k==='Mouse0')mouse.l=false;if(k==='Mouse2')mouse.r=false}
const ARROWS={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
function codeOf(c){const a=Object.keys(meta.keys).find(a=>meta.keys[a]===c);if(a)return CODE[a];if(ARROWS[c])return ARROWS[c];return c==='Escape'||c==='KeyM'||/^Digit/.test(c)?c:null}
function bind(a,dev,v){const M=dev==='pad'?meta.pad:meta.keys,o=Object.keys(M).find(k=>M[k]===v);if(o&&o!==a)M[o]=M[a];M[a]=v;saveMeta();binding=null;Snd.play('pickup');UI.controls(UI.ctlBack)}
addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA/.test(e.target.tagName);
  if(binding){e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape'&&binding.a!=='pause'){binding=null;UI.controls(UI.ctlBack)}else if(binding.dev==='key'&&e.code)bind(binding.a,'key',e.code);return}
  const k=codeOf(e.code);padOff();Snd.wake();if(typing)return;
  if(inPlay()&&(k||e.code==='Tab'))e.preventDefault();if(!k||e.repeat)return;press(k);onKey(k)},true);
addEventListener('keyup',e=>{const k=codeOf(e.code);if(k)release(k)});
addEventListener('blur',()=>{for(const k in keys)release(k);if(inPlay()&&!Net.on)showPause()});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousedown',e=>{if(binding&&binding.dev==='key'){e.preventDefault();e.stopImmediatePropagation();const s=ev=>{ev.stopImmediatePropagation();ev.preventDefault();removeEventListener('click',s,true)};addEventListener('click',s,true);setTimeout(()=>removeEventListener('click',s,true),400);bind(binding.a,'key','Mouse'+e.button)}},true);

// ---------- Xbox, PlayStation and other controllers ----------
const Pad={on:false,ps:false,gp:null,ax:0,ay:0,was:[],nav:0,
  rumble(s,ms){const v=meta.rumble!==false&&this.on&&this.gp&&this.gp.vibrationActuator;if(v&&v.playEffect)try{v.playEffect('dual-rumble',{duration:ms,strongMagnitude:min(1,s),weakMagnitude:min(1,s*.7)}).catch(()=>{})}catch(e){}},
  free(){let L=[];try{L=[...navigator.getGamepads()].filter(g=>g&&g.connected)}catch(e){}const g=L.find(g=>!Couch.S.some(s=>s.pad===g.index));return g&&{ps:isPS(g)}},
  poll(){let L=[];try{L=[...(navigator.getGamepads?navigator.getGamepads():[])].filter(g=>g&&g.connected)}catch(e){}
    if(G.state==='lobby'){Couch.menu(L);return}if(Couch.n){if(inPlay()){Couch.feed(L);return}const c=Couch.cur;if(c&&c.pad!==undefined)L=L.filter(g=>g.index===c.pad)}
    const act=g=>g.buttons.some(b=>b.pressed)||g.axes.slice(0,4).some(a=>abs(a)>.5),g=L.find(act)||L.find(q=>this.gp&&q.index===this.gp.index)||L[0];if(!g){if(this.on)padOff();this.gp=null;return}
    if(!this.gp||this.gp.index!==g.index)this.was=[];this.gp=g;this.ps=isPS(g);
    if(!this.on){if(!act(g))return;this.on=true;setTouch(false);document.body.classList.add('pad');Snd.wake();if(run&&inPlay())UI.hud(1);else this.focus()}
    const [mx,my]=dead(g.axes[0]||0,g.axes[1]||0);[this.ax,this.ay]=dead(g.axes[2]||0,g.axes[3]||0);
    const B_=g.buttons.map(b=>b.pressed||b.value>.4),hit=i=>B_[i]&&!this.was[i];
    if(binding){if(binding.dev==='pad'){const i=B_.findIndex((b,i)=>b&&!this.was[i]);if(i>=0){this.was=B_;return bind(binding.a,'pad',i)}}}
    else if(inPlay()){touch.mx=mx;touch.my=my;for(const a in meta.pad){const i=meta.pad[a];if(hit(i)){if(a==='pause')showPause();else if(a==='bag')showBag();else press(CODE[a])}else if(!B_[i]&&this.was[i])release(CODE[a])}}
    else{touch.mx=touch.my=0;const now=performance.now(),dx=B_[14]?-1:B_[15]?1:abs(mx)>.6?sign(mx):0,dy=B_[12]?-1:B_[13]?1:abs(my)>.6?sign(my):0;if(!dx&&!dy)this.nav=0;else if(now>this.nav){this.nav=now+(this.nav?150:330);this.move(dx,dx?0:dy)}
      ui.scrollTop+=this.ay*22;if(hit(0)){const b=document.activeElement;if(ui.contains(b)&&b.click)b.click();else this.focus()}
      if(hit(1)){const b=[...ui.querySelectorAll('.sec')].find(b=>/^Back/.test(b.textContent));if(b)b.click();else if(G.state==='pause')play()}if((hit(9)||hit(8))&&G.state==='pause')play()}
    this.was=B_},
  list(){return[...ui.querySelectorAll('button,input')].filter(b=>b.offsetWidth)},
  focus(i){const L=this.list(),b=L.find(b=>b.dataset.a===i)||L[0];if(b)b.focus({preventScroll:i!==undefined})},
  move(dx,dy){const L=this.list(),c=document.activeElement;if(!ui.contains(c)||!L.includes(c))return this.focus();const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;let b=null,bs=1e9;
    for(const q of L){if(q===c)continue;const s=q.getBoundingClientRect(),X=s.left+s.width/2-x,Y=s.top+s.height/2-y,f=dx?X*dx:Y*dy;if(f<8)continue;const gap=dx?max(0,abs(Y)-(r.height+s.height)/2):max(0,abs(X)-(r.width+s.width)/2),sc=f+gap*3+(dx?abs(Y):abs(X))*.3;if(sc<bs){bs=sc;b=q}}
    if(b){b.focus();b.scrollIntoView({block:'nearest'});Snd.play('tick')}}};
function padOff(){if(!Pad.on)return;Pad.on=false;touch.mx=touch.my=0;for(const k in keys)release(k);document.body.classList.remove('pad');if(run&&inPlay())UI.hud(1)}

// ---------- the screen where you see and change them ----------
const controlsScreen=function(back){UI.ctlBack=back;const N_=padNames(),wait=(a,d)=>binding&&binding.a===a&&binding.dev===d,row=a=>`<div class="kr"><b>${ACT[a][0]}</b>${btn(wait(a,'key')?'Press a key':keyName(meta.keys[a]),()=>{binding={a,dev:'key'};UI.controls(back)},{c:'kb'+(wait(a,'key')?' on':'')})}${ACT[a][2]===undefined?'<span>Left stick</span>':btn(wait(a,'pad')?(Pad.gp?'Press a button':'Connect a controller'):N_[meta.pad[a]]||'?',()=>{binding={a,dev:'pad'};UI.controls(back)},{c:'kb'+(wait(a,'pad')?' on':'')})}</div>`;
  const who=b=>{const a=Object.keys(meta.pad).find(a=>meta.pad[a]===b);return a?ACT[a][0]:''},T=(x,y,s,m='middle')=>`<text x="${x}" y="${y}" text-anchor="${m}">${s}</text>`,ps=N_===PADN.ps,face=ps?['✕','○','□','△']:['A','B','X','Y'],col=ps?['#8fb4ff','#ff8f8f','#ff9fdc','#7fe0b8']:['#8fdc6a','#ff7a6a','#7fb4ff','#ffd75a'];
  const pic=`<svg class="padpic" viewBox="0 0 760 330" role="img" aria-label="What each controller button does"><path d="M230 82h300c62 0 84 58 98 122 12 58-2 92-34 92-34 0-50-40-78-66H244c-28 26-44 66-78 66-32 0-46-34-34-92 14-64 36-122 98-122z" fill="#211e26" stroke="#5a5362" stroke-width="3"/>
   ${[[4,226,70],[6,226,40],[5,534,70],[7,534,40]].map(([b,x,y])=>`<rect x="${x-44}" y="${y-13}" width="88" height="24" rx="9" fill="#38333f"/>${T(x,y+5,N_[b])}${T(x<380?x-54:x+54,y+5,who(b),x<380?'end':'start')}`).join('')}
   <circle cx="236" cy="136" r="30" fill="#38333f"/>${T(236,141,'Move')}<circle cx="452" cy="196" r="30" fill="#38333f"/>${T(452,201,'Aim')}
   <path d="M298 172h20v20h20v20h-20v20h-20v-20h-20v-20h20z" fill="#38333f"/>${T(308,252,who(12)||who(13)||who(14)||who(15))}
   ${[[0,528,166],[1,558,136],[2,498,136],[3,528,106]].map(([b,x,y])=>`<circle cx="${x}" cy="${y}" r="15" fill="#0e0c11" stroke="${col[b]}" stroke-width="2.5"/><text x="${x}" y="${y+5}" text-anchor="middle" style="fill:${col[b]}">${face[b]}</text>`).join('')}
   ${[[3,108],[1,138],[0,168],[2,198]].map(([b,y])=>`<text x="636" y="${y}" style="fill:${col[b]}">${face[b]} <tspan fill="#e6dfd0">${who(b)}</tspan></text>`).join('')}
   <rect x="352" y="112" width="22" height="12" rx="6" fill="#4a4452"/><rect x="392" y="112" width="22" height="12" rx="6" fill="#4a4452"/>${T(380,100,[who(8)&&N_[8]+': '+who(8),who(9)&&N_[9]+': '+who(9)].filter(x=>x).join(', '))}</svg>`;
  screen('ctls wide',()=>`<h2>Controls</h2><p>${Pad.gp?`${ps?'PlayStation':'Xbox'} style controller found. `:'Plug in or pair an Xbox or PlayStation controller, then press any button on it. '}Pick a key or button below to change it. If it is already in use, the two swap.</p>
   <div class="two"><div class="krs"><div class="kr hd_"><b>Action</b><span>Keyboard and mouse</span><span>Controller</span></div>${Object.keys(ACT).map(row).join('')}</div>
   <div>${pic}<div class="df"><b>Button names</b>${[['auto','Automatic'],['xbox','Xbox'],['ps','PlayStation']].map(([k,n])=>btn(n,()=>{meta.padn=k;saveMeta();UI.controls(back)},{c:'dfb',p:(meta.padn||'auto')===k})).join('')}</div>
   <div class="sets">${btn('<i></i>Vibration',()=>{meta.rumble=meta.rumble===false;saveMeta();Pad.rumble(.6,200);UI.controls(back)},{c:'tog',p:meta.rumble!==false})}</div><p class="dim">With a controller, the right stick aims. Let go of it and you face the nearest enemy. In menus: ${N_[0]} chooses, ${N_[1]} goes back. The arrow keys always move you too.</p></div></div>
   <div class="foot">${btn('Back',()=>{binding=null;back()},{c:'sec'})}${btn('Reset to the usual controls',()=>{meta.keys={...CODE};meta.pad={...PADDEF};saveMeta();UI.controls(back)},{c:'sec'})}</div>`,'a-key')};
UI.controls=controlsScreen;
