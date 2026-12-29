// Comprueba los movimientos fotograma a fotograma, sin pantalla: huesos que llegan, articulaciones dentro de lo humano,
// pies y espalda que no se cuelan por el suelo, sin saltos entre fotogramas y sin que el bucle dé un tirón al repetirse.
const {test}=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm'),R=__dirname+'/../';
// Son las mismas posturas con las que se calculan los vídeos de figuras/
const c=require('../figura3d/posturas.js').carga();vm.runInContext(fs.readFileSync(R+'datos.js','utf8'),c);
const g=n=>vm.runInContext(n,c),MOV=g('MOV'),escena=g('escena'),ciclo=g('ciclo'),H=g('H'),mv=g('mv'),largo=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const ang=(a,b,d)=>{const u=a.map((x,i)=>x-b[i]),v=d.map((x,i)=>x-b[i]);return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/Math.hypot(...u)/Math.hypot(...v))))*180/Math.PI};
const cuadros=(id,n=90)=>Array.from({length:n},(_,i)=>escena(id,ciclo(id)*i/n).c);
test('cada ejercicio, calentamiento y cardio de la rutina tiene su movimiento',()=>{for(const x of[...Object.values(g('EX')),...g('PREP')])assert(MOV[x.g],x.g);for(const k of['cuesta','correr','andar'])assert(MOV[k],k)});
for(const id of Object.keys(MOV))test('movimiento: '+id,()=>{const F=cuadros(id),n=F.length,dt=ciclo(id)/n;let rec=0;
 F.forEach((q,i)=>{const sig=F[(i+1)%n];assert.equal(q.aviso.length,0,`${id} ${i}: no llega ${q.aviso[0]}`);
  for(const l of'ID'){const h=H[l],codo=ang(q.p[h.brazo],q.p[h.ante],q.p[h.mano]),rod=ang(q.p[h.muslo],q.p[h.tibia],q.p[h.pie]);assert(codo>28,`${id} ${i}: codo ${codo|0}°`);assert(rod>40,`${id} ${i}: rodilla ${rod|0}°`);
   // giro del antebrazo: una muñeca no da más de sí
   assert(Math.abs(q.torsion[l])<1.75,`${id} ${i} ${l}: antebrazo girado ${(q.torsion[l]*57|0)}°`);
   const sue=[[0,-.094,.19],[0,-.094,-.06]].map(v=>q.p[h.pie][1]+mv(q.R[h.pie],v)[1]);assert(Math.min(...sue)>-.03,`${id} ${i}: pie bajo el suelo ${Math.min(...sue)}`)}
  for(let b=0;b<25;b++){const v=largo(q.p[b],sig.p[b])/dt;rec=Math.max(rec,v);assert(v<(id==='correr'?7:4),`${id} ${i}: salto del hueso ${b}, ${v.toFixed(1)} m/s`)}});
 assert(rec>.05,id+' no se mueve')});
test('en la cinta, el pie apoyado va a la velocidad de la banda',()=>{for(const[id,v]of[['andar',.79/1.15],['cuesta',.79/.98],['correr',1.95]]){const T=ciclo(id);for(let f=id==='correr'?.06:.1;f<(id==='correr'?.18:.42);f+=.04){const z=t=>escena(id,t).c.p[H.I.pie][2],r=-(z(T*f+.01)-z(T*f-.01))/.02;assert(Math.abs(r-v)<.3*v,`${id} ${f.toFixed(2)}: pie ${r.toFixed(2)}, banda ${v.toFixed(2)}`)}}});
