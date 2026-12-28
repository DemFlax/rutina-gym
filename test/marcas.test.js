const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const g=n=>vm.runInContext(n,c),igual=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b,m);
const x={e:'goblet',r:[6,10]},l=(reps,kg=20,s=0,o={})=>({e:'goblet',s,kg,reps,rir:null,...o}),h=(...L)=>L.map(log=>({log}));
const marca=(H,X=x,s=0,esc)=>g('marca')(H,X,s,esc),supera=(H,L,X=x)=>g('supera')(marca(H,X,L.s,L.esc),L,X);

// ---- la marca de cada serie
test('marca: lo mejor de esa misma serie; manda el peso y, a igual peso, las repeticiones',()=>{
 igual(marca(h([l(8),l(10,20,1)],[l(9),l(6,20,1)],[l(7)])),{kg:20,reps:9});igual(marca(h([l(10,20)],[l(6,22)])),{kg:22,reps:6});assert.equal(marca([]),null);assert.equal(marca(h([l(8,20,1)])),null,'la 2ª serie no es marca de la 1ª')});
test('marca: una serie por debajo de las repeticiones de la rutina no cuenta',()=>{igual(marca(h([l(10,20)],[l(3,24)])),{kg:20,reps:10});assert.equal(marca(h([l(3,24)])),null)});
test('superar: más repeticiones con el mismo peso, o más peso dentro de las de la rutina',()=>{const H=h([l(8)]);
 assert(supera(H,l(9)));assert(supera(H,l(6,22)));assert(!supera(H,l(8)),'igualarla no es superarla');assert(!supera(H,l(7)));assert(!supera(H,l(10,18)),'más repeticiones con menos peso');assert(!supera(H,l(4,24)),'más peso sin llegar a las repeticiones')});
test('superar: la primera vez no hay marca que batir',()=>assert(!supera([],l(10))));
test('superar: nunca se premia pasar del máximo de la rutina',()=>{assert(!supera(h([l(10)]),l(14)));assert(supera(h([l(8)]),l(14)));igual(marca(h([l(14)])),{kg:20,reps:10})});
test('superar: con repeticiones fijas, solo cuenta el peso',()=>{const X={e:'pallof',r:[10,10]},p=(reps,kg)=>({...l(reps,kg),e:'pallof'});assert(!supera(h([p(10,10)]),p(12,10),X));assert(supera(h([p(10,10)]),p(10,12.5),X))});
test('superar: sin peso cuentan las repeticiones',()=>{const X={e:'puente',r:[10,15]},p=reps=>({...l(reps,null),e:'puente'});assert(supera(h([p(11)]),p(12),X));assert(!supera(h([p(11)]),p(11),X))});
test('escaleras: aparte de las series; la marca es completarla y, después, hacerla con más peso',()=>{const X={e:'curl'},p=(reps,kg)=>({e:'curl',s:0,kg,reps,rir:null,esc:1});
 assert.equal(marca(h([{e:'curl',s:0,kg:8,reps:12}]),X,0,1),null);igual(marca(h([p(18,8)]),X,0,1),{kg:8,reps:18});assert(supera(h([p(18,8)]),p(25,8),X));assert(!supera(h([p(25,8)]),p(25,8),X));assert(supera(h([p(25,8)]),p(25,9),X));assert(!supera(h([p(25,8)]),p(18,9),X),'más peso, a medias');assert(!supera(h([p(12,8)]),p(18,8),X),'a medias no se celebra')});

// ---- las semanas ganadas. 2027-01-04 es lunes
const dias=(...F)=>F.map(f=>({f,d:0,log:[]})),mas=(f,n)=>g('fecha')(new Date(...f.split('-').map((v,i)=>i===1?v-1:+v+(i===2?n:0)))),sem=(lunes,n)=>dias(...[0,2,4].slice(0,n).map(k=>mas(lunes,k)));
const W=(hoy,...S)=>g('semanas')(S.flat(),hoy),tipos=r=>r.lista.map(w=>w.t+(w.vuelta?'+vuelta':''));
test('semanas: tres sesiones ganan la semana; la de hoy está en marcha hasta entonces',()=>{let r=W('2027-01-13',sem('2027-01-04',3),sem('2027-01-11',1));igual(tipos(r),['oro','hoy']);igual(r.lista[1].n,1);assert.equal(r.seguidas,1);r=W('2027-01-16',sem('2027-01-04',3),sem('2027-01-11',3));igual(tipos(r),['oro','oro']);assert.equal(r.seguidas,2)});
test('semanas: sin sesiones, solo la de hoy',()=>{const r=W('2027-01-13');igual(tipos(r),['hoy']);assert.equal(r.seguidas,0);assert.equal(r.pausa,false)});
test('comodín: salva una semana mala al mes y no corta la cuenta',()=>{const r=W('2027-01-20',sem('2027-01-04',3),sem('2027-01-11',2),sem('2027-01-18',1));igual(tipos(r),['oro','comodin','hoy']);assert.equal(r.seguidas,2);assert.equal(W('2027-01-20',sem('2027-01-04',3)).lista[1].t,'comodin','también una semana en blanco')});
test('comodín: el segundo del mismo mes no existe; el del mes siguiente, sí',()=>{let r=W('2027-01-27',sem('2027-01-04',3),sem('2027-01-11',2),sem('2027-01-18',2),sem('2027-01-25',1));igual(tipos(r),['oro','comodin','parcial','hoy']);assert.equal(r.seguidas,0);
 r=W('2027-02-10',sem('2027-01-04',3),sem('2027-01-11',2),sem('2027-01-18',3),sem('2027-01-25',3),sem('2027-02-01',1),sem('2027-02-08',1));igual(tipos(r),['oro','comodin','oro','oro','comodin','hoy']);assert.equal(r.seguidas,5)});
test('comodín: no se gasta si no hay nada que salvar',()=>{const r=W('2027-01-27',sem('2027-01-04',1),sem('2027-01-11',3),sem('2027-01-18',2),sem('2027-01-25',1));igual(tipos(r),['parcial','oro','comodin','hoy']);assert.equal(r.seguidas,2)});
test('vuelta: tras una semana en blanco sin salvar, la primera con sesión lleva su disco, y ganada sigue siendo de oro',()=>{const a=sem('2027-01-04',3);let r=W('2027-01-27',a);igual(tipos(r),['oro','comodin','blanco','hoy']);assert.equal(r.pausa,true,'aún no ha vuelto');
 r=W('2027-01-27',a,sem('2027-01-25',1));igual(tipos(r),['oro','comodin','blanco','hoy+vuelta']);assert.equal(r.pausa,false);r=W('2027-01-30',a,sem('2027-01-25',3));igual(tipos(r).at(-1),'oro+vuelta');assert.equal(r.seguidas,1);
 r=W('2027-02-03',a,sem('2027-01-25',2),sem('2027-02-01',1));igual(tipos(r).slice(-2),['parcial+vuelta','hoy'],'la vuelta solo es la primera semana')});
test('semanas: más de tres sesiones siguen siendo una semana; el cambio de hora y de año no descuadran',()=>{let r=W('2027-01-10',dias('2027-01-04','2027-01-05','2027-01-06','2027-01-08'));igual(tipos(r),['oro']);assert.equal(r.lista[0].n,3);
 r=W('2027-01-06',sem('2026-12-21',3),sem('2026-12-28',3),sem('2027-01-04',1));igual(tipos(r),['oro','oro','hoy']);r=W('2027-04-01',sem('2027-03-15',3),sem('2027-03-22',3),sem('2027-03-29',1));igual(tipos(r),['oro','oro','hoy'])});
test('semanas: un reloj atrasado o una fecha futura no rompen nada',()=>{const r=W('2027-01-06',sem('2027-01-11',3));igual(tipos(r),['hoy']);assert.equal(r.seguidas,0)});
