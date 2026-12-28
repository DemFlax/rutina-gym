// Reglas de la rutina, sin pantalla: qué día toca, en qué fase está y qué pasos tiene la sesión.
const INICIO='2027-01-04',DIA=864e5;
const fecha=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const num=f=>{const[y,m,d]=f.split('-').map(Number);return Date.UTC(y,m-1,d)/DIA};
const semana=f=>Math.floor((num(f)-num(INICIO))/7)+1;
const enSemana=(hist,w)=>hist.filter(s=>semana(s.f)===w);
// La Fase 2 empieza tras dos semanas seguidas con las 3 sesiones, contando desde la semana 1.
function fase(hist,hoy){const w=semana(hoy);for(let i=1;i+2<=w;i++)if(enSemana(hist,i).length>=3&&enSemana(hist,i+1).length>=3)return{fase:2,n:w-i-1,semana:w};return{fase:1,n:0,semana:w}}
const toca=hist=>hist.length?(hist.at(-1).d+1)%3:0;
// Fecha de la última vez que se hizo un día, o null
const ultimoDia=(hist,d)=>hist.filter(s=>s.d===d).at(-1)?.f??null;
// Minutos de la sesión: hasta lo último que se apuntó (`tu`), no hasta que se guarda, y sin el tiempo que estuvo parada
const minutos=(s,ahora)=>Math.max(1,Math.round(((s.tu??ahora)-s.t0-(s.parado||0))/6e4));
// ¿Apuntar la serie `id` pone en marcha el descanso? Solo si cierra su vuelta y en otra queda algo por hacer.
const abreDescanso=(vueltas,id,log)=>{const v=vueltas.findIndex(g=>g.some(q=>q.id===id));return vueltas[v].every(q=>log[q.id])&&vueltas.some((g,i)=>i!==v&&g.some(q=>!log[q.id]))};
const rondas=(B,f)=>Math.min(B.max,B.ron+f.n);
const hombroMal=hist=>hist.at(-1)?.hombro===true;
function hombro3(hist,hoy){const n=num(hoy);return hist.some(s=>s.hombro===false&&n-num(s.f)>=14)&&!hist.some(s=>s.hombro===true&&n-num(s.f)<14)}
function pasos(ses){const D=DAYS[ses.d],out=[];
 for(const b of ses.orden){const B=D.b[b],id=s=>b+'-'+s,p=o=>out.push({b,B,...o});
  if(ses.corta&&B.k!=='prep'&&B.k!=='ss')continue;
  if(B.f2&&ses.fase<2)continue;
  if(B.x&&B.k!=='lad'){
   const X=B.x.map((x,i)=>{const a=ses.cambio[id(i)],alt=a===undefined?null:x.alt[a],E=alt?{...x,cue:alt.t,e:alt.e,r:alt.r||x.r,lado:alt.lado||x.lado,cambiado:1}:x;
    const extra=!ses.hombro&&((x.f2&&ses.fase>1)||(x.hombro3&&ses.lat3))?1:0;return{...E,i,s:x.s+extra}});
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
function tramos(B,n,f){const t=[[180,'Andando',0]];for(let i=0;i<n;i++)t.push([B.on,f.fase>1?B.fuerte:B.suave,1],[B.off,'Andando',0]);t.push([120,'Andando suave',0]);return t}
// Lo apuntado la última vez en un ejercicio. Las escaleras y las series normales no se comparan entre sí.
const ultima=(hist,e,esc)=>{for(let i=hist.length-1;i>=0;i--){const l=hist[i].log.filter(x=>x.e===e&&!!x.esc===!!esc);if(l.length)return l}return[]};
// Toca subir peso: todas las series previstas, al máximo del rango y con el RIR pedido (si no se apuntó, vale). En Brazos la última va a RIR 0–1.
function subir(l,x,brazos){if(!l.length||!x.r||x.r[0]===x.r[1])return false;const de=l[0].de??2;return l.length>=de&&l.every((s,i)=>s.kg===l[0].kg&&s.kg&&s.reps>=x.r[1]&&(s.rir==null||s.rir>=(!i?3:brazos&&i===de-1?0:1)))}
// Rondas fuertes cumplidas hasta el segundo `t`, sin contar las saltadas.
const cumplidas=(T,t,saltadas=0)=>{let a=0,n=0;for(const x of T){a+=x[0];if(x[2]&&a<=t+.05)n++}return Math.max(0,n-saltadas)};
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
  ses={d:s.d,corta:!!s.corta,orden:s.orden,cambio:s.cambio,fuera:s.fuera,log:Object.fromEntries(ids.map(k=>[k,limpia(s.log[k])])),prep:[0,1,2,3].filter(i=>Array.isArray(s.prep)&&s.prep.includes(i)),vuelta:{},esc:{},fase:s.fase===2?2:1,n:ent(s.n,0,999)?s.n:0,hombro:!!s.hombro,lat3:!!s.lat3,t0:s.t0,...Object.fromEntries(['tu','tp','parado'].filter(k=>Number.isFinite(s[k])).map(k=>[k,s[k]])),pag:0,desc:null,cardio:s.cardio||null,pausa:true}}
 return{hist,kg:n.kg,ses,ver2:dia(n.ver2)?n.ver2:!!n.ver2}}
if(typeof module!=='undefined')module.exports={fecha,semana,fase,toca,rondas,hombroMal,hombro3,pasos,rir,tramos,subir,ultima,cumplidas,ultimoDia,minutos,abreDescanso,leeCopia};
