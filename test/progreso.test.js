// «Mi progreso»: el peso de un día frente al de otro, nunca dos series del mismo día
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const pesos=(e,...S)=>JSON.parse(JSON.stringify(vm.runInContext('pesos',c)(S,e))),L=(e,...K)=>K.map((kg,s)=>({e,s,kg,reps:10,rir:null})),S=(d,...log)=>({d,log:log.flat()});
test('con un solo día, solo su mejor peso, aunque cambiara entre series',()=>assert.deepEqual(pesos('jalon',S(0,L('jalon',50,45))),{de:50,a:50}));
test('el mejor peso del primer día frente al del último',()=>{assert.deepEqual(pesos('jalon',S(0,L('jalon',50,45)),S(0,L('jalon',47.5)),S(0,L('jalon',50,55))),{de:50,a:55});assert.deepEqual(pesos('jalon',S(0,L('jalon',50)),S(0,L('jalon',45))),{de:50,a:45},'si de verdad baja, se dice')});
test('se compara con el mismo día de la rutina: en otro piden otras repeticiones u otro método',()=>{assert.deepEqual(pesos('inclinado',S(0,L('inclinado',24)),S(2,L('inclinado',20))),{de:20,a:20});assert.deepEqual(pesos('inclinado',S(0,L('inclinado',24)),S(2,L('inclinado',20)),S(0,L('inclinado',26))),{de:24,a:26})});
test('sin peso apuntado no hay nada que enseñar',()=>{assert.equal(pesos('goblet'),null);assert.equal(pesos('goblet',S(0,L('goblet',null))),null);assert.deepEqual(pesos('goblet',S(0,L('goblet',null)),S(0,L('goblet',20))),{de:20,a:20})});
