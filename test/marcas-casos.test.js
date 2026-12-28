// Casos que encontró la revisión de las marcas: nada de lo que se celebra puede ser falso
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const g=n=>vm.runInContext(n,c),igual=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b,m);
const l=(e,reps,kg,o={})=>({e,s:0,kg,reps,rir:null,...o}),h=(...L)=>L.map(x=>({log:[x]})),marca=(...a)=>g('marca')(...a),supera=(H,x,y)=>g('supera')(marca(H,x,0,y.esc),y,x);
const goblet={e:'goblet',r:[6,10]},multi={e:'multipower',r:[8,12]};
test('un ejercicio cambiado por otro no compara sus pesos',()=>{const H=h(l('goblet',8,20));assert(!supera(H,goblet,l('multipower',8,60)))});
test('un peso sin apuntar es desconocido, no cero: ni hace marca ni la supera',()=>{assert.equal(marca(h(l('goblet',10,null)),goblet,0),null);assert(!supera(h(l('goblet',10,null)),goblet,l('goblet',6,12)));assert(!supera(h(l('goblet',8,20)),goblet,l('goblet',10,null)))});
test('en el step-up, sin peso sí es sin peso',()=>{const x={e:'stepup',r:[8,8]};igual(marca(h(l('stepup',8,null)),x,0),{kg:0,reps:8});assert(supera(h(l('stepup',8,null)),x,l('stepup',8,4)))});
test('una escalera a medias con más peso no tapa la completa',()=>{const x={e:'curl'},p=(reps,kg)=>l('curl',reps,kg,{esc:1}),H=h(p(25,8),p(3,10));igual(marca(H,x,0,1),{kg:8,reps:25});assert(supera(H,x,p(25,9)))});
