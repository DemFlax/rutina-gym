// La pantalla de fin de entreno (Dan, 28/12/2026: «podría ser un poco más motivador»): lo que celebra tiene que ser verdad.
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
const c=vm.createContext({});for(const f of['datos.js','sesion.js'])vm.runInContext(fs.readFileSync(R+f,'utf8'),c);
const g=n=>vm.runInContext(n,c),igual=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b);
const L=(e,kg,...reps)=>reps.map((r,s)=>({e,s,kg,reps:r,rir:null,de:reps.length})),S=(d,log,o={})=>({f:'2027-01-04',d,min:60,corta:false,cardio:null,hombro:false,log,...o});
test('kilos movidos: peso por repeticiones, dos mancuernas cuentan dos y los ejercicios por lado también',()=>{const k=g('kilos');
 igual(k(L('jalon',40,10,10)),800);igual(k(L('goblet',12,10)),120);igual(k(L('remo',10,10)),200);igual(k(L('pallof',10,10)),200);igual(k(L('stepup',5,8)),160);igual(k(L('multipower',30,10)),300)});
test('no suman kilos los metros, ni lo que va sin peso',()=>{igual(g('kilos')([...L('carry',16,30),...L('levantarse',null,5),...L('stepup',null,8),...L('deadbug',null,8)]),0);igual(g('kilos')([]),0)});
test('una mejora es más peso que la última vez, o las mismas series y el mismo peso con más repeticiones',()=>{const m=g('mejoras'),h=[S(0,[...L('jalon',40,10,9),...L('remo',10,12,11),...L('goblet',12,8,8)])];
 igual(m(h,[...L('remo',10,12,12),...L('jalon',45,8,8),...L('goblet',12,8,8)]),[{e:'jalon',de:40,a:45},{e:'remo',reps:1}])});
test('no es mejora: la primera vez, bajar peso, hacer más series ni caminar más metros',()=>{const m=g('mejoras'),h=[S(0,[...L('jalon',40,10,10),...L('inclinado',10,8,8),...L('carry',16,25,25)])];
 igual(m(h,[...L('curl',8,15,15),...L('jalon',35,12,12),...L('inclinado',10,8,8,8),...L('carry',16,30,30)]),[]);igual(m([],L('jalon',40,10)),[])});
test('las escaleras de brazos solo se comparan con otras escaleras',()=>{const m=g('mejoras'),esc=r=>[{e:'curl',s:0,kg:8,reps:r,rir:null,esc:1}];igual(m([S(1,esc(18)),S(2,L('curl',8,10,10))],esc(25)),[{e:'curl',reps:7}])});
test('récord de kilos: solo contra el mejor de ese mismo día, sin contar los de 25 min',()=>{const r=g('recordKilos'),h=[S(0,L('jalon',40,10,10)),S(0,L('jalon',40,8)),S(1,L('jalon',60,10,10))];
 igual(r(h,{d:0,log:{a:L('jalon',45,10)[0],b:L('jalon',45,10)[0]}}),100);igual(r(h,{d:0,log:{a:L('jalon',40,10)[0]}}),0);igual(r(h,{d:2,log:{a:L('jalon',40,10)[0]}}),0);
 igual(r([S(0,L('jalon',40,1),{corta:true})],{d:0,log:{a:L('jalon',40,10)[0]}}),0);igual(r(h,{d:0,corta:true,log:{a:L('jalon',99,10)[0]}}),0)});
test('hitos de sesiones: siempre hay uno cerca y se sabe cuándo se alcanza',()=>{const h=g('hito');igual(h(1),{antes:0,meta:1});igual(h(2),{antes:1,meta:3});igual(h(3),{antes:1,meta:3});igual(h(4),{antes:3,meta:5});igual(h(26),{antes:25,meta:30});igual(h(51),{antes:50,meta:60});igual(h(120),{antes:110,meta:120});
 for(let n=1;n<400;n++){const{antes,meta}=h(n);assert(antes<n&&n<=meta&&meta-antes<=10,'sesión '+n)}});
