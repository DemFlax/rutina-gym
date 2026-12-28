// Falla si algún texto de datos.js no está literal en rutina.txt, o si las dosis no coinciden con su línea.
const fs=require('fs'),vm=require('vm');const T=fs.readFileSync(__dirname+'/../rutina.txt','utf8');
const c={};vm.runInNewContext(fs.readFileSync(__dirname+'/../datos.js','utf8')+';this.o={EX,PREP,DAYS,DOLOR}',c);const {EX,PREP,DAYS,DOLOR}=c.o;
const sec=l=>T.split(`##### DÍA ${l} #####`)[1].split('#####')[0];let n=0,bad=[];const has=(t,s,q=t)=>{n++;if(!t.toLowerCase().includes(s.toLowerCase()))bad.push(s)};
PREP.forEach(p=>{const L=T.split('\n').find(l=>/^\d\./.test(l)&&l.includes(p.n))||'';has(L,p.d);if(p.cue)has(L,p.cue)});DOLOR.forEach(d=>has(T,'- '+d));
for(const D of DAYS){const S=sec(D.l),L=S.split('\n');has(S,D.n);has(S,D.mat);has(S,D.dur);let usados=new Set;
 for(const B of D.b){if(B.k!=='cont'&&B.k!=='int'&&B.k!=='arm')has(S,'. '+B.n);
  if(B.rest)has(S+T.split('##### DÍA A')[0],`${B.k==='ss'?'':'descanso '}${B.rest.join('–')} s`);
  for(const x of B.x||[]){const E=EX[x.e],R=x.r&&(x.r[0]===x.r[1]?x.r[0]:x.r.join('–')),line=B.k==='lad'?`${E.n}: 1 escalera. ${x.cue}`:`${E.n}: ${x.s} × ${R}${x.u?' '+x.u:''}${x.lado?' por lado':''}.${x.f2?` FASE 2: 3 × ${R}.`:''} ${x.cue}${x.hombro3?` Subir a 3 × ${R} solo tras 2 semanas sin molestias de hombro.`:''}`;
   const hit=L.findIndex(l=>l.replace(/^- /,'').startsWith(line)&&!usados.has(l));n++;if(hit<0)bad.push(D.l+': '+line);else usados.add(L[hit]);
   for(const a of x.alt||[]){has(S,'- '+a.t);if(a.e)has(a.t+' '+EX[a.e].n+(T.toLowerCase().includes(EX[a.e].n.toLowerCase())?'':'NO'),EX[a.e].n)}}
  for(const k of['nota','cue','extra','alt','inc'])if(typeof B[k]==='string')has(S,B[k]);
  if(B.k==='int'){has(S,`${B.ron} rondas`);has(S,`hasta ${B.max}`);has(S,`mínimo ${B.min} rondas`);n++;if(180+B.ron*(B.on+B.off)+120!==1020)bad.push('no suma 17 min '+D.l)}}
 const ej=L.filter(l=>/: \d × |1 escalera\./.test(l));n++;if(ej.length!==usados.size)bad.push(`${D.l}: ${ej.length} ejercicios en el texto, ${usados.size} en la guía`);
 const alts=L.filter(l=>l.includes('→')).length,mias=D.b.flatMap(B=>[...(B.x||[]).flatMap(x=>x.alt||[]),...(typeof B.alt==='string'?[1]:[])]).length;n++;if(alts!==mias)bad.push(`${D.l}: ${alts} alternativas en el texto, ${mias} en la guía`)}
console.log(bad.length?'FALLA\n'+bad.join('\n'):`BIEN: ${n} comprobaciones`);process.exit(bad.length?1:0);
