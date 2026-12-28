// Al acabar un bloque se pasa solo al siguiente (Dan, 28/12/2026: «la app debería mostrarme el siguiente sin que yo tenga que pulsar botón»).
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const g=n=>vm.runInContext(n,c),DAYS=g('DAYS');
const bloques=(d,corta)=>{const P=[],s={d,corta,orden:DAYS[d].b.map((_,i)=>i),cambio:{},fuera:{},log:{},esc:{}};for(const x of g('pasos')(s))if(!P.some(q=>q.b===(x.b??'fin')))P.push({b:x.b??'fin',k:x.B?.k||x.k});return P};
const va=(P,b,h)=>g('siguienteBloque')(P,b,q=>h.includes(q.b)?1:0)?.b;
test('los tres días y el de 25 minutos se recorren enteros, bloque a bloque, hasta el final',()=>{for(const d of[0,1,2])for(const corta of[false,true]){const P=bloques(d,corta),h=[];let b=P[0].b;const camino=[b];while(b!=='fin'){h.push(b);b=va(P,b,h);camino.push(b);assert(camino.length<=P.length)}assert.deepEqual(camino,P.map(p=>p.b))}});
test('del core se pasa al cardio, y del cardio al final',()=>{const P=bloques(0);assert.equal(P.find(p=>p.b===va(P,5,[0,1,2,3,4])).k,'int');assert.equal(va(P,6,[0,1,2,3,4,5]),'fin')});
test('si quedó un bloque atrás, se vuelve a él antes de terminar; la preparación sin marcar no cuenta',()=>{const P=bloques(0);assert.equal(va(P,6,[1,3,4,5]),2);assert.equal(va(P,6,[1,2,3,4,5]),'fin')});
test('espera: un momento al acabar, más si sigues tocando y más si falta decir cuántas te salían',()=>{const e=g('esperaAvance');assert.equal(e(5000,4000,false),1000);assert.equal(e(5000,6000,false),3000);assert.equal(e(5000,4000,true),8000);assert.equal(e(5000,6000,true),8000)});
