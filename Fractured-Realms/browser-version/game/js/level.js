'use strict';
// ---------- a level is a grid of floor cells at different heights. Halls hang over a drop, joined by stairs and bridges ----------
const C=80,LV=90,VOID=0,FLOOR=1,WALL=2,RAIL=8,STEP=30; // STEP is the highest edge anyone can walk up
const DIR=[[1,0],[0,-1],[0,1],[-1,0]];
const at=(x,y)=>{const g=G.room.g,i=floor(x/C),j=floor(y/C);return i<0||j<0||i>=g.w||j>=g.h?-1:j*g.w+i};
function zIn(g,c,x,y){const r=g.rs[c];if(!r)return g.z[c];const fx=clamp(x/C-c%g.w),fy=clamp(y/C-floor(c/g.w)),rx=g.rx[c],ry=g.ry[c];return g.z[c]+r*(rx?(rx>0?fx:1-fx):ry>0?fy:1-fy)}
// height of the floor, or null where there is none
function gz(x,y){const c=at(x,y),g=G.room.g;return c<0||g.k[c]!==FLOOR?null:zIn(g,c,x,y)}
const gzo=(x,y,d=0)=>gz(x,y)??d;

function build(id,n,arena){
  const ri=(a,b)=>floor(rnd(a,b+1)),H=[],cor=[],M=4+n;
  const hit_=(a,b,m)=>a.i-m<b.i+b.w&&a.i+a.w+m>b.i&&a.j-m<b.j+b.h&&a.j+a.h+m>b.j;
  const put=(s,f,dirs,up)=>{for(let t=0;t<60;t++){const d=dirs[t%dirs.length],st=up??pick([-1,0,1,1]),gap=max(4,abs(st)*2+2),[dx,dy]=DIR[d],q={...s,z:f.z+st*LV};
      if(dx){q.i=dx>0?f.i+f.w+gap:f.i-gap-s.w;q.j=f.j+floor((f.h-s.h)/2)+ri(-3,3)}else{q.j=dy>0?f.j+f.h+gap:f.j-gap-s.h;q.i=f.i+floor((f.w-s.w)/2)+ri(-4,4)}
      if(H.some(o=>hit_(o,q,o===f?3:4)))continue;const lo=dx?max(f.j,q.j):max(f.i,q.i),hi=dx?min(f.j+f.h,q.j+q.h):min(f.i+f.w,q.i+q.w);if(hi-lo<5)continue;
      const c={a:lo+floor((hi-lo)/2)-1,d,gap,st,f,q};if(cor.some(o=>{const b=box(o);return hit_(b,q,1)})||H.some(o=>o!==f&&hit_(o,box(c),1)))continue;cor.push(c);H.push(q);(f.cn=f.cn||[]).push(c);q.cn=[c];return q}return null};
  const box=c=>{const[dx,dy]=DIR[c.d],s=dx?(dx>0?c.f.i+c.f.w:c.q.i+c.q.w):(dy>0?c.f.j+c.f.h:c.q.j+c.q.h);return dx?{i:s,j:c.a,w:c.gap,h:3}:{i:c.a,j:s,w:3,h:c.gap}};
  let f={i:0,j:0,w:9,h:8,z:0,kind:'land'};H.push(f);
  if(arena){f=put({w:21,h:12,kind:'arena'},f,arena===2?[1]:[1,0],arena===2?3:1)}
  else{let last=-1;for(let m=0;m<M;m++){const e=id==='space'?[0,1]:last===2?[0]:last===1?[1,0]:[0,1,2],q=put({w:ri(17,22),h:ri(13,16),kind:'fight',m},f,shuffle(e));if(!q)break;last=q.cn[0].d;f=q}
    const F=H.filter(h=>h.kind==='fight');for(const h of shuffle(F.slice(0,-1)).slice(0,1+n))put({w:8,h:7,kind:'side'},h,shuffle([0,1,2,3]))}
  f.end=1;const pad=5,i0=min(...H.map(h=>h.i))-pad,j0=min(...H.map(h=>h.j))-pad-3,W=max(...H.map(h=>h.i+h.w))+pad-i0,T=max(...H.map(h=>h.j+h.h))+pad-j0;
  const N_=W*T,g={w:W,h:T,k:new Uint8Array(N_),z:new Float32Array(N_),rx:new Int8Array(N_),ry:new Int8Array(N_),rs:new Float32Array(N_),out:new Uint8Array(N_)};
  for(const h of H){h.i-=i0;h.j-=j0}for(const c of cor)c.a-=DIR[c.d][0]?j0:i0;
  const set=(i,j,k,z=0,rx=0,ry=0,rs=0)=>{if(i<0||j<0||i>=W||j>=T)return;const c=j*W+i;g.k[c]=k;g.z[c]=z;g.rx[c]=rx;g.ry[c]=ry;g.rs[c]=rs},kAt=(i,j)=>g.k[j*W+i];
  const fill=(i,j,w,h,k,z)=>{for(let y=j;y<j+h;y++)for(let x=i;x<i+w;x++)set(x,y,k,z)};
  // two cells of stairs that climb one level: from a floor at z up towards (dx,dy)
  const stairs=(i,j,dx,dy,z,wd=3)=>{for(let s=0;s<2;s++)for(let q=0;q<wd;q++)set(i+dx*s+(dy?q:0),j+dy*s+(dx?q:0),FLOOR,z+s*LV/2,dx,dy,LV/2)};
  for(const h of H){fill(h.i,h.j,h.w,h.h,FLOOR,h.z);
    const op=[0,2,3].map(d=>id==='space'||h.kind==='fight'&&rnd()<(id==='tilted'?.12:.4));
    for(let x=h.i-1;x<=h.i+h.w;x++){if(!kAt(x,h.j-1))set(x,h.j-1,id==='space'?VOID:WALL,h.z);if(!op[1]&&!kAt(x,h.j+h.h))set(x,h.j+h.h,RAIL,h.z)}
    for(let y=h.j;y<h.j+h.h;y++){if(!op[0]&&!kAt(h.i+h.w,y))set(h.i+h.w,y,RAIL,h.z);if(!op[2]&&!kAt(h.i-1,y))set(h.i-1,y,RAIL,h.z)}
    const near_=(i,j)=>(h.cn||[]).some(c=>DIR[c.d][0]?abs(j-c.a-1)<5:abs(i-c.a-1)<5),edge=id==='space'?VOID:RAIL;
    if(h.kind==='fight'||h.kind==='arena'&&id!=='boss')for(const[x,y]of[[0,0],[1,0],[0,1],[1,1]]){const i=x?h.i+h.w-1:h.i,j=y?h.j+h.h-1:h.j,s=h.kind==='arena'?1:2;if(!near_(i,j)&&rnd()<.75&&y)for(let a=0;a<s+1;a++)for(let b=0;b<s+1-a;b++)set(i+(x?-a:a),j-b,edge,h.z)}
    const i=h.i+3,j=h.j+3,w=h.w-6,q=h.h-6,mi=h.i+floor(h.w/2)-1,mj=h.j+floor(h.h/2)-1;
    if(h.kind==='arena'){if(arena===1)for(const x of[h.i+2,h.i+h.w-6]){fill(x,h.j+2,4,3,FLOOR,h.z+LV);stairs(x,h.j+6,0,-1,h.z,4)}continue}
    if(h.kind!=='fight')continue;
    const T_=id==='tilted'?'dais twin tier basin plain':id==='space'?'pit pit isles dais twin':'dais tier basin pit twin';let t=pick(T_.split(' '));if(t===f.lt)t=pick(T_.split(' '));f.lt=t;h.t=t;
    if(t==='dais'){fill(i+2,j,w-4,q,FLOOR,h.z+LV);stairs(i,mj,1,0,h.z);stairs(i+w-1,mj,-1,0,h.z);if(rnd()<.6)stairs(mi,j+q+1,0,-1,h.z)}
    if(t==='tier'){fill(i,j,w,q,FLOOR,h.z+LV);stairs(i+1,j+q+1,0,-1,h.z);stairs(i+w-4,j+q+1,0,-1,h.z);fill(mi-2,j,7,2,FLOOR,h.z+2*LV);stairs(mi,j+3,0,-1,h.z+LV)}
    if(t==='basin'){fill(i,j,w,q,FLOOR,h.z-LV);stairs(i+1,mj,-1,0,h.z-LV);stairs(i+w-2,mj,1,0,h.z-LV);if(rnd()<.5)stairs(mi,j+q-2,0,1,h.z-LV)}
    if(t==='pit'){fill(i,j,w,q,VOID,0);fill(i,mj,w,3,FLOOR,h.z);if(rnd()<.6)fill(mi,j,3,q,FLOOR,h.z)}
    if(t==='twin'){const b=w>12?4:3;for(const x of[i,i+w-b])fill(x,j,b,q,FLOOR,h.z+LV);stairs(i+b+1,mj,-1,0,h.z);stairs(i+w-b-2,mj,1,0,h.z)}
    if(t==='isles'){for(const x of[i,i+w-3])for(const y of[j,j+q-2])fill(x,y,3,2,VOID,0);fill(mi-1,mj,5,3,FLOOR,h.z+LV);stairs(mi-3,mj,1,0,h.z);stairs(mi+5,mj,-1,0,h.z)}}
  for(const c of cor){const[dx,dy]=DIR[c.d],b=box(c),n_=abs(c.st)*2,s0=floor((c.gap-n_)/2),up=c.st>0;
    for(let s=0;s<c.gap;s++)for(let q=0;q<3;q++){const x=dx?(dx>0?b.i+s:b.i+b.w-1-s):b.i+q,y=dy?(dy>0?b.j+s:b.j+b.h-1-s):b.j+q,r=s-s0;
      if(r<0)set(x,y,FLOOR,c.f.z);else if(r>=n_)set(x,y,FLOOR,c.q.z);else set(x,y,FLOOR,up?c.f.z+r*LV/2:c.f.z-(r+1)*LV/2,up?dx:-dx,up?dy:-dy,LV/2)}
    for(let y=b.j-1;y<=b.j+b.h;y++)for(let x=b.i-1;x<=b.i+b.w;x++)if((dx?y<b.j||y>=b.j+b.h:x<b.i||x>=b.i+b.w)&&!kAt(x,y)&&id!=='space')set(x,y,RAIL,min(c.f.z,c.q.z))}
  // where each cell lets you walk: bit d is set if the next cell that way is floor and not too high
  for(let j=1;j<T-1;j++)for(let i=1;i<W-1;i++){const c=j*W+i;if(g.k[c]!==FLOOR)continue;DIR.forEach(([dx,dy],d)=>{const o=c+dx+dy*W;if(g.k[o]!==FLOOR)return;const x=(i+.5+dx*.499)*C,y=(j+.5+dy*.499)*C;if(zIn(g,o,x,y)-zIn(g,c,x,y)<=STEP)g.out[c]|=1<<d})}
  const halls=H.map(h=>({kind:h.kind,end:h.end,t:h.t,z:h.z,i:h.i,j:h.j,w:h.w,h:h.h,m:h.m,st:0,ins:[h.i*C,h.j*C,(h.i+h.w)*C,(h.j+h.h)*C],cx:(h.i+h.w/2)*C,cy:(h.j+h.h/2)*C}));
  return{g,halls,cor:cor.map(c=>({...box(c),d:c.d}))}}

// ---------- walking on it ----------
// push someone out of walls, props, ledges and off the edge; returns the way they were pushed
function solid(o,r){
  let n=null;const R=G.room,i=R.ins,g=R.g,hero_=o.dash!==undefined,over=o.fly||(hero_&&(o.dt>0||o.air>0))||(!hero_&&!o.big&&o.kx!==undefined&&hypot(o.kx,o.ky)>(has('space')?330:430)),lim=hero_&&o.dt>0?LV+12:STEP,z=o.gz??gzo(o.x,o.y);
  if(o.x<i[0]+r){o.x=i[0]+r;n=[1,0]}else if(o.x>i[2]-r){o.x=i[2]-r;n=[-1,0]}
  if(o.y<i[1]+r){o.y=i[1]+r;n=[0,1]}else if(o.y>i[3]-r){o.y=i[3]-r;n=[0,-1]}
  for(const b of R.obs){const d=hypot(o.x-b.x,o.y-b.y),m=b.r+r;if(d<m){const k=d||1,nx=(o.x-b.x)/k,ny=(o.y-b.y)/k;o.x=b.x+nx*m;o.y=b.y+ny*m;n=[nx,ny]}}
  for(let y=floor((o.y-r)/C);y<=floor((o.y+r)/C);y++)for(let x=floor((o.x-r)/C);x<=floor((o.x+r)/C);x++){
    if(x<0||y<0||x>=g.w||y>=g.h)continue;const c=y*g.w+x,k=g.k[c],qx=clamp(o.x,x*C,x*C+C),qy=clamp(o.y,y*C,y*C+C);
    if(k===FLOOR?o.big||o.fly||zIn(g,c,qx,qy)-z<=lim:k===VOID&&over)continue;
    let dx=o.x-qx,dy=o.y-qy,d=hypot(dx,dy);if(d>=r)continue;
    if(d<.01){const w=[o.x-x*C,x*C+C-o.x,o.y-y*C,y*C+C-o.y],m=w.indexOf(min(...w));o.x+=[-w[0]-r,w[1]+r,0,0][m];o.y+=[0,0,-w[2]-r,w[3]+r][m];n=[[-1,0],[1,0],[0,-1],[0,1]][m];continue}
    dx/=d;dy/=d;o.x=qx+dx*r;o.y=qy+dy*r;n=[dx,dy]}
  return n}
const okAt=(x,y)=>{const c=at(x,y);return c>=0&&G.room.g.k[c]===FLOOR};
// the nearest floor to a point, inside the hall that is locked right now
function floorNear(x,y,r=20){const I=G.room.ins;x=clamp(x,I[0]+r,I[2]-r);y=clamp(y,I[1]+r,I[3]-r);if(okAt(x,y))return{x,y};for(let q=1;q<40;q++)for(let a=0;a<12;a++){const X=x+cos(a*TAU/12)*q*26,Y=y+sin(a*TAU/12)*q*26;if(X>I[0]+r&&X<I[2]-r&&Y>I[1]+r&&Y<I[3]-r&&okAt(X,Y)&&G.room.obs.every(b=>hypot(b.x-X,b.y-Y)>b.r+r))return{x:X,y:Y}}return{x,y}}
const inside=(o,r)=>{Object.assign(o,floorNear(o.x,o.y,r));o.gz=gzo(o.x,o.y,o.gz||0)};
// follow the floor: step up at once, fall down with weight. Returns how far someone fell when they land, or -1 over the drop
function ground(o,dt){const g=gz(o.x,o.y);if(g===null)return-1;if(o.gz===undefined||g>=o.gz-6){const d=o.vf>0?o.f0-g:0;o.gz=o.gz===undefined?g:g>o.gz?min(g,o.gz+max(16,(g-o.gz)*.45)):g;o.vf=0;return d}
  if(!(o.vf>0)){o.vf=60;o.f0=o.gz}o.vf+=2900*dt;o.gz-=o.vf*dt;if(o.gz<=g){o.gz=g;o.vf=0;return o.f0-g}return 0}

// ---------- finding the way: distance to a point, spreading out over cells that can be walked ----------
function field(x,y){const R=G.room,g=R.g,c=at(x,y);if(c<0||g.k[c]!==FLOOR)return null;const M=R.ff||(R.ff=new Map);let f=M.get(c);if(f)return f;if(M.size>24)M.clear();
  f=new Uint16Array(g.w*g.h).fill(65535);const q=[c];f[c]=0;const D=[1,-g.w,g.w,-1];for(let h=0;h<q.length;h++){const a=q[h];for(let d=0;d<4;d++){const b=a-D[d];if(b>=0&&b<f.length&&f[b]===65535&&g.out[b]>>d&1){f[b]=f[a]+1;q.push(b)}}}M.set(c,f);return f}
function walkLine(x,y,X,Y,r=0){const l=hypot(X-x,Y-y),n=ceil(l/26)||1,ox=-(Y-y)/l*r||0,oy=(X-x)/l*r||0;for(const s of r?[-1,1]:[0]){let z=gz(x,y);if(z===null)return false;for(let i=1;i<=n;i++){const q=gz(x+(X-x)*i/n+ox*s*(i<n?1:0),y+(Y-y)*i/n+oy*s*(i<n?1:0));if(q===null||q-z>STEP)return false;z=q}}return true}
// the angle to walk at to reach T, round pits and up stairs
function steer(e,T){const A=atan2(T.y-e.y,T.x-e.x);if(e.fly||e.big)return A;if(!(e.lk>G.t)){e.lk=G.t+.12+rnd(.12);e.see=walkLine(e.x,e.y,T.x,T.y,(e.r||17)*.7);e.way=e.see?null:way(e,T)}
  return e.see||!e.way?A:atan2(e.way.y-e.y,e.way.x-e.x)}
function way(e,T){const g=G.room.g,f=field(T.x,T.y);let c=at(e.x,e.y);if(!f||c<0||f[c]===65535)return null;const D=[1,-g.w,g.w,-1];let b=null;for(let s=0;s<6;s++){let n=-1;for(let d=0;d<4;d++)if(g.out[c]>>d&1&&f[c+D[d]]<f[c]&&(n<0||f[c+D[d]]<f[n]))n=c+D[d];if(n<0)break;c=n;const x=(c%g.w+.5)*C,y=(floor(c/g.w)+.5)*C;if(s>0&&!walkLine(e.x,e.y,x,y,(e.r||17)*.7))break;b={x,y}}return b}

// ---------- rooms ----------
function makeRoom(id,n,seed=floor(rnd(1e9))+1,hard=0){
  const mr=Math.random;Math.random=seeded(seed);try{layout(id,n)}finally{Math.random=mr}
  const R=G.room;R.hard=hard;Couch.each(()=>{ME.x+=((CO?Couch.S.indexOf(CO):Net.index())-(N()-1)/2)*52;solid(ME,17)});
  if(n<2&&R.kind!=='boss')dropWeapon(ME.x+(n?-150:150),ME.y-90);
  if(run.only&&n<2)G.dr.push({k:'spark',x:ME.x-150,y:ME.y-90,t:0});
  G.cam.x=ME.x;G.cam.y=ME.y;G.cam.z=ME.gz;Snd.realm=id;Snd.heat=0;UI.room();V3.level(R);
}
function layout(id,n){
  const boss=!!RL[id].boss,kind=boss?'boss':n>=2?'guard':id==='tiny'?'cross':id==='sound'?'boxes':'waves',L=build(id,n,boss?2:n>=2?1:0);
  const R={id,n,w:L.g.w*C,h:L.g.h*C,...L,obs:[],weights:[],lamps:[],boxes:[],traps:[],kind,wave:0,waves:0,act:-1,done:0,t:0};R.ins=[0,0,R.w,R.h];R.cx=R.w/2;R.cy=R.h/2;
  P=ME;Net.gone.clear();Net.hits.clear();
  Object.assign(G,{room:R,en:[],bl:[],zn:[],rg:[],fx:[],dr:[],tm:[],al:[],pulses:[],noise:null,idle:0,hint:0,grav:null,gt:7,portal:null,doors:[],slow:0,stop:0});
  const S=R.halls[0];Couch.each(()=>{P.x=S.cx;P.y=S.cy+60;P.gz=S.z;P.sx=P.x;P.sy=P.y;P.kx=P.ky=P.vx=P.vy=P.vf=0;P.hist=[];P.twin=0;P.ink=null;P.fb=0;P.snuff=0;P.hush=0;P.atk=null;P.dt=0;P.ctr=0;P.mx=P.my=0;P.trail=[];if(P.down){P.down=0;P.hp=P.mh*.4}});
  const ob=(x,y,k,r,h,o)=>R.obs.push({x,y,z:gzo(x,y),k,r,h,...o});let id_=0;
  // a level spot in a hall with room round it, that does not block a bridge or stairs
  const spot=(h,d)=>{for(let q=0;q<40;q++){const x=rnd(h.ins[0]+70,h.ins[2]-70),y=rnd(h.ins[1]+80,h.ins[3]-70),z=gz(x,y);if(z===null)continue;let ok=1;for(let a=0;a<8&&ok;a++)if(gz(x+cos(a*PI/4)*(d*.55+40),y+sin(a*PI/4)*(d*.55+40))!==z)ok=0;
    if(ok&&[...R.obs,...R.lamps,...R.boxes,...R.traps].every(o=>hypot(o.x-x,o.y-y)>(o.r||26)+d)&&L.cor.every(c=>x<c.i*C-130||x>(c.i+c.w)*C+130||y<c.j*C-130||y>(c.j+c.h)*C+130))return{x,y,z}}return null};
  const some=(h,c,d,f)=>{for(let i=0;i<c;i++){const s=spot(h,d);s&&f(s)}};
  const PR=(PROPS[id]||'urn urn').split(' ');
  for(const h of R.halls){const F=h.kind==='fight',A=h.kind==='arena';
    if(id==='shadow'&&(F||A))some(h,A?4:3,120,s=>R.lamps.push({...s,on:0}));
    if(id==='boss'&&A)for(const[a,b]of[[.2,.25],[.8,.25],[.2,.78],[.8,.78]])R.lamps.push({x:lerp(h.ins[0],h.ins[2],a),y:lerp(h.ins[1],h.ins[3],b),z:h.z,on:1});
    if(id==='sound'&&F)some(h,1,60,s=>R.boxes.push({...s,p:0,on:1,t:rnd(2)}));
    if(id==='tilted'&&(F||A))some(h,2,40,s=>R.weights.push({...s,gz:s.z,r:29,vx:0,vy:0}));
    if(F&&id==='space')some(h,2,130,s=>ob(s.x,s.y,'planet',46,120));
    if(F&&id==='tiny')some(h,4,90,s=>{const q=pick(['cup','bread','bread']);ob(s.x,s.y,q,q==='cup'?58:52,q==='cup'?150:110)});
    if(F&&/shadow|tilted|sound|space/.test(id))some(h,id==='shadow'?4:3,80,s=>{const q=id==='shadow'?pick(['tomb','tomb','pillar','angel']):'pillar';ob(s.x,s.y,q,q==='pillar'?34:30,{angel:142,tomb:104,pillar:150}[q])});
    if(F||h.kind==='land')some(h,F?5:2,46,s=>{const k=pick(PR);ob(s.x,s.y,k,PROP[k].r,PROP[k].h,{br:1,id:++id_})});
    if(h.kind==='side'){ob(h.cx,h.cy,'chest',PROP.chest.r,PROP.chest.h,{br:1,id:++id_,rich:1});some(h,3,40,s=>ob(s.x,s.y,'urn',PROP.urn.r,PROP.urn.h,{br:1,id:++id_}))}
    if(F&&id!=='space')some(h,2,90,s=>R.traps.push({...s,ph:R.traps.length*.9}))}
  if(id==='tiny')R.bt=6;const E=R.halls.find(h=>h.end);R.last=R.halls.indexOf(E);R.exit=kind==='cross'?{x:E.cx,y:E.ins[1]+190}:null;
  if(kind!=='guard'&&kind!=='boss'){R.next=makeDoors(R);R.obs=R.obs.filter(o=>R.next.every(d=>hypot(d.x-o.x,d.y-o.y)>o.r+80));R.traps=R.traps.filter(o=>R.next.every(d=>hypot(d.x-o.x,d.y-o.y)>140))}
}
// ---------- halls: the door shuts behind you, waves come, the way on opens ----------
function hallStep(){const R=G.room;if(R.act>=0||R.done)return;
  R.halls.forEach((h,i)=>{if(h.st||h.kind==='land'||h.kind==='side')return;const I=h.ins,lock=R.kind!=='cross'&&R.kind!=='boxes',m=lock?110:-420;
    if(!all().some(p=>p.x>I[0]+m&&p.x<I[2]-m&&p.y>I[1]+m&&p.y<I[3]-m))return;
    h.st=1;if(lock)return lockHall(i);const D=DF(),k=(R.hard?1.75:1.35)*(1+.4*(N()-1))*D.bud;for(let q=0;q<2;q++)pack(rnd(I[0]+100,I[2]-100),rnd(I[1]+100,I[3]-100),(3+R.n*.9+run.realmN*.8)*k*(R.kind==='boxes'?.75:1),h)})}
function lockHall(i){const R=G.room,h=R.halls[i];R.act=i;h.st=1;R.ins=h.ins.slice();R.cx=h.cx;R.cy=h.cy;R.wave=0;Snd.heat=1;Snd.play('slam');shake(6);G.idle=0;
  for(const d of G.dr)if(d.k==='light')d.t=0;
  const I=h.ins;Couch.each(()=>{if(!(ME.x>I[0]+20&&ME.x<I[2]-20&&ME.y>I[1]+20&&ME.y<I[3]-20)){G.fx.push({k:'ghost',x:ME.x,y:ME.y,t:.5,m:.5});inside(ME,60);ME.inv=max(ME.inv,1)}ME.sx=ME.x;ME.sy=ME.y});
  UI.room();if(Net.client)return;
  if(h.kind==='arena'){const g=spawn(R.kind==='boss'?RL[R.id].boss:GUARD[R.id],h.cx,h.cy-160);g.cd=2;UI.bossBar(g);return}
  R.waves=2+(R.n&&h.m%2?1:0)+(run.dif==='hell'?1:0);wave()}
function openHall(){const R=G.room,h=R.halls[R.act];h.st=2;R.act=-1;R.ins=[0,0,R.w,R.h];Snd.heat=0;Snd.play('mend');G.bl=G.bl.filter(b=>!b.team);G.zn=G.zn.filter(z=>!z.team);G.grav=has('tilted')?null:G.grav;
  Couch.each(()=>{if(ME.down){ME.down=0;ME.hp=ME.mh*.4;ME.inv=2}});for(const l of R.lamps)if(l.x>h.ins[0]&&l.x<h.ins[2]&&l.y>h.ins[1]&&l.y<h.ins[3])l.on=1;
  if(h.end)return;Couch.each(()=>heal(4+2*up('heal')));const p=floorNear(ME.x+70,ME.y,24);G.dr.push({k:'light',...p,t:0});
  if(h.m===(R.n?2:1))G.dr.push({k:'spark',...floorNear(h.cx,h.cy,30),t:0});UI.toast('The way is open',R.halls.filter(q=>q.kind==='fight'&&!q.st).length>1?'There is more of this pane ahead.':'One more hall.');UI.room()}
const pool=()=>Object.keys(WP).filter(k=>meta.unl.includes(k)||k===CL[run.cls].w);
function dropWeapon(x,y,not=[]){const L=pool().filter(k=>k!==run.w&&!not.includes(k));if(L.length){const w=pick(L),p=floorNear(x,y,24);G.dr.push({k:'wep',w,...p,t:0});return w}}
function pack(x,y,bud,h){const L=[],I=h?h.ins:G.room.ins;let g=0;while(bud>0&&g++<9&&G.en.length<40){const k=pick(ROST[G.room.id]);if(MO[k].c>bud+.6)continue;bud-=MO[k].c;const e=spawn(k,clamp(x+rnd(-90,90),I[0]+40,I[2]-40),clamp(y+rnd(-80,80),I[1]+40,I[3]-40));inside(e,e.r);L.push(e)}if(L.length&&Math.random()<eliteRate())L[0]=promote(L[0]);const a=L.filter(e=>e.k==='ant');a.forEach((e,i)=>{if(i)e.lead=a[i-1]})}
const eliteRate=()=>(run.realmN||G.room.n||G.room.act>2?.1+.05*run.realmN+(run.dif==='extreme'?.1:run.dif==='hell'?.2:0):0)+(G.room.hard?.25:0);
const promote=e=>{G.en=G.en.filter(q=>q!==e);return spawn(e.k,e.x,e.y,{elite:1})};
function wave(o){
  const R=G.room;R.wave++;let bud=(4.6+R.n*1.2+run.realmN*1.5+R.wave*1+(R.halls[R.act].m||0)*.5)*DF().bud*(R.hard?1.8:1.4)*(1+.45*(N()-1));let g=0,mx=0;const er=eliteRate();
  const i=R.ins;while(bud>0&&g++<30){const k=pick(ROST[R.id]);if(MO[k].c>bud+.6||(MO[k].c===3&&mx>2))continue;if(MO[k].c===3)mx++;bud-=MO[k].c;let p,t=0;do{p=floorNear(rnd(i[0]+60,i[2]-60),rnd(i[1]+60,i[3]-60),24)}while((all().some(q=>hypot(p.x-q.x,p.y-q.y)<330)||!field(ME.x,ME.y))&&t++<20);if(G.en.length<26)spawn(k,p.x,p.y,MO[k].c>1&&Math.random()<er?{elite:1}:o)}
}
function clearRoom(){const R=G.room;if(R.done)return;if(R.act>=0)openHall();R.done=1;Snd.heat=0;Snd.play('mend');G.bl=G.bl.filter(b=>!b.team);G.zn=G.zn.filter(z=>!z.team);
  Couch.each(()=>{if(ME.down){ME.down=0;ME.hp=ME.mh*.4;ME.inv=2}heal(5+3*up('heal'));if(run.b.c1)heal(6)});
  for(const l of R.lamps)l.on=1;const h=R.halls[R.last],X=h.cx,Y=h.cy;if(Math.random()<.35||R.kind==='guard')dropWord(X+110,Y+90);
  if(R.kind==='guard'||R.kind==='boss'){const w=dropWeapon(X-190,Y+20);dropWeapon(X+190,Y+20,[w]);if(R.kind==='boss')dropWord(X-110,Y+90)}
  if(R.next){G.doors=R.next;return UI.toast('Choose a door','Each one shows what waits behind it.')}
  G.portal={...floorNear(X,Y-60,40),t:0};UI.toast('The way opens',G.dr.length?'Take what is on the floor, then step into the glass.':'Step into the glass.')}
// what the arrow at the edge of the screen points at
function goal(){const R=G.room;if(G.portal||G.doors[0])return G.portal||G.doors[1];if(R.act>=0)return G.en.filter(e=>!e.dead&&e.born<=0).sort((a,b)=>hypot(a.x-P.x,a.y-P.y)-hypot(b.x-P.x,b.y-P.y))[0];
  if(R.kind==='boxes'){const b=R.boxes.filter(b=>b.on).sort((a,b)=>hypot(a.x-P.x,a.y-P.y)-hypot(b.x-P.x,b.y-P.y))[0];if(b)return b}
  if(R.exit)return R.exit;const h=R.halls.find(h=>(h.kind==='fight'||h.kind==='arena')&&!h.st);return h?floorNear(h.cx,h.cy):null}
