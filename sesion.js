// Reglas de la rutina, sin pantalla: qué día toca y qué pasos tiene la sesión.
const DIA=864e5;
const fecha=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const num=f=>{const[y,m,d]=f.split('-').map(Number);return Date.UTC(y,m-1,d)/DIA};
// El lunes de la semana de una fecha, como número de día
const lunes=f=>{const n=num(f);return n-(n+3)%7};
const toca=hist=>hist.length?(hist.at(-1).d+1)%3:0;
// Fecha de la última vez que se hizo un día, o null
const ultimoDia=(hist,d)=>hist.filter(s=>s.d===d).at(-1)?.f??null;
// Minutos de la sesión: hasta lo último que se apuntó (`tu`), no hasta que se guarda, y sin el tiempo que estuvo parada
const minutos=(s,ahora)=>Math.max(1,Math.round(((s.tu??ahora)-s.t0-(s.parado||0))/6e4));
// ¿Apuntar la serie `id` pone en marcha el descanso? Solo si cierra su vuelta y en otra queda algo por hacer.
const abreDescanso=(vueltas,id,log)=>{const v=vueltas.findIndex(g=>g.some(q=>q.id===id));return vueltas[v].every(q=>log[q.id])&&vueltas.some((g,i)=>i!==v&&g.some(q=>!log[q.id]))};
// El bloque al que se pasa al acabar `b`: el siguiente sin hacer; si no queda, el primero que se dejó atrás, y si no, el final
const siguienteBloque=(P,b,hecho)=>{const i=P.findIndex(p=>p.b===b),falta=p=>p.k!=='prep'&&p.k!=='fin'&&hecho(p)<1;return P.slice(i+1).find(falta)||P.slice(0,i).find(falta)||P.at(-1)};
// El mismo, si antes hay que descansar: nada si lo que toca es el cardio, que empieza andando, o terminar
const trasBloque=(P,b,hecho)=>{const q=siguienteBloque(P,b,hecho);return q.vueltas?q:null};
// Lo que se espera (ms) sin tocar nada antes de pasar solo: `t`, cuándo acabó el bloque; `tocado`, el último toque; `faltaRir`, queda por decir cuántas más salían
const esperaAvance=(t,tocado,faltaRir)=>faltaRir?8e3:tocado>t?3e3:1e3;
// Lo que descansa un bloque; las escaleras, 90 s
const descansoDe=B=>B.rest||[90,90];
// El descanso que abre apuntar la serie `id` del bloque `p`: entre vueltas o, con `sig`, al acabar el bloque y antes del siguiente.
const descansoTras=(P,p,id,log,hecho)=>{const [lo,hi]=descansoDe(p.B);return abreDescanso(p.vueltas,id,log)?{lo,hi}:p.vueltas.flat().every(q=>log[q.id])&&trasBloque(P,p.b,hecho)?{lo,hi,sig:1}:null};
// Rondas de hoy: una más que lo mejor hecho en semanas anteriores ese mismo día, entre las de partida y el tope
const rondas=(B,hist,d,hoy)=>Math.min(B.max,Math.max(B.ron,...hist.filter(s=>s.d===d&&lunes(s.f)<lunes(hoy)).map(s=>(parseInt(s.cardio)||0)+1)));
// ¿Hay algo en marcha que una recarga cortaría? `otro`: la serie que se está corrigiendo; `quieto`: ms desde el último toque
const ocupado=(s,otro,quieto)=>!!s&&!s.pausa&&(!!s.desc||!!s.car&&!s.car.pausa||!!otro||Object.values(s.esc).some(L=>L.fin)||quieto<2e3);
// El nombre de un bloque en la barra de arriba: el de la rutina sin su coletilla
const pestana=B=>B.k==='int'||B.k==='cont'?'Cardio':B.n.split(':')[0];
const esTercera=g=>g.every(q=>q.s>1);
const hombroMal=hist=>hist.at(-1)?.hombro===true;
// Con el hombro molesto no se añaden series de press: la 3ª se queda fuera esa sesión.
function pasos(ses){const D=DAYS[ses.d],out=[];
 for(const b of ses.orden){const B=D.b[b],id=s=>b+'-'+s,p=o=>out.push({b,B,...o});
  if(ses.corta&&B.k!=='prep'&&B.k!=='ss')continue;
  if(B.x&&B.k!=='lad'){
   const X=B.x.map((x,i)=>{const a=ses.cambio[id(i)],alt=a===undefined?null:x.alt[a],E=alt?{...x,cue:alt.t,e:alt.e,r:alt.r||x.r,lado:alt.lado||x.lado,cambiado:1}:x;
    return{...E,i,s:ses.hombro?Math.min(2,x.s):x.s}});
   // un ejercicio parado conserva solo las series ya hechas (`fuera`: sus números)
   const va=(x,s)=>{const f=ses.fuera[id(x.i)];return s<x.s&&(f===undefined||f.includes(s))};
   const G=[0,1].map(s=>X.filter(x=>va(x,s)).map(x=>({x,s})));X.forEach(x=>{if(va(x,2))G.push([{x,s:2}])});
   const L=G.filter(g=>g.length);
   L.forEach((g,j)=>{const ids=g.map(({x,s})=>id(x.i+'-'+s));
    g.forEach(({x,s},q)=>p({k:'set',id:ids[q],x,s,total:x.s,pareja:g[q+1]?.x,ultima:s===x.s-1}));
    const rir=B.k==='ss'||B.k==='arm'?ids:[];
    if(j<L.length-1)p({k:'rest',id:id('r'+j),lo:B.rest[0],hi:B.rest[1],rir});else if(rir.length)p({k:'cambio',id:id('fin'),rir})})
  }else if(B.k==='lad'){const X=B.x.map((x,i)=>{const a=ses.cambio[id(i)];return a===undefined?{...x,i}:{...x,i,e:x.alt[a].e,cue:x.alt[a].t,cambiado:1}}).filter(x=>ses.fuera[id(x.i)]?.length!==0);
   X.forEach((x,j)=>{p({k:'lad',id:id(x.i),x});p(j<X.length-1?{k:'rest',id:id('r'+j),lo:90,hi:90,rir:[id(x.i)]}:{k:'cambio',id:id('fin'),rir:[id(x.i)]})})
  }else p({k:B.k,id:id('0')})}
 out.push({k:'fin',id:'fin'});return out}
const rir=p=>p.k==='lad'?'último peldaño a RIR 0–1':p.B.k==='arm'&&p.ultima?'RIR 0–1':p.s===0?'RIR 3':'RIR 1–2';
// Tramos del cardio por rondas: [segundos, nombre, fuerte]
function tramos(B,n){const t=[[180,'Andando',0]];for(let i=0;i<n;i++)t.push([B.on,B.fuerte,1],[B.off,'Andando',0]);t.push([120,'Andando suave',0]);return t}
// Lo apuntado la última vez en un ejercicio. Las escaleras y las series normales no se comparan entre sí.
const ultima=(hist,e,esc)=>{for(let i=hist.length-1;i>=0;i--){const l=hist[i].log.filter(x=>x.e===e&&!!x.esc===!!esc);if(l.length)return l}return[]};
// Lo que pide la rutina el día `d` en un ejercicio (también si es la alternativa de otro): sus repeticiones o la escalera
const pide=(d,e)=>{for(const B of DAYS[d].b)for(const x of B.x||[]){const y=x.e===e?x:(x.alt||[]).find(a=>a.e===e);if(y)return String(y.r||x.r||'escalera')}return''};
// Lo que ha cambiado el peso de un ejercicio, en las sesiones con peso apuntado: el mejor de la primera y el de la última, o null. Solo entre días en que la rutina pide lo mismo.
function pesos(hist,e){const S=hist.map(h=>({p:pide(h.d,e),kg:Math.max(0,...h.log.filter(l=>l.e===e).map(l=>l.kg||0))})).filter(x=>x.kg),u=S.at(-1);return u?{de:S.find(x=>x.p===u.p).kg,a:u.kg}:null}
// Toca subir peso: todas las series previstas, al máximo del rango y con el RIR pedido (si no se apuntó, vale). En Brazos la última va a RIR 0–1.
function subir(l,x,brazos){if(!l.length||!x.r||x.r[0]===x.r[1])return false;const de=l[0].de??2;return l.length>=de&&l.every((s,i)=>s.kg===l[0].kg&&s.kg&&s.reps>=x.r[1]&&(s.rir==null||s.rir>=(!i?3:brazos&&i===de-1?0:1)))}
// Rondas fuertes cumplidas hasta el segundo `t`, sin contar las saltadas.
const cumplidas=(T,t,saltadas=0)=>{let a=0,n=0;for(const x of T){a+=x[0];if(x[2]&&a<=t+.05)n++}return Math.max(0,n-saltadas)};
// ---- marcas: lo mejor de cada serie, siempre dentro de las repeticiones de la rutina
// La mejor vez de la serie `s` de un ejercicio, o null: manda el peso y, a igual peso, las repeticiones. Las que no llegan al mínimo no cuentan y las que pasan del máximo cuentan como el máximo.
// Una escalera completa va por delante de una a medias. Un peso sin apuntar es desconocido, no cero: esas series no cuentan (el step-up sí puede ir sin peso).
const rango=(x,esc)=>esc?[1,25]:x.r,sinPeso=l=>EX[l.e].w&&!EX[l.e].libre&&!l.kg;
function marca(hist,x,s,esc){const[lo,hi]=rango(x,esc);let m=null;for(const h of hist)for(const l of h.log)if(l.e===x.e&&l.s===s&&!!l.esc===!!esc&&l.reps>=lo&&!sinPeso(l)){const kg=l.kg||0,reps=Math.min(l.reps,hi),ent=esc?(reps===hi)-(m?.reps===hi):0;if(!m||ent>0||!ent&&(kg>m.kg||kg===m.kg&&reps>m.reps))m={kg,reps}}return m}
// ¿La serie `l` supera la marca `m`? La primera vez no hay nada que superar y una escalera solo cuenta completa.
function supera(m,l,x){const[lo,hi]=rango(x,l.esc),kg=l.kg||0;return!!m&&l.e===x.e&&!sinPeso(l)&&l.reps>=(l.esc?hi:lo)&&(kg>m.kg||kg===m.kg&&Math.min(l.reps,hi)>m.reps)}
// ---- semanas ganadas, de lunes a domingo, desde la primera con sesiones hasta la de `hoy`. Cada una: `l`, su lunes; `n`, sus sesiones (hasta 3); `vuelta`, la primera tras una pausa, y `t`:
// oro (3 sesiones), hoy (en marcha), comodin (mala, pero salvada: una al mes y solo si hay cuenta que salvar), parcial o blanco (sin sesiones: a partir de ahí hay pausa).
function semanas(hist,hoy){const fin=lunes(hoy),c=new Map;for(const s of hist){const l=lunes(s.f);if(l<=fin)c.set(l,(c.get(l)||0)+1)}
 const lista=[];let seguidas=0,pausa=false,gastado='';
 for(let l=Math.min(fin,...c.keys());l<=fin;l+=7){const n=Math.min(3,c.get(l)||0),vuelta=pausa&&n>0,mes=new Date(l*DIA).toISOString().slice(0,7);let t;if(n)pausa=false;
  if(n===3){t='oro';seguidas++}else if(l===fin)t='hoy';else if(seguidas&&mes!==gastado){t='comodin';gastado=mes;seguidas++}else{t=n?'parcial':'blanco';seguidas=0;pausa||=!n}
  lista.push({l,n,t,vuelta})}
 return{lista,seguidas,pausa}}
// ---- el final del entreno: lo que se celebra
// Ejercicios que se hacen por lado y los que se miden en metros, según la rutina
const POR_LADO=new Set(DAYS.flatMap(G=>G.b).flatMap(B=>B.x||[]).filter(x=>x.lado).map(x=>x.e)),EN_METROS=new Set(DAYS.flatMap(G=>G.b).flatMap(B=>B.x||[]).filter(x=>x.u).map(x=>x.e));
// Kilos movidos: peso × repeticiones. Con dos mancuernas cuentan las dos; por lado, los dos lados
const kilos=log=>Math.round(log.reduce((t,l)=>t+(!l.kg||EN_METROS.has(l.e)?0:l.kg*l.reps*(EX[l.e].w==='db2'?2:1)*(POR_LADO.has(l.e)?2:1)),0));
// En qué se ha mejorado respecto a la última vez: más peso o, con las mismas series y pesos, más repeticiones. Primero, los pesos
function mejoras(hist,log){const kg=[],reps=[],tope=l=>Math.max(...l.map(x=>x.kg||0)),suma=l=>l.reduce((t,x)=>t+x.reps,0);
 for(const e of new Set(log.map(l=>l.e))){const b=log.filter(l=>l.e===e),a=ultima(hist,e,b[0].esc);if(!a.length||EN_METROS.has(e))continue;
  if(tope(a)&&tope(b)>tope(a))kg.push({e,de:tope(a),a:tope(b)});
  else if(a.length===b.length&&b.every((x,i)=>x.kg===a[i].kg)&&suma(b)>suma(a))reps.push({e,reps:suma(b)-suma(a)})}
 return[...kg,...reps]}
// Kilos de más sobre el mejor de ese mismo día, o 0. Las sesiones de 25 min no cuentan: no son la rutina entera
function recordKilos(hist,s){const a=hist.filter(h=>h.d===s.d&&!h.corta).map(h=>kilos(h.log)),m=Math.max(0,...a);return s.corta||!m?0:Math.max(0,kilos(Object.values(s.log))-m)}
// Entre qué hitos de sesiones está la sesión `n`: 1, 3, 5, de 5 en 5 hasta 30 y luego de 10 en 10
function hito(n){let antes=0,meta=1;while(meta<n){antes=meta;meta+=meta<5?2:meta<30?5:10}return{antes,meta}}
// Lee una copia de seguridad. Devuelve los datos ya comprobados o null; nunca a medias.
function leeCopia(t){let n;try{n=JSON.parse(t)}catch{return null}
 const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),ent=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,kg=k=>k===null||Number.isFinite(k)&&k>0,ej=e=>typeof e==='string'&&Object.hasOwn(EX,e),dia=f=>typeof f==='string'&&/^\d{4}-\d\d-\d\d$/.test(f)&&Number.isFinite(num(f)),car=c=>c==null||typeof c==='string'&&/^[\wáéíóú ]{1,30}$/.test(c);
 const serie=l=>obj(l)&&ej(l.e)&&ent(l.s,0,9)&&kg(l.kg)&&ent(l.reps,0,999)&&(l.rir==null||ent(l.rir,0,4))&&(l.de===undefined||ent(l.de,1,9));
 const limpia=l=>({e:l.e,s:l.s,kg:l.kg,reps:l.reps,rir:l.rir??null,...(l.de?{de:l.de}:{}),...(l.esc?{esc:1}:{})});
 if(!obj(n)||!obj(n.kg)||!Array.isArray(n.hist))return null;
 if(!Object.keys(n.kg).every(e=>ej(e)&&kg(n.kg[e])))return null;
 if(!n.hist.every(s=>obj(s)&&dia(s.f)&&ent(s.d,0,2)&&Array.isArray(s.log)&&s.log.every(serie)&&car(s.cardio)&&(s.min==null||Number.isFinite(s.min))))return null;
 const hist=n.hist.map(s=>({f:s.f,d:s.d,min:s.min??null,corta:!!s.corta,cardio:s.cardio||null,hombro:typeof s.hombro==='boolean'?s.hombro:null,log:s.log.map(limpia)}));
 let ses=null;const s=n.ses;if(s!=null){const B=obj(s)&&ent(s.d,0,2)&&DAYS[s.d].b;
  if(!B||!Array.isArray(s.orden)||[...s.orden].sort((a,b)=>a-b).join()!==B.map((_,i)=>i).join()||!obj(s.log)||!obj(s.cambio)||!obj(s.fuera)||!Number.isFinite(s.t0)||!car(s.cardio))return null;
  const x=k=>{const[b,i]=k.split('-');return B[b]?.x?.[i]},ids=Object.keys(s.log);
  if(!ids.every(k=>x(k)&&serie(s.log[k]))||!Object.keys(s.cambio).every(k=>x(k)?.alt?.[s.cambio[k]]?.e)||!Object.keys(s.fuera).every(k=>x(k)&&Array.isArray(s.fuera[k])&&s.fuera[k].every(v=>ent(v,0,9))))return null;
  ses={d:s.d,corta:!!s.corta,orden:s.orden,cambio:s.cambio,fuera:s.fuera,log:Object.fromEntries(ids.map(k=>[k,limpia(s.log[k])])),prep:[0,1,2,3].filter(i=>Array.isArray(s.prep)&&s.prep.includes(i)),vuelta:{},esc:{},hombro:!!s.hombro,t0:s.t0,...Object.fromEntries(['tu','tp','parado'].filter(k=>Number.isFinite(s[k])).map(k=>[k,s[k]])),pag:0,desc:null,cardio:s.cardio||null,pausa:true}}
 return{hist,kg:n.kg,ses}}
// Un gesto con el dedo sobre el pie: 1, al bloque siguiente (hacia arriba); -1, al anterior; 0, no es un gesto vertical claro
const gesto=(dx,dy)=>Math.abs(dy)<40||Math.abs(dy)<1.5*Math.abs(dx)?0:dy<0?1:-1;
if(typeof module!=='undefined')module.exports={fecha,lunes,toca,rondas,ocupado,pestana,esTercera,hombroMal,pasos,rir,tramos,subir,ultima,cumplidas,ultimoDia,minutos,abreDescanso,siguienteBloque,trasBloque,esperaAvance,descansoDe,descansoTras,kilos,mejoras,recordKilos,hito,marca,supera,semanas,pesos,leeCopia,gesto};
