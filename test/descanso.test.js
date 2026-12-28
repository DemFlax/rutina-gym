// Descanso al acabar un bloque y pasar al siguiente (Dan, 28/12/2026: «el descanso solo aparece entre series de una multiserie pero no al final»).
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const g=n=>vm.runInContext(n,c),DAYS=g('DAYS');
// Los bloques de una sesión, con sus vueltas, como los agrupa la pantalla
const bloques=(d,o={})=>{const P=[],s={d,orden:DAYS[d].b.map((_,i)=>i),cambio:{},fuera:{},log:{},esc:{},...o};for(const x of g('pasos')(s)){let p=P.find(q=>q.b===x.b);if(!p)P.push(p={b:x.b,B:x.B,k:x.B?.k||x.k,vueltas:x.k==='set'||x.k==='lad'?[]:null});if(x.k==='set')(p.vueltas[x.s]||=[]).push(x);if(x.k==='lad')p.vueltas.push([x])}for(const p of P)if(p.vueltas)p.vueltas=p.vueltas.filter(Boolean);return P};
// Apunta los bloques `hechos` y todas las series de `b`; devuelve el descanso que abre la última
const tras=(P,b,hechos=[])=>{const p=P.find(q=>q.b===b),ids=p.vueltas.flat().map(q=>q.id),log=Object.fromEntries(ids.map(i=>[i,{}])),r=g('descansoTras')(P,p,ids.at(-1),log,q=>hechos.includes(q.b)?1:0);return r&&{...r}};
const texto=r=>r?`${r.lo}-${r.hi}${r.sig?' y pasa':''}`:'nada';
const dia=(d,o)=>{const P=bloques(d,o),hechos=[];return P.filter(p=>p.vueltas).map(p=>{const r=texto(tras(P,p.b,hechos));hechos.push(p.b);return r})};
test('al acabar una superserie y empezar otra se descansa 75–90 s',()=>{const P=bloques(0);assert.equal(texto(tras(P,2)),'75-90 y pasa');assert.equal(texto(tras(P,3,[2])),'75-90 y pasa')});
test('cada bloque da su propio descanso antes del siguiente; antes del cardio, ninguno',()=>{
 assert.deepEqual(dia(0),['30-45 y pasa','75-90 y pasa','75-90 y pasa','75-90 y pasa','nada']);
 assert.deepEqual(dia(1),['75-90 y pasa','75-90 y pasa','75-90 y pasa','90-90 y pasa','nada']);
 assert.deepEqual(dia(2),['30-45 y pasa','75-90 y pasa','75-90 y pasa','75-90 y pasa','45-60 y pasa','nada'])});
test('25 minutos: tras la última superserie ya no hay descanso',()=>assert.deepEqual(dia(0,{corta:true}),['75-90 y pasa','75-90 y pasa','nada']));
test('entre vueltas todo sigue igual: descansa y se queda en el bloque; entre los dos ejercicios, nada',()=>{const P=bloques(0),p=P.find(q=>q.b===2),t=(id,...k)=>{const r=g('descansoTras')(P,p,id,Object.fromEntries(k.map(x=>[x,{}])),()=>0);return texto(r)};assert.equal(t('2-0-0','2-0-0'),'nada');assert.equal(t('2-1-0','2-0-0','2-1-0'),'75-90');assert.equal(t('2-0-1','2-0-0','2-1-0','2-0-1'),'nada')});
test('si se hacen en otro orden, se pasa al siguiente sin hacer o al que se dejó atrás',()=>{const P=bloques(0),a=(b,h)=>g('trasBloque')(P,b,q=>h.includes(q.b)?1:0)?.b;assert.equal(a(2,[3]),4);assert.equal(a(4,[1,3,5,6]),2);assert.equal(a(4,[1,2,3,5]),undefined,'queda el cardio');assert.equal(a(5,[1,2,3,4,6]),undefined,'no queda nada')});
