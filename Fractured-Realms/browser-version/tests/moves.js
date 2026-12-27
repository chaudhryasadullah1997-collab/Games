// node tests/moves.js [out.jpg] : fires every special (plain, out of a dash, ender) at dummies; checks each does damage; optional pictures
const {chromium}=require('playwright');(async()=>{const[out,only]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:460,height:360}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));p.on('console',m=>/error/i.test(m.type())&&errs.push(m.text().slice(0,900)));
await p.goto('http://localhost:8123/index.html');await p.waitForFunction(()=>!document.querySelector('#load'),null,{timeout:60000});
const r=await p.evaluate(([pic,only])=>{window.requestAnimationFrame=()=>0;Snd.play=Snd.tone=Snd.hiss=()=>{};meta.dif='easy';selC='lamplighter';start('tilted');makeRoom('tilted',0,777);if(!inPlay())play();const shots=[],log=[];
 const h=G.room.halls[1],q=floorNear(h.cx,h.cy,24);G.room.obs=[];hud.style.display='none';const base=spawn;window.MK=Object.keys(MO).find(k=>!MO[k].big&&!MO[k].shield&&!MO[k].fly);
 for(const w of Object.keys(MV).filter(w=>!only||only.split(',').includes(w)))for(const v of[0,1,2]){run.w=w;Object.assign(ME,{x:q.x,y:q.y,gz:gzo(q.x,q.y),hp:900,mh:900,atk:null,spc:0,heat:.7,dash:2,dt:0,dEnd:0,kx:0,ky:0,en:0});G.en=[];G.bl=[];G.rg=[];G.zn=[];G.tm=[];
  for(const[a,d]of[[0,95],[.35,150],[-.4,190],[0,300]]){const e=base(window.MK||'husk',q.x+d*Math.cos(a),q.y+d*Math.sin(a));const z=G.en[G.en.length-1];z.born=0;z.hp=z.mh=4000;z.sp=0;z.stk=3;z.stun=9}
  const aim1=()=>{[mouse.x,mouse.y]=proj(ME.x+200,ME.y,ME.gz+26)};aim1();
  const tk=()=>{if(!inPlay())play();aim1();tick()};if(v===1){pressed.Space=true;tk();for(let i=0;i<60&&ME.dt>0;i++)tk()}
  if(v===2)ME.en=G.t+1;if(v===1&&!(ME.dEnd>0))log.push(w+' no dEnd');mouse.rp=true;tk();mouse.rp=false;const nm=ME.atk&&ME.atk.k;
  for(let i=0;i<110;i++){tk();if(pic&&[7,16,30].includes(i)){G.cam.x=ME.x+90;G.cam.y=ME.y-20;G.cam.z=ME.gz;G.cam.s=1.25;const c=cam;cam=()=>{};draw();V3.render(0);shots.push(V3.el.toDataURL('image/jpeg',.8));cam=c}}
  log.push([w,v,'dmg',Math.round(G.en.reduce((s,e)=>s+4000-e.hp,0)),'hit',G.en.filter(e=>e.hp<4000).length,'spc',ME.spc.toFixed(1),isFinite(ME.x)?'':'NAN'].join(' '))}
 return{log,shots}},[!!out,only]);
console.log(r.log.join('\n'));console.log([...new Set(errs)].slice(0,5).join('\n')||'no errors');
if(out){await p.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(9,300px);background:#000">'+r.shots.map(s=>`<img width=300 src="${s}">`).join(''));await p.setViewportSize({width:2700,height:235*Math.ceil(r.shots.length/9)});await p.waitForTimeout(300);await p.screenshot({path:out,type:'jpeg',quality:80})}await b.close();process.exit(errs.length?1:0)})()
