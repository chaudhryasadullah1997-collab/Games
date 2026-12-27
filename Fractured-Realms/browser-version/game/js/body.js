'use strict';
// ---------- how heroes move: recorded movement (clips.js) for legs, blows, dodges and hits, laid over each other and put on our skeletons ----------
// a blow: clip, first frame of the wind-up, the blade starts to fly, it has landed, last frame. [.., 1] plays it backwards
const BLOW={cut:['1H_Slice_Diagonal',4,10.5,15,29],back:['1H_Slice_Diagonal',18,15,10.5,2],chop:['1H_Chop',5,16.5,20,31],stab:['1H_Stab',3,9.5,13,36],up:['1H_Chop',27,20.5,16,6],
  cut2:['2H_Slice',4,10.5,14,30],chop2:['2H_Chop',9,20,27.5,46],stab2:['2H_Stab',3,9.5,13,40],spin2:['2H_Spin',13,18,37,56],round:['2H_Spinning',0,0,20,20],
  chopD:['Dualwield_Chop',4,12.5,18.5,36],cutD:['Dualwield_Slice',6,15,25,34],stabD:['Dualwield_Stab',2,10,13,36]};
// what each letter of a combo is. R and L cuts, O over the head, U upward, T thrust, S spin, D both hands; small letters are the other hand
const LET={one:{R:'cut',L:'back',O:'chop',U:'up',T:'stab',S:'spin2',D:'chopD'},two:{R:'cut2',L:'cut2',O:'chop2',U:'cut2',T:'stab2',S:'spin2',D:'chop2'},dual:{R:'cut',L:'back',O:'chop',U:'up',T:'stab',S:'cutD',D:'cutD'},fist:{R:'cut',L:'back',O:'chop',U:'up',T:'stab',S:'cutD',D:'stabD'}};
const SW={blade:'RLO',cutters:'RrRrD',maul:'O',spear:'TTS',chain:'RLS',kiln:'TtUD'},SWD={blade:'T',cutters:'S',maul:'O',spear:'T',chain:'S',kiln:'D'},SWS={blade:'R',cutters:'D',maul:'U',spear:'T',chain:'R',kiln:'U'};
const hand_=w=>w==='kiln'?'fist':DUAL.test(w)?'dual':TWO.test(w)?'two':'one';
const POSE=()=>new Float32Array(63),PA=POSE(),PB=POSE(),PC=POSE(),PD=POSE(),HH=.42; // 15 rotations, then where the hips are in leg lengths
const SIDE=[0,1,2,6,7,8,3,4,5,12,13,14,9,10,11],mt_=POSE();
function clipAt(o,n,f,mir,loop){const[c,L]=CLIP[n];f=loop?((f%(L-1))+L-1)%(L-1):clamp(f,0,L-1);const i=min(L-2,floor(f)),u=f-i,a=(c+i)*63,t=mir?mt_:o;for(let j=0;j<63;j++)t[j]=(CLIPD[a+j]*(1-u)+CLIPD[a+63+j]*u)/32767*(j>59?4:1);
  if(mir){for(let b=0;b<15;b++){const s=SIDE[b]*4,d=b*4;o[d]=t[s];o[d+1]=-t[s+1];o[d+2]=-t[s+2];o[d+3]=t[s+3]}o[60]=-t[60];o[61]=t[61];o[62]=t[62]}return o}
// o becomes k of the way from o to b, for bones i0 up to i1
function mixP(o,b,k,i0=0,i1=15){if(k<=0)return o;for(let i=i0*4;i<i1*4;i+=4){const s=o[i]*b[i]+o[i+1]*b[i+1]+o[i+2]*b[i+2]+o[i+3]*b[i+3]<0?-k:k;let l=0;for(let j=i;j<i+4;j++){o[j]=o[j]*(1-k)+b[j]*s;l+=o[j]*o[j]}l=1/sqrt(l||1);for(let j=i;j<i+4;j++)o[j]*=l}
  if(i0===0)for(let j=60;j<63;j++)o[j]=lerp(o[j],b[j],k);return o}
const qa=Q3(),qb=Q3(),YAX=X3(0,1,0);
const turnP=(o,q,i0,i1)=>{for(let i=i0;i<i1;i++){qa.fromArray(o,i*4).premultiply(q).toArray(o,i*4)}};
const still=(o,w,t)=>{if(TWO.test(w)&&w!=='pipe')return clipAt(o,'2H_Idle',t*26,0,1);clipAt(o,'uIdle',t*30,0,1);if(!RANGED.test(w))mixP(o,clipAt(PD,'Idle',t*26,0,1),.8,1,9);return o};
// how far a blow is: the wind-up slows down at its end, the cut itself is over in a few frames, then it follows through
const FLY=.085;
function blowF(b,t,h){const[,a,s,e,z]=b;if(t<h-.02)return lerp(a,s,Math.pow(clamp(t/max(.02,h-.02)),.6));const u=(t-h+.02)/FLY;return u<1?lerp(s,e,u):e+(z-e)*(1-Math.exp(-(t-h+.02-FLY)*3.4))}
// what the body is busy with. Returns null, or {key, f: write the pose, legs: how much of it the legs get, xf: seconds to get into it}
function busyWith(p,w,C_,now){
  const A=p.atk;
  if(p.down)return{key:'down',f:o=>clipAt(o,'Death_A',(C_.kt||0)*40),legs:1,xf:.05,solid:1};
  if(p.dt>0||now<(C_.dEnd||0)){const k=p.dt>0?1-p.dt/(p.dm||.17):1+(1-(C_.dEnd-now)/.16);return{key:'dash',f:o=>clipAt(o,'Dodge_Forward',1+k*5),legs:p.dt>0?1:.9,xf:.045,solid:p.dt>0}}
  if(A&&(A.w===w||A.sp)&&!RANGED.test(w)){const T=LET[hand_(w)],free=A.done&&w==='maul'&&!A.sp&&A.h<.1,sq=A.st?min(A.k.length-1,floor(A.t/A.st)):0,l=A.k?A.k[A.st?sq:0]:A.sp?SWS[w]:A.i===99?SWD[w]:SW[w][A.i%SW[w].length],b0=BLOW[A.turns?'round':T[l.toUpperCase()]],b=free?[b0[0],b0[2]-1,...b0.slice(2)]:b0,mir=l!==l.toUpperCase(),h=A.sp?(A.st?.03:A.hh||.05):A.h,t=A.st?A.t-sq*A.st+.012:A.t;
    return{key:'a'+(A.id||(A.id=++C_n))+sq,f:o=>clipAt(o,b[0],A.turns?A.t*36:blowF(b,t,h),mir,A.turns),legs:1,xf:A.st?.02:.05,cut:A.turns||t>h-.03&&t<h+FLY+.03,lead:mir||l==='D'&&t>h+.05,big:A.big,both:/[SD]/.test(l)&&DUAL.test(w),blow:1}}
  if(p.ch>0&&w==='maul'){const c=min(1,p.ch);return{key:'charge',f:o=>{clipAt(o,'2H_Chop',4+15*c);if(c>=1)o[61]+=sin(G.t*60)*.012},legs:1,xf:.08}}
  if(p.parry>0)return{key:'parry',f:o=>clipAt(o,'Block',9),legs:1,xf:.04};
  if(p.cast>0)return{key:'cast',f:o=>clipAt(o,'Spellcast_Shoot',7+(1-clamp(p.cast/.35))*15),legs:.8,xf:.05,cast:1};
  if(p.fl>0)C_.ht=now;if(now-(C_.ht??-9)<.24&&!RANGED.test(w))return{key:'hit',f:o=>clipAt(o,'Hit_A',2+(C_.kt||0)*34),legs:.8,xf:.04};
  if(A&&A.sp)return{key:'sp',f:o=>clipAt(o,'Spellcast_Shoot',8+A.t*40),legs:.6,xf:.05,cast:1};
  return null}
let C_n=0;
const armQ={};
// turning each bone from how our model stands to how the recorded one stood
function restQ(cls){if(armQ[cls])return armQ[cls];const J=MDL[cls].J,q=[],d=(a,b,s)=>X3((J[b][0]-J[a][0])*s,J[b][1]-J[a][1],J[b][2]-J[a][2]).normalize(),to=(v,x,y,z)=>Q3().setFromUnitVectors(v,X3(x,y,z).normalize());
  for(let i=0;i<15;i++)q.push(Q3());for(const[i,s]of[[3,1],[6,-1]]){q[i]=to(d(0,1,s),s,0,0);q[i+1]=to(d(1,2,s),s,0,0);q[i+2]=q[i+1]}for(const[i,s]of[[9,1],[12,-1]]){q[i]=to(d(3,4,s),0,-1,.01);q[i+1]=to(d(4,5,s),0,-1,-.09)}return armQ[cls]=q}
// moves the skeleton of mesh m to where p is. Returns the places of hands and blade in the world
function pose4(m,cls,p,w,o={},fm=FORM.shadow){const J=MDL[cls].J,RQ_=restQ(cls),K=(o.k||1)*(cls==='leadsmith'?1.07:1),now=o.now??G.t,dt=clamp(now-(p.pt??now),0,.1);p.pt=now;const C_=p.q3||(p.q3={cur:POSE(),from:POSE(),key:'',kt:9,xf:.01,vx:0,vy:0,new:1});
  const vx=p.vx||0,vy=p.vy||0,v=hypot(vx,vy),dash=p.dt>0;if(dash)C_.dEnd=now+.16;else if(v>60&&!(p.dEnd>0))C_.dEnd=min(C_.dEnd||0,now+.05);
  if(p.pose){PA.set(p.pose);C_.dy=undefined}const act=p.pose?null:busyWith(p,w,C_,now),rng=RANGED.test(w)&&!o.noW,busy=act&&act.key!=='hit'||p.ch>0||p.rec>0||p.late>0;if(busy)p.ft=now;
  const mv=atan2(vy,vx),want=dash?atan2(p.dy||0,p.dx||cos(p.a)):p.atk&&!p.atk.sp&&p.atk.a!==undefined?p.atk.a:now-(p.ft??-9)<.22||v<30?p.a:mv;p.yw=p.yw===undefined?want:p.yw+angd(want,p.yw)*(1-Math.exp(-(busy?38:15)*dt));
  // legs: standing, walking, running, turned to where we go; backwards when that is shorter
  const gt=v>14&&!dash?clamp(v/120,.3,1):0;C_.g=lerp(C_.g||0,gt,1-Math.exp(-(gt?16:11)*dt));const g=C_.g;let th=v>14?angd(mv,p.yw):0;const bk=Math.abs(th)>1.9;if(bk)th=angd(th+PI,0);C_.th=(C_.th||0)+angd(th,C_.th||0)*(1-Math.exp(-14*dt));
  const run_=clamp((v-105)/110),cyc=lerp(80,262,run_)*K;p.ph=(p.ph||0)+(bk?-1:1)*v*dt/cyc;const P0=PA;if(!p.pose)still(P0,w,p.t||now);
  if(g>.01){clipAt(PB,'uJog_Fwd',p.ph*28,0,1);if(v>250)mixP(PB,clipAt(PC,'uSprint',p.ph*20,0,1),.45);if(run_<1)mixP(PB,clipAt(PC,'uWalk',p.ph*40,0,1),1-run_);if(Math.abs(C_.th)>.02){turnP(PB,qb.setFromAxisAngle(YAX,-C_.th),9,15);turnP(PB,qb.setFromAxisAngle(YAX,-C_.th*.8),0,1);turnP(PB,qb.setFromAxisAngle(YAX,-C_.th*.25),1,9)}mixP(P0,PB,g)}
  const air=(has('space')||p.air>0)&&!o.still;if(air)mixP(P0,clipAt(PB,'Jump_Idle',now*26,0,1),has('space')?.75:1);
  let legs=0;if(act){act.f(PB);legs=act.solid?1:act.legs*(1-g*.86);mixP(P0,PB,legs,0,1);mixP(P0,PB,legs,9,15);mixP(P0,PB,1,1,9);if(act.key==='hit')mixP(P0,still(PC,w,now),.25,3,9)}
  // from one thing into the next without a jump
  const key=act?act.key:'';if(key!==C_.key){C_.from.set(C_.cur);C_.xf=act?act.xf:C_.key[0]==='a'?.2:.13;C_.key=key;C_.kt=0}else C_.kt+=dt;if(C_.new){C_.kt=9;C_.new=0;C_.vx=vx;C_.vy=vy}
  if(C_.kt<C_.xf){const u=C_.kt/C_.xf;PC.set(C_.from);mixP(PC,P0,u*u*(3-2*u));P0.set(PC)}C_.cur.set(P0);
  // leaning into speeding up, braking and turning
  const ca=cos(p.yw),sa=sin(p.yw),kv=1-Math.exp(-9*dt);const ax=vx-C_.vx,ay=vy-C_.vy;C_.vx+=ax*kv;C_.vy+=ay*kv;const af=clamp((ax*ca+ay*sa)/300,-1,1),as=clamp((ax*sa-ay*ca)/300,-1,1),ln=dash?.1:af*.17*(1-legs*.6),sd=dash?0:-as*.2;
  const q={spin:0,cut:act&&act.cut,lead:act&&act.lead,big:act&&act.big,cast:act&&act.cast,on:act&&act.blow},R0=T2.makeRotationFromEuler(E3.set(ln,0,sd)),F=(i,par,x,y,z)=>{a_.set(x,y,z);if(par)a_.applyMatrix4(BM[par-1]);qa.fromArray(P0,i*4).multiply(RQ_[i]);BM[i].makeRotationFromQuaternion(qa).setPosition(a_).multiply(T1.makeTranslation(-x,-y,-z))};
  BM[0].makeRotationFromQuaternion(qa.fromArray(P0,0)).setPosition(P0[60]*HH,-.02,P0[62]*HH).multiply(T1.makeTranslation(0,.02,0));F(1,1,0,.07,0);
  const q3=rng?pose3(p,w):null;if(q3){const c=mix3(C_,'ch',q3.ch,1-Math.exp(-30*dt));BM[1].multiply(T1.makeTranslation(0,.07,0)).multiply(T1.makeRotationFromEuler(E3.set(c[0],c[1],0))).multiply(T1.makeTranslation(0,-.07,0))}F(2,2,0,.32,-.01);
  for(const[i,s]of[[3,1],[6,-1]]){F(i,2,J[0][0]*s,J[0][1],J[0][2]);F(i+1,i+1,J[1][0]*s,J[1][1],J[1][2]);F(i+2,i+2,J[2][0]*s,J[2][1],J[2][2])}
  let low=9;for(const[i,s]of[[9,1],[12,-1]]){F(i,1,J[3][0]*s,J[3][1],J[3][2]);F(i+1,i+1,J[4][0]*s,J[4][1],J[4][2]);F(i+2,i+2,J[5][0]*s,J[5][1],J[5][2]);low=min(low,a_.set(J[5][0]*s,J[5][1]-.055,.0).applyMatrix4(BM[i+2]).y,a_.set(J[5][0]*s,J[5][1]-.055,.07).applyMatrix4(BM[i+2]).y)}
  const gr=-.5-low;let dy=dash||air?max(gr,P0[61]*HH+.02):lerp(gr,max(gr,P0[61]*HH),g*(1-legs));if(air&&has('space'))dy+=.08+.04*sin((p.t||0)*2);C_.dy=dy=lerp(C_.dy??dy,dy,1-Math.exp(-40*dt));
  // the coat follows a moment later
  const vf=(vx*ca+vy*sa),vs=(vx*sa-vy*ca),ct=clamp(vf/272,-1.2,1.6)*.42+(dash?.6:0)+(q.cut?.35:0)-ln*.5,cz=clamp(vs/272,-1,1)*-.22-angd(want,p.yw)*.3;C_.cv=(C_.cv||0)+((ct-(C_.c||0))*150-(C_.cv||0)*11)*dt;C_.c=clamp((C_.c||0)+C_.cv*dt,-.7,1.2);C_.zv=(C_.zv||0)+((cz-(C_.z||0))*120-(C_.zv||0)*10)*dt;C_.z=clamp((C_.z||0)+C_.zv*dt,-.7,.7);
  E3.setFromQuaternion(qa.fromArray(P0,0),'YXZ');T1.makeRotationFromEuler(E3.set(C_.c+g*.05*sin(p.ph*TAU*2),E3.y*.7,C_.z,'YXZ'));BM[15].copy(T1).setPosition(a_.set(0,.02,-.03).applyMatrix4(BM[0])).multiply(T1.makeTranslation(0,-.02,.03));BM[16].copy(BM[15]);
  // hands and blades
  const hR=X3(-J[2][0]-.012,J[2][1]-.03,J[2][2]+.012),hL=X3(J[2][0]+.012,J[2][1]-.03,J[2][2]+.012),dd=X3(0,0,1).applyQuaternion(qa.fromArray(P0,32)),d2=DUAL.test(w)?X3(0,0,1).applyQuaternion(qa.fromArray(P0,20)):null;
  const cy=g*(1-(act&&act.legs?1:0));C_.cy=lerp(C_.cy||0,cy,1-Math.exp(-12*dt));if(!q3&&C_.cy>.01){const k=C_.cy*.8,D=TWO.test(w)?[-.25,.72,-.6]:[-.3,-.3,-.9];dd.lerp(a_.set(...D),k).normalize();if(d2)d2.lerp(a_.set(-D[0],D[1],D[2]),k).normalize()}
  if(q3){const f=1-Math.exp(-(q3.on?40:15)*dt),h=mix3(C_,'h',q3.h,f),d=mix3(C_,'d',q3.d,f);arm3(6,-1,J,BM[1],h,e_.set(-.75,-.55,-.5));dd.set(...d).normalize();q.aim=q3.aim;if(q3.L&&!q.cast)arm3(3,1,J,BM[1],mix3(C_,'L',q3.L,f),f_.set(.75,-.55,-.5))}
  hR.applyMatrix4(BM[8]);if(TWO.test(w)&&!q.cast&&!o.noW&&C_.cy<.5)arm3(3,1,J,BM[1],[hR.x+dd.x*.17,hR.y+dd.y*.17,hR.z+dd.z*.17],f_.set(.75,-.55,-.5));hL.applyMatrix4(BM[5]);
  // into the world
  const S=HT*K;W3.makeTranslation(p.x,(p.gz||0)+(p.z||0),p.y).multiply(T1.makeRotationX(o.up?0:-.1)).multiply(T1.makeRotationY(PI/2-p.yw)).multiply(T1.makeScale(S,S,S*(fm.z||1))).multiply(R0).multiply(T1.makeTranslation(0,.5+dy,0));
  const TH=thick(cls,fm);for(let i=0;i<17;i++)m.B[i].matrixWorld.multiplyMatrices(W3,BM[i]).multiply(TH[i]);
  const R={h:hR.applyMatrix4(W3),l:hL.applyMatrix4(W3),d:dd.transformDirection(W3),S,q,ln};if(d2)R.d2=d2.transformDirection(W3);return R}
