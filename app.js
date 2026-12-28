{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],app=$('#app'),KEY='rutina-gym-1',quieto=matchMedia('(prefers-reduced-motion:reduce)');
let D={hist:[],kg:{},ses:null};
try{D={...D,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
let fallo=false;const guarda=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));fallo=false}catch{fallo=true}};
const es=n=>String(n).replace('.',','),mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`,min1=t=>t[0].toLowerCase()+t.slice(1);
const hoy=()=>fecha(),dia=f=>{const n=num(hoy())-num(f),[y,m,d]=f.split('-').map(Number);return n===0?'hoy':n===1?'ayer':new Date(y,m-1,d).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).replace(',','')};
const LADO={db2:'cada mancuerna',db1:'una mancuerna',polea:'en la polea',barra:'en total'};
let corta=false,recien=false,otro=null,tramo=null,bloqueo=null;
const despierta=async()=>{try{bloqueo=await navigator.wakeLock?.request('screen')}catch{}},duerme=()=>{try{bloqueo?.release()}catch{}bloqueo=null};
// Sin esto, el móvil puede borrar los datos si se queda sin espacio. Decide él; en iPhone no pregunta
const conserva=async()=>{try{if(!await navigator.storage.persisted())await navigator.storage.persist()}catch{}};if(D.hist.length||D.ses)conserva();
if(D.ses&&!D.ses.pausa)despierta();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D.ses&&!D.ses.pausa)despierta()});

// ---- la sesión como páginas: un bloque por página, y dentro sus ejercicios y vueltas
const nuevaSesion=d=>({d,corta,orden:DAYS[d].b.map((_,i)=>i),cambio:{},fuera:{},log:{},prep:[],vuelta:{},esc:{},hombro:hombroMal(D.hist),t0:Date.now(),pag:0,desc:null});
// Una sesión empezada con la versión anterior guardaba el paso exacto; aquí basta con su bloque.
if(D.ses)for(const k in D.ses.fuera)if(!Array.isArray(D.ses.fuera[k]))D.ses.fuera[k]=[0,1,2].slice(0,D.ses.fuera[k]);
if(D.ses&&!D.ses.vuelta){const s=D.ses,b=parseInt(s.cur);s.vuelta={};s.esc={};s.desc=null;s.pag=0;const P=paginas(s),i=P.findIndex(p=>p.b===b);s.pag=s.cur==='fin'?P.length-1:Math.max(0,i);for(const p of P)s.vuelta[p.b]=p.vueltas?pendiente(s,p):0;delete s.cur;delete s.fin;delete s.lad}
function paginas(s){const S=pasos(s),P=[];for(const x of S){if(x.k==='fin'){P.push({b:'fin',k:'fin',n:'Fin'});continue}let p=P.find(q=>q.b===x.b);if(!p)P.push(p={b:x.b,B:x.B,k:x.k==='rest'||x.k==='cambio'?null:x.k,n:x.B.n,ej:[],vueltas:null,desc:null});
  if(x.k==='set'||x.k==='lad'){p.k=x.k;p.vueltas||=[];const j=x.k==='lad'?p.vueltas.length:x.s;(p.vueltas[j]||=[]).push(x);let e=p.ej.find(q=>q.i===x.x.i);if(!e)p.ej.push(e={i:x.x.i,x:x.x,pasos:[]});e.pasos.push(x)}
  if(x.k==='rest')p.desc={lo:x.lo,hi:x.hi}}for(const p of P)if(p.vueltas){p.vueltas=p.vueltas.filter(Boolean);p.ej.sort((a,b)=>a.i-b.i)}return P}
// La primera vuelta con algo por hacer
function pendiente(s,p){return Math.max(0,p.vueltas.findIndex(g=>g.some(q=>!s.log[q.id])))}
const hecho=p=>{const s=D.ses;if(p.k==='prep')return s.prep.length/PREP.length;if(p.vueltas){const t=p.vueltas.flat();return t.filter(x=>s.log[x.id]).length/t.length}if(p.k==='fin')return 0;return s.cardio?1:0};
const vuelta=p=>Math.min(D.ses.vuelta[p.b]||0,p.vueltas.length-1);
const pag=()=>{const P=paginas(D.ses);return P[Math.min(D.ses.pag,P.length-1)]};
const kgDe=e=>D.kg[e]??null;
// Una sesión empezada con la versión anterior puede tener una vuelta o un bloque de más o de menos: se sigue por lo que quede pendiente.
if(D.ses&&'lat3'in D.ses){const s=D.ses,d=s.desc,P=paginas(s),v=d&&P.find(p=>p.b===d.b)?.vueltas;delete s.lat3;for(const p of P)if(p.vueltas)s.vuelta[p.b]=pendiente(s,p);
 if(d&&!(v?.[d.v]&&v[d.h??d.v-1]))s.desc=null;if(s.d===2&&!s.corta&&s.pag>4)s.pag=P.findIndex(p=>s.car?p.k==='cont':hecho(p)<1);guarda()}

const barra=(hechos,nuevo)=>{const c=['A','B','C'];let o='<svg class="bar" viewBox="0 0 360 230" role="img" aria-label="'+hechos.length+' de 3 sesiones esta semana"><rect x="0" y="107" width="96" height="16" fill="#8d919c"/><rect x="92" y="96" width="16" height="38" rx="4" fill="#c3c7d1"/><rect x="108" y="103" width="236" height="24" rx="5" fill="#c3c7d1"/>';
 for(let i=0;i<3;i++){const x=116+i*62,d=hechos[i],cl=d===undefined?'':c[d];o+=cl?`<g class="${nuevo&&i===hechos.length-1?'cae':''}"><rect x="${x}" y="14" width="54" height="202" rx="10" fill="var(--${cl})"/><rect x="${x+42}" y="14" width="12" height="202" rx="6" fill="#0003"/><text x="${x+24}" y="132" text-anchor="middle" font-family="BC,Impact" font-weight="700" font-size="50" fill="#fff">${cl}</text></g>`:`<rect x="${x+2}" y="16" width="50" height="198" rx="10" fill="#ffffff0d" stroke="#ffffff70" stroke-width="2.5" stroke-dasharray="7 7"/>`}
 return o+'</svg>'};
const sem=(f=hoy())=>{const w=lunes(f);return D.hist.filter(s=>lunes(s.f)===w).slice(-3).map(s=>s.d)};
const nSeries=n=>n===1?'1 serie':n+' series',sinDatos=s=>!Object.keys(s.log).length&&!s.cardio&&!s.car&&!Object.values(s.esc).some(L=>L.n),GESTO=['inclinado','curl','remo'];

// ---- semanas ganadas: un disco por semana
const ESCUDO='<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.400 9-8 11-4.600-2-8-6-8-11V5z"/></svg>',VOLVER='<svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5M4 10h10a5 5 0 010 10h-3" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const lunesTxt=l=>new Date(l*DIA).toLocaleDateString('es-ES',{day:'numeric',month:'short',timeZone:'UTC'});
const NOMBRE={oro:()=>'ganada',comodin:()=>'salvada con el comodín',hoy:w=>`en marcha, ${w.n} de 3`,parcial:w=>`${w.n} de 3`,blanco:()=>'sin sesiones'};
const rueda=(w,cae)=>`<i class="wd ${w.t}${w.vuelta?' vu':''}${cae?' gana':''}" style="--n:${w.n}" role="img" aria-label="Semana del ${lunesTxt(w.l)}: ${NOMBRE[w.t](w)}${w.vuelta?', de vuelta':''}">${w.vuelta?VOLVER:w.t==='comodin'?ESCUDO:''}</i>`;
// En la portada: las semanas seguidas o, si alguna vez se cortó la cuenta, todas las ganadas (la mayor: ganar una semana nunca baja el número) y las cinco últimas; si hay menos, los huecos de las que vienen
function racha({lista,seguidas},gana){const u=lista.slice(-5),ganadas=lista.filter(x=>x.t==='oro').length,n=Math.max(seguidas,ganadas);return`<button class="rc" data-a="progreso"><span class="rt">${n?`<b class="n">${n}</b><span>${n===1?'semana<br>ganada':`semanas<br>${seguidas>=ganadas?'seguidas':'ganadas'}`}</span>`:'<span>Gana tu primera semana</span>'}</span><span class="rd">${u.map((x,i)=>rueda(x,gana&&i===u.length-1)).join('')}${'<i class="wd"></i>'.repeat(5-u.length)}</span></button>`}
// En «Mi progreso»: la colección, hasta veinticuatro
function coleccion(){const{lista}=semanas(D.hist,hoy()),u=lista.slice(-24),oro=lista.filter(w=>w.t==='oro').length,hay=t=>u.some(w=>w.t===t);
 return`<div class="cl"><p><b class="n">${oro}</b> ${oro===1?'semana ganada':'semanas ganadas'}</p><div class="cw">${u.map(w=>`<span>${rueda(w)}<small>${lunesTxt(w.l)}</small></span>`).join('')}</div>${hay('comodin')?`<p class="s le">${ESCUDO}Salvada con el comodín: uno al mes.</p>`:''}${u.some(w=>w.vuelta)?`<p class="s le">${VOLVER}La semana en que volviste.</p>`:''}</div>`}

// La primera pantalla: elegir rutina. La que toca por rotación (o la que está a medias) sale destacada; un toque y empieza.
function inicio(){const S=D.ses,SG=semanas(D.hist,hoy()),sug=S?S.d:toca(D.hist),h=sem(),u=D.hist.at(-1),pasados=u?num(hoy())-num(u.f):9;
 app.className='in d'+DAYS[sug].l;
 const f=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}),cab=f[0].toUpperCase()+f.slice(1);
 const pie=pasados<2&&!S?(pasados?'Ayer entrenaste: hoy, mejor descanso.':'Hoy ya has entrenado.'):h.length>=3?'Semana completa: 3 de 3.':h.length?`${h.length} de 3 esta semana.`:SG.pausa&&!S?'Vuelve hoy y te llevas el disco de vuelta.':'Carga la barra: 3 sesiones por semana.';
 const pregunta=!S&&u&&u.hombro==null&&pasados>0;
 app.innerHTML=`<section class="st"><div class="top"><span>${cab}</span><button data-a="progreso">Mi progreso</button></div>
 <div class="nm"><h1>Elige tu rutina</h1><p>${pie}</p></div><div class="cg">${barra(h,recien)}${racha(SG,recien&&D.hist.filter(s=>lunes(s.f)===lunes(hoy())).length===3)}</div></section>
 <div class="dias">${DAYS.map((G,d)=>{const v=ultimoDia(D.hist,d),on=d===sug;return`<button class="di d${G.l} ${on?'sug':''}" data-a="elige" data-v="${d}">${figura(GESTO[d],'Día '+G.l,'tercio')}<b class="n">${G.l}</b><span class="dt">${on?`<em>${S?'A medias: seguir':'Te toca'}</em>`:''}<strong>${G.n}</strong><small>${on&&S?`Desde ${dia(fecha(new Date(S.t0)))}, ${nSeries(Object.keys(S.log).length)}`:`${corta&&!S?'25 min':v?`Última: ${dia(v)}`:G.dur}`}</small></span></button>`}).join('')}</div>
 <section class="pn">${fallo?'<p class="up">Este navegador no deja guardar tus datos.</p>':''}${pregunta?`<div class="row"><span>¿Te molestó el hombro al día siguiente?</span><div class="ch r"><button data-a="hombro" data-v="1">Sí</button><button data-a="hombro" data-v="0">No</button></div></div>`:!S&&hombroMal(D.hist)?'<p class="s">Por el hombro, el press inclinado irá a 2 series.</p>':''}
 <div class="row">${S?`<button class="ln" data-a="guarda">${sinDatos(S)?'Descartarla':'Terminarla y guardar'}</button>`:`<button class="sw" data-a="corta" aria-pressed="${corta}"><i></i><span>Solo 25 min</span></button>`}<button data-a="rutina">Ver la rutina</button></div></section>`}

// ---- piezas de la pantalla de entreno
const dosis=x=>x.r?`${x.r[0]===x.r[1]?x.r[0]:x.r.join('–')}${x.u?' '+x.u:' reps'}${x.lado?' por lado':''}`:'1 escalera';
const figura=(g,t,zona='')=>`<canvas data-g="${g}" data-zona="${zona}" role="img" aria-label="${t}, en movimiento"></canvas>`;
const peso=(x,k=kgDe(x.e))=>{const E=EX[x.e];if(!E.w)return'';return`<div class="kg"><button class="ln" data-a="kg" data-v="-1" data-e="${x.e}" aria-label="Menos peso">−</button><button class="v" data-a="pesos" data-e="${x.e}">${k?`<span class="n">${es(k)}</span><small>kg</small>`:`<span class="un">${E.libre?'Sin peso':'Pon el peso'}</span>`}</button><button class="ln" data-a="kg" data-v="1" data-e="${x.e}" aria-label="Más peso">+</button></div>`};
const activo=p=>p.vueltas[vuelta(p)].find(q=>!D.ses.log[q.id]);

const botonesRir=(id,l)=>`<div class="ch r">${[0,1,2,3,4].map(n=>`<button data-a="rir" data-i="${id}" data-v="${n}" class="${l.rir===n?'on':''}">${n}${n===4?'+':''}</button>`).join('')}</div>`;
const conKg=l=>`${l.reps}${l.kg?` × ${es(l.kg)} kg`:''}`,esMarca=(q,l)=>supera(marca(D.hist,q.x,q.s??0,l.esc),l,q.x);
// Los mandos de un ejercicio: dosis, peso y, según toque, repeticiones o la pregunta del RIR
function mandos(p,e){const s=D.ses,x=e.x,E=EX[x.e];
 if(p.k==='lad')return mandosEscalera(p,e);
 const v=vuelta(p),q=e.pasos.find(y=>y.s===v)||e.pasos.at(-1),l=s.log[q.id],corrige=l&&otro===q.id,a=activo(p),hist=ultima(D.hist,x.e),ant=hist.find(y=>y.s===q.s)||hist.at(-1),m=marca(D.hist,x,q.s),fijo=x.r[0]===x.r[1]||x.u,conRir=p.B.k==='ss'||p.B.k==='arm';
 const primera=p.B.k==='ss'&&q.s===0&&s.orden.indexOf(p.b)===s.orden.findIndex(b=>DAYS[s.d].b[b].k==='ss');
 const sube=subir(hist,x,p.B.k==='arm')&&kgDe(x.e)<=hist[0].kg;
 const nota=[conRir?rir(q):E.w?LADO[E.w]:p.desc?`descanso ${p.desc.lo}–${p.desc.hi} s`:'',l||sube||fijo?'':m?`marca: ${conKg(m)}`:ant?`última: ${conKg(ant)}`:'',!l&&!ant&&primera?'antes, 1–2 series ligeras':''].filter(Boolean).map(t=>t[0].toUpperCase()+t.slice(1)).join('. ');
 const cab=`<div class="row"><div class="dz"><span class="n">${dosis(x)}</span><span class="s">${corrige?`<button class="bo" data-a="borra" data-i="${q.id}">Borrar serie ${q.s+1}</button>`:sube&&!l?'<span class="up">Toca subir peso</span>':nota}</span></div>${corrige?peso(x,l.kg):peso(x)}</div>`;
 if(l&&conRir&&!corrige)return cab+`<div class="rr"><span class="s">¿Cuántas más te salían?</span>${botonesRir(q.id,l)}</div>`;
 if(fijo&&!corrige)return cab+`<button class="go ${l?'ya':a?.id===q.id?'':'day'}" data-a="reps" data-i="${q.id}" data-v="${x.r[1]}">${l?'Hecho ✓':`Serie ${q.s+1} hecha`}</button>`;
 const R=[],M=x.r[1];if(x.u)for(let n=M-20;n<=M;n+=5)R.push(n);else for(let n=fijo?Math.max(1,M-4):x.r[0];n<=M;n++)R.push(n);
 const pre=l?.reps??ant?.reps,bate=n=>!l&&m&&(kgDe(x.e)||0)===m.kg&&supera(m,{e:x.e,kg:m.kg,reps:n},x);return cab+`<div class="ch ${a?.id===q.id||corrige?'':'luego'}">${R.map(n=>`<button data-a="reps" data-i="${q.id}" data-v="${n}" class="${n===pre?'pre':''}${bate(n)?' bate':''}">${n}</button>`).join('')}<button class="mas" data-a="otro" data-i="${q.id}" aria-label="Otro número">···</button></div>`}
const PELD=[3,4,5,6,7];
function mandosEscalera(p,e){const s=D.ses,q=e.pasos[0],L=s.esc[q.id]||{n:0,fin:0},l=s.log[q.id],ant=ultima(D.hist,e.x.e,1),a=activo(p)?.id===q.id;
 return`<div class="row"><div class="dz"><span class="n">1 escalera</span><span class="s">${l?`${l.reps} reps${l.reps===25?', completa':''}`:ant.length?(ant[0].reps===25?'<span class="up">Completa: subir peso</span>':'Repite el peso del último día'):'Peso para unas 12 reps'}</span></div>${peso(e.x)}</div>
 <div class="lad">${PELD.map((v,i)=>{const on=l?i<PELD.findIndex((_,k)=>PELD.slice(0,k+1).reduce((x,y)=>x+y,0)>=l.reps)+(l.reps?1:0):i<L.n,ya=!l&&i===L.n;return`<button class="${on?'on':ya?(a?'now':'luego'):''}" ${ya?`data-a="peldano" data-i="${q.id}"`:'disabled'} style="height:${34+i*6}px">${ya&&L.fin?`<span data-pel="${q.id}"></span>`:v}</button>`}).join('')}${l?`<button class="ln no" data-a="borra" data-i="${q.id}">Borrar y repetir</button>`:`<button class="ln no" data-a="corto" data-i="${q.id}" ${L.n?'':'disabled'}>No sale entero</button>`}</div>`}
const series=(p,e)=>{if(p.k==='lad'||e.pasos.length<2)return'';const v=vuelta(p);return`<div class="se">${e.pasos.map(q=>{const l=D.ses.log[q.id];return`<button data-a="serie" data-i="${q.id}" class="${l?'ok':''} ${q.s===v?'cu':''}" aria-label="Serie ${q.s+1}${l?esMarca(q,l)?', hecha, nueva marca':', hecha':''}"><i>${l?`${esMarca(q,l)?'★':'✓'} ${l.reps}`:`Serie ${q.s+1}`}</i></button>`}).join('')}</div>`};
const tarjeta=(p,e,solo)=>{const E=EX[e.x.e];return`<article class="ej${solo?' solo':''}" data-ej="${e.i}"><div class="es" data-a="ver" data-ej="${e.i}">${figura(E.g,E.n,solo?'':'dcha')}<div class="tx1"><h2>${E.n}</h2></div><div class="sr">${series(p,e)}</div><button class="cb" data-a="ver" data-ej="${e.i}" aria-label="Está ocupado o me molesta: ${E.n}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></button></div><div class="ct">${mandos(p,e)}</div></article>`};
// La 3ª serie que va sola no es otra vuelta de la superserie
const numVuelta=(p,i)=>esTercera(p.vueltas[i])?'3ª serie, sola':`Vuelta ${i+1} de ${p.vueltas.filter(g=>!esTercera(g)).length}`;
// Lo que se lee bajo el nombre del bloque en su pestaña: por dónde vas
const detalle=p=>{const s=D.ses;if(p.k==='fin')return'';if(p.k==='prep')return`${s.prep.length} de ${PREP.length}`;
 if(p.vueltas){const v=enDescanso(p)?s.desc.h??s.desc.v-1:vuelta(p);if(!enDescanso(p)&&hecho(p)>=1)return'Hecho';return p.k==='lad'&&!enDescanso(p)?'Método 3/7':(p.k==='lad'?`Escalera ${v+1} de ${p.vueltas.length}`:p.ej.length>1?numVuelta(p,v):`Serie ${v+1} de ${p.vueltas.length}`)+(enDescanso(p)?' hecha':'')}
 if(s.car?.pausa)return'En pausa';if(s.car){const{T,i}=donde(p);return p.k==='int'&&i>0&&i<T.length-1?`Ronda ${Math.ceil(i/2)} de ${s.car.n}`:'En marcha'}
 return s.cardio?'Hecho':p.k==='int'?`Unos ${Math.round((300+rondasDe(s,p.B)*(p.B.on+p.B.off))/60)} min`:'15–20 min'};

// El descanso ocupa la página del bloque: cuenta atrás en grande y, mientras, las repeticiones que quedaban
const enDescanso=p=>{const d=D.ses.desc;return!!d&&d.b===p.b&&!d.ver};
const sigue=p=>{if(D.ses.desc.sig){const q=trasBloque(paginas(D.ses),p.b,hecho);return q?min1(q.n):'el siguiente'}const g=p.vueltas[D.ses.desc.v];return p.k==='lad'?min1(EX[g[0].x.e].sh):p.ej.length>1&&g.length>1?`vuelta ${D.ses.desc.v+1}`:`serie ${g[0].s+1}`};
const cuanto=d=>`${d.lo<d.hi?d.lo+'–':''}${d.hi} s`;
function descanso(p){const s=D.ses,d=s.desc,conRir=p.B.k==='ss'||p.B.k==='arm',h=d.h??d.v-1,H=(p.vueltas[h]||[]).filter(q=>s.log[q.id]);
 return`<section class="de"><div class="rl"><span>Descanso de ${cuanto(d)}</span><b class="n cT" role="timer"></b><span class="cX"></span><div class="lin"><u class="cB"></u>${d.lo<d.hi?`<i style="left:${100*d.lo/d.hi}%"></i>`:''}</div></div>
 <div class="dn">${H.map(q=>{const l=s.log[q.id];return`<div class="dr"><div class="row"><span><b>${EX[l.e].sh}</b> ${l.reps} ${q.x.u||'reps'}${l.kg?` × ${es(l.kg)} kg`:''}</span><button data-a="corrige" data-i="${q.id}">Corregir</button></div>${conRir?`<div class="rr"><span class="s">¿Cuántas más te salían?</span>${botonesRir(q.id,l)}</div>`:''}</div>`}).join('')}</div></section>`}
const nombreCorto=q=>q.k==='fin'?'terminar':min1(pestana(q.B));
// Lo que pone en marcha el descanso, dicho antes de tocar nada
function guia(p){const v=p.vueltas[vuelta(p)],a=activo(p);if(!a)return'<span class="es1">Vuelta hecha</span>';const s=D.ses,x=EX[a.x.e].sh.toLowerCase(),faltan=v.filter(q=>!s.log[q.id]),abre=descansoTras(paginas(s),p,a.id,Object.assign(Object.fromEntries(v.map(q=>[q.id,1])),s.log),hecho),t=abre&&cuanto(abre);
 const r=a.x.r,uno=p.k==='lad'?`Toca un peldaño al hacerlo`:r[0]===r[1]||a.x.u?`Al acabar, toca <b>Serie ${a.s+1} hecha</b>`:faltan.length<v.length?`Sin parar, ahora <b>${x}</b>`:`Toca tus reps de <b>${x}</b>`;
 const dos=p.k==='lad'?`15 s entre peldaños${t?` y ${t} al acabar`:''}`:faltan.length>1?(t?`El descanso de ${t} va tras los dos`:'Última vuelta, sin descanso en medio'):t?`Al tocarlo, descanso de ${t}`:p.vueltas.length>1?`Es la última: después, ${nombreCorto(siguienteBloque(paginas(s),p.b,hecho))}`:'';
 return`<span class="es1">${uno}<small>${dos}</small></span>`}

function pagina(p){const s=D.ses;
 if(p.k==='prep')return`<div class="g4">${PREP.map((q,i)=>`<button class="pr ${s.prep.includes(i)?'on':''}" data-a="prep" data-v="${i}" aria-pressed="${s.prep.includes(i)}"><span class="fg">${figura(q.g,q.n)}</span><span class="t"><b>${q.n}</b><span>${q.d}</span></span><i>✓</i></button>`).join('')}</div>`;
 if(p.vueltas)return enDescanso(p)?descanso(p):p.ej.map(e=>tarjeta(p,e,p.ej.length<2)).join('');
 if(p.k==='int'||p.k==='cont')return cardio(p);
 return final()}

const rondasDe=(s,B)=>s.rondas??rondas(B,D.hist,s.d,fecha(new Date(s.t0)));
function cardio(p){const s=D.ses,B=p.B,int=p.k==='int',n=int?rondasDe(s,B):0,g=int?(B.cuesta?'cuesta':'correr'):'andar',c=s.car;
 const marco=(t,cue,g,mandos,cl='')=>`<article class="ej solo ca ${cl}"><div class="es">${figura(g,t)}<div class="tx1"><h2>${t}</h2><p>${cue}</p></div></div><div class="ct">${mandos}</div></article>`;
 if(!c)return marco(B.n,B.cue,g,`${s.cardio?`<p><span class="up">Cardio hecho: ${s.cardio}</span></p>`:''}${int?`<div class="row"><span>Rondas de ${B.on===60?'1 min':B.on+' s'} de ${min1(B.fuerte)} + ${B.off===60?'1 min':B.off+' s'} andando</span><div class="kg"><button class="ln" data-a="ron" data-v="-1" aria-label="Menos rondas">−</button><span class="n rn">${n}</span><button class="ln" data-a="ron" data-v="1" aria-label="Más rondas">+</button></div></div>`:`<p>${B.extra} Día malo: mínimo 10 min.</p>`}
  <p class="s">${int&&B.extra?B.extra:''} ${int?B.inc+' '+B.empieza:''} ${B.alt}</p><button class="go" data-a="corre">${s.cardio?'Repetir':'Empezar'}</button>${int?`<button class="ln" data-a="malo">Día malo: ${B.min} rondas</button>`:''}`);
 const T=tramosDe(p),{i}=donde(p),q=T[Math.min(i,T.length-1)],fu=q[2];tramo=i;
 return marco(q[1],fu?`${B.cue} ${B.inc}`:int?(T[i+1]?`Luego: ${min1(T[i+1][1])}.`:'Último tramo.'):B.cue,fu?'correr':'andar',
  `<div class="row"><div class="n big" id="reloj" role="timer"></div><span class="s" id="ya"></span></div><div class="tl">${T.map((x,j)=>`<i class="${x[2]?'h':''}" style="flex:${x[0]}"><b style="width:${j<i?100:0}%"></b></i>`).join('')}</div><div class="row"><button class="go ${fu?'day':''}" data-a="pausa">${c.pausa?'Seguir':'Pausa'}</button><button class="ln" data-a="salta">${int?'Saltar tramo':'Terminar'}</button>${int?'<button class="ln" data-a="acabaCardio">Terminar</button>':''}</div>`,fu?'fu':'')}
const tramosDe=p=>p.k==='int'?tramos(p.B,D.ses.car.n):[[p.B.max,'Ritmo cómodo',0]];
const donde=p=>{const c=D.ses.car,T=tramosDe(p),t=((c.pausa||Date.now())-c.t0)/1000;let a=0,i=0;while(i<T.length&&a+T[i][0]<=t)a+=T[i++][0];return{T,t,a,i}};

// El final: el disco del día cae con los kilos movidos, y debajo lo que hoy ha mejorado y lo que falta para el hito siguiente
const miles=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.');
const disco=(l,cifra,lema)=>`<svg class="dg" viewBox="-104 -104 208 208" role="img" aria-label="${cifra} ${lema}"><defs><path id="arcA" d="M-73 0A73 73 0 0 1 73 0"/><path id="arcB" d="M-84.500 0A84.500 84.500 0 0 0 84.500 0"/></defs><circle r="102" fill="var(--deep)"/><circle r="98" fill="var(--c)"/><circle r="93" fill="none" stroke="#0003" stroke-width="2"/><circle r="63" fill="#0004"/><circle r="60" fill="#c3c7d1"/><circle r="56" fill="#17181c"/>
 <g class="dl" fill="#fff" text-anchor="middle"><text><textPath href="#arcA" startOffset="50%">${lema}</textPath></text><text><textPath href="#arcB" startOffset="50%">DÍA ${l}</textPath></text></g><text class="n" y="1" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="${cifra.length>5?40:cifra.length>3?48:62}">${cifra}</text></svg>`;
// Magnesio que salta al caer el disco: nubes, motas y alguna chispa, a los dos lados y a ras de suelo
const POLVO=Array.from({length:44},(_,i)=>{const nube=i<10,g=(nube?2+i*13%24:4+i*29%68)*Math.PI/180,r=nube?60+i*47%100:80+i*53%120;return{x:(i%2?1:-1)*Math.cos(g)*r,y:-Math.sin(g)*r,t:nube?34+i*11%26:3+i%4,c:nube?'nu':i%4?'':'ch'}});
// Se celebra con todo hecho; la preparación sin marcar no cuenta en contra. La semana es la del día en que se empezó, que es con el que se guarda
function final(){const s=D.ses,log=Object.values(s.log),P=paginas(s),falta=p=>hecho(p)<1||(p.k==='int'||p.k==='cont')&&s.cardio==='a medias',faltan=P.map((p,i)=>[p,i]).filter(([p])=>p.k!=='fin'&&falta(p)),todo=(log.length>0||!!s.cardio)&&faltan.every(([p])=>p.k==='prep'),semana=[...sem(fecha(new Date(s.t0))),s.d],h2=semana.slice(-3),w=h2.length,n=D.hist.length+1,H=hito(n),meta=Math.max(3,H.meta),desde=meta>10?H.antes:0,M=mejoras(D.hist,log),mas=recordKilos(D.hist,s),kg=kilos(log),min=minutos(s,Date.now()),l=DAYS[s.d].l;
 const[cifra,lema]=kg?[miles(kg),'KILOS MOVIDOS']:log.length?[String(log.length),log.length===1?'SERIE HECHA':'SERIES HECHAS']:[String(min),min===1?'MINUTO':'MINUTOS'];
 const titulo=!todo?'Tu sesión':semana.length===3?'¡Semana completa!':n===1?'¡Primera sesión!':n===H.meta?`¡${n} sesiones!`:mas?`¡Tu mejor día ${l}!`:M.length?'¡Has mejorado!':`¡Día ${l} hecho!`;
 const logros=[...(mas?[`<li class="kg1"><b>Récord</b> +${miles(mas)} kg</li>`]:[]),...M.map(m=>m.reps?`<li><b>${EX[m.e].sh}</b> +${m.reps} ${m.reps===1?'rep':'reps'}</li>`:`<li class="kg1"><b>${EX[m.e].sh}</b> ${es(m.de)} → ${es(m.a)} kg</li>`)],tope=todo?3:2;
 return`<section class="fn ${todo?'si':''}"><div class="nm"><h1>${titulo}</h1><p>${min} min, ${nSeries(log.length)}${s.cardio?`, cardio: ${s.cardio}`:''}</p></div>
 <div class="dw">${todo?`<div class="po" aria-hidden="true">${POLVO.map(({x,y,t,c})=>`<i class="${c}" style="--x:${x.toFixed()}px;--y:${y.toFixed()}px;--t:${t}px"></i>`).join('')}</div>`:''}${disco(l,cifra,lema)}</div>
 ${logros.length?`<ul class="lo">${logros.slice(0,tope).join('')}${logros.length>tope?`<li>y ${logros.length-tope} más</li>`:''}</ul>`:''}</section>
 <section class="pf">${todo?`<div class="hi"><span>Semana</span><div class="wk">${[0,1,2].map(i=>h2[i]===undefined?'<i></i>':`<i class="on d${DAYS[h2[i]].l} ${i===w-1?'hoy':''}">${DAYS[h2[i]].l}</i>`).join('')}</div></div>
 <div class="hi"><span>Sesión ${n}</span><div class="pa" role="img" aria-label="${n===meta?'Hito alcanzado':`Próximo hito: ${meta} sesiones`}">${Array.from({length:meta-desde},(_,i)=>{const v=desde+i+1;return`<i class="${v<=n?'on':''} ${v===n?'hoy':''}">${v===meta?meta:''}</i>`}).join('')}</div></div>`:!faltan.length?'':`<div class="fa"><span class="s">Sin terminar</span>${faltan.map(([p,i])=>`<button data-a="pagina" data-v="${i}">${p.n}</button>`).join('')}</div>`}
 <button class="go" data-a="guarda">Guardar y cerrar</button><p class="s">Próxima: día ${DAYS[(s.d+1)%3].l}, con al menos un día sin pesas en medio.</p></section>`}
// Al llegar al final con todo hecho: la cifra sube mientras cae el disco y, una vez por sesión, suena
const CAE=650;let celebrada=0;
function celebra(){repinta('fin');const x=$('.fn.si .dg .n');if(!x)return;if(celebrada!==D.ses.t0){celebrada=D.ses.t0;suenaDisco(CAE/1000)}
 if(quieto.matches)return;const m=+x.textContent.replace(/\D/g,''),t0=performance.now()+CAE,sube=t=>{if(!x.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/900));x.textContent=miles(Math.round(m*(1-(1-k)**3)));if(k<1)requestAnimationFrame(sube)};x.textContent='0';requestAnimationFrame(sube)}

// ---- pintar: la barra con una pestaña por bloque y el carril con todas las páginas; después solo cambia lo que toca
function entreno(){avance=null;const s=D.ses,P=paginas(s);s.pag=Math.min(s.pag,P.length-1);app.className='en d'+DAYS[s.d].l;
 app.innerHTML=`<nav class="top"><button class="tb" data-a="sal"><span aria-hidden="true">‹</span> Inicio</button><button class="tb" data-a="lista"><span class="pts">${P.map(p=>p.k==='fin'?'':'<i></i>').join('')}</span>Ver todo</button><div class="pes">${P.map((p,i)=>`<button data-a="pagina" data-v="${i}"><i role="img" aria-label="Hecho">✓</i><span><b>${p.B?pestana(p.B):p.n}</b><small></small></span><u></u></button>`).join('')}</div></nav>
 <div class="rail" tabindex="-1">${P.map(p=>`<section class="pg1 k-${p.k}" data-b="${p.b}" aria-label="${p.n}">${pagina(p)}</section>`).join('')}</div><footer class="dk"></footer>`;
 const r=$('.rail');r.scrollTop=s.pag*r.clientHeight;r.addEventListener('scroll',alDeslizar,{passive:true});centrada=-1;marcas()}
// Deja en el centro la pestaña del bloque en el que estás. Solo al cambiar de bloque: si no, se movería mientras la deslizas
let centrada=-1;
function centra(i){if(i===centrada)return;const t=$('.pes'),b=t.children[i];t.scrollTo({left:b.offsetLeft-(t.clientWidth-b.offsetWidth)/2,behavior:centrada<0||quieto.matches?'instant':'smooth'});centrada=i}
function alDeslizar(){const r=$('.rail'),i=Math.round(r.scrollTop/r.clientHeight);if(D.ses&&i!==D.ses.pag&&i>=0){const b=otro?.split('-')[0];D.ses.pag=i;otro=null;guarda();if(b)repinta(b);const p=pag();if(p.k==='fin')celebra();marcas()}}
const irA=(i,suave=true)=>{const r=$('.rail'),n=r.children.length;i=Math.max(0,Math.min(n-1,i));r.scrollTo({top:i*r.clientHeight,behavior:suave&&!quieto.matches?'smooth':'instant'})};
const recoloca=()=>{const r=$('.rail');if(r){r.scrollTop=D.ses.pag*r.clientHeight;centrada=-1;centra(D.ses.pag)}};
// Al abrir con un entreno a medias, la letra llega después de pintar y cambia el ancho de las pestañas
addEventListener('resize',recoloca);document.fonts.addEventListener('loadingdone',recoloca);
// El pulgar suele empezar en el pie, fuera del carril: ahí el gesto también cambia de bloque. Con menos de 520 px de alto (móvil tumbado) no: la pantalla no cabe y se desplaza entera.
// Se escucha en lo que se tocó, porque el pie puede repintarse con el dedo encima; y sin preventDefault el gesto podría pulsar además el botón.
let dedo=null;app.addEventListener('touchstart',e=>{const t=e.touches[0];dedo=null;if(e.touches.length>1||innerHeight<520||!e.target.closest('.en .dk'))return;dedo=[t.clientX,t.clientY];e.target.addEventListener('touchend',sueltaPie,{once:true})},{passive:true});
function sueltaPie(e){if(!dedo||!$('.rail'))return;const t=e.changedTouches[0],n=gesto(t.clientX-dedo[0],t.clientY-dedo[1]);dedo=null;if(n){e.preventDefault();irA(D.ses.pag+n)}}
app.addEventListener('touchcancel',()=>dedo=null);
// Repinta una página entera, o solo los mandos si los ejercicios son los mismos (así la figura no parpadea)
function repinta(b){const el=$(`.pg1[data-b="${b}"]`),p=paginas(D.ses).find(q=>String(q.b)===String(b));if(!el||!p)return;
 const c=[...el.querySelectorAll('.ej[data-ej]')];if(p.vueltas&&!enDescanso(p)&&c.length===p.ej.length&&p.ej.every((e,i)=>c[i].querySelector('canvas').dataset.g===EX[e.x.e].g)){p.ej.forEach((e,i)=>{c[i].querySelector('.ct').innerHTML=mandos(p,e);c[i].querySelector('.sr').innerHTML=series(p,e)})}else el.innerHTML=pagina(p);marcas()}
const FLECHA='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>';
function marcas(){const s=D.ses,P=paginas(s),i=Math.min(s.pag,P.length-1),p=P[i],sig=P[i+1];
 $$('.pes button').forEach((b,j)=>{const q=P[j];if(!q)return;const h=q.k==='fin'?0:hecho(q),d=$$('.pts i')[j];b.className=(j===i?'cu':'')+(h>=1?' ok':'');if(d)d.className=b.className;
  if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.querySelector('small').textContent=j===i?detalle(q):'';b.querySelector('u').style.width=h*100+'%'});centra(i);
 $$('.pg1').forEach((el,j)=>{el.inert=j!==i;el.classList.toggle('hecha',P[j]&&hecho(P[j])>=1)});
 let m;const c=s.car&&p.k!=='int'&&p.k!=='cont';
 if(p.vueltas&&enDescanso(p))m=`<button class="go" data-a="saltaDescanso">Empezar ${sigue(p)}</button>`;
 else if(s.desc)m=`<button class="ds" data-a="verDescanso"><b class="n cT"></b><span>Descansando. Toca para volver</span><u class="cB"></u></button>`;
 else if(c)m=`<button class="ds" data-a="pagina" data-v="${P.findIndex(q=>q.k==='int'||q.k==='cont')}"><b id="cT" class="n"></b><span>Cardio en marcha. Volver</span></button>`;
 else if(p.k==='fin')m='<span class="es1">Desliza hacia abajo para volver a cualquier bloque</span>';
 else if(p.k==='prep'&&hecho(p)<1)m='<button class="go" data-a="prepHecha">Preparación hecha</button>';
 else if(hecho(p)>=1&&!s.car){const q=siguienteBloque(P,p.b,hecho);m=`<button class="go" data-a="pagina" data-v="${P.indexOf(q)}">Siguiente: ${q.k==='fin'?'terminar':min1(q.n)}</button>`}
 else if(p.vueltas)m=guia(p);
 else m=`<span class="es1">${s.car?'Puedes deslizar: el tiempo sigue':'Pulsa Empezar cuando estés en la máquina'}</span>`;
 $('.dk').innerHTML=`<button class="fl" data-a="pagina" data-v="${i-1}" ${i?'':'disabled'} aria-label="Bloque anterior">${FLECHA}</button>${m}<button class="fl" data-a="pagina" data-v="${i+1}" ${sig?'':'disabled'} aria-label="Bloque siguiente">${FLECHA}</button>`;tic()}
// Una sesión sin tocar en 3 horas se da por parada: al volver sale la elección de rutina, con ella a medias
let versionNueva=false;const REPOSO=3*3600e3;
const reposa=()=>{const s=D.ses;if(!s||s.pausa)return false;const u=Math.max(s.tu??s.t0,s.car?.visto||0);if(Date.now()-u<REPOSO)return false;s.pausa=true;s.tp=u;if(s.car&&!s.car.pausa)s.car.pausa=Math.max(u,s.car.t0);duerme();guarda();return true};
// La versión nueva se carga también con un entreno abierto (todo está guardado), pero nunca en un descanso, con un reloj en marcha o justo al tocar o al sonar el aviso.
let tocado=0;addEventListener('pointerdown',()=>tocado=Date.now(),true);
const recarga=()=>{if(versionNueva&&!fallo&&(D.ses||!corta)&&$('#hoja').hidden&&!ocupado(D.ses,otro||avance,Date.now()-tocado)){versionNueva=false;location.reload()}};
const pinta=()=>{if(!D.ses||D.ses.pausa){inicio();recarga()}else entreno()};

// ---- relojes
function tic(){const s=D.ses;if(!s||s.pausa)return;if(reposa()){cierra();return pinta()}
 if(s.desc){const d=s.desc,l=Math.ceil((d.fin-Date.now())/1000);const espera=d.ver&&otro&&deBloque(otro,d.b);if(l<=0){if(l>-3&&d.av!==2){d.av=2;pita(2)}if(!espera)return finDescanso()}const ya=d.lo<d.hi&&l<=d.hi-d.lo;if(ya&&!d.av){d.av=1;pita(1)}
  $$('.cT').forEach(x=>x.textContent=mmss(Math.max(0,l)));$$('.cX').forEach(x=>x.textContent=ya?'Ya puedes seguir':d.sig?'Al terminar, pasa al siguiente bloque':'Al terminar, pasa solo a la siguiente');$$('.ds,.rl').forEach(x=>x.classList.toggle('ya',ya));$$('.cB').forEach(x=>x.style.width=100*Math.min(1,1-(d.fin-Date.now())/1000/d.hi)+'%')}
 for(const id in s.esc){const L=s.esc[id];if(!L.fin)continue;const l=Math.ceil((L.fin-Date.now())/1000);if(l<=0){L.fin=0;guarda();repinta(id.split('-')[0])}else{const x=$(`[data-pel="${id}"]`);if(x)x.textContent=l+' s'}}
 if(s.car&&!s.car.pausa&&!(Date.now()-s.car.visto<1e4)){s.car.visto=Date.now();guarda()}
 if(s.car){const P=paginas(s),p=P.find(q=>q.k==='int'||q.k==='cont'),{T,t,a,i}=donde(p);
  if(i>=T.length){cierraCardio();guarda();repinta(p.b);if(pag().k==='fin')celebra();return avanza(p.b)}
  if(i!==tramo)return repinta(p.b);const cT=$('#cT');if(cT)cT.textContent=mmss(p.k==='cont'?Math.floor(t):Math.ceil(a+T[i][0]-t));
  const r=$('#reloj');if(!r)return;if(p.k==='cont'){r.textContent=mmss(Math.floor(t));$('#ya').innerHTML=t>=p.B.ok?'<span class="up">Ya vale, hasta 20 min</span>':t>=p.B.min?'Mínimo de día malo cumplido':'Objetivo: 15–20 min'}else{r.textContent=mmss(Math.ceil(a+T[i][0]-t));$('#ya').textContent=`Quedan ${Math.ceil((T.reduce((x,y)=>x+y[0],0)-t)/60)} min`}
  $$('.tl b')[i].style.width=(t-a)/T[i][0]*100+'%'}}
setInterval(()=>{tic();sigueSolo();recarga()},250);
// Aviso sonoro del descanso. iOS solo deja sonar tras un toque; `ambient`: se mezcla con la música en vez de cortarla.
let audio=null;const prepara=()=>{try{if(navigator.audioSession)navigator.audioSession.type='ambient';audio||=new AudioContext;if(audio.state!=='running')audio.resume().catch(()=>{})}catch{}};
const pita=n=>{if(audio?.state!=='running')return;for(let i=0;i<n;i++){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.28;o.frequency.value=880;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.22)}};
const nota=(f,t,dur,vol,tipo='sine')=>{const o=audio.createOscillator(),g=audio.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.02)};
const suenaMarca=()=>{if(audio?.state!=='running')return;[784,1175].forEach((f,i)=>nota(f,audio.currentTime+i*.11,.35,.3))};
// El disco al caer (golpe metálico) y tres notas que suben; `en`: segundos hasta el golpe
const suenaDisco=en=>{if(audio?.state!=='running')return;const T=audio.currentTime+en;
 nota(70,T,.25,.6);for(const[f,v]of[[523,.16],[1187,.1],[1873,.07],[2741,.04]])nota(f,T,.5,v,'triangle');[659,831,988].forEach((f,i)=>nota(f,T+.55+i*.13,i===2?.7:.22,.28))};
// Cierra el cardio en marcha con lo que se ha hecho de verdad
const cierraCardio=()=>{const s=D.ses,p=paginas(s).find(q=>q.k==='int'||q.k==='cont'),{T,t}=donde(p),n=p.k==='int'?cumplidas(T,t,s.car.saltadas):Math.min(20,Math.floor(t/60));s.tu=Math.min(s.car.pausa||Date.now(),s.car.t0+T.reduce((x,y)=>x+y[0],0)*1000);s.cardio=!n?'a medias':p.k==='cont'?n+' min':n===1?'1 ronda':n+' rondas';s.car=null};
// Un descanso que se corta porque empieza otra cosa deja su bloque en la vuelta siguiente
const cortaDescanso=()=>{const s=D.ses,d=s.desc;if(!d)return;s.desc=null;s.vuelta[d.b]=d.v;repinta(d.b)};
const deBloque=(id,b)=>id.split('-')[0]===String(b);
// Un bloque recién acabado sin descanso detrás pasa solo al siguiente. Se espera con una hoja abierta y se olvida si cambias de bloque, corriges o borras.
let avance=null;const avanza=b=>{if(pag().b===b)avance={b,t:Date.now()}};
const faltaRir=p=>(p.B.k==='ss'||p.B.k==='arm')&&p.vueltas[vuelta(p)].some(q=>D.ses.log[q.id]?.rir==null);
function sigueSolo(){if(!avance)return;const s=D.ses,p=s&&!s.pausa&&pag();if(!p||p.b!==avance.b||hecho(p)<1||otro)return avance=null;
 if(!$('#hoja').hidden||!oro.hidden||Date.now()-Math.max(avance.t,tocado)<esperaAvance(avance.t,tocado,faltaRir(p)))return;const P=paginas(s);avance=null;tocado=Date.now();irA(P.indexOf(siguienteBloque(P,p.b,hecho)))}
// Al acabar el que va entre bloques se pasa al siguiente, salvo que ya estés en otro; con una hoja abierta, al cerrarla
const finDescanso=()=>{const s=D.ses,d=s.desc;s.desc=null;tocado=Date.now();if(otro&&deBloque(otro,d.b))otro=null;s.vuelta[d.b]=d.v;guarda();repinta(d.b);
 if(!d.sig||pag().b!==d.b)return;if(!$('#hoja').hidden)return avanza(d.b);const P=paginas(s),q=trasBloque(P,d.b,hecho),i=P.indexOf(q),tarde=Date.now()-d.fin>3e3;if(!q)return;
 // acabó con la app cerrada: se abre ya en el siguiente, sin deslizar
 if(tarde){s.pag=i;guarda()}irA(i,!tarde);marcas()};
// Empezar otro bloque termina el descanso que había antes de él
const empiezaBloque=b=>{const d=D.ses.desc;if(d?.sig&&d.b!==b)cortaDescanso()};

// ---- figuras: en cada fotograma se dibujan solo las que se ven
let vista3d=null;const puede=(()=>{try{return Motor.arranca()}catch(e){console.error(e);return false}})();
if(!puede)document.documentElement.classList.add('sin3d');
const t0=performance.now();
function dibuja(cv,t,gira){const W=cv.clientWidth,Hh=cv.clientHeight;if(!W||!Hh)return;const k=Math.min(devicePixelRatio||1,cv.closest('.g4')?2:2.5),w=Math.round(W*k),h=Math.round(Hh*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const id=cv.dataset.g,zona=cv.dataset.zona,dcha=!!zona,z={dcha:.56,tercio:.36}[zona]||.96;const cam={...encuadre(id,W*z/Hh)};if(dcha)cam.dx=-(1-z)*.98;if(gira){cam.gira+=gira;cam.luz=(cam.luz??-.62)}
 Motor.pinta(cv,escena(id,t),cam)}
let previa=0;
function bucle(n){requestAnimationFrame(bucle);if(!puede||document.hidden)return;const t=(n-t0)/1000;
 if(!$('#hoja').hidden){if(vista3d?.isConnected)dibuja(vista3d,t,vista3d.gira);return}
 const r=$('.rail'),x=r?r.scrollTop/r.clientHeight:0,cs=r?[...r.children].filter((_,i)=>Math.abs(i-x)<.98).flatMap(p=>[...p.querySelectorAll('canvas')]):$$('.di canvas');
 if(cs.length>3&&n-previa<30)return;previa=n;for(const c of cs){if(quieto.matches){if(c.pintada===c.clientHeight+c.dataset.g)continue;c.pintada=c.clientHeight+c.dataset.g}dibuja(c,quieto.matches?ciclo(c.dataset.g)*.3:t)}}

const hoja=(t,h,full)=>{const c=$('#hojaC');$('#hoja').className=app.className.split(' ')[1]||'';c.className=full?'full':'';c.innerHTML=`<header><h2>${t}</h2><button data-a="cierra">Cerrar</button></header>${h}`;c.scrollTop=0;$('#hoja').hidden=false;c.querySelector('[data-a=cierra]').focus({preventScroll:true})},cierra=()=>$('#hoja').hidden=true;
$('#tapa').onclick=cierra;addEventListener('keydown',e=>{if(e.key==='Escape')cierra()});
const PESOS={db:[2,3,4,5,6,7,8,9,10,12,14,16,18,20,22,24,26,28,30,32],polea:[5,10,15,20,25,30,35,40,45,50,55,60,65,70,75],barra:[10,15,20,25,30,35,40,45,50,55,60,70,80,90,100]};
let pend=null;const lista=e=>PESOS[EX[e].w.startsWith('db')?'db':EX[e].w];
const pideKg=(e,luego)=>{pend=luego||null;hoja('¿Cuánto peso?',`<p class="s">${EX[e].n}, ${LADO[EX[e].w]}. Lo pones una vez y se queda guardado; el ajuste fino, con − y +.</p><div class="gr">${lista(e).map(v=>`<button data-a="ponKg" data-v="${v}" data-e="${e}" class="${v===kgDe(e)?'on':''}">${v}</button>`).join('')}</div><button class="op" data-a="ponKg" data-v="0" data-e="${e}">Sin apuntar peso</button>`)};
// Marca superada (o solo «del día», si otro día ya se levantó más peso en esa serie con otras repeticiones): el dorado sale del dedo, llena la pantalla y se va solo. No espera a nada ni frena lo que hay debajo; un toque lo quita
const oro=document.body.appendChild(Object.assign(document.createElement('div'),{id:'oro',hidden:true}));oro.setAttribute('role','status');let toque=[0,0],apaga=0;addEventListener('pointerdown',e=>toque=[e.clientX,e.clientY],true);
// Con el dedo encima no se quita: si no, al levantarlo pulsaría lo de debajo
const apagaEn=ms=>{clearTimeout(apaga);apaga=setTimeout(()=>oro.hidden=true,ms)};oro.onclick=()=>apagaEn(0);oro.onpointerdown=()=>clearTimeout(apaga);oro.onpointerup=oro.onpointercancel=()=>apagaEn(350);
function estalla(q,l){const m=marca(D.hist,q.x,q.s??0,l.esc),kg=l.kg||0,pesa=kg>m.kg,u=q.x.u||(l.reps===1?'rep':'reps'),s=q.s??0,mas=D.hist.some(h=>h.log.some(y=>y.e===l.e&&y.s===s&&!!y.esc===!!l.esc&&y.kg>kg));clearTimeout(apaga);
 oro.innerHTML=`<div><b class="n">Nueva marca${mas?` del día ${DAYS[D.ses.d].l}`:''}</b><strong class="n">${pesa?es(kg)+'<small>kg</small>':l.reps}</strong><span>${pesa?`× ${l.reps} ${u}`:kg?`${u} × ${es(kg)} kg`:u}</span><span class="an">Antes${s?`, en la ${s+1}ª serie`:''}, ${conKg(m)}${EX[l.e].libre&&!m.kg?' sin peso':''}</span></div>`;
 oro.style.setProperty('--x',toque[0]+'px');oro.style.setProperty('--y',toque[1]+'px');oro.hidden=true;void oro.offsetWidth;oro.hidden=false;suenaMarca();apagaEn(1500)}
const busca=id=>{for(const p of paginas(D.ses))for(const g of p.vueltas||[])for(const q of g)if(q.id===id)return{p,q}};
// Apunta una serie. Si con ella se cierra la vuelta, arranca el descanso.
const apunta=(id,r)=>{const s=D.ses,{p,q}=busca(id),e=q.x.e,nueva=!s.log[id],ya=!nueva&&esMarca(q,s.log[id]),v=p.vueltas.findIndex(g=>g.some(y=>y.id===id));s.log[id]=nueva?{e,s:q.s??0,kg:kgDe(e),reps:r,rir:null,...(q.k==='lad'?{esc:1}:{de:q.x.s})}:{...s.log[id],reps:r};otro=null;s.tu=Date.now();if(s.desc?.b===p.b)delete s.desc.ver;if(nueva)empiezaBloque(p.b);
 const d=nueva&&descansoTras(paginas(s),p,id,s.log,hecho);if(d){cortaDescanso();s.desc={b:p.b,h:v,v:d.sig?v:pendiente(s,p),...d,fin:Date.now()+d.hi*1000}}else if(nueva&&hecho(p)>=1)avanza(p.b);
 if(!nueva&&s.desc?.b!==p.b&&hecho(p)<1)s.vuelta[p.b]=pendiente(s,p);
 guarda();repinta(p.b);if(!ya&&esMarca(q,s.log[id]))estalla(q,s.log[id])};
// Una escalera a medias cuenta con los peldaños que se hicieron
const cortaEscalera=q=>{const s=D.ses,L=s.esc[q.id];if(!L?.n||s.log[q.id])return;s.log[q.id]={e:q.x.e,s:0,kg:kgDe(q.x.e),reps:[0,3,7,12,18][L.n],rir:null,esc:1};L.fin=0};
const conPeso=(id,r)=>{const e=busca(id).q.x.e;if(!D.ses.log[id]&&EX[e].w&&!EX[e].libre&&D.kg[e]===undefined)pideKg(e,()=>apunta(id,r));else apunta(id,r)};
const FUENTE='<p class="s">Figura 3D. Cuerpo: MakeHuman (CC0). Mapa de músculos: <a href="https://www.z-anatomy.com" rel="noopener">Z-Anatomy</a> / BodyParts3D (CC BY-SA 4.0), a través de <a href="https://www.npmjs.com/package/ecorche-body" rel="noopener">ecorche-body</a>.</p>';
const texto=async i=>{let t=document.getElementById('rutina')?.textContent;try{t??=await(await fetch('rutina.txt')).text()}catch{return'<p>No se ha podido leer la rutina.</p>'}
 const e=x=>x.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])),sec=t.split(/^#####.*#####$/m)[i+1].trim().split('\n');let o='',ul=0;
 for(const l of sec){const li=/^(- |\d\. (?![A-ZÁÉÍÓÚ]{3}))/.test(l);if(ul&&!li){o+='</ul>';ul=0}if(li){if(!ul){o+='<ul>';ul=1}o+=`<li>${e(l.replace(/^- /,''))}</li>`}else if(/^(\d\. )?[A-ZÁÉÍÓÚ]{3}[^:]*$/.test(l))o+=`<h3>${e(l)}</h3>`;else if(l)o+=`<p>${e(l)}</p>`}return o+(ul?'</ul>':'')};
const rutina=async(i=0)=>hoja('Tu rutina',`<div class="tabs">${['Común','Día A','Día B','Día C'].map((n,j)=>`<button data-a="rutina" data-v="${j}" class="${i===j?'on':''}">${n}</button>`).join('')}</div><div class="tx">${await texto(i)}</div>${FUENTE}`,1);
// Al corregir una serie, el peso que se cambia es el de esa serie; el de las siguientes la acompaña si era el mismo
const corrigiendo=e=>{const l=otro&&D.ses?.log[otro];return l&&l.e===e?l:null};
const ponPeso=(e,k)=>{const l=corrigiendo(e);if(!l||(D.kg[e]??null)===l.kg)D.kg[e]=k;if(l)l.kg=k};
const act={
 empieza(){cierra();if(D.ses){const s=D.ses,n=Date.now();if(s.pausa&&s.tp)s.parado=(s.parado||0)+n-s.tp;s.tu=n;delete s.tp;s.pausa=false}else D.ses=nuevaSesion(toca(D.hist));despierta();guarda();pinta()},
 corta(){corta=!corta;inicio()},hombro(v){D.hist.at(-1).hombro=v===1;guarda();inicio()},
 elige(v){const s=D.ses;if(s?.d===v)return act.empieza();if(!s||sinDatos(s))return act.dia(v);const a=DAYS[s.d].l,n=DAYS[v].l;hoja(`El día ${a} está a medias`,`<p class="s">Empezado ${dia(fecha(new Date(s.t0)))}. Lo que apuntaste no se pierde.</p><button class="op" data-a="cambiaDia" data-v="${v}"><b>Guardar el día ${a} y empezar el ${n}</b></button><button class="op" data-a="empieza"><b>Seguir con el día ${a}</b></button>`)},
 cambiaDia(v){const h=D.ses.hombro;act.guarda();act.dia(v);if(h){D.ses.hombro=true;guarda();pinta()}},
 dia(v){cierra();D.ses=nuevaSesion(v);despierta();guarda();pinta()},
 pagina(v){irA(v)},
 prep(v){const s=D.ses;s.tu=Date.now();s.prep=s.prep.includes(v)?s.prep.filter(x=>x!==v):[...s.prep,v];guarda();const b=$$('.pr')[v],on=s.prep.includes(v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);marcas();if(hecho(pag())>=1)avanza(pag().b)},
 prepHecha(){D.ses.tu=Date.now();D.ses.prep=[0,1,2,3];guarda();$$('.pr').forEach(b=>{b.classList.add('on');b.setAttribute('aria-pressed',true)});marcas();const P=paginas(D.ses);irA(P.indexOf(siguienteBloque(P,pag().b,hecho)))},
 kg(v,b){const e=b.dataset.e;if(D.kg[e]===undefined)return pideKg(e);const st=EX[e].w.startsWith('db')?1:2.5;const l=corrigiendo(e);ponPeso(e,Math.max(st,((l?l.kg:D.kg[e])||0)+v*st));guarda();repinta(pag().b)},
 pesos(_,b){pideKg(b.dataset.e)},ponKg(v,b){ponPeso(b.dataset.e,v||null);cierra();guarda();const f=pend;pend=null;f?f():repinta(pag().b)},
 reps(v,b){conPeso(b.dataset.i,v)},otro(_,b){const{q}=busca(b.dataset.i);hoja(q.x.u==='m'?'¿Cuántos metros?':'¿Cuántas repeticiones?',`<p class="s">${EX[q.x.e].n}, serie ${q.s+1}.</p><div class="gr">${Array.from({length:30},(_,i)=>(i+1)*(q.x.u==='m'?5:1)).map(n=>`<button data-a="repsHoja" data-i="${q.id}" data-v="${n}">${n}</button>`).join('')}</div>`)},
 repsHoja(v,b){cierra();conPeso(b.dataset.i,v)},
 borra(_,b){const s=D.ses,id=b.dataset.i,{p}=busca(id);delete s.log[id];delete s.esc[id];if(s.desc?.b===p.b)s.desc=null;s.vuelta[p.b]=p.vueltas.findIndex(g=>g.some(y=>y.id===id));otro=null;guarda();repinta(p.b)},
 rir(v,b){const l=D.ses.log[b.dataset.i];l.rir=l.rir===v?null:v;if(avance)avance.t=Date.now();guarda();repinta(pag().b)},
 // tocar una serie: si está hecha, la corrige; si no, salta a ella sin esperar
 serie(_,b){const s=D.ses,{p,q}=busca(b.dataset.i);s.vuelta[p.b]=q.s;if(s.desc?.b===p.b&&!s.desc.sig&&s.desc.v<=q.s)s.desc=null;otro=s.log[q.id]?(otro===q.id?null:q.id):null;guarda();repinta(p.b)},
 saltaDescanso(){finDescanso()},
 verDescanso(){const s=D.ses,b=s.desc.b,i=paginas(s).findIndex(p=>p.b===b);delete s.desc.ver;otro=null;guarda();repinta(b);if(s.desc&&i!==s.pag)irA(i)},
 corrige(_,b){const s=D.ses,{p,q}=busca(b.dataset.i);s.desc.ver=1;s.vuelta[p.b]=p.vueltas.findIndex(g=>g.includes(q));otro=q.id;guarda();repinta(p.b)},
 peldano(_,b){const s=D.ses,id=b.dataset.i,e=busca(id).q.x.e,L=s.esc[id]||={n:0,fin:0};if(L.fin){L.fin=0;guarda();return repinta(pag().b)}if(D.kg[e]===undefined)return pideKg(e,()=>act.peldano(0,b));empiezaBloque(pag().b);L.n++;if(L.n>4)return apunta(id,25);L.fin=Date.now()+15e3;guarda();repinta(pag().b)},
 corto(_,b){const id=b.dataset.i,L=D.ses.esc[id]||{n:0};L.fin=0;conPeso(id,[0,3,7,12,18][L.n])},
 ron(v){const s=D.ses,B=pag().B;s.rondas=Math.min(B.max,Math.max(B.min,rondasDe(s,B)+v));guarda();repinta(pag().b)},
 malo(){D.ses.rondas=pag().B.min;guarda();repinta(pag().b)},
 corre(){const s=D.ses,B=pag().B;s.tu=Date.now();s.car={t0:Date.now(),n:B.ron?rondasDe(s,B):0,pausa:0};s.cardio=null;cortaDescanso();guarda();repinta(pag().b)},
 pausa(){const c=D.ses.car;if(c.pausa){c.t0+=Date.now()-c.pausa;c.pausa=0}else c.pausa=Date.now();guarda();repinta(pag().b)},
 salta(){const s=D.ses,p=pag(),c=s.car;if(p.k==='cont')return act.acabaCardio();const{T,t,i}=donde(p);if(T[i]?.[2])c.saltadas=(c.saltadas||0)+1;let a=0;for(const x of T){a+=x[0];if(a>t+.05)break}c.t0-=(a-t)*1000;guarda();tic()},
 acabaCardio(){cierraCardio();guarda();repinta(pag().b);avanza(pag().b)},
 // la ficha: la figura en grande, que se gira con el dedo, y qué hacer si está ocupado o molesta
 ver(_,b){const s=D.ses,p=pag(),e=p.ej.find(q=>q.i===+b.dataset.ej),x=e.x,O=DAYS[s.d].b[p.b].x[x.i],k=p.b+'-'+x.i,ss=s.orden.slice(s.orden.indexOf(p.b)+1).some(q=>DAYS[s.d].b[q].k==='ss');
  hoja(EX[x.e].n,`<div class="g3">${figura(EX[x.e].g,EX[x.e].n)}<span>Gírala con el dedo</span></div><p>${x.cue}</p>${p.B.nota&&!(s.hombro&&p.B.nota===TERCERA)?`<p>${p.B.nota}</p>`:''}${O.alt?'<h3>Está ocupado</h3>':''}${(O.alt||[]).map((a,i)=>`${a.tarde?(ss?`<button class="op" data-a="tarde">${a.t}<br><b>Dejar esta superserie para después</b></button>`:`<p>${a.t} Ya es la última: espera o para este ejercicio.</p>`):`<button class="op" data-a="cambia" data-v="${i}" data-k="${k}">${a.t}<br><b>${x.cambiado?'Volver al ejercicio original':'Cambiarlo hoy'}</b></button>`}`).join('')}<h3>Me molesta</h3><div class="tx"><ul>${DOLOR.map(d=>`<li>${d}</li>`).join('')}</ul></div><button class="op" data-a="fuera" data-k="${k}"><b>Parar este ejercicio hoy</b></button>`,1);
  vista3d=$('.g3 canvas');vista3d.gira=0;let x0=null,g0=0;vista3d.onpointerdown=ev=>{x0=ev.clientX;g0=vista3d.gira;vista3d.setPointerCapture(ev.pointerId)};vista3d.onpointermove=ev=>{if(x0!==null)vista3d.gira=g0-(ev.clientX-x0)*.011};vista3d.onpointerup=vista3d.onpointercancel=()=>x0=null},
 cambia(v,b){const k=b.dataset.k,s=D.ses,c=s.cambio;if(c[k]===undefined)c[k]=v;else delete c[k];cierra();guarda();repinta(pag().b)},
 tarde(){const s=D.ses,b=pag().b,i=s.orden.indexOf(b),j=s.orden.findIndex((q,n)=>n>i&&DAYS[s.d].b[q].k==='ss');[s.orden[i],s.orden[j]]=[s.orden[j],s.orden[i]];cierra();cortaDescanso();guarda();entreno()},
 fuera(_,b){const s=D.ses,k=b.dataset.k,p=pag(),e=p.ej.find(q=>p.b+'-'+q.i===k);const antes=pendiente(s,p),faltaba=hecho(p)<1;if(p.k==='lad')cortaEscalera(e.pasos[0]);const algo=p.vueltas[antes].some(q=>s.log[q.id]);
  s.fuera[k]=e.pasos.filter(q=>s.log[q.id]).map(q=>q.s??0);otro=null;const q=paginas(s).find(y=>y.b===p.b),v=q?pendiente(s,q):0,queda=q&&hecho(q)<1;
  // el descanso sigue si aún queda otra vuelta u otro bloque, y arranca si parar este ejercicio cierra la vuelta que estaba en marcha
  const u=q?q.vueltas.length-1:0,sig=q&&!queda&&trasBloque(paginas(s),p.b,hecho)?{h:u,v:u,sig:1}:null;
  if(s.desc?.b===p.b){if(queda&&v>0){s.desc.v=v;s.desc.h=v-1;delete s.desc.ver}else if(sig){Object.assign(s.desc,sig);delete s.desc.ver}else s.desc=null}else if(sig&&faltaba&&algo){const[lo,hi]=descansoDe(p.B);cortaDescanso();s.desc={b:p.b,...sig,lo,hi,fin:Date.now()+hi*1000}}else if(queda&&algo&&v>antes&&q.desc){cortaDescanso();s.desc={b:p.b,h:v-1,v,...q.desc,fin:Date.now()+q.desc.hi*1000}}
  cierra();guarda();if(q){s.vuelta[p.b]=queda?v:u;guarda();repinta(p.b);if(faltaba&&!queda&&s.desc?.b!==p.b)avanza(p.b)}else entreno()},
 vuelve(_,b){const s=D.ses,k=b.dataset.k,bl=parseInt(k);delete s.fuera[k];if(s.desc?.sig&&s.desc.b===bl)s.desc=null;const P=paginas(s),i=P.findIndex(q=>q.b===bl);s.vuelta[bl]=pendiente(s,P[i]);s.pag=i;cierra();guarda();entreno()},
 lista(){const P=paginas(D.ses);hoja('Día '+DAYS[D.ses.d].l,P.map((p,i)=>p.k==='fin'?'':`<button class="op bl ${hecho(p)>=1?'ok':''} ${i===D.ses.pag?'cu':''}" data-a="ir" data-v="${i}"><i>${hecho(p)>=1?'✓':''}</i><span><b>${p.n}</b>${p.vueltas?p.ej.map(e=>`<span>${EX[e.x.e].n}</span>`).join(''):''}</span><em>${p.vueltas?`${p.vueltas.flat().filter(q=>D.ses.log[q.id]).length}/${p.vueltas.flat().length}`:''}</em></button>`).join('')+Object.keys(D.ses.fuera).map(k=>{const[b,i]=k.split('-'),x=DAYS[D.ses.d].b[b].x[i],e=x.alt?.[D.ses.cambio[k]]?.e||x.e;return`<button class="op" data-a="vuelve" data-k="${k}">Parado hoy: ${EX[e].n}<br><b>Volver a hacerlo</b></button>`}).join('')+`<button class="op" data-a="ir" data-v="${P.length-1}"><b>Terminar la sesión</b></button><button class="op" data-a="sal">Salir al inicio sin perder nada</button>`,1)},
 ir(v){cierra();irA(v,false)},sal(){cierra();if(sinDatos(D.ses)&&!D.ses.prep.length){D.ses=null;duerme();guarda();return pinta()}const c=D.ses.car;if(c&&!c.pausa)c.pausa=Date.now();D.ses.pausa=true;D.ses.tp=Date.now();duerme();guarda();pinta()},
 guarda(){const s=D.ses;for(const p of paginas(s))for(const q of p.vueltas?.flat()||[])if(q.k==='lad')cortaEscalera(q);const log=Object.values(s.log);if(s.car)cierraCardio();if(log.length||s.cardio)D.hist.push({f:fecha(new Date(s.t0)),d:s.d,min:minutos(s,Date.now()),corta:s.corta,cardio:s.cardio||null,hombro:null,log});recien=log.length>0||!!s.cardio;D.ses=null;corta=false;duerme();guarda();pinta();recien=false},
 rutina(v){rutina(v||0)},
 progreso(){const E=Object.keys(EX).map(e=>{const l=D.hist.flatMap(s=>s.log).filter(x=>x.e===e&&x.kg);return l.length&&[e,l[0].kg,l.at(-1).kg]}).filter(Boolean);
  hoja('Mi progreso',`${D.hist.length?`<p>${D.hist.length===1?'1 sesión guardada':D.hist.length+' sesiones guardadas'}.</p>`:'<p>Aquí verás tus semanas y cuánto has subido en cada ejercicio, desde la primera sesión.</p>'}${D.hist.length?coleccion():''}
  <div>${E.map(([e,a,b])=>`<div class="pg"><b>${EX[e].n}</b><span>${a===b?`${es(b)} kg`:`De ${es(a)} a ${es(b)} kg`}</span></div>`).join('')}</div>
  ${D.hist.length?`<h3>Sesiones guardadas</h3><div>${[...D.hist].reverse().map(s=>`<details class="ss d${DAYS[s.d].l}"><summary><i>${DAYS[s.d].l}</i><span><b>${dia(s.f)}</b>${[s.min?s.min+' min':'',nSeries(s.log.length),s.cardio?'cardio: '+s.cardio:''].filter(Boolean).join(', ')}</span></summary>${[...new Set(s.log.map(l=>l.e))].map(e=>`<p>${EX[e].n}: ${s.log.filter(l=>l.e===e).map(l=>l.reps+(l.kg?` × ${es(l.kg)} kg`:'')).join(', ')}</p>`).join('')}</details>`).join('')}</div>`:''}
  <h3>Copia de seguridad</h3><p class="s">Tus datos viven solo en este móvil.<span id="fijos"></span> Si cambias de móvil, copia esto y pégalo en el nuevo. Recuperar una copia sustituye lo que haya aquí.</p><textarea id="copia" aria-label="Copia de seguridad"></textarea><div class="row"><button class="ln" data-a="copiar">Copiar mis datos</button><button class="ln" data-a="recuperar">Recuperar lo pegado</button></div><p id="aviso" role="status"></p>`,1);navigator.storage?.persisted?.().then(si=>{const x=$('#fijos');if(si&&x)x.textContent=' No los borrará aunque le falte espacio.'}).catch(()=>{})},
 async copiar(){const t=JSON.stringify(D);$('#copia').value=t;try{await navigator.clipboard.writeText(t);$('#aviso').textContent='Copiado.'}catch{$('#copia').select();$('#aviso').textContent='Selecciónalo y cópialo a mano.'}},
 recuperar(_,b){const n=leeCopia($('#copia').value),a=$('#aviso'),v=x=>x===1?'1 sesión':x+' sesiones';if(!n){a.textContent='Eso no es una copia válida. No se ha cambiado nada.';return}
  if((D.hist.length||D.ses)&&b.dataset.ok!==$('#copia').value){b.dataset.ok=$('#copia').value;b.textContent='Sí, sustituir';a.textContent=`Aquí tienes ${v(D.hist.length)}${D.ses?' y una a medias':''}. Se cambiarán por ${v(n.hist.length)}${n.ses?' y una a medias':''} de la copia. No se puede deshacer.`;return}
  D=n;if(D.ses)for(const p of paginas(D.ses))if(p.vueltas)D.ses.vuelta[p.b]=pendiente(D.ses,p);guarda();cierra();pinta()},
 cierra(){pend=null;cierra();if(!D.ses||D.ses.pausa)inicio()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(D.ses||b.dataset.a==='elige')prepara();act[b.dataset.a](b.dataset.v===undefined?undefined:+b.dataset.v,b)});
addEventListener('keydown',e=>{if(D.ses&&!D.ses.pausa&&$('#hoja').hidden&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();irA(D.ses.pag+(e.key==='ArrowDown'?1:-1))}});
if('serviceWorker'in navigator&&location.hostname.endsWith('github.io')){const w=navigator.serviceWorker,habia=!!w.controller;
 // versión nueva: se busca al abrir y al volver a la app, y se carga sola en cuanto no interrumpe (`recarga`)
 w.addEventListener('controllerchange',()=>{versionNueva=habia;recarga()});
 w.register('sw.js').then(r=>document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{})}
reposa();pinta();requestAnimationFrame(bucle);
}
