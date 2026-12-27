'use strict';
// ---------- bosses: no two share a move ----------
// zone kinds: c circle, l line, a cone, o ring that is safe in the middle, b sweeping beam, h pool that stays, w sliding wall with a gap,
// f slab of floor, S everywhere the braziers do not reach, O circling stones, G pull towards a point
const idOf=p=>p===ME?Net.me:(Net.list().find(m=>m.P===p)||{}).id||Net.me;
const low=(e,k=.5)=>e.hp<e.mh*k, alive=(e,f)=>()=>{if(!e.dead)f()};
// play a boss's moves in a shuffled order, never the same one twice running
function next(e,L){if(!e.q||!e.q.length){e.q=shuffle(L);if(e.q[0]===e.lm&&L.length>1)e.q.push(e.q.shift())}const m=e.q.shift();e.lm=m;return m}
const someone=()=>pick(all())||ME;
const cone=(e,a,r,w,t,k=1,o={})=>haz({k:'a',x:e.x,y:e.y,a,r,w,t,d:dmgOf(e)*k,own:e,...o});
const hopTo=(e,x,y,m,h,f)=>{e.hop={x0:e.x,y0:e.y,x,y,t:0,m,h,f}};
const vanish=(e,t)=>{e.hidn=1;e.born=t;G.fx.push({k:'blast',x:e.x,y:e.y-60,r:170,t:.4,m:.4,c:'#55506a'})};
Object.assign(AI,{
  // Mother Soot: she lays, she vanishes, she crosses the dark
  soot(e,T,d){const I=G.room.ins;if(e.trail>0){e.trail-=1/60;go(e,T,e.sp*3.4,.4*sin(G.t*2));e.tk=(e.tk||0)+1;if(e.tk%11===0)haz({k:'h',x:e.x,y:e.y,r:46,t:.45,life:low(e)?5:3.6,d:8*e.dm,c:'#3b2f52'});return}
    go(e,T,e.sp,.6);if(e.cd>0)return;const m=next(e,['lay','swoop','trail','spit']);
    if(m==='lay'){e.cd=3;Snd.play('growl');wind(e,.6,()=>{const n=low(e)?4:3;for(let i=0;i<n;i++){const a=e.ph+i*TAU/n,x=clamp(e.x+cos(a)*230,I[0]+70,I[2]-70),y=clamp(e.y+sin(a)*190,I[1]+70,I[3]-70);haz({k:'c',x,y,r:62,t:2.4,d:dmgOf(e)*.7,end:'moth',cocoon:1})}},.8)}
    if(m==='swoop'){const n=low(e)?3:2;e.cd=n*1.15+1.4;vanish(e,n*1.15+.3);for(const l of G.room.lamps)if(Math.random()<.5)l.on=0;let v=0;for(let i=0;i<n;i++){later(.15+i*1.1,alive(e,()=>{const p=someone();v=!v;if(v)haz({k:'l',x:I[0],y:p.y,a:0,len:I[2]-I[0],w:64,t:.95,d:dmgOf(e)*1.2,c:'#8d7bc0',swoop:1});else haz({k:'l',x:p.x,y:I[1],a:PI/2,len:I[3]-I[1],w:64,t:.95,d:dmgOf(e)*1.2,c:'#8d7bc0',swoop:1});e.x=p.x;e.y=clamp(p.y-160,I[1]+80,I[3]-80)}))}}
    if(m==='trail'){e.cd=4;e.trail=2.3;Snd.play('growl')}
    if(m==='spit'){e.cd=2.6;wind(e,.6,()=>{for(let k=0;k<(low(e)?3:2);k++)later(k*.38,alive(e,()=>{burst(e.x,e.y-20,G.t,TAU,11,250,{d:8*e.dm,r:10,c:'#b7a2ff',curl:k%2?1.1:-1.1,life:3.4})}))},.7)}},
  // The Plumb Bob: a pendulum the size of the room
  bob(e,T,d){const I=G.room.ins;go(e,T,e.sp,d<200?1.4:.2);if(e.cd>0)return;const m=next(e,['swing','drop','tip','strings']);
    if(m==='swing'){e.cd=4.2;const L=Math.random()<.5,li=2.1;wind(e,.5,()=>{const f=(k)=>haz({k:'b',x:G.room.w/2,y:I[1]-60,a:k?.22:PI-.22,spin:(k?1:-1)*(PI-.44)/li,len:930,w:36,t:.8,life:li,d:dmgOf(e)*1.3,c:'#a98fe0',ball:1});f(L);if(low(e))later(li*.75,alive(e,()=>f(!L)))},.6)}
    if(m==='drop'){const n=low(e)?3:2;e.cd=n*1.6+1;let i=0;const one=alive(e,()=>{const p=someone(),z=haz({k:'c',x:p.x,y:p.y,r:118,t:1.15,d:dmgOf(e)*1.3,fol:idOf(p)});wind(e,.2,()=>{},.1);later(.72,alive(e,()=>hopTo(e,z.x,z.y,.42,460,()=>{ring(z.x,z.y,430,420,dmgOf(e)*.8,{c:'#a98fe0',w:20});if(++i<n)later(.25,one)})))});one()}
    if(m==='tip'){e.cd=3;tipSoon()}
    if(m==='strings'){e.cd=3;wind(e,.4,()=>{const p=someone(),k=low(e)?7:5;for(let i=0;i<k;i++)later(i*.16,alive(e,()=>haz({k:'l',x:p.x+(i-(k-1)/2)*105,y:I[1],a:PI/2,len:I[3]-I[1],w:22,t:.75,d:dmgOf(e),c:'#c9b4ff'})))},.7)}},
  // The Cat: hunts, hides, and rakes the floor
  cat(e,T,d){const I=G.room.ins;go(e,T,e.sp*(low(e)?1.35:1),d<230?1.5:.25);if(e.cd>0)return;const m=next(e,['paws','hide','claws','yarn']);
    if(m==='paws'){const n=low(e)?5:3;e.cd=n*.5+1.5;wind(e,.3,()=>{for(let i=0;i<n;i++)later(i*.46,alive(e,()=>{const p=someone();haz({k:'c',x:p.x+p.vx*.25,y:p.y+p.vy*.25,r:i===n-1?120:82,t:.62,d:dmgOf(e)*(i===n-1?1.4:.9),paw:1})}))},n*.46)}
    if(m==='hide'){e.cd=3.6;vanish(e,2.1);Snd.play('growl');later(.55,alive(e,()=>{const p=someone(),z=haz({k:'c',x:p.x,y:p.y,r:155,t:1.5,d:dmgOf(e)*1.7,fol:idOf(p),eyes:1});later(1.48,alive(e,()=>{e.x=z.x;e.y=z.y;e.born=0;e.hidn=0;e.s='rest';e.st=1.1;if(low(e))ring(z.x,z.y,380,430,dmgOf(e)*.7,{c:'#ffcf8a',w:18})}))}))}
    if(m==='claws'){e.cd=2.7;const n=low(e)?2:1;wind(e,.3,()=>{for(let k=0;k<n;k++)later(k*.75,alive(e,()=>{const p=someone(),a=k?PI*.75:PI/4;for(let i=-1;i<2;i++){const x=p.x-sin(a)*i*92-cos(a)*430,y=p.y+cos(a)*i*92-sin(a)*430;haz({k:'l',x,y,a,len:860,w:24,t:.72,d:dmgOf(e),c:'#ffe0b0'})}}))},.8)}
    if(m==='yarn'){e.cd=2.6;wind(e,.5,()=>{for(let i=0;i<(low(e)?3:2);i++)shot(e.x,e.y,e.face+(i-.5)*.5,360,{d:dmgOf(e),r:27,c:'#e0564a',bn:4,life:6,k:'yarn'})},.8)}},
  // The Metronome: the floor itself keeps time
  metronome(e,T,d){const I=G.room.ins;go(e,T,e.sp,1);if(low(e)&&!e.arm2){e.arm2=1;UI.toast('It quickens','Stay ahead of the arm.')}if(e.arm2&&!(e.n1>G.t)){e.n1=G.t+8.5;haz({k:'b',on:1,own:e,x:e.x,y:e.y,a:e.face+1.2,n:2,spin:1.05,len:430,w:17,t:1,life:6,d:dmgOf(e)*.9,c:'#ffd98a'})}
    if(e.cd>0)return;const m=next(e,['beat','beat','accent','count']);
    if(m==='beat'){const n=low(e)?6:4,q=low(e)?.62:.78,row=Math.random()<.4,c=row?6:10,w=(row?I[3]-I[1]:I[2]-I[0])/c;e.cd=n*q+1.3;wind(e,.3,()=>{for(let i=0;i<n;i++)later(i*q,alive(e,()=>{Snd.play('tick');for(let j=i%2;j<c;j+=2)haz(row?{k:'f',x:I[0],y:I[1]+j*w,w:I[2]-I[0],h:w,t:q*.95,d:dmgOf(e),mute:j>1}:{k:'f',x:I[0]+j*w,y:I[1],w,h:I[3]-I[1],t:q*.95,d:dmgOf(e),mute:j>1})}))},.3)}
    if(m==='accent'){e.cd=2.6;wind(e,.4,()=>{[0,.35,.7].forEach((t,i)=>later(t,alive(e,()=>ring(e.x,e.y,640,330+i*70,dmgOf(e)*.8,{c:'#e79aa8',w:15,open:.55,oa:atan2(T.y-e.y,T.x-e.x)+(i-1)*1.3}))))},.8)}
    if(m==='count'){e.cd=2.8;const p=someone();[1,2,3,4].forEach((_,i)=>later(i*.3,alive(e,()=>{Snd.play('tick');cone(e,atan2(p.y-e.y,p.x-e.x)+(i-1.5)*.62,470,.6,.7,.9)})));wind(e,1.3,()=>{},.5)}},
  // The Orrery: a small, angry solar system
  orrery(e,T,d){const I=G.room.ins;go(e,{x:G.room.w/2+cos(G.t*.3)*220,y:G.room.h/2+sin(G.t*.3)*130},e.sp);
    if(!(e.n1>G.t)){e.n1=G.t+10;haz({k:'O',on:1,own:e,x:e.x,y:e.y,a:0,n:low(e)?5:3,r:low(e)?255:205,w:30,spin:1.15,t:1,life:9.4,d:dmgOf(e)*.8,c:'#9db4ff'})}
    if(e.cd>0)return;const m=next(e,['eye','pull','rain','eclipse']);
    if(m==='eye'){e.cd=5;const s=Math.random()<.5?1:-1,a=e.face-s*.95;wind(e,1.1,()=>{},3);haz({k:'b',on:1,own:e,x:e.x,y:e.y,a,n:low(e)?2:1,spin:s*(low(e)?.85:.7),len:1500,w:17,t:1.1,life:2.9,d:dmgOf(e)*1.2,c:'#ffd6a0'})}
    if(m==='pull'){e.cd=4.4;wind(e,.3,()=>{},2.4);haz({k:'G',x:e.x,y:e.y,t:1.9,d:0});haz({k:'c',x:e.x,y:e.y,r:300,t:2.1,d:dmgOf(e)*1.6,own:e});if(low(e))later(2.2,alive(e,()=>haz({k:'o',x:e.x,y:e.y,r:215,R:1500,t:1.05,d:dmgOf(e)*1.2})))}
    if(m==='rain'){e.cd=3.8;const n=(low(e)?13:9)+3*(N()-1);for(let i=0;i<n;i++)later(i*.17,alive(e,()=>{const p=someone();haz({k:'c',x:clamp(p.x+rnd(-250,250),I[0]+40,I[2]-40),y:clamp(p.y+rnd(-190,190),I[1]+40,I[3]-40),r:78,t:.95,d:dmgOf(e),fall:1})}))}
    if(m==='eclipse'){e.cd=3.4;wind(e,.7,()=>{for(let k=0;k<4;k++)later(k*.28,alive(e,()=>burst(e.x,e.y,G.t*.8+k*.35,TAU,9,235,{d:8*e.dm,r:10,c:'#9db4ff',life:4})))},1)}},
  // The Snuffer: it is not after you, it is after the light
  snuffer(e,T,d){const I=G.room.ins,R=G.room;if(low(e)&&!R.tilty&&e.hp>0){R.tilty=1;G.gt=.6;UI.toast('The tower turns over','Everything slides the way the arrow points.')}
    go(e,T,e.sp,.5);if(e.cd>0)return;const m=next(e,['hat','walls','inhale','drip','hat']);
    if(m==='hat'){const n=low(e)?4:3;e.cd=n*1.15+1.1;let i=0;const one=alive(e,()=>{const on=R.lamps.filter(l=>l.on),p=someone(),L=i===n-1&&on.length?pick(on):null,z=haz({k:'c',x:L?L.x:p.x,y:L?L.y+20:p.y,r:130,t:.95,d:dmgOf(e)*1.25,fol:L?0:idOf(p),snuff:1});later(.5,alive(e,()=>hopTo(e,z.x,z.y,.44,380,()=>{e.s='rest';e.st=.35;if(++i<n)later(.12,one);else e.st=1.2})))});one()}
    if(m==='walls'){const n=low(e)?4:3;e.cd=n*1+2;wind(e,.6,()=>{for(let i=0;i<n;i++)later(i*1.05,alive(e,()=>{const ax=i%2,s=Math.random()<.5?1:-1,p=someone(),lo=I[ax?0:1],hi=I[ax?2:3];haz({k:'w',ax,p:s>0?I[ax?1:0]:I[ax?3:2],v:s*(ax?250:370),g:clamp((ax?p.x:p.y)+rnd(-260,260),lo+120,hi-120),gs:88,t:.85,life:9,d:dmgOf(e)*1.1})}))},1.4)}
    if(m==='inhale'){e.cd=5.2;const on=shuffle(R.lamps);on.forEach((l,i)=>{l.on=i<(low(e)?1:2)?1:0;l.lock=G.t+3.4});wind(e,3,()=>{},1.4);haz({k:'S',x:e.x,y:e.y,t:3,d:dmgOf(e)*2.4});UI.toast('It draws in the light','Stand beside a burning brazier.');Net.say('It draws in the light','Stand beside a burning brazier.');Snd.play('power')}
    if(m==='drip'){e.cd=2.6;wind(e,.4,()=>{for(let i=0;i<8;i++){const a=e.ph+i*TAU/8;for(let k=1;k<4;k++)later(k*.22,alive(e,()=>haz({k:'c',x:e.x+cos(a+k*.25)*k*135,y:e.y+sin(a+k*.25)*k*115,r:50,t:.7,d:dmgOf(e)*.85,col:'#ffb05e',end:'wax',mute:i})))}},.9)}},
  // The First Draft: she draws the fight as it happens
  draft(e,T,d){const I=G.room.ins,W=I[2]-I[0],H=I[3]-I[1];for(const[k,f]of[['c1',.66],['c2',.33]])if(!e[k]&&low(e,f)){e[k]=1;const n=k==='c1'?2:3,L=shuffle([0,1,2,3].slice(0,n+1)),c=someone();vanish(e,.5);const at=i=>({x:clamp(c.x+cos(L[i]*TAU/(n+1)+.6)*330,I[0]+90,I[2]-90),y:clamp(c.y+sin(L[i]*TAU/(n+1)+.6)*230,I[1]+90,I[3]-90)});Object.assign(e,at(0));for(let i=1;i<=n;i++){const q=at(i);spawn('copy',q.x,q.y,{fake:1,now:1,born:.5,cd:1+i*.4})}UI.toast('She draws herself again','Only the real one has a shadow.');Net.say('She draws herself again','Only the real one has a shadow.');e.cd=1.4;return}
    go(e,T,e.sp,d<260?1.9:.3);if(e.cd>0)return;const m=next(e,['strokes','erase','poem','underline']);
    if(m==='strokes'){const n=low(e)?5:3;e.cd=n*.42+1.7;wind(e,.3,()=>{for(let i=0;i<n;i++)later(i*.42,alive(e,()=>{const p=someone(),a=rnd(TAU),L=440;haz({k:'l',x:p.x-cos(a)*L/2,y:p.y-sin(a)*L/2,a,len:L,w:26,t:.7,d:dmgOf(e),end:'ink',keep:4.5,c:'#20191c',pen:1})}))},n*.42)}
    if(m==='erase'){e.cd=3.6;wind(e,.4,()=>{const f=(v,s)=>haz(v?{k:'f',x:I[0]+(s?W/2:0),y:I[1],w:W/2,h:H,t:1.35,d:dmgOf(e)*1.7,rub:1}:{k:'f',x:I[0],y:I[1]+(s?H/2:0),w:W,h:H/2,t:1.35,d:dmgOf(e)*1.7,rub:1});const v=Math.random()<.5,s=Math.random()<.5;f(v,s);later(1.15,alive(e,()=>f(v,!s)));if(low(e))later(2.3,alive(e,()=>f(!v,s)))},1.2)}
    if(m==='poem'){e.cd=3.2;wind(e,.5,()=>{for(let k=0;k<(low(e)?5:3);k++)later(k*.42,alive(e,()=>burst(e.x,e.y-20,e.ph+k*1.1,TAU,20,215,{d:9*e.dm,r:9,c:'#e6d7a8',gap:4,life:5,k:'letter'})))},1)}
    if(m==='underline'){e.cd=2.6;const a=atan2(T.y-e.y,T.x-e.x);haz({k:'l',x:e.x,y:e.y,a,len:620,w:34,t:.6,d:0,warn:1,own:e});wind(e,.6,()=>{lunge(e,a,1250,.48,dmgOf(e)*1.2);haz({k:'l',x:e.x,y:e.y,a,len:560,w:20,t:.5,d:dmgOf(e)*.6,end:'ink',keep:4,c:'#20191c',pen:1});if(low(e))later(.6,alive(e,()=>cone(e,atan2(T.y-e.y,T.x-e.x),260,2.4,.4)))},.8)}},
  copy(e,T,d){go(e,T,e.sp,d<240?1.7:.4);if(e.cd<=0){e.cd=2.6;wind(e,.6,()=>fan(e,3,.5,270),.6)}},
  // The One Who Broke It: fights the way you do
  broke(e,T,d){const I=G.room.ins,twice=f=>{f(1);if(low(e))later(1,alive(e,()=>f(.6)))};
    if(low(e)&&!e.c1){e.c1=1;UI.toast('The moment catches up','Everything it does now happens twice.');Net.say('The moment catches up','Everything it does now happens twice.')}
    if(e.fl>0&&e.n1<G.t&&Math.random()<.55){e.n1=G.t+(low(e)?1.6:2.3);const a=atan2(e.y-T.y,e.x-T.x)+(Math.random()<.5?1:-1)*1.25;e.lg={vx:cos(a)*1000,vy:sin(a)*1000,t:.2,d:0,hit:1};e.dodge=G.t+.22;Snd.play('dash',pan(e.x));e.cd=min(e.cd,.25);return}
    go(e,T,e.sp,d<220?1.6*sign(sin(G.t*.8)):.2);if(e.cd>0)return;const m=next(e,['combo','cracks','glass','hammer','combo']);
    if(m==='combo'){const n=low(e)?4:3;e.cd=n*.52+1.1;for(let i=0;i<n;i++)later(i*.52,alive(e,()=>{const p=target(e),a=atan2(p.y-e.y,p.x-e.x),D=min(260,max(0,hypot(p.x-e.x,p.y-e.y)-110));e.face=a;e.sw=G.t;lunge(e,a,D/.16,.16,0);e.lg.hit=1;later(.15,alive(e,()=>{const x=e.x,y=e.y;twice(k=>haz({k:'a',x,y,a,r:i===n-1?235:185,w:i===n-1?2.6:1.9,t:.3,d:dmgOf(e)*(i===n-1?1.4:1)*k,c:'#ff8a7a'}))}))}));wind(e,n*.52,()=>{},.7);e.s='go'}
    if(m==='cracks'){e.cd=3;wind(e,.5,()=>{const ox=rnd(-120,120),oy=rnd(-80,80),tl=rnd(-.12,.12);twice(k=>{for(let i=0;i<5;i++)haz({k:'l',x:I[0]+(i+.5)*(I[2]-I[0])/5+ox*k,y:I[1]-20,a:PI/2+tl,len:I[3]-I[1]+40,w:25,t:1.05,d:dmgOf(e)*k,c:'#cfe3ff',mute:i});for(let i=0;i<3;i++)haz({k:'l',x:I[0]-20,y:I[1]+(i+.5)*(I[3]-I[1])/3+oy*k,a:tl,len:I[2]-I[0]+40,w:25,t:1.05,d:dmgOf(e)*k,c:'#cfe3ff',mute:1})})},1)}
    if(m==='glass'){e.cd=2.8;wind(e,.35,()=>{twice(k=>{for(let j=0;j<3;j++)later(j*.24,alive(e,()=>{const p=target(e);burst(e.x,e.y-20,atan2(p.y-e.y,p.x-e.x),.9+j*.35,5+j*2,430-j*50,{d:10*e.dm*k,r:9,c:'#ff9a8a',life:3})}))})},.8)}
    if(m==='hammer'){e.cd=3;const p=target(e),z=haz({k:'c',x:p.x,y:p.y,r:165,t:1,d:dmgOf(e)*1.7,fol:idOf(p)});later(.55,alive(e,()=>hopTo(e,z.x,z.y,.43,320,()=>{const x=e.x,y=e.y;e.s='rest';e.st=.9;shake(12);twice(k=>ring(x,y,620,430,dmgOf(e)*k,{c:'#ff8a7a',w:20}))})))}}
});
