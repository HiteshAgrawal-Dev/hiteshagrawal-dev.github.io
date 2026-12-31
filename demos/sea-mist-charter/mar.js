/* mar.js : the sea for a chosen day. Real metres: wave height, period and wind drive the water; the eye is 2.3 m up, as if standing on deck. */
(()=>{'use strict';
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;uniform vec2 R;uniform float T,H,P,W,SE,CL,DA;out vec4 o;
#define PI 3.14159265
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
/* sum of sharp-crested waves; the longest follows the real period (deep water: L = 1.56 T^2) */
float sea(vec2 p,int n){float L=1.56*P*P*mix(.55,.26,smoothstep(8.,20.,W)),k=2.*PI/L,am=1.,s=0.,w=0.,an=.5;vec2 q=p;
 for(int i=0;i<n;i++){vec2 d=vec2(sin(an),cos(an));float om=sqrt(9.81*k),x=dot(d,q)*k+T*om;float e=exp(sin(x)-1.);float dx=-e*cos(x);q+=d*dx*am*.30/k;s+=e*am;w+=am;am*=(i<4?.74:.80);k*=1.27;an+=1232.399;}
 return (s/w-.38)*H*mix(1.5,1.95,smoothstep(8.,20.,W));}
vec3 sky(vec3 d,vec3 s){float y=max(d.y,0.);float su=max(dot(d,s),0.);float low=smoothstep(.35,.02,s.y);
 vec3 z=mix(vec3(.10,.27,.60),vec3(.10,.17,.36),low),h=mix(vec3(.58,.76,.90),vec3(1.05,.52,.26),low);
 vec3 c=mix(h,z,1.-exp(-y*mix(4.2,5.2,low)));c+=mix(vec3(.35,.32,.24),vec3(1.1,.45,.14),low)*pow(su,mix(24.,9.,low))*.6;
 float cl=0.;if(d.y>.012){vec2 u=d.xz/(d.y+.09)*.55+vec2(T*.004,0.);float f=fb(u*1.25);float cv=mix(.60,.30,CL);cl=smoothstep(cv,cv+.27,f)*smoothstep(.012,.10,d.y);
  float sh=fb(u*1.25+s.xz*.16);vec3 lit=mix(vec3(1.02,1.02,1.0),vec3(1.15,.62,.42),low),dk=mix(vec3(.60,.67,.75),vec3(.36,.27,.34),low);vec3 cc=mix(lit,dk,clamp((sh-.34)*2.2+CL*.45,0.,1.));c=mix(c,cc,cl*.93);}
 c+=vec3(1.,.80,.52)*(pow(su,2600.)*7.+pow(su,320.)*.75)*(1.-cl*.9);return c*mix(1.,.66,CL*.8);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;float bob=sea(vec2(0.),7);float roll=(sea(vec2(3.,0.),6)-sea(vec2(-3.,0.),6))*.055,pit=(sea(vec2(0.,4.),6)-sea(vec2(0.,-4.),6))*.045;
 mat2 rr=mat2(cos(roll),-sin(roll),sin(roll),cos(roll));p=rr*p;float asp=R.x/R.y;vec3 d=normalize(vec3(p.x,p.y-.10+pit-(asp<1.?.12:0.),asp<1.?1.55:1.75));vec3 ro=vec3(0.,2.3+bob*.85,0.);vec3 s=normalize(vec3(.42,SE,1.));
 vec3 c;float hor=0.;
 if(d.y<-.0006){float top=H*.95,t=max((ro.y-top)/-d.y,0.),t2=(ro.y+H*.75)/-d.y;t2=min(t2,1800.);t=min(t,t2);
  float st=(t2-t)/26.,lh=0.;for(int i=0;i<26;i++){vec3 q=ro+d*t;float h=sea(q.xz,10);if(q.y<h)break;t+=max((q.y-h)*.62,st*.10);if(t>t2){t=t2;break;}}
  vec3 q=ro+d*t;float e=max(.012,t*.0016);int N=t<40.?30:(t<110.?18:(t<260.?11:8));float h=sea(q.xz,N);vec3 n=normalize(vec3(h-sea(q.xz+vec2(e,0.),N),e,h-sea(q.xz+vec2(0.,e),N)));
  /* fine wind ripples up close */
  float rp=clamp(W/14.,.12,1.)*exp(-t*.030);vec2 g=vec2(ns(q.xz*7.+T*1.3)-ns(q.xz*7.+vec2(.22,0.)+T*1.3),ns(q.zx*7.-T*1.1)-ns(q.zx*7.+vec2(.22,0.)-T*1.1));n=normalize(n+vec3(g.x,0.,g.y)*rp*.55);
  n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(14.,380.,t)*.93));
  float fr=.02+.98*pow(1.-max(dot(n,-d),0.),5.);vec3 rf=reflect(d,n);rf.y=abs(rf.y);vec3 rc=sky(rf,s);
  float low=smoothstep(.35,.02,s.y),cr=smoothstep(-.35,.95,h/max(H,.2));vec3 deep=mix(vec3(.004,.060,.105),vec3(.010,.028,.050),low),scat=mix(vec3(.010,.205,.215),vec3(.12,.11,.085),low);
  float bs=pow(max(dot(d,normalize(vec3(s.x,.05,s.z))),0.),4.);vec3 w=deep+scat*(.22+.55*cr*(.45+.9*bs)+.20*max(n.y*s.y,0.))*mix(1.,.6,CL);
  c=mix(w,rc,fr*.94);float sp=pow(max(dot(rf,s),0.),mix(360.,900.,.5));c+=mix(vec3(1.,.95,.86),vec3(1.25,.62,.28),low)*sp*7.*(1.-CL*.92);
  /* white caps start near 12 knots */
  float fo=smoothstep(11.,21.,W);float cap=smoothstep(.30,.72,h/max(H,.2)+.42*(fb(q.xz*.9+T*.22)-.5))*fo*smoothstep(.36,.60,fb(q.xz*2.6-T*.35)+.10*fo);c=mix(c,mix(vec3(.88,.93,.95),vec3(.80,.56,.46),low)*mix(1.,.72,CL),cap*.82*exp(-t*.0045));
  vec3 hz=sky(normalize(vec3(d.x,.012,d.z)),s);c=mix(c,hz,1.-exp(-pow(t*.00115,1.35)));
 }else c=sky(d,s);
 c*=1.-.16*dot(p*.5,p*.5);c*=DA;c=c*1.06;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));c+=(hs(gl_FragCoord.xy+fract(T))-.5)*.014;o=vec4(c,1.);}`;
class Mar{constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!Mar.foto});if(!g)throw Error('no webgl2');const p=this.p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);this.u={};for(const n of['R','T','H','P','W','SE','CL','DA'])this.u[n]=g.getUniformLocation(p,n);
 this.v={H:.8,P:7.5,W:9,SE:.55,CL:.25,DA:1};this.m={...this.v};this.q=1;this.t=40;this.mide()}
 mide(){const w=this.cv.clientWidth,h=this.cv.clientHeight,k=Math.min(Math.min(devicePixelRatio||1,1.5),Math.sqrt(820000/(w*h)))*this.q;this.cv.width=Math.max(2,w*k|0);this.cv.height=Math.max(2,h*k|0)}
 pon(o){Object.assign(this.m,o)}
 pinta(){const g=this.g;g.viewport(0,0,this.cv.width,this.cv.height);g.uniform2f(this.u.R,this.cv.width,this.cv.height);g.uniform1f(this.u.T,this.t);for(const k in this.v)g.uniform1f(this.u[k],this.v[k]);g.drawArrays(g.TRIANGLES,0,3)}
 vive(quiet){let a=0,n=0,s=0,on=false,raf=0;const f=t=>{raf=0;if(!on||document.hidden)return;const dt=Math.min(.05,(t-a)/1000);n++;s+=t-a;a=t;if(n===40){if(s/n>30&&this.q>.45){this.q*=.8;this.mide()}n=s=0}this.t+=dt;const k=1-Math.exp(-dt*1.6);for(const i in this.v)this.v[i]+=(this.m[i]-this.v[i])*k;this.pinta();raf=requestAnimationFrame(f)};const go=()=>{a=performance.now();if(!raf)raf=requestAnimationFrame(f)};
  if(quiet){this.pon=o=>{Object.assign(this.m,o);Object.assign(this.v,this.m);this.pinta()};this.pinta()}else{new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)go()}).observe(this.cv);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on)go()})}addEventListener('resize',()=>{this.mide();if(quiet)this.pinta()})}}
window.Mar=Mar})();
