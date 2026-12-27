'use strict';
// ---------- every realm gives the heroes another shape: thicker or thinner, something that grows on them, another way of being painted ----------
// st: how the shader paints it (view3d.js, sty). Sizes: h head, c chest [wide, deep], a arms, p hands, l legs, f feet, z how deep the whole body is
const FORM={
  shadow:{st:0},
  tilted:{st:4,h:1.02,c:[1.26,1.3],a:1.42,p:1.5,l:1.3,f:1.4,on:[['f_horns',2]]},
  tiny:{st:3,h:1.2,c:[.94,1],a:.74,p:.95,l:.7,f:.9,on:[['f_feelers',2],['f_shell',1]]},
  sound:{st:1,h:1.08,c:[.9,.9],a:.78,p:1.05,l:.78,f:1,on:[['f_ears',2]]},
  space:{st:5,h:1.05,c:[1.12,1.15],a:1.28,p:1.25,l:1.25,f:1.35,on:[['f_pack',1],['f_bubble',2]]},
  draft:{st:2,z:.32},
  boss:{st:6,on:[['f_shards',1]]},
  self:{st:6,on:[['f_shards',1]]}};
const BASE_={h:1.16,c:[1,1],a:1.04,p:1.2,l:1.02,f:1.12,z:1};
const formOf=(cls,id)=>cls==='broke'?FORM.shadow:FORM[id]||FORM.shadow;
// where the head of a model is: middle and half its width
const headOf=n=>{const m=MDL[n];if(m.hb)return m.hb;const g=mdlGeo(n),P_=g.attributes.position,s=g.attributes.skinIndex,w=g.attributes.skinWeight;let lo=9,hi=-9,x=0,z=0,n_=0;for(let i=0;i<P_.count;i++)if(s.getX(i)===2&&w.getX(i)>.9){const y=P_.getY(i);lo=min(lo,y);hi=max(hi,y)}
  for(let i=0;i<P_.count;i++)if(s.getX(i)===2&&w.getX(i)>.9&&P_.getY(i)<.36+.1){x=max(x,abs(P_.getX(i)));z+=P_.getZ(i);n_++}return m.hb={y:min(.41,(lo+hi)/2),r:clamp(x||.08,.07,.12),z:n_?z/n_:0}};
const THK={},aroundJ=(j,s)=>new THREE.Matrix4().makeTranslation(...j).multiply(new THREE.Matrix4().makeScale(...s)).multiply(new THREE.Matrix4().makeTranslation(...j.map(v=>-v)));
// thicker across a limb, never longer, so that every joint stays where it is
const across=(a,b,s)=>{const u=X3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),k=1-s,e=(i,j)=>(i===j?s:0)+k*u.getComponent(i)*u.getComponent(j),M=new THREE.Matrix4().set(e(0,0),e(0,1),e(0,2),0,e(1,0),e(1,1),e(1,2),0,e(2,0),e(2,1),e(2,2),0,0,0,0,1);return new THREE.Matrix4().makeTranslation(...a).multiply(M).multiply(new THREE.Matrix4().makeTranslation(...a.map(v=>-v)))};
function thick(cls,f){const key=cls+f.st+(f.on?f.on[0][0]:'');if(THK[key])return THK[key];const q={...BASE_,...f},J=MDL[cls].J,T_=Array.from({length:17},()=>new THREE.Matrix4()),m=(i,s)=>[J[i][0]*s,J[i][1],J[i][2]];
  T_[1]=aroundJ([0,.2,0],[q.c[0],1,q.c[1]]);T_[2]=aroundJ([0,.32,-.01],[q.h,q.h,q.h]);for(const[a,l,s]of[[3,9,1],[6,12,-1]]){T_[a]=across(m(0,s),m(1,s),q.a);T_[a+1]=across(m(1,s),m(2,s),q.a);T_[a+2]=aroundJ(m(2,s),[q.p,q.p,q.p]);T_[l]=across(m(3,s),m(4,s),q.l);T_[l+1]=across(m(4,s),m(5,s),q.l);T_[l+2]=aroundJ(m(5,s),[q.f,1,q.f])}return THK[key]=T_}
// what grows on the hero, put on the skeleton of this frame
const FM_=new THREE.Matrix4();
function grow(m,cls,f,b,o){for(const[n,i]of f.on||[]){const h=headOf(cls),k=1/112*(i===2?h.r/.085:1);FM_.copy(m.B[i].matrixWorld).multiply(T1.makeTranslation(0,i===2?h.y:.26,i===2?h.z:-.02)).multiply(T2.makeScale(k,k,k));
    if(n==='f_bubble'){if((o.a??1)<.9)continue;const q=V3.take('bubble',()=>{const g=new THREE.SphereGeometry(23,28,20),q=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize((modelViewMatrix*vec4(position,0.)).xyz);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-max(0.,dot(normalize(n),normalize(v))),3.5),s=smoothstep(.955,.98,dot(normalize(n),normalize(vec3(-.5,.62,.6))));gl_FragColor=vec4(vec3(.3,.6,.9)*f*.7+vec3(1.)*s*.5+vec3(.004,.008,.012),1.);}'}));q.frustumCulled=false;q.renderOrder=9;return q});q.matrix.copy(FM_)}
    else arm3d(n,FM_,b,{a:o.a,st:f.st,lit:.12})}}
// ---------- walking into another realm: one black and white picture, cracks across the glass, and out steps the new shape ----------
const Shift={id:null,to:null,t:9,at:0,L:[],
  tick(){const R=G.room,id=R&&G.state!=='lobby'?R.id:'shadow',now=performance.now()/1000,dt=clamp(now-this.at,0,.05);this.at=now;if(inPlay())this.t+=dt;if(id!==this.to){const from=this.to;this.to=id;if(from===null||!ME||G.state==='lobby'||Look.on||FORM[id]===FORM[from]){this.id=id;this.t=9}else this.crack()}
    if(this.t>.1&&!this.rung){this.rung=1;if(this.t<1)Snd.play('shatter')}if(this.t>=.42)this.id=this.to},
  crack(){this.t=0;this.L=this.web();this.rung=0},
  // cracks run from the hero to the edges, with rings of short ones between them
  web(){const n=13,o=[],A=[];for(let i=0;i<n;i++){let a=i*TAU/n+rnd(-.17,.17),x=0,y=0,L=[[0,0]];for(let r=.07;r<1.5;r+=rnd(.08,.19)){a+=rnd(-.13,.13);L.push([x=cos(a)*r,y=sin(a)*r])}o.push(L);A.push(L)}for(let i=0;i<n;i++)for(const j of[1,2,4,6]){const a=A[i][j],b=A[(i+1)%n][j+(Math.random()<.4?1:0)];if(a&&b&&Math.random()<.8)o.push([a,b])}return o},
  draw(){const t=this.t;if(t>1)return;const[X,Y]=proj(ME.x,ME.y,(ME.gz||0)+60).map(v=>v*DPR),S=max(cv.width,cv.height),g=clamp((t-.08)/.2),k=t<.42?1:1-(t-.42)/.5;if(g<=0||k<=0)return;cx.save();cx.setTransform(1,0,0,1,0,0);cx.lineJoin='bevel';
    if(meta.fx&&t>.3&&t<.55){cx.globalAlpha=(1-abs(t-.42)/.13)*.6;cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height)}
    for(const[c,w]of[['#07050a',7],['#ffffff',3]]){cx.strokeStyle=c;cx.globalAlpha=k;cx.lineWidth=w*S/1500;cx.beginPath();for(const L of this.L){const r=hypot(...L[0]);if(r>g*1.5)continue;L.forEach((q,i)=>{const u=min(1,g*1.5/max(.001,hypot(...q))),e=t>.42?1+(t-.42)*.5:1;cx[i?'lineTo':'moveTo'](X+q[0]*u*e*S,Y+q[1]*u*e*S)})}cx.stroke()}cx.restore()}};
