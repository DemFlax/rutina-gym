// Las figuras: un vídeo corto en bucle por ejercicio (figuras/<id>.mp4), con el color en la mitad de arriba y la
// transparencia en la de abajo. Aquí se juntan las dos sobre el fondo de cada día. Mientras el vídeo no está (o no se
// puede reproducir) se ve su primer cuadro (figuras/<id>.webp). Los datos de cada una están en figuras/lista.js.
const Figuras=(()=>{
// ---- archivos: del guardado del móvil si están; si no, de la red, y se guardan
const CACHE='gym-figuras',direccion=id=>`figuras/${id}.mp4?v=${FIGURAS[id].v}`;
const almacen=async()=>{try{return await caches.open(CACHE)}catch{return null}};
// `lleno`: el móvil no deja guardar más; no se insiste hasta que se vuelva a abrir la app
let lleno=false;const enCurso={},pideRed=(id,c)=>enCurso[id]||=(async()=>{const r=await fetch(direccion(id),{signal:AbortSignal.timeout(6e4)});if(!r.ok)throw new Error(`${direccion(id)}: ${r.status}`);
 const b=await r.arrayBuffer();if(c)await c.put(direccion(id),new Response(b,{headers:{'content-type':'video/mp4'}})).catch(e=>{lleno=true;console.warn(e)});return b})().finally(()=>delete enCurso[id]);
const deTexto=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const archivos={},archivo=id=>archivos[id]||=(async()=>{const dentro=document.getElementById('fig-'+id);let b;
 if(dentro)b=deTexto(dentro.textContent);else{const c=await almacen(),r=await c?.match(direccion(id));b=r?await r.arrayBuffer():await pideRed(id,c)}
 return URL.createObjectURL(new Blob([b],{type:'video/mp4'}))})().catch(e=>{delete archivos[id];throw e});
// Prepara, uno detrás de otro, los que se van a ver
async function trae(ids){for(const id of new Set(ids)){foto(id);try{await archivo(id)}catch(e){console.warn(e)}}}
// Deja los 26 vídeos en el móvil para usarlos sin cobertura, y quita los de versiones anteriores. Si uno falla, sigue con los demás.
let guardando=false;
async function guardaTodas(){if(guardando||lleno)return;guardando=true;try{const c=await almacen();if(!c)return;const entera=id=>new URL(direccion(id),location.href).href,van=Object.keys(FIGURAS),hay=new Set((await c.keys()).map(q=>q.url));
  for(const id of van)if(!lleno&&!hay.has(entera(id)))try{await pideRed(id,c)}catch(e){console.warn('Figura por guardar:',e)}
  const valen=new Set(van.map(entera));for(const u of hay)if(!valen.has(u))await c.delete(u)}finally{guardando=false}}
// ---- primer cuadro de cada una
const fotos={},foto=id=>{if(!fotos[id]){const i=fotos[id]=new Image;i.src=document.getElementById('foto-'+id)?.textContent||`figuras/${id}.webp`}return fotos[id].naturalWidth?fotos[id]:null};

// ---- reproductores: ocho, que se reparten entre los ejercicios que se ven. Van en la página, casi invisibles, porque
// iOS deja de dar cuadros de un vídeo que no está en ella.
const MAX=8,lote=[];let reloj=0;
const caja=document.createElement('div');caja.setAttribute('aria-hidden','true');caja.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;overflow:hidden;pointer-events:none;z-index:-1';
for(let i=0;i<MAX;i++){const v=document.createElement('video'),q={v,id:null,uso:-1,espera:0,listo:false,suelto:false,tex:null,visto:-1};v.muted=v.loop=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.tabIndex=-1;v.disablePictureInPicture=true;v.style.cssText='position:absolute;width:2px;height:2px';
 v.addEventListener('loadeddata',()=>{if(v.src)q.listo=true});v.addEventListener('emptied',()=>q.listo=false);caja.append(v);lote.push(q)}
document.body.append(caja);
const anda=q=>{if(q.v.src&&q.v.paused)q.v.play().catch(()=>{})};
// Sin el load(), el reproductor seguiría dando cuadros del ejercicio anterior
const vacia=q=>{q.v.pause();q.v.removeAttribute('src');q.v.load();q.listo=false;q.visto=-1;q.espera=0};
// Con el ahorro de batería, iOS solo deja arrancar un vídeo durante un toque: el primero sirve para dar permiso a los ocho.
// Deslizar no es un toque: no da permiso, así que no se da por usado
const toque=()=>{const vale=navigator.userActivation?.isActive??true;for(const q of lote){if(vale&&!q.suelto){if(!q.v.src||q.uso<reloj-1)q.v.load();q.suelto=true}if(q.id&&q.uso>=reloj-1)anda(q)}};
addEventListener('touchend',toque,{passive:true});addEventListener('click',toque);
// Un vídeo que no se puede leer se pide otra vez; a la segunda, si hay red, también se borra el guardado. Tras cuatro fallos seguidos
// se queda la imagen cinco minutos. Los fallos con más de un minuto entre ellos no se suman: son cortes de iOS, no un vídeo malo.
const fallos={};
function falla(q,ahora){const id=q.id,f=fallos[id],n=f&&ahora-f.t<6e4?f.n+1:1;fallos[id]={n,t:ahora};console.warn(`Figura ${id}: ${q.v.error?.message||'no se lee'}`);archivos[id]?.then(u=>URL.revokeObjectURL(u)).catch(()=>{});delete archivos[id];if(n>1&&navigator.onLine)almacen().then(c=>c?.delete(direccion(id)));vacia(q);q.espera=ahora+(n<4?2000*n:3e5)}
function pide(id){let q=lote.find(x=>x.id===id);const ahora=performance.now();
 if(!q){q=lote.filter(x=>x.uso<reloj-1).sort((a,b)=>a.uso-b.uso)[0];if(!q)return null;vacia(q);q.id=id}
 q.uso=reloj;if(q.v.error)falla(q,ahora);
 if(!q.v.src){if(ahora>q.espera){q.espera=ahora+5000;archivo(id).then(u=>{if(q.id===id&&!q.v.src){q.v.src=u;q.espera=0;anda(q)}}).catch(e=>console.warn(e))}}
 else if(q.v.paused&&ahora>q.espera){q.espera=ahora+1000;anda(q)}
 return q}
const puede=q=>q.listo&&q.v.readyState>=2;
const num=q=>Math.floor(q.v.currentTime*30+.01);   // cuadro en el que va: 30 por segundo

// ---- unir color y transparencia
const VS=`#version 300 es
in vec2 p;out vec2 u;void main(){u=vec2(p.x,1.-p.y)*vec2(1.,.5);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;out vec4 o;void main(){float y=clamp(u.y,.001,.499);
float a=clamp((texture(t,vec2(u.x,y+.5),-.5).g-.012)/.976,0.,1.);o=vec4(min(texture(t,vec2(u.x,y),-.5).rgb,vec3(a)),a);}`;
let gl=null,lienzo,estreno=-1e9;
function prepara(){gl=lienzo.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});if(!gl)return;
 const pr=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(pr,h)}
 gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 for(const q of lote){q.visto=-1;q.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,q.tex);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}}
// iOS puede quitar el contexto al dejar la app en segundo plano y no devolverlo: entonces se estrena otro lienzo
function estrena(){estreno=performance.now();const l=lienzo=document.createElement('canvas');l.width=l.height=1;const arranca=()=>{if(l!==lienzo)return;try{prepara()}catch(e){gl=null;console.error(e)}};
 l.addEventListener('webglcontextlost',e=>{e.preventDefault();if(l===lienzo)gl=null});l.addEventListener('webglcontextrestored',arranca);arranca()}
estrena();
// El cuadro actual en un cuadrado de `l` píxeles, en la esquina de abajo a la izquierda del lienzo
function une(q,l){if(lienzo.width<l){lienzo.width=lienzo.height=l}gl.bindTexture(gl.TEXTURE_2D,q.tex);
 if(q.visto!==num(q)){q.visto=num(q);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,q.v);gl.generateMipmap(gl.TEXTURE_2D)}
 gl.viewport(0,0,l,l);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}

// ---- colocar: la figura (con su material) llena la zona derecha del hueco, `parte` de su ancho. Lo que la imagen
// corta por un borde (un cable, una torre) se lleva hasta el borde del hueco.
function coloca([x0,y0,x1,y1],W,H,parte,suelta){const corta=[x0<.015,y0<.015,x1>.985,y1>.985],Z=W*parte;let S=Math.min(Z*.97/(x1-x0),H*(corta[1]||corta[3]?1:.95)/(y1-y0));
 const x=corta[2]?W-S:W-Z/2-S*(x0+x1)/2,y=corta[1]&&!corta[3]?0:corta[3]?H-S:H/2-S*(y0+y1)/2;
 // y donde el borde de la imagen queda dentro del hueco, se funde sin tocar la figura.
 // Abajo, siempre, por la sombra; si la imagen corta algo ahí, solo cuando el hueco no acaba en un borde de verdad (`suelta`)
 const m=[x0,y0,1-x1,1-y1].map(v=>S*(v<.015?.05:Math.min(.09,v))),pie=Math.min(H,y+S);return{x,y,S,pie,funde:[x>.5?m[0]:0,y>.5?m[1]:0,x+S<W-.5?m[2]:0,corta[3]?(suelta||y+S<H-.5?m[3]:0):Math.max(0,Math.min(S*.09,pie-y-S*y1))]}}
const PARTE={dcha:.56,tercio:.36};
function pinta(cv,quieta){const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const id=cv.dataset.g,k=Math.min(devicePixelRatio||1,2.5),w=Math.round(W*k),h=Math.round(H*k),q=quieta||!gl?null:pide(id),video=q&&puede(q),img=video?null:foto(id);
 // si el vídeo se queda sin cuadro un momento, se deja lo último que se pintó
 if(!video&&(!img||q?.v.src&&cv.sello?.startsWith(`${id} ${w} ${h} v`)))return;
 const sello=`${id} ${w} ${h} ${video?'v'+num(q):'f'}`;if(cv.sello===sello)return;cv.sello=sello;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}const c=cv.getContext('2d'),{x,y,S,pie,funde}=coloca(FIGURAS[id].c,w,h,PARTE[cv.dataset.zona]||.96,!cv.dataset.zona);
 c.globalCompositeOperation='copy';if(video){const l=Math.min(1200,Math.round(S));une(q,l);c.drawImage(lienzo,0,lienzo.height-l,l,l,x,y,S,S)}else c.drawImage(img,x,y,S,S);
 c.globalCompositeOperation='destination-in';for(const[i,a,b]of[[0,[x,0],[x+funde[0],0]],[1,[0,y],[0,y+funde[1]]],[2,[x+S,0],[x+S-funde[2],0]],[3,[0,pie],[0,pie-funde[3]]]])if(funde[i]){const g=c.createLinearGradient(...a,...b);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,w,h)}}
// Un fotograma: las que se ven avanzan y las demás se paran
const cuadro=(canvas,quieta)=>{reloj++;if(!gl&&!quieta&&performance.now()-estreno>4000)estrena();for(const c of canvas)pinta(c,quieta);for(const q of lote)if(q.uso<reloj&&!q.v.paused){q.v.pause();q.espera=0}};
return{cuadro,coloca,guardaTodas,trae,lote}})();
