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
const own3=()=>({uB:{value:new THREE.Vector4()},uHit:{value:new THREE.Vector4(1,1,1,0)},uA:{value:1},uLit:{value:0},uDye:{value:X3(1,1,1)},uG:{value:new THREE.Vector4()},uK:{value:new THREE.Vector4(-1,0,1,0)},uTm:{value:0},uCut:{value:new THREE.Vector4(0,0,0,0)},uSt:{value:0}});
// a mesh of model n, ready to be posed. Heroes get 17 bones
function mdlMesh(n,mat){const g=mdlGeo(n),h=!!MDL[n].j,q=h?new THREE.SkinnedMesh(g,mat):new THREE.Mesh(g,mat);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.matrixAutoUpdate=false;
  if(h){q.B=Array.from({length:17},()=>({matrixWorld:new THREE.Matrix4()}));q.bind(new THREE.Skeleton(q.B,q.B.map(()=>new THREE.Matrix4())),new THREE.Matrix4())}return q}
function take3(n,xr){return V3.take('M'+n,()=>{const own=own3(),q=mdlMesh(n,V3.mat(mdlMap(n),'mdl',{own})),x=mdlMesh(n,V3.xray(null,own));x.castShadow=x.receiveShadow=false;x.renderOrder=5;q.renderOrder=1;const l=mdlMesh(n,V3.ink(own));l.castShadow=l.receiveShadow=false;if(q.B){x.skeleton=l.skeleton=q.skeleton;x.B=q.B}q.add(x,l);q.x=x;q.l=l;return q})}
function look3(m,b,o){const u=m.material.own;u.uB.value.set(b.x,b.y,b.z,0);u.uHit.value.set(...(o.tint||[1,1,1]),o.hit||0);u.uA.value=o.a??1;u.uLit.value=o.lit||0;u.uSt.value=o.st||0;m.l.visible=(o.a??1)>.9&&!(o.lit<0)&&!o.cut;u.uDye.value.set(...(o.dye||[1,1,1]));m.castShadow=!o.noShadow&&(o.a??1)>.4;m.x.visible=!!o.xray;if(o.xray)m.x.material.color.set(o.xray);return u}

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
const ease=t=>1-(1-t)*(1-t)*(1-t),dirOf=(d,e)=>[-sin(d)*cos(e),sin(e),cos(d)*cos(e)];
const mir=v=>[-v[0],v[1],v[2]];
// where the hands are while something is held out in front. The hero is 1 tall, looks along z, its right hand is at minus x
function pose3(p,w){const t=p.t||0,q={ch:[0,0,0],L:null};
  if(w==='bow'){q.L=[.13,.05,.17];q.h=[-.16,.02,.1];q.d=[0,0,1]}else if(w==='pipe'){q.h=[-.15,.07,.13];q.d=dirOf(-.25,.15)}else{q.h=[-.14,.12+.012*sin(t*2.6),.23];q.d=[0,0,1]}
  if(p.rec>0||p.ch>0||p.late>0||G.t-(p.ft||-9)<.45){const k=p.rec||0,c=min(1,p.ch||0);q.d=dirOf(0,0);q.on=.45;
    if(w==='bow'){q.L=[.03,.24,.37];q.h=[.01-.05*c,.24,.3-.27*c-.05*k];q.ch=[.04,.75,0];q.aim=1}
    else if(w==='bell'){q.h=[-.08,.3,.3];q.d=dirOf(.2,sin(G.t*24)*k*.9);q.ch=[0,-.1-.5*k,0]}
    else if(w==='moth'||w==='prism'){q.h=[-.05,.24,.34-.06*k];q.ch=[.05,.2-.4*k,0]}
    else{q.h=[-.11,.2,.23-.08*k];q.ch=[.06-.16*k,.3-.3*k,0]}}
  return q}
const a_=X3(),b_=X3(),c_=X3(),d_=X3(),e_=X3(),f_=X3(),N4=()=>new THREE.Matrix4(),BM=Array.from({length:17},N4),F1=N4(),F2=N4(),W3=N4(),T1=N4(),T2=N4();
const about=(M,par,x,y,z,rx,ry,rz)=>{M.copy(par).multiply(T1.makeTranslation(x,y,z)).multiply(T1.makeRotationFromEuler(E3.set(rx,ry,rz,'YXZ'))).multiply(T1.makeTranslation(-x,-y,-z));return M};
const frame3=(M,dir,pole)=>{a_.copy(dir).normalize();b_.crossVectors(a_,pole).normalize();c_.crossVectors(b_,a_);return M.makeBasis(a_,c_,b_)};
// two pieces of an arm so that the hand ends up at h
const RFW=X3(0,0,-1);
function arm3(iu,s,J,par,h,pole){const sh=X3(J[0][0]*s,J[0][1],J[0][2]),el=X3(J[1][0]*s,J[1][1],J[1][2]),wr=X3(J[2][0]*s,J[2][1],J[2][2]),S=sh.clone().applyMatrix4(par),H=X3(...h),D=H.clone().sub(S),l1=el.distanceTo(sh),l2=wr.distanceTo(el),d=clamp(D.length(),.06,(l1+l2)*.985),n=D.normalize(),x=(l1*l1+d*d-l2*l2)/(2*d),r=sqrt(max(0,l1*l1-x*x)),pp=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),E=S.clone().addScaledVector(n,x).addScaledVector(pp,r);H.copy(S).addScaledVector(n,d);
  frame3(F1,el.clone().sub(sh),RFW);frame3(F2,E.clone().sub(S),pp);BM[iu].makeTranslation(S.x,S.y,S.z).multiply(F2).multiply(F1.transpose()).multiply(T1.makeTranslation(-sh.x,-sh.y,-sh.z));
  frame3(F1,wr.clone().sub(el),RFW);frame3(F2,H.clone().sub(E),pp);BM[iu+1].makeTranslation(E.x,E.y,E.z).multiply(F2).multiply(F1.transpose()).multiply(T1.makeTranslation(-el.x,-el.y,-el.z));BM[iu+2].copy(BM[iu+1]);return H}
const mix3=(o,k,v,f)=>o[k]=o[k]&&v?o[k].map((a,i)=>lerp(a,v[i],f)):v&&[...v];
// where a held weapon is: along d, flat side towards the camera as far as it can be
const camD3=X3(),WM=new THREE.Matrix4();
function wmat(M,at,d,K,ver){V3.bill&&camD3.setFromMatrixColumn(V3.bill,2);a_.copy(d);if(ver){b_.set(0,1,0).addScaledVector(d,-d.y).normalize();c_.crossVectors(a_,b_)}else{c_.copy(camD3).addScaledVector(d,-camD3.dot(d));if(c_.lengthSq()<.02)c_.set(0,1,0).addScaledVector(d,-d.y);c_.normalize();b_.crossVectors(c_,a_)}
  M.makeBasis(a_,b_,c_);M.setPosition(at.x,at.y,at.z);return M.multiply(T1.makeScale(K,K,K))}
const TIP={blade:86,cutters:52,maul:76,spear:95,chain:38,kiln:18,bow:10,needle:40,prism:14,pipe:75,bell:10,moth:10,staff:68};
function held3(R,w,cb){const K=R.S/112,one=(at,d)=>{if(/prism|bell|moth/.test(w)){const y=w==='bell'?-21:-17;WM.makeRotationY(p3yaw(R)).setPosition(at.x,at.y,at.z).multiply(T1.makeScale(K,K,K));if(w==='bell')WM.multiply(T1.makeRotationX(d.y*.8));if(w==='prism')WM.multiply(T1.makeRotationZ(PI/2)).multiply(T1.makeTranslation(-19,0,0));else WM.multiply(T1.makeTranslation(0,y,0));cb(w,WM);return}wmat(WM,at,d,K,w==='bow');cb(w,WM)};
  if(w==='bow'){const d=d0_.copy(R.d);if(R.q.aim){d.copy(R.l).sub(R.h).setY(0);d.lengthSq()<4?d.copy(R.d):d.normalize()}one(R.l,d.clone())}else one(R.h,R.d);if(R.d2)one(R.l,R.d2);
  return b0_.copy(R.h).addScaledVector(R.d,TIP[w]*K)}
const p3yaw=R=>atan2(R.d.x,R.d.z);
const b0_=X3(),d0_=X3();
const DYE3=DYES.map(d=>{if(!d[1])return null;const c=new THREE.Color(d[1]).convertSRGBToLinear();return[c.r,c.g,c.b].map(v=>.25+v*1.35)});
function hero(p,cls,w,o={}){if(!MDL[cls]||!V3.r)return;mdlGeo(cls);const m=take3(cls);m.matrix.identity();m.x.matrix.identity();const f=formOf(cls,o.form||p.formT>G.t&&p.form||Shift.id),R=pose4(m,cls,p,w,o,f),b={x:p.x,y:p.y,z:p.gz||0};
  const L_={a:o.a,xray:o.xr||0,hit:p.fl>0?.35:o.wh||0,tint:o.gh?[.55,.75,1.1]:undefined,lit:o.gh?-1:0,noShadow:o.gh,dye:o.dark&&cls!=='broke'?[.42,.1,.1]:DYE3[p.dye||0],st:f.st};look3(m,b,L_);if(!o.gh)grow(m,cls,f,b,o);
  if(o.noW||p.down)return;const tip=held3(R,w,(n,M)=>arm3d(n,M,b,{a:o.a,st:f.st,hit:o.dark?.4:0,tint:[.35,.03,.05]})).clone();
  const q=R.q;
  if(w==='bow'&&p.ch>0){const c=min(1,p.ch);rod(R.h,b0_.copy(R.h).lerp(R.l,1.35),2.2,c>=1?'#ffe9b0':'#9fe0ff');gw(b0_.x,b0_.z,b0_.y,14+14*c,c>=1?'#ffe9b0':'#9fe0ff',.8*c)}
  if(w==='chain'){const sp=p.atk&&!p.atk.sp&&p.atk.w===w,e=b0_.copy(tip);if(sp)e.addScaledVector(R.d,66*clamp(p.atk.t/.1));else e.set(tip.x-(p.vx||0)*.05,tip.y-18,tip.z-(p.vy||0)*.05);const E=e.clone();rod(tip,E,1.6,'#8d8378');arm3d('lantern',WM.makeRotationY(G.t*(sp?9:1)).setPosition(E.x,E.y-8,E.z),b,{a:o.a,lit:.3});gw(E.x,E.z,E.y,sp?52:30,'#ff9d4a',.7);tip.copy(E)}
  if(q.cast)gw(R.l.x,R.l.z,R.l.y,34,'#ffd9a0',.9);if(w==='kiln'){gw(R.h.x,R.h.z,R.h.y,q.cut?25:17,'#ff6a2e',.45);gw(R.l.x,R.l.z,R.l.y,q.cut?25:17,'#ff6a2e',.45)}if(w==='staff')gw(tip.x,tip.z,tip.y,26+20*(p.rec||0),'#ff8a3c',.7);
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
function trail(p,w){const L=(p.trail||[]).filter(q=>G.t-q.t<.17);p.trail=L;if(L.length<2||!V3.r)return;const N=64,c=TRC[w]||'#ffcf8a',m=V3.take('tr'+c,()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*9),3));g.setAttribute('e',new THREE.BufferAttribute(new Float32Array(N*6),2));const ix=[];for(let i=0;i<N-1;i++)for(const j of[0,1]){const a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3)}g.setIndex(ix);
    const q=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(c).convertSRGBToLinear()}},vertexShader:'attribute vec2 e;varying vec2 v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 c;void main(){float e=pow(v.y,3.2),s=.72+.28*sin(v.y*46.+sin(v.y*17.)*3.),a=pow(v.x,1.5);gl_FragColor=vec4((c*e*s*1.15+mix(c,vec3(1.),.7)*pow(v.y,22.)*1.5*v.x)*a,1.);}'}));q.renderOrder=11;q.frustumCulled=false;return q});
  m.matrix.identity();const P_=m.geometry.attributes.position,E=m.geometry.attributes.e,n=L.length;for(let i=0;i<N;i++){const q=L[min(i,n-1)],k=i<n?1-(G.t-q.t)/.17:0;for(let j=0;j<3;j++){const r=q.r*[.35,.85,1.3][j];P_.setXYZ(i*3+j,q.h.x+q.d.x*r,q.h.y+q.d.y*r,q.h.z+q.d.z*r);E.setXY(i*3+j,k,[0,.6,1][j])}}
  P_.needsUpdate=E.needsUpdate=true;m.geometry.setDrawRange(0,(n-1)*12)}
