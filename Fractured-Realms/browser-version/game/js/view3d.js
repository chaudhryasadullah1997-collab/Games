'use strict';
// ---------- the 3D world. World x is x, world y (towards you) is z, height is y ----------
// Three pictures drawn on plain canvases are laid over it: light and floor marks (seen from straight above) and effects (on the screen).
const TONE={shadow:{lift:[.03,.035,.09],gain:[1.08,1,.9],moon:'#7d96dc',fog:'#0a0f24',win:'#6f8cff',m:.75},tilted:{lift:[.045,.02,.08],gain:[1.05,.98,1.06],moon:'#cbb6ea',fog:'#1c0f33',win:'#e07bff',m:.6},tiny:{lift:[.04,.025,.012],gain:[1.05,1,.93],moon:'#f4dcc0',fog:'#24130a',win:'#ffb550',m:.62},sound:{lift:[0,.03,.05],gain:[.94,1.05,1.08],moon:'#7fd0dd',fog:'#04141a',win:'#9ff0ff',m:.42},
  space:{lift:[.02,.025,.09],gain:[.98,1,1.12],moon:'#c2c8e6',fog:'#070a20',win:'#7f9cff',m:.62},draft:{lift:[.04,.03,.02],gain:[1.05,1.02,.94],moon:'#fff0d0',fog:'#1b130b',win:'#ffd9a0',m:.6},boss:{lift:[.02,.03,.08],gain:[1.06,1,.95],moon:'#8fa6e0',fog:'#0c1226',win:'#ff5a4a',m:.85},self:{lift:[.06,.01,.04],gain:[1.1,.96,.96],moon:'#a8909c',fog:'#220812',win:'#ff4a5a',m:.85}};
const WIN={w:2080,h:1680,x:0,y:0,s:.6}; // the piece of floor, in world units, that light and marks cover
const mkc=document.createElement('canvas'),mx2=mkc.getContext('2d'),lc=document.createElement('canvas'),lx=lc.getContext('2d'),pc=document.createElement('canvas'),px2=pc.getContext('2d');
mkc.width=WIN.w*WIN.s;mkc.height=WIN.h*WIN.s;lc.width=pc.width=WIN.w/6.5;lc.height=pc.height=WIN.h/6.5;
const LEAN=.44,UPK=cos(PITCH-LEAN); // figures lean back a little, so you see them whole from above
let DPR=1;const NL=10,W_=v=>v.W; // NL: how many real lights shine at once
// how a realm paints its heroes (forms.js). ln: the thin black lead lines, found by comparing with a blurred picture
const STY=`vec4 sty(vec4 c){vec3 k=vec3(.3,.59,.11);float l=dot(c.rgb,k),bl=dot(texture2D(map,vUv,3.5).rgb,k),ln=smoothstep(.25,.75,(bl-l)/(bl+.004)),g=sqrt(l);
          if(uSt<1.5){c.rgb=c.rgb*.1+vec3(.001,.008,.011)+vec3(.05,.62,.72)*ln;c.a=1.-ln*.12;}
          else if(uSt<2.5){vec2 q=gl_FragCoord.xy;float h1=smoothstep(.1,.5,sin((q.x+q.y)*.9)),h2=smoothstep(.1,.5,sin((q.x-q.y)*.9)),p=.82;if(g<.42)p*=mix(.35,1.,h1);if(g<.24)p*=mix(.3,1.,h2);float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c.rgb=mix(vec3(p,p*.97,p*.9)*(1.-ln*.9),c.rgb*1.2,smoothstep(.25,.5,sa)*.8);c.a=1.;}
          else if(uSt<3.5)c.rgb=mix(c.rgb,vec3(1.,.42,.06)*(g*.95+.02),.5);
          else if(uSt<4.5)c.rgb=mix(c.rgb,vec3(.62,.36,1.)*(g*1.05+.02),.42);
          else if(uSt<5.5)c.rgb=mix(c.rgb,vec3(.95,.72,.36)*(g*.9+.02),.34);
          else{c.rgb=mix(c.rgb*.75,vec3(1.,.62,.16),ln*.95);c.a=1.-ln*.16;}return c;}`;
const V3={el:document.getElementById('g3'),r:null,q:0,avg:.012,n:0,pools:{},gi:0,seen:[],
  init(){const T=THREE;T.ColorManagement&&(T.ColorManagement.enabled=false);let r;try{r=this.r=new T.WebGLRenderer({canvas:this.el,antialias:false,alpha:false,powerPreference:'high-performance'})}catch(e){return this.fail()}
    r.outputEncoding=T.LinearEncoding;r.autoClear=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
    // soft shadow edges: sixteen looks in a turning spiral, wider than three's own
    {const k='shadowmap_pars_fragment',c=T.ShaderChunk[k],a=c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'),b=c.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )',a);if(a>0&&b>a)T.ShaderChunk[k]=c.slice(0,a)+`#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      shadow=0.;float j_=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<16;i++){float r_=sqrt((float(i)+.5)/16.),t_=float(i)*2.4+j_;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(t_),sin(t_))*r_*shadowRadius/2300.,shadowCoord.z);}shadow/=16.;
      `+c.slice(b)}r.info.autoReset=true;
    this.el.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=1});this.el.addEventListener('webglcontextrestored',()=>{this.lost=0});
    this.cam=new T.PerspectiveCamera(FOV*180/PI,1,120,5200);this.sc=new T.Scene();this.lv=null;
    const tx=(c,o={})=>{const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;Object.assign(t,o);return t};
    this.tm=tx(mkc,{premultiplyAlpha:true});this.tl=tx(lc);this.to=tx(cv,{premultiplyAlpha:true});this.td=tx(mkc);
    this.u={uMk:{value:this.tm},uLt:{value:this.tl},uDc:{value:null},uDs:{value:new T.Vector2(1,1)},uWin:{value:new T.Vector4()},uFog:{value:new T.Color()},uCz:{value:0},uT:{value:0},uLift:{value:new T.Color()},uMode:{value:0},uPL:{value:Array.from({length:NL},()=>new T.Vector4(0,-9999,0,1))},uPC:{value:Array.from({length:NL},()=>new T.Vector3())},uAlb:{value:new T.Vector2(1,1)}};
    this.sun=new T.DirectionalLight(0xffffff,1);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(4096,4096);s.bias=-.0006;s.normalBias=2.5;s.radius=11;s.normalBias=4;const k=s.camera;k.left=-1150;k.right=1150;k.top=1000;k.bottom=-1000;k.near=50;k.far=3600;this.sc.add(this.sun,this.sun.target);
    this.quad=new T.Mesh(new T.PlaneGeometry(2,2));this.qs=new T.Scene();this.qs.add(this.quad);this.qc=new T.OrthographicCamera(-1,1,1,-1,0,1);
    this.initPost();this.glowGeo=new T.PlaneGeometry(2,2);this.gm={};this.size()},
  fail(){this.dead=1;const d=document.createElement('div');d.id='nogl';d.textContent='This game is drawn in 3D and this browser has WebGL switched off or does not support it. Turn on hardware acceleration in the browser settings, or try another browser.';document.body.append(d)},
  // relief for a painted texture: slopes of its light and dark at several sizes; alpha is how smooth (wet) a spot is
  nrm(map,k=1){if(map.nrm)return map.nrm;const T=THREE,i=map.image,w=min(1024,i&&i.width||512),t=new T.WebGLRenderTarget(w,w,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:map.wrapS,wrapT:map.wrapT,anisotropy:8,depthBuffer:false});
    const m=this.nm_||(this.nm_=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},k:{value:1},w:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D t;uniform float k,w;float h(vec2 p,float l){vec3 c=textureLod(t,p,l).rgb;return sqrt(dot(c,vec3(.3,.59,.11)));}
      void main(){vec2 g=vec2(0.);float e=1./w;for(int i=0;i<5;i++){float l=float(i),d=e*exp2(l);g+=vec2(h(v+vec2(d,0.),l)-h(v-vec2(d,0.),l),h(v+vec2(0.,d),l)-h(v-vec2(0.,d),l))*(1.1-.06*l);}
      float a=h(v,0.),b=h(v,4.);vec3 n=normalize(vec3(-g*k,1.));gl_FragColor=vec4(n*.5+.5,clamp(.45+(b-a)*1.2-length(g)*.35,.05,1.));}`}));
    m.uniforms.t.value=map;m.uniforms.k.value=k;m.uniforms.w.value=w;const r=this.r,o=r.getRenderTarget();this.quad.material=m;r.setRenderTarget(t);r.render(this.qs,this.qc);r.setRenderTarget(o);return map.nrm=t.texture},
  // ---------- one lit material for everything solid ----------
  mat(map,kind,o={}){const T=THREE,mdl=kind==='mdl',fig=kind==='fig'||mdl,rel=!!(map&&map.image&&map.image.width&&kind!=='fig'),m=new T.MeshLambertMaterial({map,...(rel?{normalMap:this.nrm(map,mdl?.8:(o.bump??2.2)*.62),normalScale:new T.Vector2(1,1)}:{})}),U=this.u,own=m.own=o.own||(fig?{uB:{value:new T.Vector4()},uHit:{value:new T.Vector4(1,1,1,0)},uA:{value:1},uLit:{value:0}}:{});
    if(kind==='fig')m.alphaToCoverage=true;if(mdl){m.transparent=true;m.side=T.DoubleSide;m.shadowSide=T.FrontSide;m.stencilWrite=true;m.stencilRef=1;m.stencilZPass=T.ReplaceStencilOp}
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,own);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+(mdl?MOVE:'')).replace('#include <begin_vertex>',mdl?'vP=position;vec3 transformed=uK.x<0.?position:mv_(position);':'#include <begin_vertex>').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
        varying vec3 vW;uniform sampler2D uMk,uLt,uDc;uniform vec2 uDs;uniform vec4 uWin;uniform vec3 uFog;uniform float uCz,uT;${fig?'uniform vec4 uB,uHit;uniform float uA,uLit;uniform vec3 uDye;':''}${mdl?`uniform vec4 uCut;uniform float uSt;varying vec3 vP;`:''}
        uniform vec4 uPL[${NL}];uniform vec3 uPC[${NL}];uniform vec2 uAlb;vec3 lin(vec3 c){return c*c*(c*.3+.7);}
        vec3 lit_(vec2 p){vec2 w=(p-uWin.xy)/uWin.zw;return lin(texture2D(uLt,vec2(w.x,1.-w.y)).rgb);}`)
      .replace('#include <map_pars_fragment>','#include <map_pars_fragment>'+(mdl?'\n'+STY:'')).replace('#include <map_fragment>',fig?`vec4 tc=texture2D(map,vUv);${mdl?'float ct=uCut.w>0.?dot(vP.xy,uCut.xy)*uCut.z:1.;if(ct<0.)discard;float al=uA;tc.rgb*=uDye;if(uSt>.5)tc=sty(tc);':'float al=clamp((tc.a-.45)/max(fwidth(tc.a),.02)+.5,0.,1.);if(al<.06)discard;'}
        ${mdl?'':`if(uA<.99){vec2 d=floor(mod(gl_FragCoord.xy,4.));float b=mod(d.x*2.+d.y*3.+floor(d.x*.5)*1.+floor(d.y*.5)*2.,8.)/8.;if(b>=uA)discard;}`}
        diffuseColor.rgb*=tc.rgb${mdl?'':'/max(tc.a,.35)'};diffuseColor.a=al;`:`#include <map_fragment>
        ${mdl?'':'diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,uAlb.x)*uAlb.y;'}
        ${kind==='floor'?`vec4 dc=texture2D(uDc,vec2(vW.x/uDs.x,1.-vW.z/uDs.y));diffuseColor.rgb=mix(diffuseColor.rgb,dc.rgb*dc.rgb,dc.a);`:''}`)
      .replace('#include <output_fragment>',`vec3 wn=inverseTransformDirection(normal,viewMatrix);${fig?'vec2 bp=uB.xy;':'vec2 bp=vW.xz+vec2(0.,wn.z*26.);'}
        vec3 L=lit_(bp);vec2 gr=vec2(dot(lit_(bp+vec2(60.,0.))-lit_(bp-vec2(60.,0.)),vec3(.4)),dot(lit_(bp+vec2(0.,60.))-lit_(bp-vec2(0.,60.)),vec3(.4)));
        vec3 ld=normalize(vec3(gr.x*3.,.32,gr.y*3.+.12));float sh=.42+.78*max(0.,dot(wn,ld));
        ${kind==='wall'?'L*=mix(1.,.22,smoothstep(20.,300.,vW.y-uCz));':''}
        vec3 vw_=inverseTransformDirection(normalize(vViewPosition),viewMatrix),PD=vec3(0.),PS=vec3(0.);float gl=${rel?"texture2D(normalMap,vUv).a":'.4'},ex=mix(7.,70.,gl*gl);
        for(int i=0;i<${NL};i++){vec3 d=uPL[i].xyz-vW;float l2=dot(d,d),r=uPL[i].w,f=max(0.,1.-l2/(r*r));f*=f;if(f<=0.)continue;vec3 n=d/sqrt(l2+1.);f*=1./(1.+l2/(r*r*.09));PD+=uPC[i]*f*${mdl?'(.25+.75*max(0.,dot(wn,n)))':'max(0.,dot(wn,n))'};PS+=uPC[i]*f*pow(max(0.,dot(wn,normalize(n+vw_))),ex)*(ex*.05+.2)*gl;}
        PD/=1.+max(PD.r,max(PD.g,PD.b))*${mdl?'1.1':'.35'};PS/=1.+max(PS.r,max(PS.g,PS.b))*.6;outgoingLight+=diffuseColor.rgb*(L*sh*${mdl?'1.05':fig?'1.4':'.82'}+PD*${mdl?'3.2':'3.6'})+PS*${mdl?'.55':'.8'}*(.25+sqrt(max(diffuseColor.rgb,0.)));
        ${mdl?'vec3 vd=normalize(vViewPosition);float rm=pow(1.-max(0.,dot(vd,normal)),2.6);vec3 wv=inverseTransformDirection(vd,viewMatrix);outgoingLight+=tc.rgb*tc.rgb*(1.-tc.a)*5.;outgoingLight+=(rm*(uFog*1.2+L*.1)+L*pow(max(0.,dot(wn,normalize(ld+wv))),22.)*.12)*(.08+tc.rgb);':''}
        ${mdl?'float kl=dot(wn,normalize(vec3(-.45,.62,.64)));outgoingLight=outgoingLight*.62+diffuseColor.rgb*(.2+.34*smoothstep(-.12,.1,kl)+.3*smoothstep(.45,.75,kl))*(.75+.5*min(1.,dot(L,vec3(.34))));if(uLit<0.){outgoingLight=uHit.rgb;diffuseColor.a*=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.6);}if(uCut.w>0.){if(!gl_FrontFacing)outgoingLight=vec3(1.6,.5,.12);else outgoingLight+=vec3(2.2,.8,.2)*smoothstep(.03,0.,ct);}':''}${fig?'outgoingLight=mix(mix(outgoingLight,diffuseColor.rgb,max(uLit,0.)),uHit.rgb,uHit.a);':''}
        float fg=smoothstep(70.,${fig?'900.':'620.'},uCz-vW.y);outgoingLight=mix(outgoingLight,uFog,fg);
        ${kind==='floor'?`vec2 mw=(vW.xz-uWin.xy)/uWin.zw;vec4 mk=texture2D(uMk,vec2(mw.x,1.-mw.y));vec3 mc=lin(mk.rgb/max(mk.a,.01))*mk.a;outgoingLight=outgoingLight*(1.-mk.a*.92)+mc*(.72+.5*L);`:''}
        #include <output_fragment>`)};
    m.customProgramCacheKey=()=>'fr-'+kind+rel;return m},
  tex(n,o={}){const T=THREE,i=IMG[n],t=new T.Texture(i);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=16;t.needsUpdate=!!(i&&i.width);return Object.assign(t,o)},
  // a small grained picture between two colours, for bone and root
  grain(a,b){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let j=0;j<64;j++)for(let i=0;i<64;i++){const k=clamp(hash(i*3.1)*.5+hash(i*7+(j>>3)*13)*.35+hash(i+j*91)*.25);x.fillStyle=`rgb(${a.map((v,q)=>round(lerp(v,b[q],k)))})`;x.fillRect(i,j,1,1)}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t},
  // ---------- a painted figure puffed up into a solid one ----------
  puffs:new Map(),
  puff(img,sx,sy,sw,sh,fat=.24){let M=this.puffs.get(img);if(!M)this.puffs.set(img,M=new Map());const key=sx+','+sy+','+sw+','+sh;let g=M.get(key);if(g)return g;
    const T=THREE,n=clamp(round(max(sw,sh)/6),12,40),st=max(sw,sh)/n,nx=max(3,ceil(sw/st)),ny=max(3,ceil(sh/st)),c=document.createElement('canvas');c.width=nx+1;c.height=ny+1;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(img,sx,sy,sw,sh,0,0,nx+1,ny+1);
    const a=x.getImageData(0,0,nx+1,ny+1).data,W=nx+1,H=ny+1,d=new Float32Array(W*H);for(let i=0;i<W*H;i++)d[i]=a[i*4+3]>110?1e3:0;
    const at_=(i,j)=>i<0||j<0||i>=W||j>=H?0:d[j*W+i],up=(i,j,L)=>{const q=j*W+i;if(d[q])for(const[u,v,w]of L)d[q]=min(d[q],at_(i+u,j+v)+w)};
    for(let j=0;j<H;j++)for(let i=0;i<W;i++)up(i,j,[[-1,0,1],[0,-1,1],[-1,-1,1.4],[1,-1,1.4]]);for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--)up(i,j,[[1,0,1],[0,1,1],[1,1,1.4],[-1,1,1.4]]);
    const R=max(1.5,min(nx,ny)*.36),z=new Float32Array(W*H);for(let i=0;i<W*H;i++){const q=1-min(1,d[i]/R);z[i]=sqrt(max(0,1-q*q))*min(sw,sh)*fat}
    const pos=[],uv=[],ix=[],iw=img.width,ih=img.height;for(const s of[1,-.7])for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i/nx*sw,Y=j/ny*sh;pos.push(X,-Y,z[j*W+i]*s);uv.push((sx+X)/iw,1-(sy+Y)/ih)}
    const on=(i,j)=>{for(let v=-1;v<3;v++)for(let u=-1;u<3;u++)if(at_(i+u,j+v)>0)return true;return false};
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(on(i,j)){const p=j*W+i,q=W*H;ix.push(p,p+W,p+1,p+1,p+W,p+W+1);ix.push(q+p,q+p+1,q+p+W,q+p+1,q+p+W+1,q+p+W)}
    g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();M.set(key,g);return g},
  imgTex:new Map(),
  figTex(img){let t=this.imgTex.get(img);if(!t){t=new THREE.CanvasTexture(img);t.encoding=THREE.sRGBEncoding;t.premultiplyAlpha=true;t.anisotropy=4;this.imgTex.set(img,t)}return t},
  // draw a solid this frame: meshes are kept per picture and handed out again every frame
  take(key,mk){const p=this.pools[key]||(this.pools[key]={n:0,L:[]});let m=p.L[p.n++];if(!m){m=mk();m.matrixAutoUpdate=false;p.L.push(m);this.sc.add(m)}m.visible=true;m.matrixWorldNeedsUpdate=true;return m},
  solid(img,sx,sy,sw,sh,M,b,o){let id=img.fid||(img.fid=++this.gi);const m=this.take('f'+id+'|'+sx+','+sy+','+sh,()=>{const g=this.puff(img,sx,sy,sw,sh,o.fat),q=new THREE.Mesh(g,this.mat(this.figTex(img),'fig'));q.castShadow=q.receiveShadow=true;q.frustumCulled=false;const x=new THREE.Mesh(g,this.xray(img));x.renderOrder=5;x.matrixAutoUpdate=false;x.frustumCulled=false;q.add(x);q.x=x;return q});
    m.matrix.copy(M);const u=m.material.own;u.uB.value.set(b.x,b.y,b.z,0);const h=o.hit||0;u.uHit.value.set(...(o.tint||[1,1,1]),h);u.uA.value=o.a??1;u.uLit.value=o.lit||0;m.castShadow=!o.noShadow&&(o.a??1)>.4;m.x.visible=!!o.xray;if(o.xray)m.x.material.color.set(o.xray);return m},
  // the black lead line round a figure: the same model, a little fatter and inside out
  ink(own){const m=new THREE.MeshBasicMaterial({color:0x050308,side:THREE.BackSide,stencilWrite:true,stencilRef:1,stencilZPass:THREE.ReplaceStencilOp});m.onBeforeCompile=s=>{Object.assign(s.uniforms,own,{uInk:this.inkW});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uInk;'+MOVE).replace('#include <begin_vertex>','vec3 transformed=uK.x<0.?position:mv_(position);').replace('#include <project_vertex>',`vec3 nq=normal;
        #ifdef USE_SKINNING
        mat4 sk=skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW;nq=(sk*vec4(nq,0.)).xyz;
        #endif
        vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xyz+=normalize((modelViewMatrix*vec4(nq,0.)).xyz)*uInk*-mvPosition.z;gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'fr-ink';return m},
  inkW:{value:.0011},
  xray(img,own){const m=new THREE.MeshBasicMaterial({map:img?this.figTex(img):null,transparent:true,opacity:.4,depthFunc:THREE.GreaterDepth,depthWrite:false,stencilWrite:true,stencilRef:0,stencilFunc:THREE.EqualStencilFunc});m.onBeforeCompile=s=>{if(own){Object.assign(s.uniforms,own);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+MOVE).replace('#include <begin_vertex>','vec3 transformed=uK.x<0.?position:mv_(position);')}s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*(mvPosition+vec4(0.,0.,60.,0.));vec4 tp=projectionMatrix*mvPosition;gl_Position.xy=tp.xy/tp.w*gl_Position.w;');
      if(!own)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','if(texture2D(map,vUv).a<.5)discard;')};m.customProgramCacheKey=()=>'fr-x'+!!own;return m},
  // ---------- a glow that things can stand in front of ----------
  glow(x,y,z,r,c,a){const k=c.length===4?'#'+[...c.slice(1)].map(q=>q+q).join(''):c.slice(0,7),m=this.take('g'+k,()=>{const t=this.gm[k]||(this.gm[k]=new THREE.CanvasTexture(glow(k))),q=new THREE.Mesh(this.glowGeo,new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));q.renderOrder=10;q.frustumCulled=false;return q});m.material.opacity=a;m.matrix.copy(this.bill).scale(V_.set(r,r,1)).setPosition(x,z,y)},
  // ---------- the level itself ----------
  level(R){if(this.dead)return;if(!this.r)this.init();if(this.dead)return;const T=THREE,g=R.g,s=seeded(R.w*7+R.halls.length*13+R.n+1);if(this.lv){this.sc.remove(this.lv);this.lv.traverse(o=>{o.geometry&&o.geometry.dispose()})}
    const lv=this.lv=new T.Group(),id=R.id==='self'?'boss':R.id,t=TONE[R.id]||TONE.shadow,B_={f:[],w:[],s:[],g:[],p:[]},UV={f:[],w:[],s:[],g:[],p:[]};this.tone=t;this.id=id;
    const quad=(k,a,b,c,d,u)=>{B_[k].push(...a,...b,...c,...a,...c,...d);UV[k].push(...u[0],...u[1],...u[2],...u[0],...u[2],...u[3])};
    const FT={shadow:470,tilted:300,tiny:330,sound:470,space:560,draft:560,boss:560}[id],ST=id==='tiny'?420:320;
    const top=(x0,y0,x1,y1,z,k='f',q=FT)=>quad(k,[x0,z,y0],[x0,z,y1],[x1,z,y1],[x1,z,y0],[[x0/q,-y0/q],[x0/q,-y1/q],[x1/q,-y1/q],[x1/q,-y0/q]]);
    // a wall face: d is the way it looks (0 east, 1 north, 2 south, 3 west), from height b up to z
    const face=(d,x,y,l,b,z,k='s',q=ST)=>{if(z-b<1)return;const v=[-(-b)/q,z/q],u0=(d===0||d===3?y:x)/q,u1=u0+l/q;
      const[a,c]=d===2?[[x,y],[x+l,y]]:d===1?[[x+l,y],[x,y]]:d===0?[[x,y+l],[x,y]]:[[x,y],[x,y+l]];quad(k,[a[0],b,a[1]],[c[0],b,c[1]],[c[0],z,c[1]],[a[0],z,a[1]],[[u0,v[0]],[u1,v[0]],[u1,v[1]],[u0,v[1]]])};
    const box=(x0,y0,x1,y1,b,z,k='w',q=ST)=>{top(x0,y0,x1,y1,z,k,q);face(2,x0,y1,x1-x0,b,z,k,q);face(0,x1,y0,y1-y0,b,z,k,q);face(3,x0,y0,y1-y0,b,z,k,q);face(1,x0,y0,x1-x0,b,z,k,q)};
    let lo=1e9;for(let c=0;c<g.k.length;c++)if(g.k[c])lo=min(lo,g.z[c]);this.lo=lo;const DEEP=lo-760,N4=4;
    const zAt=(c,x,y)=>zIn(g,c,x,y);R.glass=[];const pil=[];
    for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const c=j*g.w+i,k=g.k[c],x=i*C,y=j*C;if(k===VOID)continue;
      if(k===FLOOR){const r=g.rs[c];
        const side=(d,x_,y_,l,mz)=>{const[dx,dy]=DIR[d],o=c+dx+dy*g.w,ok=g.k[o]===FLOOR,cx_=x_+(dx?0:l/2)+dx*.5,cy_=y_+(dy?0:l/2)+dy*.5,nz=ok?zAt(o,clamp(cx_,(i+dx)*C+.1,(i+dx)*C+C-.1),clamp(cy_,(j+dy)*C+.1,(j+dy)*C+C-.1)):DEEP;if(nz<mz)face(d,x_,y_,l,ok?nz-(g.rs[o]?14:0):DEEP,mz)};
        if(!r){top(x,y,x+C,y+C,g.z[c]);side(0,x+C,y,C,g.z[c]);side(2,x,y+C,C,g.z[c]);side(3,x,y,C,g.z[c]);side(1,x,y,C,g.z[c])}
        else for(let q=0;q<N4;q++){const rx=g.rx[c],ry=g.ry[c],w=C/N4,z=g.z[c]+r*(q+1)/N4,lo_=g.z[c]+r*q/N4-1; // steps
          const a=rx?(rx>0?x+q*w:x+C-(q+1)*w):x,b=ry?(ry>0?y+q*w:y+C-(q+1)*w):y,W=rx?w:C,H=ry?w:C;top(a,b,a+W,b+H,z,'w',220);
          if(rx>0)face(3,a,b,H,lo_,z);if(rx<0)face(0,a+W,b,H,lo_,z);if(ry<0)face(2,a,b+H,W,lo_,z);if(ry>0)face(1,a,b,W,lo_,z);
          if(rx){side(2,a,b+H,W,z);side(1,a,b,W,z)}else{side(0,a+W,b,H,z);side(3,a,b,H,z)}}
        // a low wall where a railing stands
        if(id!=='space')DIR.forEach(([dx,dy],d)=>{const o=c+dx+dy*g.w;if(g.k[o]!==RAIL)return;const z=g.z[c]+(r?r/2:0),h=id==='tiny'?20:30,e=14,a=dx>0?x+C:dx<0?x-e:x,b=dy>0?y+C:dy<0?y-e:y;box(a,b,a+(dx?e:C),b+(dy?e:C),z-60,z+h,'w');if((i+j)%3===0&&!r)box(a-4,b-4,a+(dx?e+4:18),b+(dy?e+4:18),z-90,z+h+20,'w')})}
      if(k===WALL){const z=g.z[c],H=z+(id==='tiny'?300:270)+(i%4===0?26:0);box(x,y,x+C,y+C,DEEP,H,'w');if(i%4===0)box(x+24,y+C,x+56,y+C+16,z-60,H-60,'w')}}
    // windows of glass in the back walls, with light falling through them
    for(const h of R.halls)if(id!=='space'){const y=(h.j)*C,n=max(1,floor(h.w/6));for(let q=0;q<n;q++){let i=h.i+round((q+.5)*h.w/n)-1;const c=(h.j-1)*g.w+i;if(g.k[c]!==WALL||g.k[c+1]!==WALL)continue;const x=(i+1)*C,z=h.z+136,e=112,w=id==='tiny'||id==='space'?e*.84:e*.56,a=.5-w/e/2+.01,b=1-a;quad('g',[x-w,z-e,y+3],[x+w,z-e,y+3],[x+w,z+e,y+3],[x-w,z+e,y+3],[[a,.02],[b,.02],[b,.98],[a,.98]]);R.glass.push({x,y,z:h.z,q:hash(x)})}}
    // columns far below, so you feel how high up you are
    for(let q=0;q<90;q++){const x=s()*(R.w+1600)-800,y=s()*(R.h+1600)-800;let near=0;for(let a=-3;a<4&&!near;a++)for(let b=-3;b<4;b++){const c=at(x+a*C,y+b*C);if(c>=0&&g.k[c]&&!(near=0))near=1}const w=50+s()*60,z=lo-(near?330:150)-s()*320;if(id==='space'){continue}box(x-w,y-w,x+w,y+w,lo-1500,z,'s');box(x-w-14,y-w-14,x+w+14,y+w+14,z,z+26,'w')}
    // broken stone that has gathered along walls and edges, and candles somebody left by the walls
    R.cand=[];for(const k of'rob'){B_[k]=[];UV[k]=[]}if(id!=='space'){const ico=new T.IcosahedronGeometry(1,0).attributes.position.array,stone=(x,y,z,r)=>{const a=s()*6,ca=cos(a),sa=sin(a),sx=.7+s()*.7,sy=.35+s()*.45,q=s()*9;for(let i=0;i<ico.length;i+=3){const j=.72+.5*hash(round(ico[i]*9)+round(ico[i+1]*9)*3.1+round(ico[i+2]*9)*7.7+q),X=ico[i]*r*j*sx,Y=ico[i+1]*r*j*sy,Z=ico[i+2]*r*j;const wx=x+X*ca-Z*sa,wz=y+X*sa+Z*ca;B_.r.push(wx,z+Y+r*sy*.3,wz);UV.r.push(wx/130+Y/200,wz/130+Y/90)}};
      // a bent tube with its own thickness at every point: roots and bones
      const tube=(k,P,n=6)=>{const ring=P.map((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(d.z,.01,-d.x).normalize(),v=u.clone().cross(d);return[...Array(n+1)].map((_,q)=>{const t=q/n*TAU,r=p[3];return[p[0]+(u.x*cos(t)+v.x*sin(t))*r,p[1]+(u.y*cos(t)+v.y*sin(t))*r,p[2]+(u.z*cos(t)+v.z*sin(t))*r]})});for(let i=0;i<ring.length-1;i++)for(let q=0;q<n;q++)quad(k,ring[i][q],ring[i+1][q],ring[i+1][q+1],ring[i][q+1],[[q/n,i/3],[q/n,(i+1)/3],[(q+1)/n,(i+1)/3],[(q+1)/n,i/3]])};
      const flat=(x,y,z)=>{const c=at(x,y);return c>=0&&g.k[c]===FLOOR&&!g.rs[c]&&abs(g.z[c]-z)<2};
      const root=(x,y,z,a,r,n)=>{const L=[];for(let i=0;i<n;i++){const q=r*(1-i/n)+.6;L.push([x,z+q*.35+(i%3===1?q*.5:0),y,q]);if(i>2&&n>7&&s()<.22)root(x,y,z,a+(s()<.5?1:-1)*(.6+s()*.5),q*.7,n-i);a+=(s()-.5)*.9;x+=cos(a)*(11+r);y+=sin(a)*(11+r);if(!flat(x,y,z)&&i){break}}if(L.length>2)tube('o',L,5)};
      const bones=(x,y,z,n)=>{for(let i=0;i<n;i++){const a=s()*TAU,e=s()*34,X=x+cos(a)*e,Y=y+sin(a)*e*.7,b=s()*TAU,h=z+2+s()*7*(1-e/34),t=s();if(!flat(X,Y,z))continue;
        if(t<.16){const w=6.5+s()*2;tube('b',[-1,-.8,-.35,.2,.7,1.05,1.3].map((q,i)=>[X+cos(b)*q*w,h+w*.6-(i>4?w*.25:0),Y+sin(b)*q*w,w*[.05,.62,.95,1,.8,.55,.05][i]]),8)} // a skull
        else if(t<.5){const R=9+s()*7;tube('b',[0,1,2,3,4,5].map(i=>{const q=i/5*2.5;return[X+cos(b)*cos(q)*R,h+sin(q)*R*.75,Y+sin(b)*cos(q)*R+i,1.7-i*.2]}),5)} // a rib
        else{const l=9+s()*9,w=1.5+s();tube('b',[-1,-.94,-.8,.8,.94,1].map((q,i)=>[X+cos(b)*q*l,h+w,Y+sin(b)*q*l,w*[.5,1.7,.9,.9,1.7,.5][i]]),6)}}};
      const dead=/shadow|tilted|boss/.test(id),wild=!/tiny|draft/.test(id),clutter=(c,x,y,z)=>{const W=DIR.map(([dx,dy])=>{const o=c+dx+dy*g.w,k=g.k[o];return k===WALL||k===FLOOR&&!g.rs[o]&&g.z[o]>z+40?1:k===VOID||k===FLOOR&&!g.rs[o]&&g.z[o]<z-20?-1:0});
        for(let d=0;d<4;d++){const[dx,dy]=DIR[d],e=q=>[dx?(dx>0?x+C-q:x+q):x+s()*C,dy?(dy>0?y+C-q:y+q):y+s()*C];
          if(wild&&W[d]<0)for(let n=floor(s()*4);n--;){const[a,b]=e(s()*7-3);stone(a,b,z-3,5+s()*s()*13)} // a crumbling edge
          if(W[d]>0){if(wild&&s()<.13){const[a,b]=e(4);root(a,b,z,atan2(-dy,-dx)+(s()-.5)*1.4,5+s()*7,8+floor(s()*9))}if(dead&&s()<.05){const[a,b]=e(24);bones(a,b,z,5+floor(s()*12))}}}
        for(const[u,v]of[[0,1],[0,2],[3,1],[3,2]])if(wild&&W[u]>0&&W[v]>0&&s()<.7){const X=u?x+4:x+C-4,Y=v===1?y+4:y+C-4;for(let q=0;q<13;q++){const e=s()*s()*46,f=s()*46*(1-e/46);stone(X+(u?1:-1)*e,Y+(v===1?1:-1)*f,z+(46-e-f)*.3*s(),5+s()*s()*20)}}}; // rubble slid into the corner
      for(let j=0;j<g.h;j++)for(let i=0;i<g.w;i++){const c=j*g.w+i;if(g.k[c]!==FLOOR||g.rs[c])continue;const z=g.z[c],x=i*C,y=j*C;DIR.forEach(([dx,dy],d)=>{const o=c+dx+dy*g.w,k=g.k[o],w=k===WALL||k===FLOOR&&g.z[o]>z+40&&!g.rs[o];if(!w)return;const n=s()<.42?3+floor(s()*6):0;for(let q=0;q<n;q++){const u=s()*C,e=3+s()*s()*40;stone(dx?(dx>0?x+C-e:x+e):x+u,dy?(dy>0?y+C-e:y+e):y+u,z,2.5+s()*s()*13)}
          if(d===1&&k===WALL&&s()<.13){const n=1+floor(s()*6),o=x+s()*(C-30);for(let q=0;q<n;q++)R.cand.push({x:o+(q*12+s()*8)*(q%2?1:-.6),y:y+12+s()*(10+n*5),z,h:14+s()*s()*52,l:q===0})}});if(s()<.05)for(let q=0;q<4;q++)stone(x+s()*C,y+s()*C,z,1.5+s()*4);clutter(c,x,y,z)}}
    const add=(k,m,sh=1)=>{if(!B_[k].length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(B_[k]),3));q.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV[k]),2));q.computeVertexNormals();const o=new T.Mesh(q,m);o.castShadow=o.receiveShadow=!!sh;o.frustumCulled=false;lv.add(o);return o};
    const M=this.ms||(this.ms={}),mt=(n,k,o)=>M[n+k]||(M[n+k]=this.mat(this.tex(n,k==='floor'?{wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping}:{}),k,o));add('f',mt('t-'+id+'-f','floor',{bump:1.6}));add('w',this.wm=mt('t-'+id+'-w','wall'));add('s',mt('t-'+id+'-s','wall',{bump:3}));add('r',mt('t-'+id+'-s','wall',{bump:3}));for(const[k,a,b]of[['o',[52,40,30],[22,17,14]],['b',[196,180,146],[98,84,62]]])if(B_[k].length)add(k,M[k]||(M[k]=this.mat(this.grain(a,b),'wall',{bump:2})));
    this.gl_=this.gl_||new T.MeshBasicMaterial({toneMapped:false});this.gl_.map=this.tex('t-'+id+'-g');this.gl_.onBeforeCompile=q=>{Object.assign(q.uniforms,this.u);q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','vec3 tq=texture2D(map,vUv).rgb;float tl=max(tq.r,max(tq.g,tq.b));diffuseColor.rgb=max(mix(vec3(tl),tq,1.12),0.)*(.3+.62*smoothstep(.16,.8,tl));')};const gm=add('g',this.gl_,0);
    // shafts of light
    if(R.glass.length){const p=[],u=[];for(const w of R.glass){const l=330,e=74,X=w.x,Y=w.y+6,z=w.z;for(const o of[-34,0,34]){const a=[X+o-e*.5,z+215,Y],b=[X+o+e*.5,z+215,Y],c=[X+o+e*.8+130,z+2,Y+l],d=[X+o-e*.5+110,z+2,Y+l];p.push(...a,...d,...c,...a,...c,...b);u.push(0,1,0,0,1,0,0,1,1,0,1,1)}}
      const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));const m=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(t.win).convertSRGBToLinear()},uT:this.u.uT},vertexShader:'varying vec2 v;varying float w;void main(){v=uv;w=position.x*.02;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;varying float w;uniform vec3 c;uniform float uT;void main(){float a=smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x)*pow(v.y,1.1)*(.75+.25*sin(w*2.+uT*.4))*smoothstep(0.,.08,1.-v.y);gl_FragColor=vec4(c*a*.17,1.);}'}));m.renderOrder=8;m.frustumCulled=false;lv.add(m)}
    // the deep: mist, or stars
    const ab=new T.PlaneGeometry(1,1);ab.rotateX(-PI/2);const deep=(y,a,mode)=>{const m=new T.Mesh(ab,new T.ShaderMaterial({transparent:a<1,depthWrite:a>=1,uniforms:{a:{value:a},md:{value:mode},f:this.u.uFog,l:this.u.uLift,uT:this.u.uT,sd:{value:y}},vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`varying vec3 p;uniform vec3 f,l;uniform float a,md,uT,sd;float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),r=fract(q);r=r*r*(3.-2.*r);return mix(mix(h(i),h(i+vec2(1.,0.)),r.x),mix(h(i+vec2(0.,1.)),h(i+1.),r.x),r.y);}
      void main(){vec2 q=p.xz*.0016+sd;float m=n(q+uT*.012)*.55+n(q*2.3-uT*.018)*.3+n(q*5.1+uT*.03)*.15;if(md>.5){vec3 c=f*.5+mix(vec3(.10,.05,.28),vec3(.03,.16,.34),n(q*.7+3.))*smoothstep(.35,.85,m)*.75;vec2 g=p.xz/34.,e=floor(g);float s=h(e);vec2 o=fract(g)-vec2(h(e+7.),h(e+3.))*.7-.15;c+=vec3(.9,.95,1.2)*step(.86,s)*smoothstep(.09,0.,length(o))*(1.6+1.2*sin(uT*2.+s*90.));c+=vec3(1.2,.8,.6)*step(.985,s)*smoothstep(.3,0.,length(o))*.6;gl_FragColor=vec4(c,1.);}
      else gl_FragColor=vec4(f*(.55+1.1*m)+l*l*m*2.2,a<1.?a*smoothstep(.34,.8,m):1.);}`}));m.scale.set(6500,1,6500);m.position.set(0,y,0);m.frustumCulled=false;m.deep=1;m.renderOrder=a<1?5+a:0;lv.add(m);return m};
    this.deeps=id==='space'?[deep(lo-900,1,1)]:[deep(lo-1050,1,0),deep(lo-150,.5,0),deep(lo-300,.7,0),deep(lo-520,.85,0)];
    if(id==='space')for(let q=0;q<26;q++){const w=16+s()*70,o=new T.Mesh(new T.IcosahedronGeometry(w,1),mt('t-space-s','wall',{bump:3})),p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=.75+.5*hash(round(p.getX(i))+round(p.getY(i))*3.1+round(p.getZ(i))*7.7+q);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.8,p.getZ(i)*k)}o.geometry.computeVertexNormals();let x,y;do{x=s()*(R.w+800)-400;y=s()*(R.h+800)-400}while(at(x,y)>=0&&g.k[at(x,y)]);o.position.set(x,lo-60-s()*420,y);o.rotation.set(s()*6,s()*6,0);lv.add(o)}
    this.sc.add(lv);this.u.uFog.value.set(t.fog).convertSRGBToLinear();this.u.uLift.value.setRGB(...t.lift);this.sun.color.set(t.moon).convertSRGBToLinear();this.sun.intensity=t.m*1.25;this.dcFor=null},
  // solids that are real shapes, not pictures
  shape(k,x,y,z,s,rot=0,sy=s){const T=THREE,m=this.take('s'+k+(/pillar/.test(k)?this.id:''),()=>{let g,mm=this.wm;
      if(k==='pillar'){const p=[[0,0],[38,0],[38,12],[31,16],[31,26],[25,31],[23,120],[27,126],[34,132],[34,146],[0,147]].map(q=>new T.Vector2(...q));g=new T.LatheGeometry(p,16);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*1.0,g.attributes.position.getY(i)/320);g=g.toNonIndexed();g.computeVertexNormals();const nn=g.attributes.normal,uu=g.attributes.uv,pp=g.attributes.position;for(let i=0;i<uu.count;i++)if(nn.getY(i)>.7)uu.setXY(i,pp.getX(i)/160,pp.getZ(i)/160)}
      if(k==='spike'){const p=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++){const c=new T.ConeGeometry(5,34,5).toNonIndexed();c.translate(-33+i*22,17,-33+j*22);p.push(...c.attributes.position.array)}g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.length/3*2,2));g.computeVertexNormals();mm=new T.MeshLambertMaterial({color:0xcfd8e6,emissive:0x59626e})}
      if(k==='rock'){g=new T.ConeGeometry(1,1,5).toNonIndexed();g.translate(0,.5,0);g.computeVertexNormals();mm=new T.MeshLambertMaterial({color:0x8a78c0,emissive:0x2a2340})}
      if(k==='gem'){g=new T.OctahedronGeometry(1,0);g.scale(.72,1.25,.72);mm=new T.MeshLambertMaterial({color:0xfff3cf,emissive:0xc98a3a})}
      if(k==='ball'){g=new T.SphereGeometry(1,20,14);mm=new T.MeshBasicMaterial({color:0})}
      if(k==='wave'){g=new T.CylinderGeometry(.5,.5,1,9,28,true);g.rotateZ(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),k=(.62+.5*hash(round(u*28)*3.7+round(atan2(p.getY(i),p.getZ(i))*3)))*min(1,(.5-abs(u))*9+.25);p.setXYZ(i,u,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();mm=new T.MeshPhongMaterial({color:0x2c1208,emissive:0x240802,specular:0x2a1c10,shininess:26})}
      if(k==='planet'){g=new T.SphereGeometry(1,28,20);const i=SP.planet;mm=this.mat(this.figTex(i.c),'wall');g=g.toNonIndexed();const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.5+p.getX(i)*.34,.5+p.getY(i)*.34)}
      const o=new T.Mesh(g,mm);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;return o});
    m.matrix.makeRotationY(rot).scale(V_.set(s,sy,s)).setPosition(x,z,y);return m},
  begin(){for(const k in this.pools){const p=this.pools[k];p.n=0}},
  end(){for(const k in this.pools){const p=this.pools[k];for(let i=p.n;i<p.L.length;i++)p.L[i].visible=false}},
  // ---------- camera ----------
  aimCam(){const c=G.cam,D=camD(),k=this.cam,W=innerWidth,H=innerHeight;k.aspect=W/H;k.near=c.p===undefined?120:12;const q=c.p??PITCH;k.position.set(c.x,c.z+D*sin(q),c.y+D*cos(q));k.up.set(0,1,0);k.lookAt(c.x,c.z,c.y);k.rotateZ(c.a);k.setViewOffset(W,H,-c.sx,-c.sy,W,H);k.updateMatrixWorld();this.bill=(this.bill||new THREE.Matrix4()).extractRotation(k.matrixWorld);
    WIN.x=round((c.x-WIN.w/2)*WIN.s)/WIN.s;WIN.y=round((c.y-60-WIN.h*.54)*WIN.s)/WIN.s},
  // the strongest lights near you become real ones, with shine and shape
  pl:[],lamps(){const c=G.cam,L=this.pl,u=this.u;for(const l of L)l.s=l.a*l.r*(l.own?9:1)/(260+hypot(l.x-c.x,l.y-c.y));L.sort((a,b)=>b.s-a.s);for(let i=0;i<NL;i++){const l=L[i],p=u.uPL.value[i],q=u.uPC.value[i];if(!l){p.set(0,-9999,0,1);q.set(0,0,0);continue}p.set(l.x,l.z,l.y,l.r*1.25);LC_.set(l.c).convertSRGBToLinear();q.set(LC_.r,LC_.g,LC_.b).multiplyScalar(l.a)}L.length=0},
  // 0 is the best picture
  level_(q){this.q=q;this.n=0;const s=this.sun.shadow,m=q>1?1024:q?2048:4096;if(s.mapSize.x!==m){s.mapSize.set(m,m);if(s.map){s.map.dispose();s.map=null}}this.size()},
  size(){DPR=min(devicePixelRatio||1,[2,1.75,1.4,1][this.q])*(devicePixelRatio<1.2&&!this.q&&innerWidth<2000?1.25:1);const W=this.W=round(innerWidth*DPR),H=this.H=round(innerHeight*DPR);cv.width=W;cv.height=H;this.to&&this.to.dispose();if(!this.r)return;this.r.setPixelRatio(1);this.r.setSize(W,H,false);const T=THREE,o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};for(const t of this.rt||[])t.dispose();
    const w=max(1,W>>2),h=max(1,H>>2);this.rt=[new T.WebGLRenderTarget(W,H,{...o,stencilBuffer:true,samples:this.q<2?4:0,depthTexture:Object.assign(new T.DepthTexture(W,H,T.UnsignedInt248Type),{format:T.DepthStencilFormat})}),new T.WebGLRenderTarget(w,h,o),new T.WebGLRenderTarget(w,h,o),new T.WebGLRenderTarget(max(1,W>>1),max(1,H>>1),{...o,type:T.UnsignedByteType}),new T.WebGLRenderTarget(max(1,W>>1),max(1,H>>1),{...o,type:T.UnsignedByteType})]},
  initPost(){const T=THREE,V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',H='varying vec2 v;uniform sampler2D t;uniform vec2 px;',mk=(f,u={})=>new T.ShaderMaterial({vertexShader:V,fragmentShader:H+f,depthTest:false,depthWrite:false,uniforms:{t:{value:null},px:{value:new T.Vector2()},...u}});
    this.cut=mk('uniform sampler2D ov;void main(){vec3 c=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-vec2(px.x,-px.y)).rgb)*.25;c=min(c,vec3(1.8));vec4 o=texture2D(ov,v);c+=o.rgb*o.rgb*.5;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.55,1.3,l),1.);}',{ov:{value:this.to}});
    this.blur=mk('void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<5;i++){float f=float(i);c+=(texture2D(t,v+px*f).rgb+texture2D(t,v-px*f).rgb)*(.18-.032*f);}gl_FragColor=vec4(c,1.);}');
    // how closed in every spot is: twelve looks round it, compared with the depth picture
    this.ao=mk(`uniform vec4 k;uniform vec2 nf;float z(vec2 p){float d=texture2D(t,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}vec3 P(vec2 p){float q=z(p);return vec3((p*2.-1.)*k.xy*q,-q);}
      void main(){vec3 p=P(v),n=normalize(cross(dFdx(p),dFdy(p)));float r=k.z,s=r/(k.y*-p.z*2.),a=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,g=j+float(i)*2.4;vec3 d=P(v+vec2(cos(g)*k.y/k.x,sin(g))*s*sqrt(f))-p;float l=length(d);a+=max(0.,dot(n,d)/(l+.01)-.12)*smoothstep(r*1.6,r*.4,l);}
      gl_FragColor=vec4(clamp(1.-a/12.*k.w,0.,1.));}`,{k:{value:new T.Vector4()},nf:{value:new T.Vector2()}});
    this.soft=mk('void main(){float s=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++)s+=texture2D(t,v+(vec2(float(x),float(y))+.5)*px).r;gl_FragColor=vec4(s/16.);}');
    this.mix=mk(`uniform sampler2D b,ov,ao;uniform float aok;uniform vec4 s[5];uniform vec2 asp,cm;uniform vec3 lift,gain;uniform float tm,hurt,stop,mist,low,fxs,imp;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      vec3 tn(vec3 c){c*=1.55;return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));}
      void main(){vec2 u=v;for(int i=0;i<5;i++){vec2 d=(v-s[i].xy)*asp;float l=length(d),w=(l-s[i].z)/.03;u-=d/max(l,.001)/asp*exp(-w*w)*s[i].w;}
        float ca=(.0006+hurt*.0035)*fxs;vec2 o=(v-.5)*ca*2.;vec3 c=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);vec3 bl=texture2D(b,u).rgb;float oc=mix(1.,texture2D(ao,u).r,aok*(1.-smoothstep(.55,1.6,max(c.r,max(c.g,c.b)))));c*=mix(vec3(oc*oc),vec3(oc),vec3(.35,.2,.2));
        c=tn(c+bl*.36*fxs);float lum=dot(c,vec3(.3,.59,.11));
        vec2 q=(v*asp+cm)*3.2;float m=ns(q+vec2(tm*.05,tm*.02))*.6+ns(q*2.3-vec2(tm*.07,0.))*.4;c+=(lift*1.1+.015)*smoothstep(.42,.95,m)*mist*(1.-lum)*fxs;
        c=c*gain+lift*(1.-lum)*.22;c=mix(c,c*c*(3.-2.*c),.42);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.06);
        vec4 ol=texture2D(ov,u);float mc=max(ol.r,max(ol.g,ol.b));c=c*(1.-clamp(ol.a-mc*.8,0.,1.))+ol.rgb;
        c=mix(c,vec3(lum)*vec3(.72,.86,1.18),stop*.8);if(imp>0.)c=mix(c,vec3(smoothstep(.2,.26,imp>1.5?1.-lum-.3:lum)),1.);vec2 e=(v-.5)*vec2(1.,.92);float vg=smoothstep(.3,.74,length(e));c=mix(c,mix(vec3(0.),vec3(.24,.02,.03),low),vg*(.72+low*.2));
        c+=(h(v*917.+fract(tm))-.5)*.022;gl_FragColor=vec4(c,1.);}`,{b:{value:null},ao:{value:null},aok:{value:1},ov:{value:this.to},s:{value:[0,1,2,3,4].map(()=>new T.Vector4(0,0,0,0))},asp:{value:new T.Vector2()},cm:{value:new T.Vector2()},lift:{value:new T.Vector3()},gain:{value:new T.Vector3()},tm:{value:0},hurt:{value:0},stop:{value:0},mist:{value:1},low:{value:0},fxs:{value:1},imp:{value:0}})},
  pass(m,t,to,x,y){m.uniforms.t.value=t;m.uniforms.px.value.set(x,y);this.quad.material=m;this.r.setRenderTarget(to);this.r.render(this.qs,this.qc)},
  render(dt){if(this.dead||!this.r||this.lost||!G.room||!this.lv)return;
    // a slow computer gets a plainer picture instead of a slow game
    if(dt>0&&dt<.2){this.avg=lerp(this.avg,dt,.03);if(++this.n>150&&(meta.gfx==='auto'?this.avg>.0245&&this.q<3:meta.gfx==='high'&&(this.avg>.0225&&this.q<1||this.avg>.034&&this.q<2))){this.level_(this.q+1);return}}
    const r=this.r,R=G.room,c=G.cam,u=this.u,t=this.tone;this.tm.needsUpdate=this.tl.needsUpdate=this.to.needsUpdate=true;
    if(R.dc&&(this.dcFor!==R.dc)){this.td.dispose();this.td.image=R.dc;this.dcFor=R.dc;R.dcd=1}if(R.dc&&R.dcd){this.td.needsUpdate=true;R.dcd=0}if(!R.dc&&!this.blank){const b=document.createElement('canvas');b.width=b.height=2;this.blank=new THREE.CanvasTexture(b)}u.uDc.value=R.dc?this.td:this.blank;u.uDs.value.set(R.w,R.h);const al=ALB[R.id]||ALB.shadow;u.uAlb.value.set(...al);this.lamps();
    u.uWin.value.set(WIN.x,WIN.y,WIN.w,WIN.h);u.uCz.value=c.z;u.uT.value=G.t;for(const d of this.deeps){d.position.x=c.x;d.position.z=c.y}
    const q=2300/this.sun.shadow.mapSize.x,sx=round(c.x/q)*q,sy=round((c.y-80)/q)*q;this.sun.target.position.set(sx,c.z,sy);this.sun.position.set(sx-820,c.z+1300,sy-660);
    r.setRenderTarget(this.rt[0]);r.setClearColor(0,1);r.clear();r.render(this.sc,this.cam);
    const[M,A,B_,O1,O2]=this.rt,k_=this.cam,ta=Math.tan(k_.fov*PI/360),hq=this.q<1?1:0;if(hq){const a=this.ao.uniforms;a.k.value.set(ta*k_.aspect,ta,46,2.7);a.nf.value.set(k_.near,k_.far);this.pass(this.ao,M.depthTexture,O1,1/W_(this),1/this.H);this.pass(this.soft,O1.texture,O2,1/O1.width,1/O1.height)}
    const x=1/A.width,y=1/A.height,W=this.W,H=this.H,fx_=meta.fx?1:0;if(fx_){this.pass(this.cut,M.texture,A,1/W,1/H);this.pass(this.blur,A.texture,B_,x,0);this.pass(this.blur,B_.texture,A,0,y);this.pass(this.blur,A.texture,B_,x*2.6,0);this.pass(this.blur,B_.texture,A,0,y*2.6)}
    const m=this.mix.uniforms,at=(X,Y,z)=>{const p=proj(X,Y,z);return[p[0]/innerWidth,1-p[1]/innerHeight,p[2]]};m.b.value=A.texture;m.ao.value=O2.texture;m.aok.value=hq;for(const v of m.s.value)v.set(0,0,0,0);
    if(fx_)G.fx.filter(f=>(f.k==='blast'&&f.r>88)||f.k==='nova').slice(-5).forEach((f,i)=>{const k=1-f.t/f.m,p=at(f.x,f.y,f.gz||0);m.s.value[i].set(p[0],p[1],f.r*p[2]/innerHeight*(.35+.95*k),.016*(1-k)*min(1.6,f.r/150))});
    m.asp.value.set(W/H,1);m.cm.value.set(c.x*c.s/innerHeight,-c.y*c.s/innerHeight);m.lift.value.set(...t.lift);m.gain.value.set(...t.gain);m.tm.value=G.t%1000;m.fxs.value=fx_;m.low.value=lerp(m.low.value,P&&P.hp/P.mh<.3?1:0,.1);
    m.hurt.value=max(0,...G.fx.filter(f=>f.k==='red').map(f=>f.t/f.m));m.imp.value=!fx_?0:Shift.t<.05?2:Shift.t<.12?1:0;m.stop.value=lerp(m.stop.value,G.stop>0?1:G.slow>0?.55:0,.25);m.mist.value=R.id==='space'?.6:1;
    this.pass(this.mix,M.texture,null,1/W,1/H)}
};
const LC_=new THREE.Color(),ALB={shadow:[.85,.8],tilted:[.85,.38],tiny:[.95,.3],sound:[1,1],space:[.9,.62],draft:[1.1,.24],boss:[.7,.24],self:[.6,.24]}; // how colourful and how bright the stone is
const V_=new THREE.Vector3(),M_=new THREE.Matrix4(),LM=new THREE.Matrix4(),SM3=new THREE.Matrix4();
window.V3=V3;
// the leaning plane a figure stands in: right, up, towards you
LM.makeRotationX(-LEAN);
// a painted sprite as a solid, feet at x,y,z
function put(n,x,y,z,h,o={}){const s=SP[n];if(!s||!V3.r)return;const k=h/s.h*(o.sc||1);M_.makeTranslation(x,z,y);M_.multiply(LM);if(o.yaw)M_.multiply(SM3.makeRotationY(o.yaw));if(o.rot)M_.multiply(SM3.makeRotationZ(-o.rot));M_.multiply(SM3.makeScale((o.fl?-1:1)*(o.sx||1)*k,(o.sy||1)*k,k));M_.multiply(SM3.makeTranslation(-s.w/2,s.h,0));V3.solid(s.c,0,0,s.w,s.h,M_,{x,y,z},o)}
addEventListener('resize',()=>V3.size());V3.size();if(meta.gfx==='fast')V3.level_(2);
