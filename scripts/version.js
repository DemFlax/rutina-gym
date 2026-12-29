// Versiones que no se cargaban solas con un entreno abierto: al llegar esta, se recarga su página desde aquí.
const SIN_RECARGA=['rutina-gym-e476c71b5418','rutina-gym-1632dc2fee5d','rutina-gym-4b4b62d0017f'];
// Escribe figuras/lista.js (huella y hueco de cada vídeo) y sw.js con la lista de archivos y una huella de su contenido: si algo cambia, el móvil lo descarga entero.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'..');
const lista=()=>['index.html','estilos.css','app.js','datos.js','sesion.js','figuras/lista.js','figuras.js','rutina.txt','app.webmanifest',...fs.readdirSync(R).filter(f=>/^icono-.*png$/.test(f)),...fs.readdirSync(R+'/fuentes').filter(f=>/woff2$/.test(f)).map(f=>'fuentes/'+f),...fs.readdirSync(R+'/figuras').filter(f=>/webp$/.test(f)).map(f=>'figuras/'+f)];
// Los vídeos no van en sw.js: figuras.js los guarda aparte, y así una versión nueva solo descarga los que cambian.
const figuras=()=>{const c=JSON.parse(fs.readFileSync(R+'/figuras/cajas.json','utf8')),o=Object.keys(c).sort().map(id=>` ${id}:{v:'${crypto.createHash('sha256').update(fs.readFileSync(`${R}/figuras/${id}.mp4`)).digest('hex').slice(0,10)}',c:${JSON.stringify(c[id])}}`);return`// Generado por scripts/version.js. v: huella del vídeo; c: hueco que ocupa la figura en él (izquierda, arriba, derecha, abajo).\nconst FIGURAS={\n${o.join(',\n')}};\n`};
const huella=()=>{const h=crypto.createHash('sha256');for(const f of lista())h.update(f).update(fs.readFileSync(path.join(R,f)));return h.digest('hex').slice(0,12)};
module.exports={lista,huella};
if(require.main===module){fs.writeFileSync(R+'/figuras/lista.js',figuras());fs.writeFileSync(R+'/sw.js',`// Generado por scripts/version.js. Guarda la app entera para que funcione sin cobertura.
const V='rutina-gym-${huella()}',A=${JSON.stringify(['./',...lista()])},SIN_RECARGA=${JSON.stringify(SIN_RECARGA)};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rutina-gym-')&&x!==V).map(x=>caches.delete(x))).then(()=>self.clients.claim()).then(()=>{
 // sin esperarla: la página nueva no llega hasta que esto termina
 if(k.some(x=>SIN_RECARGA.includes(x)))self.clients.matchAll({type:'window'}).then(c=>c.forEach(x=>x.navigate(x.url).catch(()=>{})))}))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method==='GET'&&u.origin===location.origin&&!u.pathname.endsWith('.mp4'))e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`)}
