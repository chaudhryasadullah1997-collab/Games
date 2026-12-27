// pack.mjs name in.json out.js triangles : fewer triangles, smooth normals, weights for heroes, packed into a script
import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';
const [,,name,inp,out,tri]=process.argv,m=JSON.parse(fs.readFileSync(inp));await S.ready;
const V=new Float32Array(m.v),UV=new Float32Array(m.uv);let I=new Uint32Array(m.f);
const attr=UV; const [J]=S.simplifyWithAttributes(I,V,3,attr,2,[.6,.6],null,Math.min(I.length,tri*3),.02,[]);
// keep used vertices
const map=new Map(),P=[],U=[],X=[];for(const i of J){let k=map.get(i);if(k===undefined){k=map.size;map.set(i,k);P.push([V[i*3],V[i*3+1],V[i*3+2]]);U.push([UV[i*2],UV[i*2+1]])}X.push(k)}
const n=P.length;
// weld by position for normals and weights
const wm=new Map(),W=P.map(p=>{const k=p.map(q=>Math.round(q*8000)).join();if(!wm.has(k))wm.set(k,wm.size);return wm.get(k)}),wn=wm.size,N=Array.from({length:wn},()=>[0,0,0]),nb=Array.from({length:wn},()=>new Set()),WP=Array(wn);P.forEach((p,i)=>WP[W[i]]=p);
for(let t=0;t<X.length;t+=3){const[a,b,c]=[X[t],X[t+1],X[t+2]],A=P[a],B=P[b],C=P[c],u=B.map((q,i)=>q-A[i]),v=C.map((q,i)=>q-A[i]),x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const q of[a,b,c])x.forEach((e,i)=>N[W[q]][i]+=e);const w=[W[a],W[b],W[c]];w.forEach(p=>w.forEach(q=>p!==q&&nb[p].add(q)))}
N.forEach(q=>{const l=Math.hypot(...q)||1;q.forEach((e,i)=>q[i]=e/l)});
// joints, for the right side of the picture (character's left); mirrored for the other arm and leg
const R={lamplighter:[[.115,.285],[.2,.155],[.27,.045]],cutter:[[.12,.3],[.19,.17],[.25,.045]],leadsmith:[[.135,.3],[.225,.17],[.27,.045],.085],watcher:[[.12,.3],[.2,.16],[.265,.04]],seamstress:[[.095,.265],[.17,.15],[.245,.065]],inkwright:[[.115,.285],[.2,.16],[.27,.065]],lensgrinder:[[.115,.275],[.2,.155],[.265,.045]],kindler:[[.105,.285],[.2,.145],[.26,.04]],bellringer:[[.115,.285],[.2,.145],[.265,.04]]}[name];
let sk=null;const head={name,n,t:X.length/3};
const lo=[9,9,9],hi=[-9,-9,-9];P.forEach(p=>p.forEach((q,i)=>{lo[i]=Math.min(lo[i],q);hi[i]=Math.max(hi[i],q)}));head.lo=lo.map(q=>+q.toFixed(4));head.hi=hi.map(q=>+q.toFixed(4));
if(R){const sh=[...R[0],-.02],el=[...R[1],-.005],wr=[...R[2],.035],ha=[wr[0]+.015,wr[1]-.08,.05],hip=[.062,-.02,0],kn=[.082,-.23,.01],an=[.094,-.44,0],ft=[.1,-.49,.05],ar=R[3]||.066;head.j={sh,el,wr,hip,kn,an};
  const sd=(p,a,b)=>{const u=b.map((q,i)=>q-a[i]),l=u.reduce((s,q)=>s+q*q,0),t=Math.max(0,Math.min(1,p.reduce((s,q,i)=>s+(q-a[i])*u[i],0)/l));return[Math.hypot(...p.map((q,i)=>q-a[i]-u[i]*t)),t]},ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  let w=WP.map(p0=>{const w=new Float32Array(17),s=p0[0]<0?-1:1,p=[Math.abs(p0[0]),p0[1],p0[2]],oa=s>0?3:6,ol=s>0?9:12;
    const[d1,t1]=sd(p,sh,el),[d2,t2]=sd(p,el,wr),[d3]=sd(p,wr,ha);let A=0;const near=Math.min(d1*1.0,d2,d3);
    if(p[1]<sh[1]+.06){A=1-ss(ar,ar+.035,near);if(d1<=Math.min(d2,d3)){A*=ss(-.02,.05,p[0]-sh[0]+(sh[1]-p[1])*.35)}}
    if(A>0){const e=ss(-.03,.03,p[1]<el[1]?el[1]-p[1]:-(p[1]-el[1])),h=ss(-.015,.02,wr[1]-p[1]);w[oa]+=A*(1-e);w[oa+1]+=A*e*(1-h);w[oa+2]+=A*e*h}
    const B=1-A,y=p[1],up=ss(-.03,.09,y);// hips to chest
    const hd=ss(.3,.37,y)*(1-ss(.1,.16,p[0]));
    if(up>0){w[2]+=B*up*hd;const ch=ss(.02,.18,y);w[1]+=B*up*(1-hd)*ch;w[0]+=B*up*(1-hd)*(1-ch)}
    const dn=B*(1-up);if(dn>0){const[a1]=sd(p,hip,kn),[a2]=sd(p,kn,an),[a3]=sd(p,an,ft),d=Math.min(a1,a2,a3),L=y<-.44?1:(1-ss(.055,.095,d))*ss(-.02,-.1,y)*1+0,k=ss(kn[1]+.04,kn[1]-.04,y),f=ss(an[1]+.02,an[1]-.015,y),q=ss(-.02,.1,-y);
      const ql=L>=0?L:0;w[ol]+=dn*ql*(1-k);w[ol+1]+=dn*ql*k*(1-f);w[ol+2]+=dn*ql*k*f;
      const c=dn*(1-ql),lr=ss(-.1,.1,p0[0]);w[0]+=c*(1-q);const z=ss(.02,-.1,p0[2]);w[15]+=c*q*(.4+.5*z);w[9]+=c*q*(.6-.5*z)*lr;w[12]+=c*q*(.6-.5*z)*(1-lr)}
    return w});
  for(let it=0;it<5;it++)w=w.map((q,i)=>{const o=new Float32Array(17);let c=1;for(const j of nb[i])c++;for(let b=0;b<17;b++){let s=q[b];for(const j of nb[i])s+=w[j][b];o[b]=s/c}return o});
  sk=W.map(i=>{const q=[...w[i]].map((v,b)=>[v,b]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=q.reduce((a,b)=>a+b[0],0)||1;const v=q.map(e=>Math.round(e[0]/s*255));v[0]+=255-v.reduce((a,b)=>a+b);return[q.map(e=>e[1]),v]})}
const D=[],push=a=>D.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength)),pos=new Int16Array(n*3),uv=new Uint16Array(n*2),nr=new Int8Array(n*4),ix=new Uint16Array(X);if(n>65535)throw n;
P.forEach((p,i)=>{p.forEach((q,k)=>pos[i*3+k]=Math.round(q*60000));U[i].forEach((q,k)=>uv[i*2+k]=Math.round(Math.max(0,Math.min(1,q))*65535));N[W[i]].forEach((q,k)=>nr[i*4+k]=Math.round(q*127))});
push(nr);if(sk){push(Uint8Array.from(sk.flatMap(q=>q[0])));push(Uint8Array.from(sk.flatMap(q=>q[1])))}push(uv);push(pos);push(ix);
fs.writeFileSync(out,`MDL.${name}={...${JSON.stringify(head)},d:'${Buffer.concat(D).toString('base64')}'};\n`);console.log(name,n,X.length/3,(fs.statSync(out).size/1024|0)+'K')
