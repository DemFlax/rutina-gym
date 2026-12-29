// Lo que encontró la revisión: si la rutina pide lo mismo otro día, la subida también se ve
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const pesos=(e,...S)=>JSON.parse(JSON.stringify(vm.runInContext('pesos',c)(S.map(([d,kg])=>({d,log:[{e,s:0,kg,reps:10,rir:null}]})),e)));
test('el jalón pide lo mismo en A, B y C: se compara entre los tres',()=>assert.deepEqual(pesos('jalon',[0,50],[1,52.5],[2,55]),{de:50,a:55}));
test('el curl en escalera y en series no se mezcla',()=>assert.deepEqual(pesos('curl',[1,10],[2,8]),{de:8,a:8}));
test('como alternativa de otro ejercicio cuenta con las repeticiones que tocan ese día',()=>{assert.deepEqual(pesos('remo',[0,10],[1,12]),{de:10,a:12});assert.deepEqual(pesos('goblet',[0,20],[2,16]),{de:16,a:16})});
