'use strict';
// ---------- real 3D models: heroes with a skeleton moved by code, monsters bent by the graphics card ----------
const MDL={}; // filled by js/m/*.js
const HT=124; // how tall a hero stands in the world
const X3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q3=()=>new THREE.Quaternion(),E3=new THREE.Euler();
function mdlGeo(n){const m=MDL[n];if(!m)return null;if(m.geo)return m.geo;const b=Uint8Array.from(atob(m.d),c=>c.charCodeAt(0)).buffer,g=m.geo=new THREE.BufferGeometry();m.d=null;let o=0;const A=(C,k,nm,norm)=>{const a=new C(b,o,m.n*k);o+=a.byteLength;if(nm!=='position')g.setAttribute(nm,new THREE.BufferAttribute(a,k,norm));return a};
  A(Int8Array,4,'normal',true);if(m.j){A(Uint8Array,4,'skinIndex',false);A(Uint8Array,4,'skinWeight',true)}A(Uint16Array,2,'uv',true);g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(A(Int16Array,3,'position'),v=>v/6e4),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b,o,m.t*3),1));
  if(m.j)m.J=[m.j.sh,m.j.el,m.j.wr,m.j.hip,m.j.kn,m.j.an];return g}
const mdlTex={};
function mdlMap(n){if(mdlTex[n])return mdlTex[n];const t=new THREE.Texture(IMG['m-'+n]);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;return mdlTex[n]=t}
// how monsters without a skeleton move: kind of legs, phase of the step, bend and twist of the body
const MOVE=`uniform vec4 uG;uniform vec4 uK;uniform float uTm;varying vec3 vP;
vec3 mv_(vec3 p){float h=(p.y-uK.y)/uK.z,s=smoothstep(-.06,.06,p.x)*2.-1.,g=uG.y;
 if(uK.x<.5){float l=1.-smoothstep(0.,.5,h);p.z+=sin(uG.x)*s*l*.17*g;p.y+=max(0.,cos(uG.x)*s)*l*.1*g;float a=smoothstep(.13,.27,abs(p.x))*smoothstep(.15,.4,h)*(1.-smoothstep(.78,.95,h));p.z-=sin(uG.x)*s*a*.1*g;p.y+=a*uK.w*.22;p.z+=a*uK.w*.1;}
 else if(uK.x<1.5){float l=1.-smoothstep(0.,.55,h),f=uG.x+s*1.2+(p.z>0.?0.:3.1);p.z+=sin(f)*l*.13*g;p.y+=max(0.,cos(f))*l*.1*g;p.y+=smoothstep(.0,.4,p.z)*uK.w*.14;}
 else if(uK.x<2.5){float r=length(p.xz),a=atan(p.z,p.x),l=smoothstep(.1,.28,r)*(1.-smoothstep(.35,.6,h)),f=uG.x+mod(floor(a/.7854+.5),2.)*3.1416;p.y+=max(0.,sin(f))*l*.12*(g+.12);p.xz+=vec2(-p.z,p.x)*cos(f)*.22*l*g;}
 else if(uK.x<3.5){float w=smoothstep(.05,.2,abs(p.x))*smoothstep(.36,.55,h),a=(sin(uTm)*.75-.1)*w;p.y+=abs(p.x)*sin(a);p.x*=1.-.5*(1.-cos(a));float l=1.-smoothstep(.1,.45,h);p.z+=sin(uTm*.23+p.x*8.)*l*.04;}
 else if(uK.x<4.5){float l=1.-smoothstep(.2,.7,h);p.x+=sin(uTm*.4+p.y*9.)*l*.09;p.z+=cos(uTm*.33+p.y*8.)*l*.09;p.xz*=1.+.08*sin(uTm*.6)*smoothstep(.55,.8,h);}
 float b=uG.z*h*h,Y=p.y-uK.y,Z=p.z;p.y=uK.y+Y*cos(b)-Z*sin(b);p.z=Z*cos(b)+Y*sin(b);float t=uG.w*h;p.xz=vec2(p.x*cos(t)+p.z*sin(t),p.z*cos(t)-p.x*sin(t));return p;}`;
const own3=()=>({uB:{value:new THREE.Vector4()},uHit:{value:new THREE.Vector4(1,1,1,0)},uA:{value:1},uLit:{value:0},uDye:{value:X3(1,1,1)},uG:{value:new THREE.Vector4()},uK:{value:new THREE.Vector4(-1,0,1,0)},uTm:{value:0},uCut:{value:new THREE.Vector4(0,0,0,0)}});
// a mesh of model n, ready to be posed. Heroes get 17 bones
function mdlMesh(n,mat){const g=mdlGeo(n),h=!!MDL[n].j,q=h?new THREE.SkinnedMesh(g,mat):new THREE.Mesh(g,mat);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.matrixAutoUpdate=false;
  if(h){q.B=Array.from({length:17},()=>({matrixWorld:new THREE.Matrix4()}));q.bind(new THREE.Skeleton(q.B,q.B.map(()=>new THREE.Matrix4())),new THREE.Matrix4())}return q}
function take3(n,xr){return V3.take('M'+n,()=>{const own=own3(),q=mdlMesh(n,V3.mat(mdlMap(n),'mdl',{own})),x=mdlMesh(n,V3.xray(null,own));x.castShadow=x.receiveShadow=false;x.renderOrder=5;q.renderOrder=1;if(q.B){x.skeleton=q.skeleton;x.B=q.B}q.add(x);q.x=x;return q})}
function look3(m,b,o){const u=m.material.own;u.uB.value.set(b.x,b.y,b.z,0);u.uHit.value.set(...(o.tint||[1,1,1]),o.hit||0);u.uA.value=o.a??1;u.uLit.value=o.lit||0;u.uDye.value.set(...(o.dye||[1,1,1]));m.castShadow=!o.noShadow&&(o.a??1)>.4;m.x.visible=!!o.xray;if(o.xray)m.x.material.color.set(o.xray);return u}

// ---------- monsters ----------
// kind of legs (0 two legs, 1 four, 2 all around, 3 wings, 4 floats, 5 stiff), size next to the painted one, picture to borrow, tint
const M3={moth:[3,1],soot:[3,1.05,'moth',[.5,.42,.46]],lampeater:[1,1],wickless:[0,1],goat:[1,1],imp:[0,1],chandelier:[2,1],bob:[5,1],ant:[1,.8],spider:[2,.62],wasp:[3,.95],cat:[1,.9],bat:[3,1],listener:[0,1],choir:[0,1],metronome:[2,1],jelly:[4,1],hound:[1,.9,'cat',[.75,1.05,2]],gazer:[0,1],orrery:[2,1],snuffer:[0,1],draft:[0,1]};
const M4_=new THREE.Matrix4(),M5_=new THREE.Matrix4();
function put3(n,x,y,z,h,a,o={}){const D=M3[n],k=D&&(D[2]||n);if(!D||!MDL[k])return;const g=mdlGeo(k),m=take3(k),c=MDL[k],H=c.hi[1]-c.lo[1],s=h*D[1]/H;
  M_.makeTranslation(x,z,y).multiply(M4_.makeRotationX(-.2));if(o.rot)M_.multiply(M4_.makeRotationZ(-o.rot));M_.multiply(M4_.makeRotationY(PI/2-a+(o.yaw||0)));if(o.rx)M_.multiply(M4_.makeRotationX(o.rx));M_.multiply(M4_.makeScale((o.sx||1)*s,(o.sy||1)*s,(o.sx||1)*s)).multiply(M4_.makeTranslation(0,-c.lo[1],0));
  m.matrix.copy(M_);m.x.matrix.identity();const u=look3(m,{x,y,z},{...o,dye:D[3]||o.dye});u.uG.value.set(o.ph||0,o.g||0,o.b||0,o.tw||0);u.uK.value.set(D[0],c.lo[1],H,o.arm||0);u.uTm.value=o.tm||0;const q=o.cut;u.uCut.value.set(...(q||[0,0,0,0]));return m}
// a beaten monster comes apart along a glowing cut
function halves(f){const k=1-f.t/f.m,b=(hash(f.x)-.5)*1.3,nx=sin(b),ny=cos(b),D=M3[f.n==='copy'?'draft':f.n];if(!D)return;const th=PI/2-f.a;for(const s of[1,-1]){const d=s*k*f.h*.42;put3(f.n==='copy'?'draft':f.n,f.x+cos(th)*nx*d,f.y-sin(th)*nx*d,(f.gz||0)+max(-f.h*.3,s>0?ny*d*.8+sin(k*PI)*f.h*.25-k*k*f.h*.5:-k*f.h*.1),f.h*1.12,f.a,{cut:[nx,ny,s,1],rot:s*k*.7,rx:s*k*.5,a:min(1,(1-k)*2.2),hit:k<.12?.7:0,noShadow:k>.5,b:.2,xray:0})}}

// ---------- heroes ----------
const RANGED=/bow|needle|prism|pipe|bell|moth|staff/;
const DUAL=/cutters|kiln/,TWO=/maul|spear|staff|pipe/;
// one letter per step of the combo: R from the right, L from the left, r and l the same with the other hand, O over the head, U upward, T thrust, t thrust left, S full spin, D both hands
const SW={blade:'RLO',cutters:'RlRlD',maul:'O',spear:'TTS',chain:'RLS',kiln:'TtUD'},SWD={blade:'T',cutters:'S',maul:'O',spear:'T',chain:'S',kiln:'D'},SWS={blade:'R',cutters:'D',maul:'U',spear:'T',chain:'R',kiln:'U'};
const ease=t=>1-(1-t)*(1-t)*(1-t),dirOf=(d,e)=>[-sin(d)*cos(e),sin(e),cos(d)*cos(e)];
// where hands, blade and body are for a swing that is u of the way through (below 0: winding up)
function swing(k,u){
  const q={ch:[0,0,0],spin:0};if(k==='R'||k==='L'){const s=k==='R'?1:-1,d=s*lerp(2.05,-1.95,u),e=lerp(.55,-.22,u);q.d=dirOf(d,e);const h=d*.6;q.h=[-sin(h)*.31,.19+.1*lerp(1,-.6,u),cos(h)*.27+.04];q.ch=[.12+.12*u,-d*.36,0]}
  else if(k==='O'){const e=lerp(2.5,-.5,u);q.d=dirOf(lerp(.3,-.1,u),e);const c=clamp(e,-.35,1.8);q.h=[-.07,.2+sin(c)*.29,cos(c)*.27+.06];q.ch=[lerp(-.32,.52,u),lerp(-.35,.18,u),0]}
  else if(k==='U'){const e=lerp(-1.3,1.75,u);q.d=dirOf(lerp(.5,-.15,u),e);q.h=[lerp(-.2,-.05,u),lerp(-.04,.44,u),lerp(.12,.24,u)];q.ch=[lerp(.45,-.25,u),lerp(-.55,.3,u),0]}
  else if(k==='T'){q.d=dirOf(lerp(.12,0,u),lerp(.08,-.05,u));q.h=[-.1,.19,lerp(-.08,.37,u)];q.ch=[lerp(0,.22,u),lerp(-.8,.42,u),0]}
  else{q.d=dirOf(1.35,-.04);q.h=[-.3,.13,.08];q.spin=-TAU*clamp(u);q.ch=[.15,-.2,0]}
  return q}
const mir=v=>[-v[0],v[1],v[2]];
// the pose for this moment. Coordinates: the hero is 1 tall, looks along z, its right hand is at minus x
function pose3(p,w){
  const A=p.atk,v=hypot(p.vx||0,p.vy||0),run_=min(1,v/240),t=p.t||0,q={ch:[.03+.02*sin(t*2.3),0,0],L:null,spin:0,on:0,big:0};
  const two=TWO.test(w),dual=DUAL.test(w);
  // at rest
  if(w==='bow'){q.L=[.13,.05,.17];q.h=[-.16,.02,.1];q.d=[0,0,1]}
  else if(w==='maul'){q.h=[-.13,.12+.01*sin(t*2.3),.17];q.d=dirOf(2.45,.62)}
  else if(w==='spear'||w==='staff'){q.h=[-.17,.05,.16];q.d=dirOf(lerp(.3,1.9,run_*.8),lerp(1.05,.35,run_))}
  else if(w==='pipe'){q.h=[-.15,.07,.13];q.d=dirOf(-.25,.15)}
  else if(/prism|bell|moth/.test(w)){q.h=[-.14,.12+.012*sin(t*2.6),.23];q.d=[0,0,1]}
  else{const s=sin(p.ph||0)*(p.gait||0);q.h=[-.21-.03*run_,.02+.02*sin(t*2.3)+.03*run_,.07-s*.05-.05*run_];q.d=dirOf(lerp(.45,2.5,run_),lerp(-.55,-.15,run_));if(dual){q.L=[.21+.03*run_,.02+.03*run_,.07+s*.05-.05*run_];q.d2=mir(q.d)}}
  if(p.ch>0&&w==='maul'){const c=min(1,p.ch),o=swing('O',-.12*c),z=c>=1?sin(G.t*46)*.012:0;q.h=o.h.map((a,i)=>lerp(q.h[i],a,c)+z);q.d=o.d;q.ch=o.ch.map(a=>a*c);q.on=.5}
  else if(p.parry>0){q.h=[-.02,.2,.3];q.d=dirOf(-1.25,.62);q.ch=[.1,.25,0];q.on=.5}
  else if(A&&(A.w===w||A.sp)&&(!RANGED.test(w)||A.i===99&&0)&&CLOSE3[w]){
    const st=A.i,sq=A.st?min(A.k.length-1,floor(A.t/A.st)):0,T=A.st?A.t-sq*A.st+.03:A.t,S_=A.k?A.k[A.st?sq:0]:A.sp?SWS[w]:st===99?SWD[w]:SW[w][st%SW[w].length],h=A.sp?(A.st?.02:A.hh||.05):max(.03,A.h||.07),sw=A.st?.07:S_==='S'||S_==='D'?.2:.13,u=T<h?-.13*sin(min(1,T/h)*PI/2):ease(clamp((T-h)/sw))*.97+.03*clamp((T-h-sw)/.3),low=S_===S_.toLowerCase(),K=S_==='D'?'R':S_.toUpperCase(),o=swing(K,u);
    if(S_==='D'){q.h=o.h;q.d=o.d;q.L=mir(o.h);q.d2=mir(o.d);q.ch=[lerp(-.2,.35,u),0,0]}
    else if(low){q.L=mir(o.h);q.d2=mir(o.d);q.ch=[o.ch[0],-o.ch[1],0];q.h=[-.17,.15,.1];q.d=dirOf(.8,.5);q.lead=1}
    else{q.h=o.h;q.d=o.d;q.ch=o.ch;q.spin=o.spin;if(dual){q.L=[.17,.15,.1];q.d2=mir(dirOf(.8,.5))}}
    if(A.turns)q.spin=-TAU*A.turns*clamp(A.t/A.d);q.on=T<h+sw+.05||A.turns?1:.6;q.cut=T>=h*.5&&T<h+sw+.02||A.turns;q.big=A.big;q.st=min(1,A.t/.07)*(1-clamp((A.t-A.d*.75)/.2))}
  else if(RANGED.test(w)&&(p.rec>0||p.ch>0||p.late>0||G.t-(p.ft||-9)<.45)){const k=p.rec||0,c=min(1,p.ch||0);q.on=.45;q.d=dirOf(0,0);q.st=.6;
    if(w==='bow'){q.L=[.03,.24,.37];q.h=[.01-.05*c,.24,.3-.27*c-.05*k];q.ch=[.04,.75,0];q.aim=1}
    else if(w==='bell'){q.h=[-.08,.3,.3];q.d=dirOf(.2,sin(G.t*24)*k*.9);q.ch=[0,-.1,0]}
    else if(w==='moth'||w==='prism'){q.h=[-.05,.24,.34-.06*k];q.ch=[.05,.2,0]}
    else if(w==='staff'){q.h=[-.12,.16,.2+.12*k];q.d=dirOf(0,.35-.5*k);q.ch=[.1*k,.1,0]}
    else{q.h=[-.11,.2,.23-.08*k];q.ch=[.06-.1*k,.3,0]}}
  else if(A&&A.sp){q.h=[-.12,.36,.2];q.d=dirOf(0,1.1);q.on=.5}
  if(p.cast>0){const c=clamp(p.cast/.35),b=clamp((1-c)*5);q.L=[.06,.27,lerp(.1,.38,b)];q.d2=null;q.ch=[.08,lerp(.3,-.45,b),0];q.on=.5;q.cast=1}
  if(p.dt>0){q.h=[-.26,.0,-.1];q.d=dirOf(2.7,.1);q.L=two?null:[.26,.02,-.1];q.d2=dual?mir(q.d):null;q.on=.6;q.ch=[.25,0,0]}
  return q}
const CLOSE3={blade:1,cutters:1,maul:1,spear:1,chain:1,kiln:1};
const a_=X3(),b_=X3(),c_=X3(),d_=X3(),e_=X3(),f_=X3(),N4=()=>new THREE.Matrix4(),BM=Array.from({length:17},N4),F1=N4(),F2=N4(),W3=N4(),T1=N4(),T2=N4();
const about=(M,par,x,y,z,rx,ry,rz)=>{M.copy(par).multiply(T1.makeTranslation(x,y,z)).multiply(T1.makeRotationFromEuler(E3.set(rx,ry,rz,'YXZ'))).multiply(T1.makeTranslation(-x,-y,-z));return M};
const frame3=(M,dir,pole)=>{a_.copy(dir).normalize();b_.crossVectors(a_,pole).normalize();c_.crossVectors(b_,a_);return M.makeBasis(a_,c_,b_)};
// two pieces of an arm so that the hand ends up at h
const RFW=X3(0,0,-1);
function arm3(iu,s,J,par,h,pole){const sh=X3(J[0][0]*s,J[0][1],J[0][2]),el=X3(J[1][0]*s,J[1][1],J[1][2]),wr=X3(J[2][0]*s,J[2][1],J[2][2]),S=sh.clone().applyMatrix4(par),H=X3(...h),D=H.clone().sub(S),l1=el.distanceTo(sh),l2=wr.distanceTo(el),d=clamp(D.length(),.06,(l1+l2)*.985),n=D.normalize(),x=(l1*l1+d*d-l2*l2)/(2*d),r=sqrt(max(0,l1*l1-x*x)),pp=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),E=S.clone().addScaledVector(n,x).addScaledVector(pp,r);H.copy(S).addScaledVector(n,d);
  frame3(F1,el.clone().sub(sh),RFW);frame3(F2,E.clone().sub(S),pp);BM[iu].makeTranslation(S.x,S.y,S.z).multiply(F2).multiply(F1.transpose()).multiply(T1.makeTranslation(-sh.x,-sh.y,-sh.z));
  frame3(F1,wr.clone().sub(el),RFW);frame3(F2,H.clone().sub(E),pp);BM[iu+1].makeTranslation(E.x,E.y,E.z).multiply(F2).multiply(F1.transpose()).multiply(T1.makeTranslation(-el.x,-el.y,-el.z));BM[iu+2].copy(BM[iu+1]);return H}
const mix3=(o,k,v,f)=>o[k]=o[k]&&v?o[k].map((a,i)=>lerp(a,v[i],f)):v&&[...v];
// moves the skeleton of mesh m to where p is. Returns the places of hands and blade in the world
function pose4(m,cls,p,w,o={}){const J=MDL[cls].J,K=(o.k||1)*(cls==='leadsmith'?1.07:1),now=o.now??G.t,dt=clamp(now-(p.pt??now),0,.1);p.pt=now;
  const v=hypot(p.vx||0,p.vy||0),dash=p.dt>0,busy=p.atk||p.ch>0||p.rec>0||p.late>0||p.cast>0||p.parry>0;if(busy)p.ft=now;
  const want=dash?atan2(p.dy||0,p.dx||cos(p.a)):p.atk&&!p.atk.sp&&p.atk.a!==undefined?p.atk.a:now-(p.ft??-9)<.3||v<30?p.a:atan2(p.vy,p.vx);p.yw=p.yw===undefined?want:p.yw+angd(want,p.yw)*(1-Math.exp(-(busy?34:17)*dt));
  p.ph=(p.ph||0)+dt*(v>12?min(v,340)*.041:0);p.gait=lerp(p.gait||0,v>12?clamp(v/210,.35,1):0,1-Math.exp(-15*dt));const g=p.gait*(dash?0:1),ph=p.ph,ca=cos(p.yw),sa=sin(p.yw),vf=((p.vx||0)*ca+(p.vy||0)*sa),vs=((p.vx||0)*sa-(p.vy||0)*ca),vn=max(v,60);
  const q=pose3(p,w),C_=p.q3||(p.q3={}),f=q.on===1?1:1-Math.exp(-(q.on?40:15)*dt);const h=mix3(C_,'h',q.h,f),d=mix3(C_,'d',q.d,f),ch=mix3(C_,'ch',q.ch,f);p.spin=q.spin;const air=has('space')&&!p.atk&&!o.still;
  // legs
  const s1=sin(ph)*g,s2=-s1,lf=vf/vn,ls=vs/vn;let A1=-s1*.85*lf,A2=-s2*.85*lf,Z1=s1*.5*ls,Z2=s2*.5*ls,k1=.1+g*(.25+1.15*max(0,cos(ph))),k2=.1+g*(.25+1.15*max(0,-cos(ph)));Z1+=.03;Z2-=.03;
  const ST=C_.st=lerp(C_.st||0,q.st||0,1-Math.exp(-26*dt));if(ST>.01&&!dash){const m_=ST*(1-g*.55),sg=q.lead?1:-1;A1=lerp(A1,sg<0?-.75:.5,m_);A2=lerp(A2,sg<0?.5:-.75,m_);k1=lerp(k1,sg<0?.85:.35,m_);k2=lerp(k2,sg<0?.35:.85,m_)}
  if(dash){A1=-1.05;k1=1.5;A2=.75;k2=.5}else if(air){A1=lerp(A1,-.45,.7);k1=lerp(k1,.9,.7);A2=lerp(A2,.2,.7);k2=lerp(k2,.7,.7)}
  const fl=p.fl>0?clamp(p.fl*5,0,1):0,ln=C_.ln=lerp(C_.ln||0,dash?.62:clamp(vf/272,-1,1)*.2*(1-ST*.4),1-Math.exp(-14*dt)),sd=C_.sd=lerp(C_.sd||0,dash?0:clamp(vs/272,-1,1)*-.12+angd(want,p.yw)*.12,1-Math.exp(-10*dt));
  BM[0].identity();about(BM[0],BM[0],0,-.02,0,ln*.45,sin(ph)*.12*g+ch[1]*.25,sd);about(BM[1],BM[0],0,.07,0,ln*.55+ch[0]-fl*.3,-sin(ph)*.2*g+ch[1]*.8,ch[2]+cos(ph)*.03*g);about(BM[2],BM[1],0,.32,-.01,-ln*.7-ch[0]*.5+fl*.25,-ch[1]*.75,0);
  const lg=(i,s,A,Z,k)=>{about(BM[i],BM[0],J[3][0]*s,J[3][1],J[3][2],A,0,Z);about(BM[i+1],BM[i],J[4][0]*s,J[4][1],J[4][2],k,0,0);about(BM[i+2],BM[i+1],J[5][0]*s,J[5][1],J[5][2],clamp(-(A+k)*.55-ln*.3,-.7,.5),0,-Z*.6);return a_.set(J[5][0]*s,J[5][1]-.055,.02).applyMatrix4(BM[i+2]).y};
  const low=min(lg(9,1,A1,Z1,k1),lg(12,-1,A2,Z2,k2));let dy=dash?.03:-.495-low+(g>.5?abs(sin(ph))*.02:0);if(air)dy+=.09+.04*sin((p.t||0)*2);C_.dy=dy=lerp(C_.dy??dy,dy,1-Math.exp(-30*dt));
  // the coat follows a moment later
  const ct=clamp(vf/272,-1.2,1.6)*.42+(dash?.5:0)+s1*s1*.12-ln*.45,cz=clamp(vs/272,-1,1)*-.22-angd(want,p.yw)*.3;C_.cv=(C_.cv||0)+((ct-(C_.c||0))*190-(C_.cv||0)*15)*dt;C_.c=clamp((C_.c||0)+C_.cv*dt,-.7,1.2);C_.zv=(C_.zv||0)+((cz-(C_.z||0))*150-(C_.zv||0)*13)*dt;C_.z=clamp((C_.z||0)+C_.zv*dt,-.7,.7);about(BM[15],BM[0],0,.02,-.03,C_.c,0,C_.z);BM[16].copy(BM[15]);
  // hands. Places are in the turned chest's space, so blows carry the whole body
  const tw=X3(...h),dd=X3(...d).normalize();let L=q.L;const two=TWO.test(w)&&!q.cast&&!o.noW;if(two)L=[tw.x+dd.x*.17,tw.y+dd.y*.17,tw.z+dd.z*.17];else if(!L){const s=-s1;L=[.2+.02*g,-.01+abs(s)*.07*g+.015*sin((p.t||0)*2.3),.05+s*.17+.03*g];if(ST>.05)L=L.map((a,i)=>lerp(a,[.22,.1,-.08][i],ST))}
  L=two||q.on===1&&q.L?[...L]:mix3(C_,'L',L,1-Math.exp(-(q.on?34:16)*dt));C_.L=[...L];const lnm=X3(0,0,0);
  // lean carries the hands too
  const Rl=T2.makeRotationX(ln);tw.applyMatrix4(Rl);dd.transformDirection(Rl);const Lv=X3(...L).applyMatrix4(Rl);
  const HR=arm3(6,-1,J,BM[1],[tw.x,tw.y,tw.z],e_.set(-.75,-.55,-.5)).clone(),HL=arm3(3,1,J,BM[1],[Lv.x,Lv.y,Lv.z],f_.set(.75,-.55,-.5)).clone();
  // into the world
  const S=HT*K;W3.makeTranslation(p.x,(p.gz||0)+(p.z||0)+(p.down?8:0),p.y).multiply(T1.makeRotationX(o.up?0:-.16));if(p.down)W3.multiply(T1.makeRotationY(PI/2-p.yw)).multiply(T1.makeRotationX(-PI/2*.96)).multiply(T1.makeScale(S,S,S));else W3.multiply(T1.makeRotationY(PI/2-p.yw+q.spin)).multiply(T1.makeScale(S,S,S)).multiply(T1.makeTranslation(0,.5+dy,0));
  for(let i=0;i<17;i++)m.B[i].matrixWorld.multiplyMatrices(W3,BM[i]);
  const R={h:HR.applyMatrix4(W3),l:HL.applyMatrix4(W3),d:dd.transformDirection(W3),S,q,ln};if(q.d2)R.d2=X3(...q.d2).transformDirection(W3);return R}
// where a held weapon is: along d, flat side towards the camera as far as it can be
const camD3=X3(),WM=new THREE.Matrix4();
function wmat(M,at,d,K,ver){V3.bill&&camD3.setFromMatrixColumn(V3.bill,2);a_.copy(d);if(ver){b_.set(0,1,0).addScaledVector(d,-d.y).normalize();c_.crossVectors(a_,b_)}else{c_.copy(camD3).addScaledVector(d,-camD3.dot(d));if(c_.lengthSq()<.02)c_.set(0,1,0).addScaledVector(d,-d.y);c_.normalize();b_.crossVectors(c_,a_)}
  M.makeBasis(a_,b_,c_);M.setPosition(at.x,at.y,at.z);return M.multiply(T1.makeScale(K,K,K))}
const TIP={blade:100,cutters:52,maul:76,spear:95,chain:38,kiln:18,bow:10,needle:40,prism:14,pipe:75,bell:10,moth:10,staff:68};
function held3(R,w,cb){const K=R.S/112,one=(at,d)=>{if(/prism|bell|moth/.test(w)){const y=w==='bell'?-21:-17;WM.makeRotationY(p3yaw(R)).setPosition(at.x,at.y,at.z).multiply(T1.makeScale(K,K,K));if(w==='bell')WM.multiply(T1.makeRotationX(d.y*.8));if(w==='prism')WM.multiply(T1.makeRotationZ(PI/2)).multiply(T1.makeTranslation(-19,0,0));else WM.multiply(T1.makeTranslation(0,y,0));cb(w,WM);return}wmat(WM,at,d,K,w==='bow');cb(w,WM)};
  if(w==='bow'){const d=d0_.copy(R.d);if(R.q.aim){d.copy(R.l).sub(R.h).setY(0);d.lengthSq()<4?d.copy(R.d):d.normalize()}one(R.l,d.clone())}else one(R.h,R.d);if(R.d2)one(R.l,R.d2);
  return b0_.copy(R.h).addScaledVector(R.d,TIP[w]*K)}
const p3yaw=R=>atan2(R.d.x,R.d.z);
const b0_=X3(),d0_=X3();
const DYE3=DYES.map(d=>{if(!d[1])return null;const c=new THREE.Color(d[1]).convertSRGBToLinear();return[c.r,c.g,c.b].map(v=>.25+v*1.35)});
function hero(p,cls,w,o={}){if(!MDL[cls]||!V3.r)return;mdlGeo(cls);const m=take3(cls);m.matrix.identity();m.x.matrix.identity();const R=pose4(m,cls,p,w,o),b={x:p.x,y:p.y,z:p.gz||0};
  look3(m,b,{a:o.a,xray:o.xr||0,hit:o.gh?.5:p.fl>0?.35:o.wh||0,tint:o.gh?[.35,.95,.85]:undefined,lit:o.gh?.8:0,noShadow:o.gh,dye:o.dark?[.42,.1,.1]:DYE3[p.dye||0]});
  if(o.noW||p.down)return;const tip=held3(R,w,(n,M)=>arm3d(n,M,b,{a:o.a,hit:o.dark?.4:0,tint:[.35,.03,.05]})).clone();
  const q=R.q;
  if(w==='bow'&&p.ch>0){const c=min(1,p.ch);rod(R.h,b0_.copy(R.h).lerp(R.l,1.35),2.2,c>=1?'#ffe9b0':'#9fe0ff');gw(b0_.x,b0_.z,b0_.y,14+14*c,c>=1?'#ffe9b0':'#9fe0ff',.8*c)}
  if(w==='chain'){const sp=p.atk&&!p.atk.sp&&p.atk.w===w,e=b0_.copy(tip);if(sp)e.addScaledVector(R.d,66*clamp(p.atk.t/.1));else e.set(tip.x-(p.vx||0)*.05,tip.y-18,tip.z-(p.vy||0)*.05);const E=e.clone();rod(tip,E,1.6,'#8d8378');arm3d('lantern',WM.makeRotationY(G.t*(sp?9:1)).setPosition(E.x,E.y-8,E.z),b,{a:o.a,lit:.3});gw(E.x,E.z,E.y,sp?52:30,'#ff9d4a',.7);tip.copy(E)}
  if(q.cast)gw(R.l.x,R.l.z,R.l.y,34,'#ffd9a0',.9);if(w==='kiln'){gw(R.h.x,R.h.z,R.h.y,q.cut?40:20,'#ff6a2e',.7);gw(R.l.x,R.l.z,R.l.y,q.cut?40:20,'#ff6a2e',.7)}if(w==='staff')gw(tip.x,tip.z,tip.y,26+20*(p.rec||0),'#ff8a3c',.7);
  p.R3=R;if(o.a!==undefined&&!o.trail)return;
  // where the edge has been, for the ribbon of light behind it
  if(q.cut){const T_=p.trail||(p.trail=[]),lf=q.lead,n={h:(lf?R.l:R.h).clone(),d:(lf&&R.d2?R.d2:R.d).clone(),r:lf?TIP[w]*R.S/112:tip.distanceTo(R.h),t:G.t},pv=T_[T_.length-1];
    if(pv&&G.t-pv.t<.07&&G.t>pv.t){const a=pv.d.angleTo(n.d),k=min(16,floor(a/.13));for(let i=1;i<k;i++){const u=i/k;T_.push({h:pv.h.clone().lerp(n.h,u),d:pv.d.clone().lerp(n.d,u).normalize(),r:lerp(pv.r,n.r,u),t:lerp(pv.t,n.t,u)})}}
    if(!pv||G.t>pv.t)T_.push(n);while(T_.length>64)T_.shift()}
  if((p.ch||0)>0&&HOLD[w]){const c=min(1,p.ch);gw(tip.x,tip.z,tip.y,16+20*c,c>=1?'#fff1c9':'#e8873a',.55)}}
// a thin straight thing between two places
function rod(a,b,r,c){const m=V3.take('rod'+c,()=>{const g=new THREE.CylinderGeometry(1,1,1,6);g.translate(0,.5,0);const q=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear()}));q.frustumCulled=false;return q});a_.copy(b).sub(a);const l=a_.length()||1;a_.divideScalar(l);m.matrix.makeRotationFromQuaternion(Q_.setFromUnitVectors(UP_,a_)).scale(V_.set(r,l,r)).setPosition(a.x,a.y,a.z)}
const Q_=Q3(),UP_=X3(0,1,0);
const TRC={blade:'#ffa24e',cutters:'#a7ecff',maul:'#b9a4ff',spear:'#e3d3ff',chain:'#ff9d4a',kiln:'#ff6a2e'};
// the ribbon: bright at the edge, fading towards the hand and with time
function trail(p,w){const L=(p.trail||[]).filter(q=>G.t-q.t<.2);p.trail=L;if(L.length<2||!V3.r)return;const N=64,c=TRC[w]||'#ffcf8a',m=V3.take('tr'+c,()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*9),3));g.setAttribute('e',new THREE.BufferAttribute(new Float32Array(N*6),2));const ix=[];for(let i=0;i<N-1;i++)for(const j of[0,1]){const a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3)}g.setIndex(ix);
    const q=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(c).convertSRGBToLinear()}},vertexShader:'attribute vec2 e;varying vec2 v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;void main(){float a=v.x*v.x,k=pow(v.y,2.6);gl_FragColor=vec4((c*k*1.5+vec3(1.)*pow(v.y,14.)*1.6)*a,1.);}'}));q.renderOrder=11;q.frustumCulled=false;return q});
  m.matrix.identity();const P_=m.geometry.attributes.position,E=m.geometry.attributes.e,n=L.length;for(let i=0;i<N;i++){const q=L[min(i,n-1)],k=i<n?1-(G.t-q.t)/.2:0;for(let j=0;j<3;j++){const r=q.r*[.25,.7,1.04][j];P_.setXYZ(i*3+j,q.h.x+q.d.x*r,q.h.y+q.d.y*r,q.h.z+q.d.z*r);E.setXY(i*3+j,k,[0,.6,1][j])}}
  P_.needsUpdate=E.needsUpdate=true;m.geometry.setDrawRange(0,(n-1)*12)}
