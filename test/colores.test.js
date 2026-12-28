const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),R=__dirname+'/../';
// En la figura, el amarillo significa «este músculo trabaja»: ni ropa, ni zapatillas, ni material pueden llevarlo.
const amarillo=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return r>150&&g>110&&b<Math.min(r,g)*.6};
const colores=t=>t.match(/#[0-9a-f]{6}\b/gi)||[];
test('el amarillo de la figura es solo del músculo',()=>{const m=fs.readFileSync(R+'motor.js','utf8'),col=m.match(/const COL=\{([^}]*)\}/)[1];
 const con=col.split(',').filter(c=>amarillo(colores(c)[0])).map(c=>c.split(':')[0]);assert.deepEqual(con,['musculo']);
 assert.deepEqual(colores(fs.readFileSync(R+'movimientos.js','utf8')).filter(amarillo),[])});
