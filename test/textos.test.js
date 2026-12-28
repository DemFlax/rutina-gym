const {test}=require('node:test'),{execFileSync}=require('node:child_process');
test('los textos y dosis de datos.js son los de rutina.txt',()=>{execFileSync(process.execPath,[__dirname+'/comprobar.js'])});
// Lo que pidió Dan el 28/12/2026: una rutina única, sin fases, y estas líneas en las fichas.
const assert=require('node:assert'),fs=require('fs'),R=__dirname+'/../',T=fs.readFileSync(R+'rutina.txt','utf8');
const ficha=l=>T.split(`##### DÍA ${l} #####`)[1].split('#####')[0],tiene=(l,...x)=>x.forEach(t=>assert(ficha(l).includes(t),`Día ${l}: ${t}`));
test('no queda rastro de las fases ni de sus fechas',()=>{for(const f of['rutina.txt','datos.js','sesion.js','app.js','index.html','README.md'])assert.doesNotMatch(fs.readFileSync(R+f,'utf8'),/\bfases?\b|semanas? \d|de enero|2027-01-04|sin molestias de hombro/i,f)});
const TERCERA='La 3ª serie de press se hace sola al acabar la superserie, tras descansar 75–90 s.',LAT='- Elevaciones laterales con mancuernas: 2 × 12–18. Sin impulso, hasta la altura del hombro.\n',CUESTA='- Si hace tiempo que no corres, empieza andando rápido en cuesta.\n';
test('ficha del día A',()=>tiene('A','Duración: 60–70 min.\n','- Press inclinado con mancuernas: 3 × 6–10. ',TERCERA,LAT,CUESTA,'- Progresión: +1 ronda por semana, hasta 8. Luego, más velocidad.\n'));
test('ficha del día B',()=>tiene('B','Duración: 55–65 min.\n',CUESTA,'- Progresión: +1 ronda por semana, hasta 10. Luego, más velocidad.\n'));
test('ficha del día C',()=>tiene('C','Duración: 65–75 min.\n','- Press inclinado con mancuernas: 3 × 8–12. ',TERCERA,LAT,'BRAZOS, en superserie, descanso 45–60 s\n- Curl martillo con mancuernas: 2 × 10–15. Codos pegados, sin balanceo.\n- Tríceps con cuerda en polea alta: 2 × 10–15. Codos fijos, extender del todo.\n'));
