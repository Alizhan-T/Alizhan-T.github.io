{
// ?test включает программный WebGL и ручное управление заставкой, нужно только для проверок
const TEST=new URLSearchParams(location.search).has('test');
const $=i=>document.getElementById(i),root=document.documentElement,stage=$('stage'),track=$('track'),cv=$('gl');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=still?null:cv.getContext('webgl2',{failIfMajorPerformanceCaveat:!TEST,alpha:true,antialias:true,premultipliedAlpha:true});
const scenes=[...document.querySelectorAll('.scene')],shots=scenes.map(s=>s.querySelector('img'));
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};

// Сайт всегда открывается с начала
try{history.scrollRestoration='manual'}catch{}

// Язык
const alts=[...document.querySelectorAll('[data-alt]')].map(e=>[e,e.alt,e.dataset.alt]),words=[...document.querySelectorAll('[data-en]')].map(e=>[e,e.innerHTML,e.dataset.en]);
const tint=c=>{if(tint.c!==c){tint.c=c;document.body.style.backgroundColor=c;document.querySelector('meta[name=theme-color]').content=c}};
const speak=l=>{root.lang=l;document.title=l==='en'?'Alizhan Toleukhan, iOS and macOS developer':'Алижан Толеухан, разработчик iOS и macOS';for(const a of document.querySelectorAll('.pdf'))a.href=`cv/alizhan-toleukhan-${l}.pdf`;for(const[e,ru,en]of alts)e.alt=l==='en'?en:ru;for(const[e,ru,en]of words)e.innerHTML=l==='en'?en:ru;$('lang').textContent=l==='en'?'RU':'EN';$('lang').setAttribute('aria-label',l==='en'?'Переключить на русский':'Switch to English')};
const own=store.get('lang');let lang=own==='en'||own==='ru'?own:/^(ru|kk|uk|be|ky|uz)/i.test(navigator.language||'')?'ru':'en';speak(lang);
$('lang').onclick=()=>{lang=lang==='en'?'ru':'en';store.set('lang',lang);speak(lang)};

// Порядок показа: портрет, кто я, откуда, с чем работаю, пять проектов, портрет с контактами.
// Формы кубиков: 0 портрет, 1 снег, 2 орбиты, 3 огонь, 4 паутина, 5 голос, 6 M5, 7 вихрь, 8 карта, 9 ноутбук.
const ORDER=[0,0,8,9,1,2,3,4,5,0],LAST=9,FIRST=4,about=[...document.querySelectorAll('.about')],slots=about.slice(1).map(s=>s.querySelector('.slot'));
const unit=i=>i<4?3+i:6+i; // текстуры картинок: 3–6, дальше с 10, потому что 7–9 заняты машиной и экраном ноутбука
const UNIT=()=>stage.clientHeight;
// Плавный переход к сцене. После любого движения колесом или пальцем страница сама доезжает до следующей.
let ride=0,hand=false,dir=1,lastY=scrollY,wait=0;
const at_=()=>(scrollY-track.offsetTop)/UNIT();
const glide=j=>{cancelAnimationFrame(ride);const y0=scrollY,y1=track.offsetTop+j*UNIT(),t0=performance.now(),ms=Math.min(1900,850+250*Math.abs(y1-y0)/UNIT());const step=t=>{const k=clamp((t-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,y0+(y1-y0)*e);ride=k<1?requestAnimationFrame(step):0;if(!ride)lastY=scrollY};ride=requestAnimationFrame(step)};
const stop=()=>{if(ride){cancelAnimationFrame(ride);ride=0}};
const settle=()=>{if(hand||ride||$('brief').open||root.classList.contains('flat'))return;const u=at_(),lo=Math.floor(u),f=u-lo;if(u<=0||u>=LAST||Math.min(f,1-f)<.015)return;glide(dir>0?(f>.05?lo+1:lo):(f<.95?lo:lo+1))};
addEventListener('scroll',()=>{if(ride)return;const d=scrollY-lastY;if(Math.abs(d)>1)dir=Math.sign(d);lastY=scrollY;clearTimeout(wait);wait=setTimeout(settle,120)},{passive:true});
addEventListener('wheel',stop,{passive:true});addEventListener('touchstart',()=>{hand=true;stop()},{passive:true});
for(const n of['touchend','touchcancel'])addEventListener(n,()=>{hand=false;clearTimeout(wait);wait=setTimeout(settle,160)},{passive:true});
addEventListener('keydown',e=>{const d={ArrowDown:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[e.key];if(!d||$('brief').open||root.classList.contains('flat')||e.key===' '&&e.target.closest('button,a'))return;const u=at_(),j=d>0?Math.floor(u+.02)+1:Math.ceil(u-.02)-1;if(u>LAST+.02||j<0||j>LAST)return;e.preventDefault();glide(j)});

// Экран «Кратко»: открывается кнопкой и по ссылке с #brief
$('mini').src=$('face').src;
// Картинки проектов берём после заставки, чтобы не отнимать у неё сеть
const fetchShots=()=>{for(const i of shots)if(i.dataset.src){i.src=i.dataset.src;delete i.dataset.src}for(const i of document.querySelectorAll('[data-shot]'))if(!i.src)i.src=shots[i.dataset.shot].src};
const plain=()=>{root.classList.add('flat');fetchShots()};
const mark=s=>{try{history.replaceState(null,'',s)}catch{}};
const brief=()=>{if(!$('brief').open){fetchShots();stop();$('brief').showModal();$('brief').scrollTop=0;}};
for(const b of document.querySelectorAll('button.brief'))b.onclick=brief;
$('shut').onclick=()=>$('brief').close();$('brief').addEventListener('close',()=>{if(location.hash==='#brief')mark(location.pathname+location.search)});
const byHash=()=>{if(location.hash==='#brief')brief()};addEventListener('hashchange',byHash);byHash();
for(const b of document.querySelectorAll('[data-go]'))b.onclick=e=>{e.preventDefault();const j=+b.dataset.go;if(root.classList.contains('flat'))(j===LAST?$('contact'):j>=FIRST?scenes[j-FIRST]:about[j-1]).scrollIntoView();else glide(j)};

const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uView;uniform vec4 uBox;uniform vec2 uRot;uniform float uK,uT;uniform int uA,uB;
uniform sampler2D uTrail;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float stage_(float d){return clamp(uK*2.3-d*1.3,0.,1.);}
vec4 proj(vec3 p){float D=uView.y*1.7;float w=max(.05,(D-p.z)/D);return vec4(p.xy*2./uView,-p.z/3200.*w,w);}
vec3 spinAt(vec3 p,vec2 c,vec2 r){p.xy-=c;p.xz=mat2(cos(r.x),-sin(r.x),sin(r.x),cos(r.x))*p.xz;p.yz=mat2(cos(r.y),sin(r.y),-sin(r.y),cos(r.y))*p.yz;p.xy+=c;return p;}
uniform sampler2D uCarD;uniform vec4 uCarT;uniform vec2 uCarS;uniform float uYaw,uFlash,uSweep;
float thr(float x,float r){return (1.-x)*.78+r*.2;}
vec3 carAt(vec2 uv){float z=(texture(uCarD,uv).r-.5)*1.474*uCarS.x,D=uView.y*1.7;vec3 p=vec3(vec2(uv.x-.5,.5-uv.y)*uCarS*(D-z)/D,z);return spinAt(p,vec2(0.),vec2(uYaw,0.))+uCarT.xyz;}
uniform float uDev;
vec3 mono(float l,float red){vec3 a=vec3(.05,.06,.075),b=vec3(.40,.43,.47),c=vec3(.97,.98,1.);vec3 m=l<.45?mix(a,b,l/.45):mix(b,c,(l-.45)/.55);return mix(m,vec3(.76,.13,.17)*(.55+l*1.2),red);}
float dth(float v,float r){return v*.6+r*.35;}
vec3 place(vec2 uv){return vec3(uBox.x+(uv.x-.5)*uBox.z,uBox.y+(.5-uv.y)*uBox.w,0.);} // фото всегда плоское: лицо нельзя гнуть и поворачивать
`;
const CUBE_V=COMMON+`
#ifndef GLOW
in vec3 aPos;in vec3 aNor;
#endif
in vec4 aTile;in vec4 aSeed;in vec4 aCar;in vec2 aFlag;in vec3 aMap;in vec4 aLap;
uniform vec4 uSlot[2];uniform vec2 uCity[3];
uniform vec4 uWin[5];uniform float uLie,uBorn,uDpr,uKeep;uniform vec3 uPtr;uniform sampler2D uCarI;float gE=0.;
out vec3 vCol;
const float PI=3.14159265,TAU=6.2831853;
struct P{vec3 p;float s;vec3 c;float spin;float glow;vec2 lit;}; // lit: сколько цвета всегда и сколько зависит от света
const vec2 FULL=vec2(0.,1.);
float lam(vec3 n){return .62+.42*max(0.,dot(n,normalize(vec3(-.45,.65,.75))));}

P portrait(){
 vec2 uv=aTile.xy;float tr=texture(uTrail,uv).r,size=aTile.z*uBox.z,sp=0.;
 vec3 p=place(uv);p.z+=(aSeed.y-.3)*size*.9;
 float full=1.;vec3 c=mono(aTile.w,aFlag.x);
 { // фото целое; под курсором верхний слой отрывается кубиками и возвращается
  float hid=clamp((uDev-dth(uv.y,aSeed.x))*9.,0.,1.);
  float f=smoothstep(.16,1.,tr);vec2 d=vec2(.03,0.);
  vec2 g=vec2(texture(uTrail,uv+d.xy).r-texture(uTrail,uv-d.xy).r,texture(uTrail,uv-d.yx).r-texture(uTrail,uv+d.yx).r);
  vec2 out_=normalize(-g+(aSeed.yz-.5)*.7+.001);
  p.xy+=out_*f*(.05+.17*aSeed.w)*uBox.z;p.y+=f*f*aSeed.x*.10*uBox.z;p.z+=f*(.10+.42*aSeed.z)*uBox.z;
  sp=f*1.3;float fly=smoothstep(.10,.2,tr);
  full=max(max(1.-hid,smoothstep(0.,.05,gE)),fly*(1.-.62*f)*step(.25,aSeed.y+.25));
 }
 return P(p,size*.94*full*aFlag.y,c,sp,0.,FULL);
}
P snow(){
 float H=uView.y*1.5;
 vec3 p=vec3((aSeed.y-.5)*uView.x*1.5+sin(uT*.5+aSeed.x*40.)*26.,mod(aSeed.x*H-uT*(36.+aSeed.w*70.),H)-H*.5,(aSeed.z-.62)*uView.y*.9);
 float s=1.6+aSeed.z*4.2,on=step(aSeed.w,.3);
 float lie=on*clamp(uLie*1.7-aSeed.y*.7,0.,1.);lie*=lie;
 float q=aSeed.x,edge=smoothstep(0.,.05,q)*smoothstep(1.,.95,q);
 float mound=(11.+10.*sin(q*13.+1.)+7.*sin(q*31.))*edge+4.;
 vec4 w=uWin[0];vec3 r=spinAt(vec3(w.x+(q-.5)*w.z*1.01,w.y+w.w*.5+aSeed.z*mound*w.z/780.-1.,(aSeed.y-.5)*26.),w.xy,uRot*.5);
 p=mix(p,r,lie);s=mix(s,5.5,lie);
 if(on<.5&&aSeed.x>.72)s=0.;
 return P(p,s,vec3(.93,.96,1.),1.-lie,0.,FULL);
}
P orbit(){
 vec4 w=uWin[1];float kind=aSeed.w;
 if(kind<.2){vec3 p=vec3((aSeed.x-.5)*uView.x*1.9,(aSeed.y-.5)*uView.y*1.8,-300.-aSeed.z*500.);
  float tw=.5+.5*sin(uT*(.6+aSeed.z)+aSeed.x*50.);return P(p,1.4+aSeed.z*1.6,vec3(.75,.78,.9)*(.35+.65*tw),0.,0.,vec2(1.,0.));}
 float r=floor(aSeed.x*6.),f=fract(aSeed.x*6.);
 float R=w.z*(.46+.115*r),a=aSeed.y*TAU+uT*(.16-.018*r);
 float j=(f-.5);vec3 off=vec3(j*7.,(aSeed.z-.5)*5.,(aSeed.w-.6)*9.);float s=1.8+aSeed.z*2.2;vec3 c=vec3(.62,.66,.78);float g=0.;
 if(kind>.9){a=r*2.1+1.+uT*(.16-.018*r);float th=aSeed.y*TAU,ph=acos(2.*f-1.),br=(9.+4.*mod(r,3.))*w.z/760.;off=br*vec3(sin(ph)*cos(th),cos(ph),sin(ph)*sin(th));s=5.;
  c=mod(r,3.)<.5?vec3(1.,.42,.16):(mod(r,3.)<1.5?vec3(.95,.96,1.):vec3(.25,.78,.62));g=.35;}
 float roll=-.16+.05*sin(r*2.),tilt=.32+.05*r;
 vec3 p=vec3(cos(a)*R,sin(a)*R*sin(tilt),sin(a)*R*cos(tilt)*.62)+off;
 p.xy=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*p.xy;
 c*=.55+.45*smoothstep(-R,R,-p.z*-1.);
 return P(spinAt(p+vec3(w.xy,0.),w.xy,uRot*.8),s,c,1.,g,FULL);
}
P fire(){
 vec4 w=uWin[2];
 if(aSeed.w<.13){ // рамка детекции вокруг экрана
  float q=aSeed.x*8.,i=floor(q),t=fract(q)*.17;vec2 h=w.zw*.5+vec2(min(24.,w.z*.026));
  float cx=mod(i,2.)<.5?-1.:1.,cy=mod(floor(i/2.),2.)<.5?-1.:1.;vec2 b=vec2(cx,cy)*h;
  if(i<4.)b.x-=cx*t*w.z;else b.y-=cy*t*w.z;
  float pul=.8+.2*sin(uT*4.);return P(spinAt(vec3(b+w.xy,16.+aSeed.z*6.),w.xy,uRot*.5)+vec3(aSeed.y-.5,aSeed.z-.5,0.)*4.,4.5,vec3(1.,.36,.12)*pul,0.,.12,vec2(1.,0.));}
 float a=fract(aSeed.y+uT*(.14+.22*aSeed.z)),x=(aSeed.x-.5)*2.;
 float tongue=.45+.3*sin(x*7.+uT*.9)+.22*sin(x*15.-uT*1.7);
 float ember=step(.87,aSeed.w);
 float hh=uView.y*mix(.16+.34*tongue,1.05,ember);
 vec3 p=vec3(x*uView.x*.62,-uView.y*.54+a*hh,(aSeed.z-.45)*420.);
 p.x+=sin(a*7.+aSeed.x*60.+uT*1.3)*(12.+60.*a);
 float s=mix((1.-a*.85)*(7.+aSeed.z*7.),2.6*(1.-a*.6),ember);
 vec3 c=mix(vec3(1.,.82,.42),vec3(1.,.38,.06),smoothstep(0.,.38,a));c=mix(c,vec3(.42,.05,.03),smoothstep(.38,.95,a));
 c=mix(c,vec3(1.,.55,.15),ember);
 return P(p,s,c,1.,mix((1.-a)*.55,.5,ember),vec2(.8,.2));
}
P web(){
 vec4 w=uWin[3];float N=18.;vec2 E=vec2(w.z*.98,w.z*.74);float i=floor(aSeed.x*N),t=fract(aSeed.x*N);
 vec3 c=vec3(.52,.72,.80);float s=2.2,g=0.;vec2 q;
 float j0=(hash(vec2(i,1.))-.5)*.12,j1=(hash(vec2(mod(i+1.,N),1.))-.5)*.12;
 float a0=(i+j0*2.)/N*TAU,a1=(i+1.+j1*2.)/N*TAU;
 if(aSeed.w<.34){q=vec2(cos(a0),sin(a0))*(.06+aSeed.y*1.2);}
 else if(aSeed.w<.86){float k=(floor(aSeed.y*9.)+1.)/9.;k=k*(1.+(hash(vec2(k,3.))-.5)*.06);q=mix(vec2(cos(a0),sin(a0)),vec2(cos(a1),sin(a1)),t)*k*(1.-.13*sin(PI*t));}
 else if(aSeed.w<.94){float k=(floor(aSeed.y*9.)+1.)/9.;k=k*(1.+(hash(vec2(k,3.))-.5)*.06);q=vec2(cos(a0),sin(a0))*k;q+=(vec2(t,fract(aSeed.z*7.))-.5)*.02;s=4.2;c=vec3(.75,.95,1.);g=.1;}
 else{float k=fract(aSeed.y-uT*(.12+.1*aSeed.z));q=vec2(cos(a0),sin(a0))*k*1.15;s=6.;c=aSeed.z>.7?vec3(1.,.72,.25):vec3(.25,.85,1.);g=.75;}
 float r=length(q);vec3 p=vec3(q*E,-50.-r*r*90.+sin(r*9.-uT*1.6)*9.);
 return P(spinAt(p+vec3(w.xy,0.),w.xy,uRot),s,c,0.,g,FULL);
}
P voice(){ // звуковая волна: столбики поднимаются вокруг окна, как на записи голоса
 vec4 w=uWin[4];float N=84.,i=floor(aSeed.x*N),x=((i+.5)/N*2.-1.)*uView.x*.64,d=(x-w.x)/max(w.z*.62,uView.x*.2);
 float say=.5+.5*sin(uT*1.1+sin(uT*.53)*2.),v=.5+.5*sin(i*.9+uT*3.1)*sin(i*.37-uT*2.2);v=mix(v,hash(vec2(i,floor(uT*3.))),.18);
 float env=exp(-d*d),h=uView.y*(.03+.1*v+env*(.16+.27*v)*(.55+.45*say)),u=aSeed.y*2.-1.;
 float s=uView.x*1.28/N*.5;vec3 c=mix(vec3(1.,.93,.84),vec3(.89,.42,.27),smoothstep(.0,.75,abs(u)));
 if(aSeed.w>.93){float k=fract(aSeed.z+uT*(.10+.1*aSeed.y));float a=aSeed.x*TAU;return P(vec3(w.xy+vec2(cos(a),sin(a))*(w.z*.45+k*uView.x*.4),-30.+aSeed.y*60.),3.5*(1.-k),vec3(1.,.72,.5),1.,.5,FULL);}
 return P(spinAt(vec3(x,w.y+u*h,-70.-abs(u)*40.+(aSeed.z-.5)*26.),w.xy,uRot),s*(.62+.3*aSeed.z),c*(.72+.28*aSeed.z),0.,.1*env,vec2(.6,.5));
}
P car(){
 vec2 uv=aCar.xy;vec3 p=carAt(uv);p.z+=(aSeed.y-.3)*aCar.z*uCarS.x*.8;
 vec3 c=textureLod(uCarI,uv,2.5).rgb/max(.2,textureLod(uCarI,uv,2.5).a);float m=texture(uCarD,uv).g;
 c=c*1.12+.012;c+=m*uFlash*(.25+dot(c,vec3(1.8)));
 float shown=max(1.-clamp((uSweep-thr(uv.x,aSeed.x))*9.,0.,1.),smoothstep(0.,.05,gE));
 return P(p,aCar.z*uCarS.x*.95*shown*aCar.w,c,0.,m*uFlash,vec2(.35,.72));
}
P land(){ // карта Казахстана: путь Алматы, Уральск, Астана
 vec4 w=uSlot[0];float S=w.z;vec2 m=aMap.xy;float d=length(m-uCity[2]),wave=sin(d*34.-uT*2.2)*exp(-d*3.2);
 float h=wave*.010+aSeed.z*.004,s=S*.0076;vec3 c=mix(vec3(.13,.145,.17),vec3(.30,.33,.38),aSeed.x*.5+.5*max(0.,wave));
 if(aMap.z>2.5){ // дуги между городами
  int k=int(aMap.x);float t=fract(aMap.y+uT*.035);vec2 A=k==0?uCity[0]:uCity[1],B=k==0?uCity[1]:uCity[2];
  m=mix(A,B,t);h=.02+sin(t*PI)*length(B-A)*.30;s=S*.0068;c=vec3(.80,.16,.20);
 }else if(aMap.z>1.5){int k=int(aMap.x);m=(k==0?uCity[0]:k==1?uCity[1]:uCity[2])+(aSeed.xy-.5)*.013;h=aMap.y*(k==2?.13:.075);s=S*.0088;c=vec3(.76,.13,.17);}
 else if(aMap.z>.5){h+=.008;c=vec3(.05,.06,.075);}
 vec3 p=vec3(m.x,m.y*.80+h*.62,-m.y*.55+h*.8)*S;
 return P(spinAt(p+vec3(w.xy,0.),w.xy,uRot),s*step(-.5,aMap.z),c,0.,0.,FULL);
}
P laptop(){ // MacBook; код на экране рисует code.js
 vec4 w=uSlot[1];float S=w.z*1.04,k=aLap.w,kind=floor(k/10.);
 vec3 c=vec3(.70,.72,.75);float s=S*.0101;
 if(kind<.5){}
 else if(kind<1.5)c=vec3(.075,.085,.11);
 else if(kind<5.5)c=vec3(.10,.105,.12);
 else if(kind<6.5)c=vec3(.60,.62,.655);
 else if(kind<7.5)c=vec3(.018,.02,.024);
 else c=kind<8.5?vec3(.95,.36,.33):kind<9.5?vec3(.96,.74,.24):vec3(.25,.76,.36);
 if(k<-.5)s=0.;
 vec3 p=spinAt(aLap.xyz*S,vec2(0.),vec2(-.36,.24)+uRot)+vec3(w.xy,0.);
 return P(p,s,c,0.,0.,vec2(.42,.62));
}
P cloud(){
 float r=sqrt(aSeed.y)*uView.x*.75+30.,a=aSeed.x*TAU+uT*(.5+90./r)+r*.004;
 vec3 p=vec3(cos(a)*r,sin(a)*r*.30+(aSeed.z-.5)*uView.y*.22*(1.2-aSeed.y)-uView.y*.04,sin(a)*r*-.6);
 return P(p,(1.5+aSeed.w*4.)*uBorn,(aFlag.x>.5?vec3(.76,.13,.17):mix(vec3(.08,.09,.11),vec3(.45,.48,.52),aSeed.z)),1.,0.,FULL);
}
P scene(int i){if(i==0)return portrait();if(i==1)return snow();if(i==2)return orbit();if(i==3)return fire();if(i==4)return web();if(i==5)return voice();if(i==6)return car();if(i==8)return land();if(i==9)return laptop();return cloud();}
float delay(){
 if(uA==0)return aTile.y*.65+aSeed.x*.35;
 if(uB==6)return (1.-aCar.x)*.7+aSeed.x*.3;
 if(uA==6)return (1.-aCar.x)*.55+aSeed.x*.45;
 if(uB==0)return (1.-aTile.y)*.6+aSeed.x*.4;
 return aSeed.x;}
void main(){
 float e=stage_(delay()),k=e*e*(3.-2.*e);gE=(uA==6||uA==0)?e:0.;
#ifdef GLOW
 vec3 rest=vec3(0.,0.,1.);
#else
 vec3 rest=aNor;
#endif
 float wc=(uA==6?1.-k:0.)+(uB==6?k:0.);
 float yc=uYaw*wc,pc=0.;
 #define ORI(v) v.xz=mat2(cos(yc),-sin(yc),sin(yc),cos(yc))*v.xz;v.yz=mat2(cos(pc),sin(pc),-sin(pc),cos(pc))*v.yz;
 P a=scene(uA);vec3 p=a.p,c=a.c;float s=a.s,g=a.glow,spin=a.spin;vec2 lit=a.lit;
 if(uK>0.){P b=scene(uB);float arc=sin(PI*k);p=mix(a.p,b.p,k);s=mix(a.s,b.s,k);g=mix(a.glow,b.glow,k);spin=mix(a.spin,b.spin,k)+arc*1.4;
  c=mix(a.c,b.c,k);lit=mix(a.lit,b.lit,k);
  p.xy+=vec2(aSeed.y-.5,aSeed.w-.4)*arc*uView.y*.34;p.z+=(aSeed.z-.4)*arc*uView.y*.3;}
 // в сценах проектов работают первые uKeep кубиков, остальные плавно исчезают
#ifdef GLOW
 int id=gl_VertexID;
#else
 int id=gl_InstanceID;
#endif
 if(float(id)>=uKeep)s*=1.-(uA>0&&uA<6?1.-k:0.)-(uB>0&&uB<6?k:0.);
 float an=spin*(uT*(aSeed.x-.5)*2.5+aSeed.y*6.);mat2 r=mat2(cos(an),sin(an),-sin(an),cos(an));
 vec3 n=rest;n.xy=r*n.xy;n.yz=r*n.yz;ORI(n)
 c*=lit.x+lit.y*lam(n);
 // от курсора разлетаются только свободные кубики: портрет, машина, карта и MacBook цельные
 float free=1.-(uA==0||uA>7?1.-k:0.)-(uB==0||uB>7?k:0.)-wc;
 vec2 d=p.xy-uPtr.xy;p.xy+=normalize(d+.01)*exp(-dot(d,d)/9000.)*70.*uPtr.z*clamp(free,0.,1.);
#ifdef GLOW
 gl_Position=proj(p);bool on=g>.02&&s>.3&&(wc>.5||fract(aSeed.x*97.)<.4);
 if(!on)gl_Position=vec4(2.,2.,2.,1.);
 gl_PointSize=min(180.,mix(s*9.,s*13.,wc))*uDpr/gl_Position.w;vCol=c*g*mix(.20,.035,wc);
#else
 vec3 q=aPos*s;q.xy=r*q.xy;q.yz=r*q.yz;ORI(q)
 gl_Position=proj(p+q);vCol=c;
#endif
}`;
const CUBE_F=`#version 300 es
precision mediump float;in vec3 vCol;out vec4 o;void main(){o=vec4(vCol,1.);}`;
const GLOW_F=`#version 300 es
precision mediump float;in vec3 vCol;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);o=vec4(vCol*a*a,0.);}`;
const FACE_V=COMMON+`in vec2 aUV;out vec2 vUV;void main(){vUV=aUV;vec3 p=place(aUV);p.z-=1.;gl_Position=proj(p);}`;
const FACE_F=COMMON+`uniform sampler2D uFace;uniform vec2 uGrid;in vec2 vUV;out vec4 o;
void main(){
 vec4 c=texture(uFace,vUV);if(c.a<.04)discard;
 vec2 cell=floor(vUV*uGrid);float h=hash(cell);vec2 cu=(cell+.5)/uGrid;
 if(uA==0){if(stage_(cu.y*.65+h*.35)>.02)discard;}
 else if(stage_((1.-cu.y)*.6+h*.4)<.97)discard;
 vec3 rgb=c.rgb/max(c.a,.01);float l=dot(rgb,vec3(.3,.59,.11));
 float red=smoothstep(1.45,1.9,rgb.r/max(.02,rgb.g))*smoothstep(.2,.3,rgb.r)*smoothstep(.60,.64,vUV.y);
 vec3 bw=mono(clamp(pow(l,.85)*1.08,0.,1.),red)*.95+(hash(vUV*917.)-.5)*.022;
 vec3 dark=vec3(l*.42)+vec3(.02,.024,.03),v;
 float t=texture(uTrail,cu).r;bool on=uDev>dth(cu.y,h);
 v=on?mix(bw,rgb,step(.12+h*.1,t)):dark;
 o=vec4(v*c.a,c.a);
}`;
const CARM_V=COMMON+`in vec2 aUV;out vec2 vUV;void main(){vUV=aUV;vec3 p=carAt(aUV);p.z-=uCarS.x*.006;gl_Position=proj(p);}`;
const CARM_F=COMMON+`uniform sampler2D uCarI;uniform vec2 uGrid;in vec2 vUV;out vec4 o;
void main(){vec4 c=texture(uCarI,vUV);if(c.a<.04)discard;vec2 cell=floor(vUV*uGrid);float h=hash(cell);vec2 cu=(cell+.5)/uGrid;
 if(uSweep<thr(cu.x,h))discard;if(uA==6&&uB==0&&stage_((1.-cu.x)*.55+h*.45)>.02)discard;
 float m=texture(uCarD,vUV).g*uFlash;float lum=dot(c.rgb,vec3(.33));o=c*1.12;o.rgb+=m*c.a*(vec3(.16,.19,.24)+lum*vec3(5.2,5.6,6.2));}`;
// экран MacBook: плоскость чуть впереди кубиков, те же углы, что в laptop()
const SCR_V=COMMON+`in vec2 aUV;uniform vec4 uW;out vec2 vUV;void main(){vUV=vec2(aUV.x,1.-aUV.y);float y=mix(4.,48.,aUV.y);vec3 p=vec3(mix(-37.,37.,aUV.x),y*.955-13.,-19.44-y*.29+1.1)*.0099*uW.z*1.04;gl_Position=proj(spinAt(p,vec2(0.),vec2(-.36,.24)+uRot)+vec3(uW.xy,0.));}`;
const SCR_F=COMMON+`uniform sampler2D uImg;uniform float uAlpha;in vec2 vUV;out vec4 o;void main(){o=texture(uImg,vUV)*uAlpha;if(o.a<.004)discard;}`;
const WIN_V=COMMON+`in vec2 aUV;uniform vec4 uW;out vec2 vUV;void main(){vUV=vec2(aUV.x,1.-aUV.y);gl_Position=proj(spinAt(vec3(uW.xy+(aUV-.5)*uW.zw,0.),uW.xy,uRot*.5));}`;
const WIN_F=COMMON+`uniform sampler2D uImg;uniform vec4 uW;uniform float uAlpha;in vec2 vUV;out vec4 o;
void main(){vec2 q=abs(vUV-.5)*uW.zw-uW.zw*.5+14.;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-14.;float a=clamp(.5-d,0.,1.)*uAlpha;if(a<.01)discard;
 vec3 c=texture(uImg,vUV).rgb;c+=.16*smoothstep(-2.,-1.,d);o=vec4(c*a,a);}`;

const build=async()=>{const par=gl.getExtension('KHR_parallel_shader_compile'),list=[[CUBE_V,CUBE_F],[CUBE_V.replace('#version 300 es','#version 300 es\n#define GLOW'),GLOW_F],[FACE_V,FACE_F],[WIN_V,WIN_F],[CARM_V,CARM_F],[SCR_V,SCR_F]].map(([v,f])=>{const p=gl.createProgram(),sh=[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].map(([t,src])=>{const h=gl.createShader(t);gl.shaderSource(h,src);gl.compileShader(h);gl.attachShader(p,h);return h});gl.linkProgram(p);return{p,sh}});
 if(par)while(!gl.isContextLost()&&!list.every(x=>gl.getProgramParameter(x.p,par.COMPLETION_STATUS_KHR)))await new Promise(r=>setTimeout(r,16));
 return list.map(({p,sh})=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(sh.map(h=>gl.getShaderInfoLog(h)).join()+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}})};
const tex=(unit,src,pre,mip)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};

// Режем фото на плитки: мелкие на лице и по краям, крупные на костюме.
const tiles=(img,min)=>{
 const Z=img.naturalWidth>900?.5:1,W=Math.round(img.naturalWidth*Z),H=Math.round(img.naturalHeight*Z),c=document.createElement('canvas');min*=Z;c.width=W;c.height=H;
 const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H).data,out=[];
 const cut=(X,Y,S)=>{
  let n=0,a=0,l=0,l2=0,r=0,g=0,b=0;const st=Math.max(1,S>>3);
  for(let y=Y|0;y<Y+S&&y<H;y+=st)for(let i=X|0;i<X+S&&i<W;i+=st){const j=(y*W+i)*4,A=d[j+3]/255;n++;a+=A;if(A>.5){const L=(d[j]*.3+d[j+1]*.59+d[j+2]*.11)/255;l+=L;l2+=L*L;r+=d[j];g+=d[j+1];b+=d[j+2]}}
  if(!a)return;const m=l/a,va=l2/a-m*m,edge=a/n<.97;
  if(S>min&&(edge||va>.0006||S>min*4||Math.random()<.3)){const h=S/2;cut(X,Y,h);cut(X+h,Y,h);cut(X,Y+h,h);cut(X+h,Y+h,h);return}
  if(a/n<.5)return;r/=a;g/=a;b/=a;
  out.push([(X+S/2)/W,(Y+S/2)/H,S/W,clamp(Math.pow(m,.85)*1.08),Y>H*.62&&r>60&&r>g*1.6&&r>b*1.5?1:0])};
 const R=min*8;for(let y=0;y<H;y+=R)for(let i=0;i<W;i+=R)cut(i,y,R);
 for(let i=out.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[out[i],out[j]]=[out[j],out[i]]}return out};

// Карта: ровная сетка внутри контура, плотная граница и столбик над Астаной
const landPoints=n=>{const P=KZ.ring,out=[],d=Math.sqrt(.29/(n*.72));
 for(let y=-.3;y<.3;y+=d){const cut=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>y!==b[1]>y)cut.push((b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])}cut.sort((a,b)=>a-b);
  for(let i=0;i<cut.length;i+=2)for(let x=-.5+Math.ceil((cut[i]+.5)/d)*d;x<cut[i+1];x+=d)out.push([x,y,0])}
 const len=[0];for(let i=1;i<P.length;i++)len.push(len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const L=len.at(-1),e=.0055;for(let t=0,i=1;t<L;t+=e){while(len[i]<t)i++;const q=(t-len[i-1])/(len[i]-len[i-1]||1);out.push([P[i-1][0]+(P[i][0]-P[i-1][0])*q,P[i-1][1]+(P[i][1]-P[i-1][1])*q,1])}
 for(let k=0;k<3;k++)for(let i=0;i<110;i++)out.push([k+.1,Math.random(),2]);for(let k=0;k<2;k++)for(let i=0;i<(k?90:120);i++)out.push([k+.1,i/(k?90:120),3]);return out};
// MacBook: 0 алюминий, 1 экран, 2-4 код, 5 клавиши, 6 трекпад, 7 рамка, 8-10 кнопки окна
const lapPoints=()=>{const out=[],g=.0099,NX=41,NY=52,NZ=54,add=(x,y,z,k)=>out.push([x*g,y*g,z*g,k*10]);
 const lean=(x,y,z=0)=>[x,y*.955-13,-NZ*.36-y*.29+z],round=(x,y,X,Y,R)=>{const a=Math.max(0,Math.abs(x)-X+R),b=Math.max(0,Math.abs(y)-Y+R);return Math.hypot(a,b)>R+.3};
 for(let y=0;y<=NY;y++)for(let x=-NX;x<=NX;x++){const Y=y-NY/2;if(round(x,Y,NX,NY/2,3))continue;const rim=round(x,Y,NX-1,NY/2-1,2.4),frame=round(x,Y,NX-3,NY/2-3,1.4),notch=y>NY-5&&Math.abs(x)<5;add(...lean(x,y),rim?0:frame||notch?7:1)}
 for(let i=0;i<3;i++)add(...lean(-NX+6+i*2.4,NY-6,1),8+i);
 const z0=-NZ*.36+1;for(let z=0;z<=NZ;z++)for(let x=-NX;x<=NX;x++){if(round(x,z-NZ/2,NX,NZ/2,3))continue;const well=z>=5&&z<=28&&Math.abs(x)<=35,row=(z-5)%4,col=(x+35)%5,space=z>=25&&Math.abs(x)<13,key=well&&row<3&&(col<4||space),pad=z>=32&&z<=50&&Math.abs(x)<=15,edge=pad&&(z===32||z===50||Math.abs(x)===15);add(x,-14+(key?.35:0),z0+z,key?5:well?7:pad&&!edge?6:pad?7:0)}
 for(const l of[-15,-16]){for(let x=-NX+2;x<=NX-2;x++)add(x,l,z0+NZ-.3,Math.abs(x)<6&&l===-15?6:0);for(let z=3;z<NZ-2;z++){add(-NX+.2,l,z0+z,0);add(NX-.2,l,z0+z,0)}for(const s of[-1,1]){add(s*(NX-1),l,z0+NZ-1.1,0);add(s*(NX-.5),l,z0+NZ-2,0);add(s*(NX-1.6),l,z0+NZ-.6,0)}}
 return out};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

const start=async()=>{
 const face=$('face'),breathe=()=>new Promise(r=>setTimeout(r)),unpack=async(i,alpha)=>{await i.decode();try{return await createImageBitmap(i,{premultiplyAlpha:alpha?'premultiply':'none',colorSpaceConversion:'none'})}catch{return i}};
 // проекты догружаются во время заставки; если сеть не отвечает 15 секунд, показываем обычную страницу
 let given=false;const late=setTimeout(()=>{given=true;plain()},20000),programs=build();
 const faceReady=unpack(face,true),shape=()=>face.naturalWidth?face.naturalHeight/face.naturalWidth:.976;
 const [carBmp,carDepth]=await Promise.all([unpack($('car'),true),unpack($('cardepth'))]);
 const mobile=innerWidth<760;let T=[];
 await breathe();const Q=tiles($('car'),mobile?10:7.5);
 const lap=shuffle(lapPoints()),NC=Q.length,count=Math.max(NC,lap.length),land=shuffle(landPoints(Math.min(count,7000))),F=21,data=new Float32Array(count*F),R=Math.random;
 for(let i=0;i<count;i++){const t=[0,0,.01,0,0],c=Q[i%NC];
  data.set([t[0],t[1],t[2],t[3],R(),R(),R(),R(),c[0],c[1],c[2],i<NC?1:0,t[4],0,...(i<land.length?land[i]:[0,0,-1]),...(lap[i]||[0,0,0,-10])],i*F)}
 const [A,G,B,C,K,M]=await programs;await breathe();tex(7,carBmp,true,true);tex(8,carDepth);tex(9);await breathe();
 tex(1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));const GW=100,GH=Math.round(100*shape()),trail=new Float32Array(GW*GH),bytes=new Uint8Array(GW*GH);tex(2);shots.forEach((_,i)=>{gl.activeTexture(gl.TEXTURE0+unit(i));const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([20,24,32,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)});
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
 const at=(O,n,size,stride,off,div)=>{const l=gl.getAttribLocation(O.p,n);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,size,gl.FLOAT,false,stride*4,off*4);gl.vertexAttribDivisor(l,div)};
 const cube=[],cubeIx=[];for(let ax=0;ax<3;ax++)for(const s of[-1,1]){const k=cube.length/6;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[ax]=s*.5;p[(ax+1)%3]=a*.5;p[(ax+2)%3]=b*.5;n[ax]=s;cube.push(...p,...n)}cubeIx.push(...(s>0?[0,1,2,0,2,3]:[2,1,0,3,2,0]).map(i=>i+k))}
 const inst=(O,div)=>{at(O,'aTile',4,F,0,div);at(O,'aSeed',4,F,4,div);at(O,'aCar',4,F,8,div);at(O,'aFlag',2,F,12,div);at(O,'aMap',3,F,14,div);at(O,'aLap',4,F,17,div)};
 const va=gl.createVertexArray();gl.bindVertexArray(va);buf(new Float32Array(cube));at(A,'aPos',3,6,0,0);at(A,'aNor',3,6,3,0);const ib=buf(data);inst(A,1);buf(new Uint16Array(cubeIx),gl.ELEMENT_ARRAY_BUFFER);
 const vg=gl.createVertexArray();gl.bindVertexArray(vg);gl.bindBuffer(gl.ARRAY_BUFFER,ib);inst(G,0);
 const N=72,uv=[],ix=[];for(let y=0;y<=N;y++)for(let x=0;x<=N;x++)uv.push(x/N,y/N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*(N+1)+x;ix.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1)}
 const vb=gl.createVertexArray();gl.bindVertexArray(vb);buf(new Float32Array(uv));at(B,'aUV',2,2,0,0);buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER);
 const vk=gl.createVertexArray();gl.bindVertexArray(vk);const kb=buf(new Float32Array(uv));at(K,'aUV',2,2,0,0);buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER);
 const vc=gl.createVertexArray();gl.bindVertexArray(vc);buf(new Float32Array([0,0,1,0,0,1,1,1]));at(C,'aUV',2,2,0,0);const vm=gl.createVertexArray();gl.bindVertexArray(vm);buf(new Float32Array([0,0,1,0,0,1,1,1]));at(M,'aUV',2,2,0,0);gl.bindVertexArray(null);
 const keep=mobile?Math.min(count,5200):count,need=i=>i===0?T.length:i===8?land.length:i===9?lap.length:i>5?NC:keep;
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.depthFunc(gl.LEQUAL);

 let W,H,dpr=Math.min(devicePixelRatio||1,2),box,box0=0,wins=[],spots=[],carS;
 const size=()=>{W=stage.clientWidth;H=stage.clientHeight;cv.width=W*dpr;cv.height=H*dpr;track.style.height=UNIT()*LAST+H+'px';
  const r=shape(),small=W<760,h=small?Math.min(H*.6,W*1.22*r):Math.min(H*.86,W*.56*r),w=h/r;box0=-H/2+h/2-h*.035;box=[0,box0,w,h];
  {const c=$('car'),a=c.naturalHeight/c.naturalWidth,w=small?W*1.02:Math.min(W*.68,H*.7/a);carS=[w,w*a]}
  stage.style.setProperty('--gap',w*.212+W*.008+'px');
  const h1=document.querySelector('h1');h1.style.fontSize='';if(!small){const need=$('b').offsetWidth,have=W/2-w*.212-W*.038;if(need>have)h1.style.fontSize=parseFloat(getComputedStyle(h1).fontSize)*have/need+'px'}
  const st=stage.getBoundingClientRect();const rect=e=>{const q=e.getBoundingClientRect();return[q.left-st.left+q.width/2-W/2,H/2-(q.top-st.top+q.height/2),q.width,q.height]};wins=shots.map(rect);spots=slots.map(rect);EDITOR.size(spots[1][2]*.762*dpr*1.15,small)};
 size();addEventListener('resize',size);document.fonts.ready.then(size);$('lang').addEventListener('click',size);

 // портрет приехал: режем на плитки, дописываем в буфер, затем берём картинки проектов
 let faceOn=false;const faceIn=faceReady.then(async bmp=>{if(given)return;clearTimeout(late);T=tiles(face,(mobile?7:5.5)*face.naturalWidth/795).slice(0,count);await breathe();for(let i=0;i<count;i++){const t=T[i%T.length],o=i*F;data[o]=t[0];data[o+1]=t[1];data[o+2]=t[2];data[o+3]=t[3];data[o+12]=t[4];data[o+13]=i<T.length?1:0}
  gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);tex(1,bmp,true);size();faceOn=true;fetchShots();shots.forEach(async(p,i)=>{const b=await unpack(p).catch(()=>null);if(b){tex(unit(i),b,false,true);size()}})});faceIn.catch(e=>{console.error(e);plain()});

 let mx=0,my=0,rx=0,ry=0,last=-1e9,px=null,py=null,ptr=[0,0,0];
 let dev=0,show=0;
 let heat=0,warm=true,sky='';const paint=(u,v,power)=>{warm=true;const R=.105*GW,cx=u*GW,cy=v*GW;for(let y=Math.max(0,cy-R|0);y<Math.min(GH,cy+R+1);y++)for(let x=Math.max(0,cx-R|0);x<Math.min(GW,cx+R+1);x++){const q=1-Math.hypot(x-cx,y-cy)/R;if(q>0){const i=y*GW+x;trail[i]=Math.min(1.05,trail[i]+q*.42*power)}}};
 const move=(X,Y)=>{const r=stage.getBoundingClientRect(),x=X-r.left-W/2,y=H/2-(Y-r.top);mx=x/W*2;my=y/H*2;ptr=[x,y,1];last=performance.now();const u=(x-box[0])/box[2]+.5,v=((box[1]-y)/box[3]+.5)*GH/GW;
  if(px!==null){const n=Math.ceil(Math.hypot(u-px,v-py)/.03);for(let i=1;i<Math.min(n,30);i++)paint(px+(u-px)*i/n,py+(v-py)*i/n,1)}paint(u,v,1);px=u;py=v};
 addEventListener('pointermove',e=>move(e.clientX,e.clientY),{passive:true});
 addEventListener('touchmove',e=>move(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
 for(const n of['touchend','blur'])addEventListener(n,()=>px=null);root.addEventListener('pointerleave',()=>px=null);

 // Заставка: вихрь -> M5 -> портрет
 const END=5,HOLD=2.86,load=self.intro||{};let intro=scrollY>40||store.get('m5-tour')?END:0,rush=1.25,held=0;
 // если M5 уже собирается на экране загрузки, продолжаем с неё, а не с начала
 if(intro===END&&!load.shown){load.wait=0;await faceIn}
 if(load.shown){while(!load.ready)await new Promise(r=>setTimeout(r,30));intro=1.56}
 load.stop?.();if(given)return;
 const skip=()=>{if(intro<END){rush=3.5;calm=false}};for(const n of['wheel','touchmove','keydown','click'])addEventListener(n,e=>{if(!e.target.closest?.('.again'))skip()},{passive:true});let calm=true;
 for(const b of document.querySelectorAll('.again'))b.onclick=()=>{stop();scrollTo(0,0);cur=0;intro=0;rush=1.25;calm=true;born=0;last=-1e9;trail.fill(0);warm=true;px=null};
 const pins=[...document.querySelectorAll('.pin')];$('next').onclick=()=>{endTour();glide(Math.min(LAST,Math.round(at_())+1))};
 // Показ: после заставки сайт сам рассказывает о человеке и доходит до проектов. Любое действие его останавливает.
 let tour=0,since=0;const endTour=()=>{tour=0;},startTour=()=>{tour=1;since=0};
 for(const n of['wheel','touchstart','keydown','pointerdown'])addEventListener(n,endTour,{passive:true});
 let born=0;

 const COL=[[201,202,204],[201,202,204],[201,202,204],[201,202,204],[10,16,27],[8,9,14],[17,8,6],[6,16,23],[16,11,10],[201,202,204]],LIT=[[226,227,229],[226,227,229],[232,233,235],[226,227,229],[24,40,68],[34,31,52],[104,32,8],[13,56,72],[78,38,25],[226,227,229]];
 const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k))})`;
 const t0=performance.now();let prev=t0,cur=null,slow=0;
 const links=[...document.querySelectorAll('nav [data-go]')],ends=document.querySelectorAll('.open');
 const frame=now=>{requestAnimationFrame(frame);
  const r=track.getBoundingClientRect();const low=r.bottom<56;root.classList.toggle('low',low);if(low){tint('#121418');root.classList.add('dark');for(const l of links)l.removeAttribute('data-on')}if(r.bottom<0)return;
  const real=(now-prev)/1000,dt=Math.min(.05,real);slow=slow*.96+real*40;prev=now;const T=(now-t0)/1000;
  if(slow>42&&dpr>1&&T>3&&!TEST){dpr=Math.max(1,dpr*.72);slow=0;size()}
  const goal=clamp(-r.top/UNIT(),0,LAST);cur=cur===null?goal:cur+(goal-cur)*(1-Math.exp(-dt*8));
  if(goal>.05&&intro<END){rush=3.5;calm=false}
  if(intro<END&&!$('brief').open){const n=intro+Math.min(real,.12)*rush;intro=faceOn?Math.min(END,n):Math.max(intro,Math.min(HOLD,n));if(!faceOn&&intro>=HOLD)held+=dt;if(intro>=END){store.set('m5-tour','1');if(calm)startTour()}}
  if(tour&&!ride){if($('brief').open)endTour();else{since+=Math.min(real,.2);const j=Math.round(at_());if(j>=FIRST)endTour();else if(since>(j?5:2.4)){since=0;glide(j+1)}}}
  born=Math.min(1,born+dt*2.5);
  const inIntro=intro<END,q=inIntro?0:cur;
  let a,b,k;
  if(inIntro){if(intro<1.7){a=7;b=6;k=ss(.15,1.7,intro)}else{a=6;b=0;k=clamp((intro-3.1)/1.75)}}
  else{const i=Math.min(LAST-1,Math.floor(q)),f=q-i;a=ORDER[i];b=ORDER[i+1];k=clamp((f-.2)/.6);if(a===b)k=0;if(k===0)b=a;else if(k===1){a=b;k=0}}
  const idle=now-last>3500,edge=q<=1?0:Math.min(q-1,LAST-q),home=Math.min(q,LAST-q)<.06&&!inIntro;
  box[0]=(q<FIRST&&W>=760?W*.225*ss(.1,.95,q):0)+rx*H*.05;box[1]=box0-ry*H*.04;
  if(k===0&&a===0)dev=Math.min(1.05,dev+dt*(q<.02||q>LAST-.02?1.15:2));else if(b===0||a!==0)dev=0;
  // один раз после заставки показываем приём сами, дальше портрет спокоен
  if(dev>=1.05&&home&&idle&&show<1){show+=dt/1.5;const w=ss(0,1,show);paint(.24+w*.62,.86-w*.62,.55)}
  const fade=Math.exp(-dt*1.25),hold=inIntro?0:1-ss(.14,.3,edge);let top=0;if(heat>.002||warm){for(let i=0;i<trail.length;i++){const v=trail[i]*=fade;if(v>top)top=v;bytes[i]=Math.min(255,v*hold*255)}if(top<=.002){trail.fill(0);bytes.fill(0);top=0}warm=false;
   gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,GW,GH,0,gl.RED,gl.UNSIGNED_BYTE,bytes)}heat=top;
  rx+=((idle?Math.sin(T*.5)*.13:mx*.2)-rx)*dt*4;ry+=((idle?0:-my*.1)-ry)*dt*4;ptr[2]*=Math.exp(-dt*(now-last>700?2:0));
  // Машина: медленный разворот, вспышка фар, рывок на зрителя
  const go=clamp((intro-2.95)/1.5),yaw=-.05+.1*ss(.6,3.2,intro)+.035*Math.sin(held*.9),sweep=1.05*ss(1.55,2.2,intro),flash=ss(2.2,2.27,intro)*(1-ss(2.32,2.46,intro))+ss(2.52,2.62,intro);
  const carT=[-go*go*W*.12,-H*(W<760?.10:.01)-go*go*H*.10,go*go*go*H*.75,0];
  const sh=$('shade');sh.style.opacity=inIntro?ss(1.1,1.8,intro)*(1-ss(2.95,3.3,intro)):0;sh.style.width=carS[0]*1.02+'px';sh.style.height=carS[1]*.42+'px';sh.style.transform=`translate(-50%,-50%) translate(${carS[0]*.06}px,${carS[1]*.31+H*(W<760?.10:.01)}px) rotate(-14deg)`;
  // Страница
  const i=Math.min(LAST-1,Math.floor(q)),bk=ss(.2,.8,q-i);{const c=`radial-gradient(90% 85% at ${i===5&&bk>.5||i===6&&bk<=.5?'50% 100%':'62% 42%'},${mix(LIT[i],LIT[i+1],bk)},${mix(COL[i],COL[i+1],bk)})`;if(c!==sky){stage.style.background=sky=c}if(!low)tint(mix(COL[i],COL[i+1],bk))}
  const dark=Math.min(ss(FIRST-.95,FIRST-.5,q),1-ss(LAST-.5,LAST-.05,q));root.classList.toggle('dark',dark>.5||low);
  const up=inIntro?ss(3.7,4.8,intro):1,away=ss(.12,.45,Math.min(q,LAST-q)),off=(away+(1-up)*.35)*W*.5;
  $('a').style.transform=`translateX(${-off}px)`;$('b').style.transform=`translateX(${W<760?-off:off}px)`;$('a').style.opacity=$('b').style.opacity=up*(1-away);
  for(const e of ends){const o=e.id==='contact'?ss(LAST-.28,LAST-.05,q):(e.classList.contains('role')&&inIntro?Math.max(up,1-ss(3.0,3.3,intro)):up)*(1-ss(.04,.2,q));e.style.opacity=o;e.style.visibility=o>.02?'visible':'hidden'}
  {const o=(inIntro?0:1)*(q<LAST-.5?1-ss(.1,.25,Math.abs(q-Math.round(q))):0),n=$('next');n.style.opacity=o;n.style.visibility=o>.02?'visible':'hidden'}
  const now_=Math.round(q);links.forEach(l=>{const g=+l.dataset.go;l.toggleAttribute('data-on',!low&&now_>0&&(g===now_||g===1&&now_<FIRST||g===FIRST&&now_>FIRST&&now_<LAST))});about.forEach((e,j)=>{const d=q-(j+1),o=1-ss(.2,.36,Math.abs(d));e.style.visibility=o>.02?'visible':'hidden';e.style.opacity=o;e.firstElementChild.style.transform=`translateY(${-d*60}px)`});
  const live=wins.map((w,j)=>{const d=q-(j+FIRST),o=1-ss(.26,.46,Math.abs(d)),y=d<0?-ss(.1,.5,-d)*H*.45:ss(.18,.5,d)*H*.4;const s=scenes[j],to=1-ss(.2,.34,Math.abs(d));s.style.visibility=to>.02?'visible':'hidden';s.style.opacity=to;s.firstElementChild.style.transform=`translateY(${-y*.35}px)`;return{r:[w[0],w[1]+y,w[2],w[3]],o}});
  // Подписи городов держатся за столбики
  if(q>1.3&&q<2.7){const w=spots[0],S=w[2],D=H*1.7,c=Math.cos(rx),s_=Math.sin(rx),c2=Math.cos(ry),s2=Math.sin(ry);pins.forEach((e,k)=>{const[x,y]=KZ.cities[k],h=k?(k===2?.182:.097):0;let X=x*S,Y=(y*.8+h*.62)*S,Z=(-y*.55+h*.8)*S;[X,Z]=[X*c+Z*s_,-X*s_+Z*c];[Y,Z]=[Y*c2-Z*s2,Y*s2+Z*c2];const f=D/(D-Z),half=e.offsetWidth/2,sx=Math.min(W-half-12,Math.max(half+12,W/2+(X+w[0])*f)),sy=H/2-(Y+w[1])*f;e.style.transform=`translate(${sx-half}px,${k?sy-e.offsetHeight-4:sy+S*.035}px)`})}
  // Кадр
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const base=O=>{gl.useProgram(O.p);const u=O.u;gl.uniform2f(u.uView,W,H);gl.uniform4f(u.uBox,...box);gl.uniform2f(u.uRot,rx,ry);gl.uniform1f(u.uK,k);gl.uniform1f(u.uT,T);gl.uniform1i(u.uA,a);gl.uniform1i(u.uB,b);gl.uniform1f(u.uDev,dev);gl.uniform1i(u.uTrail,2);gl.uniform1i(u.uCarI,7);gl.uniform1i(u.uCarD,8);gl.uniform1f(u.uYaw,yaw);gl.uniform1f(u.uFlash,flash);gl.uniform1f(u.uSweep,sweep);gl.uniform4f(u.uCarT,...carT);gl.uniform2f(u.uCarS,...carS);return u};
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);let u;
  if(a===0||b===0){u=base(B);gl.uniform1i(u.uFace,1);gl.uniform2f(u.uGrid,GW,GH);gl.bindVertexArray(vb);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)}
  if(inIntro&&sweep>0){u=base(K);gl.uniform2f(u.uGrid,130,Math.round(130*carS[1]/carS[0]));gl.bindVertexArray(vk);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)}
  u=base(C);gl.bindVertexArray(vc);live.forEach((w,j)=>{if(w.o<.02)return;gl.uniform4f(u.uW,...w.r);gl.uniform1f(u.uAlpha,w.o);gl.uniform1i(u.uImg,unit(j));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)});
  const read=1-ss(.1,.2,Math.abs(q-3));let code=false;if(read>0&&!inIntro){code=true;if(EDITOR.tick(dt,T)){gl.activeTexture(gl.TEXTURE9);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,EDITOR.cv);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);}}
  const fill=O=>{u=base(O);gl.uniform4fv(u.uWin,live.flatMap(w=>w.r));gl.uniform4fv(u.uSlot,spots.flat());gl.uniform2fv(u.uCity,KZ.cities.flat());gl.uniform1f(u.uLie,ss(FIRST-.28,FIRST+.02,q));gl.uniform1f(u.uBorn,born);gl.uniform1f(u.uKeep,keep);gl.uniform1f(u.uDpr,dpr);gl.uniform3f(u.uPtr,...ptr)};
  // когда на экране просто фото и курсор стоит, кубиков не видно: не считаем их
  if(a!==0||b!==0||dev<1.05||heat>.08){gl.enable(gl.CULL_FACE);fill(A);gl.bindVertexArray(va);gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0,Math.max(need(a),need(b)));gl.disable(gl.CULL_FACE)}
  if(code){gl.disable(gl.DEPTH_TEST);u=base(M);gl.uniform4f(u.uW,...spots[1]);gl.uniform1i(u.uImg,9);gl.uniform1f(u.uAlpha,read);gl.bindVertexArray(vm);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.DEPTH_TEST)}
  if(inIntro||a>1&&a<6||b>1&&b<6){gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE);fill(G);gl.bindVertexArray(vg);gl.drawArrays(gl.POINTS,0,Math.max(need(a),need(b)));gl.depthMask(true)}
 };
 cv.addEventListener('webglcontextlost',plain);
 if(TEST)window.__intro=v=>{intro=v;rush=0};root.classList.add('on');requestAnimationFrame(frame)};
if(gl)start().catch(e=>{console.error(e);plain()});else plain();

}
