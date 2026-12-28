// La barra de arriba del entreno (Dan, 28/12/2026: «la X y los slots no son nada friendly»): se sale, se salta de bloque y se ve la lista leyendo palabras, no adivinando.
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../',lee=f=>fs.readFileSync(R+f,'utf8');
const c={};vm.runInNewContext(lee('datos.js')+lee('sesion.js')+';this.o={DAYS,pestana:typeof pestana==="undefined"?null:pestana}',c);const{DAYS,pestana}=c.o;
const barra=()=>lee('app.js').match(/<nav class="top">[^]*?<\/nav>/)[0];
test('cada bloque tiene en la barra un nombre corto, y ninguno se repite en su día',()=>{for(const D of DAYS){const n=[...D.b.map(pestana)];n.forEach(x=>assert(x.length>=4&&x.length<=20,`Día ${D.l}: «${x}»`));assert.equal(new Set(n).size,n.length,`Día ${D.l}: ${n}`)}});
test('los nombres son los de la rutina, sin la coletilla; los tres cardios se llaman Cardio',()=>{assert.deepEqual([...DAYS[1].b.map(pestana)],['Preparación','Superserie 1','Superserie 2','Superserie 3','Brazos','Estabilidad y agarre','Cardio']);for(const D of DAYS)assert.equal(pestana(D.b.at(-1)),'Cardio')});
test('salir y ver la lista se leen; no hay una X que parezca borrar el entreno',()=>{assert.doesNotMatch(barra(),/[✕×✖]/);assert.match(barra(),/data-a="sal"[^]*?Inicio[^]*?<\/button>/);assert.match(barra(),/data-a="lista"[^]*?Ver todo[^]*?<\/button>/)});
