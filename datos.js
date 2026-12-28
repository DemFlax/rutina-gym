// La rutina de Dan. Los textos (n, cue, alt.t) son literales de rutina.txt: comprobar.js falla si uno no está allí.
const EX={
 goblet:{n:'Sentadilla goblet a banco',sh:'Sentadilla',g:'goblet',w:'db1'},
 remo:{n:'Remo con mancuernas y pecho apoyado',sh:'Remo',g:'remo',w:'db2'},
 inclinado:{n:'Press inclinado con mancuernas',sh:'Press inclinado',g:'inclinado',w:'db2'},
 rumano:{n:'Peso muerto rumano con mancuernas',sh:'Peso muerto',g:'rumano',w:'db2'},
 jalon:{n:'Jalón al pecho en polea',sh:'Jalón',g:'jalon',w:'polea'},
 laterales:{n:'Elevaciones laterales con mancuernas',sh:'Elevaciones',g:'laterales',w:'db2'},
 pallof:{n:'Pallof press en polea',sh:'Pallof',g:'pallof',w:'polea'},
 levantarse:{n:'Levantarse rápido del banco',sh:'Levantarse',g:'levantarse'},
 pull:{n:'Pull-through con cuerda en polea baja',sh:'Pull-through',g:'pull',w:'polea'},
 stepup:{n:'Step-up bajo en plataforma',sh:'Step-up',g:'stepup',w:'db2',libre:1},
 plano:{n:'Press plano con mancuernas',sh:'Press plano',g:'plano',w:'db2'},
 remoPolea:{n:'Remo sentado en polea baja',sh:'Remo sentado',g:'remoPolea',w:'polea'},
 curl:{n:'Curl martillo con mancuernas',sh:'Curl',g:'curl',w:'db2'},
 triceps:{n:'Tríceps con cuerda en polea alta',sh:'Tríceps',g:'triceps',w:'polea'},
 carry:{n:'Suitcase carry',sh:'Suitcase carry',g:'carry',w:'db1'},
 multipower:{n:'Sentadilla a banco en multipower',sh:'Sentadilla',g:'multipower',w:'barra'},
 deadbug:{n:'Dead bug',sh:'Dead bug',g:'deadbug'},
 puente:{n:'Puente de glúteo a una pierna',sh:'Puente',g:'puente'},
 extension:{n:'Extensión con mancuerna',sh:'Extensión',g:'extension',w:'db1'}};
const PREP=[
 {n:'Elíptica suave o cinta andando',d:'2 min',g:'eliptica'},
 {n:'Wall slides',d:'8 reps',g:'pared',cue:'de frente a la pared con antebrazos apoyados'},
 {n:'Bisagra de cadera sin peso',d:'10 reps',g:'bisagra'},
 {n:'Knee to wall',d:'8 por lado',g:'tobillo',cue:'pie plano y rodilla hacia la pared sin despegar el talón'}];
const JAL={e:'jalon',s:2,r:[8,12],cue:'Agarre neutro, hacia el pecho alto, sin balancearse.'},LAT={e:'laterales',s:2,r:[12,18],cue:'Sin impulso, hasta la altura del hombro.'};
const REMO={e:'remo',s:2,r:[8,12],cue:'Banco a 30–45°, agarre neutro, ambas mancuernas a la vez.'};
const POT={k:'pot',n:'Potencia',rest:[30,45],x:[{e:'levantarse',s:2,r:[5,5],cue:'Sin salto; subir rápido, bajar controlado.'}]};
const TARDE=[{t:'Jalón ocupado → cambiar el orden de las superseries.',tarde:1}];
const CINTA='Cinta ocupada → elíptica con los mismos tiempos, manos en el apoyo fijo.',TRI=[{t:'Tríceps ocupado → extensión con mancuerna, solo si el hombro no molesta.',e:'extension'}];
const TERCERA='La 3ª serie de press se hace sola al acabar la superserie, tras descansar 75–90 s.',CUESTA='Si hace tiempo que no corres, empieza andando rápido en cuesta.';
const DAYS=[
{l:'A',n:'Fuerza + intervalos de resistencia',mat:'mancuernas, banco, polea y cinta',dur:'60–70 min',b:[
 {k:'prep',n:'Preparación'},POT,
 {k:'ss',n:'Superserie 1',rest:[75,90],x:[{e:'goblet',s:2,r:[6,10],cue:'Mancuerna frente al pecho. Tocar el banco suave, sin dejarse caer. Talones sobre un disco: opcional.'},REMO]},
 {k:'ss',n:'Superserie 2',rest:[75,90],nota:TERCERA,x:[{e:'inclinado',s:3,r:[6,10],cue:'Banco a 20–30°, agarre neutro, bajada controlada.'},{e:'rumano',s:2,r:[8,12],cue:'Cadera atrás, pesas pegadas a las piernas. Parar al notar los isquios, espalda neutra.'}]},
 {k:'ss',n:'Superserie 3',rest:[75,90],x:[{...JAL,alt:TARDE},LAT]},
 {k:'core',n:'Core',rest:[45,60],x:[{e:'pallof',s:2,r:[10,10],lado:1,cue:'Polea a la altura del pecho; extender y pausar sin girarse.',alt:[{t:'Polea ocupada para el Pallof → dead bug, 2 × 8 por lado.',e:'deadbug',r:[8,8]}]}]},
 {k:'int',n:'Intervalos en cinta',ron:6,max:8,min:3,on:60,off:60,fuerte:'Trote fuerte',empieza:CUESTA,inc:'Inclinación 1 %.',cue:'Esfuerzo 8/10: puedes decir 2–3 palabras. Nunca a tope.',alt:CINTA}]},
{l:'B',n:'Fuerza + brazos + cuestas',mat:'polea, mancuernas, banco, plataforma baja y cinta',dur:'55–65 min',b:[
 {k:'prep',n:'Preparación'},
 {k:'ss',n:'Superserie 1',rest:[75,90],nota:'Si comparten estación, cambiar la altura de la polea sin alargar el descanso.',x:[{e:'pull',s:2,r:[10,15],cue:'De espaldas a la polea, cadera atrás. Apretar glúteos 1 s arriba, sin arquear la lumbar.',alt:[{t:'Pull-through ocupado → puente de glúteo a una pierna, 2 × 10–15 por lado.',e:'puente',lado:1}]},JAL]},
 {k:'ss',n:'Superserie 2',rest:[75,90],x:[{e:'stepup',s:2,r:[8,8],lado:1,cue:'Pie completo apoyado, sin impulsarse con la pierna de atrás.'},{e:'plano',s:2,r:[8,12],cue:'Agarre neutro o semineutro, bajada controlada.'}]},
 {k:'ss',n:'Superserie 3',rest:[75,90],x:[{e:'remoPolea',s:2,r:[8,12],cue:'Torso estable, sin echar la espalda atrás.',alt:[{t:'Remo en polea ocupado → remo con mancuernas y pecho apoyado.',e:'remo'}]},LAT]},
 {k:'lad',n:'Brazos: método 3/7',x:[{e:'curl',cue:'Codos pegados, sin balanceo.'},{e:'triceps',cue:'Codos fijos, extender del todo.',alt:TRI}]},
 {k:'core',n:'Estabilidad y agarre',rest:[45,60],x:[{e:'carry',s:2,r:[25,30],u:'m',lado:1,cue:'Una mancuerna, caminar erguido, sin inclinarse hacia el peso.'}]},
 {k:'int',n:'Cuestas cortas en cinta',ron:8,max:10,min:4,on:20,off:70,cuesta:1,fuerte:'Fuerte en cuesta',empieza:CUESTA,inc:'Inclinación 6–8 %.',cue:'Esfuerzo 8/10: fuerte, sin esprintar.',extra:'Contar los 20 s con la cinta ya rápida. No saltar a los lados en marcha.',alt:CINTA}]},
{l:'C',n:'Fuerza + cardio suave',mat:'multipower, mancuernas, banco, polea y cinta o elíptica',dur:'65–75 min',b:[
 {k:'prep',n:'Preparación'},POT,
 {k:'ss',n:'Superserie 1',rest:[75,90],x:[{e:'multipower',s:2,r:[8,12],cue:'Pies algo adelantados respecto a la barra. Tocar el banco sin sentarse, abdomen activo.',alt:[{t:'Multipower ocupado → sentadilla goblet a banco.',e:'goblet'}]},REMO]},
 {k:'ss',n:'Superserie 2',rest:[75,90],nota:TERCERA,x:[{e:'pull',s:2,r:[10,15],cue:'Apretar glúteos 1 s arriba, sin arquear la lumbar.',alt:[{t:'Pull-through ocupado → peso muerto rumano con mancuernas.',e:'rumano'}]},{e:'inclinado',s:3,r:[8,12],cue:'Banco a 20–30°, agarre neutro, bajada controlada.'}]},
 {k:'ss',n:'Superserie 3',rest:[75,90],x:[{...JAL,alt:TARDE},LAT]},
 {k:'arm',n:'Brazos',rest:[45,60],x:[{e:'curl',s:2,r:[10,15],cue:'Codos pegados, sin balanceo.'},{e:'triceps',s:2,r:[10,15],cue:'Codos fijos, extender del todo.',alt:TRI}]},
 {k:'core',n:'Core',rest:[45,60],x:[{e:'deadbug',s:2,r:[8,8],lado:1,cue:'Exhalar al extender, 2 s por repetición, lumbar pegada al suelo.'}]},
 {k:'cont',n:'Cardio suave: cinta o elíptica',ok:900,max:1200,min:600,cue:'Ritmo cómodo y continuo, esfuerzo 4–5/10: puedes hablar en frases.',extra:'Hoy toca recuperar: sin intervalos.',alt:'Cinta ocupada → elíptica, y al revés.'}]}];
const DOLOR=['0–2/10: seguir.','3/10: bajar carga o recorrido.','Más de 3/10: parar ese ejercicio.'];
