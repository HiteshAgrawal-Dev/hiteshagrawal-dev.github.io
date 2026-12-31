/* pagina.js : el juego del visor, la guía de cantos, los senderos y el mensaje de WhatsApp */
(()=>{'use strict';
const T=JSON.parse(document.getElementById('txt').textContent),$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],B=window.Bosque,A=T.aves;
/* ---------- mi lista (aves y sendero) ---------- */
const CL='montibelli-visita';let guardado={};try{guardado=JSON.parse(localStorage.getItem(CL)||'{}')}catch(e){}
const mias=new Set((guardado.aves||[]).filter(k=>T.n[k])),rutas=new Set(guardado.rutas||[]);
const guarda=()=>{try{localStorage.setItem(CL,JSON.stringify({aves:[...mias],rutas:[...rutas]}))}catch(e){}pinta()};
/* ---------- sonido compartido ---------- */
const oido=B?new B.Oido:null;let mudo=false,suena=null;
/* ---------- escena: juego ---------- */
function juego(el,cfg){
 const hud=$('.hud',el),visor=$('.visor',el),caja=$('.hallazgo',el),port=$('.portada',el),sub=$('.subt',el),mov=matchMedia('(pointer: coarse)').matches;
 const vertical=()=>el.clientWidth/el.clientHeight<.95;const sitio=id=>vertical()?{x:A[id].xm,y:A[id].ym}:{x:A[id].x,y:A[id].y};const ave=id=>Object.assign({id},sitio(id));
 let agarre=null,sordo=0,destino=null,s,estado='intro',i=0,meta=cfg.orden[0],hechas=cfg.hechas,ut=0,ultimo='',viva=false;
 const p0=sitio(cfg.intro),plana=()=>{el.classList.add('sin3d');$$('picture source,picture img',el).forEach(i=>{const a=i.tagName==='IMG'?'src':'srcset';i.setAttribute(a,i.getAttribute(a).replace('.webp','-v.webp'))})};
 try{s=new B.Escena(el,{hora:cfg.h0,x:cfg.noche?.66:p0.x,y:cfg.noche?.30:p0.y,ave:ave(cfg.intro),alVer(v){if(!v){if(estado!=='intro'){oido.calla();oido.fondo(0,.3)}}else if(estado==='buscar'){oido.fondo(cfg.fondo);oido.canta(meta)}}})}catch(e){plana();return null}
 const horaTxt=x=>{const L=B.HORAS,k=B.lim(x,0,L.length-1),a=Math.floor(k),b=Math.min(L.length-1,a+1),m=Math.round(L[a].h+(L[b].h-L[a].h)*(k-a));return Math.floor(m/60)%12+(Math.floor(m/60)%12?'':12)+':'+String(m%60).padStart(2,'0')};
 const marca=()=>{$('.cuenta-aves b',el).textContent=hechas};
 const coloca=()=>{const r=s.R*s.rad;visor.style.transform=`translate(${(s.lx*s.w-r).toFixed(1)}px,${(s.ly*s.h-r).toFixed(1)}px)`;visor.style.width=visor.style.height=2*r+'px'};
 const pista=()=>{const dx=(s.ave.x-s.lx)*1.6,dy=s.ave.y-s.ly,d=Math.hypot(dx,dy),D=T.dir,n=T.n[meta][1];if(s.q<.42)return D.aqui;const h=Math.abs(dx)>.07?(dx<0?D.iz:D.de):'',v=Math.abs(dy)>.09?(dy<0?D.ar:D.ab):'';return `[${n}] ${d<.34?D.cerca:D.lejos}, ${[v,h].filter(Boolean).join(' '+D.y+' ')||D.de}`};
 function busca(id){meta=id;estado='buscar';destino=null;caja.hidden=true;s.dw=0;s.radMeta=1;s.auto=false;s.pon(ave(id)).catch(()=>{});oido.fondo(cfg.fondo);oido.canta(id);el.classList.remove('hallada');visor.focus({preventScroll:true})}
 function halla(){estado='hallada';s.auto=true;s.mx=s.ave.x;s.my=s.ave.y;s.radMeta=1.16;s.dw=1;hechas++;marca();mias.add(meta);guarda();if(navigator.vibrate)try{navigator.vibrate(35)}catch(e){}
  const ult=i>=cfg.orden.length-1;s.horaMeta=cfg.horas[i+1]??s.horaMeta;el.classList.add('hallada');sub.textContent='';
  $('.h-n',caja).textContent=T.n[meta][0];$('.h-s',caja).textContent=A[meta].sci;$('.h-d',caja).textContent=ult&&!cfg.noche?T.hall.fin:(cfg.noche?T.noche.hall+' ':'')+T.n[meta][2];
  const c=$('.acc',caja);c.textContent='';const pon=(t,cl,f,h)=>{const b=document.createElement(h?'a':'button');b.className='bot '+cl;b.textContent=t;if(h)b.href=h;else b.type='button';b.addEventListener('click',f);c.append(b)};
  if(!ult)pon(T.hall.sig,'bot-l',()=>{i++;busca(cfg.orden[i])});else if(cfg.noche){pon(T.noche.c1,'bot-l',()=>elige('noche'),'#visita');pon(T.noche.c2,'bot-o',()=>{},'#llegar')}else{pon(T.hall.manana,'bot-l',()=>elige('aves'),'#visita');pon(T.hall.noche,'bot-o',()=>{},'#noche')}
  setTimeout(()=>{if(estado!=='hallada')return;caja.hidden=false;if(vertical()){const libre=caja.offsetTop,r=Math.min(1.16,Math.max(.62,(libre-60)/(2*s.R)));s.radMeta=r;destino=(libre-8-s.R*r)/s.h}const f=$('.bot',caja);if(f)f.focus({preventScroll:true})},620);setTimeout(()=>{if(estado==='hallada')oido.calla()},5200)}
 async function empieza(){const ok=oido.abre().catch(()=>false);viva=true;port.hidden=true;hud.hidden=false;visor.hidden=false;el.classList.add('jugando');s.horaMeta=cfg.horas[0];s.mx=vertical()?.60:.78;s.my=vertical()?.54:.60;s.auto=true;sordo=performance.now()+900;setTimeout(()=>{s.auto=false},900);if(!cfg.noche){mias.add('motmot');guarda()}marca();cfg.orden.forEach(id=>{new Image().src=T.base+'img/v-'+id+'.webp'});await ok;cfg.orden.forEach(id=>oido.c&&oido.trae(id).catch(()=>{}));busca(cfg.orden[0])}
 $(cfg.boton).addEventListener('click',empieza);
 /* mover: ratón libre, dedo sobre el visor, flechas */
 el.addEventListener('pointermove',e=>{if(estado!=='buscar'||e.pointerType!=='mouse'||agarre||performance.now()<sordo)return;const r=el.getBoundingClientRect();s.auto=false;s.mx=B.lim((e.clientX-r.left)/r.width,.02,.98);s.my=B.lim((e.clientY-r.top)/r.height,.04,.96)});
 visor.addEventListener('pointerdown',e=>{if(estado!=='buscar'||e.pointerType==='mouse')return;agarre={x:e.clientX-s.lx*s.w,y:e.clientY-s.ly*s.h};visor.setPointerCapture(e.pointerId);visor.classList.add('toma');s.auto=false;e.preventDefault()});
 visor.addEventListener('pointermove',e=>{if(!agarre)return;s.mx=B.lim((e.clientX-agarre.x)/s.w,.04,.96);s.my=B.lim((e.clientY-agarre.y)/s.h,.06,.90)});const suelta=()=>{agarre=null};visor.addEventListener('pointerup',suelta);visor.addEventListener('pointercancel',suelta);
 visor.addEventListener('keydown',e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k||estado!=='buscar')return;e.preventDefault();s.auto=false;s.mx=B.lim(s.mx+k[0]*.035,.04,.96);s.my=B.lim(s.my+k[1]*.05,.06,.92)});
 $('.muestra-ave',el).addEventListener('click',()=>{if(estado!=='buscar')return;sordo=performance.now()+2600;s.auto=true;s.mx=s.ave.x;s.my=s.ave.y});
 $('.son',el).addEventListener('click',()=>{mudo=!mudo;oido.silencio(mudo);$$('.son').forEach(b=>{b.setAttribute('aria-pressed',String(!mudo));b.textContent=mudo?T.hud.soff:T.hud.son})});
 s.prepara().then(()=>{coloca();s.arranca((dt,t)=>{
  if(estado==='intro'){const a=B.quieto?0:t/1000;s.auto=true;const v=vertical(),alto=B.lim((port.offsetTop-s.R*1.0)/s.h,s.R*.80/s.h,.40),c=cfg.noche?{x:v?.70:.60,y:v?alto:.36}:sitio(cfg.intro);if(v&&!cfg.noche){c.y=alto;s.ave.y=alto}s.mx=c.x+Math.sin(a*.42)*(cfg.noche?(v?.05:.13):.010);s.my=c.y+Math.sin(a*.61)*(cfg.noche?.04:.014)}
  if(estado==='buscar'){const d=s.dist(),pan=(s.ave.x-s.lx)*2.4;oido.lugar(d,pan);const nv=oido.nodo&&!mudo?oido.nivel():0,pul=.42+.38*Math.sin(t/1000*2.1);s.lv+=(Math.max(nv,pul*.75)*(s.q<.55?.25:1)-s.lv)*.2;s.dw=B.lim(s.dw+(s.q<.40&&s.fotoLista===meta?dt/1.0:-dt*1.6),0,1);if(s.dw>=1)halla();if(t-ut>650){ut=t;const h=pista();if(h!==ultimo){ultimo=h;sub.textContent=h}}}
  else{s.lv*=.9;if(estado==='hallada'){oido.lugar(0,0);if(destino!==null){s.ave.y+=(destino-s.ave.y)*(1-Math.exp(-dt*4));s.my=s.ave.y}}}
  if(viva){const h=horaTxt(s.hora);const n=$('.hora',el);if(n.textContent!==h)n.textContent=h;coloca()}
 })}).catch(plana);
 addEventListener('resize',()=>{setTimeout(()=>{if(s.ave)Object.assign(s.ave,sitio(s.ave.id))},200)});
 return s;
}
if(B){
 const e1=$('#inicio');window.__oido=oido;window.__e1=juego(e1,{boton:'#entrar',intro:'motmot',orden:['manakin','trogon','toucan'],h0:.18,horas:[.75,1.7,2.7,3.9],hechas:1,fondo:.30});
 const e2=$('#noche'),io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();window.__e2=juego(e2,{boton:'#linterna',intro:'potoo',orden:['potoo'],h0:6,horas:[6,6],hechas:4,fondo:.10,noche:true})}},{rootMargin:'60% 0px'});io.observe(e2);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&oido.c)oido.c.suspend();else if(oido.c&&!document.hidden)oido.c.resume()});
}
/* ---------- guía de cantos ---------- */
let actual='motmot',aud=null,raf=0;const esp=$('#esp'),bo=$('#oir'),lam=$('#lam');
const mascara=k=>{const u=`url("${new URL(T.base+'img/s-'+k+'.webp',location.href).href}")`;esp.style.setProperty('--m',u)};mascara(actual);
const para=()=>{if(aud){aud.pause();aud=null}cancelAnimationFrame(raf);bo.setAttribute('aria-pressed','false');$('b',bo).textContent=T.guia.oir;esp.style.setProperty('--p','0%')};
const toca=()=>{para();if(oido)oido.calla();aud=new Audio(T.base+'audio/'+actual+'.mp3');const a=aud;a.play().catch(para);bo.setAttribute('aria-pressed','true');$('b',bo).textContent=T.guia.parar;const g=()=>{if(aud!==a)return;if(a.duration)esp.style.setProperty('--p',(a.currentTime/a.duration*100).toFixed(1)+'%');raf=requestAnimationFrame(g)};g();a.onended=para};
const muestra=(k,son)=>{actual=k;$$('.nombres button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ave===k)));const im=new Image;im.onload=()=>{if(actual===k){lam.src=im.src;lam.alt=T.n[k][0]}};im.src=`${T.base}img/g-${k}.webp`;$('#lam-d').textContent=T.n[k][2];mascara(k);pinta();if(son)toca();else para()};
$$('.nombres button').forEach(b=>b.addEventListener('click',()=>muestra(b.dataset.ave,true)));bo.addEventListener('click',()=>aud?para():toca());
$('#suma').addEventListener('click',()=>{mias.has(actual)?mias.delete(actual):mias.add(actual);guarda()});
new IntersectionObserver(v=>{if(!v[0].isIntersecting&&aud)para()}).observe($('.campo'));
/* ---------- qué se oye ahora ---------- */
const ahora=$('#ahora');if(ahora){const z=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Managua',hour:'2-digit',minute:'2-digit',hour12:false}),pon=()=>{const [h,m]=z.format(new Date()).split(':').map(Number),H=h%24,k=H>=18||H<5?'potoo':H<6?'howler':H<9?'manakin':H<12?'trogon':H<16?'magpiejay':'toucan';const t=new Date(2027,0,2,H,m).toLocaleTimeString(T.lang==='es'?'es-NI':'en-US',{hour:'numeric',minute:'2-digit'});ahora.textContent='';ahora.append(T.ahora[0].replace('%h',t)+' ');const b=document.createElement('button');b.type='button';b.textContent=T.ahora[1][k];b.addEventListener('click',()=>muestra(k,true));ahora.append(b,'.')};pon();setInterval(pon,60000)}
/* ---------- senderos ---------- */
$$('[data-sendero]').forEach(b=>b.addEventListener('click',()=>{const n=b.dataset.sendero;rutas.has(n)?rutas.delete(n):rutas.add(n);if(rutas.size)elige('sendero');guarda()}));
const ro=new IntersectionObserver(v=>v.forEach(x=>{if(x.isIntersecting){x.target.classList.add('ya');ro.unobserve(x.target)}}),{threshold:.4});$$('.regla').forEach(r=>ro.observe(r));
/* ---------- cómo llegar ---------- */
$('#copia').addEventListener('click',async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(T.lleg.dir)}catch(x){const a=document.createElement('textarea');a.value=T.lleg.dir;document.body.append(a);a.select();document.execCommand('copy');a.remove()}b.textContent=T.lleg.cc;setTimeout(()=>{b.textContent=T.lleg.c},2200)});
/* ---------- arma tu visita ---------- */
const f=$('#plan'),P=T.plan;const hoy=new Date,iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);f.fecha.min=iso(hoy);
function elige(v){const c=f.querySelector(`[name=que][value=${v}]`);if(c&&!c.checked){c.checked=true}pinta()}
$$('[data-plan]').forEach(a=>a.addEventListener('click',()=>elige(a.dataset.plan)));
$$('[data-g]').forEach(b=>b.addEventListener('click',()=>{f.gente.value=Math.min(60,Math.max(1,(+f.gente.value||1)+ +b.dataset.g));pinta()}));
function pinta(){
 const s=$('#suma'),en=mias.has(actual);if(s){s.setAttribute('aria-pressed',String(en));s.textContent=en?T.guia.menos:T.guia.mas}
 $$('[data-sendero]').forEach(b=>{const v=rutas.has(b.dataset.sendero);b.setAttribute('aria-pressed',String(v));b.textContent=v?T.send.elegido:T.send.elegir});
 const m=$('#mias');m.textContent='';if(!mias.size)m.textContent=P.vacia;else mias.forEach(k=>{const b=document.createElement('button');b.type='button';b.className='mia';b.textContent=T.n[k][0]+' ×';b.setAttribute('aria-label',T.n[k][0]+' ×');b.addEventListener('click',()=>{mias.delete(k);guarda()});m.append(b)});
 const d=f.fecha.value?new Date(f.fecha.value+'T12:00'):null,lun=d&&d.getDay()===1;$('#aviso').hidden=!lun;
 const L=[P.m.hola];if(d&&!lun)L.push(`${P.m.fecha}: ${d.toLocaleDateString(T.lang==='es'?'es-NI':'en-GB',{weekday:'long',day:'numeric',month:'long'})}`);L.push(`${P.m.gente}: ${Math.min(60,Math.max(1,+f.gente.value||1))}`);
 const q=[...f.querySelectorAll('[name=que]:checked')].map(c=>P.ops.find(o=>o[0]===c.value)[1]);if(q.length)L.push(`${P.m.que}: ${q.join(', ')}`);if(rutas.size)L.push(`${P.m.sendero}: ${[...rutas].join(', ')}`);if(mias.size)L.push(`${P.m.aves}: ${[...mias].map(k=>T.n[k][0].toLowerCase()).join(', ')}`);L.push(P.m.fin);
 const t=L.join('\n');$('#msg').textContent=t;$('#enviar').href=`https://wa.me/${T.wa}?text=${encodeURIComponent(t)}`}
f.addEventListener('input',pinta);f.addEventListener('submit',e=>{e.preventDefault();$('#enviar').click()});pinta();
})();
