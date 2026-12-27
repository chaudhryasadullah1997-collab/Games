'use strict';
// ---------- the finished picture: glow, shockwaves, relief, mist and colour, drawn over the flat one ----------
// If WebGL is missing or slow, the flat picture underneath is the game.
const Post={el:document.getElementById('post'),gl:null,dead:false,avg:.016,n:0,
  TONE:{shadow:[[.03,.035,.09],[1.08,1,.9]],tilted:[[.045,.02,.08],[1.05,.98,1.06]],tiny:[[.05,.03,.01],[1.1,1.02,.86]],sound:[[.0,.03,.05],[.94,1.05,1.08]],space:[[.02,.025,.09],[.98,1,1.12]],draft:[[.04,.03,.02],[1.05,1.02,.94]],boss:[[.02,.03,.08],[1.06,1,.95]],self:[[.06,.01,.04],[1.1,.96,.96]]},
  init(){const g=this.gl=this.el.getContext('webgl',{alpha:false,antialias:false});if(!g)return this.dead=true;
    const V='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}',H='precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 px;';
    const mk=f=>{const p=g.createProgram();for(const[k,s]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,H+f]]){const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.bindAttribLocation(p,0,'p');g.linkProgram(p);const u={};for(let i=0;i<g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i++){const n=g.getActiveUniform(p,i).name.replace('[0]','');u[n]=g.getUniformLocation(p,n)}return{p,u}};
    this.cut=mk('void main(){vec3 c=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v-vec2(px.x,-px.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.5,.95,l),1.);}');
    this.blur=mk('void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<5;i++){float f=float(i);c+=(texture2D(t,v+px*f).rgb+texture2D(t,v-px*f).rgb)*(.18-.032*f);}gl_FragColor=vec4(c,1.);}');
    this.mix=mk(`uniform sampler2D b;uniform vec4 s[5];uniform vec2 asp,me,cam;uniform vec3 lift,gain;uniform float tm,hurt,stop,mist;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      float L(vec2 p){return dot(texture2D(t,p).rgb,vec3(.33));}
      void main(){vec2 u=v;for(int i=0;i<5;i++){vec2 d=(v-s[i].xy)*asp;float l=length(d),w=(l-s[i].z)/.03;u-=d/max(l,.001)/asp*exp(-w*w)*s[i].w;}
        float ca=.0007+hurt*.007;vec2 o=(v-.5)*ca*2.;vec3 c=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);
        vec2 g=vec2(L(u+vec2(px.x*1.6,0.))-L(u-vec2(px.x*1.6,0.)),L(u+vec2(0.,px.y*1.6))-L(u-vec2(0.,px.y*1.6)));vec2 dir=(me-v)*asp;c*=1.-clamp(dot(g,normalize(dir+.0001))*1.5,-.3,.3)*smoothstep(1.1,.1,length(dir));
        vec3 bl=texture2D(b,u).rgb;c+=bl*.5;float lum=dot(c,vec3(.3,.59,.11));
        vec2 q=(v*asp+cam)*3.2;float m=ns(q+vec2(tm*.05,tm*.02))*.6+ns(q*2.3-vec2(tm*.07,0.))*.4;c+=(lift*1.3+.022)*smoothstep(.42,.95,m)*mist*(1.-lum);
        c=c*gain+lift*(1.-lum)*.35;c=mix(c,c*c*(3.-2.*c),.38);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.1);
        c=mix(c,vec3(lum)*vec3(.72,.86,1.18),stop*.8);c+=(h(v*917.+fract(tm))-.5)*.026;gl_FragColor=vec4(c,1.);}`);
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);
    this.tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,x]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,x);return t};this.src=this.tex();
    this.el.addEventListener('webglcontextlost',()=>{this.off()})},
  off(){this.dead=true;this.el.hidden=true},
  size(W,H){const g=this.gl;this.el.width=W;this.el.height=H;if(this.fb)for(const f of this.fb){g.deleteTexture(f.t);g.deleteFramebuffer(f.f)}this.w=max(1,W>>2);this.h=max(1,H>>2);this.fb=[0,1].map(()=>{const t=this.tex(),f=g.createFramebuffer();g.texImage2D(g.TEXTURE_2D,0,g.RGBA,this.w,this.h,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}})},
  pass(p,t,to,x,y){const g=this.gl;g.useProgram(p.p);g.bindFramebuffer(g.FRAMEBUFFER,to);g.viewport(0,0,to?this.w:cv.width,to?this.h:cv.height);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(p.u.t,0);g.uniform2f(p.u.px,x,y);if(p!==this.mix)g.drawArrays(g.TRIANGLES,0,3)},
  draw(dt){
    if(this.dead||!meta.fx||!G.room){this.el.hidden=true;return}
    // a slow computer gets the flat picture instead of a slow game
    if(dt>0){this.avg=lerp(this.avg,dt,.02);if(++this.n>240&&this.avg>.027)return this.off()}
    try{if(!this.gl){this.init();if(this.dead)return}const g=this.gl,W=cv.width,H=cv.height,c=G.cam,s=c.s*DPR;if(this.el.width!==W||this.el.height!==H||!this.fb)this.size(W,H);
      g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.src);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,cv);
      const[A,B_]=this.fb,x=1/this.w,y=1/this.h;this.pass(this.cut,this.src,A.f,1/W,1/H);this.pass(this.blur,A.t,B_.f,x,0);this.pass(this.blur,B_.t,A.f,0,y);this.pass(this.blur,A.t,B_.f,x*2.6,0);this.pass(this.blur,B_.t,A.f,0,y*2.6);
      this.pass(this.mix,this.src,null,1/W,1/H);const u=this.mix.u,at=(X,Y)=>{const a=(X-c.x)*s,b=(Y-c.y)*s,k=cos(c.a),q=sin(c.a);return[.5+(a*k-b*q)/W,.5-(a*q+b*k)/H]};
      g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,A.t);g.uniform1i(u.b,1);
      const S=new Float32Array(20);G.fx.filter(f=>(f.k==='blast'&&f.r>88)||f.k==='nova').slice(-5).forEach((f,i)=>{const k=1-f.t/f.m;S.set([...at(f.x,f.y),f.r*s/H*(.35+.95*k),.016*(1-k)*min(1.6,f.r/150)],i*4)});g.uniform4fv(u.s,S);
      const T=this.TONE[G.room.id]||this.TONE.shadow;g.uniform2f(u.asp,W/H,1);g.uniform2f(u.me,...at(P.x,P.y-30));g.uniform2f(u.cam,c.x*s/H,-c.y*s/H);g.uniform3f(u.lift,...T[0]);g.uniform3f(u.gain,...T[1]);g.uniform1f(u.tm,G.t%1000);
      g.uniform1f(u.hurt,max(0,...G.fx.filter(f=>f.k==='red').map(f=>f.t/f.m)));this.st=lerp(this.st||0,G.stop>0?1:G.slow>0?.55:0,.25);g.uniform1f(u.stop,this.st);g.uniform1f(u.mist,G.room.id==='space'?.7:1);
      g.drawArrays(g.TRIANGLES,0,3);this.el.hidden=false}
    catch(e){this.why=String(e);this.off()}}
};
