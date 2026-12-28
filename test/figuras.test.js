// Las figuras son vídeos ya calculados: aquí se comprueba que están todos, que son los de la lista y que el móvil no los descarga de más.
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),crypto=require('crypto'),R=__dirname+'/../';
const lee=f=>fs.readFileSync(R+f),c=vm.createContext({});for(const f of['datos.js','figuras/lista.js'])vm.runInContext(lee(f).toString(),c);
const {EX,PREP,FIGURAS}=vm.runInContext('({EX,PREP,FIGURAS})',c),usadas=[...new Set([...Object.values(EX),...PREP].map(x=>x.g).concat('cuesta','correr','andar'))].sort();
// Cajas de un MP4: tipo y contenido, entrando en las que contienen otras
const cajas=(b,o={})=>{for(let i=0;i+8<=b.length;){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8);if(n<8)break;const d=b.subarray(i+8,i+n);(o[t]||=[]).push(d);if(['moov','trak','mdia','minf','stbl'].includes(t))cajas(d,o);if(t==='stsd')cajas(d.subarray(8),o);i+=n}return o};
test('cada ejercicio, calentamiento y cardio tiene su figura, y no sobra ninguna',()=>assert.deepEqual(Object.keys(FIGURAS).sort(),usadas));
for(const id of usadas)test('figura: '+id,()=>{const b=lee(`figuras/${id}.mp4`),o=cajas(b);
 assert.equal(o.trak.length,1,'una sola pista: sin sonido, para no cortar la música');assert(o.avc1,'H.264, que es lo que reproduce el iPhone');
 assert.deepEqual([o.avc1[0].readUInt16BE(24),o.avc1[0].readUInt16BE(26)],[900,1800],'color arriba y transparencia abajo');
 const m=o.mvhd[0],seg=m.readUInt32BE(16)/m.readUInt32BE(12);assert(seg>=1.9&&seg<=16,`dura ${seg} s`);
 assert(b.indexOf('moov')<b.indexOf('mdat'),'el índice va al principio');assert(b.length<1.5e6,`pesa ${b.length}`);
 const p=lee(`figuras/${id}.webp`);assert.equal(p.toString('latin1',8,12),'WEBP');assert(p.length<120e3,`la imagen pesa ${p.length}`);
 const f=FIGURAS[id];assert.equal(f.v,crypto.createHash('sha256').update(b).digest('hex').slice(0,10),'ejecuta node scripts/version.js');
 assert.deepEqual([...f.c],JSON.parse(lee('figuras/cajas.json'))[id],'ejecuta node scripts/version.js');const[x0,y0,x1,y1]=f.c;assert(x0>=0&&y0>=0&&x1<=1&&y1<=1&&x1-x0>.2&&y1-y0>.3,`hueco ${f.c}`)});
test('todas juntas caben en 20 MB',()=>{let n=0;for(const id of usadas)n+=lee(`figuras/${id}.mp4`).length+lee(`figuras/${id}.webp`).length;assert(n<20e6,`${n}`)});
test('sin cobertura siempre hay imagen, y una versión nueva de la app no vuelve a descargar los vídeos',()=>{const s=lee('sw.js').toString();for(const id of usadas)assert(s.includes(`"figuras/${id}.webp"`),id);assert(!/"[^"]*\.mp4"/.test(s))});
test('la app no carga ya el motor 3D',()=>{const h=lee('index.html').toString();for(const f of['modelo.js','cuerpo.js','motor.js','movimientos.js'])assert(!h.includes(f),f)});
test('el crédito del mapa de músculos sigue en la app y en el README',()=>{for(const f of['app.js','README.md'])for(const t of['Z-Anatomy','BodyParts3D','CC BY-SA 4.0','MakeHuman'])assert(lee(f).toString().includes(t),f+': '+t)});
