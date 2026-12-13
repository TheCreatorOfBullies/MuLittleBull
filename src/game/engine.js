export function startGame(canvas) {
'use strict';
/* ===================== CORE ===================== */
const W=480,H=270,TS=16;
const cv=canvas,ctx=cv.getContext('2d');
ctx.imageSmoothingEnabled=false;
function fit(){let s=Math.min(innerWidth/W,innerHeight/H);const f=Math.floor(s);if(f>=1&&s-f<.4)s=f;cv.style.width=Math.floor(W*s)+'px';cv.style.height=Math.floor(H*s)+'px';}
addEventListener('resize',fit);fit();
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rr=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1)),sgn=v=>v<0?-1:1,pick=a=>a[Math.floor(Math.random()*a.length)];
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y){const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

/* ===================== PIXEL FONT (5x7, кириллица) ===================== */
const FD={
'A':'.###./#...#/#...#/#####/#...#/#...#/#...#','B':'####./#...#/#...#/####./#...#/#...#/####.','C':'.####/#..../#..../#..../#..../#..../.####',
'D':'####./#...#/#...#/#...#/#...#/#...#/####.','E':'#####/#..../#..../####./#..../#..../#####','F':'#####/#..../#..../####./#..../#..../#....',
'G':'.####/#..../#..../#..##/#...#/#...#/.####','H':'#...#/#...#/#...#/#####/#...#/#...#/#...#','I':'.###./..#../..#../..#../..#../..#../.###.',
'J':'..###/...#./...#./...#./...#./#..#./.##..','K':'#...#/#..#./#.#../##.../#.#../#..#./#...#','L':'#..../#..../#..../#..../#..../#..../#####',
'M':'#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#','N':'#...#/##..#/#.#.#/#..##/#...#/#...#/#...#','O':'.###./#...#/#...#/#...#/#...#/#...#/.###.',
'P':'####./#...#/#...#/####./#..../#..../#....','Q':'.###./#...#/#...#/#...#/#.#.#/#..#./.##.#','R':'####./#...#/#...#/####./#.#../#..#./#...#',
'S':'.####/#..../#..../.###./....#/....#/####.','T':'#####/..#../..#../..#../..#../..#../..#..','U':'#...#/#...#/#...#/#...#/#...#/#...#/.###.',
'V':'#...#/#...#/#...#/#...#/#...#/.#.#./..#..','W':'#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#','X':'#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
'Y':'#...#/#...#/.#.#./..#../..#../..#../..#..','Z':'#####/....#/...#./..#../.#.../#..../#####',
'Б':'#####/#..../#..../####./#...#/#...#/####.','Г':'#####/#..../#..../#..../#..../#..../#....','Д':'.####/.#..#/.#..#/.#..#/.#..#/#####/#...#',
'Ж':'#.#.#/#.#.#/.###./..#../.###./#.#.#/#.#.#','З':'####./....#/....#/.###./....#/....#/####.','И':'#...#/#...#/#..##/#.#.#/##..#/#...#/#...#',
'Й':'.#.#./#...#/#..##/#.#.#/##..#/#...#/#...#','Л':'..###/.#..#/.#..#/.#..#/.#..#/#...#/#...#','П':'#####/#...#/#...#/#...#/#...#/#...#/#...#',
'Ф':'..#../.###./#.#.#/#.#.#/.###./..#../..#..','Ц':'#..#./#..#./#..#./#..#./#..#./#####/....#','Ч':'#...#/#...#/#...#/.####/....#/....#/....#',
'Ш':'#.#.#/#.#.#/#.#.#/#.#.#/#.#.#/#.#.#/#####','Щ':'#.#.#/#.#.#/#.#.#/#.#.#/#.#.#/#####/....#','Ъ':'##.../.#.../.#.../.###./.#..#/.#..#/.###.',
'Ы':'#...#/#...#/#...#/##..#/#.#.#/#.#.#/##..#','Ь':'#..../#..../#..../####./#...#/#...#/####.','Э':'####./....#/....#/.####/....#/....#/####.',
'Ю':'#..#./#.#.#/#.#.#/###.#/#.#.#/#.#.#/#..#.','Я':'.####/#...#/#...#/.####/..#.#/.#..#/#...#',
'0':'.###./#...#/#..##/#.#.#/##..#/#...#/.###.','1':'..#../.##../..#../..#../..#../..#../.###.','2':'.###./#...#/....#/...#./..#../.#.../#####',
'3':'.###./#...#/....#/..##./....#/#...#/.###.','4':'...#./..##./.#.#./#..#./#####/...#./...#.','5':'#####/#..../####./....#/....#/#...#/.###.',
'6':'.###./#..../#..../####./#...#/#...#/.###.','7':'#####/....#/...#./..#../.#.../.#.../.#...','8':'.###./#...#/#...#/.###./#...#/#...#/.###.',
'9':'.###./#...#/#...#/.####/....#/....#/.###.',
'.':'...../...../...../...../...../.##../.##..',',':'...../...../...../...../.##../.##../.#...','!':'..#../..#../..#../..#../..#../...../..#..',
'?':'.###./#...#/....#/...#./..#../...../..#..',':':'...../.##../.##../...../.##../.##../.....','-':'...../...../...../#####/...../...../.....',
'+':'...../..#../..#../#####/..#../..#../.....','/':'....#/....#/...#./..#../.#.../#..../#....','(':'...#./..#../.#.../.#.../.#.../..#../...#.',
')':'.#.../..#../...#./...#./...#./..#../.#...',"'":'..#../..#../.#.../...../...../...../.....','"':'.#.#./.#.#./...../...../...../...../.....',
'%':'##..#/##..#/...#./..#../.#.../#..##/#..##','*':'...../.#.#./..#../#####/..#../.#.#./.....','=':'...../...../#####/...../#####/...../.....',
'>':'#..../.#.../..#../...#./..#../.#.../#....','<':'....#/...#./..#../.#.../..#../...#./....#','_':'...../...../...../...../...../...../#####',
'#':'.#.#./#####/.#.#./.#.#./#####/.#.#./.....'
};
const FMAP={'А':'A','В':'B','Е':'E','Ё':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','Х':'X','У':'Y','«':'"','»':'"','—':'-','–':'-','…':'.','[':'(',']':')'};
const FG={};for(const k in FD)FG[k]=FD[k].split('/');
const TC=new Map();
function tw(s){let w=0;for(const ch of String(s).toUpperCase())w+=ch===' '?4:6;return w}
function textCanvas(s,col,sh){
  const key=col+'|'+(sh?1:0)+'|'+s;let c=TC.get(key);if(c)return c;
  if(TC.size>600)TC.clear();
  c=document.createElement('canvas');c.width=Math.max(1,tw(s)+1);c.height=9;const g=c.getContext('2d');
  for(let pass=0;pass<2;pass++){
    if(pass===0&&!sh)continue;
    g.fillStyle=pass===0?'#000':col;const o=pass===0?1:0;let x=0;
    for(const ch0 of s){
      if(ch0===' '){x+=4;continue}
      const ch=FMAP[ch0]||ch0,gl=FG[ch];
      if(gl){for(let r=0;r<7;r++){const row=gl[r];for(let q=0;q<5;q++)if(row[q]==='#')g.fillRect(x+q+o,r+o,1,1)}}
      x+=6;
    }
  }
  TC.set(key,c);return c;
}
function txt(s,x,y,col,sc,al,sh){
  s=String(s).toUpperCase();sc=sc||1;const w=tw(s)*sc;
  if(al==='c')x-=w>>1;else if(al==='r')x-=w;
  const c=textCanvas(s,col||'#fff',sh!==false);
  ctx.drawImage(c,Math.round(x),Math.round(y),c.width*sc,c.height*sc);
}
function wrapText(s,maxw){
  const words=String(s).split(' '),out=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(tw(t)>maxw&&cur){out.push(cur);cur=w}else cur=t}
  if(cur)out.push(cur);return out;
}

/* ===================== INPUT ===================== */
const keys={},pressed={},mouse={x:240,y:135,down:false,clicked:false,right:false,rclick:false,wheel:0,moved:false};
addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();
  if(!keys[e.code])pressed[e.code]=true;keys[e.code]=true;audioInit();
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.down=false;mouse.right=false});
function mpos(e){const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H;mouse.moved=true}
cv.addEventListener('mousemove',mpos);
cv.addEventListener('mousedown',e=>{audioInit();mpos(e);if(e.button===0){mouse.down=true;mouse.clicked=true}else if(e.button===2){mouse.right=true;mouse.rclick=true}cv.focus()});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;else if(e.button===2)mouse.right=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{mouse.wheel=sgn(e.deltaY);e.preventDefault()},{passive:false});
function endInput(){for(const k in pressed)delete pressed[k];mouse.clicked=false;mouse.rclick=false;mouse.wheel=0}
const kd=(...c)=>c.some(k=>keys[k]),kp=(...c)=>c.some(k=>pressed[k]);

/* ===================== AUDIO (синтез) ===================== */
let AC=null,MG,SG,MuG,NB,wantMus=null;
function audioInit(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  MG=AC.createGain();MG.gain.value=.6;MG.connect(AC.destination);
  SG=AC.createGain();SG.gain.value=1;SG.connect(MG);
  MuG=AC.createGain();MuG.gain.value=.26;MuG.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  if(wantMus)musicSet(wantMus[0],wantMus[1]);
}
function tone(f0,f1,dur,type,vol,dl,dest){
  if(!AC)return;const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||SG);o.start(t);o.stop(t+dur+.03);
}
function noise(dur,vol,f0,f1,type,dl,dest){
  if(!AC)return;const t=AC.currentTime+(dl||0),s=AC.createBufferSource();s.buffer=NB;s.loop=true;
  const f=AC.createBiquadFilter();f.type=type||'lowpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(dest||SG);s.start(t,Math.random()*.5);s.stop(t+dur+.03);
}
const lastSfx={};
function sfx(n,v){
  if(!AC)return;const now=AC.currentTime;if(lastSfx[n]&&now-lastSfx[n]<.035)return;lastSfx[n]=now;v=v||1;
  const S={
    step(){noise(.05,.05*v,900,300)},jump(){tone(160,420,.14,'square',.05*v)},land(){noise(.09,.09*v,500,90)},
    bark(){noise(.15,.3*v,1400,350,'bandpass');tone(300,150,.15,'sawtooth',.16*v);tone(600,300,.1,'square',.04*v)},
    yap(){tone(900,500,.09,'square',.07*v);noise(.08,.15*v,3000,900,'bandpass');tone(1100,600,.07,'square',.05*v,.1)},
    growl(){tone(90,60,.35,'sawtooth',.12*v);noise(.35,.08*v,300,120,'bandpass')},
    bite(){noise(.09,.22*v,2200,500,'bandpass');tone(220,90,.08,'square',.07*v)},
    hit(){noise(.1,.25*v,1800,200);tone(140,50,.1,'square',.1*v)},
    squish(){noise(.18,.22*v,700,100);tone(120,40,.15,'sine',.12*v)},
    gore(){noise(.35,.35*v,900,60);tone(80,30,.3,'sawtooth',.12*v);noise(.2,.15*v,2500,400,'bandpass',.04)},
    shot(){noise(.4,.75*v,3500,120);tone(110,35,.35,'sawtooth',.4*v);noise(.12,.3*v,6000,800,'highpass')},
    pistol(){noise(.2,.5*v,4000,300);tone(180,50,.18,'sawtooth',.25*v)},
    smg(){noise(.09,.32*v,4200,500);tone(200,70,.08,'sawtooth',.16*v)},
    pump(){tone(500,250,.04,'square',.07*v);noise(.05,.15*v,2500,800,'bandpass');tone(380,520,.05,'square',.07*v,.14);noise(.06,.18*v,2000,600,'bandpass',.14)},
    shell(){tone(2800,1900,.05,'triangle',.05*v);tone(3400,2400,.04,'triangle',.04*v,.07)},
    reload(){tone(900,600,.04,'square',.05*v);noise(.04,.12*v,2000,900,'bandpass')},
    click(){tone(1200,800,.02,'square',.05*v)},
    pickup(){tone(500,900,.08,'square',.06*v);tone(900,1300,.1,'square',.06*v,.07)},
    key(){tone(2000,1600,.05,'triangle',.06*v);tone(2400,1800,.06,'triangle',.06*v,.05);tone(1800,1500,.07,'triangle',.05*v,.1)},
    door(){noise(.4,.22*v,500,80);tone(70,50,.35,'sawtooth',.1*v)},lever(){tone(300,150,.06,'square',.1*v);noise(.08,.15*v,800,200)},
    boom(){noise(.9,.9*v,2000,40);tone(70,25,.7,'sawtooth',.5*v)},
    hurt(){tone(400,120,.25,'sawtooth',.14*v);noise(.15,.2*v,1500,300)},die(){tone(300,40,.8,'sawtooth',.18*v);noise(.6,.2*v,800,60)},
    squeak(){tone(1800,1200,.08,'square',.05*v);tone(2200,1500,.06,'square',.04*v,.08)},
    hiss(){noise(.35,.14*v,7000,3000,'highpass')},roar(){tone(120,50,.7,'sawtooth',.25*v);noise(.7,.25*v,700,150,'bandpass');tone(180,70,.6,'square',.08*v)},
    whoosh(){noise(.18,.12*v,2000,400,'bandpass')},thud(){noise(.14,.3*v,300,50);tone(70,35,.15,'sine',.2*v)},
    ui(){tone(700,1000,.06,'square',.05*v)},win(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.18,'square',.07*v,i*.11))},
    splash(){noise(.25,.2*v,1500,200,'bandpass')},crate(){noise(.15,.3*v,1200,150);tone(180,70,.1,'square',.08*v)},
    glass(){noise(.25,.2*v,9000,3000,'highpass');tone(3200,1800,.1,'triangle',.05*v)},chain(){for(let i=0;i<4;i++)tone(1800+i*90,1200,.03,'square',.03*v,i*.04)},
    spit(){noise(.2,.16*v,1800,500,'bandpass');tone(300,160,.15,'sine',.1*v)},drip(){tone(1500,700,.05,'sine',.04*v)},
    flap(){noise(.08,.07*v,1200,400,'bandpass')},buzz(){tone(180,200,.2,'sawtooth',.03*v)},quake(){noise(.7,.5*v,200,40);tone(50,30,.6,'sine',.4*v)}
  };
  if(S[n])S[n]();
}
const mu={id:null,t:0,i:0,spb:.15,root:40,sc:[0,3,5,7,10],boss:false,theme:''};
function musicWant(th,boss){wantMus=[th,boss];if(AC)musicSet(th,boss)}
function musicStop(){if(mu.id){clearInterval(mu.id);mu.id=null}}
function musicSet(theme,boss){
  if(!AC)return;if(mu.id&&mu.theme===theme&&mu.boss===boss)return;musicStop();
  const P={sewer:[38,.19,[0,1,5,7,8]],cottage:[45,.2,[0,2,3,7,8]],street:[43,.17,[0,3,5,7,10]],forest:[40,.2,[0,3,5,6,10]],farm:[41,.19,[0,2,3,7,10]],industrial:[36,.15,[0,1,3,6,7]],basement:[36,.17,[0,1,4,6,7]],menu:[43,.22,[0,3,5,7,10]]};
  const p=P[theme]||P.menu;mu.root=p[0];mu.spb=boss?p[1]*.72:p[1];mu.sc=p[2];mu.theme=theme;mu.boss=boss;mu.t=AC.currentTime+.1;mu.i=0;mu.id=setInterval(musicTick,40);
}
function musicTick(){
  if(!AC)return;
  while(mu.t<AC.currentTime+.2){
    const i=mu.i++,dl=mu.t-AC.currentTime,f=n=>440*Math.pow(2,(n-69)/12),s=mu.sc,bar=Math.floor(i/16)%4,step=i%16;
    if(step%4===0){const deg=[0,0,3,2][bar]%5;tone(f(mu.root+s[deg]),f(mu.root+s[deg])*.97,mu.spb*3.6,'triangle',.5,dl,MuG)}
    if(step%8===0||(mu.boss&&step%4===0))tone(110,40,.12,'sine',.7,dl,MuG);
    if(step%2===1||mu.boss)noise(.03,.14,9000,6000,'highpass',dl,MuG);
    if(step%8===4)noise(.1,.25,2500,900,'bandpass',dl,MuG);
    const arp=[0,2,4,2,1,3,4,3];
    if(mu.boss||step%2===0){if(((i*7)^bar)%3!==0){const nn=mu.root+24+s[arp[(i>>(mu.boss?0:1))%8]];tone(f(nn),f(nn),mu.spb*1.6,mu.boss?'sawtooth':'square',mu.boss?.05:.045,dl,MuG)}}
    mu.t+=mu.spb;
  }
}

/* ===================== PIXEL SPRITE ENGINE ===================== */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const LV=(()=>{const l=[-.5,-.6,.65],n=Math.hypot(l[0],l[1],l[2]);return l.map(v=>v/n)})();
const c8=v=>v<0?0:v>255?255:v|0;
function ramp(r,g,b){return[.3,.6,1,1.22,1.5].map((f,i)=>{let R=r*f,G2=g*f,B=b*f;if(i<2){R*=.92;B*=1.12}if(i>2){const a=(i-2)*16;R+=a;G2+=a*.9;B+=a*.7}return[c8(R),c8(G2),c8(B)]})}
const dark=(rp,k)=>rp.map(c=>[c8(c[0]*k),c8(c[1]*k),c8(c[2]*k)]);
class PX{
  constructor(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4)}
  has(x,y){x=Math.floor(x);y=Math.floor(y);return x>=0&&y>=0&&x<this.w&&y<this.h&&this.d[(y*this.w+x)*4+3]>0}
  px(x,y,c,a){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4,d=this.d;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a===undefined?255:a}
  rect(x,y,w,h,c,a){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.px(x+i,y+j,c,a)}
  sh(x,y,nx,ny,nz,rp,o){
    if(o&&o.clip&&!this.has(x,y))return;
    let l=nx*LV[0]+ny*LV[1]+nz*LV[2];if(l<0)l=0;
    if(o&&o.t)l+=(hash(x,y)-.5)*o.t;
    let i=Math.floor(l*4.4-.3+(BAY[(y&3)*4+(x&3)]-.5)*.85+((o&&o.b)||0));
    this.px(x,y,rp[i<0?0:i>4?4:i],o&&o.a);
  }
  blob(cx,cy,rx,ry,rot,rp,o){
    const c=Math.cos(rot),s=Math.sin(rot),R=Math.max(rx,ry)+1;
    for(let y=Math.floor(cy-R);y<=Math.ceil(cy+R);y++)for(let x=Math.floor(cx-R);x<=Math.ceil(cx+R);x++){
      const dx=x+.5-cx,dy=y+.5-cy,u=(dx*c+dy*s)/rx,v=(-dx*s+dy*c)/ry,d=u*u+v*v;
      if(d>1)continue;
      this.sh(x,y,u*c-v*s,u*s+v*c,Math.sqrt(1-d),rp,o);
    }
  }
  limb(x0,y0,x1,y1,r0,r1,rp,o){
    const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1,R=Math.max(r0,r1)+1;
    for(let y=Math.floor(Math.min(y0,y1)-R);y<=Math.ceil(Math.max(y0,y1)+R);y++)for(let x=Math.floor(Math.min(x0,x1)-R);x<=Math.ceil(Math.max(x0,x1)+R);x++){
      const qx=x+.5-x0,qy=y+.5-y0;let t=(qx*dx+qy*dy)/l2;t=t<0?0:t>1?1:t;
      const cx=qx-t*dx,cy=qy-t*dy,r=r0+(r1-r0)*t,d2=(cx*cx+cy*cy)/(r*r);
      if(d2>1)continue;
      this.sh(x,y,cx/r,cy/r,Math.sqrt(1-d2),rp,o);
    }
  }
  tri(x0,y0,x1,y1,x2,y2,rp,o){
    const cx=(x0+x1+x2)/3,cy=(y0+y1+y2)/3,sz=Math.max(Math.max(x0,x1,x2)-Math.min(x0,x1,x2),Math.max(y0,y1,y2)-Math.min(y0,y1,y2))/2+.5;
    const dn=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(!dn)return;
    for(let y=Math.floor(Math.min(y0,y1,y2));y<=Math.ceil(Math.max(y0,y1,y2));y++)for(let x=Math.floor(Math.min(x0,x1,x2));x<=Math.ceil(Math.max(x0,x1,x2));x++){
      const X=x+.5,Y=y+.5,a=((y1-y2)*(X-x2)+(x2-x1)*(Y-y2))/dn,b=((y2-y0)*(X-x2)+(x0-x2)*(Y-y2))/dn,c=1-a-b;
      if(a<0||b<0||c<0)continue;
      const nx=(X-cx)/sz,ny=(Y-cy)/sz;this.sh(x,y,nx,ny,Math.sqrt(Math.max(0,1-nx*nx-ny*ny))*.8+.2,rp,o);
    }
  }
  line(x0,y0,x1,y1,c){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)this.px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)}
  fluff(p,rp){const w=this.w,h=this.h,add=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){if(this.has(x,y))continue;if((this.has(x+1,y)||this.has(x-1,y)||this.has(x,y-1))&&hash(x*1.7,y*2.3)<p)add.push([x,y])}for(const a of add)this.px(a[0],a[1],rp[hash(a[0],a[1])<.5?2:3])}
  outline(k,thr){
    k=k===undefined?.22:k;thr=thr||100;const w=this.w,h=this.h,d=this.d,o=new Uint8ClampedArray(d),N=[[1,0],[-1,0],[0,1],[0,-1]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(d[i+3]>0)continue;
      for(const n of N){const nx=x+n[0],ny=y+n[1];if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=(ny*w+nx)*4;if(d[j+3]>=thr){o[i]=d[j]*k;o[i+1]=d[j+1]*k;o[i+2]=d[j+2]*k+4;o[i+3]=255;break}}}
    d.set(o);return this;
  }
  bake(ax,ay){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;c.getContext('2d').putImageData(new ImageData(this.d,this.w,this.h),0,0);c.ax=ax;c.ay=ay;return c}
}
const SC=new Map();
function cached(k,fn){let v=SC.get(k);if(v===undefined){v=fn();SC.set(k,v)}return v}
const FL=new WeakMap();
function flashOf(c){let f=FL.get(c);if(!f){f=document.createElement('canvas');f.width=c.width;f.height=c.height;const g=f.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,f.width,f.height);f.ax=c.ax;f.ay=c.ay;FL.set(c,f)}return f}
function dspr(g,c,x,y,fl,fx){
  if(fx)c=flashOf(c);x=Math.round(x);y=Math.round(y);
  if(fl){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(c,-c.ax,-c.ay);g.restore()}else g.drawImage(c,x-c.ax,y-c.ay);
}
function dsprV(g,c,x,y,fl,fx){ // перевёрнутый (труп)
  if(fx)c=flashOf(c);x=Math.round(x);y=Math.round(y);
  g.save();g.translate(x,y-c.ay+c.height);g.scale(fl?-1:1,-1);g.drawImage(c,-c.ax,0);g.restore();
}
/* палитры */
const FUR=[[116,104,120],[170,160,172],[224,216,210],[246,240,232],[255,252,247]];
const FURD=[[88,78,98],[132,122,140],[180,172,176],[204,198,196],[222,216,212]];
const SKIN=ramp(214,134,134),NOSE=[[8,6,8],[20,16,20],[36,30,34],[60,54,58],[96,90,94]],DKP=[[10,8,10],[26,20,22],[46,36,34],[72,58,52],[104,88,80]];
const REDM=ramp(150,28,40),STEEL=ramp(116,122,134),STEELD=ramp(64,68,78),WOOD=ramp(128,82,44),GOLD=ramp(214,170,50),REDC=ramp(190,30,36),RUST=ramp(138,80,50);
const WHITEP=[[200,200,200],[220,220,220],[240,240,240],[250,250,250],[255,255,255]];

function bullHead(px,hx,hy,rot,o){
  o=o||{};const s=o.s||1,c=Math.cos(rot),sn=Math.sin(rot);
  const P=(lx,ly)=>[hx+(lx*c-ly*sn)*s,hy+(lx*sn+ly*c)*s];
  const ear=(lx,ly,len,wd,ang,rp)=>{const b=P(lx,ly),a=rot+ang;px.blob(b[0]+Math.cos(a)*len*s/2,b[1]+Math.sin(a)*len*s/2,len*s/2,wd*s/2,a,rp,{t:.1})};
  ear(.2,-3.4,5.4,3,-1.15,FURD);
  px.blob(hx,hy,7.4*s,4.5*s,rot,FUR,{t:.14});
  let p=P(5,.7);px.blob(p[0],p[1],3.5*s,2.9*s,rot+.12,FUR,{t:.12});
  p=P(2.6,-1.3);px.blob(p[0],p[1],2.7*s,1.9*s,rot+.2,DKP,{t:.2});
  p=P(3.2,-1.4);px.px(p[0],p[1],o.hurt?[60,40,40]:[6,4,6]);
  if(!o.hurt&&s>=.9){const q=P(3.8,-2);px.px(q[0],q[1],[190,180,170])}
  p=P(7.1,.9);px.blob(p[0],p[1],1.9*s,1.6*s,rot,NOSE);
  const op=o.open||0;
  if(op>0){
    p=P(4.2,2.2+op*.6);px.blob(p[0],p[1],3.3*s,(.9+op*1.3)*s,rot+.12,REDM);
    p=P(3.8,3.6+op*2);px.blob(p[0],p[1],3.8*s,1.3*s,rot+.12+op*.2,FUR,{t:.1});
    p=P(4.2,2.8+op*1.6);px.blob(p[0],p[1],2*s,.9*s,rot,SKIN);
    p=P(6,1.9);px.px(p[0],p[1],[250,246,236]);p=P(4.2,1.9);px.px(p[0],p[1],[250,246,236]);
  }else{for(const lx of[3.6,5,6.2]){p=P(lx,2.5);px.px(p[0],p[1],[74,38,42])}}
  ear(-2.2,-3.2,5.8,3.4,-1.3,FUR);ear(-2.1,-3,4.2,1.8,-1.3,SKIN);
}
function drawGun(px,type,ox,oy,a,pump){
  pump=pump||0;const c=Math.cos(a),s=Math.sin(a),nx=-s,ny=c;
  const L=(d0,d1,off,r0,r1,rp)=>px.limb(ox+c*d0+nx*off,oy+s*d0+ny*off,ox+c*d1+nx*off,oy+s*d1+ny*off,r0,r1,rp,{t:.08});
  if(type===1){L(-10,-1,.9,1.9,1.5,WOOD);L(-1,6,0,1.7,1.7,STEEL);L(6,22,-.3,1.05,1.05,STEELD);L(6,18,1.6,.8,.8,STEEL);L(8-pump,15-pump,1.2,1.7,1.7,WOOD)}
  else if(type===2){L(-4,25,0,1.2,1.2,RUST);L(-4,-1,0,1.6,1.6,RUST);L(18,24,0,1.5,1.4,RUST)}
  else if(type===3){L(-3,1,.7,1.7,1.4,WOOD);L(0,4,0,1.6,1.6,STEEL);L(4,12,-.2,1,1,STEELD);L(1,4,.2,2.1,2.1,STEEL)}
  else if(type===4){L(-10,-3,.4,1.7,1.4,STEELD);L(-3,9,0,1.8,1.8,STEELD);L(9,16,-.2,.95,.95,STEEL);px.limb(ox+c*2+nx,oy+s*2+ny,ox+c*3+nx*6.5,oy+s*3+ny*6.5,1.2,1.2,STEEL);L(9,12,1.3,.7,.7,STEELD)}
  else if(type===5){L(-1,6,-1.8,1.3,1.3,REDC);L(-1,6,0,1.3,1.3,REDC);L(-1,6,1.8,1.3,1.3,REDC);L(6,8.5,0,.45,.45,STEELD);px.px(ox+c*9+nx*0,oy+s*9,[255,210,80]);px.px(ox+c*9.8,oy+s*9.8-1,[255,120,30])}
}
function drawKeys(px,x,y,sw){
  for(let a=0;a<14;a++){const t=a/14*6.283;px.px(x+Math.cos(t)*2.5,y+Math.sin(t)*2.5,GOLD[a%2?2:3])}
  [[-2,5,STEEL],[0,7,GOLD],[2,5.5,STEEL]].forEach(k=>{const ex=x+k[0]+sw*.35,ey=y+k[1]+2;px.limb(x+k[0]*.4,y+2,ex,ey,.75,.75,k[2]);px.px(ex+1,ey-1,k[2][3]);px.px(ex+1,ey+.4,k[2][2]);px.px(ex,ey+1,k[2][1])});
}
function dogQuad(p){
  const px=new PX(52,34),G=33,ph=p.f/8*6.2832,run=p.run,mv=p.mv;
  const bob=(mv&&!p.air)?(Math.sin(ph*2)>0?0:1):0,hipY=26+bob*.5;
  const leg=(x0,p0,far)=>{
    let fx,fy;const fr=x0>24;
    if(p.air==='up'){fx=x0+(fr?5:-5);fy=hipY+3.5}else if(p.air==='down'){fx=x0+(fr?3:-3);fy=hipY+5}
    else if(mv){const a=run?7:4.2,l=run?4.6:2.6;fx=x0+Math.sin(p0)*a;fy=G-1.6-Math.max(0,Math.cos(p0))*l}
    else{fx=x0;fy=G-1.6}
    const kx=(x0+fx)/2-(fr?1:2),ky=(hipY+fy)/2,rp=far?FURD:FUR;
    px.limb(x0,hipY,kx,ky,2.8,2.2,rp,{t:.1});px.limb(kx,ky,fx,fy,2.2,1.7,rp,{t:.1});px.blob(fx+1,fy+.3,2.9,1.5,0,rp);
  };
  const f=run?[ph,ph+.5,ph+2.4,ph+2.9]:[ph,ph+Math.PI,ph+Math.PI,ph];
  leg(29.5,f[1],true);leg(18.5,f[3],true);
  if(p.backGun)drawGun(px,p.backGun,21,15+bob,-.25,0);
  const wag=Math.round(Math.sin(ph*2)*1.6);
  px.limb(13.5,19+bob,8,15+bob+wag,2,1,FUR,{t:.1});
  px.blob(24,21.5+bob,10.6,6.4,0,FUR,{t:.14});px.blob(31,22+bob,6,6.9,0,FUR,{t:.14});px.blob(16,22+bob,5.7,6.3,0,FUR,{t:.14});
  leg(32,f[0],false);leg(15.5,f[2],false);
  let hx=39,hy=13+bob,hr=.3,op=0;
  if(p.act==='bite'){hx+=3;hr=.1;op=1}else if(p.act==='bark'){hy-=2;hx-=1;hr=-.5;op=1}else if(p.act==='hurt'){hy+=2;hr=.6}else if(run){hr=.38}
  px.limb(32,18+bob,hx-3,hy+1,4.6,3.8,FUR,{t:.12});
  if(p.collar)px.limb(33.6,17+bob,36.4,14.8+bob,1.6,1.6,REDC);
  bullHead(px,hx,hy,hr,{open:op,hurt:p.act==='hurt'});
  if(p.hold==='keys'){const c=Math.cos(hr),s=Math.sin(hr),mx=hx+5.5*c-2.8*s,my=hy+5.5*s+2.8*c;drawKeys(px,mx,my+2.5,p.sw||0)}
  px.outline(.18);return px.bake(26,34);
}
function dogBi(p){
  const px=new PX(58,48),G=47,ph=p.f/8*6.2832,run=p.run,mv=p.mv;
  const bob=(mv&&!p.air)?(Math.sin(ph*2)>0?0:1):0,hipX=19,hipY=36+bob;
  const leg=(p0,far)=>{
    let fx,fy;
    if(p.air){fx=hipX+(far?-2:2);fy=G-(p.air==='up'?5:3)-(far?1:0)}
    else if(mv){const a=run?5.5:3.4,l=run?3.6:2.2;fx=hipX+Math.sin(p0)*a;fy=G-1.6-Math.max(0,Math.cos(p0))*l}
    else{fx=hipX+(far?-1.5:1);fy=G-1.6}
    const kx=(hipX+fx)/2+1.8,ky=(hipY+fy)/2,rp=far?FURD:FUR;
    px.limb(hipX,hipY,kx,ky,3.3,2.5,rp,{t:.1});px.limb(kx,ky,fx,fy,2.4,1.8,rp,{t:.1});px.blob(fx+1.8,fy+.4,3.4,1.5,0,rp);
  };
  leg(ph+Math.PI,true);
  px.limb(15,37+bob,9.5,40+bob+Math.round(Math.sin(ph*2)),2.2,1.1,FUR);
  px.blob(19.5,35+bob,6.4,5,0,FUR,{t:.14});px.blob(20.5,28.5+bob,6.6,9.4,.08,FUR,{t:.14});px.blob(22,24.5+bob,6.2,6,0,FUR,{t:.14});
  leg(ph,false);
  const a=p.a||0,gun=p.gun,gx=26,gy=26.5+bob,sx=22.5,sy=23.5+bob;
  px.limb(21,21+bob,23,16+bob,4.6,4,FUR,{t:.12});
  if(p.collar)px.limb(19.8,20+bob,24.4,17.8+bob,1.5,1.5,REDC);
  bullHead(px,24.5,13.5+bob,.22+(gun?a*.4:0),{open:p.open?1:0,hurt:p.act==='hurt'});
  const arm=(x0,y0,x1,y1,far)=>{const rp=far?FURD:FUR,ex=(x0+x1)/2-1,ey=(y0+y1)/2+1.8;px.limb(x0,y0,ex,ey,2.5,2.1,rp,{t:.1});px.limb(ex,ey,x1,y1,2.1,1.7,rp,{t:.1});px.blob(x1+.5,y1,2.2,2,0,rp)};
  if(gun){
    const fo={1:9,2:0,3:2.5,4:7,5:0}[gun]||0,c=Math.cos(a),s=Math.sin(a);
    if(fo>0)arm(sx-1.5,sy-.5,gx+c*fo,gy+s*fo,true);
    drawGun(px,gun,gx,gy,a,p.pump||0);
    arm(sx,sy,gx,gy,false);
  }else if(p.hold==='keys'){
    arm(sx-1.5,sy-.5,28.5,28+bob,true);drawKeys(px,29.5,28.5+bob,p.sw||0);arm(sx,sy,27.5,27+bob,false);
  }else{
    const sw=mv?Math.sin(ph)*3:0;arm(sx-1.5,sy-.5,21-sw,33+bob,true);arm(sx,sy,23+sw,33+bob,false);
  }
  px.outline(.18);return px.bake(22,48);
}
function dogRoll(fr){
  return cached('roll'+fr,()=>{
    const px=new PX(28,28),cx=14,cy=14,a=fr/8*6.2832;
    for(let i=0;i<4;i++){const q=a+2.2+i*.55;px.blob(cx+Math.cos(q)*7.5,cy+Math.sin(q)*7.5,2.4,1.7,q,FURD)}
    px.limb(cx-Math.cos(a)*6,cy-Math.sin(a)*6,cx-Math.cos(a+.5)*11,cy-Math.sin(a+.5)*11,2,.9,FUR);
    px.blob(cx,cy,9.5,9,0,FUR,{t:.14});
    for(let t=-.7;t<=.7;t+=.12)px.px(cx+Math.cos(a+t)*8.2,cy+Math.sin(a+t)*8.2,REDC[2]);
    bullHead(px,cx+Math.cos(a)*6.4,cy+Math.sin(a)*6.4,a+.5,{s:.62});
    px.outline(.18);return px.bake(14,14);
  });
}
/* ---------- универсальный генератор зверей ---------- */
function animal(o){
  const k=o.k||1,S={o,k};
  S.fur=o.fur;S.furD=dark(o.fur,.74);
  S.brx=9*k*(o.len||1);S.bry=5*k*(o.fat||1);S.leg=(o.leg===undefined?6:o.leg)*k;
  const hd=o.head||1;S.hrx=6.2*k*hd*(o.hw||1);S.hry=4*k*hd;
  S.earH=o.ear==='none'?0:o.ear==='floppy'?1:3.8*k*(o.earSz||1);
  S.hy=Math.ceil(S.earH+S.hry+1.5);S.by=S.hy+S.bry*(o.drop===undefined?.5:o.drop);
  S.G=Math.ceil(S.by+S.bry*.7+S.leg);S.h=S.G+2;
  const tl=o.tail==='none'?0:(o.tailLen||7)*k;S.bx=Math.ceil(Math.max(3,tl*.8)+S.brx+3);
  S.hx=S.bx+S.brx+S.hrx*.3;const sn=o.sn||1;S.nx=S.hx+S.hrx*(.7+.5*sn);S.w=Math.ceil(S.nx+4);
  S.hw=Math.round(S.brx*1.85);S.hh=Math.round(S.G+1-(S.by-S.bry*.85));
  return S;
}
function quad(S,f,st){
  st=st||{};const o=S.o,px=new PX(S.w,S.h),G=S.G,k=S.k,ph=f/8*6.2832,mv=st.mv,run=st.run;
  const bob=(mv&&!st.air)?(Math.sin(ph*2)>0?0:Math.max(1,Math.round(k))):0,by=S.by+bob,bx=S.bx,hipY=by+S.bry*.45,th=(o.th||1)*k;
  const wind=st.act==='wind',bite=st.act==='bite'||st.act==='atk',hurt=st.act==='hurt';
  const leg=(x0,p0,far)=>{
    let fx,fy;const fr=x0>bx;
    if(st.air==='up'){fx=x0+(fr?5:-5)*k;fy=hipY+S.leg*.6}else if(st.air==='down'){fx=x0+(fr?3:-3)*k;fy=hipY+S.leg*.9}
    else if(mv){const a=(run?7:4.2)*k,l=(run?4.6:2.6)*k;fx=x0+Math.sin(p0)*a;fy=G-1.6-Math.max(0,Math.cos(p0))*l}
    else{fx=x0;fy=G-1.6}
    const kx=(x0+fx)/2-(fr?1:1.8)*k,ky=(hipY+fy)/2,rp=far?S.furD:(o.legc||S.fur);
    px.limb(x0,hipY,kx,ky,2.5*th/k,1.9*th/k,rp,{t:.1});px.limb(kx,ky,fx,fy,1.9*th/k,1.4*th/k,rp,{t:.1});px.blob(fx+k,fy+.3,2.6*th/k,1.3*th/k+.2,0,o.pawc||rp);
  };
  const fx0=bx+S.brx*.62,hx0=bx-S.brx*.6,ps=run?[ph,ph+.5,ph+2.4,ph+2.9]:[ph,ph+Math.PI,ph+Math.PI,ph];
  leg(fx0+2*k,ps[1],true);leg(hx0+2*k,ps[3],true);
  const wag=Math.sin(ph*2+1)*1.3*k,tb=[bx-S.brx*.85,by-S.bry*.2],tc=o.tailc||S.fur;
  switch(o.tail){
    case'whip':{const c=o.tailc||SKIN,pts=[tb,[tb[0]-3.5*k,tb[1]+1.5*k],[tb[0]-7*k,tb[1]+k+wag*.4],[tb[0]-10*k,tb[1]-1.5*k+wag],[tb[0]-12.5*k,tb[1]-k+wag*1.4]];for(let i=0;i<4;i++)px.limb(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],1.1*k,.8*k,c);break}
    case'up':px.limb(tb[0],tb[1],tb[0]-3*k,tb[1]-5*k,1.9*k,1.5*k,tc,{t:.1});px.limb(tb[0]-3*k,tb[1]-5*k,tb[0]-k+wag*.5,tb[1]-10*k,1.5*k,1.2*k,tc,{t:.1});break;
    case'bush':px.blob(tb[0]-3.5*k,tb[1]+wag*.3,(o.tailLen||7)*k*.55,2.6*k*(o.tailFat||1),-.5+wag*.05,tc,{t:.2});break;
    case'curl':px.blob(bx-S.brx*.55,by-S.bry-1.5*k,4.2*k,4*k,0,tc,{t:.25});break;
    case'stub':px.blob(tb[0]-1.2*k,tb[1]-.5*k,2*k,1.6*k,-.5,tc);break;
    case'saber':px.limb(tb[0],tb[1],tb[0]-5*k,tb[1]-2*k,2*k,1.3*k,tc,{t:.1});px.limb(tb[0]-5*k,tb[1]-2*k,tb[0]-9*k,tb[1]-k+wag,1.3*k,.7*k,tc,{t:.1});break;
  }
  px.blob(bx,by,S.brx,S.bry,0,S.fur,{t:.14});px.blob(bx+S.brx*.5,by+S.bry*.05,S.brx*.55,S.bry*1.02,0,S.fur,{t:.14});px.blob(bx-S.brx*.5,by+S.bry*.05,S.brx*.55,S.bry*.98,0,S.fur,{t:.14});
  if(o.belly)px.blob(bx,by+S.bry*.62,S.brx*.85,S.bry*.42,0,o.belly,{t:.12,clip:true});
  if(o.back)px.blob(bx-S.brx*.1,by-S.bry*.55,S.brx*.8,S.bry*.55,0,o.back,{t:.15,clip:true});
  if(o.chest)px.blob(bx+S.brx*.8,by+S.bry*.2,S.brx*.3,S.bry*.7,0,o.chest,{t:.1,clip:true});
  if(o.deco)o.deco(px,S,{bx,by,bob});
  leg(fx0,ps[0],false);leg(hx0,ps[2],false);
  let hx=S.hx,hy=S.hy+bob,rot=o.hrot===undefined?.18:o.hrot;
  if(wind){hy+=1.6*k;hx-=k;rot+=.25}else if(bite){hx+=3*k;rot-=.1}else if(hurt){hy+=1.5*k;rot+=.4}else if(st.act==='bark'){hy-=1.5*k;rot-=.5}
  px.limb(bx+S.brx*.62,by-S.bry*.25,hx-S.hrx*.25,hy+S.hry*.2,S.bry*.95,S.hry*.95,S.fur,{t:.12});
  if(o.collar){const cc=o.collar;px.limb(bx+S.brx*.8,by-S.bry*.5,hx-S.hrx*.3,hy+S.hry*.7,1.5*k,1.5*k,cc.col);if(cc.spikes){px.px(bx+S.brx*.8,by-S.bry*.5-2*k,[220,220,230]);px.px(bx+S.brx*.8+2*k,by-S.bry*.5-1*k,[220,220,230])}}
  const c=Math.cos(rot),sn0=Math.sin(rot),P=(lx,ly)=>[hx+(lx*c-ly*sn0),hy+(lx*sn0+ly*c)];
  const earF=(lx,ly,len,wd,ang,rp)=>{const b=P(lx,ly),a=rot+ang;px.blob(b[0]+Math.cos(a)*len/2,b[1]+Math.sin(a)*len/2,len/2,wd/2,a,rp,{t:.1})};
  const es=o.earSz||1,ec=o.earc||SKIN;
  if(o.ear==='point'||o.ear==='big'){earF(S.hrx*.05,-S.hry*.6,S.earH*1.7,2.7*k*es,-1.55,S.furD);earF(-S.hrx*.25,-S.hry*.6,S.earH*1.8,3*k*es,-1.45,S.fur);earF(-S.hrx*.24,-S.hry*.55,S.earH*1.3,1.4*k*es,-1.45,ec)}
  px.blob(hx,hy,S.hrx,S.hry,rot,S.fur,{t:.12});
  const sn=o.sn||1;let q=P(S.hrx*.62,S.hry*.3);
  px.blob(q[0],q[1],S.hrx*.5*sn+.5,S.hry*(o.snh||.58),rot+.05,o.muz||S.fur,{t:.12});
  if(o.ear==='round'){q=P(-S.hrx*.3,-S.hry*.85);px.blob(q[0],q[1],2.4*k*es,2.4*k*es,0,S.fur,{t:.1});px.blob(q[0]+.3,q[1]+.3,1.4*k*es,1.4*k*es,0,ec)}
  else if(o.ear==='floppy'){q=P(-S.hrx*.1,S.hry*.1);px.blob(q[0],q[1]+k,2.3*k*es,3.6*k*es,.3,S.furD,{t:.12})}
  else if(o.ear==='cat'){const a1=P(-S.hrx*.6,-S.hry*.5),a2=P(-S.hrx*.2,-S.hry-4.2*k),a3=P(S.hrx*.2,-S.hry*.7);px.tri(a1[0],a1[1],a2[0],a2[1],a3[0],a3[1],S.fur);const b1=P(-S.hrx*.45,-S.hry*.6),b2=P(-S.hrx*.2,-S.hry-2.6*k),b3=P(S.hrx*.1,-S.hry*.72);px.tri(b1[0],b1[1],b2[0],b2[1],b3[0],b3[1],SKIN)}
  q=P(S.hrx*(.7+.5*sn),S.hry*.3);px.blob(q[0],q[1],Math.max(1.1,1.5*k),Math.max(1,1.2*k),rot,o.nose||NOSE);
  if(o.mask){const m=P(S.hrx*.3,-S.hry*.2);px.blob(m[0],m[1],S.hrx*.55,S.hry*.4,rot,o.mask,{t:.1,clip:true})}
  q=P(S.hrx*.35,-S.hry*.28);const ec2=hurt?[50,40,40]:(o.eye||[8,6,8]);
  px.px(q[0],q[1],ec2);if(k>=.85||o.bigEye){px.px(q[0],q[1]+1,ec2);if(o.bigEye){px.px(q[0]+1,q[1],ec2);px.px(q[0]+1,q[1]+1,ec2);px.px(q[0],q[1]-1,[255,255,255])}else px.px(q[0]+1,q[1]-1,[200,190,180])}
  if(o.brow){const b=P(S.hrx*.3,-S.hry*.55);px.px(b[0],b[1],[20,14,14]);px.px(b[0]+1,b[1]+(wind||bite?1:0),[20,14,14]);px.px(b[0]-1,b[1]-1+(wind||bite?0:0),[20,14,14])}
  if(wind||bite||st.act==='bark'){
    q=P(S.hrx*.78,S.hry*.75);px.blob(q[0],q[1]+k,S.hrx*.5,S.hry*.35,rot+.35,REDM);
    q=P(S.hrx*(.5+.35*sn),S.hry*.5);px.px(q[0],q[1],[250,244,230]);px.px(q[0]-2*k,q[1],[250,244,230]);
    q=P(S.hrx*.7,S.hry*1);px.blob(q[0],q[1]+k,S.hrx*.45,S.hry*.3,rot+.35,S.fur);
  }else{q=P(S.hrx*.7,S.hry*.62);px.px(q[0],q[1],[70,36,40]);px.px(q[0]+k,q[1]+.4,[70,36,40])}
  if(o.tusk){q=P(S.hrx*(.5+.4*sn),S.hry*.55);px.limb(q[0],q[1],q[0]+2*k,q[1]-3*k,.8*k,.5*k,WHITEP);px.limb(q[0]-2*k,q[1]+.5,q[0]-.6*k,q[1]-2.4*k,.7*k,.4*k,WHITEP)}
  if(o.fluff)px.fluff(o.fluff,S.fur);
  if(o.post)o.post(px,S,{bx,by,hx,hy,rot,P});
  px.outline(o.ol===undefined?.2:o.ol);return px.bake(S.bx,S.G+1);
}
/* ---------- насекомые, пауки, птицы ---------- */
function flySpr(f){
  const px=new PX(28,24),fa=[-1.15,-.55,-.1,-.55][f%4],B=ramp(34,76,62),T2=ramp(62,70,66),HD=ramp(74,52,44),EYE=ramp(190,30,30),WG=ramp(205,215,225);
  for(let i=0;i<3;i++)px.limb(12+i*2.6,15,10.5+i*3.2-1.5,20.5+(i%2),.6,.5,STEELD);
  px.blob(9,14,5.4,3.7,.25,B,{t:.2});px.blob(15,12.5,4.4,3.8,0,T2,{t:.2});px.blob(20.5,13,3.4,3.1,0,HD);
  px.blob(21.6,11.8,2.4,2.4,0,EYE);px.px(22,11,[255,190,170]);px.limb(23,15,25.5,17.5,.6,.45,STEELD);
  px.blob(13,10,7.5,2.4,fa-.1,WG,{a:125});px.blob(13.5,10.5,5.8,1.8,fa+.35,WG,{a:90});
  px.outline(.2,40);return px.bake(14,22);
}
function spiderSpr(f,mode){
  const px=new PX(38,28),G=27,ph=f/4*6.2832,DK=ramp(52,38,30),EYE=ramp(220,40,40);
  const leg=(i,far)=>{
    const hxs=22+i*.9-1.5+(far?1.2:0),hy=15.5,dir=i<2?1:-1,reach=[11,6.5,-5,-11][i]+(far?2:0);
    let fx=hxs+reach+Math.sin(ph+i*1.6+(far?3:0))*2.2,fy=G-1.2-Math.max(0,Math.cos(ph+i*1.6+(far?3:0)))*2.4;
    if(mode==='hang'){fx=hxs+reach*.5;fy=hy-3+i%2*2}
    if(mode==='leap'){fx=hxs+reach*1.15;fy=G-5-i}
    const kx=(hxs+fx)/2+dir*1.5,ky=Math.min(hy,fy)-6-i%2;
    const rp=far?dark(DK,.7):DK;px.limb(hxs,hy,kx,ky,1.3,1,rp);px.limb(kx,ky,fx,fy,1,.7,rp);
  };
  for(let i=0;i<4;i++)leg(i,true);
  px.blob(12,15.5,7.2,5.6,0,DK,{t:.25});px.px(11,14,[190,30,34]);px.px(11,15,[190,30,34]);px.px(12,16,[190,30,34]);
  px.blob(22.5,15.5,4.6,3.8,0,DK,{t:.2});px.blob(26.5,16,3,2.8,0,DK);
  px.px(27,15,EYE[3]);px.px(28,14,EYE[3]);px.px(28,16,EYE[2]);px.px(26,14,EYE[2]);
  px.limb(28,18,29,21.5,.8,.5,[[200,190,170],[200,190,170],[220,210,190],[230,220,200],[240,230,210]]);
  for(let i=0;i<4;i++)leg(i,false);
  px.outline(.25);return px.bake(19,28);
}
function crowSpr(f,v){
  v=v||{};const px=new PX(34,28),C=v.col||ramp(46,48,70),BK=v.beak||ramp(150,138,110),fa=[-1.1,-.4,.5,-.2][f%4];
  const wing=(far)=>{const sx=15,sy=12,len=far?9:11,ex=sx+Math.cos(fa-1.2)*len*.9-2,ey=sy+Math.sin(fa-1.2)*len+1;px.limb(sx,sy,ex,ey,2.6,1,far?dark(C,.7):C,{t:.15});px.limb(ex,ey,ex-3,ey+(fa<0?-2:2),1.2,.4,far?dark(C,.7):C)};
  wing(true);
  px.limb(9,15,2,17,2.6,.9,C,{t:.1});px.blob(15,15,7.5,4.6,-.12,C,{t:.15});
  if(v.neck){px.limb(20,13,22,8,2.6,2.2,C);px.blob(23,6.5,3.6,3.2,0,C)}else px.blob(22,11.5,3.6,3.3,0,C);
  const hx=v.neck?23:22,hy=v.neck?6.5:11.5;
  px.limb(hx+2.5,hy+.6,hx+7,hy+1.6,1.4,.5,BK);px.px(hx+1,hy-1,[240,230,200]);px.px(hx+1,hy-.2,[6,4,6]);
  px.limb(14,19,13.5,23,.7,.6,STEELD);px.limb(17,19,17.5,23,.7,.6,STEELD);
  wing(false);px.outline(.2);return px.bake(15,24);
}
function ratKing(f,act){
  const px=new PX(80,68),G=67,br=Math.sin(f*1.57)*.9,FK=ramp(98,82,74),BEL=ramp(214,164,154),CP=ramp(150,22,34),CHE=ramp(236,190,58);
  px.limb(18,58,9,62,2.6,1.5,SKIN);px.limb(9,62,3,55,1.5,.9,SKIN);px.limb(3,55,6,47,.9,.8,SKIN);
  px.blob(25,38,13,23,.15,CP,{t:.25});px.blob(26,22,6,3,.3,CP);
  px.blob(27,G-3,8,3.4,0,dark(FK,.8));px.blob(47,G-3,8,3.4,0,FK);
  px.blob(37,44+br,22,20+br*.5,0,FK,{t:.22});px.blob(40,49+br*.5,15,13,0,BEL,{t:.15,clip:true});
  for(let i=0;i<14;i++)px.px(22+hash(i,1)*30,30+hash(1,i)*28,FK[1]);
  const hy=26+br*.5;
  if(act==='throw'){px.limb(50,38,58,20,4,3,FK,{t:.2});px.blob(59,17,3.6,3.2,0,FK);px.blob(60,13,3,3,0,ramp(120,140,120));}
  else if(act==='summon'){px.limb(50,38,58,22,4,3,FK,{t:.2});px.blob(59,19,3.5,3.2,0,FK);px.limb(30,40,22,22,4,3,FK,{t:.2});px.blob(21,19,3.5,3.2,0,FK)}
  else{px.limb(50,42,62,50,4,3,FK,{t:.2});px.blob(63,51,3.6,3.2,0,FK);px.blob(48,53,7,7,0,CHE,{t:.1});for(const h of[[46,51],[50,55],[47,56]])px.rect(h[0],h[1],2,2,[170,120,30]);px.limb(30,46,40,52,3.5,3,FK,{t:.2})}
  px.blob(54,hy,12.5,10,.1,FK,{t:.18});px.blob(65,hy+4.5,8,5,.25,FK,{t:.15});px.blob(72.5,hy+7,2.4,2.1,0,SKIN);
  px.blob(46,hy-9,5.4,5.4,0,FK,{t:.15});px.blob(46.4,hy-8.6,3.4,3.4,0,SKIN);px.blob(58,hy-9,4.6,4.6,0,dark(FK,.85),{t:.15});px.blob(58.2,hy-8.8,2.8,2.8,0,SKIN);
  px.blob(59.5,hy-2.5,2.6,2.6,0,ramp(210,30,30));px.px(59,hy-3.5,[255,210,180]);
  if(act==='summon'||act==='throw'){px.blob(68,hy+9.5,5,2.6,.2,REDM);px.rect(66,hy+7,2,4,[236,226,170]);px.rect(70,hy+8,2,4,[236,226,170])}
  else{px.rect(68,hy+9,2,4,[236,226,170]);px.rect(71,hy+10,2,3,[236,226,170])}
  for(let i=0;i<3;i++){px.line(70,hy+7+i,78,hy+5+i*2-1,[190,180,170]);px.line(70,hy+7+i,63,hy+9+i*2,[190,180,170])}
  px.limb(46,hy-12,47,hy-17,1.6,1.4,GOLD);px.limb(52,hy-14,54,hy-20,1.6,1.4,GOLD);px.limb(58,hy-13,61,hy-18,1.6,1.4,GOLD);px.limb(45,hy-12,62,hy-12,2.6,2.6,GOLD,{t:.1});
  px.px(54,hy-12,[220,40,60]);px.px(48,hy-12,[60,120,230]);px.px(60,hy-12,[60,200,90]);
  px.fluff(.25,FK);px.outline(.2);return px.bake(36,68);
}
function humanSpr(pose,f){
  const px=new PX(40,54),G=53,ph=f/8*6.2832,mv=pose==='walk'||pose==='carry',bob=mv&&Math.sin(ph*2)>0?0:(mv?1:0);
  const JE=ramp(56,74,116),JK=ramp(92,108,60),SK=ramp(222,172,142),BR=ramp(64,44,34),CAP=ramp(168,44,44),BX=ramp(176,136,84);
  const leg=(p0,far)=>{const hx=18,hy=34+bob,fx=hx+(mv?Math.sin(p0)*6:far?-2:1),fy=G-1.5-(mv?Math.max(0,Math.cos(p0))*3:0),kx=(hx+fx)/2+1.5,ky=(hy+fy)/2,rp=far?dark(JE,.75):JE;
    px.limb(hx,hy,kx,ky,3.6,2.8,rp,{t:.2});px.limb(kx,ky,fx,fy,2.8,2.3,rp,{t:.2});px.blob(fx+2,fy+.6,4.2,1.9,0,ramp(46,36,32))};
  leg(ph+Math.PI,true);
  px.blob(18,29+bob,7.8,10.8,0,JK,{t:.25});px.blob(18,36+bob,7.4,3.2,0,JE);
  leg(ph,false);
  const arm=(x0,y0,x1,y1,far)=>{const rp=far?dark(JK,.75):JK,ex=(x0+x1)/2-1.2,ey=(y0+y1)/2+2;px.limb(x0,y0,ex,ey,2.8,2.4,rp,{t:.2});px.limb(ex,ey,x1,y1,2.4,2,rp,{t:.2});px.blob(x1,y1,2.4,2.2,0,SK)};
  px.limb(18,21+bob,19,17+bob,3.2,3,SK);
  px.blob(19,12+bob,5.6,6.2,0,SK,{t:.12});px.blob(21,16+bob,4.6,3.2,0,BR,{t:.3});px.px(22,12+bob,[10,8,10]);px.px(23,12+bob,[10,8,10]);px.blob(24.3,14+bob,1.6,1.3,0,ramp(220,150,130));
  px.blob(19,7+bob,6.4,3.4,0,CAP,{t:.2});px.limb(21,8+bob,29,9.5+bob,1.5,1,CAP);
  if(pose==='carry'){arm(17,24+bob,26,30+bob,true);px.rect(23,24+bob,13,11,BX[2]);px.rect(23,24+bob,13,2,BX[3]);px.rect(23,34+bob,13,1,BX[0]);px.rect(28,24+bob,2,11,BX[1]);arm(18,23+bob,27,31+bob,false)}
  else if(pose==='up'){arm(17,22+bob,26,6+bob,true);arm(18,22+bob,27,7+bob,false);drawKeys(px,28,10+bob,0)}
  else if(pose==='gun'){arm(17,22+bob,30,28+bob,true);drawGun(px,1,28,27+bob,.2,0);arm(18,22+bob,26,28+bob,false)}
  else if(pose==='wave'){arm(17,22+bob,22,34+bob,true);arm(18,22+bob,29,12+bob+Math.round(Math.sin(ph*3)*2),false)}
  else{const sw=mv?Math.sin(ph)*4:0;arm(17,22+bob,19-sw,34+bob,true);arm(18,22+bob,20+sw,34+bob,false)}
  px.outline(.2);return px.bake(19,54);
}
/* спрайты с кэшем */
const dogS=(p)=>cached('d'+(p.mode)+'|'+p.f+'|'+(p.run?1:0)+(p.mv?1:0)+(p.air||'-')+(p.act||'-')+(p.hold||'-')+(p.gun||0)+'|'+(p.backGun||0)+'|'+(p.a||0)+'|'+(p.open?1:0)+(p.collar?1:0)+(p.pump||0)+(p.sw||0),()=>p.mode==='b'?dogBi(p):dogQuad(p));
const aniS=(key,S,f,st)=>cached(key+'|'+f+'|'+(st&&st.mv?1:0)+(st&&st.run?1:0)+(st&&st.air||'-')+(st&&st.act||'-'),()=>quad(S,f,st));

/* ===================== ЗВЕРИ ===================== */
const AN={};
AN.rat=animal({k:.62,len:1.05,fat:.95,leg:4.2,head:.95,sn:1.5,snh:.5,ear:'round',earSz:1.3,tail:'whip',tailLen:14,fur:ramp(112,96,86),belly:ramp(176,156,144),eye:[210,30,30],nose:SKIN,pawc:SKIN,th:.9,hrot:.2});
AN.bigrat=animal({k:1.05,len:1,fat:1.25,leg:4,head:.9,sn:1.3,ear:'round',earSz:1.2,tail:'whip',tailLen:14,fur:ramp(84,70,62),belly:ramp(150,120,110),eye:[230,40,30],nose:SKIN,pawc:SKIN,th:1,brow:true,hrot:.25});
AN.jrat=animal({k:.6,len:1.15,fat:.8,leg:7,head:.95,sn:1.6,snh:.45,ear:'round',earSz:1.4,tail:'whip',tailLen:14,fur:ramp(78,68,92),eye:[240,220,40],nose:SKIN,pawc:SKIN,th:.9,hrot:.2});
AN.hamster=animal({k:.7,len:.85,fat:1.45,leg:2.5,head:1.25,hw:.9,sn:.35,snh:.6,ear:'round',earSz:1,tail:'none',fur:ramp(206,148,84),belly:ramp(246,232,212),muz:ramp(246,232,212),nose:SKIN,pawc:SKIN,th:.9,hrot:.1});
AN.cat=animal({k:.9,len:1.05,fat:.78,leg:6.5,head:.85,hw:.9,sn:.3,snh:.6,ear:'cat',tail:'up',tailLen:12,fur:ramp(208,122,54),belly:ramp(240,222,196),eye:[110,220,60],nose:SKIN,hrot:.15,
  deco(px,S,g){for(let i=0;i<6;i++){const x0=g.bx-S.brx*.7+i*S.brx*.28;for(let y=g.by-S.bry*.95;y<g.by+S.bry*.2;y++){const xx=x0+(y-g.by)*.3;if(px.has(xx,y))px.px(xx,y,[120,54,22])}}}});
AN.mutt=animal({k:1,len:1,fat:.95,leg:7,head:1,sn:1.1,ear:'floppy',earSz:1.1,tail:'saber',fur:ramp(150,108,70),belly:ramp(220,200,170),chest:ramp(230,220,200),eye:[30,18,12],hrot:.2,brow:true});
AN.wolf=animal({k:1.2,len:1.1,fat:.95,leg:8,head:1,sn:1.4,ear:'point',earSz:1,tail:'bush',tailLen:9,fur:ramp(124,124,132),belly:ramp(200,196,190),back:ramp(84,86,96),eye:[240,200,40],brow:true,hrot:.22});
AN.doberman=animal({k:1.15,len:1.05,fat:.85,leg:9,head:1,sn:1.35,ear:'point',earSz:1.1,tail:'stub',fur:ramp(58,50,56),muz:ramp(150,88,40),chest:ramp(150,88,40),eye:[240,170,40],collar:{col:REDC,spikes:true},brow:true,hrot:.2});
AN.fox=animal({k:.9,len:1,fat:.8,leg:7,head:.9,sn:1.5,snh:.5,ear:'point',earSz:1.3,tail:'bush',tailLen:12,tailFat:1.4,fur:ramp(214,110,40),belly:ramp(246,236,220),muz:ramp(246,236,220),eye:[20,14,10],hrot:.2});
AN.raccoon=animal({k:.95,len:.95,fat:1.15,leg:4.5,head:.95,sn:.9,ear:'round',earSz:1.1,tail:'bush',tailLen:10,tailFat:1.3,fur:ramp(124,120,122),belly:ramp(170,166,166),mask:ramp(36,32,38),eye:[240,240,230],hrot:.15});
AN.boar=animal({k:1.35,len:.95,fat:1.3,leg:4.5,head:1.1,sn:1.1,ear:'point',earSz:.55,tail:'stub',fur:ramp(84,66,54),back:ramp(54,44,38),tusk:true,eye:[230,50,30],brow:true,hrot:.28,
  deco(px,S,g){for(let x=g.bx-S.brx*.8;x<g.bx+S.brx*.7;x+=2){px.limb(x,g.by-S.bry*.85,x+.8,g.by-S.bry*1.15-1.5,.7,.4,ramp(40,32,28))}}});
AN.chihuahua=animal({k:1.25,len:.8,fat:.85,leg:5,head:1.6,sn:.45,snh:.55,ear:'big',earSz:1.3,tail:'whip',tailLen:9,fur:ramp(214,170,120),belly:ramp(240,220,190),eye:[8,6,8],bigEye:true,tailc:ramp(214,170,120),th:.8,hrot:.15,collar:{col:ramp(50,150,200),spikes:true},brow:true});
AN.spitz1=animal({k:1.25,len:.9,fat:1.15,leg:5,head:1.1,sn:.7,snh:.5,ear:'point',earSz:.8,tail:'curl',fur:ramp(246,242,234),belly:ramp(255,252,246),eye:[8,6,8],hrot:.15,fluff:.5,brow:true,collar:{col:REDC}});
AN.spitz2=animal({k:1.25,len:.9,fat:1.15,leg:5,head:1.1,sn:.7,snh:.5,ear:'point',earSz:.8,tail:'curl',fur:ramp(236,196,140),belly:ramp(250,232,196),eye:[8,6,8],hrot:.15,fluff:.5,brow:true,collar:{col:ramp(60,120,220)}});
AN.bulldog=animal({k:1.95,len:.95,fat:1.2,leg:5,head:1.3,hw:1.2,sn:.25,snh:.8,ear:'floppy',earSz:1,drop:.65,tail:'stub',fur:ramp(190,150,110),belly:ramp(240,230,215),chest:ramp(240,230,215),muz:ramp(150,112,80),collar:{col:ramp(30,30,34),spikes:true},eye:[40,10,10],brow:true,hrot:.1,th:1.2,
  post(px,S,g){const p=g.P(S.hrx*.72,S.hry*.95);px.px(p[0],p[1],WHITEP[3]);px.px(p[0]+S.k*1.6,p[1],WHITEP[3])}});
AN.shepherd=animal({k:1.75,len:1.05,fat:.95,leg:9,head:1,sn:1.4,ear:'point',earSz:1.2,tail:'bush',tailLen:10,fur:ramp(176,122,62),back:ramp(46,40,40),muz:ramp(50,42,40),eye:[240,200,40],brow:true,hrot:.2,
  deco(px,S,g){px.blob(g.bx+S.brx*.05,g.by+S.bry*.12,S.brx*.62,S.bry*.9,0,ramp(74,88,54),{t:.2,clip:true});px.rect(Math.round(g.bx+S.brx*.1),Math.round(g.by-S.bry*.1),3,2,[220,190,60])}});

/* ===================== ПРЕДМЕТЫ ===================== */
function mk(w,h,fn,ax,ay){const px=new PX(w,h);fn(px);return px.bake(ax===undefined?w>>1:ax,ay===undefined?h:ay)}
const PR={
  crate:()=>mk(16,16,px=>{const R=ramp(158,110,62);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const e=x<2||x>13||y<2||y>13;let v=e?2:1;if(hash(x,y*3)<.16)v--;if(e&&(x===0||y===0))v=3;if(x===15||y===15)v=0;px.px(x,y,R[clamp(v,0,4)])}for(let i=2;i<14;i++){px.px(i,i,R[0]);px.px(i,15-i,R[0]);px.px(i+1,i,R[2]);px.px(i+1,15-i,R[2])}for(const q of[[1,1],[14,1],[1,14],[14,14]])px.px(q[0],q[1],[190,190,196])}),
  barrel:()=>mk(14,20,px=>{for(let y=0;y<20;y++)for(let x=0;x<14;x++){const nx=(x-6.5)/7,r=Math.sqrt(Math.max(0,1-nx*nx*.9));if(y<1||y>18){if(Math.abs(nx)<.85)px.px(x,y,STEELD[2])}else px.sh(x,y,nx,0,r,REDC,{t:.15})}for(const y of[3,9,16])for(let x=0;x<14;x++)px.px(x,y,[60,14,16]);px.rect(5,10,4,4,[240,200,40]);px.px(6,11,[20,20,20]);px.px(7,12,[20,20,20]);px.px(6,13,[20,20,20]);px.outline(.2)}),
  door:h=>mk(16,h*16,px=>{const R=ramp(132,84,46);for(let y=0;y<h*16;y++)for(let x=0;x<16;x++){const e=x<2||x>13||y<2||y>h*16-3;const pan=(x>3&&x<12&&((y%16>3&&y%16<13)));let v=e?1:pan?2:1;if(x===0||y===0)v=3;if(x===15||y===h*16-1)v=0;if(pan&&(x===4||y%16===4))v=1;if(pan&&(x===11||y%16===12))v=3;px.px(x,y,R[clamp(v-(hash(x,y)<.12?1:0),0,4)])}px.rect(11,h*8,2,2,GOLD[3])}),
  lockdoor:h=>mk(16,h*16,px=>{const R=ramp(96,98,108);for(let y=0;y<h*16;y++)for(let x=0;x<16;x++){let v=(x<2||x>13)?2:1;if(x===0||y===0)v=3;if(x===15||y===h*16-1)v=0;if(y%16===8&&x>1&&x<14)v=0;px.px(x,y,R[clamp(v-(hash(x,y)<.1?1:0),0,4)])}px.rect(5,h*8-4,6,8,STEELD[1]);px.blob(8,h*8-1,2,2,0,GOLD);px.rect(7.5,h*8+1,1,3,[20,14,10]);px.outline(.3)}),
  gate:h=>mk(16,h*16,px=>{for(let x=1;x<16;x+=5)px.limb(x+1,0,x+1,h*16,1.2,1.2,STEEL);for(let y=2;y<h*16;y+=11)px.limb(0,y,16,y,1.2,1.2,STEELD);for(let y=4;y<h*16;y+=16)for(let x=1;x<16;x+=5)px.px(x+1,y,[210,40,30])}),
  lever:on=>mk(16,16,px=>{px.rect(3,12,10,4,STEELD[2]);px.rect(3,12,10,1,STEEL[3]);px.limb(8,12,on?13:3,on?3:3,1.3,1.3,STEEL);px.limb(8,12,on?13:3,on?3:3,.8,.8,STEEL);px.blob(on?13:3,3,2.3,2.3,0,on?ramp(60,200,70):ramp(210,50,50));px.outline(.25)}),
  plate:on=>mk(16,6,px=>{const R=on?ramp(90,180,90):ramp(180,90,60);px.rect(0,on?4:2,16,2,STEELD[1]);px.rect(1,on?3:1,14,on?2:3,R[2]);px.rect(1,on?3:1,14,1,R[3]);px.rect(2,on?4:2,12,1,R[0])},8,6),
  cp:on=>mk(18,12,px=>{const R=on?ramp(80,170,200):ramp(130,130,140);px.blob(9,8,8.5,4,0,R,{t:.1});px.blob(9,6.5,6.5,2.4,0,on?ramp(120,70,40):ramp(30,26,26));if(on){px.blob(6,5.5,2.2,1.6,0,ramp(200,60,60));px.blob(11,5.4,2.2,1.6,0,ramp(210,160,110))}px.rect(3,10,12,1,[20,20,24]);px.outline(.25)},9,12),
  exit:()=>mk(26,34,px=>{const R=ramp(82,84,96);px.rect(0,0,26,34,R[1]);px.rect(0,0,26,3,R[3]);px.rect(0,0,3,34,R[2]);px.rect(23,0,3,34,R[0]);px.rect(4,4,18,30,[10,10,14]);for(let y=4;y<34;y++){const a=(y-4)/30;px.rect(4,y,18,1,[Math.floor(60+a*150),Math.floor(54+a*130),Math.floor(30+a*60)])}for(let i=0;i<8;i++)px.px(4+hash(i,3)*18,4+hash(i,9)*28,[255,240,170]);px.outline(.25)},13,34),
  safe:open=>mk(30,30,px=>{const R=ramp(88,96,108);px.rect(0,0,30,30,R[1]);for(let y=0;y<30;y++)for(let x=0;x<30;x++){const e=x<2||x>27||y<2||y>27;if(e)px.px(x,y,R[x===0||y===0?3:(x===29||y===29?0:2)]);else if(hash(x,y)<.08)px.px(x,y,R[2])}if(open){px.rect(3,3,24,24,[16,14,18]);px.rect(3,3,24,3,[8,6,10]);px.limb(6,25,24,25,1,1,WOOD);px.rect(1,0,3,30,R[0])}else{px.blob(15,15,6,6,0,R,{t:.1});px.blob(15,15,4,4,0,STEELD);px.px(15,11,[230,230,230]);px.rect(24,13,3,5,GOLD[2]);px.rect(4,4,22,1,R[0])}px.outline(.3)},15,30),
  bone:()=>mk(14,8,px=>{const B=ramp(236,228,206);px.limb(4,4,10,4,1.7,1.7,B);for(const q of[[3,2.4],[3,5.6],[11,2.4],[11,5.6]])px.blob(q[0],q[1],1.9,1.9,0,B);px.outline(.3)},7,8),
  steak:()=>mk(16,12,px=>{px.blob(8,6.5,6.6,4.2,.2,ramp(190,52,48),{t:.2});px.blob(9,6,3.6,2.4,.2,ramp(240,150,140));px.blob(3,6,2,1.6,0,ramp(236,228,206));px.outline(.25)},8,12),
  shells:()=>mk(12,10,px=>{for(let i=0;i<3;i++){px.rect(1+i*3.5,1,3,8,ramp(200,40,36)[2]);px.rect(1+i*3.5,1,1,8,ramp(200,40,36)[3]);px.rect(1+i*3.5,7,3,2,GOLD[2])}px.outline(.25)},6,10),
  bullets:()=>mk(12,10,px=>{px.rect(0,2,12,7,ramp(90,100,70)[1]);px.rect(0,2,12,1,ramp(90,100,70)[3]);for(let i=0;i<4;i++){px.rect(1+i*3,4,2,4,GOLD[2]);px.px(1+i*3,3,[170,170,176])}px.outline(.25)},6,10),
  dyn:()=>mk(14,12,px=>{drawGun(px,5,3,7,0,0);px.outline(.25)},7,12),
  gbone:()=>mk(16,10,px=>{px.limb(4,5,12,5,2,2,GOLD);for(const q of[[3,3],[3,7],[13,3],[13,7]])px.blob(q[0],q[1],2.2,2.2,0,GOLD);px.px(7,3,[255,250,200]);px.outline(.3)},8,10),
  collar:()=>mk(16,12,px=>{for(let a=0;a<28;a++){const t=a/28*6.283,x=8+Math.cos(t)*6,y=6+Math.sin(t)*3.5;px.rect(x-.5,y-.5,2,2,REDC[a%3+1])}px.blob(8,10,1.6,1.6,0,GOLD);px.outline(.25)},8,12),
  note:()=>mk(12,14,px=>{px.rect(0,0,12,14,[226,214,176]);px.rect(0,0,12,1,[250,240,200]);for(let y=3;y<12;y+=2)px.rect(2,y,8,1,[110,90,70]);px.px(10,0,[160,140,110]);px.outline(.3)},6,14),
  keys:()=>mk(16,18,px=>{drawKeys(px,8,5,0);px.outline(.3)},8,18),
  keyc:c=>mk(12,12,px=>{const R=ramp(c[0],c[1],c[2]);px.blob(3.5,3.5,3,3,0,R);px.blob(3.5,3.5,1.2,1.2,0,[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]]);px.limb(5,5,10,10,.9,.9,R);px.rect(8,10,3,1,R[2]);px.outline(.3)},6,12),
  wpn:t=>mk(30,14,px=>{drawGun(px,t,t===1?9:t===2?3:t===5?6:8,7,0,0);px.outline(.3)},15,14),
  trash:k=>mk(10,10,px=>{if(k===0){px.rect(2,1,6,8,ramp(150,150,156)[2]);px.rect(2,1,6,1,STEEL[3]);px.rect(2,4,6,2,ramp(170,60,50)[2])}else if(k===1){px.blob(5,6.5,2.6,3.2,0,ramp(60,150,70),{a:220});px.rect(4,1,2,3,ramp(60,150,70)[2])}else{px.blob(5,5,4.4,2.4,.4,ramp(150,170,190));px.px(8,4,[10,10,10]);px.px(1,5,[190,140,120])}px.outline(.25)},5,5),
  brick:()=>mk(8,6,px=>{const R=ramp(140,70,56);for(let y=0;y<6;y++)for(let x=0;x<8;x++)px.px(x,y,R[clamp(2+(y===0?1:0)-(y===5||x===7?2:0)-(hash(x,y)<.2?1:0),0,4)]);px.outline(.3)},4,3),
  spit:()=>mk(7,7,px=>{px.blob(3.5,3.5,3,3,0,ramp(130,200,60),{a:230});px.px(2,2,[230,255,160])},3,3)
};
const prop=(n,a)=>cached('p'+n+(a===undefined?'':JSON.stringify(a)),()=>PR[n](a));

/* ===================== ТЕКСТУРЫ ТАЙЛОВ ===================== */
function blocks(rp,seed,irr){
  const px=new PX(16,16);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    let row,off,bw,lx,ly,bi;
    if(irr){const rh=[0,5,10,16];row=y<5?0:y<10?1:2;ly=y-rh[row];const cut=3+Math.floor(hash(row,seed)*9);const xo=(x+cut*row*3)&15;const cut2=4+Math.floor(hash(row+5,seed)*8);lx=xo<cut2?xo:xo-cut2;bi=(xo<cut2?0:1)+row*2;bw=xo<cut2?cut2:16-cut2;if(lx===0&&false)lx=0;
      var mort=ly===rh[row+1]-rh[row]-1||(xo===cut2-1)||(xo===15);}
    else{row=y>>2;off=(row&1)*4;lx=(x+off)&7;ly=y&3;bi=(((x+off)>>3)+row*3)&7;var mort=ly===3||lx===7}
    let v;
    if(mort)v=0;else{const t=hash(bi*3.1,row+seed*5);v=t<.22?1:t<.8?2:3;if(ly===0)v=Math.min(4,v+1);if(irr&&ly>0&&ly<2&&lx<2)v=Math.min(4,v+1);if(hash(x+seed*7,y*3)<.14)v=Math.max(1,v-1);if(hash(x*2+1,y+seed)>.93)v=Math.min(4,v+1)}
    px.px(x,y,rp[v]);
  }
  return px;
}
function tileCanvas(kind,c,seed){
  const rp=ramp(c[0],c[1],c[2]),px=new PX(16,16);
  if(kind==='brick'||kind==='brickbg')return blocks(rp,seed,false).bake(0,0);
  if(kind==='conc'||kind==='slab')return blocks(rp,seed,true).bake(0,0);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const n=hash(x+seed*13,y+seed*7);let v=2;
    if(kind==='dirt'){v=n<.2?1:n<.82?2:3;if(hash(x*.5+seed,y*.5)>.8)v=1;if(n>.965)v=4;if(n<.03)v=0}
    else if(kind==='plank'){const row=y>>2,ly=y&3;v=ly===0?3:ly===3?0:2;const tint=hash(row+seed,3);if(tint<.3&&ly>0&&ly<3)v=1;if(hash(x>>1,y+seed)>.86&&ly>0&&ly<3)v=1;const jx=(row*5+seed*3)%16;if(x===jx&&ly<3)v=0;if(ly===1&&(x===1||x===14)&&row%2===0)v=4}
    else if(kind==='plaster'||kind==='paper'){v=n<.12?1:n>.9?3:2;if(kind==='paper'){const s=(x>>2)&1;v=s?2:1;if(n>.94)v=3;if(x%4===3)v=Math.max(0,v-1);if((x+y*2)%16===5)v=3}}
    else if(kind==='metal'||kind==='metalbg'){const e=x===0||y===0?3:x===15||y===15?0:2;v=e;if(e===2){if(n<.1)v=1;if(n>.95)v=3;if((x===2||x===13)&&(y===2||y===13))v=4;if(kind==='metalbg'&&(y===8||x===8))v=1}}
    else v=n<.2?1:n>.85?3:2;
    px.px(x,y,rp[v]);
  }
  return px.bake(0,0);
}
function capCanvas(kind,c){
  const px=new PX(16,6);const rp=ramp(c[0],c[1],c[2]);
  if(kind==='grass'||kind==='hay'){for(let x=0;x<16;x++){const h=2+Math.floor(hash(x,7)*3);for(let y=0;y<h;y++)px.px(x,y,rp[y===0?3:y===h-1?1:2]);if(hash(x,3)>.7)px.px(x,h,rp[1])}}
  else if(kind==='slime'){for(let x=0;x<16;x++){const h=1+Math.floor(hash(x,5)*2.5)+(hash(x*3,1)>.8?3:0);for(let y=0;y<h;y++)px.px(x,y,rp[y===0?3:2]);if(h>3)px.px(x,h,rp[4])}}
  else if(kind==='hazard'){for(let x=0;x<16;x++)for(let y=0;y<2;y++)px.px(x,y,((x+y*2)>>2)&1?[230,190,30]:[30,30,34])}
  else if(kind==='trim'){for(let x=0;x<16;x++){px.px(x,0,[250,230,190]);px.px(x,1,[170,120,70])}}
  else for(let x=0;x<16;x++)px.px(x,0,rp[4]);
  for(let x=0;x<16;x++)if(!px.has(x,0))px.px(x,0,rp[3]);
  return px.bake(0,0);
}
function platCanvas(kind){
  const px=new PX(16,8);
  if(kind==='pipe'){px.limb(-1,3.5,17,3.5,3,3,STEEL,{t:.1});px.rect(0,1,2,5,STEELD[2]);px.rect(14,1,2,5,STEELD[2]);px.px(5,2,[120,80,50]);px.px(10,4,[100,70,50])}
  else if(kind==='grate'){px.rect(0,0,16,2,STEEL[3]);px.rect(0,2,16,2,STEELD[2]);for(let x=0;x<16;x+=3)px.px(x,3,[0,0,0]);px.rect(0,4,16,1,STEELD[0]);px.limb(1,4,6,8,.8,.8,STEELD);px.limb(15,4,10,8,.8,.8,STEELD)}
  else if(kind==='shelf'){const R=ramp(150,104,60);px.rect(0,0,16,1,R[4]);px.rect(0,1,16,3,R[2]);px.rect(0,3,16,1,R[1]);px.rect(0,4,16,1,R[0]);for(let x=0;x<16;x++)if(hash(x,9)>.8)px.px(x,2,R[1]);px.tri(2,5,2,8,6,5,R,{});px.tri(13,5,13,8,9,5,R,{})}
  else if(kind==='log'){const R=ramp(104,72,44);for(let y=0;y<6;y++)for(let x=0;x<16;x++){const ny=(y-2.5)/3;px.sh(x,y,0,ny,Math.sqrt(Math.max(0,1-ny*ny)),R,{t:.3})}}
  else{const R=ramp(150,104,60);px.rect(0,0,16,1,R[4]);px.rect(0,1,16,3,R[2]);px.rect(0,3,16,1,R[0]);px.px(2,2,[200,200,206]);px.px(13,2,[200,200,206]);for(let x=0;x<16;x++)if(hash(x,4)>.75)px.px(x,2,R[1])}
  return px.bake(0,0);
}
function spikeCanvas(){
  const px=new PX(16,16);px.rect(0,13,16,3,STEELD[1]);px.rect(0,13,16,1,STEEL[3]);
  for(let i=0;i<4;i++)px.tri(i*4+.2,13,i*4+4-.2,13,i*4+2,3+hash(i,2)*2,STEEL,{});
  px.px(2,5,[170,20,24]);px.px(10,6,[170,20,24]);px.px(2,6,[110,10,14]);return px.bake(0,0);
}
function breakCanvas(t){
  const px=new PX(16,16),base=tileCanvas(t.alt,t.ac,11);px.px(0,0,[0,0,0]);
  const g=base.getContext('2d').getImageData(0,0,16,16).data;
  for(let i=0;i<256;i++){px.px(i%16,i>>4,[g[i*4],g[i*4+1],g[i*4+2]])}
  for(const l of[[3,0,6,5],[6,5,4,9],[4,9,9,12],[9,12,8,16],[10,3,14,6]])px.line(l[0],l[1],l[2],l[3],[14,10,10]);
  for(let i=0;i<10;i++)px.px(1+hash(i,5)*14,1+hash(5,i)*14,[200,190,160]);
  return px.bake(0,0);
}
/* ===================== ТЕМЫ ===================== */
const TH={
  sewer:{indoor:true,amb:.55,block:'brick',bc:[64,80,70],alt:'conc',ac:[78,84,80],cap:'slime',capc:[70,130,60],plat:'pipe',wall:'brickbg',wc:[36,46,44],music:'sewer',liq:[64,120,48]},
  cottage:{indoor:true,amb:.28,block:'plank',bc:[126,84,48],alt:'plaster',ac:[200,184,150],cap:'trim',plat:'shelf',wall:'paper',wc:[150,112,92],music:'cottage',liq:[60,90,160]},
  street:{indoor:false,amb:.14,block:'conc',bc:[108,108,116],alt:'brick',ac:[140,74,58],cap:'grass',capc:[74,126,46],plat:'plank',music:'street',sky:'town',liq:[60,90,60]},
  forest:{indoor:false,amb:.3,block:'dirt',bc:[100,70,44],alt:'slab',ac:[106,106,112],cap:'grass',capc:[62,116,46],plat:'log',music:'forest',sky:'pine',liq:[50,90,70]},
  farm:{indoor:false,amb:.2,block:'dirt',bc:[112,82,52],alt:'plank',ac:[138,98,56],cap:'hay',capc:[206,176,84],plat:'plank',music:'farm',sky:'farm',liq:[70,90,50]},
  industrial:{indoor:true,amb:.46,block:'metal',bc:[88,96,110],alt:'conc',ac:[100,100,106],cap:'hazard',capc:[200,170,40],plat:'grate',wall:'metalbg',wc:[44,52,62],music:'industrial',liq:[70,100,60]},
  basement:{indoor:true,amb:.58,block:'conc',bc:[88,88,94],alt:'brick',ac:[104,74,64],cap:'none',capc:[130,130,140],plat:'pipe',wall:'brickbg',wc:[48,42,50],music:'basement',liq:[80,50,60]}
};
function atlas(name){return cached('atlas'+name,()=>{const t=TH[name],A={b:[],a:[],w:[]};for(let i=0;i<3;i++){A.b.push(tileCanvas(t.block,t.bc,i));A.a.push(tileCanvas(t.alt,t.ac,i+3));if(t.wall)A.w.push(tileCanvas(t.wall,t.wc,i+7))}A.cap=capCanvas(t.cap,t.capc||t.bc);A.plat=platCanvas(t.plat);A.spk=spikeCanvas();A.brk=breakCanvas(t);return A})}
/* ===================== НЕБО / ПАРАЛЛАКС ===================== */
const lerpC=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function mkSky(top,mid,bot,stars,moon){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),id=g.createImageData(W,H),d=id.data,N=8,pal=[];
  for(let i=0;i<N;i++){const t=i/(N-1);pal.push(t<.55?lerpC(top,mid,t/.55):lerpC(mid,bot,(t-.55)/.45))}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i=Math.round(y/H*(N-1)+(BAY[(y&3)*4+(x&3)]-.5));i=clamp(i,0,N-1);const p=pal[i],o=(y*W+x)*4;d[o]=p[0];d[o+1]=p[1];d[o+2]=p[2];d[o+3]=255}
  g.putImageData(id,0,0);
  if(stars){g.fillStyle='#e8e4ff';for(let i=0;i<90;i++){const x=hash(i,1)*W|0,y=hash(2,i)*H*.55|0;g.globalAlpha=.3+hash(i,i)*.7;g.fillRect(x,y,1,1)}g.globalAlpha=1}
  if(moon){const px=new PX(34,34);px.blob(17,17,12,12,0,ramp(236,232,200),{t:.1});px.blob(13,13,3,3,0,ramp(200,196,170),{clip:true});px.blob(21,21,2.4,2.4,0,ramp(200,196,170),{clip:true});g.drawImage(px.bake(0,0),360,28)}
  return c;
}
function mkLayer(kind,far,night){
  const hh=far?70:96,c=document.createElement('canvas');c.width=W;c.height=hh+170;const g=c.getContext('2d');
  const col=far?(night?'#1c1a34':'#4a3a64'):(night?'#121022':'#2e2444'),col2=far?(night?'#26244a':'#5c4876'):(night?'#1a1830':'#3c3058');
  const R=mulberry32(far?11:23),box=(x,y,w,h,cl)=>{g.fillStyle=cl;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const tri=(cx,top,h,w,cl)=>{g.fillStyle=cl;for(let i=0;i<h;i++){const ww=Math.round(w*(i+1)/h);g.fillRect(Math.round(cx-ww/2),top+i,ww,1)}};
  box(0,hh,W,170,col);
  if(kind==='town'){
    for(let x=6;x<W-60;){const w=far?30+R()*20:40+R()*26,h=far?22+R()*20:34+R()*30,top=hh-h;box(x,top,w,h+2,col);tri(x+w/2,top-(far?10:16),far?10:16,w+8,col2);box(x+w*.7,top-(far?14:22),4,10,col);
      for(let wy=top+5;wy<hh-5;wy+=9)for(let wx=x+4;wx<x+w-6;wx+=9)if(R()<(night?.5:.25))box(wx,wy,3,4,night?'#d8b050':'#f0b860');x+=w+(far?8:14)+R()*18}
  }else if(kind==='pine'){
    for(let x=4;x<W;x+=far?13:19){const h=(far?30:46)+R()*(far?20:34),w=far?14:20;tri(x,hh-h,h*.5,w*.7,col);tri(x,hh-h*.72,h*.5,w*.9,col2);tri(x,hh-h*.4,h*.45,w,col);box(x-1,hh-4,3,6,col)}
  }else{
    g.fillStyle=col2;for(let x=0;x<W;x++){const h=18+Math.sin(x/W*6.283*2)*10+Math.sin(x/W*6.283*5)*4;g.fillRect(x,Math.round(hh-h),1,Math.round(h)+2)}
    if(!far){box(300,hh-52,46,52,col);tri(323,hh-76,24,52,col);box(318,hh-34,10,34,col2);box(396,hh-70,16,70,col);tri(404,hh-82,12,20,col2);box(70,hh-14,60,2,col);for(let x=70;x<130;x+=6)box(x,hh-20,2,20,col)}
  }
  return c;
}
function skyFor(th,night){
  return cached('sky'+th+night,()=>{
    const k=TH[th].sky;if(!k)return null;
    const base=night?mkSky([6,6,18],[16,14,40],[40,30,64],true,true):k==='town'?mkSky([30,24,64],[150,76,100],[236,142,78],false,false):k==='pine'?mkSky([10,18,34],[26,46,62],[70,92,92],true,true):mkSky([36,30,74],[186,96,92],[246,176,92],false,false);
    return{sky:base,l:[{c:mkLayer(k,true,night),f:.1},{c:mkLayer(k,false,night),f:.25}]};
  });
}
function drawParallax(g,th,night,cx,cy){
  const S=skyFor(th,night);if(!S){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
  g.drawImage(S.sky,0,0);
  for(const l of S.l){const hh=l.c.height-170,y=Math.round(H-hh-24-cy*.06*(l.f*4)+40-40),o=-Math.round((cx*l.f)%W);
    for(let i=0;i<2;i++)g.drawImage(l.c,o+i*W,y);if(o>0)g.drawImage(l.c,o-W,y)}
}
/* ===================== ДЕКОР ===================== */
const DEC={
  lamp:c=>mk(14,22,px=>{px.rect(6,0,2,6,STEELD[2]);px.blob(7,11,5,5,0,ramp(c[0],c[1],c[2]),{b:1.2});px.blob(7,11,2.5,2.5,0,[[255,255,230],[255,255,230],[255,255,235],[255,255,240],[255,255,250]]);for(const x of[3,7,11])px.rect(x,6,1,10,STEELD[1]);px.rect(3,16,9,1,STEELD[1]);px.outline(.3)},7,22),
  window:()=>mk(28,36,px=>{const R=ramp(120,84,50);px.rect(0,0,28,36,R[1]);px.rect(3,3,22,30,[20,26,56]);for(let y=3;y<33;y++){const a=y/33;px.rect(3,y,22,1,[Math.floor(16+a*10),Math.floor(22+a*14),Math.floor(54+a*20)])}px.blob(19,10,4,4,0,ramp(236,232,200));px.rect(13,3,2,30,R[2]);px.rect(3,17,22,2,R[2]);px.rect(0,33,28,3,R[3]);px.rect(3,3,6,30,ramp(150,50,50)[2]);px.rect(3,3,2,30,ramp(150,50,50)[3]);px.rect(21,3,4,30,ramp(150,50,50)[1]);px.outline(.3)},14,36),
  frame:()=>mk(18,20,px=>{const R=ramp(150,110,50);px.rect(0,0,18,20,R[2]);px.rect(0,0,18,1,R[4]);px.rect(2,2,14,16,[70,92,70]);px.tri(2,18,9,8,16,18,ramp(50,70,56),{});px.blob(13,6,2,2,0,ramp(230,210,120));px.outline(.3)},9,20),
  bookcase:()=>mk(36,52,px=>{const R=ramp(116,76,42);px.rect(0,0,36,52,R[1]);px.rect(0,0,36,2,R[3]);px.rect(0,0,2,52,R[2]);px.rect(34,0,2,52,R[0]);for(let s=0;s<4;s++){const y=3+s*12;px.rect(2,y+9,32,3,R[2]);px.rect(2,y,32,9,[22,16,12]);let x=3;while(x<31){const w=2+Math.floor(hash(x,s)*3),h=5+Math.floor(hash(s,x)*4),c=[ramp(150,40,40),ramp(50,80,140),ramp(60,120,70),ramp(180,150,60),ramp(120,70,120)][Math.floor(hash(x*2,s)*5)];px.rect(x,y+9-h,w,h,c[2]);px.rect(x,y+9-h,1,h,c[3]);x+=w+(hash(x,s*3)>.85?2:0)}}px.outline(.3)},18,52),
  sofa:()=>mk(52,26,px=>{const R=ramp(120,52,56);px.blob(26,20,24,5,0,R,{t:.1});px.blob(8,13,7,10,0,R,{t:.1});px.blob(44,13,7,10,0,R,{t:.1});px.blob(26,10,19,7,0,R,{t:.1});px.blob(17,17,9,4,0,ramp(140,62,66),{t:.1});px.blob(35,17,9,4,0,ramp(140,62,66),{t:.1});px.rect(4,24,3,2,WOOD[1]);px.rect(45,24,3,2,WOOD[1]);px.outline(.3)},26,26),
  table:()=>mk(60,30,px=>{const R=ramp(136,92,52);px.rect(0,0,60,4,R[2]);px.rect(0,0,60,1,R[4]);px.rect(0,3,60,1,R[0]);px.rect(5,4,4,26,R[1]);px.rect(51,4,4,26,R[1]);px.rect(5,4,1,26,R[2]);px.rect(51,4,1,26,R[2]);px.outline(.3)},30,30),
  plant:()=>mk(20,30,px=>{px.rect(5,20,10,10,ramp(160,76,50)[2]);px.rect(5,20,10,2,ramp(160,76,50)[4]);px.rect(4,19,12,2,ramp(170,86,60)[3]);const L=ramp(60,130,56);for(let i=0;i<7;i++){const a=-1.2+i*.4;px.limb(10,19,10+Math.cos(a-1.57)*-8*Math.cos(a),19-8-Math.abs(Math.sin(a*2))*3,1.6,.7,L,{t:.2});px.blob(10+Math.sin(a)*8,10-Math.abs(a)*2,3,1.7,a,L,{t:.2})}px.outline(.3)},10,30),
  tv:()=>mk(30,24,px=>{const R=ramp(60,60,66);px.rect(0,0,30,20,R[1]);px.rect(2,2,26,16,[30,50,60]);for(let y=3;y<17;y+=2)px.rect(3,y,24,1,[44,74,84]);px.rect(11,20,8,2,R[0]);px.rect(6,22,18,2,R[0]);px.px(27,4,[200,40,40]);px.outline(.3)},15,24),
  tree:()=>mk(60,100,px=>{const B=ramp(80,56,40),L=ramp(54,110,50);px.limb(30,100,30,50,6,3,B,{t:.3});px.limb(30,70,16,48,2.4,1,B);px.limb(30,62,46,44,2.4,1,B);for(const q of[[30,28,22,18],[16,40,16,12],[44,38,15,12],[30,48,16,10],[22,22,14,10],[40,24,14,10]])px.blob(q[0],q[1],q[2],q[3],0,L,{t:.35});px.outline(.3)},30,100),
  pine:()=>mk(44,90,px=>{const B=ramp(70,48,34),L=ramp(30,78,54);px.limb(22,90,22,70,3,2.4,B);for(let i=0;i<5;i++){const y=14+i*14,w=8+i*4.4;px.tri(22-w,y+14,22,y-10,22+w,y+14,L,{t:.4})}px.outline(.3)},22,90),
  bush:()=>mk(34,18,px=>{const L=ramp(56,112,52);px.blob(10,12,10,6,0,L,{t:.4});px.blob(22,11,11,7,0,L,{t:.4});px.blob(16,8,9,6,0,ramp(66,126,60),{t:.4});px.outline(.3)},17,18),
  fence:()=>mk(32,26,px=>{const R=ramp(150,110,70);px.rect(0,8,32,3,R[1]);px.rect(0,17,32,3,R[1]);for(let x=1;x<32;x+=8){px.rect(x,2,6,24,R[2]);px.rect(x,2,1,24,R[3]);px.rect(x+5,2,1,24,R[0]);px.tri(x,2,x+6,2,x+3,-1,R,{})}px.outline(.3)},16,26),
  streetlamp:()=>mk(14,72,px=>{px.rect(6,8,3,64,STEELD[2]);px.rect(6,8,1,64,STEEL[3]);px.rect(2,4,11,4,STEELD[1]);px.rect(3,8,9,2,[255,230,150]);px.rect(4,10,7,1,[255,240,190]);px.outline(.3)},7,72),
  bench:()=>mk(40,18,px=>{const R=ramp(140,96,54);px.rect(0,6,40,3,R[2]);px.rect(0,1,40,3,R[2]);px.rect(0,6,40,1,R[4]);px.rect(3,9,3,9,STEELD[1]);px.rect(34,9,3,9,STEELD[1]);px.rect(3,0,3,9,STEELD[1]);px.rect(34,0,3,9,STEELD[1]);px.outline(.3)},20,18),
  car:()=>mk(78,34,px=>{const R=ramp(110,60,52),G2=ramp(90,120,130);px.blob(39,22,38,8,0,R,{t:.25});px.blob(40,12,22,9,0,R,{t:.25});px.blob(40,12,18,6,0,G2,{a:255,t:.1});px.rect(40,6,2,12,R[1]);for(const x of[18,60]){px.blob(x,28,7,6,0,ramp(30,30,34));px.blob(x,28,3.2,3.2,0,STEEL)}px.rect(2,18,5,3,[230,200,100]);px.rect(71,18,5,3,[200,40,40]);for(let i=0;i<20;i++)px.px(8+hash(i,2)*60,16+hash(2,i)*8,ramp(140,80,40)[hash(i,i)<.5?2:1]);px.outline(.3)},39,34),
  hay:()=>mk(26,20,px=>{const R=ramp(214,180,84);px.blob(13,12,12.5,8,0,R,{t:.5});for(let i=0;i<30;i++){const x=hash(i,1)*24,y=hash(1,i)*16+2;px.limb(x,y,x+3,y-1,.4,.4,ramp(236,210,110))}px.rect(11,4,2,14,ramp(120,80,40)[1]);px.outline(.3)},13,20),
  rock:()=>mk(30,20,px=>{const R=ramp(108,108,116);px.blob(15,13,14,8,0,R,{t:.4});px.blob(9,10,7,6,0,R,{t:.35});px.blob(21,9,8,6,0,ramp(120,120,128),{t:.35});px.outline(.3)},15,20),
  pipeV:()=>mk(10,80,px=>{px.limb(5,0,5,80,4.2,4.2,STEEL,{t:.1});for(const y of[6,34,62])px.rect(0,y,10,4,STEELD[2]);px.px(4,20,[130,90,50]);px.outline(.3)},5,80),
  vent:()=>mk(24,20,px=>{px.rect(0,0,24,20,STEELD[1]);px.rect(2,2,20,16,[8,8,10]);for(let y=3;y<18;y+=3)px.rect(2,y,20,2,STEEL[2]);px.rect(0,0,24,1,STEEL[3]);px.outline(.3)},12,20),
  web:()=>mk(22,22,px=>{const c=[230,230,235];for(let i=0;i<5;i++){const a=i*.4;px.line(0,0,Math.cos(a)*21,Math.sin(a)*21,[c[0],c[1],c[2]])}px.px(0,0,c);for(let r=5;r<20;r+=5)for(let a=0;a<1.6;a+=.15)px.px(Math.cos(a)*r,Math.sin(a)*r,c);},0,0),
  drain:()=>mk(26,26,px=>{px.rect(0,0,26,26,STEELD[1]);px.blob(13,13,9,9,0,[[2,6,4],[4,10,6],[8,16,10],[12,22,14],[20,30,22]]);px.rect(0,0,26,2,STEEL[3]);px.outline(.3)},13,26),
  hatch:()=>mk(30,12,px=>{px.blob(15,8,14,4,0,STEELD);px.rect(2,7,26,3,STEEL[2]);px.px(15,6,[220,220,230]);px.outline(.3)},15,12),
  curtainbed:()=>mk(60,26,px=>{const R=ramp(90,70,120);px.rect(0,10,60,10,WOOD[2]);px.rect(0,6,6,20,WOOD[1]);px.rect(54,2,6,24,WOOD[1]);px.blob(30,10,26,5,0,R,{t:.2});px.blob(14,8,8,4,0,WHITEP,{t:.1});px.outline(.3)},30,26),
  kennel:()=>mk(40,34,px=>{px.rect(0,6,40,28,[0,0,0],0);for(let x=2;x<40;x+=5)px.limb(x,6,x,34,1,1,STEEL);px.limb(0,8,40,8,1.2,1.2,STEELD);px.limb(0,32,40,32,1.2,1.2,STEELD);px.rect(0,4,40,3,STEELD[1]);px.outline(.3)},20,34),
  doghouse:()=>mk(48,40,px=>{const R=ramp(150,66,56);px.rect(4,14,40,26,R[2]);for(let y=14;y<40;y+=4)px.rect(4,y,40,1,R[1]);px.tri(0,16,24,0,48,16,ramp(80,50,40),{t:.2});px.blob(24,30,8,10,0,[[2,2,4],[6,4,6],[10,8,10],[14,12,14],[20,16,18]]);px.rect(18,30,12,10,[8,6,8]);px.outline(.3)},24,40)
};
const decor=(n,a)=>cached('dc'+n+(a?a.join():''),()=>DEC[n](a));

/* ===================== МИР: ТАЙЛЫ, ФИЗИКА ===================== */
let G=null,L=null;
const isSolid=t=>t===1||t===2||t===7||t===8;
function tileAt(tx,ty){if(tx<0||tx>=L.w)return 1;if(ty<0)return L.indoor?1:0;if(ty>=L.h)return 0;return L.t[ty*L.w+tx]}
function solidPx(x,y){return isSolid(tileAt(Math.floor(x/TS),Math.floor(y/TS)))}
const ovl=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function paintCell(tx,ty){
  if(tx<0||ty<0||tx>=L.w||ty>=L.h)return;
  const g=L.bg,A=L.A,x=tx*TS,y=ty*TS,t=L.t[ty*L.w+tx];g.clearRect(x,y,TS,TS);
  if(L.indoor&&A.w.length){g.drawImage(A.w[Math.floor(hash(tx,ty)*3)],x,y);g.fillStyle='rgba(0,0,10,.38)';g.fillRect(x,y,TS,TS)}
  if(t===1||t===2||t===7||t===8){
    const v=Math.floor(hash(tx*1.3,ty*.7)*3);
    g.drawImage(t===1?A.b[v]:t===7?A.brk:t===8?A.b[v]:A.a[v],x,y);
    let n=0;for(let k=1;k<=4;k++){if(isSolid(tileAt(tx,ty-k)))n++;else break}
    if(n>0&&t!==7){g.fillStyle='rgba(0,0,8,'+Math.min(.5,.1*n+.05)+')';g.fillRect(x,y,TS,TS)}
    if(t!==7&&t!==8&&!isSolid(tileAt(tx,ty-1))&&tileAt(tx,ty-1)!==5)g.drawImage(A.cap,x,y);
    if(!isSolid(tileAt(tx-1,ty))){g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x,y,1,TS)}
    if(!isSolid(tileAt(tx+1,ty))){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+TS-1,y,1,TS)}
    if(!isSolid(tileAt(tx,ty+1))){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y+TS-2,TS,2)}
  }else if(t===3)g.drawImage(A.plat,x,y);else if(t===4)g.drawImage(A.spk,x,y);
}
function setTile(tx,ty,v){if(tx<1||ty<0||tx>=L.w-1||ty>=L.h)return;L.t[ty*L.w+tx]=v;paintCell(tx,ty);paintCell(tx,ty+1)}
function moveX(e,dx){
  if(!dx)return false;e.x+=dx;let hw=false;
  const y0=Math.floor(e.y/TS),y1=Math.floor((e.y+e.h-.01)/TS),x0=Math.floor(e.x/TS),x1=Math.floor((e.x+e.w-.01)/TS);
  if(dx>0){o1:for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++)if(isSolid(tileAt(tx,ty))){e.x=tx*TS-e.w;hw=true;break o1}}
  else{o2:for(let tx=x1;tx>=x0;tx--)for(let ty=y0;ty<=y1;ty++)if(isSolid(tileAt(tx,ty))){e.x=(tx+1)*TS;hw=true;break o2}}
  if(e.ghost)return hw;
  for(const s of G.solids){if(s===e||!ovl(e,s))continue;
    if(e.push&&s.pushable){moveX(s,dx*(s.pf||.5));}
    if(dx>0)e.x=s.x-e.w;else e.x=s.x+s.w;hw=true}
  e.wall=hw?(dx>0?1:-1):0;return hw;
}
function moveY(e,dy){
  const pb=e.y+e.h;e.y+=dy;let hit=false;
  const x0=Math.floor(e.x/TS),x1=Math.floor((e.x+e.w-.01)/TS),y0=Math.floor(e.y/TS),y1=Math.floor((e.y+e.h-.01)/TS);
  if(dy>0){o1:for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){const t=tileAt(tx,ty);if(isSolid(t)||(t===3&&!e.drop&&pb<=ty*TS+1.5)){e.y=ty*TS-e.h;e.ground=true;e.vy=0;hit=true;break o1}}}
  else if(dy<0){o2:for(let ty=y1;ty>=y0;ty--)for(let tx=x0;tx<=x1;tx++)if(isSolid(tileAt(tx,ty))){e.y=(ty+1)*TS;e.vy=0;e.ceil=true;hit=true;break o2}}
  if(!e.ghost)for(const s of G.solids){if(s===e||!ovl(e,s))continue;if(dy>0){e.y=s.y-e.h;e.ground=true;e.vy=0;e.on=s}else if(dy<0){e.y=s.y+s.h;e.vy=0;e.ceil=true}hit=true}
  return hit;
}
function phys(e,dt,g,mf){e.vy=Math.min(e.vy+g*dt,mf||720);e.ground=false;e.ceil=false;e.on=null;moveX(e,e.vx*dt);moveY(e,e.vy*dt)}
function inLiq(e){return tileAt(Math.floor((e.x+e.w/2)/TS),Math.floor((e.y+e.h*.7)/TS))===5}
function onSpikes(e){const x0=Math.floor(e.x/TS),x1=Math.floor((e.x+e.w-.01)/TS),y0=Math.floor((e.y+e.h*.5)/TS),y1=Math.floor((e.y+e.h-.01)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(tileAt(tx,ty)===4&&e.y+e.h>ty*TS+5)return true;return false}
function ray(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/3);for(let i=1;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;if(solidPx(x,y))return{x:x0+(x1-x0)*(i-1)/n,y:y0+(y1-y0)*(i-1)/n,hit:true,bx:x,by:y}}return null}
function groundBelow(x,y){let ty=Math.floor(y/TS);for(let i=0;i<40;i++){if(isSolid(tileAt(Math.floor(x/TS),ty+i))||tileAt(Math.floor(x/TS),ty+i)===3)return(ty+i)*TS}return L.h*TS}
/* ===================== ПОСТРОЕНИЕ УРОВНЯ ===================== */
function buildLevel(spec){
  const th=TH[spec.theme];
  L={w:spec.w,h:spec.h,t:spec.t,theme:spec.theme,indoor:th.indoor,night:!!spec.night,name:spec.name,amb:spec.amb!==undefined?spec.amb:Math.min(.85,th.amb+(spec.night?.22:0)),A:atlas(spec.theme),lights:spec.lights||[],liq:th.liq,spec};
  L.back=document.createElement('canvas');L.back.width=L.w*TS;L.back.height=L.h*TS;L.bg=L.back.getContext('2d');
  L.blood=document.createElement('canvas');L.blood.width=L.w*TS;L.blood.height=L.h*TS;L.bl=L.blood.getContext('2d');
  for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++)paintCell(x,y);
  for(const d of spec.decor||[]){const c=decor(d.n,d.a);L.bg.drawImage(c,Math.round(d.x-c.ax),Math.round(d.y-c.ay))}
  return L;
}
/* ===================== КРОВЬ И ЧАСТИЦЫ ===================== */
const BCOL={r:['#a01018','#c4141c','#7a0a10','#5a060c','#d41e26','#8a0c14'],g:['#6a9a20','#8cc030','#4a7010','#a0c840'],y:['#b09020','#d0b030','#806810'],n:[]};
const FLESH=[[150,30,36],[190,50,56],[110,18,24],[220,120,120]];
function stain(x,y,col){const g=L.bl;g.fillStyle=col;g.fillRect(x|0,y|0,1,1)}
function splat(x,y,bc,n){const c=BCOL[bc||'r'];if(!c||!c.length)return;for(let i=0;i<n;i++)stain(x+ri(-2,2),y+ri(-2,2),pick(c))}
function pool(x,y,bc,n){const c=BCOL[bc||'r'];if(!c||!c.length)return;const gy=groundBelow(x,y);for(let i=0;i<n;i++){const ox=ri(-n,n)*1.2;stain(x+ox,gy-1-(Math.random()<.3?1:0),pick(c))}}
function gore(x,y,dx,dy,n,o){
  o=o||{};const bc=o.bc||'r',cols=BCOL[bc];if(!cols||!cols.length)return;
  const ba=(dx||dy)?Math.atan2(dy,dx):0,spread=(dx||dy)?.8:3.2;
  for(let i=0;i<n;i++){const a=ba+rr(-spread,spread),sp=rr(30,o.sp||190);G.pt.push({type:'blood',x:x+rr(-2,2),y:y+rr(-2,2),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-rr(0,50),g:520,life:rr(.6,1.6),c:pick(cols),s:Math.random()<.18?2:1})}
  if(o.gibs){for(let i=0;i<o.gibs;i++){const a=ba+rr(-spread,spread),sp=rr(60,o.sp||220),f=pick(FLESH);G.pt.push({type:'gib',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-rr(40,120),g:560,life:rr(2.5,5),c:'rgb('+f[0]+','+f[1]+','+f[2]+')',s:Math.random()<.4?3:2,bc})}
    if(o.bones)for(let i=0;i<o.bones;i++){const a=rr(0,6.28),sp=rr(50,160);G.pt.push({type:'bone',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-90,g:560,life:rr(2,4),c:'#e6dcc0',s:2})}}
}
function spark(x,y,n,col,sp){for(let i=0;i<n;i++){const a=rr(0,6.28),s=rr(30,sp||160);G.pt.push({type:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:300,life:rr(.1,.4),c:col||'#ffd060',s:1})}}
function smoke(x,y,n,col){for(let i=0;i<n;i++)G.pt.push({type:'smoke',x:x+rr(-3,3),y:y+rr(-3,3),vx:rr(-12,12),vy:rr(-30,-8),g:0,life:rr(.5,1.2),c:col||'110,110,116',s:ri(2,4)})}
function dust(x,y,n){for(let i=0;i<n;i++)G.pt.push({type:'smoke',x:x+rr(-5,5),y,vx:rr(-30,30),vy:rr(-18,-2),g:0,life:rr(.2,.45),c:'150,140,128',s:2})}
function fur(x,y,n,c){for(let i=0;i<n;i++)G.pt.push({type:'fur',x,y,vx:rr(-60,60),vy:rr(-70,-10),g:60,life:rr(.5,1.2),c:c||'#f0ece4',s:1})}
function ftext(x,y,s,col){G.pt.push({type:'text',x,y,vx:0,vy:-18,g:0,life:1.1,c:col||'#fff',s})}
function addPart(p){G.pt.push(p)}
function updParts(dt){
  const a=G.pt;if(a.length>1400)a.splice(0,200);
  for(let i=a.length-1;i>=0;i--){
    const p=a[i];p.life-=dt;if(p.life<=0){a.splice(i,1);continue}
    const ty=p.type;
    if(ty==='smoke'||ty==='text'||ty==='fire'){p.x+=p.vx*dt;p.y+=p.vy*dt;continue}
    if(p.rest)continue;
    p.vy+=p.g*dt;const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
    if(ty==='spark'||ty==='fur'){p.x=nx;p.y=ny;continue}
    if(solidPx(nx,ny)){
      if(ty==='blood'){if(!p.dead){splat(p.x,p.y,'r',0);stain(p.x,p.y,p.c);if(p.s>1){stain(p.x+1,p.y,p.c);stain(p.x,p.y+1,p.c)}}a.splice(i,1);continue}
      if(ty==='drop'){a.splice(i,1);continue}
      let hx=solidPx(nx,p.y),hy=solidPx(p.x,ny);
      if(hx){p.vx*=-.45;}
      if(hy||!hx){if(p.vy>0&&Math.abs(p.vy)<45){p.vy=0;p.vx*=.5;p.rest=true;if(ty==='gib'&&Math.random()<.8)stain(p.x,p.y,pick(BCOL[p.bc||'r']||['#a01018']))}else{p.vy*=-.38;p.vx*=.72;if(ty==='gib'&&Math.abs(p.vy)>20){stain(p.x,p.y,pick(BCOL[p.bc||'r']||['#a01018']));stain(p.x+1,p.y,pick(BCOL[p.bc||'r']||['#a01018']))}if(ty==='shell'&&Math.abs(p.vy)>30)sfx('shell',.4)}}
      p.x=hx?p.x:nx;p.y=hy?p.y:ny;if(hy&&!hx)p.x=nx;
    }else{p.x=nx;p.y=ny;if(ty==='gib'&&Math.random()<.18)stain(p.x,p.y,pick(BCOL[p.bc||'r']||['#a01018']))}
  }
}
function drawParts(g){
  for(const p of G.pt){
    const x=Math.round(p.x),y=Math.round(p.y);
    if(p.type==='smoke'){g.globalAlpha=Math.min(.55,p.life*.7);g.fillStyle='rgb('+p.c+')';g.fillRect(x,y,p.s,p.s);g.globalAlpha=1}
    else if(p.type==='text'){txt(p.s,x,y,p.c,1,'c')}
    else if(p.type==='gib'){g.fillStyle='#200406';g.fillRect(x-1,y-1,p.s+2,p.s+2);g.fillStyle=p.c;g.fillRect(x,y,p.s,p.s);g.fillStyle='rgba(255,200,200,.5)';g.fillRect(x,y,1,1)}
    else if(p.type==='shell'){g.fillStyle='#b02020';g.fillRect(x,y,3,2);g.fillStyle='#d8a838';g.fillRect(x,y,1,2)}
    else if(p.type==='ring'){const r=Math.round((1-p.life/p.max)*p.r);g.globalAlpha=p.life/p.max;g.fillStyle=p.c;for(let a=0;a<48;a++){const t=a/48*6.283;g.fillRect(Math.round(x+Math.cos(t)*r),Math.round(y+Math.sin(t)*r),1,1)}g.globalAlpha=1}
    else if(p.type==='fire'){const k=p.life/p.max;g.fillStyle=k>.6?'#ffe070':k>.3?'#ff9030':'#c03018';g.fillRect(x,y,p.s,p.s)}
    else if(p.type==='fur'){g.fillStyle=p.c;g.fillRect(x,y,1,1)}
    else{g.fillStyle=p.c;g.fillRect(x,y,p.s,p.s)}
  }
}
/* ===================== ОСВЕЩЕНИЕ (дизеринг) ===================== */
const DK={c:document.createElement('canvas'),acc:new Float32Array(W*H)};
DK.c.width=W;DK.c.height=H;DK.g=DK.c.getContext('2d');DK.id=DK.g.createImageData(W,H);
for(let i=0;i<W*H;i++){DK.id.data[i*4]=4;DK.id.data[i*4+1]=4;DK.id.data[i*4+2]=14}
function addLight(x,y,r,i){G.lights.push({x,y,r,i})}
function drawDark(amb){
  if(amb<=.01)return;const acc=DK.acc;acc.fill(0);
  for(const l of G.lights){
    const sx=Math.round(l.x-G.rx),sy=Math.round(l.y-G.ry),r=Math.round(l.r);if(sx+r<0||sx-r>=W||sy+r<0||sy-r>=H)continue;
    const x0=Math.max(0,sx-r),x1=Math.min(W-1,sx+r),y0=Math.max(0,sy-r),y1=Math.min(H-1,sy+r),r2=r*r,iv=l.i;
    for(let y=y0;y<=y1;y++){const dy=y-sy,row=y*W;for(let x=x0;x<=x1;x++){const dx=x-sx,d2=dx*dx+dy*dy;if(d2>=r2)continue;const f=1-d2/r2;acc[row+x]+=f*f*iv}}
  }
  const d=DK.id.data;
  for(let y=0;y<H;y++){const by=(y&3)*4;for(let x=0;x<W;x++){const i=y*W+x;let v=acc[i];v=v>1?1:v;const dk=amb*(1-v),q=Math.floor(dk*9+BAY[by+(x&3)])/9;d[i*4+3]=q*255}}
  DK.g.putImageData(DK.id,0,0);ctx.drawImage(DK.c,0,0);
}
/* ===================== КАМЕРА ===================== */
function updCam(dt,snap){
  const p=G.p;let tx=p.x+p.w/2-W/2+p.face*24,ty=p.y+p.h/2-H*.56;
  if(G.camT){tx=G.camT.x-W/2;ty=G.camT.y-H/2}
  tx=clamp(tx,0,L.w*TS-W);ty=clamp(ty,0,L.h*TS-H);
  if(snap){G.cx=tx;G.cy=ty}else{G.cx=lerp(G.cx,tx,1-Math.exp(-6*dt));G.cy=lerp(G.cy,ty,1-Math.exp(-5*dt))}
  G.sh*=Math.exp(-9*dt);if(G.sh<.2)G.sh=0;
}
function shake(a){G.sh=Math.max(G.sh,a)}
function hitstop(t){G.hs=Math.max(G.hs,t)}
/* ===================== ОТРИСОВКА МИРА ===================== */
function drawLiquid(g,cx,cy){
  const x0=Math.floor(cx/TS),x1=Math.floor((cx+W)/TS),y0=Math.floor(cy/TS),y1=Math.floor((cy+H)/TS),c=L.liq,tm=G.t;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    if(tileAt(tx,ty)!==5)continue;const top=tileAt(tx,ty-1)!==5,x=tx*TS,y=ty*TS;
    g.fillStyle='rgba('+c[0]+','+c[1]+','+c[2]+',.86)';g.fillRect(x,y+(top?3:0),TS,TS-(top?3:0));
    if(top){for(let i=0;i<TS;i++){const o=Math.round(Math.sin((x+i)/4+tm*2.2)*1.2);g.fillStyle='rgba('+Math.min(255,c[0]+60)+','+Math.min(255,c[1]+70)+','+Math.min(255,c[2]+40)+',.9)';g.fillRect(x+i,y+2+o,1,2);g.fillStyle='rgba('+(c[0]>>1)+','+(c[1]>>1)+','+(c[2]>>1)+',.6)';g.fillRect(x+i,y+4+o,1,1)}}
    else for(let i=0;i<2;i++){const bx=x+hash(tx+i,ty)*14,by=y+((hash(tx,ty+i)*16+tm*(8+i*5))%16);g.fillStyle='rgba(255,255,200,.18)';g.fillRect(Math.round(bx),Math.round(by),1,1)}
    if(top&&hash(tx,tm|0)>.97)G.pt.push({type:'smoke',x:x+rr(2,14),y:y+2,vx:0,vy:-14,g:0,life:.5,c:'150,230,120',s:1});
  }
}
function drawWorld(){
  const cx=Math.round(G.cx),cy=Math.round(G.cy);G.rx=cx;G.ry=cy;
  let ox=0,oy=0;if(G.sh>.3){ox=Math.round(rr(-1,1)*G.sh);oy=Math.round(rr(-1,1)*G.sh)}
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(ox,oy);
  if(!L.indoor)drawParallax(ctx,L.theme,L.night,cx,cy);
  ctx.drawImage(L.back,cx,cy,W,H,0,0,W,H);
  ctx.save();ctx.translate(-cx,-cy);drawLiquid(ctx,cx,cy);ctx.restore();
  ctx.drawImage(L.blood,cx,cy,W,H,0,0,W,H);
  ctx.save();ctx.translate(-cx,-cy);
  drawEnts(ctx);
  drawParts(ctx);
  ctx.restore();ctx.restore();
}

/* ===================== ИНВЕНТАРЬ / ОРУЖИЕ ===================== */
const WP=[
  {n:'ЗУБЫ',type:'bite'},
  {n:'ДРОБОВИК «МУРКА»',ammo:'shell',mag:6,cd:.62,len:22,type:'gun'},
  {n:'АРМАТУРА',type:'melee',cd:.5},
  {n:'РЕВОЛЬВЕР «КОРЕШ»',ammo:'bullet',mag:6,cd:.3,len:13,type:'gun'},
  {n:'АВТОМАТ «ЛАЙ»',ammo:'bullet',mag:30,cd:.085,len:17,type:'gun',auto:true},
  {n:'ДИНАМИТ',ammo:'dyn',mag:0,cd:.7,type:'throw'}
];
function newInv(){return{own:[true,false,false,false,false,false],res:{shell:0,bullet:0,dyn:0},mag:[0,0,0,0,0,0],collar:false,maxhp:100,wp:0}}
let INV=newInv();
function restock(){
  if(INV.own[1]){INV.res.shell=Math.max(INV.res.shell,14);INV.mag[1]=Math.max(INV.mag[1],6)}
  if(INV.own[3]){INV.res.bullet=Math.max(INV.res.bullet,24);INV.mag[3]=Math.max(INV.mag[3],6)}
  if(INV.own[4]){INV.res.bullet=Math.max(INV.res.bullet,60);INV.mag[4]=Math.max(INV.mag[4],30)}
  if(INV.own[5])INV.res.dyn=Math.max(INV.res.dyn,3);
}
function grantWeapon(id,silent){
  const first=!INV.own[id];INV.own[id]=true;
  if(id===1){INV.res.shell+=10;INV.mag[1]=Math.max(INV.mag[1],6)}if(id===3){INV.res.bullet+=18;INV.mag[3]=6}if(id===4){INV.res.bullet+=40;INV.mag[4]=30}if(id===5)INV.res.dyn+=3;
  if(!silent){sfx('pickup');ftext(G.p.x+G.p.w/2,G.p.y-14,WP[id].n,'#ffd860');banner('НОВОЕ ОРУЖИЕ: '+WP[id].n,'КЛАВИША '+(id+1))}
  if(first||!silent)equip(id);
}
function equip(id){
  const p=G.p;if(!INV.own[id]||p.dead)return;INV.wp=p.wp=id;if(id>0)p.tgl=true;p.rl=0;sfx('click');
}
function banner(a,b){G.ban={a,b:b||'',t:3.2}}
/* ===================== ИГРОК ===================== */
function mkPlayer(x,y){
  return{kind:'player',x,y,w:18,h:12,vx:0,vy:0,face:1,stand:false,tgl:INV.wp>0,ground:false,hp:INV.maxhp,inv:0,wp:INV.wp,coy:0,jb:0,anim:0,act:'',actT:0,atk:0,combo:0,comboT:0,barkCd:0,rollT:0,rollCd:0,hitSet:null,hold:null,dead:false,st:[],pumpT:0,rl:0,hurtT:0,drop:0,biting:0,swing:0,aim:0,flashT:0,liqT:0,push:true,step:0,lastY:y,fallV:0,mflash:0};
}
function boxBlocked(b){
  const x0=Math.floor(b.x/TS),x1=Math.floor((b.x+b.w-.01)/TS),y0=Math.floor(b.y/TS),y1=Math.floor((b.y+b.h-.01)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(isSolid(tileAt(tx,ty)))return true;
  for(const s of G.solids)if(ovl(b,s))return true;return false;
}
function setStance(p,st){
  if(p.stand===st)return true;const nw=st?12:18,nh=st?30:12,cx=p.x+p.w/2,by=p.y+p.h,t={x:cx-nw/2,y:by-nh,w:nw,h:nh};
  if(boxBlocked(t))return false;p.x=t.x;p.y=t.y;p.w=nw;p.h=nh;p.stand=st;return true;
}
function addStain(n,front){const p=G.p;for(let i=0;i<n;i++){if(p.st.length>110)p.st.shift();p.st.push({u:front?rr(.45,.98):rr(.1,.95),v:rr(.12,.8),s:Math.random()<.25?2:1,c:pick(BCOL.r)})}}
function hurtPlayer(dmg,kx,ky,bc){
  const p=G.p;if(p.dead||p.inv>0||p.rollT>0||G.cine||godMode)return false;
  p.hp-=dmg;p.inv=.9;p.hurtT=.28;p.vx=kx*150;p.vy=-130+(ky||0);p.act='hurt';p.actT=.28;
  sfx('hurt');gore(p.x+p.w/2,p.y+p.h/2,kx,-.5,10+dmg,{bc:bc||'r',gibs:dmg>14?2:0});addStain(3+(dmg/4|0));shake(4+dmg/5);hitstop(.05);G.flash=.28;
  if(p.hp<=0)killPlayer();return true;
}
function killPlayer(){
  const p=G.p;p.dead=true;p.hp=0;p.deadT=0;sfx('die');gore(p.x+p.w/2,p.y+p.h/2,0,-1,40,{gibs:6,bones:3,sp:240});shake(10);p.hold=null;
}
function nearInter(){
  const p=G.p,cx=p.x+p.w/2,cy=p.y+p.h/2;let best=null,bd=1e9;
  for(const o of G.pr){if(!o.use||o.dead||o.held)continue;const dx=Math.abs(o.x+o.w/2-cx),dy=Math.abs(o.y+o.h/2-cy);
    if(dx<o.w/2+13&&dy<o.h/2+p.h/2+3&&dx<bd){bd=dx;best=o}}
  return best;
}
function dropHold(){const p=G.p,o=p.hold;if(!o)return;p.hold=null;o.held=false;o.x=p.x+p.w/2+p.face*8-o.w/2;o.y=p.y+(p.stand?14:2);o.vx=p.face*50;o.vy=-60;sfx('key')}
function updPlayer(dt){
  const p=G.p;
  if(p.dead){p.deadT+=dt;p.vx*=.92;phys(p,dt,1000);return}
  const ctl=!G.cine&&!G.dlg&&!G.noCtl;
  p.inv=Math.max(0,p.inv-dt);p.hurtT=Math.max(0,p.hurtT-dt);p.atk-=dt;p.barkCd-=dt;p.rollCd-=dt;p.comboT-=dt;p.drop=Math.max(0,p.drop-dt);p.actT-=dt;p.pumpT-=dt;p.biting-=dt;p.swing-=dt;p.mflash-=dt;p.coy-=dt;p.jb-=dt;p.flashT-=dt;
  if(p.actT<=0)p.act='';
  if(mouse.moved){G.usedMouse=true}
  const w=WP[p.wp],armed=p.wp>0,mxw=mouse.x+G.rx,myw=mouse.y+G.ry,pcx=p.x+p.w/2;
  let dir=0;
  if(ctl){if(kd('KeyA','ArrowLeft'))dir-=1;if(kd('KeyD','ArrowRight'))dir+=1}
  const run=kd('ShiftLeft','ShiftRight'),jumpP=ctl&&kp('Space','KeyW','ArrowUp'),jumpH=kd('Space','KeyW','ArrowUp'),down=ctl&&kd('KeyS','ArrowDown');
  if(ctl&&kp('KeyX')){p.tgl=!p.tgl;sfx('click')}
  const wantStand=p.tgl||!!G.forceStand;
  if(wantStand!==p.stand&&p.ground&&p.rollT<=0&&p.biting<=0){if(!setStance(p,wantStand)&&wantStand&&(p.stNote||0)<G.t-2){p.stNote=G.t;ftext(pcx,p.y-8,'ТЕСНО!','#ffd860')}}
  /* оружие */
  if(ctl){
    for(let i=0;i<6;i++)if(kp('Digit'+(i+1)))equip(i);
    if(kp('KeyQ')||mouse.wheel){let d=mouse.wheel?mouse.wheel:1,i=p.wp;for(let n=0;n<6;n++){i=(i+d+6)%6;if(INV.own[i]){equip(i);break}}}
  }
  /* направление / прицел */
  const aimMode=armed&&p.stand&&G.usedMouse&&ctl;
  if(aimMode&&Math.abs(mxw-pcx)>5)p.face=mxw>pcx?1:-1;else if(dir&&p.rollT<=0&&p.biting<=0)p.face=dir;
  if(p.stand&&armed){const gx=pcx+p.face*4,gy=p.y+p.h-21.5;let a=0;if(G.usedMouse)a=Math.atan2(myw-gy,(mxw-gx)*p.face);a=clamp(a,-1.5,1.5);p.aim=Math.round(a/(Math.PI/12))*(Math.PI/12)}else p.aim=0;
  /* движение */
  const liq=inLiq(p);let ms=p.stand?(run?100:64):(run?152:84);if(liq)ms*=.55;if(p.hurtT>.1)dir=0;
  if(p.rollT>0){p.rollT-=dt;p.vx=p.face*215;p.inv=Math.max(p.inv,.1);if(p.rollT<=0){p.rollCd=.75;p.hitSet=null}}
  else{
    const acc=p.ground?1000:480;
    if(dir){p.vx+=dir*acc*dt;if(Math.abs(p.vx)>ms)p.vx=lerp(p.vx,dir*ms,Math.min(1,dt*12))}
    else p.vx*=p.ground?Math.exp(-14*dt):Math.exp(-2*dt);
  }
  if(p.ground){p.coy=.1;p.fallV=0}
  if(jumpP)p.jb=.12;
  if(down&&jumpP&&p.ground&&tileAt(Math.floor(pcx/TS),Math.floor((p.y+p.h+1)/TS))===3){p.drop=.22;p.y+=2;p.jb=0;p.ground=false}
  if(p.jb>0&&p.coy>0&&p.rollT<=0&&ctl){p.vy=liq?-230:(p.stand?-300:-335);p.jb=0;p.coy=0;sfx('jump');dust(pcx,p.y+p.h,3);G.tut&&(G.tut.jumped=true)}
  if(!jumpH&&p.vy<-120&&!p.hurtT)p.vy=-120;
  p.push=true;const wasG=p.ground,pvy=p.vy;
  phys(p,dt,liq?500:1000,liq?200:720);
  if(!wasG&&p.ground&&pvy>200){sfx('land');dust(pcx,p.y+p.h,4);if(pvy>480)shake(2)}
  /* ходьба — анимация */
  const sp=Math.abs(p.vx);if(p.ground&&sp>10){p.anim+=dt*(sp/(p.stand?9:11));p.step+=dt*sp;if(p.step>26){p.step=0;sfx('step',.6)}}
  if(sp>20&&G.tut)G.tut.moved=(G.tut.moved||0)+sp*dt;
  if(sp>120&&G.tut)G.tut.ran=(G.tut.ran||0)+dt;
  /* жидкость, шипы, пропасть */
  if(liq){p.liqT-=dt;if(p.liqT<=0){p.liqT=.5;if(p.hp>8){p.inv=0;hurtPlayer(3,0,0,'g');p.inv=0}splash(p.x+p.w/2,p.y+p.h*.7)}}
  if(onSpikes(p)&&p.inv<=0&&p.rollT<=0){hurtPlayer(16,-p.face,-120);p.vy=-290}
  if(p.y>L.h*TS+20){if(godMode){p.x=G.cp?G.cp.x:G.spec.spawn.x;p.y=G.cp?G.cp.y:G.spec.spawn.y;p.vx=0;p.vy=0}else{p.hp=0;killPlayer()}}
  /* действия */
  if(ctl){
    if(kp('KeyF')&&p.barkCd<=0)bark(p);
    if(kp('KeyE')){const o=nearInter();if(o)o.use(p);else if(p.hold)dropHold();}
    if(kp('KeyG')&&p.hold)dropHold();
    if(INV.collar&&p.rollT<=0&&p.rollCd<=0&&p.ground&&(kp('KeyC','KeyL')||mouse.rclick)){if(setStance(p,false)){p.rollT=.4;p.hitSet=new Set();sfx('whoosh');dust(pcx,p.y+p.h,5)}}
    if(kp('KeyR')||(armed&&w.type==='gun'&&INV.mag[p.wp]<=0&&(mouse.clicked||kp('KeyJ'))))startReload(p);
    const fireP=mouse.clicked||kp('KeyJ'),fireH=mouse.down||kd('KeyJ');
    if(p.atk<=0&&p.rollT<=0&&p.hurtT<=0){
      if(p.wp===0||!p.stand){if(fireH)bite(p)}
      else if(w.type==='melee'){if(fireH)swing(p)}
      else if(w.type==='gun'){if(w.auto?fireH:fireP)shoot(p)}
      else if(w.type==='throw'){if(fireP)throwDyn(p)}
    }
  }
  /* перезарядка */
  if(p.rl>0){
    p.rl-=dt;const w2=WP[p.wp];
    if(p.rl<=0&&w2.mag){
      if(p.wp===1){if(INV.res.shell>0&&INV.mag[1]<w2.mag){INV.mag[1]++;INV.res.shell--;sfx('reload');p.rl=INV.mag[1]<w2.mag&&INV.res.shell>0?.36:0}}
      else{const n=Math.min(w2.mag-INV.mag[p.wp],INV.res[w2.ammo]);INV.mag[p.wp]+=n;INV.res[w2.ammo]-=n;sfx('reload')}
    }
  }
  /* укус: проверка попаданий */
  if(p.biting>0&&p.act==='bite'){
    const bx={x:p.face>0?p.x+p.w-4:p.x-16,y:p.y+(p.stand?4:0),w:20,h:p.stand?14:12};
    for(const e of G.en){if(e.dead||p.hitSet.has(e))continue;if(ovl(bx,e)){p.hitSet.add(e);const big=p.combo>=3;
      if(hurtEnemy(e,big?15:9,p.face,-.2,{kb:big?170:90,src:'bite',gibs:big?2:0}))addStain(4,true);else addStain(2,true);
      hitstop(big?.07:.04);shake(big?4:2);sfx('bite');ftext(e.x+e.w/2,e.y-6,big?'КРОВЬ!':'','#ff4040')}}
    hitProps(bx,9,'bite',p);
  }
  if(p.swing>0){
    const prog=1-p.swing/.28,bx={x:p.face>0?p.x+p.w-2:p.x-30,y:p.y-2,w:32,h:p.h+4};
    if(prog>.2&&prog<.85){for(const e of G.en){if(e.dead||p.hitSet.has(e))continue;if(ovl(bx,e)){p.hitSet.add(e);hurtEnemy(e,26,p.face,-.3,{kb:260,src:'melee',gibs:1});addStain(5,true);hitstop(.08);shake(5);sfx('hit')}}
      hitProps(bx,26,'melee',p);breakTilesIn(bx,26)}
  }
  if(p.rollT>0){const bx={x:p.x-2,y:p.y-2,w:p.w+4,h:p.h+4};for(const e of G.en){if(e.dead||p.hitSet.has(e))continue;if(ovl(bx,e)){p.hitSet.add(e);hurtEnemy(e,18,p.face,-.5,{kb:240,src:'roll'});addStain(3,true);hitstop(.05);shake(3);sfx('hit')}}hitProps(bx,6,'roll',p)}
  if(p.hold)p.hold.held=true;
}
function splash(x,y){sfx('splash',.5);for(let i=0;i<5;i++)addPart({type:'blood',x,y,vx:rr(-40,40),vy:rr(-110,-30),g:500,life:.7,c:'#7ac04a',s:1,dead:1})}
function bark(p){
  p.barkCd=2.2;p.act='bark';p.actT=.38;G.tut&&(G.tut.barked=true);
  sfx('bark');const cx=p.x+p.w/2,cy=p.y+p.h/2;addPart({type:'ring',x:cx+p.face*10,y:cy-2,vx:0,vy:0,g:0,life:.45,max:.45,r:64,c:'#fff',s:1});shake(2);
  for(const e of G.en){if(e.dead||e.boss)continue;const d=Math.hypot(e.x+e.w/2-cx,e.y+e.h/2-cy);if(d<75){e.stun=Math.max(e.stun||0,.7);e.vx=sgn(e.x-p.x)*130;e.vy=-60;if(e.d.small||e.d.fearful)e.fear=2.2}}
  G.barkT=G.t;
}
function bite(p){
  const w=WP[0];p.atk=p.comboT>0&&p.combo>=2?.42:.3;p.combo=p.comboT>0?p.combo%3+1:1;p.comboT=.6;p.act='bite';p.actT=.2;p.biting=.14;p.hitSet=new Set();
  p.vx+=p.face*(p.combo>=3?150:70);sfx('bite');sfx('growl',.3);
}
function swing(p){p.atk=.5;p.swing=.28;p.hitSet=new Set();p.act='swing';p.actT=.28;sfx('whoosh');p.vx+=p.face*40}
function startReload(p){const w=WP[p.wp];if(w.type!=='gun'||p.rl>0)return;if(INV.mag[p.wp]>=w.mag||INV.res[w.ammo]<=0)return;p.rl=p.wp===1?.3:(p.wp===4?1.5:1.25);if(p.wp!==1)sfx('click')}
function muzzle(p){const w=WP[p.wp],a=p.aim,len=w.len;return{x:p.x+p.w/2+p.face*(4+Math.cos(a)*len),y:p.y+p.h-21.5+Math.sin(a)*len}}
function aimDir(p){const m=muzzle(p),mx=mouse.x+G.rx,my=mouse.y+G.ry;let a=Math.atan2(my-m.y,mx-m.x);const base=p.face>0?p.aim:Math.PI-p.aim;
  if(!G.usedMouse||Math.abs(Math.atan2(Math.sin(a-base),Math.cos(a-base)))>.5)a=base;return a}
function shoot(p){
  const w=WP[p.wp];
  if(INV.mag[p.wp]<=0){sfx('click');p.atk=.3;if(INV.res[w.ammo]>0)startReload(p);return}
  if(p.rl>0&&p.wp!==1)return;p.rl=0;
  INV.mag[p.wp]--;p.atk=w.cd;const m=muzzle(p),a=aimDir(p);p.mflash=.06;
  if(p.wp===1){
    for(let i=0;i<8;i++){const aa=a+rr(-.13,.13),sp=rr(480,560);G.pj.push({k:'pellet',from:'p',x:m.x,y:m.y,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,life:.36,dmg:5.2,t0:G.t,sx:m.x,sy:m.y})}
    sfx('shot');shake(5);p.vx-=Math.cos(a)*90;smoke(m.x,m.y,5);spark(m.x,m.y,6,'#ffd060',220);
    p.pumpT=.5;G.pendingPump=.32;
  }else if(p.wp===3){G.pj.push({k:'bullet',from:'p',x:m.x,y:m.y,vx:Math.cos(a)*760,vy:Math.sin(a)*760,life:.5,dmg:24,sx:m.x,sy:m.y});sfx('pistol');shake(3);p.vx-=Math.cos(a)*50;smoke(m.x,m.y,2);spark(m.x,m.y,3,'#ffd060');ejectShell(p,.1)}
  else if(p.wp===4){const aa=a+rr(-.055,.055);G.pj.push({k:'bullet',from:'p',x:m.x,y:m.y,vx:Math.cos(aa)*720,vy:Math.sin(aa)*720,life:.5,dmg:6.5,sx:m.x,sy:m.y});sfx('smg',.7);shake(1.5);spark(m.x,m.y,2,'#ffd060');ejectShell(p,0)}
  if(INV.mag[p.wp]<=0&&INV.res[w.ammo]>0&&p.wp!==1)p.rlAuto=.35;
}
function ejectShell(p,dl){const c=p.x+p.w/2;addPart({type:'shell',x:c+p.face*3,y:p.y+p.h-20,vx:-p.face*rr(30,70),vy:rr(-120,-60),g:700,life:7,c:'#b02020',s:2})}
function throwDyn(p){
  if(INV.res.dyn<=0){sfx('click');p.atk=.3;return}
  INV.res.dyn--;p.atk=.7;const m={x:p.x+p.w/2+p.face*8,y:p.y+4},a=aimDir(p),sp=300;
  G.bombs.push({x:m.x-3,y:m.y-3,w:6,h:6,vx:Math.cos(a)*sp+p.vx*.3,vy:Math.sin(a)*sp-60,fuse:1.7,vy2:0,from:'p'});sfx('whoosh');
}
/* ===================== ПРЕДМЕТЫ И ПРОПЫ ===================== */
let PID=0;
function mkProp(t,x,y,o){
  o=o||{};const e={kind:'prop',t,x,y,w:16,h:16,vx:0,vy:0,id:++PID};
  switch(t){
    case'crate':Object.assign(e,{hp:18,indestructible:!!o.indestructible,solid:true,pushable:true,pf:.45,loot:o.loot===undefined?.3:o.loot});break;
    case'barrel':Object.assign(e,{w:14,h:20,hp:12,solid:true,pushable:true,pf:.3,expl:true});break;
    case'door':Object.assign(e,{solid:true,h:(o.h||3)*16,sig:o.sig,keyid:o.keyid,open:false,openT:0,needStand:o.needStand,locked:!!o.keyid,label:o.label});break;
    case'gate':Object.assign(e,{solid:true,h:(o.h||3)*16,sig:o.sig,openT:0});break;
    case'lever':Object.assign(e,{sig:o.sig,on:false,timed:o.timed,needStand:true,h:16});break;
    case'plate':Object.assign(e,{h:6,sig:o.sig,on:false});break;
    case'cp':Object.assign(e,{w:18,h:12,on:false});break;
    case'exit':Object.assign(e,{w:26,h:34,locked:!!o.locked});break;
    case'safe':Object.assign(e,{w:30,h:30,open:false,needStand:true});break;
    case'pickup':Object.assign(e,{w:14,h:12,type:o.type,bob:Math.random()*6,vy:0,phys:!!o.phys,vx:o.vx||0});if(o.phys){e.vy=o.vy||-120}break;
    case'keys':Object.assign(e,{w:12,h:12,kid:o.kid||'tut',held:false,item:true});break;
    case'key':Object.assign(e,{w:10,h:10,kid:o.kid,col:o.col||[80,200,90],held:false,item:true});break;
    case'note':Object.assign(e,{w:12,h:14,text:o.text,title:o.title});break;
    case'sign':Object.assign(e,{w:16,h:16,text:o.text});break;
    case'trig':Object.assign(e,{w:o.w,h:o.h,fn:o.fn,args:o.args||{},done:false});break;
  }
  e.start={x,y};setupUse(e,o);return e;
}
function setupUse(e,o){
  const needS=p=>!p.stand;
  if(e.t==='lever'){e.label=p=>needS(p)?'ВСТАНЬ НА ЗАДНИЕ ЛАПЫ (X)':'E — ДЁРНУТЬ РЫЧАГ';e.use=p=>{if(needS(p)){ftext(e.x+8,e.y-6,'НУЖНО ВСТАТЬ!','#ffd860');return}
    e.on=!e.on;sfx('lever');if(e.timed){G.sig[e.sig]=e.timed;e.on=true}else G.sig[e.sig]=e.on?1e9:0;ftext(e.x+8,e.y-8,e.timed?'ДВЕРЬ ОТКРЫТА НА '+e.timed+' С':e.on?'ЩЁЛК!':'ЩЁЛК!','#fff')}}
  if(e.t==='door'&&e.keyid){e.label=p=>{if(e.needStand&&!p.stand)return'ВСТАНЬ НА ЗАДНИЕ ЛАПЫ (X)';const h=p.hold;return h&&h.kid===e.keyid?'E — ОТКРЫТЬ КЛЮЧОМ':(e.label0||'ЗАПЕРТО. НУЖЕН КЛЮЧ')};
    e.label0=o.label0;e.use=p=>{const h=p.hold;if(e.needStand&&!p.stand){ftext(e.x+8,e.y-6,'ВСТАНЬ НА ЗАДНИЕ ЛАПЫ!','#ffd860');return}
      if(h&&h.kid===e.keyid){e.open=true;e.use=null;if(e.keyid!=='tut'){p.hold=null;h.dead=true}sfx('key');sfx('door');ftext(e.x+8,e.y-8,'ОТКРЫТО!','#8f8');G.tut&&(G.tut.doorOpen=true)}else{sfx('click');ftext(e.x+8,e.y-6,'ЗАПЕРТО','#f88')}}}
  if(e.t==='keys'||e.t==='key'){e.label=p=>p.hold===e?'':'E — ВЗЯТЬ В ЗУБЫ';e.use=p=>{if(p.hold===e)return;if(p.hold)dropHold();p.hold=e;e.held=true;sfx('key');G.tut&&(G.tut.gotKeys=true)}}
  if(e.t==='safe'){e.label=p=>{if(e.open)return'E — ВЗЯТЬ ДРОБОВИК';if(!p.stand)return'ВСТАНЬ НА ЗАДНИЕ ЛАПЫ (X)';return p.hold&&p.hold.kid==='tut'?'E — ОТКРЫТЬ СЕЙФ КЛЮЧАМИ':'СЕЙФ ЗАПЕРТ. НУЖНЫ КЛЮЧИ'};
    e.use=p=>{if(e.open){if(G.tut)tutGetGun();return}if(!p.stand){ftext(e.x+15,e.y-6,'ВСТАНЬ!','#ffd860');return}
      if(p.hold&&p.hold.kid==='tut'){e.open=true;sfx('key');sfx('door');ftext(e.x+15,e.y-8,'СЕЙФ ОТКРЫТ!','#8f8');G.tut.safeOpen=true}else{sfx('click');ftext(e.x+15,e.y-6,'НУЖНЫ КЛЮЧИ','#f88')}}}
  if(e.t==='exit'){e.label=p=>e.locked?'ВЫХОД ЗАБЛОКИРОВАН':'E — ВЫЙТИ';e.use=p=>{if(e.locked){sfx('click');ftext(e.x+13,e.y-6,'ЗАБЛОКИРОВАНО','#f88');return}finishLevel()}}
  if(e.t==='note'){e.label=()=>'E — ПРОЧИТАТЬ';e.use=p=>{sfx('pickup');say([{n:e.title||'ЗАПИСКА',t:e.text,c:'#e8d8a0'}]);}}
}
function dropLoot(x,y,r){
  const q=Math.random();let type=null;
  if(q<.3)type='hp';else if(q<.5)type=INV.own[1]?'shell':null;else if(q<.62)type=(INV.own[3]||INV.own[4])?'bullet':null;else if(q<.66)type='hp2';
  if(type)G.pr.push(mkProp('pickup',x-7,y-8,{type,phys:true,vx:rr(-40,40),vy:-120}));
}
function hurtProp(o,dmg,src){
  if(o.dead||o.hp===undefined||o.indestructible)return;o.hp-=dmg;
  if(o.t==='crate'){sfx('crate',.6);for(let i=0;i<3;i++)addPart({type:'gib',x:o.x+8,y:o.y+8,vx:rr(-60,60),vy:rr(-100,-20),g:500,life:2,c:'#8a5a2a',s:2,bc:'n'})}
  if(o.hp<=0){
    o.dead=true;
    if(o.expl){explode(o.x+o.w/2,o.y+o.h/2,58,60,true)}
    else{sfx('crate');for(let i=0;i<10;i++)addPart({type:'gib',x:o.x+8,y:o.y+8,vx:rr(-90,90),vy:rr(-150,-30),g:520,life:3,c:pick(['#8a5a2a','#a06a30','#5a3a1a']),s:ri(2,3),bc:'n'});if(Math.random()<o.loot)dropLoot(o.x+8,o.y+8)}
  }
}
function hitProps(box,dmg,src){for(const o of G.pr){if(o.hp===undefined||o.dead||!ovl(box,o))continue;if(o.__h===G.t)continue;o.__h=G.t;hurtProp(o,dmg,src)}}
function breakTilesIn(b,dmg){const x0=Math.floor(b.x/TS),x1=Math.floor((b.x+b.w)/TS),y0=Math.floor(b.y/TS),y1=Math.floor((b.y+b.h)/TS);for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)hitTile(tx,ty,dmg)}
function hitTile(tx,ty,dmg){
  if(tileAt(tx,ty)!==7)return;L.thp=L.thp||{};const k=ty*L.w+tx;L.thp[k]=(L.thp[k]||0)+dmg;
  if(L.thp[k]>=20){breakTile(tx,ty)}else{sfx('hit',.4);spark(tx*TS+8,ty*TS+8,3,'#c8b890')}
}
function breakTile(tx,ty){
  setTile(tx,ty,0);sfx('crate');shake(3);
  for(let i=0;i<9;i++)addPart({type:'gib',x:tx*TS+8,y:ty*TS+8,vx:rr(-100,100),vy:rr(-130,-20),g:520,life:3,c:pick(['#8a8a90','#6a6a72','#a08070']),s:ri(2,3),bc:'n'});
  dust(tx*TS+8,ty*TS+12,6);G.secretT=G.t;
  const sv=L.spec.sec&&L.spec.sec[tx+','+ty];
  if(sv!==undefined&&!G.secFound[sv]){G.secFound[sv]=1;G.stats.secrets++;ftext(tx*TS+8,ty*TS-8,'ТАЙНИК!','#ffd860');sfx('win',.5)}
}
function explode(x,y,r,dmg,fromP){
  sfx('boom');shake(9);hitstop(.07);G.flash=.15;
  addPart({type:'ring',x,y,vx:0,vy:0,g:0,life:.4,max:.4,r:r,c:'#ffd070',s:1});
  for(let i=0;i<26;i++){const a=rr(0,6.28),s=rr(30,200);addPart({type:'fire',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,g:0,life:rr(.25,.6),max:.6,s:ri(2,4)})}
  smoke(x,y,14,'70,70,76');spark(x,y,22,'#ffb040',260);
  G.fl.push({x,y,r:r*2.2,i:1.6,t:.35,m:.35});
  for(const e of G.en){if(e.dead)continue;const d=Math.hypot(e.x+e.w/2-x,e.y+e.h/2-y);if(d<r){const k=1-d/r*.55;hurtEnemy(e,dmg*k,sgn(e.x+e.w/2-x),-.8,{kb:260,src:'expl',gibs:3})}}
  const p=G.p,d=Math.hypot(p.x+p.w/2-x,p.y+p.h/2-y);if(d<r&&!p.dead){if(!p.inv||true){const dd=fromP?dmg*.35:dmg*.8;hurtPlayerExpl(dd*(1-d/r*.5),sgn(p.x-x))}}
  for(const o of G.pr){if(o.hp===undefined||o.dead)continue;const d2=Math.hypot(o.x+o.w/2-x,o.y+o.h/2-y);if(d2<r)hurtProp(o,60,'expl')}
  const x0=Math.floor((x-r)/TS),x1=Math.floor((x+r)/TS),y0=Math.floor((y-r)/TS),y1=Math.floor((y+r)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(tileAt(tx,ty)===7&&Math.hypot(tx*TS+8-x,ty*TS+8-y)<r)breakTile(tx,ty);
  for(let i=0;i<12;i++)splat(x+ri(-r,r),y+ri(-r/2,r/2),'n',0);
}
function hurtPlayerExpl(d,k){const p=G.p;if(p.dead)return;p.inv=0;hurtPlayer(Math.max(5,d),k,-150);}
function pickupFx(o){sfx('pickup');addPart({type:'ring',x:o.x+7,y:o.y+6,vx:0,vy:0,g:0,life:.3,max:.3,r:10,c:'#fff',s:1})}
function givePickup(o,p){
  const t=o.type;
  if(t==='hp'){if(p.hp>=INV.maxhp)return false;p.hp=Math.min(INV.maxhp,p.hp+25);ftext(o.x,o.y-6,'+25 ЗДОРОВЬЕ','#6f6')}
  else if(t==='hp2'){if(p.hp>=INV.maxhp)return false;p.hp=Math.min(INV.maxhp,p.hp+60);ftext(o.x,o.y-6,'+60 ЗДОРОВЬЕ','#6f6')}
  else if(t==='shell'){INV.res.shell+=6;ftext(o.x,o.y-6,'+6 ПАТРОНОВ','#fc6')}
  else if(t==='bullet'){INV.res.bullet+=14;ftext(o.x,o.y-6,'+14 ПУЛЬ','#fc6')}
  else if(t==='dyn'){INV.res.dyn+=2;ftext(o.x,o.y-6,'+2 ДИНАМИТА','#fc6')}
  else if(t==='gbone'){INV.maxhp+=10;p.hp=INV.maxhp;ftext(o.x,o.y-6,'ЗОЛОТАЯ КОСТЬ! +10 МАКС. ЗДОРОВЬЯ','#ffd860');banner('ЗОЛОТАЯ КОСТЬ','МАКС. ЗДОРОВЬЕ +10')}
  else if(t==='collar'){INV.collar=true;sfx('win');banner('ОШЕЙНИК ЧИХУАХУА','КЛАВИША C / ПКМ — ПЕРЕКАТ: УКЛОНЕНИЕ И УРОН');G.stats.collar=1}
  else if(t.slice(0,2)==='wp'){grantWeapon(+t.slice(2))}
  pickupFx(o);return true;
}
function updProps(dt){
  const p=G.p;
  for(const k in G.sig){if(G.sig[k]>0&&G.sig[k]<1e8){G.sig[k]-=dt;if(G.sig[k]<=0){G.sig[k]=0;sfx('door')}}}
  G.solids=G.pr.filter(o=>o.solid&&!o.dead&&!o.held&&!((o.t==='door'||o.t==='gate')&&doorOpen(o)));
  for(const o of G.pr){
    if(o.dead)continue;
    if(o.t==='crate'||o.t==='barrel'){o.vx=0;o.push=false;phys(o,dt,1000)}
    else if(o.item){if(!o.held){phys(o,dt,900);if(o.ground)o.vx*=.8;if(o.y>L.h*TS)o.dead=true}else{o.x=p.x+p.w/2+p.face*(p.stand?9:11)-o.w/2;o.y=p.y+(p.stand?15:3)}}
    else if(o.t==='pickup'){o.bob+=dt*4;if(o.phys){phys(o,dt,800);if(o.ground){o.vx*=.7;if(Math.abs(o.vx)<4)o.phys=false}}
      if(!p.dead&&ovl(p,{x:o.x-3,y:o.y-3,w:o.w+6,h:o.h+6})&&givePickup(o,p))o.dead=true}
    else if(o.t==='plate'){const was=o.on;let on=!p.dead&&p.ground&&ovl(p,{x:o.x,y:o.y-2,w:o.w,h:o.h+2});
      if(!on)for(const c of G.pr)if(c.pushable&&!c.dead&&ovl(c,{x:o.x,y:o.y-3,w:o.w,h:o.h+3})){on=true;break}
      o.on=on;if(o.on!==was){sfx('click');G.sig[o.sig]=on?1e9:0;if(on)sfx('door')}}
    else if(o.t==='cp'){if(!o.on&&!p.dead&&Math.abs(o.x+9-(p.x+p.w/2))<22&&Math.abs(o.y-(p.y+p.h))<24){activateCP(o)}}
    else if(o.t==='trig'){if(!o.done&&!p.dead&&ovl(p,o)){o.done=true;if(TRG[o.fn])TRG[o.fn](o)}}
    else if(o.t==='door'||o.t==='gate'){const open=doorOpen(o);if(open&&o.openT<1){o.openT=Math.min(1,o.openT+dt*2.2)}else if(!open&&o.openT>0){o.openT=Math.max(0,o.openT-dt*3)}
      if(o.wasOpen!==open&&o.wasOpen!==undefined)sfx(o.t==='gate'?'chain':'door',.7);o.wasOpen=open}
  }
  G.pr=G.pr.filter(o=>!o.dead);
  for(let i=G.fl.length-1;i>=0;i--){G.fl[i].t-=dt;if(G.fl[i].t<=0)G.fl.splice(i,1)}
}
function doorOpen(o){if(o.t==='gate')return !(G.sig[o.sig]>0);return o.open||G.sig[o.sig]>0}
function activateCP(o){
  o.on=true;sfx('win',.5);G.cp={x:o.x+1,y:o.y,inv:JSON.parse(JSON.stringify(INV)),hp:Math.max(G.p.hp,Math.floor(INV.maxhp*.6))};G.p.hp=Math.min(INV.maxhp,G.p.hp+30);
  ftext(o.x+9,o.y-10,'КОНТРОЛЬНАЯ ТОЧКА','#6cf');banner('КОНТРОЛЬНАЯ ТОЧКА','МИСКА БОССКА');for(let i=0;i<10;i++)addPart({type:'spark',x:o.x+9,y:o.y+4,vx:rr(-40,40),vy:rr(-120,-40),g:200,life:.7,c:'#8fe0ff',s:1});
}
/* ===================== СНАРЯДЫ ===================== */
function updProj(dt){
  const P=G.p;
  for(let i=G.pj.length-1;i>=0;i--){
    const b=G.pj[i];if(b.delay>0)continue;b.life-=dt;if(b.life<=0){G.pj.splice(i,1);continue}
    b.vy+=(b.g||0)*dt;const nx=b.x+b.vx*dt,ny=b.y+b.vy*dt;
    if(b.from==='p'){
      const h=ray(b.x,b.y,nx,ny),steps=Math.max(1,Math.ceil(Math.hypot(nx-b.x,ny-b.y)/4)),maxS=h?Math.max(1,Math.ceil(Math.hypot(h.x-b.x,h.y-b.y)/4)):steps;
      let tgt=null,hx=0,hy=0;
      outer:for(let s=1;s<=maxS;s++){const t=s/steps,qx=b.x+(nx-b.x)*t,qy=b.y+(ny-b.y)*t;
        for(const e of G.en){if(e.dead||e.immune)continue;if(qx>e.x&&qx<e.x+e.w&&qy>e.y&&qy<e.y+e.h){tgt=e;hx=qx;hy=qy;break outer}}
        for(const o of G.pr){if(o.hp===undefined||o.dead)continue;if(qx>o.x&&qx<o.x+o.w&&qy>o.y&&qy<o.y+o.h){tgt=o;hx=qx;hy=qy;break outer}}}
      if(tgt){let dmg=b.dmg;if(b.k==='pellet'){const tr=Math.hypot(hx-b.sx,hy-b.sy);dmg*=clamp(1.25-tr/230,.3,1)}
        if(tgt.kind==='prop')hurtProp(tgt,dmg,'shot');else{hurtEnemy(tgt,dmg,sgn(b.vx),b.vy/Math.abs(b.vx||1)*.5,{kb:b.k==='pellet'?60:90,src:'shot',gibs:b.k==='pellet'&&Math.hypot(hx-b.sx,hy-b.sy)<46?1:0,hx,hy})}
        spark(hx,hy,2,'#fff',90);G.pj.splice(i,1);continue}
      if(h){hitTile(Math.floor(h.bx/TS),Math.floor(h.by/TS),b.dmg);spark(h.x,h.y,4,'#ffd8a0',140);if(Math.random()<.5)dust(h.x,h.y,1);G.pj.splice(i,1);continue}
      b.x=nx;b.y=ny;
    }else{
      b.x=nx;b.y=ny;
      if(b.k==='wave'){b.y=groundBelow(b.x,b.y-4)-b.h/2;if(solidPx(b.x+sgn(b.vx)*6,b.y))b.life=0}
      else if(solidPx(b.x,b.y)&&!b.ghost){if(b.k==='trash'||b.k==='rock'){sfx('crate',.5);for(let q=0;q<5;q++)addPart({type:'gib',x:b.x,y:b.y,vx:rr(-60,60),vy:rr(-100,-20),g:500,life:1.5,c:pick(['#7a7a80','#5a8a50','#aa6a40']),s:2,bc:'n'});dust(b.x,b.y,3);if(b.onLand)b.onLand(b)}
        else if(b.k==='spit'){splash(b.x,b.y)}
        G.pj.splice(i,1);continue}
      const bb={x:b.x-b.w/2,y:b.y-b.h/2,w:b.w,h:b.h};
      if(!P.dead&&!b.hitP&&ovl(P,bb)){if(hurtPlayer(b.dmg,sgn(b.vx||1),-60,b.bc)){if(!b.pierce){G.pj.splice(i,1);continue}b.hitP=true}}
    }
  }
  for(let i=G.bombs.length-1;i>=0;i--){
    const b=G.bombs[i];b.fuse-=dt;const ovx=b.vx,ovy=b.vy;phys(b,dt,720);if(b.ground){b.vy=-ovy*.35;b.vx=ovx*.55;if(Math.abs(b.vy)<30)b.vy=0}if(b.wall)b.vx=-ovx*.5;
    if(Math.random()<.5)addPart({type:'spark',x:b.x+3,y:b.y,vx:rr(-20,20),vy:rr(-60,-20),g:100,life:.2,c:'#ffb030',s:1});
    let boom=b.fuse<=0;
    if(!boom)for(const e of G.en)if(!e.dead&&ovl(b,e)&&Math.abs(b.vx)+Math.abs(b.vy)>150){boom=true;break}
    if(boom){G.bombs.splice(i,1);explode(b.x+3,b.y+3,56,75,true)}
  }
}
function drawProjs(g){
  for(const b of G.pj){if(b.delay>0)continue;const x=Math.round(b.x),y=Math.round(b.y);
    if(b.k==='pellet'){g.fillStyle='#ffe8a0';g.fillRect(x,y,2,1);g.fillStyle='rgba(255,200,100,.5)';g.fillRect(Math.round(x-b.vx*.012),Math.round(y-b.vy*.012),2,1)}
    else if(b.k==='bullet'){g.fillStyle='#fff6c0';g.fillRect(x,y,2,2);g.fillStyle='rgba(255,210,120,.55)';for(let k=1;k<4;k++)g.fillRect(Math.round(x-b.vx*.007*k),Math.round(y-b.vy*.007*k),1,1)}
    else if(b.k==='trash'){dspr(g,prop('trash',b.sp||0),x,y+5,false)}
    else if(b.k==='rock'){dspr(g,prop('brick'),x,y+3,false)}
    else if(b.k==='spit'){dspr(g,prop('spit'),x,y+3,false)}
    else if(b.k==='wave'){const d=sgn(b.vx);g.fillStyle='#e8d8b0';for(let k=0;k<8;k++){g.fillRect(x-d*k*2,Math.round(y+b.h/2-1-k*.7+Math.sin(G.t*30+k)*.5),2,1+(k<3?1:0))}g.fillStyle='rgba(255,255,255,.6)';g.fillRect(x,y-4,2,6)}
    else if(b.k==='sonic'){const d=sgn(b.vx);g.fillStyle=b.c||'#ffffff';for(let r=0;r<3;r++)for(let a=-6;a<=6;a++){const aa=a/6*.9;g.fillRect(Math.round(x+Math.cos(aa)*(4+r*4)*d),Math.round(y+Math.sin(aa)*(4+r*4)),1,1)}}
    else if(b.k==='slash'){g.fillStyle='#ffffff';for(let a=-5;a<=5;a++)g.fillRect(Math.round(x+a*b.vx/Math.abs(b.vx)*.8),Math.round(y+a*a*.2-3),2,1)}
    else{g.fillStyle=b.c||'#fff';g.fillRect(x-1,y-1,3,3)}}
  for(const b of G.bombs){dspr(g,prop('dyn'),b.x+3,b.y+9,false);}
}
/* ===================== ОТРИСОВКА СУЩНОСТЕЙ ===================== */
const SCR=document.createElement('canvas');SCR.width=80;SCR.height=80;const SCG=SCR.getContext('2d');
function drawBloodied(g,spr,x,y,fl,stains,fx){
  if(!stains.length||fx){dspr(g,spr,x,y,fl,fx);return}
  SCG.clearRect(0,0,80,80);SCG.globalCompositeOperation='source-over';SCG.drawImage(spr,0,0);SCG.globalCompositeOperation='source-atop';
  for(const s of stains){SCG.fillStyle=s.c;SCG.fillRect(Math.floor(s.u*spr.width),Math.floor(s.v*spr.height),s.s,s.s)}
  SCG.globalCompositeOperation='source-over';SCR.ax=spr.ax;SCR.ay=spr.ay;dspr(g,SCR,x,y,fl,false);
}
function drawPlayer(g){
  const p=G.p,cx=p.x+p.w/2,by=p.y+p.h;let spr,fl=p.face<0;
  const spd=Math.abs(p.vx),mv=p.ground&&spd>12,fr=Math.floor(p.anim)%8;
  if(p.dead){spr=dogS({mode:'q',f:0,act:'hurt',collar:INV.collar});drawBloodied(g,spr,cx,by,fl,p.st);return}
  if(p.rollT>0){spr=dogRoll(Math.floor(G.t*22)%8);dspr(g,spr,cx,by-1,fl);return}
  const o={f:fr,mv,run:spd>(p.stand?78:112),air:p.ground?'':(p.vy<0?'up':'down'),act:p.actT>0?p.act:'',hold:p.hold?'keys':null,collar:INV.collar,mode:p.stand?'b':'q',backGun:!p.stand?p.wp:0,sw:p.hold?Math.round(Math.sin(G.t*9+spd*.05)*2):0};
  if(p.stand){o.gun=p.wp>0&&WP[p.wp].type!=='bite'?p.wp:0;o.a=p.aim;o.open=p.act==='bark';
    if(p.wp===2&&p.swing>0){o.a=lerp(-1.9,.9,1-p.swing/.28)}
    if(p.wp===1&&p.pumpT>0)o.pump=Math.round(Math.sin(clamp(p.pumpT/.5,0,1)*3.14)*3);
    if(p.wp===5)o.gun=5;
    o.a=Math.round(o.a*20)/20}
  spr=dogS(o);
  if(p.inv>0&&Math.floor(G.t*20)%2===0&&p.hurtT<=0){g.globalAlpha=.55}
  drawBloodied(g,spr,cx,by,fl,p.st,p.flashT>0);g.globalAlpha=1;
  if(p.mflash>0&&p.stand&&p.wp>0){const m=muzzle(p),a=p.face>0?p.aim:Math.PI-p.aim;g.fillStyle='#fff6c0';const L2=p.wp===1?9:5;for(let k=0;k<L2;k++){const wd=Math.max(0,(L2-k)/L2*(p.wp===1?3:1.5));g.fillRect(Math.round(m.x+Math.cos(a)*k),Math.round(m.y+Math.sin(a)*k-wd/2),1,Math.max(1,Math.round(wd)))}g.fillStyle='#ffa030';g.fillRect(Math.round(m.x+Math.cos(a)*(L2+1)),Math.round(m.y+Math.sin(a)*(L2+1)),2,2)}
}
function drawProp(g,o){
  const x=Math.round(o.x),y=Math.round(o.y);
  switch(o.t){
    case'crate':dspr(g,prop('crate'),x+8,y+16,false);break;
    case'barrel':dspr(g,prop('barrel'),x+7,y+20,false);break;
    case'door':case'gate':{const h=o.h/16;if(o.openT>=1)break;const off=Math.round(o.openT*o.h);g.save();g.beginPath();g.rect(x,y,16,o.h);g.clip();dspr(g,prop(o.t==='gate'?'gate':(o.locked||o.keyid)?'lockdoor':'door',h),x+8,y+o.h-off,false);g.restore();
      if(o.t==='door'&&o.keyid&&o.openT<.5){const k=Math.floor(G.t*2)%2;g.fillStyle=k?'#e03030':'#701010';g.fillRect(x+13,y+Math.round(o.h/2)-5,2,2)}break}
    case'lever':dspr(g,prop('lever',o.on),x+8,y+16,false);break;
    case'plate':dspr(g,prop('plate',o.on),x+8,y+6,false);break;
    case'cp':dspr(g,prop('cp',o.on),x+9,y+12,false);if(o.on)addLight(x+9,y+4,34,.5);break;
    case'exit':dspr(g,prop('exit'),x+13,y+34,false);addLight(x+13,y+14,56,.7);if(o.locked){g.fillStyle='#d03030';g.fillRect(x+8,y+14,10,3)}break;
    case'safe':dspr(g,prop('safe',o.open),x+15,y+30,false);if(o.open){addLight(x+15,y+14,40,.6);if(!o.taken)dspr(g,prop('wpn',1),x+15,y+25,false)}break;
    case'pickup':{const by2=Math.round(Math.sin(o.bob)*2);const t=o.type;const spr=t==='hp'?prop('bone'):t==='hp2'?prop('steak'):t==='shell'?prop('shells'):t==='bullet'?prop('bullets'):t==='dyn'?prop('dyn'):t==='gbone'?prop('gbone'):t==='collar'?prop('collar'):prop('wpn',+t.slice(2));
      dspr(g,spr,x+7,y+12+(o.phys?0:by2),false);addLight(x+7,y+6,24,.35);if(!o.phys&&Math.floor(G.t*3)%4===0)g.fillStyle='#fff',g.fillRect(x+3+Math.floor(hash(x,G.t|0)*10),y+Math.floor(hash(y,G.t|0)*8),1,1);break}
    case'keys':if(!o.held){dspr(g,prop('keys'),x+6,y+14,false);addLight(x+6,y+6,22,.3)}break;
    case'key':if(!o.held)dspr(g,prop('keyc',o.col),x+5,y+12,false);break;
    case'note':dspr(g,prop('note'),x+6,y+14+Math.round(Math.sin(G.t*3+o.id)*1),false);break;
    case'sign':break;
  }
}
function drawEnts(g){
  G.lights=[];
  const cx=G.rx,cy=G.ry;
  for(const l of L.lights)if(l.x>cx-100&&l.x<cx+W+100&&l.y>cy-100&&l.y<cy+H+100)addLight(l.x,l.y,l.r,l.i*(l.fl?(.85+.15*Math.sin(G.t*13+l.x)):1));
  for(const f of G.fl)addLight(f.x,f.y,f.r,f.i*f.t/f.m);
  for(const o of G.pr)if(o.t!=='crate'&&o.t!=='barrel'&&!o.item&&o.t!=='pickup')drawProp(g,o);
  for(const o of G.pr)if(o.t==='crate'||o.t==='barrel'||o.item||o.t==='pickup')drawProp(g,o);
  for(const e of G.en)if(e.boss&&!e.dead)drawBossWarning(g,e);
  for(const e of G.en)drawEnemy(g,e);
  drawProjs(g);
  drawPlayer(g);
  const p=G.p;if(p.hold&&p.hold.held&&!p.stand){/* ключи уже нарисованы в пасти */}
  addLight(p.x+p.w/2,p.y+p.h/2,p.mflash>0?150:78,p.mflash>0?1.3:.62);
  if(G.inter&&!G.dlg&&!G.cine){const o=G.inter,lb=o.label?o.label(p):'';if(lb){const w=tw(lb)+8,x=Math.round(o.x+o.w/2-w/2),y=Math.round(o.y-16);g.fillStyle='rgba(8,6,12,.85)';g.fillRect(x,y,w,12);g.fillStyle='#ffd860';g.fillRect(x,y,w,1);txt(lb,x+4,y+3,'#ffe9a0',1,'l',false)}}
}
/* ===================== УСИЛИТЕЛИ ПРИ СТАРТЕ ===================== */
const TRG={};

/* ===================== ВРАГИ ===================== */
const EN={
  rat:{n:'КРЫСА',look:'rat',hp:13,sp:68,dmg:7,ai:'walk',bc:'r',small:true,fearful:true,sight:170,atkR:15,wind:.16,lunge:150,hop:90,cd:.9},
  bigrat:{n:'КРУПНАЯ КРЫСА',look:'bigrat',hp:70,sp:34,dmg:20,ai:'brute',bc:'r',sight:140,atkR:30,wind:.6,cd:1.7,kbres:.65},
  jrat:{n:'КРЫСА-ПРЫГУН',look:'jrat',hp:12,sp:84,dmg:9,ai:'leap',bc:'r',small:true,fearful:true,sight:230,r0:55,r1:150,wind:.4,leapV:250,leapY:260,retreat:1.1,cd:.8},
  fly:{n:'МУХА-ГИГАНТ',spr:'fly',w:13,h:10,hp:9,sp:82,dmg:6,ai:'fly',bc:'g',sight:260,hover:44,diveSp:200,small:true,contact:.8},
  hamster:{n:'ХОМЯК',look:'hamster',hp:22,sp:96,dmg:8,ai:'ball',bc:'r',small:true,sight:200,atkR:14,wind:.2,lunge:140,hop:90,cd:1,ballhp:.5,contact:.7},
  cat:{n:'КОТ',look:'cat',hp:30,sp:96,dmg:11,ai:'leap',bc:'r',sight:230,r0:30,r1:80,wind:.25,leapV:210,leapY:230,retreat:.6,cd:.7},
  spider:{n:'ПАУК-ГИГАНТ',spr:'spider',w:24,h:14,hp:42,sp:64,dmg:13,ai:'leap',bc:'g',sight:200,r0:30,r1:90,wind:.3,leapV:190,leapY:230,retreat:.5,cd:.9},
  crow:{n:'ВОРОНА',spr:'crow',w:16,h:10,hp:15,sp:90,dmg:8,ai:'fly',bc:'r',sight:300,hover:70,diveSp:230,small:true,contact:.5},
  mutt:{n:'ДВОРНЯГА',look:'mutt',hp:38,sp:88,dmg:13,ai:'walk',bc:'r',sight:190,atkR:24,wind:.3,lunge:190,hop:110,cd:1},
  raccoon:{n:'ЕНОТ',look:'raccoon',hp:32,sp:84,dmg:11,ai:'leap',bc:'r',sight:200,r0:25,r1:70,wind:.3,leapV:180,leapY:210,retreat:.9,cd:.8},
  boar:{n:'КАБАН',look:'boar',hp:100,sp:46,dmg:22,ai:'charge',bc:'r',sight:210,kbres:.6},
  fox:{n:'ЛИСА',look:'fox',hp:28,sp:100,dmg:10,ai:'leap',bc:'r',sight:230,r0:45,r1:120,wind:.3,leapV:240,leapY:240,retreat:.8,cd:.7},
  wolf:{n:'ВОЛК',look:'wolf',hp:58,sp:94,dmg:15,ai:'walk',bc:'r',sight:240,atkR:26,wind:.28,lunge:220,hop:120,cd:.9},
  goose:{n:'ГУСЬ',spr:'goose',w:20,h:20,hp:32,sp:74,dmg:10,ai:'walk',bc:'r',sight:180,atkR:22,wind:.35,lunge:160,hop:80,cd:1.1},
  doberman:{n:'ДОБЕРМАН',look:'doberman',hp:64,sp:104,dmg:16,ai:'walk',bc:'r',sight:260,atkR:28,wind:.26,lunge:240,hop:130,cd:.85}
};
function spawnEnemy(type,cx,by,o){
  o=o||{};const d=EN[type],S=d.look?AN[d.look]:null,w=S?S.hw:d.w,h=S?S.hh:d.h;
  const e={kind:'en',type,d,S,id:Math.random()*100,x:cx-w/2,y:by-h,w,h,vx:0,vy:o.vy||0,hp:d.hp*(G.hpMul||1),mhp:d.hp*(G.hpMul||1),face:-1,st:'idle',t:0,cd:rr(.3,1.2),fr:0,flash:0,stun:0,fear:0,hurtT:0,ccd:0,jcd:0,alert:0,dir:Math.random()<.5?-1:1,dead:false,ground:false,ball:type==='hamster'};
  if(o.hang){e.hang=true;e.ghost=false}
  G.en.push(e);return e;
}
function hurtEnemy(e,dmg,dx,dy,o){
  o=o||{};if(e.dead||e.inv>0)return false;
  if(e.armor)dmg*=e.armor;if(e.rollBonus)dmg*=e.rollBonus;
  e.hp-=dmg;e.flash=.09;e.hurtT=.18;
  const kb=(o.kb||80)*(1-(e.d.kbres||0));
  if(!e.boss||e.kbOK){e.vx+=dx*kb;e.vy-=Math.min(110,kb*.45);if(!e.small)e.stun=Math.max(e.stun,.06);else e.stun=Math.max(e.stun,.18)}
  const cx=o.hx||e.x+e.w/2,cy=o.hy||e.y+e.h/2;
  gore(cx,cy,dx,dy||-.2,Math.min(26,6+dmg*.55),{bc:e.d.bc,sp:200});
  if(e.d.bc!=='n')splat(cx+dx*3,cy,e.d.bc,3);
  sfx(o.src==='shot'?'squish':'hit',.7);if(e.d.bc!=='n'&&Math.random()<.5)sfx('squish',.5);
  if(e.type==='hamster'&&e.ball&&e.hp<=e.mhp*(e.d.ballhp||.5)){e.ball=false;sfx('glass');for(let i=0;i<14;i++)addPart({type:'spark',x:cx,y:cy,vx:rr(-120,120),vy:rr(-140,-20),g:400,life:.6,c:'#bfe8ff',s:2})}
  if(e.onHurt)e.onHurt(e,dmg);
  if(e.hp<=0){killEnemy(e,o,dx,dy);return true}
  if(e.d.small&&Math.random()<.4)sfx('squeak',.5);
  return false;
}
function killEnemy(e,o,dx,dy){
  e.dead=true;G.stats.kills++;const cx=e.x+e.w/2,cy=e.y+e.h/2,bc=e.d.bc;
  if(e.boss){onBossKilled(e);return}
  const over=e.hp<-e.mhp*.5||o.gibs>0&&e.hp<-e.mhp*.1||o.src==='expl';
  if(over){
    gore(cx,cy,dx||0,dy||-.3,28+e.w,{bc,gibs:5+Math.floor(e.w/6),bones:bc==='r'?3:0,sp:250});sfx('gore');splat(cx,cy,bc,14);pool(cx,cy+e.h/2,bc,Math.floor(e.w*.6));
    fur(cx,cy,8,e.S?e.S.fur[3].length?'rgb('+e.S.fur[2].join()+')':'#ccc':'#ccc');shake(3);
  }else{
    sfx('die',.5);gore(cx,cy,dx||0,dy||-.3,16,{bc,gibs:1,sp:180});
    G.corp.push({x:cx,y:e.y,w:e.w,h:e.h,vx:(dx||0)*80+e.vx*.4,vy:-110,spr:enSprite(e),fl:e.face<0,t:0,bc,type:e.type,ground:false,rest:0,flat:e.type==='fly'||e.type==='crow'});
  }
  if(e.healthDrop)G.pr.push(mkProp('pickup',cx-7,cy-8,{type:'hp',phys:true,vy:-120}));else if(!e.noLoot&&Math.random()<(e.d.small?.2:.4))dropLoot(cx,cy);
  if(G.arenaCheck)G.arenaCheck();
}
function updCorpses(dt){
  for(let i=G.corp.length-1;i>=0;i--){
    const c=G.corp[i];c.t+=dt;const b={x:c.x-c.w/2,y:c.y,w:c.w,h:Math.max(4,c.h),vx:c.vx,vy:c.vy,ghost:true};
    phys(b,dt,900);b.vx*=c.flat?.99:(b.ground?.85:.99);c.x=b.x+c.w/2;c.y=b.y;c.vx=b.vx;c.vy=b.vy;
    if(b.ground&&c.vy===0)c.vy=0;
    if(c.t>.25&&b.ground&&Math.abs(c.vx)<8){c.rest+=dt}else c.rest=0;
    if(Math.random()<.25&&c.t<2)stain(c.x+rr(-4,4),c.y+rr(0,c.h),pick(BCOL[c.bc]||BCOL.r));
    if(c.rest>.15||c.t>6){
      const g=L.bl;dsprV(g,c.spr,c.x,c.y+c.h,c.fl);
      if(BCOL[c.bc]&&BCOL[c.bc].length)pool(c.x,c.y+c.h,c.bc,Math.floor(c.w*.5)+3);
      G.corp.splice(i,1);
    }
  }
}
/* ---------- спрайты врагов ---------- */
function hamBall(f){return cached('hb'+f,()=>{
  const c=document.createElement('canvas');c.width=36;c.height=34;const g=c.getContext('2d'),s=aniS('hamster',AN.hamster,f,{mv:true});
  g.drawImage(s,18-s.ax+4,26-s.ay+2);
  const px=new PX(36,34);px.blob(18,16,16,15,0,ramp(150,200,230),{a:60});
  const a=f/8*6.283;for(let t=0;t<6.283;t+=.09){const r=15.2;px.px(18+Math.cos(t)*r,16+Math.sin(t)*r*.95,[200,235,255],200)}
  for(let t=-.5;t<.5;t+=.1)px.px(18+Math.cos(a+t)*12,16+Math.sin(a+t)*11,[255,255,255],220);
  for(let t=0;t<2;t++)px.line(18+Math.cos(a+3.14*t)*5,16+Math.sin(a+3.14*t)*5,18+Math.cos(a+3.14*t)*14,16+Math.sin(a+3.14*t)*13,[120,180,220]);
  g.drawImage(px.bake(0,0),0,0);c.ax=18;c.ay=32;return c})}
function chiBall(f){return cached('cb'+f,()=>{
  const px=new PX(36,36),a=f/8*6.283,cx=18,cy=18,F=AN.chihuahua.fur;
  px.limb(cx-Math.cos(a)*9,cy-Math.sin(a)*9,cx-Math.cos(a+.6)*16,cy-Math.sin(a+.6)*16,2,.8,F);
  px.blob(cx,cy,12.5,12,0,F,{t:.15});
  for(const o of[-.5,.5]){px.blob(cx+Math.cos(a+o+.2)*12,cy+Math.sin(a+o+.2)*12,2.6,5.2,a+o+.2+1.57,F)}
  px.blob(cx+Math.cos(a)*8,cy+Math.sin(a)*8,2.6,2.3,0,ramp(250,215,170));px.px(cx+Math.cos(a)*10,cy+Math.sin(a)*10,[10,6,8]);
  for(let t=a+1.2;t<a+2.1;t+=.1)px.px(cx+Math.cos(t)*11.5,cy+Math.sin(t)*11.2,[60,170,215]);
  px.outline(.2);return px.bake(18,35)})}
function enSprite(e){
  const d=e.d,f=Math.floor(e.fr)%8;
  const st={mv:Math.abs(e.vx)>8&&e.ground,run:Math.abs(e.vx)>d.sp*1.25,air:e.ground||e.boss?'':(e.vy<-30?'up':e.vy>60?'down':''),act:e.st==='wind'||e.st==='crouch'?'wind':e.st==='atk'||e.st==='air'?'atk':e.hurtT>0?'hurt':e.st==='bark'?'bark':''};
  if(d.spr==='fly')return flySpr(Math.floor(G.t*26)%4);
  if(d.spr==='spider')return spiderSpr(Math.floor(G.t*8)%4,e.hang?'hang':e.st==='air'?'leap':'walk');
  if(d.spr==='crow')return crowSpr(Math.floor(G.t*(e.st==='dive'?6:10))%4);
  if(d.spr==='goose')return cached('goose'+(Math.floor(G.t*8)%4),()=>crowSpr(Math.floor(G.t*8)%4,{col:ramp(238,238,238),beak:ramp(230,140,30),neck:true}));
  if(e.type==='hamster'&&e.ball)return hamBall(Math.floor(G.t*12)%8);
  return aniS(e.type,e.S,f,st);
}
function drawEnemy(g,e){
  if(e.dead)return;
  if(e.boss){drawBoss(g,e);return}
  const spr=enSprite(e),cx=e.x+e.w/2,fx=e.flash>0;
  let yy=e.y+e.h;if(e.d.spr==='fly'||e.d.spr==='crow')yy=e.y+e.h+6;
  if(e.hang&&e.thread){g.fillStyle='#c8c8d0';g.fillRect(Math.round(cx),Math.round(e.ty0),1,Math.round(e.y-e.ty0))}
  if(e.st==='wind'&&e.type==='bigrat'){g.save();g.translate(Math.round(Math.sin(G.t*60)),0)}
  dspr(g,spr,cx,yy,e.face<0,fx);
  if(e.st==='wind'&&e.type==='bigrat')g.restore();
  if(e.stun>0&&!e.small){g.fillStyle='#ffe060';for(let i=0;i<3;i++)g.fillRect(Math.round(cx+Math.cos(G.t*8+i*2.1)*6),Math.round(e.y-4+Math.sin(G.t*8+i*2.1)*2),1,1)}
  if(e.hp<e.mhp&&e.mhp>30&&!e.boss){const w=Math.min(26,e.w+6),x=Math.round(cx-w/2),y=Math.round(e.y-7);g.fillStyle='#200';g.fillRect(x,y,w,2);g.fillStyle='#d02828';g.fillRect(x,y,Math.max(0,Math.round(w*e.hp/e.mhp)),2)}
  if(e.d.spr==='fly')addLight(cx,e.y+4,0,0);
}
/* ---------- ИИ ---------- */
function dropDepth(x,y){const tx=Math.floor(x/TS),ty=Math.floor(y/TS);let n=0;while(n<8&&!isSolid(tileAt(tx,ty+n))&&tileAt(tx,ty+n)!==3)n++;return n}
function ledge(e,dir){return dropDepth(e.x+e.w/2+dir*(e.w/2+5),e.y+e.h+1)>3}
function updEnemy(e,dt){
  const P=G.p,d=e.d;
  e.flash-=dt;e.hurtT-=dt;e.stun-=dt;e.fear-=dt;e.cd-=dt;e.ccd-=dt;e.jcd-=dt;e.t+=dt;e.inv=Math.max(0,(e.inv||0)-dt);
  if(e.boss){updBoss(e,dt);return}
  const ex=e.x+e.w/2,ey=e.y+e.h/2,px=P.x+P.w/2,py=P.y+P.h/2,dx=px-ex,dy=py-ey,adx=Math.abs(dx);
  if(adx>560||Math.abs(dy)>420)return;
  const c={ex,ey,px,py,dx,dy,adx,see:!P.dead&&adx<d.sight&&Math.abs(dy)<90&&!ray(ex,ey,px,py)};
  e.fr+=dt*Math.abs(e.vx)/7;
  if(e.hang&&!e.dropped){ // паук на потолке
    e.ghost=false;if(e.thread===undefined){e.thread=true;let ty=Math.floor(e.y/TS)-1;while(ty>0&&!isSolid(tileAt(Math.floor(ex/TS),ty)))ty--;e.ty0=(ty+1)*TS}
    if(adx<44||e.hurtT>0){e.dropped=true;e.vy=60}else return;
  }
  if(e.hang&&e.dropped){e.vy+=700*dt;moveY(e,e.vy*dt);if(e.vy>0){const g0=e.ground}
    e.ground=false;moveY(e,0);if(solidPx(ex,e.y+e.h+2)||e.vy>320){e.hang=false;e.thread=false;e.vy=0;e.st='chase';e.alert=4}return}
  if(e.stun>0){phys(e,dt,1000);e.vx*=Math.exp(-5*dt);return}
  switch(d.ai){
    case'walk':aiWalk(e,dt,c);break;
    case'brute':aiBrute(e,dt,c);break;
    case'leap':aiLeap(e,dt,c);break;
    case'fly':aiFly(e,dt,c);break;
    case'charge':aiCharge(e,dt,c);break;
    case'ball':if(e.ball)aiBall(e,dt,c);else aiWalk(e,dt,c);break;
  }
  if(!P.dead&&e.ccd<=0&&ovl(e,P)&&e.st!=='retreat'){const dm=Math.ceil(d.dmg*(d.contact===undefined?.35:d.contact));if(hurtPlayer(dm,sgn(P.x-e.x),-40,d.bc))e.ccd=.9}
}
function aiWalk(e,dt,c){
  const d=e.d,P=G.p;
  if(e.fear>0){e.face=-sgn(c.dx);e.vx=lerp(e.vx,e.face*d.sp*1.2,Math.min(1,dt*8));if(e.wall||(e.ground&&ledge(e,e.face)))e.vx=0;phys(e,dt,1000);return}
  if(c.see){e.alert=3.5}else e.alert-=dt;
  switch(e.st){
    case'idle':
      if(e.ground){e.vx=lerp(e.vx,e.dir*d.sp*.3,Math.min(1,dt*6));if(e.wall||ledge(e,e.dir)||Math.random()<.004)e.dir*=-1}
      e.face=e.dir;if(c.see){e.st='chase';e.alert=3.5;if(e.type==='rat')sfx('squeak',.5);else if(d.look==='mutt'||d.look==='wolf'||d.look==='doberman')sfx('growl',.4)}break;
    case'chase':
      e.face=sgn(c.dx);e.vx=lerp(e.vx,e.face*d.sp,Math.min(1,dt*7));
      if(e.ground&&e.jcd<=0&&(e.wall||(c.dy<-26&&c.adx<50))){e.vy=-(c.dy<-26?300:255);e.jcd=.7}
      if(e.ground&&ledge(e,e.face)&&c.dy<30){e.vx=0}
      if(c.adx<d.atkR&&Math.abs(c.dy)<24&&e.cd<=0&&!P.dead){e.st='wind';e.t=0;e.vx=0}
      if(e.alert<=0)e.st='idle';break;
    case'wind':e.vx*=.8;e.face=sgn(c.dx);if(e.t>=d.wind){e.st='atk';e.t=0;e.hit=false;e.vx=e.face*d.lunge;e.vy=-d.hop;if(d.look==='doberman'||d.look==='wolf'||d.look==='mutt')sfx('bark',.5);else sfx(e.small?'squeak':'hiss',.5)}break;
    case'atk':{const b={x:e.x-5,y:e.y-5,w:e.w+10,h:e.h+8};if(!e.hit&&ovl(b,P)){e.hit=true;hurtPlayer(d.dmg,e.face,-70,d.bc)}if(e.t>.3||(e.ground&&e.t>.1)){e.st='chase';e.cd=d.cd}break}
  }
  phys(e,dt,1000);
}
function aiBrute(e,dt,c){
  const d=e.d,P=G.p;if(c.see)e.alert=4;else e.alert-=dt;
  switch(e.st){
    case'idle':e.vx=lerp(e.vx,e.dir*d.sp*.3,Math.min(1,dt*6));if(e.wall||(e.ground&&ledge(e,e.dir)))e.dir*=-1;e.face=e.dir;if(c.see){e.st='chase';sfx('roar',.3)}break;
    case'chase':e.face=sgn(c.dx);e.vx=lerp(e.vx,e.face*d.sp,Math.min(1,dt*5));if(e.ground&&e.wall&&e.jcd<=0){e.vy=-240;e.jcd=1}
      if(e.ground&&ledge(e,e.face)&&c.dy<30)e.vx=0;
      if(c.adx<d.atkR+8&&Math.abs(c.dy)<30&&e.cd<=0&&!P.dead){e.st='wind';e.t=0;e.vx=0}if(e.alert<=0)e.st='idle';break;
    case'wind':e.vx=0;e.face=sgn(c.dx);if(e.t>=d.wind){e.st='atk';e.t=0;shake(5);sfx('thud');dust(e.x+e.w/2+e.face*16,e.y+e.h,6);
      const b={x:e.face>0?e.x+e.w-6:e.x-34,y:e.y-4,w:40,h:e.h+6};if(ovl(b,P))hurtPlayer(d.dmg,e.face,-150,d.bc);addPart({type:'ring',x:e.x+e.w/2+e.face*20,y:e.y+e.h-3,vx:0,vy:0,g:0,life:.25,max:.25,r:22,c:'#d8c8a0',s:1})}break;
    case'atk':if(e.t>.35){e.st='chase';e.cd=d.cd}break;
  }
  phys(e,dt,1000);
}
function aiLeap(e,dt,c){
  const d=e.d,P=G.p;if(c.see)e.alert=3.5;else e.alert-=dt;
  if(e.fear>0){e.face=-sgn(c.dx);e.vx=lerp(e.vx,e.face*d.sp*1.2,Math.min(1,dt*8));if(e.wall)e.vx=0;phys(e,dt,1000);return}
  switch(e.st){
    case'idle':if(e.ground){e.vx=lerp(e.vx,e.dir*d.sp*.3,Math.min(1,dt*6));if(e.wall||ledge(e,e.dir))e.dir*=-1}e.face=e.dir;if(c.see){e.st='chase'}break;
    case'chase':e.face=sgn(c.dx);
      if(c.adx>d.r1)e.vx=lerp(e.vx,e.face*d.sp,Math.min(1,dt*7));else if(c.adx<d.r0*.7)e.vx=lerp(e.vx,-e.face*d.sp*.7,Math.min(1,dt*6));else e.vx=lerp(e.vx,e.face*d.sp*.4,Math.min(1,dt*6));
      if(e.ground&&e.jcd<=0&&(e.wall||(c.dy<-30&&c.adx<60))){e.vy=-300;e.jcd=.7}
      if(e.ground&&ledge(e,e.face)&&c.dy<30)e.vx=0;
      if(e.ground&&c.adx>=d.r0&&c.adx<=d.r1&&Math.abs(c.dy)<70&&e.cd<=0&&!P.dead){e.st='crouch';e.t=0;e.vx=0}
      if(e.alert<=0)e.st='idle';break;
    case'crouch':e.vx=0;e.face=sgn(c.dx);if(e.t>=d.wind){e.st='air';e.t=0;e.hit=false;e.vx=e.face*d.leapV*clamp(c.adx/(d.r1*.8),.6,1.1);e.vy=-d.leapY;sfx(e.type==='cat'?'hiss':'squeak',.6)}break;
    case'air':{const b={x:e.x-3,y:e.y-3,w:e.w+6,h:e.h+6};if(!e.hit&&ovl(b,P)){e.hit=true;hurtPlayer(d.dmg,e.face,-80,d.bc)}if(e.ground&&e.t>.12){e.st='retreat';e.t=0;e.cd=d.cd}break}
    case'retreat':e.face=sgn(c.dx);e.vx=lerp(e.vx,-e.face*d.sp*1.25,Math.min(1,dt*8));if(e.wall||ledge(e,-e.face))e.vx=0;if(e.t>d.retreat)e.st='chase';break;
  }
  phys(e,dt,1000);
}
function aiCharge(e,dt,c){
  const d=e.d,P=G.p;if(c.see)e.alert=4;else e.alert-=dt;
  switch(e.st){
    case'idle':e.vx=lerp(e.vx,e.dir*d.sp*.3,Math.min(1,dt*6));if(e.wall||(e.ground&&ledge(e,e.dir)))e.dir*=-1;e.face=e.dir;if(c.see)e.st='chase';break;
    case'chase':e.face=sgn(c.dx);e.vx=lerp(e.vx,e.face*d.sp,Math.min(1,dt*5));if(e.ground&&e.wall&&e.jcd<=0){e.vy=-250;e.jcd=1}
      if(c.adx<190&&c.adx>40&&Math.abs(c.dy)<36&&e.cd<=0&&!P.dead){e.st='wind';e.t=0;e.vx=0;sfx('growl',.6)}if(e.alert<=0)e.st='idle';break;
    case'wind':e.vx=0;e.face=sgn(c.dx);if(Math.floor(e.t*14)%2===0&&e.ground)dust(e.x+e.w/2+e.face*10,e.y+e.h,1);if(e.t>.7){e.st='atk';e.t=0;e.vx=e.face*250;e.hit=false;sfx('roar',.4)}break;
    case'atk':e.vx=e.face*250;if(!e.hit&&ovl({x:e.x-2,y:e.y-2,w:e.w+4,h:e.h+4},P)){e.hit=true;hurtPlayer(d.dmg,e.face,-120,d.bc)}
      if(e.wall||e.t>1||(e.ground&&ledge(e,e.face))){if(e.wall){e.stun=1.1;shake(5);sfx('thud');hurtEnemy(e,8,-e.face,0,{kb:0});dust(e.x+e.w/2+e.face*e.w/2,e.y+e.h/2,6)}e.st='chase';e.cd=1.4}break;
  }
  phys(e,dt,1000);
}
function aiBall(e,dt,c){
  const d=e.d,P=G.p;if(c.see)e.alert=4;else e.alert-=dt;
  if(e.st==='idle'&&c.see)e.st='chase';
  if(e.st==='idle'){e.vx=lerp(e.vx,e.dir*30,.1);if(e.wall)e.dir*=-1}
  else{e.face=sgn(c.dx);e.vx=lerp(e.vx,e.face*(d.sp+25),Math.min(1,dt*3));if(e.wall){e.vx=-e.vx*.6;e.vy=-170;e.jcd=0;sfx('thud',.3)}
    if(e.ground&&c.dy<-30&&e.jcd<=0&&c.adx<60){e.vy=-300;e.jcd=1}if(e.alert<=0)e.st='idle'}
  e.fr+=dt*4;phys(e,dt,1000);
}
function aiFly(e,dt,c){
  const d=e.d,P=G.p,t=G.t+e.id;e.id=e.id||Math.random()*100;
  e.face=e.vx>=0?1:-1;
  if(c.see||e.alert>0){e.alert=c.see?3:e.alert-dt;
    if(e.st==='dive'){const a=Math.atan2(e.ty-(e.y+e.h/2),e.tx-(e.x+e.w/2));e.vx=lerp(e.vx,Math.cos(a)*d.diveSp,Math.min(1,dt*9));e.vy=lerp(e.vy,Math.sin(a)*d.diveSp,Math.min(1,dt*9));
      if(Math.hypot(e.tx-(e.x+e.w/2),e.ty-(e.y+e.h/2))<10||e.t>.9||e.wall||e.ground){e.st='climb';e.t=0;e.cd=rr(1.4,2.6)}}
    else if(e.st==='climb'){e.vy=lerp(e.vy,-d.sp*1.1,Math.min(1,dt*6));e.vx=lerp(e.vx,sgn(e.vx)*d.sp*.6,Math.min(1,dt*3));if(e.t>.5||e.ceil)e.st='idle'}
    else{
      const tx=c.px+Math.sin(t*1.3)*80,ty=c.py-d.hover+Math.cos(t*2.1)*14,a=Math.atan2(ty-(e.y+e.h/2),tx-(e.x+e.w/2)),sp=d.sp;
      e.vx=lerp(e.vx,Math.cos(a)*sp,Math.min(1,dt*3));e.vy=lerp(e.vy,Math.sin(a)*sp+Math.sin(t*14)*20,Math.min(1,dt*3));
      if(e.cd<=0&&c.see&&c.adx<220){e.st='dive';e.t=0;e.tx=c.px;e.ty=c.py;if(d.spr==='fly')sfx('buzz',.5);else sfx('flap',.5)}
    }
  }else{e.vx=lerp(e.vx,Math.sin(t*.7)*20,Math.min(1,dt*2));e.vy=lerp(e.vy,Math.sin(t*1.9)*14,Math.min(1,dt*2))}
  e.ground=false;e.ceil=false;e.wall=0;moveX(e,e.vx*dt);moveY(e,e.vy*dt);
  if(e.wall)e.vx*=-.5;if(e.ceil)e.vy=20;
  if(!P.dead&&e.st==='dive'&&e.ccd<=0&&ovl(e,P)){if(hurtPlayer(d.dmg,sgn(P.x-e.x),-60,d.bc))e.ccd=.9}
  if(Math.floor(G.t*9)%9===0&&d.spr==='fly')sfx('buzz',.15);
}
/* ===================== БОССЫ ===================== */
const BOSSN={ratking:'КРЫС КРЫСЕЕВИЧ',chi:'ЦЕРБЕР',sp1:'ПУХ',sp2:'ПРАХ',bull:'КУВАЛДА',shep:'ГЕНЕРАЛ'};
function spawnBoss(kind,cx,by,ar){
  const T0={ratking:{hp:560,w:44,h:50,bc:'r'},chi:{S:AN.chihuahua,hp:500,bc:'r'},sp1:{S:AN.spitz1,hp:330,bc:'r'},sp2:{S:AN.spitz2,hp:300,bc:'r'},bull:{S:AN.bulldog,hp:1150,bc:'r'},shep:{S:AN.shepherd,hp:1500,bc:'r'}}[kind];
  const S=T0.S||null,w=S?S.hw:T0.w,h=S?S.hh:T0.h;
  const e={kind:'en',type:kind,boss:true,d:{n:BOSSN[kind],bc:T0.bc,sp:100,dmg:20,sight:9999,kbres:1},S,x:cx-w/2,y:by-h,w,h,vx:0,vy:0,hp:T0.hp*(G.hpMul||1),mhp:T0.hp*(G.hpMul||1),face:-1,st:'idle',t:0,cd:1.2,fr:0,flash:0,stun:0,fear:0,hurtT:0,ccd:0,ph:1,ar,dead:false,ground:false,name:BOSSN[kind],act:''};
  if(kind==='bull'){e.anc={x:cx+60,y:by};e.R=170;e.chain=true;e.kbOK=false}
  if(kind==='sp1'||kind==='sp2')e.twin=true;
  G.en.push(e);G.bosses.push(e);return e;
}
function bossFace(e){e.face=G.p.x+G.p.w/2>e.x+e.w/2?1:-1}
function bossContact(e,dmg){const P=G.p;if(!P.dead&&e.ccd<=0&&ovl(e,P)){if(hurtPlayer(dmg,sgn(P.x-e.x),-90,'r'))e.ccd=.8}}
function bossClamp(e){if(!e.ar)return;if(e.x<e.ar.x0){e.x=e.ar.x0;e.wall=-1}if(e.x+e.w>e.ar.x1){e.x=e.ar.x1-e.w;e.wall=1}}
function throwAt(e,k,sp,dmg,g0,tx,ty,o){
  const x=e.x+e.w/2,y=e.y+10,t=Math.max(.5,Math.min(1.1,Math.abs(tx-x)/260)),vx=(tx-x)/t,vy=(ty-y-.5*g0*t*t)/t;
  G.pj.push(Object.assign({k,from:'e',x,y,vx,vy,g:g0,w:8,h:8,dmg,life:3,sp},o||{}));
}
function shockwaves(e,dmg,sp){for(const d of[-1,1])G.pj.push({k:'wave',from:'e',x:e.x+e.w/2+d*12,y:e.y+e.h-4,vx:d*(sp||190),vy:0,w:8,h:10,dmg,life:2.4,g:0,pierce:true})}
function bossRain(ar,n,dmg){for(let i=0;i<n;i++){const x=ar.x0+20+Math.random()*(ar.x1-ar.x0-40);G.pj.push({k:'rock',from:'e',x,y:ar.y0+4,vx:0,vy:0,g:700,w:7,h:7,dmg,life:3,delay:i*.12})}}
function updBoss(e,dt){
  const P=G.p;e.fr+=dt*Math.abs(e.vx)/8;e.ccd-=dt;
  if(G.cine||G.dlg){phys(e,dt,1000);return}
  ({ratking:bRatKing,chi:bChi,sp1:bSpitz,sp2:bSpitz,bull:bBull,shep:bShep})[e.type](e,dt,P);
  bossClamp(e);
}
function bPhase(e,a,b){const r=e.hp/e.mhp;const np=r<b?3:r<a?2:1;if(np>e.ph){e.ph=np;e.phChg=true;shake(8);sfx('roar',.7);if(G.bossLines&&G.bossLines[e.type]&&G.bossLines[e.type][np])say(G.bossLines[e.type][np])}}
/* --- КРЫС КРЫСЕЕВИЧ --- */
function bRatKing(e,dt,P){
  bPhase(e,.62,.3);const cx=e.x+e.w/2,px=P.x+P.w/2,k=e.ph;
  switch(e.st){
    case'idle':bossFace(e);e.act='';{const dx=px-cx,want=Math.abs(dx)>110?e.face*34:Math.abs(dx)<60?-e.face*28:0;e.vx=lerp(e.vx,want,dt*4)}
      if(e.cd<=0){const r=Math.random(),opts=k===1?['summon','throw','throw','slam']:k===2?['summon','throw','slam','charge','slam']:['summon','throw','slam','charge','charge'];e.st=pick(opts.filter(a=>a!==e.lastAttack));e.lastAttack=e.st;e.t=0;e.vx=0;e.n=0;if(e.st==='charge'&&!e.ground)e.st='idle'}break;
    case'summon':e.act='summon';e.vx=0;if(e.t>.7&&!e.did){e.did=true;sfx('squeak');sfx('roar',.4);const n=k===1?3:4,alive=G.en.filter(q=>!q.dead&&!q.boss).length;
      for(let i=0;i<n&&alive+i<9;i++){const x=e.ar.x0+30+Math.random()*(e.ar.x1-e.ar.x0-60),t=k>=2&&Math.random()<.5?(Math.random()<.5?'jrat':'bigrat'):'rat',r=spawnEnemy(t,x,e.ar.y0+30,{vy:100});r.st='chase';r.alert=9;r.noLoot=Math.random()<.5;if(i===0)r.healthDrop=true;dust(x,e.ar.y0+24,4)}}
      if(e.t>1.3){bossFace(e);e.st='retreat';e.t=0;e.did=false;e.vy=-220;e.vx=-e.face*160;e.n=0}break;
    case'retreat':if(e.t>.7){e.vx=0;if(e.t>1.0&&e.n<2&&Math.floor((e.t-1.0)/.8)>=e.n){e.n++;throwAt(e,'trash',0,9,520,P.x+P.w/2,P.y+8,{sp:ri(0,2)})}if(e.t>2.7){e.st='idle';e.cd=1.5}}break;
    case'throw':e.act='throw';e.vx=0;bossFace(e);if(e.t>.45&&e.n<(k===3?5:3)&&Math.floor((e.t-.45)/.22)>=e.n){e.n++;sfx('whoosh');throwAt(e,'trash',0,11,520,px+rr(-30,30),P.y+8,{sp:ri(0,2)})}
      if(e.t>1.5+(k===3?.5:0)){e.st='idle';e.cd=1.3-k*.2}break;
    case'slam':if(e.t<.35){e.act='summon';e.vx=0;e.slamX=px}else if(!e.air&&e.t<.5){e.vy=-440;e.vx=clamp((e.slamX-cx)*1.1,-200,200);e.air=true;sfx('roar',.4)}
      else if(e.air&&e.ground&&e.t>.7){e.air=false;shockwaves(e,17,200);shake(10);sfx('quake');dust(cx,e.y+e.h,10);if(k>=2)bossRain(e.ar,k===3?7:4,12);e.st='idle';e.cd=1.1}
      else if(e.air){e.act='';if(e.vy>0)e.vy+=900*dt}break;
    case'charge':bossFace(e);e.act='';if(e.t<.7){e.vx=0;if(Math.floor(e.t*20)%2)dust(cx-e.face*14,e.y+e.h,1)}
      else if(!e.hit0){e.hit0=true;e.vx=e.face*240;e.cdir=e.face;sfx('roar',.5)}
      else{e.vx=e.cdir*250;bossContact(e,22);if(e.wall||e.x<=e.ar.x0+1||e.x+e.w>=e.ar.x1-1){e.vx=0;e.st='stun';e.t=0;e.hit0=false;shake(9);sfx('quake');bossRain(e.ar,5,12)}}break;
    case'stun':e.act='';e.vx=0;e.rollBonus=1.5;if(e.t>1.6){e.st='idle';e.rollBonus=0;e.cd=1}break;
  }
  if(e.st!=='stun')e.rollBonus=0;
  if(e.st!=='charge')e.hit0=false;
  if(e.st!=='slam'){e.air=false}
  bossContact(e,e.st==='charge'?22:12);phys(e,dt,1000);
}
/* --- ЧИХУАХУА ЦЕРБЕР --- */
function bChi(e,dt,P){
  bPhase(e,.66,.33);const k=e.ph,cx=e.x+e.w/2,px=P.x+P.w/2;
  e.armor=e.st==='roll'?.18:0;
  switch(e.st){
    case'idle':bossFace(e);{const dx=px-cx;e.vx=lerp(e.vx,Math.abs(dx)>150?e.face*(90+k*15):Math.abs(dx)<70?-e.face*110:Math.sin(G.t*6)*25,dt*6)}
      if(e.ground&&Math.random()<dt*.5)e.vy=-170;
      if(e.cd<=0){const o=k===1?['yap','roll','leap']:k===2?['yap','roll','roll','leap','summon']:['roll','roll','yap','leap'];e.st=pick(o);e.t=0;e.vx=0;e.n=0;e.bounces=0}break;
    case'yap':bossFace(e);e.act='bark';e.vx=0;if(e.t>.3&&e.n<(k===1?3:5)&&Math.floor((e.t-.3)/.25)>=e.n){e.n++;sfx('yap');for(let i=-1;i<=1;i++)G.pj.push({k:'sonic',from:'e',x:cx+e.face*12,y:e.y+8,vx:e.face*190,vy:i*(30+k*8),w:8,h:12,dmg:9,life:2,g:0,c:'#fff'})}
      if(e.t>1.6+(k>1?.5:0)){e.st='idle';e.act='';e.cd=1}break;
    case'roll':bossFace(e);if(e.t<.55){e.vx=0;e.act='wind';if(Math.floor(e.t*30)%2===0)e.fr++;e.rdir=e.face}
      else{e.act='roll';const sp=[0,270,330,400][k];e.vx=e.rdir*sp;bossContact(e,18);
        if(e.wall){e.bounces++;e.rdir*=-1;e.vx=e.rdir*sp;shake(5);sfx('thud');dust(cx+e.rdir*-10,e.y+e.h/2,4);if(k===3)e.vy=-260;e.wall=0}
        if(e.bounces>=2+k||e.t>5){e.st='dizzy';e.t=0;e.act='';e.vx=0;sfx('hit')}}break;
    case'dizzy':e.vx=lerp(e.vx,0,dt*8);e.act='hurt';e.rollBonus=1.5;if(e.t>1.7){e.st='idle';e.act='';e.cd=.6;e.rollBonus=0}break;
    case'leap':bossFace(e);if(e.t<.4){e.vx=0;e.act='wind'}else if(!e.air){e.vy=-390;e.vx=e.face*(150+k*20);e.air=true;sfx('yap')}
      else if(e.ground&&e.t>.6){e.air=false;shockwaves(e,10+k*2,170);shake(6);dust(cx,e.y+e.h,6);e.st='idle';e.act='';e.cd=.8}break;
    case'summon':e.vx=0;e.act='bark';if(e.t>.5&&!e.did){e.did=true;sfx('yap');sfx('roar',.4);for(let i=0;i<2;i++){const x=e.ar.x0+30+Math.random()*(e.ar.x1-e.ar.x0-60),h=spawnEnemy('hamster',x,e.ar.y0+30,{vy:80});h.st='chase';h.alert=9}}
      if(e.t>1.3){e.st='idle';e.did=false;e.act='';e.cd=1.4}break;
  }
  if(e.st!=='dizzy'&&e.st!=='roll')e.rollBonus=0;
  if(e.st!=='leap')e.air=false;
  if(e.st!=='roll')bossContact(e,10);
  phys(e,dt,1000);
}
/* --- ШПИЦЫ ПУХ И ПРАХ --- */
function bSpitz(e,dt,P){
  const cx=e.x+e.w/2,px=P.x+P.w/2,twin=G.bosses.find(b=>b!==e&&b.twin&&!b.dead),enr=!twin,sp1=e.type==='sp1',m=enr?1.35:1;
  switch(e.st){
    case'idle':bossFace(e);{const dx=px-cx;let want;
      if(sp1)want=e.face*(105*m);else want=Math.abs(dx)>200?e.face*80:Math.abs(dx)<120?-e.face*(100*m):0;
      e.vx=lerp(e.vx,want,dt*5);
      if(e.ground&&(e.wall||Math.random()<dt*(sp1?.2:.5)))e.vy=-(sp1?260:340)}
      if(e.cd<=0){if(sp1||enr){e.st=Math.random()<.5?'dash':'pounce'}else e.st='shoot';e.t=0;e.vx=0;e.n=0;if(!sp1&&enr&&Math.random()<.5)e.st='shoot'}break;
    case'dash':bossFace(e);if(e.t<.4){e.vx=0;e.act='wind';e.ddir=e.face}else{e.act='atk';e.vx=e.ddir*310*m;bossContact(e,15);fur(cx,e.y+e.h/2,1);
      if(e.t>.9||e.wall){e.st='idle';e.act='';e.cd=(1.1/m);e.wall=0}}break;
    case'pounce':bossFace(e);if(e.t<.35){e.vx=0;e.act='wind'}else if(!e.air){e.vy=-340;e.vx=e.face*200*m;e.air=true;sfx('yap')}
      else{e.act='atk';bossContact(e,16);if(e.ground&&e.t>.5){e.air=false;e.st='idle';e.act='';e.cd=1/m;shockwaves(e,9,160)}}break;
    case'shoot':bossFace(e);e.vx=0;e.act='bark';if(e.t>.4&&e.n<3&&Math.floor((e.t-.4)/.25)>=e.n){e.n++;sfx('yap');const a=Math.atan2(P.y+8-(e.y+8),px-cx);for(let i=-1;i<=1;i++)G.pj.push({k:'sonic',from:'e',x:cx+e.face*12,y:e.y+8,vx:Math.cos(a+i*.18)*210*m,vy:Math.sin(a+i*.18)*210*m,w:8,h:12,dmg:9,life:2,g:0,c:'#ffe8c0'})}
      if(e.t>1.5){e.st='idle';e.act='';e.cd=1.2/m}break;
  }
  if(e.st!=='pounce')e.air=false;
  bossContact(e,9);phys(e,dt,1000);
  if(enr&&!e.enraged){e.enraged=true;sfx('roar');shake(6);ftext(cx,e.y-14,'ЯРОСТЬ!','#f55');fur(cx,e.y+10,14)}
}
/* --- БУЛЬДОГ КУВАЛДА --- */
function bBull(e,dt,P){
  const cx=e.x+e.w/2,px=P.x+P.w/2;
  if(e.chain&&e.hp<e.mhp*.5){e.chain=false;e.ph=2;shake(12);sfx('chain');sfx('roar');sfx('quake');ftext(cx,e.y-16,'ЦЕПЬ ЛОПНУЛА!','#f55');G.flash=.4;for(let i=0;i<14;i++)addPart({type:'spark',x:cx,y:e.y+14,vx:rr(-140,140),vy:rr(-160,-20),g:400,life:.7,c:'#aab',s:2});if(G.bossLines&&G.bossLines.bull&&G.bossLines.bull[2])say(G.bossLines.bull[2])}
  const k=e.ph;
  switch(e.st){
    case'idle':bossFace(e);e.act='';{const dx=px-cx;e.vx=lerp(e.vx,Math.abs(dx)>90?e.face*(k===1?60:90):0,dt*4)}
      if(e.cd<=0){const o=k===1?['lunge','spit','slam','lunge']:['charge','spit','slam','charge','roar'];e.st=pick(o);e.t=0;e.vx=0;e.n=0;e.hit0=false}break;
    case'lunge':case'charge':bossFace(e);if(e.t<.75){e.vx=0;e.act='wind';e.ldir=e.face;if(Math.floor(e.t*16)%2===0)dust(cx+e.face*20,e.y+e.h,1)}
      else{e.act='atk';e.vx=e.ldir*(e.st==='lunge'?290:320);bossContact(e,24);
        if(e.chain){const d=Math.abs(cx-e.anc.x);if(d>=e.R-4){e.vx=0;e.st='yank';e.t=0;shake(9);sfx('chain');sfx('thud');dust(cx,e.y+e.h,8)}}
        else if(e.wall||e.t>2){e.vx=0;e.st='yank';e.t=0;shake(10);sfx('quake');bossRain(e.ar,4,12);e.wall=0}}break;
    case'yank':e.act='hurt';e.vx=0;e.rollBonus=1.6;if(e.t>1.6){e.st='idle';e.act='';e.cd=.9;e.rollBonus=0}break;
    case'spit':bossFace(e);e.vx=0;e.act='bark';if(e.t>.5&&e.n<3&&Math.floor((e.t-.5)/.3)>=e.n){e.n++;sfx('spit');throwAt(e,'spit',0,12,520,px+rr(-40,40),P.y+8,{w:8,h:8,bc:'g'})}if(e.t>1.7){e.st='idle';e.act='';e.cd=1}break;
    case'slam':e.vx=0;if(e.t<.5)e.act='wind';else if(!e.air){e.vy=-300;e.air=true}
      else if(e.ground&&e.t>.7){e.air=false;shockwaves(e,16,220);shake(11);sfx('quake');dust(cx,e.y+e.h,12);if(k===2)bossRain(e.ar,5,12);e.st='idle';e.act='';e.cd=1}break;
    case'roar':e.vx=0;e.act='bark';if(e.t>.5&&!e.did){e.did=true;sfx('roar');shake(8);addPart({type:'ring',x:cx,y:e.y+14,vx:0,vy:0,g:0,life:.5,max:.5,r:100,c:'#fff',s:1});if(Math.abs(P.x+P.w/2-cx)<140&&P.ground){P.vx=sgn(P.x-e.x)*260;P.vy=-160}}
      if(e.t>1.3){e.st='idle';e.did=false;e.act='';e.cd=1}break;
  }
  if(e.st!=='yank')e.rollBonus=0;if(e.st!=='slam')e.air=false;
  if(e.st!=='lunge'&&e.st!=='charge')bossContact(e,14);
  phys(e,dt,1000);
  if(e.chain){const dd=cx-e.anc.x;if(Math.abs(dd)>e.R){e.x=e.anc.x+sgn(dd)*e.R-e.w/2;e.vx=0}}
}
/* --- ОВЧАРКА ГЕНЕРАЛ --- */
function bShep(e,dt,P){
  bPhase(e,.66,.33);const k=e.ph,cx=e.x+e.w/2,px=P.x+P.w/2,m=1+(k-1)*.18;
  switch(e.st){
    case'idle':bossFace(e);e.act='';{const dx=px-cx,want=Math.abs(dx)>150?e.face*105*m:Math.abs(dx)<80?-e.face*95:Math.sin(G.t*2)*40;e.vx=lerp(e.vx,want,dt*5)}
      if(e.ground&&e.wall)e.vy=-300;
      if(e.cd<=0){const o=k===1?['dash','leap','whip']:k===2?['dash','leap','whip','howl','dash']:['dash','leap','barrage','whip','howl','dash'];e.st=pick(o);e.t=0;e.vx=0;e.n=0;e.hit0=false;if(e.st==='howl'&&G.en.filter(q=>!q.dead&&!q.boss).length>=3)e.st='dash'}break;
    case'dash':bossFace(e);if(e.t<.35){e.vx=0;e.act='wind';e.ddir=e.face}else{e.act='atk';e.vx=e.ddir*(350*m);bossContact(e,20);if(e.t>.85||e.wall){e.st=k===3&&e.n++<1?'dash':'idle';e.t=0;e.act='';e.cd=.9/m;e.wall=0}}break;
    case'leap':bossFace(e);if(e.t<.3){e.vx=0;e.act='wind'}else if(!e.air){e.vy=-420;e.vx=e.face*Math.min(240,Math.abs(px-cx)*1.2);e.air=true;sfx('bark',.6)}
      else{e.act='atk';bossContact(e,20);if(e.ground&&e.t>.6){e.air=false;shockwaves(e,14,200);shake(7);dust(cx,e.y+e.h,8);e.st='idle';e.act='';e.cd=.8/m}}break;
    case'whip':bossFace(e);e.vx=0;e.act='bark';if(e.t>.45&&e.n<(k===3?2:1)&&Math.floor((e.t-.45)/.3)>=e.n){e.n++;sfx('whoosh');G.pj.push({k:'slash',from:'e',x:cx+e.face*22,y:e.y+e.h*.55,vx:e.face*340,vy:0,w:34,h:12,dmg:15,life:.55,g:0,pierce:true})}
      if(e.t>1.1){e.st='idle';e.act='';e.cd=.9}break;
    case'howl':e.vx=0;e.act='bark';if(e.t>.5&&!e.did){e.did=true;sfx('roar');shake(6);ftext(cx,e.y-16,'КО МНЕ!','#fc6');for(const s of[e.ar.x0+20,e.ar.x1-40]){const d=spawnEnemy('doberman',s,e.ar.y0+30,{vy:60});d.st='chase';d.alert=9;d.noLoot=true}}
      if(e.t>1.4){e.st='idle';e.did=false;e.act='';e.cd=1.2}break;
    case'barrage':e.vx=0;e.act='bark';if(e.t>.4&&!e.did){e.did=true;sfx('roar',.6);ftext(cx,e.y-16,'ОГОНЬ!','#f66');for(let i=0;i<7;i++){const x=e.ar.x0+24+Math.random()*(e.ar.x1-e.ar.x0-48);G.mark.push({x,t:.9+i*.12,y0:e.ar.y0,dmg:16})}}
      if(e.t>1.6){e.st='idle';e.did=false;e.act='';e.cd=1.4}break;
  }
  if(e.st!=='leap')e.air=false;
  if(e.st!=='dash'&&e.st!=='leap')bossContact(e,12);
  phys(e,dt,1000);
}
function updMarks(dt){
  for(let i=G.mark.length-1;i>=0;i--){const m=G.mark[i];m.t-=dt;if(m.t<=0){G.pj.push({k:'rock',from:'e',x:m.x,y:m.y0+6,vx:0,vy:200,g:500,w:7,h:12,dmg:m.dmg,life:3,onLand:b=>explode(b.x,b.y,34,16,false)});G.mark.splice(i,1)}}
}
function onBossKilled(e){
  const cx=e.x+e.w/2,cy=e.y+e.h/2;
  gore(cx,cy,0,-1,70,{bc:'r',gibs:14,bones:6,sp:280});sfx('gore');sfx('boom',.6);shake(14);hitstop(.25);splat(cx,cy,'r',30);pool(cx,e.y+e.h,'r',24);
  G.pj=G.pj.filter(b=>b.from==='p');
  const alive=G.bosses.filter(b=>!b.dead);
  if(alive.length===0){G.bossDown=true;if(G.onBossDown)G.onBossDown(e)}
}
function drawBossWarning(g,e){
  const durations={charge:.7,lunge:.75,dash:.4,pounce:.35,leap:.4,roll:.55,slam:.5,throw:.45,yap:.3,shoot:.4,spit:.5,whip:.45,roar:.5,barrage:.4};
  const limit=durations[e.st];if(!limit||e.t>=limit||G.cine)return;
  const floor=e.y+e.h, cx=e.x+e.w/2;
  g.save();g.fillStyle='rgba(235,35,40,.35)';g.strokeStyle='#ff534d';g.lineWidth=1;
  if(['charge','lunge','dash','roll','whip','yap','shoot'].includes(e.st)){
    const x=e.face>0?cx:Math.max(e.ar.x0,cx-230),w=Math.min(230,e.face>0?e.ar.x1-cx:cx-e.ar.x0);g.fillRect(x,floor-32,w,32);g.strokeRect(x+.5,floor-31.5,w-1,31);
  }else{const target=['leap','pounce','throw','spit','slam'].includes(e.st)?G.p.x+G.p.w/2:cx;g.fillRect(target-35,floor-8,70,8);g.strokeRect(target-34.5,floor-7.5,69,7)}
  g.restore();
}
function drawBoss(g,e){
  const cx=e.x+e.w/2,fx=e.flash>0,fl=e.face<0;let spr,yy=e.y+e.h;
  if(e.type==='ratking'){const act=e.act==='summon'?'summon':e.act==='throw'?'throw':'';spr=cached('rk'+(Math.floor(G.t*2)%4)+act,()=>ratKing(Math.floor(G.t*2)%4,act));
    if(e.st==='stun'){g.save();g.translate(Math.round(Math.sin(G.t*40)*1.5),0)}
    dspr(g,spr,cx,yy+1,fl,fx);if(e.st==='stun')g.restore();
    if(e.st==='stun'){g.fillStyle='#ffe060';for(let i=0;i<4;i++)g.fillRect(Math.round(cx+Math.cos(G.t*7+i*1.6)*14),Math.round(e.y-2+Math.sin(G.t*7+i*1.6)*3),2,2)}return}
  if(e.type==='chi'&&e.act==='roll'){spr=chiBall(Math.floor(G.t*20)%8);dspr(g,spr,cx,yy,false,fx);return}
  const st={mv:Math.abs(e.vx)>10&&e.ground,run:Math.abs(e.vx)>150,air:e.ground?'':(e.vy<0?'up':'down'),act:e.act==='wind'?'wind':e.act==='atk'?'atk':e.act==='hurt'?'hurt':e.act==='bark'?'bark':''};
  const key={chi:'chi',sp1:'sp1',sp2:'sp2',bull:'bull',shep:'shep'}[e.type],S=e.S,f=Math.floor(e.fr)%8;
  if(e.type==='bull'&&(e.chain||e.ph===1)){const ax=e.anc.x,ay=e.anc.y,nx=cx+e.face*14,ny=e.y+e.h*.55;
    g.fillStyle='#3a2a1a';g.fillRect(Math.round(ax-3),Math.round(ay-22),6,22);g.fillStyle='#5a4028';g.fillRect(Math.round(ax-3),Math.round(ay-22),2,22);g.fillStyle='#8a8a94';
    const n=14;for(let i=0;i<=n;i++){const t=i/n,x=lerp(ax,nx,t),y=lerp(ay-18,ny,t)+Math.sin(t*3.14)*(e.chain?9:3);g.fillRect(Math.round(x),Math.round(y),2,2);if(i%2)g.fillStyle='#c0c0ca';else g.fillStyle='#6a6a74'}}
  if(e.type==='bull'&&!e.chain&&e.ph===2){g.fillStyle='#8a8a94';for(let i=0;i<6;i++)g.fillRect(Math.round(cx-e.face*(6+i*2)),Math.round(e.y+e.h*.5+i*2),2,2);g.fillStyle='#4a3a28';g.fillRect(Math.round(cx-e.face*18),Math.round(e.y+e.h*.5+10),6,10)}
  spr=aniS(key,S,f,st);
  if(e.st==='dizzy'||e.st==='yank'||e.st==='stun'){g.fillStyle='#ffe060';for(let i=0;i<4;i++)g.fillRect(Math.round(cx+Math.cos(G.t*7+i*1.6)*12),Math.round(e.y-3+Math.sin(G.t*7+i*1.6)*3),2,2)}
  dspr(g,spr,cx,yy,fl,fx);
  if(e.type==='shep'&&e.act==='atk'){g.fillStyle='rgba(255,255,255,.35)';for(let i=1;i<5;i++)g.fillRect(Math.round(cx-e.face*(e.w/2+i*5)),Math.round(e.y+e.h*.4+i),4,2)}
}
function drawMarks(g){for(const m of G.mark){if(Math.floor(m.t*12)%2===0){g.fillStyle='rgba(255,60,40,.7)';g.fillRect(Math.round(m.x)-1,Math.round(m.y0),2,H*3)}}}

/* ===================== ГЕНЕРАЦИЯ УРОВНЕЙ ===================== */
const ARENAS={
  ratking:{aw:46,pl:[[7,3,6],[33,3,6],[16,5,14]],ch:12},
  chi:{aw:40,pl:[[3,3,7],[30,3,7],[14,2,12]],ch:11},
  spitz:{aw:50,pl:[[6,3,6],[38,3,6],[20,5,10]],ch:13},
  bull:{aw:44,pl:[[4,3,5],[35,3,5]],ch:13},
  shep:{aw:54,pl:[[5,3,6],[43,3,6],[17,5,6],[31,5,6],[24,7,6]],ch:14}
};
function genRun(def){
  const r=mulberry32(def.seed*7919+13),R=(a,b)=>a+Math.floor(r()*(b-a+1)),th=TH[def.theme],indoor=th.indoor,H=def.H||32;
  const top=[],ceil=[],plats=[],haz=[],ens=[],props=[],secrets=[],trigs=[],arenas=[];
  let g=H-9;const gmin=indoor?13:10,gmax=H-6;
  const col=(gg,cc)=>{top.push(gg);ceil.push(cc===undefined?(indoor?2:0):cc)};
  const add=n=>{for(let i=0;i<n;i++)col(g)};
  const pickT=()=>{let s=0;for(const e of def.en)s+=e[1];let q=r()*s;for(const e of def.en){q-=e[1];if(q<=0)return e[0]}return def.en[0][0]};
  const FLY={fly:1,crow:1};
  const grp=(xa,xb,gy,n)=>{for(let i=0;i<n;i++){const t=pickT(),x=xa+R(0,Math.max(0,xb-xa));ens.push({t,x,gy,air:!!FLY[t],hang:t==='spider'&&indoor&&r()<.6})}};
  let reward=def.wp?def.wp:null,rewardAt=def.w*.5,noteN=0,secN=0,nextCp=40,aN=0;
  const sFlat=len=>{
    const x=top.length;add(len);grp(x+3,x+len-2,g,Math.round(len/10*def.dens));
    if(len>=8&&r()<.7)props.push({t:'crate',x:x+R(2,len-3),gy:g});
    if(len>=8&&r()<.3)props.push({t:'barrel',x:x+R(2,len-3),gy:g});
    if(len>=10&&r()<.5){const pl=R(3,5),pxx=x+R(2,len-pl-2);plats.push({x:pxx,y:g-3,len:pl});props.push({t:'pickup',type:pick(['hp','shell','bullet','hp']),x:pxx+1,gy:g-3})}
    if(reward!==null&&len>=12&&x>rewardAt){const pxx=x+Math.floor(len/2)-2;plats.push({x:pxx,y:g-3,len:4});props.push({t:'pickup',type:'wp'+reward,x:pxx+1,gy:g-3});reward=null}
    if(def.notes&&noteN<def.notes.length&&len>=8&&x>def.w*(.25+noteN*.3)){props.push({t:'note',x:x+R(2,len-3),gy:g,text:def.notes[noteN],title:'ЗАПИСКА'});noteN++}
    if(len>=14&&secN<(def.sec||0)&&r()<.5){const sx=x+len-10;secrets.push({x:sx,gy:g,id:secN,gbone:def.gbone&&secN===0});secN++}
  };
  const sPit=len=>{const x=top.length,hz=(def.theme==='sewer'||def.theme==='basement')?'liq':'spk';for(let i=0;i<len;i++)col(g+2);haz.push({x,len,type:hz,gy:g});
    if(len>=5)plats.push({x:x+Math.floor(len/2)-1,y:g-1,len:2});if(r()<.6)ens.push({t:indoor?'fly':'crow',x:x+Math.floor(len/2),gy:g-3,air:true})};
  const sStairs=()=>{const n=R(2,3),dir=g<=gmin+2?1:(g>=gmax-2?-1:(r()<.5?1:-1));for(let i=0;i<n;i++){g=clamp(g+dir*R(1,2),gmin,gmax);const x=top.length;add(R(4,5));grp(x+1,x+3,g,r()<.6?1:0)}};
  const sPlats=()=>{
    const x=top.length,hz=(def.theme==='sewer'||def.theme==='basement')?'liq':'spk',n=R(4,6);let prev=g,first=true;const start=x;
    for(let i=0;i<n;i++){const len=R(3,4),gap=R(2,3);let row=g-R(0,3);if(first&&row<g-2)row=g-2;if(prev-row>2)row=prev-2;if(row>g-1)row=g-1;
      for(let k=0;k<gap;k++)col(g+2);const px_=top.length;for(let k=0;k<len;k++)col(g+2);plats.push({x:px_,y:row,len});
      if(i%2===1)ens.push({t:pickT(),x:px_+1,gy:row,air:false});if(r()<.35)props.push({t:'pickup',type:pick(['hp','shell','bullet']),x:px_+1,gy:row});prev=row;first=false}
    for(let k=0;k<R(2,3);k++)col(g+2);haz.push({x:start,len:top.length-start,type:hz,gy:g});if(r()<.7)ens.push({t:indoor?'fly':'crow',x:start+6,gy:g-3,air:true});
  };
  const sTunnel=()=>{const len=R(8,12),x=top.length;for(let i=0;i<len;i++){const inner=i>=2&&i<len-2;col(g,inner?g-1:g-3)}
    ens.push({t:'rat',x:x+R(3,len-3),gy:g});ens.push({t:'rat',x:x+R(3,len-3),gy:g});props.push({t:'pickup',type:'hp',x:x+Math.floor(len/2),gy:g})};
  const sClimb=()=>{const n=R(2,3),tg=g-2*n;if(tg<gmin)return sStairs();const x=top.length,w=3+(n-1)*5+4;
    for(let i=0;i<w;i++)col(i>=3+(n-1)*5?tg:g);
    for(let i=1;i<n;i++)plats.push({x:x+3+(i-1)*5,y:g-2*i,len:4});
    ens.push({t:indoor?'fly':pickT(),x:x+4,gy:g,air:indoor});grp(x+1,x+w-1,g,1);g=tg;props.push({t:'pickup',type:'hp',x:x+2,gy:tg+2*n});add(2);props.pop();
  };
  const sDrop=()=>{const dy=R(3,5);if(g+dy>gmax)return sStairs();g+=dy;const x=top.length;add(R(8,10));grp(x+2,x+7,g,1)};
  const sArena=()=>{const len=28,x=top.length;add(len);arenas.push({x,len,gy:g,id:aN++})};
  const sSecretNote=()=>{};
  add(18);const startEnd=top.length;
  const goTo=tg=>{while(g<tg){g=Math.min(tg,g+2);add(4)}while(g>tg){g=Math.max(tg,g-2);add(4)}};
  let aDone=0;
  while(top.length<def.w){
    const x=top.length;
    if(def.arenas&&aDone<def.arenas&&x>def.w*(aDone+1)/(def.arenas+1)){aDone++;sFlat(5);sArena();sFlat(6);continue}
    if(x>=nextCp){props.push({t:'cp',x:x+2,gy:g});sFlat(8);nextCp=x+42;continue}
    const w={flat:3,pit:2.4,plats:1.6,stairs:1.8,tunnel:indoor?1.4:(def.theme==='forest'?.8:.3),climb:1.1,drop:.8};
    let s=0;for(const k in w)s+=w[k];let q=r()*s,seg='flat';for(const k in w){q-=w[k];if(q<=0){seg=k;break}}
    if(seg==='flat')sFlat(R(8,16));else if(seg==='pit'){sPit(R(3,4)+(r()<.25?2:0));sFlat(R(5,7))}
    else if(seg==='plats'){sPlats();sFlat(R(6,8))}else if(seg==='stairs')sStairs();else if(seg==='tunnel'){sTunnel();sFlat(R(5,7))}
    else if(seg==='climb'){sClimb();sFlat(R(5,8))}else if(seg==='drop'){sDrop();sFlat(R(4,6))}
  }
  if(reward!==null){props.push({t:'pickup',type:'wp'+reward,x:top.length-3,gy:g});reward=null}
  const base=H-9;goTo(base);add(10);
  return{top,ceil,plats,haz,ens,props,secrets,arenas,H,g,indoor,def,r,R,startEnd,goTo:null,add,col,getG:()=>g,setG:v=>{g=v}};
}
function addBossArena(D,kind){
  const A=ARENAS[kind==='sp1'?'spitz':kind],{top,ceil,props,plats,ens}=D,g=D.getG(),H=D.H,indoor=D.indoor;
  const ante=8;for(let i=0;i<ante;i++){top.push(g);ceil.push(indoor?2:0)}
  props.push({t:'cp',x:top.length-6,gy:g});props.push({t:'pickup',type:'hp2',x:top.length-4,gy:g});props.push({t:'pickup',type:'shell',x:top.length-3,gy:g});props.push({t:'pickup',type:'bullet',x:top.length-2,gy:g});
  const ax=top.length,cr=g-A.ch;
  for(let i=0;i<A.aw;i++){top.push(g);ceil.push(indoor?cr:0)}
  for(const p of A.pl)plats.push({x:ax+p[0],y:g-p[1],len:p[2]});
  props.push({t:'crate',x:ax+A.aw*.5-6,gy:g});props.push({t:'crate',x:ax+A.aw*.5+6,gy:g});
  return{ax,aw:A.aw,g,cr,kind};
}
function assemble(def,D,ba,extra){
  const H=D.H,W=D.top.length+1,t=new Uint8Array(W*H),indoor=D.indoor,top=D.top,ceil=D.ceil;
  const S=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)t[y*W+x]=v},G0=(x,y)=>x>=0&&y>=0&&x<W&&y<H?t[y*W+x]:1;
  for(let x=0;x<W;x++)for(let y=0;y<H;y++){
    if(x===0||x===W-1){t[y*W+x]=2;continue}
    const tp=top[x],cl=ceil[x];
    if(y>=tp)t[y*W+x]=(y-tp<2)?1:2;else if(y<cl)t[y*W+x]=(y===cl-1)?1:2;
  }
  for(const h of D.haz)for(let i=0;i<h.len;i++){const x=h.x+i,tp=top[x];if(tp===undefined)continue;if(h.type==='liq'){S(x,tp-1,5);S(x,tp-2,5)}else S(x,tp-1,4)}
  for(const p of D.plats)for(let i=0;i<p.len;i++)if(G0(p.x+i,p.y)===0)S(p.x+i,p.y,3);
  const sec={};
  for(const s of D.secrets){
    for(let i=0;i<6;i++){S(s.x+i,s.gy+1,0);S(s.x+i,s.gy+2,0)}
    for(let i=1;i<5;i++){S(s.x+i,s.gy,7);sec[(s.x+i)+','+s.gy]=s.id}
    S(s.x+4,s.gy+2,3);S(s.x+5,s.gy+2,3);
    D.props.push({t:'pickup',type:s.gbone?'gbone':'hp2',x:s.x+1,gy:s.gy+3});D.props.push({t:'pickup',type:'shell',x:s.x+2,gy:s.gy+3});D.props.push({t:'pickup',type:INV.own[3]||INV.own[4]?'bullet':'hp',x:s.x+3,gy:s.gy+3});
  }
  const ents=[],R=D.R;
  for(const e of D.ens){
    const cx=e.x*TS+8;
    if(e.hang){ents.push({k:'en',type:e.t,x:cx,y:ceil[e.x]*TS+14,hang:true});continue}
    const gy=e.air?(e.gy-R(2,4))*TS:(top[e.x]!==undefined&&!e.fixed?Math.min(e.gy,top[e.x]):e.gy)*TS;
    if(top[e.x]===undefined||(!e.air&&top[e.x]>=e.gy+3&&e.gy===D.getG()&&false))continue;
    ents.push({k:'en',type:e.t,x:cx,y:gy});
  }
  for(const p of D.props){
    const x=p.x*TS;let y,o={};
    if(p.t==='crate')y=p.gy*TS-16;else if(p.t==='barrel')y=p.gy*TS-20;else if(p.t==='pickup'){y=p.gy*TS-13;o={type:p.type}}else if(p.t==='cp')y=p.gy*TS-12;else if(p.t==='note'){y=p.gy*TS-14;o={text:p.text,title:p.title}}else{y=p.gy*TS-16;o=p.o||{}}
    ents.push({k:'prop',t:p.t,x,y,o});
  }
  const decorL=decorate(def,D,t,W,H);
  let spawn={x:4*TS,y:top[4]*TS-12};
  const spec={w:W,h:H,t,theme:def.theme,night:!!def.night,name:def.name,decor:decorL.decor,lights:decorL.lights,ents,spawn,sec,secTotal:D.secrets.length,def};
  // арены с волнами
  for(const a of D.arenas){
    const gy=a.gy*TS,sig='ar'+a.id,waves=[],nw=2+(def.id>10?1:0),cnt=3+Math.floor(def.id/5);
    for(let w=0;w<nw;w++){const wv=[];for(let i=0;i<cnt+w;i++){let tt=def.en[Math.floor(D.r()*def.en.length)][0];wv.push(tt)}waves.push(wv)}
    ents.push({k:'prop',t:'gate',x:(a.x+1)*TS,y:gy-4*TS,o:{h:4,sig}});ents.push({k:'prop',t:'gate',x:(a.x+a.len-2)*TS,y:gy-4*TS,o:{h:4,sig}});
    const sp=[];for(let i=0;i<5;i++)sp.push({x:(a.x+8+i*4)*TS,y:gy});
    ents.push({k:'trig',x:(a.x+4)*TS,y:gy-5*TS,w:TS,h:5*TS,fn:'arena',args:{sig,waves,sp,cx:(a.x+a.len/2)*TS,gy,reward:[{type:'hp2'},{type:pick(['shell','bullet'])},{type:'shell'}]}});
  }
  if(ba){
    const gy=ba.g*TS,A=ARENAS[ba.kind==='sp1'||ba.kind==='sp2'?'spitz':ba.kind];
    const ar={x0:(ba.ax+1)*TS,x1:(ba.ax+ba.aw-1)*TS,y0:ba.cr*TS};
    ents.push({k:'prop',t:'gate',x:(ba.ax+1)*TS,y:gy-4*TS,o:{h:4,sig:'boss'}});
    ents.push({k:'trig',x:(ba.ax+5)*TS,y:gy-8*TS,w:TS,h:8*TS,fn:'boss',args:{kind:def.boss,ar,sx:(ba.ax+ba.aw-9)*TS,sy:gy,sig:'boss'}});
    ents.push({k:'prop',t:'exit',x:(ba.ax+ba.aw-3)*TS,y:gy-34,o:{locked:true}});
    spec.boss={kind:def.boss,ar};
  }else if(!extra||!extra.noExit)ents.push({k:'prop',t:'exit',x:(W-6)*TS,y:top[W-6]*TS-34,o:{}});
  if(extra&&extra.ents)for(const e of extra.ents)ents.push(e);
  return spec;
}
function decorate(def,D,t,W,H){
  const r=mulberry32(def.seed*31+7),top=D.top,ceil=D.ceil,decor=[],lights=[],th=def.theme,indoor=D.indoor,flat=x=>top[x-2]===top[x]&&top[x+2]===top[x]&&top[x-1]===top[x]&&top[x+1]===top[x];
  for(let x=4;x<W-5;x+=Math.floor(3+r()*6)){
    const g=top[x];if(g===undefined)continue;const gy=g*TS,cy=ceil[x]*TS,q=r(),open=gy-cy>56,fl=flat(x),px_=x*TS+8;
    if(th==='sewer'||th==='basement'||th==='industrial'){
      const lc=th==='sewer'?[120,210,110]:th==='basement'?[220,120,90]:[170,200,230];
      if(q<.3&&open){decor.push({n:'lamp',x:px_,y:cy+22,a:lc});lights.push({x:px_,y:cy+14,r:78,i:.95,fl:true})}
      else if(q<.45&&fl)decor.push({n:th==='sewer'?'drain':'vent',x:px_,y:gy-(th==='sewer'?0:TS*3)});
      else if(q<.6&&open)decor.push({n:'pipeV',x:px_,y:cy+80});
      else if(q<.72&&open)decor.push({n:'vent',x:px_,y:gy-TS*4});
      else if(q<.82&&open)decor.push({n:'web',x:x*TS,y:cy});
      else if(q<.9&&fl&&th!=='sewer')decor.push({n:'kennel',x:px_,y:gy});
    }else if(th==='cottage'){
      if(q<.2&&open){decor.push({n:'window',x:px_,y:gy-TS*3});lights.push({x:px_,y:gy-TS*5,r:64,i:.5})}
      else if(q<.32&&open)decor.push({n:'frame',x:px_,y:gy-TS*5});
      else if(q<.48&&fl)decor.push({n:'bookcase',x:px_,y:gy});
      else if(q<.6&&fl){decor.push({n:'sofa',x:px_,y:gy})}
      else if(q<.7&&fl)decor.push({n:'plant',x:px_,y:gy});
      else if(q<.8&&open){decor.push({n:'lamp',x:px_,y:cy+22,a:[255,210,130]});lights.push({x:px_,y:cy+14,r:90,i:.9})}
      else if(q<.88&&fl)decor.push({n:'tv',x:px_,y:gy});
    }else{
      if(q<.14&&fl)decor.push({n:th==='forest'?'pine':'tree',x:px_,y:gy});
      else if(q<.26&&fl)decor.push({n:th==='forest'?'pine':'tree',x:px_,y:gy});
      else if(q<.36)decor.push({n:'bush',x:px_,y:gy});
      else if(q<.5&&fl&&th!=='forest')decor.push({n:'fence',x:px_,y:gy});
      else if(q<.58&&fl&&th==='street'){decor.push({n:'streetlamp',x:px_,y:gy});lights.push({x:px_,y:gy-62,r:92,i:1.1,fl:true})}
      else if(q<.64&&fl&&th==='street')decor.push({n:'bench',x:px_,y:gy});
      else if(q<.7&&fl&&th==='street')decor.push({n:'car',x:px_,y:gy});
      else if(q<.76&&fl&&th==='farm')decor.push({n:'hay',x:px_,y:gy});
      else if(q<.8&&fl)decor.push({n:'doghouse',x:px_,y:gy});
      else if(q<.9)decor.push({n:'rock',x:px_,y:gy});
    }
  }
  return{decor,lights};
}
/* ===================== ГОЛОВОЛОМНЫЙ КОТТЕДЖ (уровень 4) ===================== */
function genPuzzle(def){
  const H=26,g=21,ch=12,RW=22,types=['lever','key','plate','crate','timed'],W=14+types.length*RW+14;
  const t=new Uint8Array(W*H),S=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)t[y*W+x]=v};
  for(let x=0;x<W;x++)for(let y=0;y<H;y++){if(x===0||x===W-1||y>=g||y<ch)t[y*W+x]=(y>=g&&y-g<2)?1:2}
  const ents=[],decor=[],lights=[],r=mulberry32(def.seed);
  const E=(k,o)=>ents.push(Object.assign({k},o));const P=(tt,x,y,o)=>E('prop',{t:tt,x,y,o:o||{}});
  const wall=(cx,gapTop,gapRows)=>{for(let y=ch;y<g;y++)if(y<gapTop||y>=gapTop+gapRows)S(cx,y,2)};
  P('cp',3*TS,g*TS-12);E('en',{type:'rat',x:11*TS,y:g*TS});
  P('sign',5*TS,g*TS-16,{text:'КОТТЕДЖ ЗАПЕРТ. ЗНАЧИТ, ПРОБЬЁМСЯ ГОЛОВОЙ — И ЛАПАМИ.'});
  let rx=13;const gl=(x,y)=>lights.push({x,y,r:96,i:.85});
  for(let i=0;i<types.length;i++){
    const tp=types[i],wx=rx+RW,x0=rx+1;
    P('cp',(x0+1)*TS,g*TS-12);
    if(tp==='lever'){wall(wx,g-3,3);P('door',wx*TS,(g-3)*TS,{h:3,sig:'A'});for(let k=0;k<4;k++)S(x0+9+k,g-2,3);P('lever',(x0+11)*TS,(g-2)*TS-16,{sig:'A'});
      E('en',{type:'hamster',x:(x0+14)*TS,y:g*TS});decor.push({n:'window',x:(x0+4)*TS,y:(g-3)*TS},{n:'table',x:(x0+15)*TS,y:g*TS});P('sign',(x0+2)*TS,g*TS-16,{text:'РЫЧАГ НА ПОЛКЕ. ДЁРГАТЬ ТОЛЬКО СТОЯ НА ЗАДНИХ ЛАПАХ (X).'})}
    else if(tp==='key'){wall(wx,g-3,3);P('door',wx*TS,(g-3)*TS,{h:3,keyid:'green',label0:'НУЖЕН ЗЕЛЁНЫЙ КЛЮЧ'});for(let k=0;k<4;k++)S(x0+3+k,g-2,3);for(let k=0;k<4;k++)S(x0+9+k,g-4,3);
      P('key',(x0+11)*TS,(g-4)*TS-10,{kid:'green',col:[80,210,100]});E('en',{type:'rat',x:(x0+15)*TS,y:g*TS});E('en',{type:'spider',x:(x0+8)*TS,y:ch*TS+14,hang:true});decor.push({n:'bookcase',x:(x0+16)*TS,y:g*TS},{n:'frame',x:(x0+5)*TS,y:(g-5)*TS})}
    else if(tp==='plate'){wall(wx,g-3,3);P('door',wx*TS,(g-3)*TS,{h:3,sig:'C'});P('crate',(x0+3)*TS,g*TS-16,{loot:0,indestructible:true});P('plate',(x0+15)*TS,g*TS-6,{sig:'C'});
      E('en',{type:'hamster',x:(x0+10)*TS,y:g*TS});decor.push({n:'sofa',x:(x0+8)*TS,y:g*TS},{n:'tv',x:(x0+17)*TS,y:g*TS});P('sign',(x0+2)*TS,g*TS-16,{text:'НА ПЛИТУ НУЖЕН ГРУЗ. ТОЛКАЙ ЯЩИК — ОН ТЯЖЁЛЫЙ.'})}
    else if(tp==='crate'){wall(wx,g-6,2);P('crate',(x0+7)*TS,g*TS-16,{loot:0,indestructible:true});P('crate',(x0+11)*TS,g*TS-16,{loot:0,indestructible:true});
      decor.push({n:'plant',x:(x0+3)*TS,y:g*TS},{n:'window',x:(x0+14)*TS,y:(g-3)*TS});P('sign',(x0+2)*TS,g*TS-16,{text:'ЯЩИК К СТЕНЕ — И ПРЫГАЙ НА ПОДОКОННИК. НЕ ДАВАЙ ТОЛКНУТЬ ЯЩИК В УГОЛ!'});
      P('pickup',(x0+17)*TS,g*TS-13,{type:'shell'})}
    else{wall(wx,g-3,3);P('door',wx*TS,(g-3)*TS,{h:3,sig:'E'});P('lever',(x0+2)*TS,g*TS-16,{sig:'E',timed:6});
      for(let k=0;k<3;k++){S(x0+9+k,g,0);S(x0+9+k,g+1,4)}
      for(let k=0;k<3;k++){}
      decor.push({n:'bookcase',x:(x0+18)*TS,y:g*TS});P('sign',(x0+4)*TS,g*TS-16,{text:'ДВЕРЬ ОТКРОЕТСЯ НА 6 СЕКУНД. БЕГИ (SHIFT) И ПРЫГАЙ ЧЕРЕЗ ШИПЫ!'})}
    if(i===0||i===3){decor.push({n:'lamp',x:(x0+7)*TS,y:ch*TS+22,a:[255,210,130]});gl((x0+7)*TS,ch*TS+14)}else{decor.push({n:'lamp',x:(x0+16)*TS,y:ch*TS+22,a:[255,210,130]});gl((x0+16)*TS,ch*TS+14)}
    rx=wx;
  }
  P('cp',(rx+2)*TS,g*TS-12);P('pickup',(rx+5)*TS,g*TS-13,{type:'hp2'});P('note',(rx+8)*TS,g*TS-14,{text:'ПЯТЬ ДОМОВ — ПЯТЬ ПСОВ. ЦЕРБЕР СИДИТ В СВОЕЙ КОМНАТЕ НАВЕРХУ. ГЕНЕРАЛ ВСЕМ РАСПОРЯЖАЕТСЯ. НОВЕНЬКИХ ОН ЗАБИРАЕТ К СЕБЕ.',title:'КЛОЧОК БУМАГИ'});
  P('exit',(W-8)*TS,g*TS-34,{});decor.push({n:'window',x:(W-12)*TS,y:(g-3)*TS},{n:'frame',x:(W-16)*TS,y:(g-5)*TS});
  for(let x=4;x<W-4;x+=7)if(r()<.5)decor.push({n:'frame',x:x*TS+8,y:(g-6)*TS});
  const sec={};
  return{w:W,h:H,t,theme:'cottage',night:false,name:def.name,decor,lights,ents,spawn:{x:3*TS,y:g*TS-12},sec,secTotal:0,def,amb:.3};
}
/* ===================== ТУТОРИАЛ ===================== */
function genTutorial(){
  const W=64,H=22,g=17,ch=5,t=new Uint8Array(W*H),S=(x,y,v)=>{if(x>=0&&y>=0&&x<W&&y<H)t[y*W+x]=v};
  for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(x===0||x===W-1||y>=g||y<ch)t[y*W+x]=(y>=g&&y-g<2)?1:2;
  for(let y=ch;y<g-3;y++)S(34,y,2);for(let y=g-3;y<g;y++)S(34,y,0);
  for(let i=0;i<4;i++)S(10+i,g-2,3);for(let i=0;i<4;i++)S(17+i,g-4,3);
  S(26,g-1,1);S(27,g-1,1);
  const ents=[],decor=[],lights=[],P=(tt,x,y,o)=>ents.push({k:'prop',t:tt,x,y,o:o||{}});
  P('door',34*TS,(g-3)*TS,{h:3,keyid:'tut',needStand:true,label0:'ЗАПЕРТО. КЛЮЧИ ГДЕ-ТО В КОМНАТЕ...'});
  P('keys',18*TS+2,(g-4)*TS-12,{kid:'tut'});P('safe',46*TS,g*TS-30,{});
  decor.push({n:'window',x:5*TS,y:(g-3)*TS},{n:'sofa',x:7*TS,y:g*TS},{n:'table',x:12*TS,y:g*TS},{n:'bookcase',x:21*TS,y:g*TS},{n:'frame',x:15*TS,y:(g-6)*TS},{n:'plant',x:30*TS,y:g*TS},{n:'frame',x:29*TS,y:(g-6)*TS},{n:'tv',x:3*TS,y:g*TS},
    {n:'window',x:40*TS,y:(g-3)*TS},{n:'plant',x:57*TS,y:g*TS},{n:'frame',x:50*TS,y:(g-6)*TS},{n:'bookcase',x:54*TS,y:g*TS},{n:'lamp',x:12*TS,y:ch*TS+22,a:[255,210,130]},{n:'lamp',x:42*TS,y:ch*TS+22,a:[255,210,130]},{n:'lamp',x:26*TS,y:ch*TS+22,a:[255,210,130]});
  lights.push({x:12*TS,y:ch*TS+14,r:110,i:.9},{x:26*TS,y:ch*TS+14,r:110,i:.9},{x:42*TS,y:ch*TS+14,r:110,i:.9},{x:5*TS,y:(g-5)*TS,r:60,i:.5},{x:40*TS,y:(g-5)*TS,r:60,i:.5});
  return{w:W,h:H,t,theme:'cottage',night:true,name:'ДОМ',decor,lights,ents,spawn:{x:3*TS,y:g*TS-12},sec:{},secTotal:0,def:{id:0},amb:.32,tutorial:true};
}
/* ===================== СЮЖЕТ И УРОВНИ ===================== */
const C_B='#ffe9a0';
const D=(n,t,c)=>({n,t,c:c||C_B});
const BOSSX={
  ratking:{theme:'sewer',intro:[D('КРЫС КРЫСЕЕВИЧ','КТО ПОСМЕЛ ВТОРГНУТЬСЯ В МОЁ КОРОЛЕВСТВО СЫРА?!','#d9a56a'),D('БОССК','Я просто мимо. К соседям. Подвинься, пожалуйста.'),D('КРЫС КРЫСЕЕВИЧ','МОИ ПОДДАННЫЕ! СЪЕСТЬ ЕГО! ВМЕСТЕ С УШАМИ!','#d9a56a')],
    outro:[D('КРЫС КРЫСЕЕВИЧ','Я ведь… просто хотел… сыра…','#d9a56a'),D('БОССК','Сыра и мне хотелось. Но не так.'),D('БОССК','Вентиляция ведёт прямо в дом. Пора знакомиться с хозяевами.')],
    lines:{2:[D('КРЫС КРЫСЕЕВИЧ','Я ВЛАДЕЮ ВСЕМИ ПОМОЙКАМИ ПОСЁЛКА! ТЫ — ОБЕД!','#d9a56a')],3:[D('КРЫС КРЫСЕЕВИЧ','АААА! ТЫ ИСПОРТИЛ МОЮ КОРОНУ! НИКАКОЙ ПОЩАДЫ!','#d9a56a')]}},
  chi:{theme:'cottage',intro:[D('ЦЕРБЕР','ТЫ КТО ТАКОЙ, ПОНЧИК С УШАМИ?! ЭТО МОЙ ДОМ!','#ffb060'),D('БОССК','Я Босск. Новенький. Ищу хозяина.'),D('ЦЕРБЕР','ТВОЙ ХОЗЯИН У ГЕНЕРАЛА! ВСЕ НОВЕНЬКИЕ ТАМ! А ТЫ — ТЫ БУДЕШЬ ТАМ ПОЗЖЕ!','#ffb060')],
    outro:[D('ЦЕРБЕР','Ладно… ладно! Забирай ошейник! Он даёт кувыркаться. Только не добивай!','#ffb060'),D('БОССК','Генерал, значит. Где он?'),D('ЦЕРБЕР','Дальше по улице. Сначала Шпицы. Потом Кувалда на ферме. Потом сам Генерал. Тебе конец, пончик…','#ffb060')],
    lines:{2:[D('ЦЕРБЕР','ТЫ ДАЖЕ НЕ ПРЕДСТАВЛЯЕШЬ, С КЕМ СВЯЗАЛСЯ! СВОРАЧИВАЮСЬ!','#ffb060')],3:[D('ЦЕРБЕР','А-А-А! КАТИТЬСЯ БУДУ, ПОКА НЕ РАЗДАВЛЮ!!!','#ffb060')]}},
  spitz:{theme:'street',intro:[D('ПУХ','ТЯФ! ТЯФ! ЧУЖАК НА НАШЕМ ДВОРЕ!','#ffffff'),D('ПРАХ','ТЯФ-ТЯФ-ТЯФ! МЫ ЕГО РАЗОРВЁМ!','#ffd890'),D('БОССК','Двое? Отлично. Дробовик любит компанию.')],
    outro:[D('ПРАХ','Генерал… не простит… Кувалда на ферме… он сильнее…','#ffd890'),D('БОССК','Пушистые, но злые. Дальше — лес и ферма.')],lines:{}},
  bull:{theme:'farm',intro:[D('КУВАЛДА','ГРРР. ЦЕПЬ — МОЯ ЛЮБОВЬ. ПОДХОДИ, ГОРОДСКОЙ. ПОПРОБУЙ ДОСТАТЬ.','#d8a878'),D('БОССК','Цепь длинная?'),D('КУВАЛДА','ДОСТАТОЧНО, ЧТОБЫ ТЫ ПОЖАЛЕЛ!','#d8a878')],
    outro:[D('КУВАЛДА','Генерал… в штабе… он держит твоего человека… в подвале…','#d8a878'),D('БОССК','Я иду, хозяин. Держись.')],lines:{2:[D('КУВАЛДА','ЦЕПЬ ЛОПНУЛА?! ТЕПЕРЬ Я СВОБОДЕН!!!','#d8a878')]}},
  shep:{theme:'basement',intro:[D('ГЕНЕРАЛ','Ну здравствуй, городской. Я ждал тебя с первого дня.','#a8c070'),D('БОССК','Где мой хозяин?!'),D('ГЕНЕРАЛ','Здесь. Цел. Новенькие нужны мне для порядка в посёлке.','#a8c070'),D('БОССК','Порядок? Ты называешь это порядком?'),D('ГЕНЕРАЛ','ПСЫ! НА ПОСТЫ! УНИЧТОЖИТЬ НАРУШИТЕЛЯ!','#a8c070')],
    outro:[],lines:{2:[D('ГЕНЕРАЛ','Хорошо… умеешь кусаться. А выдержишь ПРИКАЗ?!','#a8c070')],3:[D('ГЕНЕРАЛ','ОГОНЬ! ОГОНЬ ПО ВСЕМ!!! ПО ВСЕМ КВАДРАТАМ!!!','#a8c070')]}}
};
const LVL=[null,
{id:1,name:'ЛЮК В ПОДЗЕМЬЕ',chap:'ГЛАВА I. КОТТЕДЖ ЦЕРБЕРА',theme:'sewer',seed:101,w:120,dens:.9,en:[['rat',8],['jrat',1]],sec:1,notes:['ДЕНЬ 1. НОВЫЙ ПОСЁЛОК. ХОЗЯИН ПОШЁЛ ЗНАКОМИТЬСЯ С СОСЕДЯМИ. СОСЕДИ УЖЕ ПОЗНАКОМИЛИСЬ С ЕГО ПОРТФЕЛЕМ…'],
  intro:[D('БОССК','Хозяина нет уже три часа. А в посёлке слишком тихо… как перед лаем.'),D('БОССК','Через дворы не пройти — каждая шавка меня уже знает. Но под землёй идут трубы прямо к их домам.'),D('БОССК','Крысы? Переживу. Я бультерьер. Мне даже нравится.')],outro:[D('БОССК','Пахнет сыром и страхом. Дальше труба пошире.')]},
{id:2,name:'СТОЧНАЯ ТРУБА',theme:'sewer',seed:202,w:135,dens:1.1,en:[['rat',6],['bigrat',2],['jrat',2],['fly',2]],sec:1,arenas:1,wp:2,gbone:false,
  intro:[D('БОССК','Эти трубы кишат всем подряд. Крысы стали крупнее, а мухи — размером с голубя.'),D('БОССК','Говорят, тут правит какой-то Король. Он стоит между мной и коттеджем Цербера.')],outro:[D('БОССК','Впереди тронный зал. Судя по запаху, король очень жирный.')]},
{id:3,name:'ТРОН КРЫСЕЕВИЧА',theme:'sewer',seed:303,w:70,dens:1,en:[['rat',6],['bigrat',2],['jrat',3],['fly',2]],boss:'ratking',sec:0,intro:[D('БОССК','Тронный зал. Горы мусора, пахнущие сыром. И кто-то огромный сопит в темноте…')],outro:[]},
{id:4,name:'ТИХИЕ КОМНАТЫ',chap:'',theme:'cottage',seed:404,mode:'puzzle',intro:[D('БОССК','Коттедж. Тихо, чисто… и все двери заперты. Хозяева явно не любят гостей.'),D('БОССК','Зато у меня есть лапы, голова и ящики. Справимся.')],outro:[D('БОССК','Лестница наверх. Оттуда несёт мелкой, злой собачатиной.')]},
{id:5,name:'ХОЗЯЙСКИЙ ДОМ',theme:'cottage',seed:505,w:105,dens:1.2,en:[['hamster',5],['cat',4],['spider',2],['rat',1]],sec:1,arenas:1,boss:'chi',intro:[D('БОССК','Домашние питомцы… Хомяки в шарах, коты, пауки под потолком. Тут целый зоопарк.')],outro:[]},
{id:6,name:'УЛИЦА ТОПОЛИНАЯ',chap:'ГЛАВА II. УЛИЦА ГАВКАЮЩИХ',theme:'street',seed:606,w:140,dens:1.1,en:[['mutt',5],['cat',3],['crow',3],['rat',1]],sec:1,wp:3,notes:['ОБЪЯВЛЕНИЕ: «ПРОПАЛ ЧЕЛОВЕК. НОВЕНЬКИЙ. ВЫСОКИЙ, В КЕПКЕ. ВОЗНАГРАЖДЕНИЕ — КОСТЬ». ПОДПИСЬ: «ПОСЁЛКОВАЯ СТАЯ».'],
  intro:[D('БОССК','Улица Тополиная. Здесь мы шли с хозяином, и отсюда на нас лаяли из-за каждого забора.'),D('БОССК','Теперь у меня есть ошейник, дробовик и очень плохое настроение.')],outro:[D('БОССК','Дворы дальше. Шпицы тявкают где-то там.')]},
{id:7,name:'ЗАБОРЫ И ДВОРЫ',theme:'street',seed:707,w:145,dens:1.2,en:[['mutt',4],['raccoon',3],['cat',2],['crow',2]],sec:2,arenas:1,gbone:true,
  intro:[D('БОССК','Заборы, будки, цепи. Собаки здесь такие же скучные, как их хозяева.')],outro:[D('БОССК','Площадка недалеко. Ночью там особенно неуютно.')]},
{id:8,name:'ПЛОЩАДКА В ТЕМНОТЕ',theme:'street',seed:808,w:150,dens:1.3,night:true,en:[['mutt',4],['raccoon',3],['crow',3],['rat',1]],sec:1,arenas:2,
  intro:[D('БОССК','Детская площадка ночью. Качели скрипят сами по себе, а детей нет. Зато кто-то за мной следит.')],outro:[D('БОССК','Гаражи. Там Шпицы прячут свои «припасы».')]},
{id:9,name:'ГАРАЖИ',theme:'street',seed:909,w:155,dens:1.3,night:true,en:[['mutt',3],['raccoon',3],['rat',3],['doberman',1],['crow',2]],sec:2,wp:5,notes:['НА ДВЕРИ ГАРАЖА: «ДИНАМИТ ДЛЯ ПУШИСТЫХ». ПОДПИСАНО «ГЕНЕРАЛ».'],
  intro:[D('БОССК','Гаражи. Динамит? Ну вот и пригодится. Хозяин обычно говорил: «Босск, не приноси домой»… но тут я только приношу.')],outro:[D('БОССК','Двор Шпицев. Слышу тявканье.')]},
{id:10,name:'ДВОР ШПИЦЕВ',theme:'street',seed:1010,w:80,dens:1.2,en:[['mutt',4],['cat',2],['crow',3],['doberman',1]],boss:'sp1',sec:0,intro:[D('БОССК','Белый забор, белые собачки. Два пушистых комка с большими зубами.')],outro:[]},
{id:11,name:'ОПУШКА',chap:'ГЛАВА III. ЛЕСНАЯ СТОРОНА',theme:'forest',seed:1111,w:145,dens:1.2,en:[['fox',4],['crow',3],['boar',1],['wolf',2]],sec:1,
  intro:[D('БОССК','Лес за посёлком. Здесь тропа к ферме Кувалды. Темно, сыро, и кто-то воет.')],outro:[D('БОССК','Сторожка егеря впереди. Вдруг там что-нибудь полезное.')]},
{id:12,name:'ГЛУХАЯ ЧАЩА',theme:'forest',seed:1212,w:155,dens:1.4,night:true,en:[['wolf',4],['fox',3],['spider',2],['boar',2]],sec:2,arenas:1,wp:4,notes:['СТОРОЖКА ЕГЕРЯ. НА СТОЛЕ ЗАПИСКА: «ОСТАВИЛ АВТОМАТ. ЕСЛИ ВСТРЕТИШЬ ГЕНЕРАЛА — НЕ ВЕРЬ ЕГО УЛЫБКЕ».'],
  intro:[D('БОССК','Чаща. Ничего не видно, зато всё слышно. Волки поют, а я — не подпеваю.')],outro:[D('БОССК','Ферма. Вижу вышку и силос.')]},
{id:13,name:'ЗАБРОШЕННАЯ ФЕРМА',theme:'farm',seed:1313,w:150,dens:1.3,en:[['goose',4],['boar',2],['rat',3],['mutt',2]],sec:2,arenas:1,
  intro:[D('БОССК','Заброшенная ферма. Гуси шипят, кабаны хрюкают. Обычный вечер.')],outro:[D('БОССК','Карьер дальше. Цепь Кувалды слышна оттуда.')]},
{id:14,name:'КАРЬЕР',theme:'industrial',seed:1414,w:150,dens:1.4,en:[['raccoon',3],['doberman',3],['spider',2],['rat',2],['fly',2]],sec:2,arenas:2,
  intro:[D('БОССК','Карьер. Пыль, камни, шипы. Кувалда где-то рядом — слышу, как гремит цепь.')],outro:[D('БОССК','Двор. Вижу будку размером с сарай.')]},
{id:15,name:'ДВОР КУВАЛДЫ',theme:'farm',seed:1515,w:80,dens:1.3,en:[['goose',3],['boar',2],['mutt',3],['doberman',1]],boss:'bull',sec:0,intro:[D('БОССК','Двор. Огромная будка, огромный столб и огромная цепь. И что-то огромное дышит у столба.')],outro:[]},
{id:16,name:'НОЧНОЙ ПОСЁЛОК',chap:'ГЛАВА IV. СТОРОЖЕВОЙ ПОСТ',theme:'street',seed:1616,w:160,dens:1.5,night:true,en:[['doberman',4],['mutt',3],['crow',3],['cat',2]],sec:2,arenas:2,
  intro:[D('БОССК','Генерал поднял всех по тревоге. Доберманы на каждом углу. Но я уже слишком близко.')],outro:[D('БОССК','Склад. Здесь он прячет что-то важное.')]},
{id:17,name:'СКЛАД',theme:'industrial',seed:1717,w:160,dens:1.5,en:[['doberman',4],['rat',3],['fly',3],['spider',2],['bigrat',1]],sec:2,arenas:2,notes:['ЖУРНАЛ ГЕНЕРАЛА: «НОВЕНЬКИЙ №5 — В ПОДВАЛЕ. СОПРОТИВЛЯЕТСЯ. ПРОСИТ СВОЮ СОБАКУ».'],
  intro:[D('БОССК','Склад. Ящики, цепи, рычащие тени. Это не склад. Это казарма.')],outro:[D('БОССК','Питомник рядом. Клетки… я их чую.')]},
{id:18,name:'ПИТОМНИК',theme:'basement',seed:1818,w:160,dens:1.5,en:[['doberman',4],['mutt',3],['wolf',2],['fly',3]],sec:2,arenas:2,
  intro:[D('БОССК','Питомник. Клетки… пустые, но на каждой — следы человеческой руки. Хозяин, ты был здесь…')],outro:[D('БОССК','Подвал штаба. Вниз.')]},
{id:19,name:'ПОДВАЛ ШТАБА',theme:'basement',seed:1919,w:165,dens:1.6,night:true,en:[['spider',3],['fly',3],['doberman',3],['bigrat',2],['rat',3]],sec:2,arenas:2,
  intro:[D('БОССК','Подвал. Темнота и паутина. Что-то шуршит под потолком. Хозяин где-то здесь.')],outro:[D('БОССК','Дверь Генерала. Всё, хватит бродить. Время знакомиться.')]},
{id:20,name:'ШТАБ ГЕНЕРАЛА',theme:'basement',seed:2020,w:60,dens:1.4,en:[['doberman',4],['mutt',2],['wolf',2]],boss:'shep',sec:0,intro:[D('БОССК','Вот и штаб. За этой дверью — Генерал. И, кажется, хозяин.')],outro:[]}
];
const BOSSKIND={ratking:'ratking',chi:'chi',sp1:'spitz',bull:'bull',shep:'shep'};
function makeSpec(i){
  const def=LVL[i];def.idx=i;
  if(def.mode==='puzzle')return genPuzzle(def);
  const D2=genRun(def);let ba=null;
  if(def.boss)ba=addBossArena(D2,def.boss);
  const spec=assemble(def,D2,ba);
  return spec;
}
/* ===================== ТРИГГЕРЫ ===================== */
TRG.arena=function(o){
  const a=o.args;G.sig[a.sig]=1e9;sfx('chain');banner('БОЙ!','УНИЧТОЖЬ ВСЕХ');shake(3);
  G.arena={sig:a.sig,waves:a.waves,sp:a.sp,wi:0,alive:[],t:0,state:'spawn',reward:a.reward,cx:a.cx,gy:a.gy};
};
function updArena(dt){
  const A=G.arena;if(!A)return;A.t+=dt;
  A.alive=A.alive.filter(e=>!e.dead);
  if(A.state==='spawn'&&A.t>.7){
    const w=A.waves[A.wi];sfx('roar',.4);
    for(const t of w){const s=pick(A.sp),air=t==='fly'||t==='crow',e=spawnEnemy(t,s.x+rr(-10,10),air?s.y-70:s.y,{});e.st='chase';e.alert=12;e.noLoot=Math.random()<.5;A.alive.push(e);dust(s.x,s.y,5)}
    A.state='fight';
  }else if(A.state==='fight'&&A.alive.length===0){
    A.wi++;A.t=0;if(A.wi>=A.waves.length){A.state='done';G.sig[A.sig]=0;sfx('win');banner('ПУТЬ СВОБОДЕН','ЗАБЕРИ НАГРАДУ');
      A.reward.forEach((r,i)=>G.pr.push(mkProp('pickup',A.cx-30+i*30,A.gy-90,{type:r.type,phys:true,vy:-60})));G.arena=null}
    else{A.state='spawn';ftext(G.p.x,G.p.y-20,'ВОЛНА '+(A.wi+1),'#ff8')}
  }
}
TRG.boss=function(o){
  const a=o.args,X=BOSSX[BOSSKIND[a.kind]||a.kind];G.sig[a.sig]=1e9;sfx('chain');
  G.bossLines=null;
  G.cine=true;G.camT={x:a.sx-80,y:a.sy-60};G.bossFight=true;
  const spawn=()=>{
    G.bosses=[];
    if(a.kind==='sp1'){spawnBoss('sp1',a.sx-30,a.sy,a.ar);spawnBoss('sp2',a.sx+30,a.sy,a.ar);G.bossLines={sp1:{},sp2:{}}}
    else{spawnBoss(a.kind,a.sx,a.sy,a.ar);const k=a.kind;G.bossLines={};G.bossLines[k]=X.lines||{}}
    dust(a.sx,a.sy,8);shake(4);
  };
  G.onBossDown=function(e){
    G.bossFight=false;G.sig[a.sig]=0;
    if(a.kind==='chi')G.pr.push(mkProp('pickup',e.x+e.w/2-7,e.y,{type:'collar',phys:true,vy:-200}));
    G.pr.push(mkProp('pickup',a.sx-60,a.sy-40,{type:'hp2',phys:true,vy:-100}));
    for(const ex of G.pr)if(ex.t==='exit')ex.locked=false;
    runScript([{w:1.4},{say:X.outro||[]},{fn:()=>{G.cine=false;G.camT=null;banner('ПУТЬ ОТКРЫТ','ВЫХОД СПРАВА');musicWant(TH[L.theme].music,false)}}]);
    G.cine=true;
  };
  runScript([{w:.5},{say:X.intro},{fn:spawn},{w:1},{fn:()=>{G.cine=false;G.camT=null;musicWant(TH[L.theme].music,true);banner(G.bosses.map(b=>b.name).join(' И '),'БОСС')}}]);
  spawn();
  // spawn() выше вызван сразу, чтобы боссы были видны в диалоге; убираем повтор из сценария
  G.script.steps=G.script.steps.filter(s=>s.fn!==spawn);
};
TRG.hint=function(o){banner(o.args.a,o.args.b)};

/* ===================== СОСТОЯНИЕ ИГРЫ ===================== */
let godMode=false;
let state='title',lastCP=null,SAVE={unlocked:1,inv:null,done:false},CUT=null,MENU={sel:0,items:[]},pauseSel=0,errMsg='',winT=0,selLvl=1;
function newG(){return{t:0,p:null,en:[],pr:[],pj:[],pt:[],corp:[],bombs:[],fl:[],mark:[],bosses:[],lights:[],solids:[],sig:{},cx:0,cy:0,rx:0,ry:0,sh:0,hs:0,flash:0,stats:{kills:0,secrets:0,time:0},tut:null,cine:false,dlg:null,script:null,cp:null,usedMouse:false,ban:null,hpMul:1,secFound:{},arena:null,fade:null,fadeIn:1,card:null,bossFight:false,bossDown:false}}
function loadSave(){try{const s=JSON.parse(localStorage.getItem('mlb_save')||'null');if(s){SAVE=Object.assign(SAVE,s)}}catch(e){}}
function writeSave(){try{localStorage.setItem('mlb_save',JSON.stringify(SAVE))}catch(e){}}
loadSave();
const humS=(pose,f)=>cached('h'+pose+f,()=>humanSpr(pose,f));
function invForLevel(n){
  INV=newInv();INV.own[1]=true;
  for(let j=1;j<n;j++){const d=LVL[j];if(d&&d.wp)INV.own[d.wp]=true}
  if(n>5)INV.collar=true;INV.maxhp=100+(n>7?10:0)+(n>12?10:0);INV.wp=1;
}
function startLevel(i,useCP){
  const spec=i===0?genTutorial():makeSpec(i);
  buildLevel(spec);const prevStats=G&&G.lvl===i&&useCP?G.stats:null;
  G=newG();G.lvl=i;G.hpMul=i===0?1:1+i*.02;if(prevStats)G.stats=prevStats;
  const cp=useCP&&lastCP&&lastCP.lvl===i?lastCP:null;
  if(cp)INV=JSON.parse(JSON.stringify(cp.inv));
  if(i>0)restock();
  for(const e of spec.ents){
    const old=cp&&e.x<cp.x-20;
    if(e.k==='en'){if(old)continue;const x=spawnEnemy(e.type,e.x,e.y,{hang:e.hang})}
    else if(e.k==='prop'){
      if(old&&['crate','barrel','pickup','note','key','keys','sign'].includes(e.t))continue;
      const o=mkProp(e.t,e.x,e.y,e.o);if(old&&(e.t==='door'||e.t==='gate')){o.open=true;o.openT=1;if(e.t==='gate')o.sig='none'}
      if(e.t==='cp'&&cp&&Math.abs(e.x+1-cp.x)<4)o.on=true;if(e.t==='lever'&&old){o.on=true}
      G.pr.push(o);
    }else if(e.k==='trig'){const o=mkProp('trig',e.x,e.y,{w:e.w,h:e.h,fn:e.fn,args:e.args});if(old)o.done=true;G.pr.push(o)}
  }
  for(const o of G.pr)if(o.t==='door'&&o.sig&&cp&&o.x<cp.x-20)G.sig[o.sig]=1e9;
  G.p=mkPlayer(cp?cp.x:spec.spawn.x,cp?cp.y:spec.spawn.y);G.p.hp=cp?cp.hp:INV.maxhp;G.p.wp=INV.wp;
  if(cp)G.cp=cp;
  G.bosses=[];G.spec=spec;
  if(i===0){G.tut={};G.forceStand=false;INV=newInv()}
  updCam(0,true);G.fadeIn=1;
  musicWant(TH[spec.theme].music,false);state='play';
  const def=LVL[i];
  if(i>0&&!cp){G.card={t:3.2,a:def.chap||'',b:'УРОВЕНЬ '+i,c:def.name};G.pendingIntro=def.intro}
  else if(i>0&&cp){G.card={t:1.4,a:'',b:'КОНТРОЛЬНАЯ ТОЧКА',c:def.name}}
}
function restartFromCP(){startLevel(G.lvl,true)}
function saveProgress(n){SAVE.unlocked=Math.max(SAVE.unlocked,Math.min(20,n));SAVE.inv=JSON.parse(JSON.stringify(INV));writeSave()}
function finishLevel(){
  if(G.done)return;G.done=true;G.cine=true;G.camT=null;sfx('win');const def=LVL[G.lvl];saveProgress(G.lvl+1);
  const after=()=>{if(G.lvl>=20)startEnding();else{state='win';winT=0}};
  if(def&&def.outro&&def.outro.length)runScript([{w:.4},{say:def.outro},{fn:after}]);else runScript([{w:.5},{fn:after}]);
}
/* ===================== ДИАЛОГИ И СКРИПТЫ ===================== */
function say(lines,cb){if(!lines||!lines.length){cb&&cb();return}G.dlg={lines,i:0,ch:0,cb}}
function runScript(steps){G.script={steps,i:0,t:0,started:false}}
function updScript(dt){
  const s=G.script;if(!s||G.dlg)return;const st=s.steps[s.i];if(!st){G.script=null;return}
  if(st.w!==undefined){s.t+=dt;if(s.t>=st.w){s.i++;s.t=0}}
  else if(st.say){if(!s.started){if(!st.say.length){s.i++;return}s.started=true;say(st.say)}else{s.started=false;s.i++}}
  else if(st.fn){s.i++;st.fn()}
  else s.i++;
}
function updDlg(dt){
  const d=G.dlg,ln=d.lines[d.i];d.ch+=dt*48;
  const adv=kp('Space','Enter','KeyE')||mouse.clicked;
  if(adv){if(d.ch<ln.t.length)d.ch=ln.t.length;else{sfx('click',.5);d.i++;d.ch=0;if(d.i>=d.lines.length){const cb=d.cb;G.dlg=null;if(cb)cb()}}}
}
function portraitOf(n){
  switch(n){
    case'БОССК':return{c:dogS({mode:'q',f:0,collar:INV.collar}),x:38,y:13};
    case'КРЫС КРЫСЕЕВИЧ':return{c:cached('rkp',()=>ratKing(0,'')),x:56,y:24};
    case'ЦЕРБЕР':{const S=AN.chihuahua;return{c:aniS('chi',S,0,{}),x:S.hx,y:S.hy}}
    case'ПУХ':{const S=AN.spitz1;return{c:aniS('sp1',S,0,{}),x:S.hx,y:S.hy}}
    case'ПРАХ':{const S=AN.spitz2;return{c:aniS('sp2',S,0,{}),x:S.hx,y:S.hy}}
    case'КУВАЛДА':{const S=AN.bulldog;return{c:aniS('bull',S,0,{}),x:S.hx,y:S.hy}}
    case'ГЕНЕРАЛ':{const S=AN.shepherd;return{c:aniS('shep',S,0,{}),x:S.hx,y:S.hy}}
    case'ХОЗЯИН':return{c:humS('stand',0),x:19,y:12};
  }
  return null;
}
function drawDialog(){
  const d=G.dlg,ln=d.lines[d.i],x=16,y=190,w=448,h=72;
  ctx.fillStyle='rgba(6,4,12,.93)';ctx.fillRect(x,y,w,h);ctx.fillStyle=ln.c||C_B;ctx.fillRect(x,y,w,1);ctx.fillRect(x,y+h-1,w,1);ctx.fillRect(x,y,1,h);ctx.fillRect(x+w-1,y,1,h);
  const pr=portraitOf(ln.n);let tx=x+10;
  if(pr){ctx.fillStyle='#14101c';ctx.fillRect(x+6,y+8,52,56);ctx.fillStyle=ln.c||C_B;ctx.fillRect(x+5,y+7,54,1);ctx.fillRect(x+5,y+64,54,1);ctx.fillRect(x+5,y+7,1,58);ctx.fillRect(x+58,y+7,1,58);
    ctx.save();ctx.beginPath();ctx.rect(x+6,y+8,52,56);ctx.clip();ctx.drawImage(pr.c,Math.round(x+32-pr.x),Math.round(y+36-pr.y));ctx.restore();tx=x+68}
  txt(ln.n,tx,y+8,ln.c||C_B);
  const lines=wrapText(ln.t.slice(0,Math.floor(d.ch)),w-(tx-x)-12);
  const full=wrapText(ln.t,w-(tx-x)-12);let yy=y+22;
  for(let i=0;i<full.length;i++){const s=lines[i]||'';txt(s,tx,yy,'#f4ecdc');yy+=11}
  if(d.ch>=ln.t.length&&Math.floor(G.t*3)%2===0)txt('E / ПРОБЕЛ',x+w-8,y+h-12,'#8a8296',1,'r');
}
/* ===================== ТУТОРИАЛ ===================== */
function tutHint(){
  const t=G.tut;if(t.gunTaken)return'';
  if(!(t.moved>120))return'ХОДИТЬ: A / D (ИЛИ СТРЕЛКИ)';
  if(!(t.ran>.7))return'БЕЖАТЬ: ЗАЖМИ SHIFT И ИДИ';
  if(!t.jumped)return'ПРЫГАТЬ: ПРОБЕЛ (ИЛИ W)';
  if(!t.barked)return'ЛАЯТЬ: F';
  if(!t.gotKeys)return'МИНИ-ПАРКУР: НА СТОЛ, ПОТОМ НА ПОЛКУ. ВОЗЬМИ КЛЮЧИ В ЗУБЫ: E';
  if(!t.doorOpen)return'СПРЫГНИ ВНИЗ. ВСТАНЬ НА ЗАДНИЕ ЛАПЫ (X) И ОТКРОЙ ДВЕРЬ (E)';
  if(!t.safeOpen)return'В КОМНАТЕ — СЕЙФ. СТОЯ НА ЗАДНИХ ЛАПАХ С КЛЮЧАМИ, ОТКРОЙ ЕГО (E)';
  return'СКИНЬ СВЯЗКУ (G). ПОТОМ ВОЗЬМИ ДРОБОВИК (E)';
}
function tutGetGun(){
  const p=G.p;if(G.tut.gunTaken)return;G.tut.gunTaken=true;
  if(p.hold){const h=p.hold;p.hold=null;h.held=false;h.x=p.x-12;h.y=p.y+2;h.vx=-40;h.vy=-60}
  INV.own[1]=true;INV.mag[1]=6;INV.res.shell=14;INV.wp=1;p.wp=1;sfx('pickup');G.cine=true;G.forceStand=true;p.vx=0;p.face=1;
  for(const o of G.pr)if(o.t==='safe')o.taken=true;
  runScript([{w:.7},{fn:()=>{setStance(G.p,true)}},{w:.7},
    {say:[D('БОССК','Я стою на двух лапах. Держу ружьё. Хозяин, да я эволюционировал!')]},
    {fn:()=>{G.p.pumpT=.5;G.pendingPump=.18;shake(2)}},{w:1.3},
    {fn:()=>{banner('ДРОБОВИК «МУРКА»','ЛКМ — СТРЕЛЬБА, ПРИЦЕЛ — МЫШЬЮ, R — ПЕРЕЗАРЯДКА')}},{w:.8},
    {say:[D('БОССК','Теперь-то те псы погавкают…')]},{w:.5},
    {fn:()=>{G.fade={t:0,d:1.4,cb:()=>{saveProgress(1);startLevel(1)}}}}]);
}
/* ===================== ОБНОВЛЕНИЕ ИГРЫ ===================== */
function updateGame(dt){
  G.t+=dt;
  if(G.fade){G.fade.t+=dt;if(G.fade.t>=G.fade.d){const cb=G.fade.cb;G.fade=null;if(cb)cb();return}}
  if(G.fadeIn>0)G.fadeIn=Math.max(0,G.fadeIn-dt*1.6);
  if(G.card){G.card.t-=dt;if(G.card.t<=0){G.card=null;if(G.pendingIntro){const it=G.pendingIntro;G.pendingIntro=null;say(it)}}if(G.card){updCam(dt);return}}
  if(G.hs>0){G.hs-=dt;G.sh*=.9;return}
  updScript(dt);
  if(G.dlg){updDlg(dt);return}
  if(G.flash>0)G.flash-=dt;
  if(G.ban){G.ban.t-=dt;if(G.ban.t<=0)G.ban=null}
  if(!G.cine&&!G.done)G.stats.time+=dt;
  G.inter=G.cine?null:nearInter();
  updPlayer(dt);updProps(dt);
  for(const e of G.en)if(!e.dead)updEnemy(e,dt);
  if(G.en.some(e=>e.dead))G.en=G.en.filter(e=>!e.dead);
  G.bosses=G.bosses.filter(b=>!b.dead||true);
  updProj(dt);updMarks(dt);updCorpses(dt);updParts(dt);updArena(dt);
  if(G.pendingPump>0){G.pendingPump-=dt;if(G.pendingPump<=0){sfx('pump');ejectShell(G.p)}}
  if(G.pj.some(b=>b.delay>0))for(const b of G.pj)if(b.delay>0)b.delay-=dt;
  if(G.tut)G.tutText=tutHint();
  const p=G.p;
  if(p.dead&&p.deadT>1.7){lastCP=lastCP&&lastCP.lvl===G.lvl?lastCP:null;state='dead'}
  if(G.cp&&G.cp!==lastCP){lastCP=Object.assign({lvl:G.lvl},G.cp)}
  updCam(dt);
  // подсказки (таблички)
  G.sign=null;for(const o of G.pr)if(o.t==='sign'&&Math.abs(o.x+8-(p.x+p.w/2))<36&&Math.abs(o.y-p.y)<40){G.sign=o.text;break}
}
/* ===================== HUD ===================== */
function box(x,y,w,h,c){ctx.fillStyle='rgba(6,4,12,.8)';ctx.fillRect(x,y,w,h);ctx.fillStyle=c||'#5a4a3a';ctx.fillRect(x,y,w,1);ctx.fillRect(x,y+h-1,w,1);ctx.fillRect(x,y,1,h);ctx.fillRect(x+w-1,y,1,h)}
function drawHUD(){
  const p=G.p;
  if(G.flash>0){ctx.fillStyle='rgba(200,10,20,'+Math.min(.45,G.flash)+')';ctx.fillRect(0,0,W,H)}
  if(p.hp<INV.maxhp*.3&&!p.dead){const a=.12+.1*Math.sin(G.t*6);ctx.fillStyle='rgba(160,0,10,'+a+')';ctx.fillRect(0,0,W,6);ctx.fillRect(0,H-6,W,6);ctx.fillRect(0,0,6,H);ctx.fillRect(W-6,0,6,H)}
  if(G.cine){ctx.fillStyle='#000';ctx.fillRect(0,0,W,26);ctx.fillRect(0,H-26,W,26)}
  if(!G.cine||G.dlg){
    if(!G.cine){
      box(6,6,112,13);const w=Math.max(0,Math.round(108*p.hp/INV.maxhp));ctx.fillStyle='#3a0a10';ctx.fillRect(8,8,108,9);ctx.fillStyle='#b01c26';ctx.fillRect(8,8,w,9);ctx.fillStyle='#e2434c';ctx.fillRect(8,8,w,3);ctx.fillStyle='#6a0e16';ctx.fillRect(8,15,w,2);
      txt(Math.ceil(p.hp)+' / '+INV.maxhp,62,9,'#fff',1,'c');
      const wp=WP[p.wp];box(6,22,112,22);txt(wp.n,10,25,'#ffe9a0');
      if(p.wp===5)txt('ШТУК: '+INV.res.dyn,10,35,INV.res.dyn>0?'#fff':'#f55');
      else if(wp.ammo){const mg=INV.mag[p.wp],rs=INV.res[wp.ammo];txt(mg+' / '+rs,10,35,mg<=0?'#f55':'#fff');if(p.rl>0)txt('ПЕРЕЗАРЯДКА',114,35,'#fc6',1,'r')}
      else txt(p.wp===0?'КЛЫКИ БЕЗ ПАТРОНОВ':'ЖЕЛЕЗКА',10,35,'#8a8296');
      txt('1-6 ОРУЖИЕ',114,35,'#6a6478',1,'r');
      let ox=6;box(ox,47,56,12);ctx.fillStyle='#2a2a3a';ctx.fillRect(ox+2,56,52,2);ctx.fillStyle='#6cf';ctx.fillRect(ox+2,56,Math.round(52*(1-clamp(p.barkCd/2.2,0,1))),2);txt('F ГАВ',ox+4,49,'#bfe');
      if(INV.collar){box(64,47,54,12);ctx.fillStyle='#2a2a3a';ctx.fillRect(66,56,50,2);ctx.fillStyle='#f66';ctx.fillRect(66,56,Math.round(50*(1-clamp(p.rollCd/.75,0,1))),2);txt('C ПЕРЕКАТ',68,49,'#fbb')}
      const nm=L.name;box(W-6-tw(nm)-10,6,tw(nm)+10,13);txt(nm,W-11,9,'#d8cfc0',1,'r');
      txt('УБИТО '+G.stats.kills,W-8,21,'#a89a8a',1,'r');
    }
    const bl=G.bosses.filter(b=>!b.dead||b.hp>0);
    if(G.bossFight&&G.bosses.length&&!G.cine){const alive=G.bosses.filter(b=>!b.dead),tot=G.bosses.reduce((a,b)=>a+b.mhp,0),cur=G.bosses.reduce((a,b)=>a+Math.max(0,b.hp),0);
      const bw=300,bx=(W-bw)/2,by=H-24;box(bx-4,by-12,bw+8,22,'#8a2a2a');txt(G.bosses.map(b=>b.name).join(' + '),W/2,by-9,'#ffd0c0',1,'c');ctx.fillStyle='#2a0a0e';ctx.fillRect(bx,by,bw,6);ctx.fillStyle='#c42030';ctx.fillRect(bx,by,Math.round(bw*cur/tot),6);ctx.fillStyle='#ff6a70';ctx.fillRect(bx,by,Math.round(bw*cur/tot),2)}
    if(G.ban&&!G.cine){const a=clamp(G.ban.t,0,1);ctx.globalAlpha=a;box(W/2-130,34,260,G.ban.b?28:18,'#a08040');txt(G.ban.a,W/2,38,'#ffe9a0',1,'c');if(G.ban.b)txt(G.ban.b,W/2,50,'#c8bca4',1,'c');ctx.globalAlpha=1}
    if(G.tut&&G.tutText&&!G.cine){const t=G.tutText,w=tw(t)+16;box(W/2-w/2,6,w,16,'#a08040');txt(t,W/2,11,'#ffe9a0',1,'c')}
    if(G.sign&&!G.cine&&!G.dlg){const ls=wrapText(G.sign,300),h=ls.length*10+8;box(W/2-160,H-h-20,320,h,'#8a7a4a');ls.forEach((s,i)=>txt(s,W/2,H-h-16+i*10,'#f0e4c0',1,'c'))}
    if(!G.cine&&!p.dead&&p.stand&&G.usedMouse&&p.wp>0&&!G.dlg){const x=Math.round(mouse.x),y=Math.round(mouse.y);ctx.fillStyle='#fff';ctx.fillRect(x-4,y,3,1);ctx.fillRect(x+2,y,3,1);ctx.fillRect(x,y-4,1,3);ctx.fillRect(x,y+2,1,3);ctx.fillStyle='#f44';ctx.fillRect(x,y,1,1)}
  }
  if(G.dlg)drawDialog();
  if(G.card){const c=G.card,a=clamp(Math.min(c.t,3.2-c.t+.01)*2.5,0,1);ctx.fillStyle='rgba(0,0,0,'+Math.min(1,a+.0)+')';ctx.fillRect(0,0,W,H);ctx.globalAlpha=a;
    if(c.a)txt(c.a,W/2,92,'#c0a060',1,'c');txt(c.b,W/2,112,'#8a8296',1,'c');txt(c.c,W/2,128,'#ffe9a0',2,'c');ctx.globalAlpha=1}
  if(G.fadeIn>0){ctx.fillStyle='rgba(0,0,0,'+G.fadeIn+')';ctx.fillRect(0,0,W,H)}
  if(G.fade){ctx.fillStyle='rgba(0,0,0,'+clamp(G.fade.t/G.fade.d,0,1)+')';ctx.fillRect(0,0,W,H)}
}
/* ===================== КАТ-СЦЕНЫ ===================== */
const GY=212;
function bubble(x,y,s,col){
  const ls=wrapText(s,150),w=Math.max(...ls.map(tw))+10,h=ls.length*10+6;x=Math.round(x-w/2);y=Math.round(y-h-6);
  ctx.fillStyle='#f4efe2';ctx.fillRect(x,y,w,h);ctx.fillStyle='#14101c';ctx.fillRect(x,y,w,1);ctx.fillRect(x,y+h-1,w,1);ctx.fillRect(x,y,1,h);ctx.fillRect(x+w-1,y,1,h);
  ctx.fillStyle='#f4efe2';ctx.fillRect(x+w/2-2,y+h,5,2);ctx.fillRect(x+w/2-1,y+h+2,3,2);ctx.fillStyle='#14101c';ctx.fillRect(x+w/2-3,y+h,1,2);ctx.fillRect(x+w/2+3,y+h,1,2);ctx.fillRect(x+w/2-2,y+h+2,1,2);ctx.fillRect(x+w/2+2,y+h+2,1,2);ctx.fillRect(x+w/2-1,y+h+4,3,1);
  ls.forEach((l,i)=>txt(l,x+5,y+4+i*10,col||'#14101c',1,'l',false));
}
function groundBand(cx,kind){
  if(kind==='city'){ctx.fillStyle='#4a4656';ctx.fillRect(0,GY-6,W,10);ctx.fillStyle='#6e6a80';ctx.fillRect(0,GY-6,W,1);ctx.fillStyle='#37333f';for(let x=-(cx%28|0);x<W;x+=28)ctx.fillRect(x,GY-5,1,9);ctx.fillStyle='#1c1a22';ctx.fillRect(0,GY+4,W,H);ctx.fillStyle='#2e2a38';ctx.fillRect(0,GY+4,W,2);ctx.fillStyle='#8a7a40';for(let x=-(cx%40|0);x<W;x+=40)ctx.fillRect(x,GY+30,22,2)}
  else{ctx.fillStyle='#3a5a2a';ctx.fillRect(0,GY-8,W,8);ctx.fillStyle='#4e7a38';ctx.fillRect(0,GY-8,W,1);for(let x=-(cx%12|0);x<W;x+=12){ctx.fillStyle='#5a8a40';ctx.fillRect(x+3,GY-10,1,3);ctx.fillRect(x+8,GY-9,1,2)}ctx.fillStyle='#6a5a44';ctx.fillRect(0,GY,W,H);ctx.fillStyle='#7a6a52';ctx.fillRect(0,GY,W,1);for(let x=-(cx%23|0);x<W;x+=23){ctx.fillStyle='#544632';ctx.fillRect(x,GY+6+(x*7%11),3,1);ctx.fillStyle='#867658';ctx.fillRect(x+9,GY+14+(x*3%9),2,1)}}
}
function leash(ox,oy,dx,dy){ctx.fillStyle='#1a1418';const n=20;for(let i=0;i<=n;i++){const t=i/n;ctx.fillRect(Math.round(lerp(ox,dx,t)),Math.round(lerp(oy,dy,t)+Math.sin(t*3.14)*4),1,1)}}
const VW=[{x:760,k:'bull',s:'ЭЙ, ГОРОДСКОЙ! ТУТ МОЯ УЛИЦА!'},{x:1320,k:'shep',s:'ЧУЖАКИ… ЗАПОМНИТЬ.'},{x:1880,k:'spitz',s:'ТЯФ-ТЯФ-ТЯФ! ВАЛИТЕ ОТСЮДА!'},{x:2440,k:'chi',s:'ТОЛСТЯК! ПОНЧИК! ВАЛИТЕ В СВОЙ ГОРОД!'}];
function walkScene(t,kind,speed,x0,withDogs){
  const cx=x0+t*speed;drawParallax(ctx,'street',kind==='city',cx,0);
  groundBand(cx,kind);
  if(kind==='village'){for(let wx=0;wx<3000;wx+=32){const sx=wx-cx;if(sx<-40||sx>W+40)continue;if(withDogs&&VW.some(v=>Math.abs(wx-v.x)<(v.k==='shep'?70:48)))continue;if(Math.abs(wx%320)<32)dspr(ctx,decor('bush'),sx,GY-4,false);else dspr(ctx,decor('fence'),sx+16,GY-4,false)}
    for(const wx of[420,1030,1610,2170,2700]){const sx=wx-cx;if(sx>-60&&sx<W+60)dspr(ctx,decor('tree'),sx,GY-6,false)}}
  const f=Math.floor(t*9)%8;let near=false;
  if(withDogs)for(const v of VW){const sx=v.x-cx,bk=Math.abs(sx-230)<200;if(bk)near=true;
    if(v.k==='bull'){const lunge=bk?Math.abs(Math.sin(t*8))*16:0;ctx.fillStyle='#3a2a1a';ctx.fillRect(Math.round(sx+70),GY-26,6,26);ctx.fillStyle='#8a8a94';for(let i=0;i<16;i++)ctx.fillRect(Math.round(lerp(sx+72,sx-lunge+8,i/15)),Math.round(GY-22+i*1.4+Math.sin(i/15*3.14)*6),2,2);
      dspr(ctx,decor('doghouse'),sx+80,GY-2,false);dspr(ctx,aniS('bull',AN.bulldog,f,{act:bk?'bite':'wind',mv:false}),sx-lunge,GY,true);if(bk)bubble(sx-lunge,GY-AN.bulldog.hh-4,v.s,'#7a1018')}
    else if(v.k==='shep'){const px_=sx+Math.sin(t*2)*30;ctx.fillStyle='#6a6a74';for(let i=-70;i<=70;i+=7)ctx.fillRect(Math.round(sx+i),GY-34,1,34);ctx.fillRect(Math.round(sx-70),GY-34,141,1);ctx.fillRect(Math.round(sx-70),GY-16,141,1);dspr(ctx,aniS('shep',AN.shepherd,Math.floor(t*8)%8,{mv:true,act:bk?'bark':''}),px_,GY-2,true);if(bk)bubble(px_,GY-AN.shepherd.hh-6,v.s,'#2a3a10')}
    else if(v.k==='spitz'){for(let k=0;k<2;k++){const j=bk?Math.abs(Math.sin(t*9+k*1.7))*14:0;dspr(ctx,aniS(k?'sp2':'sp1',k?AN.spitz2:AN.spitz1,0,{act:bk?'bark':'',air:j>2?'up':''}),sx+k*34,GY-2-j,true)}ctx.fillStyle='#d8d4cc';for(let i=-20;i<=70;i+=6)ctx.fillRect(Math.round(sx+i),GY-26,2,26);ctx.fillRect(Math.round(sx-20),GY-24,92,2);if(bk)bubble(sx+14,GY-AN.spitz1.hh-12,v.s,'#4a3a2a')}
    else{ctx.fillStyle='#3a2c24';ctx.fillRect(Math.round(sx-34),GY-100,68,70);ctx.fillStyle='#0c0a10';ctx.fillRect(Math.round(sx-20),GY-92,40,34);ctx.fillStyle='#e8c070';ctx.fillRect(Math.round(sx-20),GY-92,40,34);ctx.fillStyle='#0c0a10';ctx.fillRect(Math.round(sx-20),GY-58,40,2);ctx.fillRect(Math.round(sx-1),GY-92,2,34);
      ctx.save();ctx.beginPath();ctx.rect(sx-20,GY-92,40,34);ctx.clip();const sh=bk?Math.round(Math.sin(t*40)*1.5):0;dspr(ctx,aniS('chi',AN.chihuahua,0,{act:bk?'bark':''}),sx+sh,GY-58,true);ctx.restore();ctx.fillStyle='#2a2018';ctx.fillRect(Math.round(sx-38),GY-102,76,5);if(bk)bubble(sx,GY-104,v.s,'#5a2a08')}
  }
  const ox=190,dx=265;
  dspr(ctx,humS(t<0.01?'walk':'carry',f),ox,GY,false);
  dspr(ctx,dogS({mode:'q',f,mv:true,act:near?'hurt':''}),dx,GY,false);
  leash(ox+20,GY-22,dx+8,GY-14);
}
function houseScene(t){
  ctx.fillStyle='#141020';ctx.fillRect(0,0,W,H);drawParallax(ctx,'street',false,0,0);
  ctx.fillStyle='#3a5a2a';ctx.fillRect(0,GY-8,W,8);ctx.fillStyle='#6a5a44';ctx.fillRect(0,GY,W,H);
  const hx=250,hw=210;ctx.fillStyle='#7a5a3a';ctx.fillRect(hx,GY-104,hw,104);for(let y=GY-104;y<GY;y+=5){ctx.fillStyle='#6a4a2c';ctx.fillRect(hx,y,hw,1)}
  ctx.fillStyle='#3a2018';for(let i=0;i<46;i++){ctx.fillRect(hx-14+i*5,GY-104-Math.min(i,46-i)*1.8|0,6,Math.min(i,46-i)*1.8+1|0)}
  ctx.fillStyle='#2a1810';ctx.fillRect(hx+150,GY-140,14,40);
  for(const wx of[hx+20,hx+hw-70]){ctx.fillStyle='#2a1810';ctx.fillRect(wx,GY-84,50,38);ctx.fillStyle='#e8c070';ctx.fillRect(wx+3,GY-81,44,32);ctx.fillStyle='#2a1810';ctx.fillRect(wx+24,GY-81,2,32);ctx.fillRect(wx+3,GY-66,44,2)}
  const dx=hx+hw/2-14,open=clamp((t-2.2)/.8,0,1);ctx.fillStyle='#2a1810';ctx.fillRect(dx-3,GY-66,38,66);ctx.fillStyle='#0c0a10';ctx.fillRect(dx,GY-63,32,63);
  if(open<1){ctx.fillStyle='#8a4a2a';ctx.fillRect(dx,GY-63,Math.round(32*(1-open)),63);ctx.fillStyle='#d8b040';ctx.fillRect(dx+Math.round(32*(1-open))-5,GY-30,2,2)}else{ctx.fillStyle='#e8c070';ctx.fillRect(dx,GY-63,32,63)}
  const wk=clamp((t-.3)/1.8,0,1),ox=lerp(120,dx+16,wk),f=Math.floor(t*9)%8,st=wk>=1;
  dspr(ctx,humS(st?'stand':'walk',st?0:f),ox,GY,false);dspr(ctx,dogS({mode:'q',f,mv:!st}),ox-45*(1-wk)-30,GY,false);
  if(t>.4&&t<2.2)bubble(ox,GY-62,'НУ ВОТ И ДОМ, БОССК!','#14101c');
  if(t>4)ctx.fillStyle='rgba(0,0,0,'+clamp((t-4)/1,0,1)+')',ctx.fillRect(0,0,W,H);
}
function roomScene(t){
  ctx.fillStyle='#3a2a28';ctx.fillRect(0,0,W,H);
  for(let x=0;x<W;x+=16){ctx.fillStyle=(x/16)%2?'#5a3a3a':'#684444';ctx.fillRect(x,0,16,GY-24)}
  ctx.fillStyle='#4a2a18';ctx.fillRect(0,GY-26,W,6);ctx.fillStyle='#7a4a2a';ctx.fillRect(0,GY-20,W,H);for(let y=GY-20;y<H;y+=6){ctx.fillStyle='#6a3e22';ctx.fillRect(0,y,W,1)}
  ctx.fillStyle='#e8c070';ctx.fillRect(40,60,52,56);ctx.fillStyle='#2a1810';ctx.fillRect(40,60,52,3);ctx.fillRect(40,113,52,3);ctx.fillRect(64,60,2,56);ctx.fillRect(40,60,3,56);ctx.fillRect(89,60,3,56);
  const sx=330,open=t>3.3&&t<5.6;
  dspr(ctx,prop('safe',open),sx,GY,false);if(open&&t<4.5){dspr(ctx,prop('wpn',1),sx-2,GY-8,false)}
  ctx.fillStyle='#8a5a2a';ctx.fillRect(100,GY-98,64,4);ctx.fillStyle='#5a3a1a';ctx.fillRect(100,GY-94,64,2);if(t>7.2){ctx.fillStyle='#d8b040';ctx.fillRect(130,GY-102,6,6);ctx.fillRect(132,GY-96,2,6)}
  if(t>7.2){const b=document.createElement('canvas');}
  let ox,pose='walk',fl=false;
  if(t<3){ox=lerp(-20,sx-40,t/3);pose='gun'}
  else if(t<5.8){ox=sx-40;pose=t<4.5?'gun':'stand'}
  else if(t<8){ox=lerp(sx-40,140,(t-5.8)/2.2);pose=t<7.2?'walk':'up';fl=t<7.2&&true}
  else if(t<11){ox=lerp(140,430,(t-8)/3);pose='walk'}
  else ox=450;
  const f=Math.floor(t*9)%8,moving=(t<3)||(t>5.8&&t<7)||(t>8&&t<11);
  dspr(ctx,humS(moving?pose==='gun'?'gun':'walk':pose,moving&&pose!=='gun'?f:0),ox,GY,t>5.8&&t<7.2);
  dspr(ctx,dogS({mode:'q',f:0,act:(t>9&&t<10)?'bark':''}),230,GY,false);
  if(t>3.3&&t<5.4)bubble(sx-40,GY-64,'ЭТО ОСТАНЕТСЯ ЗДЕСЬ. ТАК СПОКОЙНЕЕ.');
  if(t>8.2&&t<11)bubble(Math.min(ox,400),GY-64,'ПОСИДИ ТУТ, БОССК. Я ПОЗНАКОМЛЮСЬ С СОСЕДЯМИ!');
  if(t>11.2&&t<12.6){bubble(230,GY-40,'ГАВ?')}
}
function titleCard(t){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const a=clamp(t/1,0,1);ctx.globalAlpha=a;drawLogo(H/2-30);ctx.globalAlpha=1}
function drawLogo(y){
  const s='MY LITTLE BULL';
  for(let i=0;i<2;i++){txt(s,W/2+(i?0:2),y+(i?0:3),i?'#ffe9a0':'#7a1018',5,'c',false)}
  txt('ИСТОРИЯ ОДНОГО БУЛЬТЕРЬЕРА',W/2,y+48,'#c8bca4',1,'c');
}
const PROLOGUE=[
  {d:7,cap:'Меня зовут Босск. Мне четыре года. Всю жизнь — город, шум и бетон.',draw:t=>walkScene(t,'city',34,0,false)},
  {d:7,cap:'Но хозяин решил: хватит. Мы переезжаем в тихий посёлок «Тихие Ключи».',draw:t=>walkScene(t,'city',44,300,false)},
  {d:38,cap:'Здесь нас никто не ждал. Они лаяли из-за каждого забора… Мне это не нравилось.',draw:t=>walkScene(t,'village',72,0,true)},
  {d:7,cap:'Дом. Наконец-то дом.',draw:houseScene},
  {d:14,cap:'Хозяин ушёл знакомиться с соседями. А главное — оставил ружьё в сейфе.',draw:roomScene},
  {d:3.5,cap:'',draw:titleCard}
];
function startCut(shots,after){CUT={shots,i:0,t:0,after};state='cut';musicWant('menu',false)}
function updCut(dt){
  const c=CUT;c.t+=dt;const s=c.shots[c.i];
  if(c.t>=s.d){c.i++;c.t=0;if(c.i>=c.shots.length){const a=c.after;CUT=null;a();return}}
  if(kp('Space')){c.i++;c.t=0;if(c.i>=c.shots.length){const a=c.after;CUT=null;a()}return}
  if(kp('Escape','Enter')){
    if(c.shots[c.shots.length-1].d>=9999&&c.i<c.shots.length-1){c.i=c.shots.length-1;c.t=0}
    else{const a=c.after;CUT=null;a()}
  }
}
function drawCut(){
  const c=CUT,s=c.shots[c.i];ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);s.draw(c.t,c.t/s.d);
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,22);ctx.fillRect(0,H-34,W,34);
  if(s.cap){const n=Math.floor(c.t*34),ls=wrapText(s.cap.slice(0,n),420),full=wrapText(s.cap,420);full.forEach((l,i)=>txt(ls[i]||'',W/2,H-30+i*10,'#e8e0d0',1,'c'))}
  const a=Math.min(clamp(c.t/.5,0,1),clamp((s.d-c.t)/.5,0,1));if(a<1){ctx.fillStyle='rgba(0,0,0,'+(1-a)+')';ctx.fillRect(0,0,W,H)}
  txt('ПРОБЕЛ — ДАЛЬШЕ   ESC — ПРОПУСТИТЬ',W-6,H-10,'#5a5468',1,'r');
}
function startEnding(){
  const owner=humS('wave',0);
  startCut([
    {d:11,cap:'Генерал пал. Клетка открыта.',draw:(t)=>{ctx.fillStyle='#14101a';ctx.fillRect(0,0,W,H);for(let x=0;x<W;x+=16)for(let y=0;y<GY-10;y+=16){ctx.drawImage(atlas('basement').w[(x/16+y/16)%3|0],x,y)}ctx.fillStyle='rgba(0,0,10,.5)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#2a262e';ctx.fillRect(0,GY-6,W,H);ctx.fillStyle='#3a363e';ctx.fillRect(0,GY-6,W,1);
      dspr(ctx,humS('wave',Math.floor(t*6)%8),330,GY,true);ctx.fillStyle='#8a8a98';for(let x=300;x<370;x+=6)ctx.fillRect(x,GY-60,2,60);ctx.fillRect(300,GY-60,70,2);ctx.fillRect(300,GY-2,70,2);
      const bx=lerp(60,200,clamp(t/4,0,1));dspr(ctx,dogS({mode:'b',f:Math.floor(t*8)%8,mv:t<4,gun:1,a:0,collar:INV.collar}),bx,GY,false);
      if(t>4.5&&t<8)bubble(330,GY-62,'БОССК?! ТЫ ЖЕ… СТОИШЬ НА ЗАДНИХ ЛАПАХ?!');if(t>8.2)bubble(bx,GY-58,'ГАВ.')}},
    {d:12,cap:'Мы вернулись домой. В посёлке стало тихо — соседи теперь здороваются первыми.',draw:t=>{walkScene(t,'village',44,100,false)}},
    {d:9999,cap:'',draw:(t)=>{ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);drawLogo(60);txt('К О Н Е Ц',W/2,128,'#ffe9a0',2,'c');txt('УБИТО: '+G.stats.kills+'   ВРЕМЯ: '+Math.floor(G.stats.time/60)+' МИН',W/2,160,'#a89a8a',1,'c');txt('А КТО ЭТО ЛАЕТ ЗА ЗАБОРОМ СОСЕДНЕЙ УЛИЦЫ?..',W/2,180,'#8a8296',1,'c');if(Math.floor(t*2)%2===0)txt('ENTER — В МЕНЮ',W/2,220,'#fff',1,'c');if(kp('Enter')){CUT=null;state='title';musicWant('menu',false)}}}
  ],()=>{state='title'});
  SAVE.done=true;writeSave();
}
/* ===================== МЕНЮ ===================== */
let tAnim=0;
function menuItems(){
  const it=[{t:'НОВАЯ ИГРА',f:()=>{INV=newInv();lastCP=null;startCut(PROLOGUE,()=>{startLevel(0)})}}];
  if(SAVE.unlocked>1||SAVE.inv)it.push({t:'ПРОДОЛЖИТЬ (УРОВЕНЬ '+SAVE.unlocked+')',f:()=>{if(SAVE.inv)INV=Object.assign(newInv(),JSON.parse(JSON.stringify(SAVE.inv)));else invForLevel(SAVE.unlocked);lastCP=null;startLevel(SAVE.unlocked)}});
  it.push({t:'ВЫБОР УРОВНЯ',f:()=>{state='levels';selLvl=Math.min(SAVE.unlocked,20)}});
  it.push({t:'УПРАВЛЕНИЕ',f:()=>{state='ctrl'}});
  return it;
}
function drawMenuList(items,sel,y0,sp){
  items.forEach((it,i)=>{const y=y0+i*sp,w=tw(it.t)+24,x=W/2-w/2,hov=mouse.x>x&&mouse.x<x+w&&mouse.y>y-3&&mouse.y<y+11;
    if(hov&&mouse.moved)MENU.sel=i;
    const s=MENU.sel===i;if(s){ctx.fillStyle='rgba(120,24,30,.8)';ctx.fillRect(x,y-3,w,14);ctx.fillStyle='#ffd860';ctx.fillRect(x,y-3,2,14);ctx.fillRect(x+w-2,y-3,2,14)}
    txt(it.t,W/2,y,s?'#fff':'#a89a8a',1,'c');it.rect={x,y:y-3,w,h:14}})
}
function updTitle(dt){
  tAnim+=dt;MENU.items=menuItems();if(MENU.sel>=MENU.items.length)MENU.sel=0;
  if(kp('ArrowDown','KeyS')){MENU.sel=(MENU.sel+1)%MENU.items.length;sfx('ui')}
  if(kp('ArrowUp','KeyW')){MENU.sel=(MENU.sel+MENU.items.length-1)%MENU.items.length;sfx('ui')}
  let go=kp('Enter','Space');
  if(mouse.clicked){for(let i=0;i<MENU.items.length;i++){const r=MENU.items[i].rect;if(r&&mouse.x>r.x&&mouse.x<r.x+r.w&&mouse.y>r.y&&mouse.y<r.y+r.h){MENU.sel=i;go=true}}}
  if(go){sfx('ui');audioInit();MENU.items[MENU.sel].f()}
}
function drawTitle(){
  const cx=tAnim*30;drawParallax(ctx,'street',true,cx,0);groundBand(cx,'village');
  const f=Math.floor(tAnim*9)%8;dspr(ctx,dogS({mode:'q',f,mv:true,collar:false}),170,GY+6,false);dspr(ctx,humS('walk',f),120,GY+6,false);leash(140,GY-16,176,GY-8);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);drawLogo(30);
  drawMenuList(MENU.items,MENU.sel,120,17);
  txt('WASD — ХОДЬБА   ЛКМ — АТАКА   E — ДЕЙСТВИЕ   F — ГАВ',W/2,H-14,'#6a6478',1,'c');
}
const CTRL=['A / D, СТРЕЛКИ — ХОДИТЬ','SHIFT — БЕЖАТЬ','ПРОБЕЛ / W — ПРЫЖОК (S + ПРОБЕЛ — СПРЫГНУТЬ С ПОЛКИ)','F — ГАВ (ОГЛУШАЕТ И ПУГАЕТ МЕЛОЧЬ)','ЛКМ / J — УКУС ИЛИ ВЫСТРЕЛ  (ПРИЦЕЛ — МЫШЬЮ)','E — ДЕЙСТВИЕ: ВЗЯТЬ, ОТКРЫТЬ, РЫЧАГ   G — БРОСИТЬ','X — ВСТАТЬ / ОПУСТИТЬСЯ, УБРАТЬ ОРУЖИЕ ЗА СПИНУ','1-6 / Q / КОЛЕСО — СМЕНА ОРУЖИЯ    R — ПЕРЕЗАРЯДКА','C / ПКМ — ПЕРЕКАТ (ПОСЛЕ БОССА-ЧИХУАХУА)','ESC — ПАУЗА','','ПОДСКАЗКИ: БЕЗ ОРУЖИЯ ТЫ ХОДИШЬ НА ЧЕТЫРЁХ — ЭТО БЫСТРЕЕ И ПРОЛАЗИТ В УЗКИЕ ЩЕЛИ.','ЯЩИКИ МОЖНО ТОЛКАТЬ. ВЗРЫВ ЛОМАЕТ ТРЕЩИНЫ В СТЕНАХ — ТАМ ТАЙНИКИ.'];
function drawCtrl(){ctx.fillStyle='#0c0810';ctx.fillRect(0,0,W,H);txt('УПРАВЛЕНИЕ',W/2,20,'#ffe9a0',2,'c');CTRL.forEach((s,i)=>txt(s,40,52+i*14,'#d8cfc0'));txt('ESC — НАЗАД',W/2,H-18,'#8a8296',1,'c');if(kp('Escape','Enter')){state='title';sfx('ui')}}
function updLevels(){
  if(kp('ArrowRight','KeyD'))selLvl=Math.min(20,selLvl+1);if(kp('ArrowLeft','KeyA'))selLvl=Math.max(1,selLvl-1);if(kp('ArrowDown','KeyS'))selLvl=Math.min(20,selLvl+5);if(kp('ArrowUp','KeyW'))selLvl=Math.max(1,selLvl-5);
  let go=kp('Enter','Space');
  const mx=mouse.x,my=mouse.y;for(let i=1;i<=20;i++){const c=(i-1)%5,r=Math.floor((i-1)/5),x=24+c*88,y=56+r*52;if(mx>x&&mx<x+82&&my>y&&my<y+46){if(mouse.moved)selLvl=i;if(mouse.clicked){selLvl=i;go=true}}}
  if(kp('Escape')){state='title'}
  if(go&&selLvl<=SAVE.unlocked){sfx('ui');invForLevel(selLvl);if(selLvl>1&&SAVE.inv&&SAVE.unlocked>=selLvl){/* сохранённый инвентарь не используем при выборе */}lastCP=null;startLevel(selLvl)}
}
function drawLevels(){
  ctx.fillStyle='#0c0810';ctx.fillRect(0,0,W,H);txt('ВЫБОР УРОВНЯ',W/2,16,'#ffe9a0',2,'c');
  for(let i=1;i<=20;i++){const c=(i-1)%5,r=Math.floor((i-1)/5),x=24+c*88,y=56+r*52,lk=i>SAVE.unlocked,sel=i===selLvl,boss=!!LVL[i].boss;
    ctx.fillStyle=sel?'#5a1a20':'#1a1420';ctx.fillRect(x,y,82,46);ctx.fillStyle=sel?'#ffd860':boss?'#7a2a2a':'#3a3248';ctx.fillRect(x,y,82,1);ctx.fillRect(x,y+45,82,1);ctx.fillRect(x,y,1,46);ctx.fillRect(x+81,y,1,46);
    txt(String(i),x+5,y+5,lk?'#4a4458':'#ffe9a0',2);if(boss)txt('БОСС',x+77,y+5,lk?'#4a3038':'#e05050',1,'r');
    const nm=lk?'???':LVL[i].name,ls=wrapText(nm,74);ls.slice(0,3).forEach((s,k)=>txt(s,x+5,y+24+k*8,lk?'#4a4458':'#c8bca4'))}
  txt('СТРЕЛКИ/МЫШЬ — ВЫБОР   ENTER — ИГРАТЬ   ESC — НАЗАД',W/2,H-16,'#8a8296',1,'c');
  txt('ОТКРЫТО: '+SAVE.unlocked+' / 20',W-14,H-30,'#6a6478',1,'r');
}
/* ===================== ПАУЗА / СМЕРТЬ / ПОБЕДА ===================== */
function pauseItems(){return[{t:'КОНСОЛЬ ЧИТ-КОДОВ',f:()=>{window.dispatchEvent(new Event('bull-console-open'))}},{t:'ПРОДОЛЖИТЬ',f:()=>{state='play'}},{t:'С КОНТРОЛЬНОЙ ТОЧКИ / НАЧАЛО УРОВНЯ',f:()=>{startLevel(G.lvl,!!lastCP)}},{t:'В ГЛАВНОЕ МЕНЮ',f:()=>{state='title';musicWant('menu',false)}}]}
function updMenuGeneric(items){
  if(kp('ArrowDown','KeyS')){MENU.sel=(MENU.sel+1)%items.length;sfx('ui')}if(kp('ArrowUp','KeyW')){MENU.sel=(MENU.sel+items.length-1)%items.length;sfx('ui')}
  let go=kp('Enter','Space');if(mouse.clicked)for(let i=0;i<items.length;i++){const r=items[i].rect;if(r&&mouse.x>r.x&&mouse.x<r.x+r.w&&mouse.y>r.y&&mouse.y<r.y+r.h){MENU.sel=i;go=true}}
  if(go){sfx('ui');items[MENU.sel].f()}
}
let PI=[];
function drawPause(){ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,0,W,H);txt('ПАУЗА',W/2,70,'#ffe9a0',3,'c');PI=pauseItems();drawMenuList(PI,MENU.sel,130,18)}
function drawDead(){ctx.fillStyle='rgba(30,0,4,.72)';ctx.fillRect(0,0,W,H);txt('БОССК ПАЛ',W/2,70,'#e03030',4,'c');txt('НО ХОЗЯИНА ВСЁ ЕЩЁ НЕТ...',W/2,112,'#a89a8a',1,'c');PI=[{t:lastCP&&lastCP.lvl===G.lvl?'С КОНТРОЛЬНОЙ ТОЧКИ':'НАЧАТЬ УРОВЕНЬ ЗАНОВО',f:()=>startLevel(G.lvl,true)},{t:'В ГЛАВНОЕ МЕНЮ',f:()=>{state='title';musicWant('menu',false)}}];drawMenuList(PI,MENU.sel,150,18)}
function drawWin(){
  ctx.fillStyle='rgba(0,0,0,.72)';ctx.fillRect(0,0,W,H);txt('УРОВЕНЬ ПРОЙДЕН',W/2,60,'#ffe9a0',3,'c');txt(LVL[G.lvl].name,W/2,92,'#c8bca4',1,'c');
  const s=G.stats;txt('УБИТО: '+s.kills,W/2,120,'#d8cfc0',1,'c');txt('ТАЙНИКОВ: '+s.secrets+' / '+(G.spec.secTotal||0),W/2,134,'#d8cfc0',1,'c');txt('ВРЕМЯ: '+Math.floor(s.time/60)+':'+String(Math.floor(s.time%60)).padStart(2,'0'),W/2,148,'#d8cfc0',1,'c');
  if(Math.floor(winT*2)%2===0)txt('ENTER — ДАЛЬШЕ',W/2,190,'#fff',1,'c');
}
/* ===================== ГЛАВНЫЙ ЦИКЛ ===================== */
function step(dt){
  if(state==='title')updTitle(dt);
  else if(state==='ctrl'){}
  else if(state==='levels')updLevels();
  else if(state==='cut')updCut(dt);
  else if(state==='play'){
    if(kp('Escape')&&!G.dlg&&!G.card){state='pause';MENU.sel=0;PI=pauseItems();sfx('ui');return}
    updateGame(dt);
  }
  else if(state==='pause'){updMenuGeneric(PI.length?PI:pauseItems());if(kp('Escape')){state='play';sfx('ui')}}
  else if(state==='dead'){G.t+=dt;updParts(dt);updMenuGeneric(PI.length?PI:[{f:()=>startLevel(G.lvl,true)}])}
  else if(state==='win'){winT+=dt;G.t+=dt;updParts(dt);if(kp('Enter','Space')||mouse.clicked){sfx('ui');startLevel(G.lvl+1)}}
}
function render(){
  if(state==='title')drawTitle();
  else if(state==='ctrl')drawCtrl();
  else if(state==='levels')drawLevels();
  else if(state==='cut')drawCut();
  else if(G){
    updCamSafe();drawWorld();drawDark(L.amb*(G.bossFight?1.05:1));drawMarksScreen();drawHUD();
    if(state==='pause')drawPause();else if(state==='dead')drawDead();else if(state==='win')drawWin();
  }
  if(errMsg){ctx.fillStyle='rgba(120,0,0,.85)';ctx.fillRect(0,0,W,24);txt(errMsg.slice(0,76),4,4,'#fff');txt(errMsg.slice(76,152),4,13,'#fff')}
}
function updCamSafe(){if(!G.cx&&G.cx!==0)G.cx=0}
function drawMarksScreen(){for(const m of G.mark){if(Math.floor(m.t*12)%2===0){const x=Math.round(m.x-G.rx);ctx.fillStyle='rgba(255,60,40,.55)';ctx.fillRect(x-1,0,2,H);ctx.fillStyle='rgba(255,200,120,.8)';ctx.fillRect(x-3,Math.round(G.p.y-G.ry+G.p.h)-1,6,1)}}}
window.addEventListener('bull-cheat', e=>{
  if(state!=='pause')return;
  const command=String(e.detail||'').trim().toLowerCase();
  if(command==='iloo101&'){godMode=!godMode;window.dispatchEvent(new CustomEvent('bull-cheat-result',{detail:godMode?'Бессмертие включено':'Бессмертие выключено'}));return}
  const match=/^fgo-(\d+)$/.exec(command);
  if(match&&+match[1]>=1&&+match[1]<=20){const level=+match[1];invForLevel(level);lastCP=null;startLevel(level);window.dispatchEvent(new CustomEvent('bull-cheat-result',{detail:'Уровень '+level}));return}
  window.dispatchEvent(new CustomEvent('bull-cheat-result',{detail:'Неизвестный код. Уровни: 1–20'}));
});
let lastT=0,accT=0;
function frame(ts){
  requestAnimationFrame(frame);
  const dt=Math.min(.1,(ts-lastT)/1000||0);lastT=ts;accT+=dt;let n=0;
  try{
    while(accT>=1/60&&n<4){step(1/60);accT-=1/60;n++;endInput()}
    render();errMsg='';
  }catch(e){errMsg=String(e&&e.message||e)+' @'+((e&&e.stack||'').split('\n')[1]||'').trim().slice(-40);console.error(e);accT=0;endInput()}
}
requestAnimationFrame(frame);
musicWant('menu',false);
addEventListener('pointerdown',()=>audioInit(),{once:true});


}
