// Dibuja el cuerpo y el material en 3D con WebGL2, sin librerías. Un solo lienzo oculto sirve a todas las figuras
// de la pantalla: cada una se pinta ahí y se copia a su propio <canvas>, que así se mueve con la página al deslizar.
const Motor=(()=>{
 const hoja=document.createElement('canvas');let gl,cuerpo,progC,progP,progS,sombra,fbo,mallas,listo=false;
 const TAM=1024,COMUN=`#version 300 es
precision highp float;precision highp sampler2DShadow;`;
 const LUZ=`
uniform sampler2DShadow uMapa;uniform vec3 uLuz,uOjo;uniform float uClaro;in vec3 vP,vN;in vec4 vS;out vec4 o;
float sombra(float nl){vec3 s=vS.xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;s.z-=.0012+.0035*(1.-nl);float a=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture(uMapa,vec3(s.xy+vec2(i,j)*1.35/${TAM}.,s.z));return a/9.;}
vec3 ilumina(vec3 c,float ao,float br,float borde){vec3 n=normalize(vN),v=normalize(uOjo-vP),h=normalize(uLuz+v);if(dot(n,v)<0.)n=-n;float nl=dot(n,uLuz),s=sombra(max(nl,0.));
 float d=max(nl,0.)*s,cielo=.5+.5*n.y;vec3 amb=mix(vec3(.17,.18,.22),vec3(.50,.52,.56),cielo)*ao;
 float rel=max(dot(n,normalize(vec3(-uLuz.x,.25,uLuz.z*.6))),0.)*.16*ao;
 vec3 r=c*(amb+rel+vec3(.98,.95,.90)*d*mix(.75,1.,ao));r+=br*pow(max(dot(n,h),0.),38.)*s*.5;r+=borde*pow(1.-max(dot(n,v),0.),3.2)*cielo*ao;return pow(clamp(r,0.,1.),vec3(1./2.2));}`;
 const VC=(s)=>`${COMUN}
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in uvec4 aJ;layout(location=3)in vec4 aW;layout(location=4)in vec4 aM;
uniform mat4 uVP,uSP,uB[25];uniform vec3 uLo,uTa;out vec3 vP,vN;out vec4 vM,vS;out vec3 vR;
void main(){vec3 q=uLo+aP*uTa;vR=q;mat4 m=uB[aJ.x]*aW.x+uB[aJ.y]*aW.y+uB[aJ.z]*aW.z+uB[aJ.w]*aW.w;vec4 p=m*vec4(q,1.);vP=p.xyz;vN=mat3(m)*aN;vM=aM;vS=uSP*p;gl_Position=${s?'uSP':'uVP'}*p;}`;
 const FC=`${COMUN}${LUZ}
uniform vec3 uCol[5],uMus;in vec4 vM;in vec3 vR;
// La prenda, medida sobre el cuerpo en reposo (m): positivo dentro. El amarillo es solo del músculo: donde trabaja, se ve el músculo y no la tela.
float prenda(vec3 r){float x=abs(r.x),d=clamp((x-.022)/.13,0.,1.2),leg=mix(.835+.115*pow(d,.62),.80+.15*pow(d,.9),smoothstep(-.05,.06,r.z));return x>.24?-1.:min(.985+.1*x-r.y,r.y-leg);}
float centro(vec3 r){return .022+.25*max(0.,r.y-.93)-abs(r.x);}
void main(){int k=int(vM.x*255.+.5);if(k<2)k=0;vec3 c=uCol[k];if(k==0)c=mix(c,uCol[1],smoothstep(.2,.85,vM.w)*.93);float ao=mix(.34,1.,vM.z);if(k==0){float t=smoothstep(-.0015,.0015,prenda(vR));c=mix(c,uCol[2],t);c=mix(c,uMus,smoothstep(.36,.6,vM.y)*(1.-t*smoothstep(-.0015,.0015,centro(vR))));}o=vec4(ilumina(c,ao,k==0?.28*(1.-vM.w):.08,k==0?.16:.10),1.);}`;
 const VP=(s)=>`${COMUN}
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP,uSP,uM;uniform vec3 uE;out vec3 vP,vN;out vec4 vS;out vec2 vUV;
void main(){vec4 p=uM*vec4(aP*uE,1.);vP=p.xyz;vN=mat3(uM)*(aN/max(uE,vec3(1e-4)));vS=uSP*p;vUV=aP.xz;gl_Position=${s?'uSP':'uVP'}*p;}`;
 const FP=`${COMUN}${LUZ}
uniform vec3 uC;uniform float uSuelo,uBr;in vec2 vUV;
void main(){if(uSuelo>.5){float s=1.-sombra(1.),r=length(vUV)*2.;float f=1.-smoothstep(.45,1.,r);o=vec4(vec3(1.)*.10*f*(1.-s),.10*f+s*.42*f);return;}o=vec4(ilumina(uC,1.,uBr,.06),1.);}`;
 const FS=`${COMUN}
void main(){}`;
 const comp=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}};
 const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));

 // ---- mallas del material: se crean una vez y se reutilizan
 const malla=(P,N,I)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);[P,N].forEach((a,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,n:I.length}};
 const cajaR=(w,h,d,r)=>{r=Math.min(r,w/2,h/2,d/2)*.999;const P=[],N=[],I=[],K=4,e=[w/2-r,h/2-r,d/2-r];
  for(let c=0;c<6;c++){const a=c>>1,s=c&1?1:-1,u=(a+1)%3,v=(a+2)%3,b=P.length/3,g=[];for(let i=0;i<=K/2;i++)g.push([-1,Math.tan((i/(K/2)-1)*Math.PI/4)]);for(let i=0;i<=K/2;i++)g.push([1,Math.tan(i/(K/2)*Math.PI/4)]);const L=g.length;
   for(const[su,tu]of g)for(const[sv,tv]of g){const n=[0,0,0];n[a]=s;n[u]=tu;n[v]=tv;const q=unit(n),p=[0,0,0];p[a]=s*e[a]+q[a]*r;p[u]=su*e[u]+q[u]*r;p[v]=sv*e[v]+q[v]*r;P.push(...p);N.push(...q)}
   for(let i=0;i<L-1;i++)for(let j=0;j<L-1;j++){const x=b+i*L+j,t=[x,x+L,x+1,x+1,x+L,x+L+1];I.push(...(s>0?t:[t[0],t[2],t[1],t[3],t[5],t[4]]))}}
  return malla(P,N,I)};
 // cilindro de radio 1 y largo 1 en el eje y, con el canto matado
 const cilindro=()=>{const P=[],N=[],I=[],S=28,F=[[-.5,.0,0,-1],[-.5,.93,0,-1],[-.485,1,.7,-.7],[-.485,1,1,0],[.485,1,1,0],[.485,1,.7,.7],[.5,.93,0,1],[.5,0,0,1]];for(const[y,r,nr,ny]of F)for(let i=0;i<=S;i++){const a=i/S*2*Math.PI;P.push(Math.cos(a)*r,y,Math.sin(a)*r);N.push(Math.cos(a)*nr,ny,Math.sin(a)*nr)}
  for(let f=0;f<F.length-1;f++)for(let i=0;i<S;i++){const x=f*(S+1)+i;I.push(x,x+S+1,x+1,x+1,x+S+1,x+S+2)}return malla(P,N,I)};
 const esfera=()=>{const P=[],I=[],S=20,T=12;for(let j=0;j<=T;j++)for(let i=0;i<=S;i++){const a=i/S*2*Math.PI,b=j/T*Math.PI;P.push(Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b))}for(let j=0;j<T;j++)for(let i=0;i<S;i++){const x=j*(S+1)+i;I.push(x,x+1,x+S+1,x+1,x+S+2,x+S+1)}return malla(P,P,I)};
 const suelo=()=>malla([-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5],[0,1,0,0,1,0,0,1,0,0,1,0],[0,2,1,0,3,2]);

 function arranca(){gl=hoja.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});if(!gl)return false;cajas.clear();
  const M=MODELO,b=Uint8Array.from(atob(M.b64),c=>c.charCodeAt(0)),n=M.nv;let of=0;const corta=l=>{const x=b.slice(of,of+l);of+=l;return x};
  const pos=corta(n*6),nor=corta(n*3),jo=corta(n*4),we=corta(n*4),ma=corta(n),oc=corta(n),idx=corta(M.ni*2);
  const v=gl.createVertexArray();gl.bindVertexArray(v);const pon=(i,d,t,tipo,norm,ent)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);ent?gl.vertexAttribIPointer(i,t,tipo,0,0):gl.vertexAttribPointer(i,t,tipo,norm,0,0)};
  pon(0,pos,3,gl.UNSIGNED_SHORT,true);pon(1,nor,3,gl.BYTE,true);pon(2,jo,4,gl.UNSIGNED_BYTE,false,true);pon(3,we,4,gl.UNSIGNED_BYTE,true);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);
  // vecinos, para suavizar el borde del músculo marcado
  const I=new Uint16Array(idx.buffer),vec=Array.from({length:n},()=>new Set);for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const x=I[i+k],y=I[i+(k+1)%3];vec[x].add(y);vec[y].add(x)}
  cuerpo={v,n:M.ni,nv:n,ma,oc,vec:vec.map(s=>[...s]),mus:{}};
  progC=comp(VC(0),FC);progP=comp(VP(0),FP);progS={c:comp(VC(1),FS),p:comp(VP(1),FS)};
  sombra=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,sombra);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,TAM,TAM);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,x);
  fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sombra,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  mallas={cil:cilindro(),esf:esfera(),suelo:suelo()};listo=true;return true}
 hoja.addEventListener('webglcontextlost',e=>{e.preventDefault();listo=false});hoja.addEventListener('webglcontextrestored',()=>{try{arranca()}catch{}});

 // Atributo por vértice [material, músculo marcado, oclusión] para una lista de grupos musculares
 const musculos=lista=>{const k=lista.join();if(cuerpo.mus[k])return cuerpo.mus[k];const{ma,oc,vec,nv}=cuerpo;const difumina=(w,n)=>{while(n--){const q=w;w=q.map((x,i)=>{let s=0;for(const v of vec[i])s+=q[v];return vec[i].length?x*.4+.6*s/vec[i].length:x})}return w};
  const w=difumina(Float32Array.from(ma,g=>g>>4===0&&lista.includes(g&15)?1:0),5),pelo=cuerpo.pelo||=difumina(Float32Array.from(ma,g=>g>>4===1?1:0),6);
  const d=new Uint8Array(nv*4);for(let i=0;i<nv;i++)d.set([ma[i]>>4,Math.round(w[i]*255),oc[i],Math.round(pelo[i]*255)],i*4);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return cuerpo.mus[k]=b};

 const m4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
 const mira=(ojo,c)=>{const z=unit(resta(ojo,c)),x=unit(cruz([0,1,0],z)),y=cruz(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-punto(x,ojo),-punto(y,ojo),-punto(z,ojo),1]};
 const COL={piel:'#ece9e4',short:'#2b2e37',zapa:'#f4f4f2',suela:'#8f949f',pelo:'#2a2522',musculo:'#ffc400'},BLANCO=COL;
 const matriz=(p,R)=>[R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,p[0],p[1],p[2],1];
 const FOV=.38;
 // cámara: gira y sube alrededor de `c`; `dist` sale del encuadre
 const ojoDe=(cam)=>{const cy=Math.cos(cam.sube);return suma(cam.c,por([Math.sin(cam.gira)*cy,Math.sin(cam.sube),Math.cos(cam.gira)*cy],cam.dist))};
 const B=new Float32Array(25*16),ID=[1,0,0,0,1,0,0,0,1],cajas=new Map;
 function pinta(destino,esc,cam,col){if(!listo||gl.isContextLost())return false;const W=destino.width,Hh=destino.height;if(!W||!Hh)return false;
  if(hoja.width<W||hoja.height<Hh){hoja.width=Math.max(hoja.width,W);hoja.height=Math.max(hoja.height,Hh)}
  const ojo=ojoDe(cam),f=1/Math.tan(FOV/2),nr=.3,fr=14,P=[f*Hh/W,0,0,0,0,f,0,0,cam.dx||0,cam.dy||0,(fr+nr)/(nr-fr),-1,0,0,2*fr*nr/(nr-fr),0],VPm=m4(P,mira(ojo,cam.c));
  // luz principal: alta, a la izquierda de la cámara
  const la=cam.gira+(cam.luz??-.62),luz=unit([Math.sin(la)*.62,1.05,Math.cos(la)*.62]),q=1.75,cs=[cam.c[0],.8,cam.c[2]],SP=m4([1/q,0,0,0,0,1/q,0,0,0,0,-1/4,0,0,0,-1,1],mira(suma(cs,por(luz,4)),cs));
  esc.c.matrices(B);const cosas=esc.cosas.map(k=>{let m;if(k.t==='caja'){const id=k.e.map(x=>x.toFixed(3)).join()+k.r;if(!cajas.has(id))cajas.set(id,cajaR(...k.e,k.r));m=cajas.get(id)}else m=mallas[k.t];return{...k,m,M:matriz(k.p,k.R||ID),E:k.t==='caja'?[1,1,1]:k.e}});
  const mb=musculos(esc.musculos||[]);
  const dibCuerpo=pr=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.uB,false,B);gl.uniform3fv(pr.u.uLo,MODELO.lo);gl.uniform3fv(pr.u.uTa,resta(MODELO.hi,MODELO.lo));gl.uniformMatrix4fv(pr.u.uSP,false,SP);gl.bindVertexArray(cuerpo.v);gl.bindBuffer(gl.ARRAY_BUFFER,mb);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,0,0)};
  const dibCosas=(pr,s)=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.uSP,false,SP);for(const k of cosas){if(s&&k.sinSombra)continue;gl.uniformMatrix4fv(pr.u.uM,false,k.M);gl.uniform3fv(pr.u.uE,k.E);if(!s){gl.uniform3fv(pr.u.uC,lin(k.c));gl.uniform1f(pr.u.uBr,k.br??.15)}gl.bindVertexArray(k.m.v);gl.drawElements(gl.TRIANGLES,k.m.n,gl.UNSIGNED_SHORT,0)}};
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,TAM,TAM);gl.disable(gl.SCISSOR_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
  dibCuerpo(progS.c);gl.drawElements(gl.TRIANGLES,cuerpo.n,gl.UNSIGNED_SHORT,0);dibCosas(progS.p,1);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Hh);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,sombra);
  const c={...COL,...col};
  dibCuerpo(progC);const u=progC.u;gl.uniformMatrix4fv(u.uVP,false,VPm);gl.uniform3fv(u.uLuz,luz);gl.uniform3fv(u.uOjo,ojo);gl.uniform1i(u.uMapa,0);gl.uniform3fv(u.uCol,[...lin(c.piel),...lin(c.pelo),...lin(c.short),...lin(c.zapa),...lin(c.suela)]);gl.uniform3fv(u.uMus,lin(c.musculo));gl.drawElements(gl.TRIANGLES,cuerpo.n,gl.UNSIGNED_SHORT,0);
  gl.useProgram(progP.p);const w=progP.u;gl.uniformMatrix4fv(w.uVP,false,VPm);gl.uniform3fv(w.uLuz,luz);gl.uniform3fv(w.uOjo,ojo);gl.uniform1i(w.uMapa,0);gl.uniform1f(w.uSuelo,0);dibCosas(progP,0);
  gl.uniform1f(w.uSuelo,1);gl.uniformMatrix4fv(w.uM,false,matriz([cam.c[0],-.001,cam.c[2]],ID));gl.uniform3fv(w.uE,[3.6,1,3.6]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(mallas.suelo.v);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(null);
  const x=destino.getContext('2d');x.clearRect(0,0,W,Hh);x.drawImage(hoja,0,hoja.height-Hh,W,Hh,0,0,W,Hh);return true}
 return{lienzo:hoja,arranca,pinta,ojoDe,mira,FOV,get listo(){return listo}}})();
