'use strict';
// ---------- maths ----------
const TAU=Math.PI*2, {cos,sin,atan2,hypot,min,max,abs,PI,floor,sqrt,sign,round}=Math;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=a=>a[floor(Math.random()*a.length)];
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const angd=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=floor(rnd(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)};
const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
function segDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1,t=clamp(((px-x1)*dx+(py-y1)*dy)/l);return hypot(px-x1-dx*t,py-y1-dy*t)}

// ---------- saved progress (this browser only) ----------
const SAVE='fractured-realms-play';
const meta=Object.assign({wax:0,up:{},mem:[],runs:0,wins:0,seen:{},cls:'lamplighter',sound:true,shake:true,fx:true,dif:'hard',name:''},(()=>{try{return JSON.parse(localStorage.getItem(SAVE))||{}}catch(e){return{}}})());
const saveMeta=()=>{try{localStorage.setItem(SAVE,JSON.stringify(meta))}catch(e){}};

addEventListener('pagehide',()=>{if(run&&run.wax>0)UI.bank()});
// ---------- input ----------
const keys={},pressed={};
const mouse={x:0,y:0,l:false,r:false,lp:false,rp:false};
const touch={on:false,mx:0,my:0,ax:0,ay:0,fire:false};
const KEYMAP={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
addEventListener('keydown',e=>{
  const k=KEYMAP[e.code]||e.code;
  if(['Space','Tab','KeyW','KeyA','KeyS','KeyD'].includes(k)&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&!(k==='Tab'&&!inPlay())&&!(k==='Space'&&e.target.tagName==='BUTTON'&&!inPlay()))e.preventDefault();
  if(!e.repeat){keys[k]=true;pressed[k]=true}
  Snd.wake();
  if(!e.repeat&&e.target.tagName!=='INPUT')onKey(k);
});
addEventListener('keyup',e=>{keys[KEYMAP[e.code]||e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.l=mouse.r=false;if(inPlay()&&!Net.on)showPause()});
addEventListener('contextmenu',e=>e.preventDefault());

// ---------- sound: everything is synthesised ----------
const Snd={
  ac:null,out:null,mus:null,realm:'title',step:0,next:0,heat:0,
  wake(){
    if(this.ac){if(this.ac.state==='suspended')this.ac.resume().catch(()=>{});return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    try{
      const ac=this.ac=new A();this.out=ac.createGain();this.out.gain.value=meta.sound?.5:0;
      const comp=ac.createDynamicsCompressor();this.out.connect(comp);comp.connect(ac.destination);
      this.mus=ac.createGain();this.mus.gain.value=.5;
      const d=ac.createDelay(1);d.delayTime.value=.33;const fb=ac.createGain();fb.gain.value=.38;const w=ac.createGain();w.gain.value=.35;
      this.mus.connect(this.out);this.mus.connect(d);d.connect(fb);fb.connect(d);d.connect(w);w.connect(this.out);
      const n=this.noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),b=n.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;
      this.next=ac.currentTime+.1;setInterval(()=>this.sched(),90);
    }catch(e){this.ac=null}
  },
  mute(v){meta.sound=!v;saveMeta();if(this.out)this.out.gain.value=v?0:.5},
  tone(f,d,o={}){
    const ac=this.ac;if(!ac||ac.state!=='running')return;const t=o.at||ac.currentTime,os=ac.createOscillator(),g=ac.createGain();
    os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(max(20,o.to),t+d);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.15,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    os.connect(g);let end=g;if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;g.connect(l);end=l}
    if(o.pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(o.pan,-1,1);end.connect(p);end=p}
    end.connect(o.bus||this.out);os.start(t);os.stop(t+d+.05);
  },
  hiss(d,f,o={}){
    const ac=this.ac;if(!ac||ac.state!=='running')return;const t=o.at||ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();
    s.buffer=this.noise;s.loop=true;b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+d);b.Q.value=o.q||1;
    g.gain.setValueAtTime(o.v||.15,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(o.bus||this.out);s.start(t,rnd(.5));s.stop(t+d+.05);
  },
  lastAt:{},
  play(n,pan=0){
    const now=performance.now();if(now-(this.lastAt[n]||0)<35)return;this.lastAt[n]=now;
    const T=(f,d,o)=>this.tone(f,d,{pan,...o}),H=(d,f,o)=>this.hiss(d,f,o);
    switch(n){
      case'swing':H(.13,1400,{to:500,v:.13});break;
      case'heavy':H(.22,700,{to:180,v:.22});break;
      case'hit':T(rnd(900,1300),.07,{v:.1,type:'triangle'});H(.05,3500,{v:.09});break;
      case'crit':T(1800,.16,{v:.12});T(2700,.12,{v:.07});H(.08,5000,{v:.12});break;
      case'shatter':for(let i=0;i<5;i++)T(rnd(1600,5200),rnd(.12,.45),{v:.045,at:this.ac?this.ac.currentTime+i*.017:0});H(.2,6000,{v:.13,type:'highpass'});break;
      case'finish':T(220,.4,{to:880,v:.14,type:'triangle'});for(let i=0;i<7;i++)T(rnd(1400,4800),rnd(.2,.6),{v:.05});H(.3,5000,{v:.16,type:'highpass'});break;
      case'slam':T(110,.28,{to:36,v:.38});H(.16,300,{v:.28,type:'lowpass'});break;
      case'dash':H(.17,900,{to:3000,v:.12});break;
      case'bow':T(420,.1,{to:170,v:.13,type:'triangle'});H(.06,2500,{v:.1});break;
      case'needle':T(2400,.05,{to:1200,v:.05,type:'square'});break;
      case'beam':T(rnd(640,680),.11,{v:.03,type:'sawtooth',lp:1900});break;
      case'hurt':T(190,.32,{to:60,v:.3,type:'sawtooth',lp:900});H(.15,2400,{v:.2});break;
      case'shot':T(520,.12,{to:260,v:.05,type:'square',lp:1400});break;
      case'laser':T(1300,.24,{to:180,v:.1,type:'sawtooth',lp:3000});break;
      case'bell':[1,2.01,2.98,4.2].forEach((m,i)=>T(330*m,1.6-i*.3,{v:.12/(i+1)}));break;
      case'pickup':T(660,.12,{v:.1});this.tone(990,.22,{v:.1,at:this.ac?this.ac.currentTime+.07:0});break;
      case'power':T(180,.5,{to:720,v:.16,type:'triangle'});H(.4,700,{to:4000,v:.1});break;
      case'mend':[262,330,392,523,659].forEach((f,i)=>this.tone(f,1.4,{v:.09,at:this.ac?this.ac.currentTime+i*.12:0}));break;
      case'die':T(300,1.6,{to:40,v:.3,type:'triangle'});H(1,1500,{to:100,v:.2});break;
      case'ui':T(740,.06,{v:.05});break;
      case'growl':T(rnd(70,95),.35,{v:.2,type:'sawtooth',lp:380});break;
      case'tick':T(1700,.03,{v:.05,type:'square',lp:3000});break;
    }
  },
  // a small generative score: every realm has a root, scale and pace; combat adds drums, Flow adds brightness
  sched(){
    const ac=this.ac;if(!ac||ac.state!=='running'||!meta.sound){if(ac)this.next=ac.currentTime+.1;return}
    const S=SCORES[this.realm]||SCORES.title;
    while(this.next<ac.currentTime+.25){
      const q=60/S.bpm/2,t=this.next,i=this.step++,bus=this.mus,h=this.heat;
      const note=(n,o=0)=>S.root*2**((S.scale[((n%S.scale.length)+S.scale.length)%S.scale.length]+12*(floor(n/S.scale.length)+o))/12);
      const bar=floor(i/16),ch=S.prog[bar%S.prog.length];
      if(i%16===0)[0,2,4].forEach(k=>this.tone(note(ch+k),q*17,{v:.055,a:q*3,type:'triangle',lp:900,at:t,bus}));
      if(S.arp[i%S.arp.length]!=='.')this.tone(note(ch+ +S.arp[i%S.arp.length],1),q*2.2,{v:.05+.02*h,at:t,bus,type:S.wave||'sine',lp:2600});
      if(h>0){
        if(i%8===0)this.tone(118,.2,{to:42,v:.26,at:t,bus});
        if(i%4===2)this.hiss(.05,7000,{v:.035,at:t,bus,type:'highpass'});
        if(i%8===4)this.hiss(.12,1900,{v:.08,at:t,bus});
        if(i%2===0)this.tone(note(ch,-1),q*1.6,{v:.12,type:'sawtooth',lp:340+200*h,at:t,bus});
      }
      if(h>2&&i%2)this.tone(note(ch+(i%5)+2,2),q,{v:.03,at:t,bus,type:'triangle'});
      this.next+=q;
    }
  }
};
const mn=[0,2,3,5,7,8,10],dor=[0,2,3,5,7,9,10],lyd=[0,2,4,6,7,9,11],phr=[0,1,3,5,7,8,10];
const SCORES={
  title:{bpm:66,root:147,scale:dor,prog:[0,5,3,4],arp:'0..4..2...5.4...'},
  shadow:{bpm:84,root:110,scale:mn,prog:[0,0,5,3],arp:'0...2.....4.3...'},
  tilted:{bpm:104,root:131,scale:lyd,prog:[0,1,4,1],arp:'0.4.7.4.2.6.9.6.'},
  tiny:{bpm:112,root:175,scale:lyd,prog:[0,3,4,3],arp:'02.4.20.42.7.42.'},
  sound:{bpm:70,root:98,scale:phr,prog:[0,1,0,6],arp:'0.......4.......'},
  word:{bpm:96,root:123,scale:phr,prog:[0,5,1,0],arp:'0.02.24.45.42.2.'},
  paint:{bpm:100,root:165,scale:lyd,prog:[0,4,1,3],arp:'0.2.4.7...4.2...',wave:'triangle'},
  echo:{bpm:80,root:139,scale:dor,prog:[0,3,5,4],arp:'0..0..4..4..7..7'},
  clock:{bpm:120,root:117,scale:mn,prog:[0,5,3,4],arp:'0.0.4.0.0.0.5.0.',wave:'triangle'},
  mirror:{bpm:90,root:156,scale:dor,prog:[0,4,0,4],arp:'0247742002477420'},
  swap:{bpm:108,root:104,scale:mn,prog:[0,3,6,5],arp:'0.3.0.5.0.3.7.5.'},
  heart:{bpm:92,root:147,scale:mn,prog:[0,5,3,4,0,5,6,4],arp:'0.4.7.4.0.5.7.5.'},
  space:{bpm:62,root:87,scale:lyd,prog:[0,4,1,5],arp:'0...4...7...9...'},
  draft:{bpm:116,root:123,scale:phr,prog:[0,5,1,0],arp:'0.02.24.45.42.2.'},
  self:{bpm:138,root:92,scale:mn,prog:[0,5,3,4],arp:'0.4.7.4.0.5.8.5.'},
  boss:{bpm:126,root:98,scale:phr,prog:[0,1,5,4],arp:'0.7.0.8.0.7.4.2.',wave:'triangle'}
};
