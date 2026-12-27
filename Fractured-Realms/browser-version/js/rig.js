'use strict';
// ---------- heroes are jointed puppets: torso front, torso back, arm, leg and skirt, moved by code ----------
const RIG={"lamplighter": [[0, 1, 102, 172], [108, 1, 102, 170], [216, 1, 43, 139], [265, 1, 57, 191], [328, 1, 125, 160]], "cutter": [[0, 1, 108, 167], [114, 1, 84, 168], [204, 1, 39, 139], [249, 1, 53, 192], [308, 1, 90, 106]], "leadsmith": [[0, 1, 127, 162], [133, 1, 121, 161], [260, 1, 55, 144], [321, 1, 59, 188], [386, 1, 125, 162]], "watcher": [[0, 1, 118, 170], [124, 1, 115, 170], [245, 1, 42, 139], [293, 1, 57, 191], [356, 1, 124, 159]], "seamstress": [[0, 1, 95, 164], [101, 1, 96, 171], [203, 1, 48, 142], [257, 1, 48, 193], [311, 1, 174, 191]], "bellringer": [[0, 1, 107, 173], [113, 1, 108, 174], [227, 1, 42, 139], [275, 1, 53, 190], [334, 1, 124, 175]], "inkwright": [[0, 1, 120, 170], [126, 1, 102, 170], [234, 1, 46, 139], [286, 1, 57, 191], [349, 1, 128, 157]], "lensgrinder": [[0, 1, 107, 185], [113, 1, 102, 187], [221, 1, 42, 140], [269, 1, 57, 191], [332, 1, 125, 160]], "kindler": [[0, 1, 90, 185], [96, 1, 91, 185], [193, 1, 42, 139], [241, 1, 57, 191], [304, 1, 124, 159]]};
const RS={}; // each class: normal, shaded (far limbs), white (hit) and the dark twin
function rigArt(c){if(RS[c])return RS[c];const i=IMG['r-'+c];if(!i||!i.width)return null;const p=prep(i,'#8ea3c8',.16),t=(col,a)=>{const k=document.createElement('canvas');k.width=p.w;k.height=p.h;const x=k.getContext('2d');x.drawImage(p.c,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=a;x.fillStyle=col;x.fillRect(0,0,p.w,p.h);return k};return RS[c]={n:p.c,far:t('#05060c',.42),hit:t('#fff',.5),dark:t('#1c0508',.62),darkf:t('#0a0204',.8)}}
const AS=.36,LS=.31; // scale of upper body and legs
const HANDLE={blade:[102,.13],cutters:[62,.16],maul:[104,.3],spear:[146,.36],staff:[112,.36],pipe:[96,.22],needle:[56,.5],bow:[92,.7],kiln:[30,.3],chain:[46,.12],prism:[44],bell:[42],moth:[42]};
const RANGED=/bow|needle|prism|pipe|bell|moth|staff/;
const ease=t=>1-(1-t)*(1-t)*(1-t);
// where the weapon points and how far the hand is out, for this moment of the swing
function pose(p,w,fl){
  const A=p.atk,a=p.a,rest={a:fl>0?.62:PI-.62,r:15,y:0};
  if(w==='maul'&&p.ch>0){const c=min(1,p.ch);return{a:lerp(rest.a,a-fl*2.5,c)+(c>=1?sin(G.t*40)*.03:0),r:16,y:-6*c,b:-.12*fl*c}}
  if(p.parry>0)return{a:a-fl*1.15,r:24,y:-8,b:0};
  if(A&&(A.w===w||A.sp)&&!RANGED.test(w)){
    const st=A.i,sp=A.sp,dir=(st===99?1:st%2?-1:1)*fl,full=st===99?w==='cutters'||w==='chain':(w==='spear'&&st===2)||(w==='chain'),W=full?TAU:w==='maul'?4:w==='cutters'?2.4:A.big?3.7:3;
    const thrust=w==='kiln'||(w==='spear'&&!full)||(w==='blade'&&st===99)||sp;const t=A.t,h=A.sp?.06:max(.03,CB[w]?(st===99?.05:CB[w][st%CB[w].length].h):.06),sw=.11;
    if(thrust){const out=t<h?-10*(t/h):lerp(-10,w==='kiln'?34:30,ease(clamp((t-h)/.06)))*(1-clamp((t-h-.14)/.2)*.7);return{a,r:18+out,y:-4,b:.16*fl*(t<h?-1:1),k:clamp((t-h)/.06)}}
    const s=t<h?-.5-.16*(t/h):lerp(-.66,.55,ease(clamp((t-h)/sw)))+.05*clamp((t-h-sw)/.2);return{a:a+dir*s*W,r:26,y:-4,b:.2*fl*(t<h?-1:1)*(A.big?1.4:1),k:clamp((t-h)/sw),on:t>=h*.6&&t<h+sw+.03,spin:full}}
  if(RANGED.test(w)){const k=p.rec||0,ch=p.ch||0;return{a:/bell|moth|prism/.test(w)?a:a,r:(w==='bow'?26:24)-k*9,y:-3,b:-.06*k*fl,ch}}
  // at rest the weapon hangs low and trails behind when running
  const v=min(1,hypot(p.vx||0,p.vy||0)/240),q=fl>0?lerp(.75,2.65,v):PI-lerp(.75,2.65,v);return{a:q+sin((p.t||0)*2.2)*.04,r:15,y:6,rest:1}}
function seg(img,r,y0,y1,ax,ay,bx,by,s){ // one limb piece from a to b; the art hangs straight down
  cx.save();cx.translate(ax,ay);cx.rotate(atan2(by-ay,bx-ax)-PI/2);const x=r[0]+4,y=r[1]+4;cx.drawImage(img,x-2,y+y0,r[2]+4,y1-y0,-(r[2]/2+2)*s,-10*s,(r[2]+4)*s,(y1-y0)*s);cx.restore()}
function arm(img,r,sx,sy,hx,hy,bend){const u=56*AS*1.12,f=60*AS*1.12,d=clamp(hypot(hx-sx,hy-sy),6,u+f-1),a=atan2(hy-sy,hx-sx),q=Math.acos(clamp((u*u+d*d-f*f)/(2*u*d),-1,1)),ex=sx+cos(a+q*bend)*u,ey=sy+sin(a+q*bend)*u,HX=sx+cos(a)*d,HY=sy+sin(a)*d,s=AS*1.12;
  seg(img,r,58,140,ex,ey,HX,HY,s);seg(img,r,0,74,sx,sy,ex,ey,s);return[HX,HY]}
function leg(img,r,hx,hy,th,kn){const T=74*LS,S=92*LS,kx=hx+sin(th)*T,ky=hy+cos(th)*T,b=th-kn,fx=kx+sin(b)*S,fy=ky+cos(b)*S;
  cx.save();cx.translate(kx,ky);cx.rotate(-b);cx.drawImage(img,r[0]+3,r[1]+4+80,r[2]+2,r[3]-80,-(r[2]/2)*LS,-10*LS,(r[2]+2)*LS,(r[3]-80)*LS);cx.restore();
  cx.save();cx.translate(hx,hy);cx.rotate(-th);cx.drawImage(img,r[0]+3,r[1]+4,r[2]+2,100,-(r[2]/2)*LS,-12*LS,(r[2]+2)*LS,100*LS);cx.restore();return fy}
function heldWeapon(w,x,y,a,fl,p,o){ // returns the tip
  const H=HANDLE[w],L=H[0];cx.save();cx.translate(x,y);
  if(/prism|bell|moth/.test(w)){const s=SP['w-'+w];if(s){const k=L/s.h;cx.scale(fl,1);if(w==='bell')cx.rotate(sin(G.t*22)*(p.rec||0)*.7);else if(w==='moth')cx.rotate((p.rec||0)*.5);cx.drawImage(s.c,-s.w*k/2,w==='bell'?-4:-L*.55,s.w*k,L)}cx.restore();return[x+cos(a)*20,y+sin(a)*16]}
  const s=SP['h-'+w];if(!s){cx.restore();return[x,y]}const ver=w==='bow',k=ver?L/s.h:L/s.w,W=s.w*k,h=s.h*k;cx.rotate(a);cx.scale(1,fl);
  if(ver&&p.ch>0){const c=min(1,p.ch);cx.strokeStyle='#d9ecff';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(-W*.6,-h*.45);cx.lineTo(-W*.6-22*c,0);cx.lineTo(-W*.6,h*.45);cx.stroke();cx.strokeStyle=c>=1?'#ffe9b0':'#9fe0ff';cx.lineWidth=3.5;cx.beginPath();cx.moveTo(-W*.6-22*c,0);cx.lineTo(24-10*c,0);cx.stroke()}
  cx.drawImage(o&&o.white?s.f:s.c,-W*H[1],-h/2,W,h);
  cx.restore();let tx=x+cos(a)*L*(1-H[1]),ty=y+sin(a)*L*(1-H[1]);
  if(w==='chain'){const A=p.atk,sp=A&&!A.sp&&A.w===w,la=sp?a-.35*fl:PI/2+clamp((p.vx||0)*-.002,-.6,.6)+sin(G.t*3)*.08,R=sp?62*clamp(A.t/.1):17;const n=SP['h-lantern'],X=tx+cos(la)*R,Y=ty+sin(la)*R*(sp?.85:1);cx.strokeStyle='#8d8378';cx.lineWidth=3;cx.setLineDash([5,3]);cx.beginPath();cx.moveTo(tx,ty);cx.lineTo(X,Y);cx.stroke();cx.setLineDash([]);if(n){const q=34/n.h;cx.drawImage(n.c,X-n.w*q/2,Y-4,n.w*q,34)}tx=X;ty=Y+12}
  return[tx,ty]}
// p: anyone with x,y,vx,vy,a,atk… o: alpha, dark twin, no weapon
function hero(p,cls,w,o={}){
  const art=rigArt(cls);if(!art)return;const r=RIG[cls],N_=p.fl>0?art.hit:o.dark?art.dark:art.n,F=p.fl>0?art.hit:o.dark?art.darkf:art.far;
  const v=hypot(p.vx||0,p.vy||0),dt=clamp(G.t-(p.pt??G.t),0,.1);p.pt=G.t;const fl=(p.dt>0?p.dx||cos(p.a):cos(p.a))<0?-1:1,back=sin(p.a)<-.45&&!(p.dt>0);
  const fw=(p.vx||0)*fl>=-40?1:-1;p.ph=(p.ph||0)+dt*(v>12?min(v,330)*fw*.043:0);p.gait=lerp(p.gait||0,v>12?clamp(v/210,.35,1):0,min(1,dt*14));
  const g=p.gait,ph=p.ph,atk=p.atk&&!p.atk.sp,fly=p.dt>0,air=has('space')&&!atk?.5:0,big=cls==='leadsmith'?1.1:1;
  if(p.down){cx.save();cx.translate(p.x,p.y-8);cx.rotate(PI/2*.95);cx.globalAlpha=.8;cx.drawImage(F,r[0][0]+4,r[0][1]+4,r[0][2],r[0][3],-r[0][2]*AS/2,-30,r[0][2]*AS,r[0][3]*AS);cx.restore();cx.globalAlpha=1;return}
  if(!o.noShadow)shadow(p.x,p.y,23);cx.save();cx.translate(p.x,p.y-(p.z||0)-air*(9+4*sin((p.t||0)*2)));cx.scale(big,big);if(o.a!==undefined)cx.globalAlpha=o.a;
  // legs
  let t1=sin(ph)*.82*g,t2=sin(ph+PI)*.82*g,k1=.12+g*1.25*max(0,cos(ph)),k2=.12+g*1.25*max(0,cos(ph+PI));
  if(g<.2&&!atk){t1+=.16;t2-=.14}if(atk){const q=clamp(p.atk.t/.09);t1=lerp(t1,.72,q);k1=lerp(k1,.55,q);t2=lerp(t2,-.68,q);k2=lerp(k2,.2,q)}
  if(fly){t1=.95;k1=1.5;t2=-.95;k2=.5}else if(air&&g>.1){t1=.35+sin(ph*.3)*.15;k1=.9;t2=-.45;k2=.7}
  const reach=(t,k)=>cos(t)*74*LS+cos(t-k)*92*LS,H=max(reach(t1,k1),reach(t2,k2))+1,bob=g*2.2*abs(cos(ph)),br=sin((p.t||0)*2.4)*.9*(1-g);
  const q=pose(p,w,fl),lean=clamp((p.vx||0)/272,-1.2,1.2)*.17+(fly?fl*.5:0)+(q.b||0),hy=-H-bob;
  cx.save();cx.scale(fl,1);
  leg(F,r[3],3.5,hy,t2,k2);leg(N_,r[3],-3.5,hy,t1,k1);cx.restore();
  // everything above the hips leans
  cx.translate(0,hy+5);cx.rotate(lean);
  const tw=r[0][2]*AS,th=r[0][3]*AS,sk=r[4],ks=AS*(cls==='cutter'?1:cls==='seamstress'?.78:.8),sway=sin(ph*2)*.05*g-clamp((p.vx||0)*fl/272,-1,1)*.34-(fly?.6:0);
  const shY=-th*.62,near_=[-tw*.27*fl,shY],far_=[tw*.27*fl,shY];
  const ry=.86,wa=q.a-lean,hx=(fl*3)+cos(wa)*q.r,hyy=shY+9+sin(wa)*q.r*ry+q.y;
  let tip=null,h1=null;const two=/maul|spear|staff|pipe/.test(w),drawArms=()=>{
    if(!o.noW){tip=heldWeapon(w,hx,hyy,wa,abs(angd(wa,0))>PI/2?-1:1,p,o)}
    arm(N_,r[2],near_[0],near_[1],hx,hyy,fl);
    if(w==='cutters'||w==='kiln'){}};
  const farArm=()=>{let X,Y;if(two){X=hx+cos(wa)*(w==='maul'?20:26);Y=hyy+sin(wa)*(w==='maul'?20:26)}else if(w==='bow'){const c=min(1,p.ch||0);X=hx-cos(wa)*(8+22*c);Y=hyy-sin(wa)*(8+22*c)}
    else{const s=sin(ph+PI)*g;X=far_[0]+fl*(4+s*19);Y=far_[1]+33-abs(s)*9;if(atk){X=far_[0]-fl*14;Y=far_[1]+22}if(p.cast>0){X=far_[0]+cos(p.a-lean)*30;Y=far_[1]+sin(p.a-lean)*24-4}
      if(w==='cutters'||w==='kiln'){const A=p.atk,odd=A&&!A.sp&&(A.i%2||A.big);const b=odd?pose({...p,atk:{...A}},w,fl):null;if(b){X=far_[0]+cos(b.a-lean)*b.r;Y=far_[1]+9+sin(b.a-lean)*b.r*ry}heldWeapon(w,X,Y,b?b.a-lean:q.rest?wa-.3*fl:p.a-lean,fl,p,o)}}
    arm(F,r[2],far_[0],far_[1],X,Y,fl);if(p.cast>0){cx.globalCompositeOperation='lighter';gl(X,Y,26,'#ffd9a0',.9);cx.globalCompositeOperation='source-over';if(o.a!==undefined)cx.globalAlpha=o.a}};
  const skirt=()=>{cx.save();cx.rotate(-lean*.75);cx.scale(fl,1);cx.transform(1,0,sway*-1,1,0,0);const m=sk;cx.drawImage(N_,m[0]+4,m[1]+4,m[2],m[3],-m[2]*ks/2+sway*4,-11,m[2]*ks,m[3]*ks*(1+.04*sin(ph*2)*g));cx.restore()};
  const torso=()=>{const t=back?r[1]:r[0];cx.save();cx.scale(fl,1);cx.drawImage(N_,t[0]+4,t[1]+4,t[2],t[3],-t[2]*AS/2,-th+4+br,t[2]*AS,t[3]*AS-br);cx.restore()};
  if(back){drawArms();farArm();skirt();torso()}else{farArm();skirt();torso();drawArms()}
  const M=cx.getTransform();cx.restore();cx.globalAlpha=1;
  // remember where the blade has been, in room coordinates, for the trail
  if(tip&&q.on&&!o.noW&&!o.a){const I=cx.getTransform().invertSelf().multiplySelf(M),A=I.transformPoint({x:tip[0],y:tip[1]}),B_=I.transformPoint({x:hx+(tip[0]-hx)*.35,y:hyy+(tip[1]-hyy)*.35});const L=p.trail=p.trail||[],pv=L[L.length-1],n=[A.x,A.y,B_.x,B_.y,G.t,atan2(A.y-p.y+46,A.x-p.x)];
    // fill in the curve between two frames, so a fast swing still draws a clean arc
    if(pv&&G.t-pv[4]<.06&&q.k<1.01){const ox=p.x,oy=p.y-46,d=angd(n[5],pv[5]);if(abs(d)>.12){const r0=hypot(pv[0]-ox,pv[1]-oy),r1=hypot(n[0]-ox,n[1]-oy),b0=hypot(pv[2]-ox,pv[3]-oy),b1=hypot(n[2]-ox,n[3]-oy),m=min(14,floor(abs(d)/.12));for(let i=1;i<m;i++){const u=i/m,g=pv[5]+d*u,R=lerp(r0,r1,u),Q=lerp(b0,b1,u);L.push([ox+cos(g)*R,oy+sin(g)*R,ox+cos(g)*Q,oy+sin(g)*Q,lerp(pv[4],n[4],u),g])}}}
    L.push(n);while(p.trail.length>60)p.trail.shift()}
  if((p.ch||0)>0&&HOLD[w]){cx.strokeStyle=p.ch>=1?'#fff1c9':'#e8873a';cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y-112,11,-PI/2,-PI/2+min(1,p.ch)*TAU);cx.stroke()}
}
const TRC={blade:'#ffa24e',cutters:'#a7ecff',maul:'#b9a4ff',spear:'#e3d3ff',chain:'#ff9d4a',kiln:'#ff6a2e'};
function trail(p,w){const L=(p.trail||[]).filter(q=>G.t-q[4]<.2);p.trail=L;if(L.length<2)return;const c=TRC[w]||'#ffcf8a';
  for(const[in_,al]of[[1,.3],[.45,.4]]){cx.fillStyle=c;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],k=1-(G.t-b[4])/.2;cx.globalAlpha=al*k*k;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.lineTo(lerp(b[0],b[2],in_),lerp(b[1],b[3],in_));cx.lineTo(lerp(a[0],a[2],in_),lerp(a[1],a[3],in_));cx.fill()}}
  cx.lineCap='round';cx.strokeStyle='#fff';for(let i=1;i<L.length;i++){const k=1-(G.t-L[i][4])/.2;cx.globalAlpha=k*k;cx.lineWidth=4.5*k;cx.beginPath();cx.moveTo(L[i-1][0],L[i-1][1]);cx.lineTo(L[i][0],L[i][1]);cx.stroke()}cx.globalAlpha=1}
// monsters that walk get legs that move: the lower part of the picture is split and each side steps in turn
function walkSpr(n,x,y,h,o,ph,amp){const s=SP[n];if(!s)return;const k=h/s.h,w=s.w*k,cut=.6,top=s.h*cut,ov=6;cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);cx.scale((o.fl?-1:1)*(o.sx||1),o.sy||1);if(o.a!==undefined)cx.globalAlpha=o.a;
  const half=(im,a)=>{if(a!==undefined)cx.globalAlpha=a;for(const i of[1,0]){const q=ph+i*PI,dx=sin(q)*h*.055*amp,dy=-max(0,cos(q))*h*.06*amp,sx=i?s.w/2-ov:0,sw=s.w/2+ov;cx.save();cx.translate(0,-h*(1-cut)-2);cx.transform(1,0,-dx/(h*(1-cut)),1,0,0);cx.drawImage(im,sx,top-3,sw,s.h-top+3,-w/2+sx*k,0,sw*k,(s.h-top+3)*k+dy);cx.restore()}cx.drawImage(im,0,0,s.w,top+3,-w/2,-h-abs(cos(ph))*h*.02*amp,w,(top+3)*k+abs(cos(ph))*h*.02*amp)};
  half(s.c);if(o.hit>0)half(s.f,min(o.big?.22:.6,o.hit*7));cx.restore()}
