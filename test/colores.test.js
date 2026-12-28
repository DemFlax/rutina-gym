const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),R=__dirname+'/../';
// El amarillo es el color de «toca aquí» en la app y Dan lo confundía con el del músculo (28/12/2026): el material de las figuras no lo lleva.
const amarillo=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return r>150&&g>110&&b<Math.min(r,g)*.6};
const colores=t=>t.match(/#[0-9a-f]{6}\b/gi)||[];
test('el material de las figuras no lleva amarillo',()=>assert.deepEqual(colores(fs.readFileSync(R+'figura3d/movimientos.js','utf8')).filter(amarillo),[]));
