'use strict';
const $=s=>document.querySelector(s),ui=$('#ui'),hud=$('#hud');
let acts=[];
const btn=(label,f,o={})=>{acts.push(f);return`<button class="${o.c||'go'}" data-a="${acts.length-1}"${o.k?` data-k="${o.k}"`:''}${o.p!==undefined?` aria-pressed="${o.p}"`:''}>${label}</button>`};
function screen(cls,f,bg){acts=[];ui.className='on '+cls;ui.style.backgroundImage=bg?`linear-gradient(#08080bd0,#08080bee),url(img/${bg}.webp)`:'';const y=ui.dataset.s===cls?ui.scrollTop:0;ui.innerHTML=`<div class="in">${f()}</div>`;ui.dataset.s=cls;ui.scrollTop=y;hud.hidden=true;document.body.classList.remove('playing')}
function play(){G.state='play';ui.className='';ui.innerHTML='';ui.dataset.s='';hud.hidden=false;document.body.classList.add('playing');mouse.l=mouse.r=mouse.rp=false;touch.fire=false;for(const k in pressed)pressed[k]=false;UI.hud(1);cv.focus({preventScroll:true})}
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){Snd.wake();Snd.play('ui');acts[b.dataset.a]()}});
function onKey(k){
  if(k==='KeyM'){Snd.mute(meta.sound);if(inPlay())UI.toast(meta.sound?'Sound on':'Sound off');return}
  if(k==='Escape'){if(inPlay())showPause();else if(G.state==='pause')play();return}
  if(!inPlay()&&/^Digit\d$/.test(k)){const b=ui.querySelector(`[data-k="${k[5]}"]`);if(b)b.click()}
}
const tag=a=>a?'<i class="ar">Area</i>':'';
// everything there is to know about a weapon or ability, and what it combines with
function info(kind,id,own){
  const w=kind==='w',x=w?WP[id]:SK[id],L=PAIRS.filter(p=>p[w?0:1]===id&&(own===undefined||own.length||1));
  const s=w?[[x.d,'damage a hit'],[x.s,'hits a second'],[Math.round(x.d*x.s),'damage a second']]:[[x.d,x.d==='none'?'damage':/slam|next|50%/.test(x.d)?'':'damage'],[x.cd+' s','to return']];
  return`<div class="inf"><h3>${x.n} <small>${w?(x.k==='close'?'Close':'Ranged'):'Ability'}</small>${tag(x.area)}</h3><p>${x.t}</p><div class="st">${s.map(([a,b])=>`<span><b>${a}</b> ${b}</span>`).join('')}</div>${w?`<p><b>Special: ${x.sp}.</b> ${x.sd} damage, returns in ${x.cd} s.</p>`:''}
  ${L.length?`<div class="cmb"><b>Combines with</b>${L.map(p=>{const o=p[w?1:0],have=own&&own.includes(o);return`<div class="${have?'have':''}"><b>${w?SK[o].n:WP[o].n}${have?' (you have this)':''}: ${p[2]}.</b> ${p[3]}</div>`}).join('')}</div>`:''}</div>`}
const ctl=()=>touch.on?`<ul class="ctl"><li><b>Left thumb</b> move, gently to walk softly</li><li><b>Right thumb</b> aim and attack</li><li><b>Dash</b> dodges everything while you move</li><li><b>Special, 1, 2</b> your weapon's special and two abilities</li></ul>`
 :`<ul class="ctl"><li><kbd>W A S D</kbd> move</li><li><kbd>Mouse</kbd> aim, left button attacks</li><li><kbd>Right button</kbd> special</li><li><kbd>Space</kbd> dash, nothing can hit you mid-dash</li><li><kbd>E</kbd> <kbd>R</kbd> abilities</li><li><kbd>Q</kbd> stolen move</li><li><kbd>Esc</kbd> pause and see your build</li></ul>`;
let selC=meta.cls,selI=null;
const UI={
  title(){G.state='menu';G.room=null;Snd.realm='title';Snd.heat=0;run=null;
    screen('title',()=>`<h1>Fractured Realms</h1><p class="lede">A window kept out the longest night in the world. Tonight it broke, and you fell in.</p>
    <div class="col">${btn('New run',()=>UI.classes())}${btn(`Workshop <small>${meta.wax} wax to spend</small>`,()=>UI.shop(UI.title),{c:'sec'})}${btn('Try one realm',()=>UI.practice(),{c:'sec'})}${meta.mem.length?btn(`Memories <small>${meta.mem.length} of 4</small>`,()=>UI.memories(),{c:'sec'}):''}</div>${sets(UI.title)}
    ${meta.runs?`<p class="dim">Runs ${meta.runs}, windows mended ${meta.wins}</p>`:''}`,'a-key');ui.style.backgroundImage='linear-gradient(90deg,#08080bee,#08080b55 60%),linear-gradient(#0000 60%,#08080b),url(img/a-key.webp)'},
  memories(){screen('mid',()=>`<h2>Memories</h2>${meta.mem.map(id=>`<div class="card"><h3>${RL[id].n}</h3><p>${RL[id].st} ${RL[id].mem}</p></div>`).join('')}${btn('Back',UI.title,{c:'sec'})}`,'a-key')},
  practice(){screen('mid',()=>`<h2>Try one realm</h2><p>You play its three rooms, with a few upgrades already in hand. Wax you earn is yours to keep.</p><div class="g4">${['shadow','tilted','tiny','sound','boss'].map((id,i)=>btn(`<img src="img/a-${id==='boss'?'bosses':id}.webp" alt=""><span><b>${id==='boss'?'The Snuffer':RL[id].n}</b>${RL[id].like}</span>`,()=>{UI.classes(id)},{c:'pic',k:i+1})).join('')}</div>${btn('Back',UI.title,{c:'sec'})}`,'a-key')},
  classes(only){const draw=()=>screen('classes',()=>{const c=CL[selC],pr=pairOf(c.w,c.s);return`<h2>Who carries the lantern?</h2><div class="cl"><div class="ps">${Object.keys(CL).map((k,i)=>btn(`<img src="img/c-${k}.webp" alt=""><span>${CL[k].n}</span>`,()=>{selC=k;draw()},{c:'por',p:k===selC,k:i+1})).join('')}</div>
    <div class="det"><h3 class="big">${c.n}</h3><p>${c.d}</p><div class="st"><span><b>${c.hp+8*up('hp')}</b> light</span><span><b>${c.da+up('dash')}</b> ${c.da+up('dash')>1?'dashes':'dash'}</span><span><b>${Math.round(c.sp*100)+3*up('speed')}%</b> speed</span></div><p><b>${c.tr}.</b> ${c.tt}</p>
    <div class="two">${info('w',c.w,[c.s])}${info('s',c.s,[c.w])}</div>${pr?'':''}</div></div><div class="foot">${btn('Begin as '+c.n,()=>{meta.cls=selC;saveMeta();only?begin(only):meta.runs?begin():UI.intro()})}${btn('Back',UI.title,{c:'sec'})}</div>`},'shop');draw()},
  intro(){screen('mid',()=>`<h2>The window breaks</h2>${INTRO.map(l=>`<p class="say">${l[0]?`<b>${l[0]}:</b> `:''}${l[1]}</p>`).join('')}${btn('Fall in',()=>begin(),{k:1})}`,'a-key')},
  enter(id){const r=RL[id],boss=id==='boss';Snd.realm=id;Snd.heat=0;
    const pool=(boss?shuffle(['flare','snuff','candle','tilt','anvil','float','boot','crumb','ants','toll','hush','feedback']):['shadow','tilted','tiny','sound'].includes(id)?Object.keys(SK).filter(k=>SK[k].r===id):[]).filter(k=>k!==run.E).slice(0,3);let s=pool.find(k=>pairOf(run.w,k))||pool[0];
    const draw=()=>screen('enter',()=>`<p class="dim">Realm ${run.idx+1} of ${run.order.length}</p><h2 style="color:${r.acc}">${r.n} <small>${r.like}</small></h2><p class="say">${boss?BOSS1.map(l=>`<b>${l[0]}:</b> ${l[1]}`).join('<br>'):r.st}</p>
     <div class="two"><div class="inf"><h3>How it works</h3><p><b>${boss?'Put out the Snuffer before it puts you out.':r.goal}</b></p><ul>${(boss?['Red circles and lines show where it will strike. Be elsewhere, or dash through.','It snuffs braziers. Touch them to light them again.','At half health it turns the tower over. Everything slides the way the arrow points.']:r.how).map(h=>`<li>${h}</li>`).join('')}<li>Hit an enemy until it cracks and glows, then dash through it. It shatters and you steal its move.</li></ul>${!run.idx||run.only?ctl():''}</div>
     <div><h3>Choose an ability for this realm</h3><p class="dim">${boss?'The tower lends you one from any pane.':`You leave with only one: this, or your ${SK[run.E].n}.`}</p><div class="chs">${pool.map((k,i)=>{const p=pairOf(run.w,k);return btn(`<b>${SK[k].n}</b>${tag(SK[k].area)}${p?`<em>${p[2]} with ${WP[run.w].n}</em>`:''}`,()=>{s=k;draw()},{c:'ch',p:k===s,k:i+1})}).join('')}</div>${info('s',s,[run.w])}</div></div><div class="foot">${btn('Step inside',()=>{run.R=s;makeRoom(id,0);play()})}</div>`,boss?'a-bosses':'a-'+id);draw()},
  after(){const R=G.room;G.state='menu';if(R.kind==='boss')return UI.win();UI.boon(()=>{if(R.n<2){makeRoom(R.id,R.n+1);play()}else UI.memory(R.id)})},
  boon(next){let L=offer();const draw=()=>screen('mid boon',()=>`<h2>Choose an upgrade</h2><div class="g3">${L.map((k,i)=>{const b=BO[k],f=FAM[b[0]],n=Object.keys(run.b).filter(q=>BO[q][0]===b[0]).length;return btn(`<i style="background:${f[1]}">${f[0]}</i><b>${b[1]}</b><span>${b[2]}</span>${f[2]?`<small>${n} of 3 ${f[0]} upgrades. ${n===2?'This one completes it':'At three'}: ${f[2]}</small>`:b[0]==='curse'?'<small>Strong, with a price.</small>':''}`,()=>{take(k);next()},{c:'bo',k:i+1})}).join('')}</div><div class="foot">${run.rr>0?btn(`Look again <small>${run.rr} left</small>`,()=>{run.rr--;L=offer();draw()},{c:'sec'}):''}</div>`,'a-'+G.room.id);draw()},
  memory(id){if(!meta.mem.includes(id))meta.mem.push(id);saveMeta();heal(28);Snd.play('mend');
    screen('mid',()=>`<h2>${RL[id].n} is mended</h2><p>A memory comes loose from the lead. It isn't yours.</p><p class="say"><b>Tallow:</b> ${RL[id].mem}</p>${btn(run.only?'Finish':'Go on',()=>run.only?UI.done():UI.keep(),{k:1})}`,'a-'+id)},
  keep(){let s=pairOf(run.w,run.R)?run.R:run.E;const draw=()=>screen('mid',()=>`<h2>Take one ability with you</h2><p>The other stays in the glass.</p><div class="two">${[run.E,run.R].map((k,i)=>`<div class="pickc ${k===s?'sel':''}">${info('s',k,[run.w])}${btn('Take '+SK[k].n,()=>{run.E=k;run.R=null;UI.weapon()},{k:i+1})}</div>`).join('')}</div>`,'a-'+G.room.id);draw()},
  weapon(){const L=[run.w,...shuffle(Object.keys(WP).filter(k=>k!==run.w)).sort((a,b)=>(pairOf(b,run.E)?1:0)-(pairOf(a,run.E)?1:0)).slice(0,1),...shuffle(Object.keys(WP).filter(k=>k!==run.w&&!pairOf(k,run.E))).slice(0,1)];
    screen('mid wide',()=>`<h2>Two weapons lie in the broken glass</h2><p>Your words and upgrades move to whatever you carry.</p><div class="g3">${L.map((k,i)=>`<div class="pickc"><img class="wi" src="img/w-${k}.webp" alt="">${info('w',k,[run.E])}${btn(i?'Take '+WP[k].n:'Keep '+WP[k].n,()=>{run.w=k;P.heat=P.hot=P.ch=0;UI.next()},{c:i?'sec':'go',k:i+1})}</div>`).join('')}</div>`,'a-'+G.room.id)},
  next(){run.idx++;run.realmN=run.idx;const left=['tilted','tiny','sound'].filter(r=>!run.done.includes(r));const go=id=>{run.done.push(id);UI.enter(id)};
    if(!left.length)return go('boss');if(left.length===1)return go(left[0]);
    screen('mid',()=>`<h2>Which pane next?</h2><p>Monsters grow stronger with each one you mend.</p><div class="g3">${left.map((id,i)=>btn(`<img src="img/a-${id}.webp" alt=""><span><b>${RL[id].n}</b>${RL[id].like}. ${RL[id].goal}</span>`,()=>go(id),{c:'pic',k:i+1})).join('')}</div>`,'a-key')},
  bank(){const w=Math.round(run.wax);meta.wax+=w;run.wax=0;meta.runs++;saveMeta();return w},
  death(){const room=G.room,w=UI.bank();G.state='menu';Snd.heat=0;Snd.realm='title';screen('mid',()=>`<h2>The lantern goes out</h2><p class="say">${pick(DIES.slice(1))}</p><div class="st"><span><b>${RL[room.id].n}</b> room ${room.n+1}</span><span><b>${run.kills}</b> shattered</span><span><b>${w}</b> wax kept</span></div><p>Spend wax in the workshop and the next one of you starts stronger.</p><div class="foot">${btn(`Workshop <small>${meta.wax} wax</small>`,()=>UI.shop(UI.title),{k:1})}${btn('Go again',()=>UI.classes(run.only),{c:'sec',k:2})}${btn('Title',UI.title,{c:'sec'})}</div>`,'a-'+(room.id==='boss'?'bosses':room.id))},
  done(){const w=UI.bank();screen('mid',()=>`<h2>${G.room.id==='boss'?'The Snuffer is out':'Realm cleared'}</h2><div class="st"><span><b>${run.kills}</b> shattered</span><span><b>${w}</b> wax kept</span></div><div class="foot">${btn('Workshop',()=>UI.shop(UI.title),{k:1})}${btn('Title',UI.title,{c:'sec'})}</div>`,'a-key')},
  win(){if(run.only)return UI.done();run.wax+=40;meta.wins++;const w=UI.bank();Snd.realm='title';Snd.heat=0;Snd.play('mend');screen('mid',()=>`<h2>The Snuffer is out</h2>${BOSS1W.map(l=>`<p class="say"><b>${l[0]}:</b> ${l[1]}</p>`).join('')}<div class="st"><span><b>${run.kills}</b> shattered</span><span><b>${w}</b> wax kept</span><span><b>${floor(run.t/60)}:${String(floor(run.t%60)).padStart(2,'0')}</b> time</span></div><p>Below the tower there are more panes, and they are still broken.</p><div class="foot">${btn('Workshop',()=>UI.shop(UI.title),{k:1})}${btn('Title',UI.title,{c:'sec'})}</div>`,'a-bosses')},
  shop(back){const draw=()=>screen('shop',()=>`<h2>Isaude's workshop</h2><p>Everything here lasts for good. <b class="wx">${meta.wax} wax</b></p><div class="sh">${Object.entries(META).map(([k,m])=>{const l=up(k),full=l>=m[2],c=upCost(k);return`<div class="it"><div><b>${m[0]}</b><span>${m[1]}</span><span class="pip">Level ${l} of ${m[2]}</span></div>${full?'<em>Full</em>':btn(c+' wax',()=>{if(meta.wax<c)return;meta.wax-=c;meta.up[k]=l+1;saveMeta();Snd.play('power');draw()},{c:meta.wax>=c?'go':'go no'})}</div>`}).join('')}</div><div class="foot">${btn('New run',()=>UI.classes())}${btn('Back',back,{c:'sec'})}</div>`,'shop');draw();ui.style.backgroundImage='linear-gradient(#08080b88,#08080bee 70%),url(img/shop.webp)'},
  toast(a,b=''){const t=$('#toast');t.innerHTML=`<b>${a}</b>${b?`<span>${b}</span>`:''}`;t.className='on';clearTimeout(UI.tt);UI.tt=setTimeout(()=>t.className='',1900+b.length*38)},
  room(){const R=G.room;if(!R.t)$('#toast').className='';$('#goal').innerHTML=`<b>${RL[R.id].n}</b><span>${R.kind==='boxes'?(n=>n+(n===1?' music box left':' music boxes left'))(R.boxes.filter(b=>b.on).length):R.kind==='cross'?'Reach the way out, far right':R.kind==='guard'||R.kind==='boss'?'':'Room '+(R.n+1)+' of 3'}</span>`;$('#boss').hidden=!UI.bo||UI.bo.dead||!G.en.includes(UI.bo)},
  bossBar(e){UI.bo=e;$('#boss').innerHTML=`<b>${e.name}</b><div class="bar"><i></i></div>`},
  steal(){UI.hud(1)},
  hud(full){if(!run)return;const S=(k,key,n,cls='')=>`<div class="sl ${cls}" data-s="${k}"><i></i><kbd>${key}</kbd><span>${n}</span></div>`;
    if(full){$('#slots').innerHTML=S('sp',touch.on?'':'RMB',WP[run.w].sp)+S('E','E',SK[run.E].n,pairOf(run.w,run.E)?'pr':'')+(run.R?S('R','R',SK[run.R].n,pairOf(run.w,run.R)?'pr':''):'')+(run.steal&&run.steal.n>0?S('Q','Q',STEAL[run.steal.k]+' ×'+run.steal.n,'st'):'');
      $('#words').innerHTML=run.words.map(w=>`<b style="color:${WORDS[w].c}">${w[0]+w.slice(1).toLowerCase()}</b>`).join(' ')+` <span>${WP[run.w].n}</span>`;UI.sn=run.steal?.n;
      for(const[k,s]of[['E','E'],['R','R']]){const b=$('#t'+k);b.textContent=run[s]?SK[run[s]].n:'';b.hidden=!run[s]}$('#tS').textContent=WP[run.w].sp;return}
    if(run.steal&&run.steal.n!==UI.sn)UI.hud(1);
    $('#hp i').style.width=100*P.hp/P.mh+'%';$('#hp span').textContent=Math.ceil(P.hp)+' / '+Math.round(P.mh);$('#fl i').style.width=P.flow+'%';$('#fl span').textContent=rank()?RANKS[rank()]:'Flow';$('#fl').dataset.r=rank();
    const d=$('#dash');if(d.childElementCount!==P.md)d.innerHTML='<i></i>'.repeat(P.md);[...d.children].forEach((c,i)=>c.className=i<P.dash?'on':'');
    $('#wax').textContent=Math.round(run.wax)+' wax';
    const cd=(k,v)=>{const e=$(`#slots [data-s="${k}"] i`);if(e)e.style.height=100*v+'%';const t=$('#t'+(k==='sp'?'S':k));if(t)t.classList.toggle('cd',v>.02)};
    cd('sp',max(0,P.spc)/WP[run.w].cd);for(const s of['E','R'])if(run[s])cd(s,(P.cool[run[s]]||0)/SK[run[s]].cd);
    $('#tQ').hidden=!(run.steal&&run.steal.n>0);$('#tF').hidden=!G.dr.some(i=>i.near);
    if(UI.bo&&!UI.bo.dead){$('#boss').hidden=!G.en.includes(UI.bo);$('#boss i').style.width=100*max(0,UI.bo.hp/UI.bo.mh)+'%'}else $('#boss').hidden=true;
    if(!meta.seen.crk&&G.en.some(e=>e.crk>0&&!e.dead)){meta.seen.crk=1;saveMeta();UI.toast('It is cracked',(touch.on?'Press Dash':'Press Space')+' toward it to dash through, shatter it and steal its move.')}
    if(!meta.seen.q&&run.steal){meta.seen.q=1;saveMeta();later(3.5,()=>UI.toast('You stole its move',(touch.on?'Tap Steal':'Press Q')+' to use it against them.'))}}
};
const sets=back=>`<div class="sets">${[['sound','Sound'],['shake','Screen shake'],['gentle','Gentle mode: half damage']].map(([k,n])=>btn(`<i></i>${n}`,()=>{if(k==='sound')Snd.mute(meta.sound);else{meta[k]=!meta[k];saveMeta()}back()},{c:'tog',p:!!meta[k]})).join('')}</div>`;
function showPause(){if(!inPlay()||P.hp<=0)return;G.state='pause';selI=selI||['w',run.w];if(selI[0]==='w')selI=['w',run.w];else if(selI[1]!==run.E&&selI[1]!==run.R)selI=['w',run.w];
  const draw=()=>screen('pause',()=>`<h2>Paused</h2><div class="two"><div><h3>Your build</h3><p class="dim">Pick one to see what it does and what it combines with.</p><div class="chs">${[['w',run.w],['s',run.E],...(run.R?[['s',run.R]]:[])].map(x=>btn(`<b>${(x[0]==='w'?WP:SK)[x[1]].n}</b><em>${x[0]==='w'?'Weapon':x[1]===run.E?'Carried ability':'This realm'}</em>`,()=>{selI=x;draw()},{c:'ch',p:selI[1]===x[1]})).join('')}</div>
   ${run.words.length?`<p>${run.words.map(w=>`<b style="color:${WORDS[w].c}">${w[0]+w.slice(1).toLowerCase()}</b> ${WORDS[w].d}`).join('<br>')}</p>`:''}${COMB.filter(c=>c[0].every(x=>run.words.includes(x))).map(c=>`<p><b>${c[1]}.</b> ${c[2]}</p>`).join('')}
   ${Object.keys(run.b).length?`<ul class="bl">${Object.keys(run.b).map(k=>`<li><i style="background:${FAM[BO[k][0]][1]}"></i><span><b>${BO[k][1]}</b>${run.b[k]>1?' ×'+run.b[k]:''} ${BO[k][2]}</span></li>`).join('')}</ul>`:'<p class="dim">Upgrades you choose after each room are listed here.</p>'}</div>
   <div>${info(selI[0],selI[1],[run.w,run.E,run.R])}<div class="inf"><h3>${RL[G.room.id].n}</h3><ul>${(RL[G.room.id].how||[]).map(h=>`<li>${h}</li>`).join('')}</ul>${ctl()}</div></div></div>${sets(draw)}<div class="foot">${btn('Resume',play)}${btn('End run and keep wax',()=>{UI.bank();UI.title()},{c:'sec'})}</div>`);draw()}
function offer(){const own=f=>Object.keys(run.b).filter(k=>BO[k][0]===f).length,L=[];let g=0;
  while(L.length<3&&g++<200){const ks=Object.keys(BO).filter(k=>!L.includes(k)&&(BO[k][0]==='plain'||!run.b[k])&&!L.some(q=>BO[q][0]===BO[k][0]));const w=ks.map(k=>{const f=BO[k][0];return f==='curse'?.35:f==='plain'?(k==='p1'?(P.hp<P.mh*.5?1.6:.2):.5):1+own(f)*.9});let r=rnd(w.reduce((a,b)=>a+b,0));const i=w.findIndex(x=>(r-=x)<0);if(i>=0)L.push(ks[i])}return L}
function take(k){const b0=aw(BO[k][0]);if(k==='p1')heal(35);else run.b[k]=(run.b[k]||0)+1;Snd.play('power');
  if(k==='l2'){P.mh+=25;P.hp+=25}if(k==='f4'){P.md++;P.dash=P.md}if(k==='c2'){P.md+=2;P.mh=Math.ceil(P.mh/2);P.hp=min(P.hp,P.mh)}
  const f=FAM[BO[k][0]];if(f[2]&&!b0&&aw(BO[k][0]))setTimeout(()=>UI.toast(f[0]+' awakens',f[2]),500)}
function begin(only){
  const c=CL[selC];run={cls:selC,w:c.w,E:c.s,R:null,b:{},words:[],steal:null,wax:0,kills:0,idx:0,realmN:0,done:[],order:only?[only]:['shadow',1,1,1,'boss'],rr:up('reroll'),t:0,only};
  const mh=c.hp+8*up('hp'),md=c.da+up('dash');
  P={x:0,y:0,vx:0,vy:0,a:0,hp:mh,mh,flow:0,fd:9,dt:0,dx:0,dy:0,slip:0,dash:md,md,dtc:0,inv:0,parry:0,spc:0,fb:0,fbA:0,fl:0,kx:0,ky:0,st:0,sw:0,sf:1,snuff:0,snuffHit:0,hush:0,crits:0,pat:0,still:0,still2:0,twin:0,ax:0,tx:0,pyreT:0,heat:0,hot:0,th:0,cool:{},hist:[],view:330,perf:0,ink:null,lun:0,lh:new Set,t:0,stp:0,acd:0,ch:0,web:0,root:0,dim:0};
  if(up('word'))run.words.push(pick(Object.keys(WORDS)));
  if(only){const n=only==='boss'?7:2;run.realmN=only==='shadow'?0:only==='boss'?3:1;for(let i=0;i<n;i++){const k=offer().find(k=>!/^[cp]/.test(k));k&&take(k)}P.hp=P.mh;if(only==='boss')run.words.push(pick(Object.keys(WORDS)))}
  else run.done.push('shadow');UI.enter(only||'shadow')}

// ---------- mouse and touch ----------
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
cv.addEventListener('mousedown',e=>{Snd.wake();touch.on&&setTouch(false);if(e.button===0)mouse.l=true;if(e.button===2){mouse.r=true;mouse.rp=true}e.preventDefault()});
addEventListener('mouseup',e=>{if(e.button===0)mouse.l=false;if(e.button===2)mouse.r=false});
function setTouch(v){if(touch.on===v)return;touch.on=v;document.body.classList.toggle('touch',v);if(run&&inPlay())UI.hud(1)}
if(matchMedia('(pointer:coarse)').matches)setTouch(true);
const stick={};
cv.addEventListener('touchstart',e=>{setTouch(true);Snd.wake();for(const t of e.changedTouches){const L=t.clientX<innerWidth/2;const k=L?'m':'a';if(stick[k])continue;stick[k]={id:t.identifier,x:t.clientX,y:t.clientY};if(!L)touch.fire=true;nub(k,t)}e.preventDefault()},{passive:false});
cv.addEventListener('touchmove',e=>{for(const t of e.changedTouches)for(const k in stick)if(stick[k]&&stick[k].id===t.identifier){const dx=(t.clientX-stick[k].x)/52,dy=(t.clientY-stick[k].y)/52,l=max(1,hypot(dx,dy));touch[k+'x']=dx/l;touch[k+'y']=dy/l;nub(k,t)}e.preventDefault()},{passive:false});
const endT=e=>{for(const t of e.changedTouches)for(const k in stick)if(stick[k]&&stick[k].id===t.identifier){stick[k]=null;touch[k+'x']=touch[k+'y']=0;if(k==='a')touch.fire=false;$('#n'+k).hidden=true}};
cv.addEventListener('touchend',endT);cv.addEventListener('touchcancel',endT);
function nub(k){const n=$('#n'+k),s=stick[k];n.hidden=false;n.style.transform=`translate(${s.x-60}px,${s.y-60}px)`;n.firstElementChild.style.transform=`translate(${touch[k+'x']*38}px,${touch[k+'y']*38}px)`}
for(const[id,k]of[['tD','dash'],['tS','sp'],['tE','E'],['tR','R'],['tQ','Q'],['tF','F']])$('#'+id).addEventListener('pointerdown',e=>{touch[k]=1;e.preventDefault()});
$('#tP').addEventListener('click',()=>showPause());

// ---------- the loop: fixed steps so every screen plays at the same speed ----------
let last=0,acc=0,fr=0;
function frame(t){
  requestAnimationFrame(frame);const d=min(.1,(t-last)/1000||0);last=t;
  if(inPlay()){acc+=d;let n=0;while(acc>=1/60&&n++<5&&inPlay()){acc-=1/60;tick()}if(n>=5)acc=0;if(inPlay()){draw();if(!(fr++%3))UI.hud()}}
}
function tick(){run.t+=1/60;update(1/60);for(const k in pressed)pressed[k]=false;mouse.rp=false;touch.sp=touch.dash=touch.Q=touch.F=touch.E=touch.R=0}
loadArt(p=>{$('#load i').style.width=p*100+'%';if(p>=1&&!frame.on){frame.on=1;$('#load').remove();UI.title();requestAnimationFrame(frame)}});
