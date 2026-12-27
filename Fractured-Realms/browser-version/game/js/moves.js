'use strict';
// ---------- more moves for every weapon. Special out of a dash, and an ender: the special right after a full combo, for free ----------
// n name, t what it does, d damage shown, k how the body moves (see SW in models.js), l how long, lk how long before the next blow, h wind-up, mv you can walk
const MV={
 blade:{ds:['Lunge','Run them through, a long way ahead of you.',42],dx:{n:'Rising Wick',t:'An upward cut that throws everyone in front of you into the air.',d:38,k:'U',l:.36},en:{n:'Daylight',t:'Leap to where you aim and bring the blade down. Three waves of light roll out.',d:70,k:'O',l:.62,h:.26,lk:.4}},
 cutters:{ds:['Whirl by','A cut all the way round you that counts as from behind.',26],dx:{n:'Fan of Glass',t:'Throw seven shards in a fan. They go through everyone.',d:14,k:'D',l:.3},en:{n:'Shatter',t:'Seven cuts in half a second, then everything in front of you bursts.',d:105,k:'RlRlRlD',st:.06,l:.6,lk:.42,mv:1}},
 maul:{ds:['Falling Wall','Come out of the dash with the maul already on its way down.',62],dx:{n:'Shoulder',t:'Ram straight ahead. Whoever you hit flies across the room.',d:46,k:'T',l:.34},en:{n:'Aftershock',t:'The floor breaks open ahead of you, four times, further each time.',d:34,k:'O',l:.55,lk:.36}},
 spear:{ds:['Full Reach','The longest thrust you have.',44],dx:{n:'Vault',t:'Spring backwards and send three pens where you stood.',d:16,k:'T',l:.32},en:{n:'Full Stop',t:'Throw the spear through everyone in the line. It comes back to your hand.',d:85,k:'T',l:.45,lk:.3}},
 chain:{ds:['Low Swing','One wide swing, straight out of the dash.',28],dx:{n:'Reel In',t:'The chain catches everyone ahead of you and pulls them close.',d:14,k:'L',l:.36},en:{n:'Carousel',t:'Spin with the lantern for a second. You can walk while you do it.',d:77,k:'S',l:.95,lk:.8,mv:1,turns:3.2}},
 kiln:{ds:['Double Knock','Both fists at once, and a burst of fire.',38],dx:{n:'Meteor Knuckle',t:'Punch the floor. It burns where you hit it.',d:44,k:'D',l:.4},en:{n:'Open the Oven',t:'Hold out both hands and let the fire out.',d:84,k:'D',l:.55,lk:.4}},
 bow:{ds:['Loose Three','Three arrows at once.',24],dx:{n:'Tumble Shot',t:'Three quick arrows. The last one is always critical.',d:22,l:.3},en:{n:'Splinter',t:'After a perfect shot: nine arrows from one string.',d:20,l:.3}},
 needle:{ds:['Three at Once','Three needles in one throw.',9],dx:{n:'Pincushion',t:'Sixteen needles, in every direction.',d:8,l:.3},en:{n:'Stitch',t:'After ten needles in a row: a thread jumps through everyone who has one in them. The more they have, the more it hurts.',d:90,l:.3}},
 prism:{ds:null,dx:{n:'Flash',t:'A burst of white light stuns everyone close, and the lens is cold again.',d:22,l:.3},en:{n:'Overload',t:'When the lens is nearly too hot: let all of it out in five beams.',d:44,l:.5}},
 pipe:{ds:['Three Breaths','Three bubbles in one breath.',40],dx:{n:'Pop',t:'A bubble bursts round you and throws everyone off.',d:40,l:.3},en:{n:'Great Bubble',t:'After three shots: one enormous, slow bubble.',d:105,l:.4}},
 bell:{ds:['Three Rings','Three rings together.',14],dx:{n:'Clapper',t:'A short, hard ring that breaks every shot near you.',d:26,l:.3},en:{n:'Peal',t:'After four rings: three great rings, one after another.',d:24,l:.4}},
 moth:{ds:['Three Moths','Three moths in one go.',7],dx:{n:'Wing Dust',t:'A cloud of dust slows everyone near you. Four moths fly out of it.',d:10,l:.3},en:{n:'Swarm',t:'After ten moths: sixteen more, all at once.',d:9,l:.4}},
 staff:{ds:['Three Fires','Three fireballs side by side.',34],dx:{n:'Fire Step',t:'The path you dashed along burns.',d:28,l:.3},en:{n:'Wall of Fire',t:'After four shots: a wall of flame that rolls away from you.',d:24,l:.4}}
};
// ranged weapons earn the ender with this many shots in a row
const ENN={needle:10,pipe:3,bell:4,moth:10,staff:4};
const ahead=d=>[P.x+cos(P.a)*d,P.y+sin(P.a)*d],crack=(x,y,r)=>G.fx.push({k:'crack',x,y,r,s:rnd(99),t:1,m:1,c:'#0b0910'}),me3=o=>({x:P.x,y:P.y,a:P.a,m:1,...o}),push=v=>{P.kx+=cos(P.a)*v;P.ky+=sin(P.a)*v};
const DX={
  blade(){arc(me3(),122,2.5,38,{kn:70,po:2.2,c:'#ffcf8a'});const[x,y]=ahead(65);near(x,y,95,7).forEach(e=>{if(!e.big){e.float=max(e.float,1.1);e.air=1.1}});push(240)},
  cutters(){Snd.play('needle');for(let i=-3;i<4;i++)shot(P.x+cos(P.a)*20,P.y+sin(P.a)*20,P.a+i*.15,1000,{team:0,r:10,d:14,life:.5,k:'knife',c:'#a7ecff',pierce:1,po:.8,kn:80});push(-120)},
  maul(){Snd.play('heavy');G.fx.push({k:'thrust',x:P.x,y:P.y-34,a:P.a,r:210,t:.2,m:.2,c:'#b9a4ff',w:34});lineHit({...me3(),len:185,w:54,d:46,o:{w:1,kn:840,po:3}});push(560);shake(6)},
  spear(){Snd.play('swing');for(const q of[-.16,0,.16])shot(P.x+cos(P.a)*40,P.y+sin(P.a)*40,P.a+q,1050,{team:0,r:11,d:16,life:.6,pierce:1,k:'arrow',c:'#e3d3ff',po:.9,kn:120});push(-680);if(!VIS)P.inv=max(P.inv,.28)},
  chain(){Snd.play('dash');for(const e of G.en)if(!e.dead&&e.born<=0&&hypot(e.x-P.x,e.y-P.y)<360&&abs(angd(atan2(e.y-P.y,e.x-P.x),P.a))<.75){const d=hypot(e.x-P.x,e.y-P.y),a=atan2(P.y-e.y,P.x-e.x);G.fx.push({k:'chain',x:P.x,y:P.y,x2:e.x,y2:e.y,t:.3,m:.3,c:'#d9a94a'});hit(e,14,{w:1,po:1,kn:0});if(!e.big&&!e.dead){const v=max(0,d-80)*3.3;e.kx=cos(a)*v;e.ky=sin(a)*v;e.stun=max(e.stun,.6)}}},
  kiln(){const[x,y]=ahead(66);blast(x,y,128,44,0,{w:1,burn:1,kn:330,po:3,col:'#ff7a2e'});crack(x,y,110);for(let i=0;i<4;i++)fire(x+cos(i*1.57)*46,y+sin(i*1.57)*38,2.2);push(200)},
  bow(){for(let i=0;i<3;i++)later(i*.08,()=>{Snd.play('bow');shot(P.x+cos(P.a)*30,P.y+sin(P.a)*30,P.a,1150,{team:0,r:10,d:22,life:.8,pierce:1,k:'arrow',c:i===2?'#ffe9b0':'#9fe0ff',crit:i===2,po:1.2,kn:130});P.rec=1})},
  needle(){Snd.play('needle');for(let i=0;i<16;i++)shot(P.x,P.y,P.a+i*TAU/16,900,{team:0,r:7,d:8,life:.42,k:'needle',c:'#ff8fb8',po:.5,kn:60})},
  prism(){blast(P.x,P.y,172,22,0,{stun:.9,kn:190,po:1.5,col:'#dff8ff'});G.fx.push({k:'nova',x:P.x,y:P.y,r:200,t:.45,m:.45,c:'#dff8ff'});P.heat=0;P.hot=0},
  pipe(){blast(P.x,P.y,170,40,0,{w:1,burn:1,kn:640,po:3,col:'#ff8a3c'});if(!VIS)P.inv=max(P.inv,.4)},
  bell(){G.bl=G.bl.filter(b=>{const h=b.team&&hypot(b.x-P.x,b.y-P.y)<250;if(h)shards(b.x,b.y,3,['#ffd98a','#fff']);return!h});ring(P.x,P.y,240,800,26,{team:0,w:28,c:'#ffd98a',kn:460,wp:1});Snd.play('bell');noise(P.x,P.y,500)},
  moth(){blast(P.x,P.y,175,10,0,{kn:120,po:1,col:'#c9f2c0'});if(!VIS)near(P.x,P.y,175,20).forEach(e=>{e.cold=max(e.cold||0,5);e.coldT=3});for(let i=0;i<4;i++)shot(P.x,P.y,P.a+i*TAU/4,380,{team:0,r:8,d:9,life:3,home:1,k:'moth',c:'#c9f2c0',po:.5})},
  staff(){const x=P.x,y=P.y,dx=P.dx||0,dy=P.dy||0;for(let i=1;i<6;i++)fire(x-dx*i*38,y-dy*i*38,2.8);blast(x,y,125,28,0,{w:1,burn:1,kn:260,po:2,col:'#ff7a2e'})}
};
const EN={
  blade(){const d=min(250,max(90,hypot(aim.x-P.x,aim.y-P.y))),a=P.a,[x,y]=ahead(d-40);flyTo(x,y,.26,(X,Y)=>{const u=X+cos(a)*50,v=Y+sin(a)*50;blast(u,v,150,70,0,{w:1,kn:430,po:4.5,col:'#ffcf7a'});crack(u,v,140);shake(8);for(const q of[-.5,0,.5])shot(u,v,a+q,640,{team:0,r:28,d:18,life:.6,pierce:1,k:'wave',c:'#ffb05e'})})},
  cutters(){for(let i=0;i<7;i++)later(i*.06,()=>{if(P.hp<=0)return;arc(me3({a:P.a+(i%2?.2:-.2),flip:i%2}),122,2.7,9,{kn:20,po:.6,c:'#a7ecff'});Snd.play('swing')});later(.44,()=>{if(P.hp<=0)return;const[x,y]=ahead(62);blast(x,y,112,42,0,{w:1,kn:380,po:2.5,back:1,col:'#a7ecff'});shards(x,y-20,18,['#a7ecff','#fff','#5fc8e8'])})},
  maul(){const s=me3();for(let i=0;i<4;i++)later(.08+i*.12,()=>{const x=s.x+cos(s.a)*(110+i*112),y=s.y+sin(s.a)*(110+i*112);blast(x,y,104,34,0,{w:1,kn:340,po:2.6,col:'#b9a4ff'});crack(x,y,100);G.fx.push({k:'spike',x,y,h:100+rnd(40),s:rnd(9),t:.7,m:.7})})},
  spear(){Snd.play('heavy');shot(P.x+cos(P.a)*40,P.y+sin(P.a)*40,P.a,1350,{team:0,r:24,d:85,life:.75,pierce:1,k:'arrow',c:'#c9b4ff',po:4,kn:380});shake(5);push(-160)},
  chain(){for(let i=0;i<7;i++)later(i*.13,()=>{if(P.hp<=0)return;arc(me3({a:P.a+i}),188,7,11,{kn:100,po:.9,area:1,burn:1,c:'#ff9d4a'});Snd.play('swing')});later(.93,()=>P.hp>0&&blast(P.x,P.y,200,30,0,{w:1,burn:1,kn:460,po:2.5,col:'#ff9d4a'}))},
  kiln(){for(let i=0;i<6;i++)later(i*.07,()=>{if(P.hp<=0)return;const s=me3();arc(s,150+i*22,1,14,{burn:1,area:1,kn:120,po:.8,c:'#ff7a2e'});for(let q=0;q<4;q++)shot(s.x+cos(s.a)*30,s.y+sin(s.a)*30,s.a+rnd(-.42,.42),rnd(520,780),{team:0,r:15,d:0,w0:1,po:0,life:.3,pierce:1,k:'fire',c:'#ff7a2e'});if(i%2===0)Snd.hiss(.25,900,{v:.14})})},
  bow(){Snd.play('bow');Snd.play('crit');for(let i=-4;i<5;i++)shot(P.x+cos(P.a)*30,P.y+sin(P.a)*30,P.a+i*.1,1150,{team:0,r:10,d:20,life:.8,pierce:1,k:'arrow',c:'#ffe9b0',po:1.4,kn:160});push(-220);P.rec=1},
  needle(){const L=near(P.x,P.y,760,40).filter(e=>e.stk),T=L.length?L.slice(0,12):near(P.x,P.y,420,3);let x=P.x,y=P.y;Snd.play('finish');T.forEach((e,i)=>{const a=x,b=y;x=e.x;y=e.y;later(i*.05,()=>{G.fx.push({k:'arc',x:a,y:b-34,x2:e.x,y2:e.y-34,t:.35,m:.35,c:'#ff4d7d'});hit(e,18+9*min(8,e.stk||0),{w:1,po:1.8,kn:0,x:a,y:b});if(!e.dead)e.stun=max(e.stun,e.big?.2:.8)})})},
  prism(){for(let i=0;i<8;i++)later(i*.055,()=>{if(P.hp<=0)return;for(const q of[-.36,-.18,0,.18,.36]){const a=P.a+q,x=P.x+cos(a)*30,y=P.y+sin(a)*30;G.fx.push({k:'beam',x,y:y-34,x2:x+cos(a)*620,y2:y+sin(a)*620-34,t:.09,m:.09,c:['#ffd0d0','#fff3b0','#ffffff','#c4ffd8','#c9d4ff'][round(q/.18)+2],w:4});lineHit({x,y,a,len:620,w:16,d:5.5,o:{w:1,po:.5,kn:40}})}if(i%2===0)Snd.play('laser')});P.heat=max(0,P.heat-.6);P.hot=0;P.rec=1},
  pipe(){Snd.play('heavy');shot(P.x+cos(P.a)*50,P.y+sin(P.a)*50,P.a,300,{team:0,r:36,d:105,R:205,life:1.25,k:'bubble',c:'#ff8a3c',bn:1});push(-240);P.rec=1},
  bell(){for(let i=0;i<3;i++)later(i*.2,()=>{ring(P.x,P.y,420+i*130,720,24,{team:0,w:28,c:'#ffd98a',st:.6,kn:260,wp:1});Snd.play('bell')});noise(P.x,P.y,900)},
  moth(){Snd.play('power');for(let i=0;i<16;i++)shot(P.x,P.y,P.a+(i-7.5)*.2,460+rnd(-80,80),{team:0,r:8,d:9,life:2.6,home:1,k:'moth',c:'#c9f2c0',po:.6});P.rec=1},
  staff(){Snd.play('power');const c=cos(P.a+PI/2),s=sin(P.a+PI/2);for(let i=-4;i<5;i++)shot(P.x+cos(P.a)*40+c*i*34,P.y+sin(P.a)*40+s*i*34,P.a,430,{team:0,r:22,d:24,life:.95,pierce:1,k:'fire',c:'#ff7a2e',po:1.6,kn:200});P.rec=1}
};
// v: 0 the plain special, 1 out of a dash, 2 the ender
function special(v){const p=P,w=run.w,M=v===2?MV[w].en:v?MV[w].dx:null;noise(p.x,p.y,340);Net.act(['x',w,v]);(M?(v===2?EN:DX):WS)[w]();
  p.atk={sp:1,t:0,d:M?M.l:.32,h:9,hh:M&&M.h||.05,a:p.a,i:0,w,k:M&&M.k,st:M&&M.st,lk:M&&M.lk,mv:M&&M.mv,turns:M&&M.turns,big:v===2};p.trail=[];
  if(v===2&&!VIS){G.fx.push({k:'sigil',x:p.x,y:p.y,r:96,t:.5,m:.5,c:'#ffe2a0'});text(p.x,p.y-126,M.n,'#ffe2a0',21);Snd.play('power')}if(!VIS&&B('z3'))bolts(3,24*B('z3'))}
// the ender is ready for a moment
function endReady(t=.8){if(VIS)return;if(!(P.en>G.t)){Snd.play('tick');shards(P.x+cos(P.a)*24,P.y-34,7,['#ffe2a0','#fff'])}P.en=G.t+t}
