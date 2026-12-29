// Junta la app en un solo archivo HTML (letra, programas, figuras y texto de la rutina dentro): node scripts/una-pagina.js <salida.html>
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),lee=f=>fs.readFileSync(path.join(R,f),'utf8');
const css=lee('estilos.css').replace(/url\((fuentes\/[^)]+)\)/g,(_,f)=>`url(data:font/woff2;base64,${fs.readFileSync(path.join(R,f)).toString('base64')})`);
const cambia=(h,a,b)=>{if(!h.includes(a))throw new Error('index.html ya no contiene: '+a);return h.replace(a,()=>b)};
let h=cambia(lee('index.html'),'<link rel="stylesheet" href="estilos.css">',`<style>${css}</style>`);
h=cambia(h,'<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icono-180.png"><link rel="icon" href="icono-180.png">\n','');
h=cambia(h,'<script src="datos.js">',`<script type="text/plain" id="rutina">${lee('rutina.txt')}</script>\n<script src="datos.js">`);
// Los vídeos y sus primeros cuadros, dentro: figuras.js los busca aquí antes que en la red
const b64=f=>fs.readFileSync(path.join(R,f)).toString('base64');
h=cambia(h,'<script src="figuras/lista.js">',Object.keys(JSON.parse(lee('figuras/cajas.json'))).map(id=>`<script type="text/plain" id="foto-${id}">data:image/webp;base64,${b64(`figuras/${id}.webp`)}</script>\n<script type="text/plain" id="fig-${id}">${b64(`figuras/${id}.mp4`)}</script>\n`).join('')+'<script src="figuras/lista.js">');
h=h.replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>{const s=lee(f);if(/<\/script/i.test(s))throw new Error(f+' contiene </script');return`<script>\n${s}</script>\n`});
if(/(src|href)="(?!https?:|#|data:|\$)[^"]*\.(js|css|png|webmanifest)"/.test(h))throw new Error('queda algún archivo suelto');
fs.writeFileSync(process.argv[2],h);
