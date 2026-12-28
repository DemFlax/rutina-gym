// Se pasa de bloque deslizando en vertical, como en una red social (Dan, 28/12/2026).
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../',lee=f=>fs.readFileSync(R+f,'utf8');
const regla=s=>lee('estilos.css').split('\n').find(l=>l.startsWith(s+'{'))||'';
test('el carril se desliza en vertical, de página en página, y su tirón no llega a la pantalla ni la recarga',()=>{const r=regla('.rail');assert.match(r,/flex-direction:column/);assert.match(r,/overflow-y:auto/);assert.match(r,/overflow-x:hidden/);assert.match(r,/scroll-snap-type:y mandatory/);assert.match(r,/overscroll-behavior:contain/);assert.match(regla('.pg1'),/scroll-snap-stop:always/);assert.match(lee('estilos.css'),/html:has\(\.en\)\{overscroll-behavior:none\}/)});
test('el pie mide siempre lo mismo: si creciera, el carril cambiaría de alto en mitad del gesto',()=>assert.match(regla('.dk'),/grid-template:54px\//));
test('nada coloca ya el carril en horizontal',()=>{assert.doesNotMatch(lee('app.js'),/r\.scrollLeft|r\.clientWidth|Arrow\(Left/)});
test('el dedo sobre el pie también cambia de bloque: arriba, el siguiente; abajo, el anterior',()=>{const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(lee(f),c);const g=vm.runInContext('gesto',c);
 assert.equal(g(0,-60),1);assert.equal(g(0,60),-1);assert.equal(g(20,-60),1);
 // un toque que se mueve un poco o un gesto de lado no cambian nada
 assert.equal(g(0,-20),0);assert.equal(g(3,15),0);assert.equal(g(80,-60),0);assert.equal(g(-90,10),0)});
