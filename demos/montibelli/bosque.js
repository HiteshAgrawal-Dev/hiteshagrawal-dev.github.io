/* bosque.js : el bosque que se descubre de oído. WebGL2 + Web Audio, sin librerías.
   Paso 1 (baja resolución): video real + luz de la hora + niebla + rayos + lámparas.
   Paso 2 (resolución completa): visor con aumento, ave, ondas de sonido y grano. */
(()=>{'use strict';
const BASE=document.currentScript?document.currentScript.dataset.base||'':'';
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),mez=(a,b,t)=>a+(b-a)*t,sua=(a,b,v)=>{const t=lim((v-a)/(b-a),0,1);return t*t*(3-2*t)};

/* La luz de cada hora. ga=ganancia li=sombra sat fc=color de niebla fd=densidad rc=color de rayos ri=fuerza ni=noche la=lámparas */
const HORAS=[
 {h:312,ga:[.30,.44,.60],li:[.004,.011,.020],sat:.50,fc:[.060,.110,.150],fd:.80,rc:[.5,.6,.8],ri:0,ni:.35,la:.55},
 {h:345,ga:[.62,.70,.78],li:[.008,.012,.016],sat:.68,fc:[.235,.255,.270],fd:.66,rc:[1,.80,.62],ri:.35,ni:.05,la:.35},
 {h:385,ga:[1.35,1.06,.74],li:[.010,.008,.004],sat:.98,fc:[.62,.46,.28],fd:.44,rc:[1,.74,.40],ri:1.15,ni:0,la:.12},
 {h:435,ga:[1.42,1.28,.98],li:[.004,.004,.002],sat:1.08,fc:[.66,.62,.46],fd:.20,rc:[1,.88,.60],ri:.75,ni:0,la:0},
 {h:490,ga:[1.42,1.40,1.26],li:[0,0,0],sat:1.12,fc:[.70,.74,.66],fd:.07,rc:[1,.95,.80],ri:.35,ni:0,la:0},
 {h:1070,ga:[1.25,.72,.42],li:[.012,.006,.010],sat:.90,fc:[.50,.24,.16],fd:.30,rc:[1,.52,.26],ri:.75,ni:0,la:.55},
 {h:1180,ga:[.050,.082,.135],li:[.0016,.0034,.0070],sat:.42,fc:[.010,.018,.030],fd:.42,rc:[0,0,0],ri:0,ni:1,la:1}
];
const luzDe=x=>{const i=lim(Math.floor(x),0,HORAS.length-2),t=lim(x-i,0,1),a=HORAS[i],b=HORAS[i+1],o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,j)=>mez(v,b[k][j],t)):mez(a[k],b[k],t);return o};

const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const COMUN=`#version 300 es
precision highp float;precision highp sampler2D;
uniform sampler2D V,D,N;uniform vec2 R;uniform vec4 C;uniform vec3 ga,li,fc,rc;uniform float sat,fd,ri,ni,la,T;uniform vec2 par;
float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 lin(vec3 c){return c*c;}
vec3 vb(vec2 u,float l){vec2 e=exp2(l)*vec2(.00055,.00098);return .25*(textureLod(V,u+e*vec2(.7,.3),l).rgb+textureLod(V,u+e*vec2(-.3,.7),l).rgb+textureLod(V,u+e*vec2(-.7,-.3),l).rgb+textureLod(V,u+e*vec2(.3,-.7),l).rgb);}
float lam(vec2 u,vec2 p,float k){vec2 d=(u-p)*vec2(1.778,1.);d.y-=.05;return exp(-dot(d*vec2(1.,.72),d*vec2(1.,.72))*k);}
vec3 luz(vec3 s,vec2 u,vec3 extra){
 vec3 c=lin(s);float l=lu(s),mx=max(s.r,max(s.g,s.b)),mn=min(s.r,min(s.g,s.b));float cielo=smoothstep(.42,.78,l)*(1.-smoothstep(.10,.34,(mx-mn)/(mx+.01)))*(1.-smoothstep(.34,.48,u.y))*(1.-smoothstep(.50,.60,u.x));
 c*=mix(1.,.10,cielo*ni);
 vec3 o=c*ga;o=mix(vec3(lu(o)),o,sat)+li;
 float f=lam(u,vec2(.6295,.566),42.)*1.15+lam(u,vec2(.3545,.516),95.)*.75+lam(u,vec2(.0945,.508),95.)*.8;
 o+=c*vec3(1.,.56,.22)*f*la*3.4;
 vec2 g1=(u-vec2(.6295,.568))*vec2(1.778,1.),g2=(u-vec2(.3545,.517))*vec2(1.778,1.),g3=(u-vec2(.0945,.509))*vec2(1.778,1.);
 o+=vec3(1.,.60,.24)*la*(exp(-dot(g1,g1)*2600.)*1.3+exp(-dot(g2,g2)*5200.)*.8+exp(-dot(g3,g3)*5200.)*.8+(exp(-dot(g1,g1)*190.)+.6*exp(-dot(g2,g2)*420.)+.6*exp(-dot(g3,g3)*420.))*.055);
 return o+c*extra;}
`;
const FS1=COMUN+`uniform vec2 S;uniform vec3 L;uniform float on;out vec4 o;
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=p/R;vec2 u=C.xy+q*C.zw;float d=texture(D,u).r;u+=par*(1.-d);
 vec3 s=textureLod(V,u,0.).rgb;vec3 bl=vb(u,1.6);s=clamp(s+(s-bl)*.55,0.,1.);s=mix(s,bl,on*.35);
 float r=length((p-L.xy)/L.z);vec3 c=luz(s,u,vec3(1.,.90,.72)*ni*.55*on*exp(-r*r*.42));
 float n=texture(N,u*vec2(1.5,.8)+vec2(T*.0065,-T*.002)).r*.62+texture(N,u*vec2(3.3,1.9)-vec2(T*.0110,T*.001)).r*.38;
 float f=clamp(fd*(.16+.92*d)*(.38+1.24*n)*mix(.55,1.05,smoothstep(.05,.62,q.y))*mix(1.,.70,smoothstep(.72,1.,q.y)),0.,.95);
 c=mix(c,fc,f);
 if(ri>.01){vec2 st=(S-u)/13.*.92;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453),a=0.,w=1.;vec2 v=u;for(int i=0;i<12;i++){a+=smoothstep(.50,.92,lu(textureLod(V,v+st*j,3.2).rgb))*w;v+=st;w*=.93;}
  c+=rc*ri*a/9.*(.30+.75*d)*(.55+.9*n)*.30*smoothstep(1.25,.15,length((u-S)*vec2(1.5,1.)));}
 vec2 z=(q-.5)*vec2(1.02,1.);c*=1.-.62*pow(min(1.,dot(z,z)*2.05),1.5);
 o=vec4(sqrt(clamp(c/(c+1.),0.,1.)),1.);}`;
const FS2=COMUN+`uniform sampler2D E,B;uniform vec2 P,di;uniform vec4 L;uniform float fo,sh,dw,lv,on,dp;out vec4 o;
vec3 tono(vec3 c){c*=1.18;return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),q=p/R;vec3 e=texture(E,vec2(q.x,1.-q.y)).rgb;e*=e;vec3 c=e/max(1.-e,.02);
 vec2 k=(p-L.xy)/L.z;float r=length(k);vec2 nn=k/max(r,1e-4);
 c*=mix(1.,.80,on*(1.-ni));c*=1.-.50*on*(1.-smoothstep(1.02,1.42,r));
 if(r<1.0&&on>.001){vec2 lo=k*(1.+.10*r*r);vec2 uz=C.xy+(L.xy+lo*L.z/L.w)/R*C.zw;vec3 s=vb(uz,mix(1.7,.5,fo*.7));
  float foco=mix(.55,1.,smoothstep(1.,.15,r));vec3 torch=vec3(1.,.90,.72)*ni*1.25*foco;vec3 z=luz(s,uz,torch)*mix(1.28,1.,ni);
  float d=texture(D,uz).r;z=mix(z,fc,clamp(fd*(.10+.55*d),0.,.8)*(1.-.55*fo));
  vec2 bl=lo+(L.xy-P)*L.w/L.z;float rb=length(bl);float al=sh*(1.-smoothstep(.74,1.04,rb));
  if(al>.002){vec2 ub=.5+bl*.47;float ld=(1.-fo)*4.2,ca=.0016*smoothstep(.55,1.,r);vec3 b=vec3(textureLod(B,ub+nn*ca,ld).r,textureLod(B,ub,ld).g,textureLod(B,ub-nn*ca,ld).b);
   vec3 bb=lin(b);vec3 dia=bb*mix(ga*1.05,vec3(1.25,1.22,1.16),.70);dia=mix(dia,fc,fd*.13);vec3 noc=bb*vec3(1.,.90,.73)*1.75*foco+bb*ga;z=mix(z,mix(dia,noc,ni),al);}
  z*=1.-.80*smoothstep(.70,1.,r);z+=vec3(.55,.62,.62)*.05*pow(max(dot(nn,normalize(vec2(-.62,-.78))),0.),5.)*smoothstep(.72,.94,r);
  c=mix(c,z,on);}
 float aa=1.6/L.z;float rim=smoothstep(.985-aa,.985+aa,r)*(1.-smoothstep(1.052-aa,1.052+aa,r));
 vec3 met=vec3(.010,.013,.012)+vec3(.30,.31,.29)*pow(max(dot(nn,normalize(vec2(-.55,-.83))),0.),7.)*smoothstep(1.05,1.0,r)+vec3(.05)*pow(max(dot(nn,normalize(vec2(.6,.8))),0.),6.);
 c=mix(c,met,rim*on);
 if(dw>.001){float an=atan(k.x,-k.y)/6.28318;an=an<0.?an+1.:an;float ar=smoothstep(1.018-.017-aa,1.018-.017+aa,r)*(1.-smoothstep(1.018+.017-aa,1.018+.017+aa,r));c=mix(c,vec3(1.35,.72,.075),ar*step(an,dw)*on);}
 if(lv>.003){for(int i=0;i<3;i++){float fi=float(i),rk=1.17+.135*fi;float g=dp/L.z*1.5;float ring=smoothstep(.016+g,.004,abs(r-rk));float cs=dot(nn,di),an=.80-.12*fi;float w=smoothstep(cos(an),cos(an*.55),cs);
   float pu=.45+.55*sin(T*7.5+fi*1.15);c+=vec3(.11,.86,.78)*ring*w*lv*pu*(1.-.20*fi)*on*1.25;}}
 float gr=fract(sin(dot(gl_FragCoord.xy+fract(T)*61.7,vec2(12.9898,78.233)))*43758.5453)-.5;
 vec3 f=pow(tono(c),vec3(1./2.12));f+=gr*.030*(1.-.6*lu(f));o=vec4(f,1.);}`;
const VSP=`#version 300 es
precision highp float;uniform float T,ni,dp,am;uniform vec2 R;out vec3 col;float h(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){float i=float(gl_VertexID),a=h(i+1.),b=h(i+31.),c=h(i+77.);vec2 p=vec2(fract(a+T*(.004+.010*c)*(b>.5?1.:-1.)+.02*sin(T*.35+i)),fract(b+.05*sin(T*(.16+.22*c)+i*2.1)+.02*sin(T*.7+i)));
 float lu=mix(.10+.18*c,pow(max(0.,sin(T*(.7+.9*a)+i*3.7)),7.)*1.5,ni);if(ni>.5)p.y=.40+.55*p.y;col=mix(vec3(1.,.90,.66),vec3(.72,1.,.30),ni)*lu*am;
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);gl_PointSize=dp*mix(1.4+3.4*c*c,3.+3.5*c,ni);}`;
const FSP=`#version 300 es
precision highp float;in vec3 col;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*4.5);o=vec4(col*a*.55,1.);}`;

const carga=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=BASE+u});

class Escena{
 constructor(el,op){this.el=el;this.cv=el.querySelector('canvas');this.op=op;const g=this.g=this.cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!op.captura});if(!g)throw new Error('sin webgl2');
  this.hora=op.hora;this.horaMeta=op.hora;this.lx=op.x;this.ly=op.y;this.mx=op.x;this.my=op.y;this.on=1;this.fo=0;this.sh=0;this.dw=0;this.lv=0;this.zoom=1.7;this.rad=1;this.radMeta=1;this.ave=null;this.vis=false;this.t0=performance.now();this.esc=1;this.lento=0;this.px=0;this.py=0;
  this.p1=this.prog(VS,FS1);this.p2=this.prog(VS,FS2);this.pp=this.prog(VSP,FSP);
  this.va=g.createVertexArray();g.bindVertexArray(this.va);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.vac=g.createVertexArray();
  this.tV=this.tex(true);this.tB=this.tex(true);this.tD=this.tex(false);this.tN=this.tex(true,true);this.tE=this.tex(false);this.fb=g.createFramebuffer();this.ruido();}
 prog(v,f){const g=this.g,p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);u[a.name]=g.getUniformLocation(p,a.name)}return{p,u}}
 tex(mip,rep){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);const w=rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([20,30,28,255]));if(mip)g.generateMipmap(g.TEXTURE_2D);return t}
 sube(t,img,mip){const g=this.g;g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);if(mip)g.generateMipmap(g.TEXTURE_2D)}
 ruido(){const n=128,a=new Float32Array(n*n);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(const [f,w] of [[4,.5],[8,.27],[16,.14],[32,.09]]){const v=Array.from({length:f*f},rnd);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0;let u=X-i,t=Y-j;u=u*u*(3-2*u);t=t*t*(3-2*t);const q=(a,b)=>v[(b%f)*f+(a%f)];a[y*n+x]+=w*mez(mez(q(i,j),q(i+1,j),u),mez(q(i,j+1),q(i+1,j+1),u),t)}}const d=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++)d[i*4]=lim((a[i]-.22)/.56,0,1)*255;const g=this.g;g.bindTexture(g.TEXTURE_2D,this.tN);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,n,n,0,g.RGBA,g.UNSIGNED_BYTE,d);g.generateMipmap(g.TEXTURE_2D)}
 async prepara(){const [f,d]=await Promise.all([carga('img/bosque.webp'),carga('img/hondura.png')]);this.sube(this.tV,f,true);this.sube(this.tD,d,false);if(this.op.ave){const p=this.pon(this.op.ave).catch(()=>{});if(this.op.captura)await p}this.listo=true;this.mide();this.pinta(performance.now());return this}
 async pon(a){this.ave=a;const i=await carga('img/v-'+a.id+'.webp');if(this.ave===a){this.sube(this.tB,i,true);this.fotoLista=a.id}}
 video(){if(this.v||quieto||this.op.captura||(navigator.connection&&navigator.connection.saveData))return;const v=this.v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.setAttribute('muted','');v.setAttribute('playsinline','');v.src=BASE+'video/bosque.mp4';v.play().catch(()=>{});this.vt=-1}
 mide(){const w=this.el.clientWidth,h=this.el.clientHeight,d=Math.min(devicePixelRatio||1,2)*this.esc;this.w=w;this.h=h;const W=Math.round(w*d),H=Math.round(h*d);this.d=W/w;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}
  const k=Math.min(1,Math.sqrt(620000*this.esc/(W*H)));this.W1=Math.max(2,Math.round(W*k));this.H1=Math.max(2,Math.round(H*k));const g=this.g;g.bindTexture(g.TEXTURE_2D,this.tE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,this.W1,this.H1,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.tE,0);g.bindFramebuffer(g.FRAMEBUFFER,null);this.R=lim(Math.min(w,h)*.285,96,Math.min(200,h*.25))}
 cam(){const a=this.w/this.h,b=16/9,m=.965;let z=1,w=1;if(a<b)z=a/b;else w=b/a;z*=m;w*=m;const mg=(1-m)/2;return[mg+(m-z)*this.lx+this.px*.004,mg+(m-w)*this.ly+this.py*.003,z,w]}
 /* mundo (0..1) -> pantalla en px */
 pant(x,y){const c=this.cam();return[(x-c[0])/c[2]*this.w,(y-c[1])/c[3]*this.h]}
 dist(){if(!this.ave)return 9;return Math.hypot((this.lx-this.ave.x)*1.6,this.ly-this.ave.y)}
 paso(dt){const k=1-Math.exp(-dt*(this.auto?3.2:13));this.lx+=(this.mx-this.lx)*k;this.ly+=(this.my-this.ly)*k;this.hora+=(this.horaMeta-this.hora)*(1-Math.exp(-dt*1.15));this.rad+=(this.radMeta-this.rad)*(1-Math.exp(-dt*5));
  if(this.ave&&this.fotoLista===this.ave.id){const [bx,by]=this.pant(this.ave.x,this.ave.y),[lx,ly]=[this.lx*this.w,this.ly*this.h],q=Math.hypot(bx-lx,by-ly)/(this.R*this.rad);this.q=q;const f=1-sua(.10,.72,q),s=1-sua(.62,1.12,q);this.fo+=(f-this.fo)*(1-Math.exp(-dt*7));this.sh+=(s-this.sh)*(1-Math.exp(-dt*9))}else{this.fo*=.9;this.sh*=.85;this.q=9}}
 pinta(ms){const g=this.g,T=(ms-this.t0)/1000%600;
  if(this.v&&this.v.readyState>=2&&this.v.currentTime!==this.vt){this.vt=this.v.currentTime;try{this.sube(this.tV,this.v,true)}catch(e){}}
  const L=luzDe(this.hora),c=this.cam(),d=this.d,k=this.W1/this.cv.width;const lx=this.lx*this.w*d,ly=this.ly*this.h*d,r=this.R*this.rad*d;const b=this.ave?this.pant(this.ave.x,this.ave.y).map(v=>v*d):[-9999,-9999];
  const com=(P,W,H)=>{g.useProgram(P.p);const u=P.u,t=(n,x,i)=>{if(u[n]!==undefined){g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(u[n],i)}};t('V',this.tV,0);t('D',this.tD,1);t('N',this.tN,2);t('E',this.tE,3);t('B',this.tB,4);g.uniform2f(u.R,W,H);g.uniform4f(u.C,...c);for(const n of['ga','li','fc','rc'])if(u[n])g.uniform3f(u[n],...L[n]);for(const n of['sat','fd','ri','ni','la'])if(u[n])g.uniform1f(u[n],L[n]);if(u.T)g.uniform1f(u.T,T);if(u.par)g.uniform2f(u.par,(this.lx-.5)*-.022,(this.ly-.5)*-.012);if(u.on)g.uniform1f(u.on,this.on);return u};
  g.bindVertexArray(this.va);g.disable(g.BLEND);
  g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,this.W1,this.H1);let u=com(this.p1,this.W1,this.H1);g.uniform2f(u.S,.36,-.10);g.uniform3f(u.L,lx*k,ly*k,r*k);g.drawArrays(g.TRIANGLES,0,3);
  if(!quieto){g.useProgram(this.pp.p);const m=this.pp.u;g.uniform1f(m.T,T+40);g.uniform1f(m.ni,L.ni>.6?1:0);g.uniform1f(m.dp,Math.max(1,this.H1/620));g.uniform1f(m.am,L.ni>.6?1:lim(L.ri*.9,0,1));if(m.R)g.uniform2f(m.R,this.W1,this.H1);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.bindVertexArray(this.vac);g.drawArrays(g.POINTS,0,L.ni>.6?26:46);g.disable(g.BLEND);g.bindVertexArray(this.va)}
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,this.cv.width,this.cv.height);u=com(this.p2,this.cv.width,this.cv.height);g.uniform4f(u.L,lx,ly,r,this.zoom);g.uniform2f(u.P,...b);const dx=b[0]-lx,dy=b[1]-ly,m=Math.hypot(dx,dy)||1;g.uniform2f(u.di,dx/m,dy/m);g.uniform1f(u.fo,this.fo);g.uniform1f(u.sh,this.sh);g.uniform1f(u.dw,this.dw);g.uniform1f(u.lv,this.lv);g.uniform1f(u.dp,d);g.drawArrays(g.TRIANGLES,0,3);
  if(!this.visto){this.visto=true;this.el.classList.add('viva')}}
 arranca(fn){let a=performance.now(),n=0,s=0;const io=new IntersectionObserver(e=>{this.vis=e[e.length-1].isIntersecting;if(this.vis){this.video();if(this.v)this.v.play().catch(()=>{});a=performance.now();if(!this.raf)this.raf=requestAnimationFrame(bucle)}else if(this.v)this.v.pause();this.op.alVer&&this.op.alVer(this.vis)},{rootMargin:'8% 0px'});
  const bucle=t=>{this.raf=0;if(!this.vis||document.hidden)return;const dt=Math.min(.05,(t-a)/1000);n++;s+=t-a;a=t;if(n===50){const f=s/n;n=0;s=0;if(f>27&&this.esc>.55){this.esc=Math.max(.55,this.esc*.82);this.mide()}}this.paso(dt);fn&&fn(dt,t);this.pinta(t);this.raf=requestAnimationFrame(bucle)};
  io.observe(this.el);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&this.vis&&!this.raf){a=performance.now();this.raf=requestAnimationFrame(bucle)}});let z;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(()=>{const w=this.el.clientWidth;if(w!==this.w||Math.abs(this.el.clientHeight-this.h)>90)this.mide()},120)})}
}

/* Sonido: volumen + filtro según la distancia; izquierda/derecha según el lado */
class Oido{
 constructor(){this.buf={};this.n=0;this.nodo=null;this.mudo=false}
 async abre(){if(!this.c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;const c=this.c=new A;this.todo=c.createGain();this.todo.gain.value=1;const cp=c.createDynamicsCompressor();this.todo.connect(cp);cp.connect(c.destination);this.g=c.createGain();this.g.gain.value=0;this.lp=c.createBiquadFilter();this.lp.type='lowpass';this.lp.frequency.value=700;this.p=c.createStereoPanner?c.createStereoPanner():c.createGain();this.an=c.createAnalyser();this.an.fftSize=512;this.dat=new Uint8Array(512);this.lp.connect(this.an);this.lp.connect(this.p);this.p.connect(this.g);this.g.connect(this.todo);this.am=c.createGain();this.am.gain.value=0;this.am.connect(this.todo)}
  if(this.c.state!=='running')await this.c.resume().catch(()=>{});if(!this.amb){this.amb=true;this.trae('bosque').then(b=>{const s=this.c.createBufferSource();s.buffer=b;s.loop=true;s.connect(this.am);s.start()}).catch(()=>{this.amb=false})}return true}
 async trae(id){if(!this.buf[id])this.buf[id]=fetch(BASE+'audio/'+id+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((o,n)=>this.c.decodeAudioData(b,o,n)));return this.buf[id]}
 fondo(v,t=1.2){if(this.c)this.am.gain.setTargetAtTime(v,this.c.currentTime,t)}
 async canta(id,pausa=1100){this.calla();if(!this.c)return;const n=++this.n;const b=await this.trae(id).catch(()=>null);if(!b||n!==this.n)return;const toca=()=>{if(n!==this.n)return;const s=this.nodo=this.c.createBufferSource();s.buffer=b;s.connect(this.lp);s.start();s.onended=()=>{if(n===this.n)this.tm=setTimeout(toca,pausa)}};toca()}
 calla(){this.n++;clearTimeout(this.tm);if(this.nodo){try{this.nodo.onended=null;this.nodo.stop()}catch(e){}this.nodo=null}}
 lugar(d,pan){if(!this.c)return;const t=this.c.currentTime,k=lim(1-d/1.05,0,1);this.g.gain.setTargetAtTime(mez(.10,1.05,k*k*k),t,.07);this.lp.frequency.setTargetAtTime(420+11000*Math.pow(k,2.4),t,.07);if(this.p.pan)this.p.pan.setTargetAtTime(lim(pan,-1,1),t,.07)}
 nivel(){if(!this.c||!this.nodo)return 0;this.an.getByteTimeDomainData(this.dat);let s=0;for(let i=0;i<512;i+=2){const v=(this.dat[i]-128)/128;s+=v*v}return Math.min(1,Math.sqrt(s/256)*3.6)}
 silencio(m){this.mudo=m;if(this.c)this.todo.gain.setTargetAtTime(m?0:1,this.c.currentTime,.05)}
}
window.Bosque={Escena,Oido,lim,mez,sua,quieto,HORAS,luzDe};
})();
