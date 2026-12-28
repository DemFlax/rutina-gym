// Copia de la app en una página con la letra más grande, como la muestra un iPhone con el texto ampliado: node scripts/letra-grande.js <entrada.html> <salida.html> <escala>
const fs=require('fs'),[,,a,b,k]=process.argv;
fs.writeFileSync(b,fs.readFileSync(a,'utf8').replace(/<style>[^]*?<\/style>/,s=>s.replace(/font-size:([^;}]+)/g,`font-size:calc(($1)*${k})`).replace(/(font:[^;}]*?)(\d+(?:\.\d+)?)px/g,(_,p,n)=>p+(n*k).toFixed(2)+'px')));
