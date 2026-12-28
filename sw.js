// Generado por scripts/version.js. Guarda la app entera para que funcione sin cobertura.
const V='rutina-gym-6101eae4175e',A=["./","index.html","estilos.css","app.js","datos.js","sesion.js","modelo.js","cuerpo.js","motor.js","movimientos.js","rutina.txt","app.webmanifest","icono-180.png","icono-192.png","icono-512.png","fuentes/barlow-500.woff2","fuentes/barlow-600.woff2","fuentes/barlow-condensed-700.woff2"],SIN_RECARGA=["rutina-gym-e476c71b5418","rutina-gym-1632dc2fee5d","rutina-gym-4b4b62d0017f"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rutina-gym-')&&x!==V).map(x=>caches.delete(x))).then(()=>self.clients.claim()).then(()=>{
 // sin esperarla: la página nueva no llega hasta que esto termina
 if(k.some(x=>SIN_RECARGA.includes(x)))self.clients.matchAll({type:'window'}).then(c=>c.forEach(x=>x.navigate(x.url).catch(()=>{})))}))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
