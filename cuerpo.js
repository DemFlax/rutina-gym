// El cuerpo: 25 huesos y cinemática inversa. Se le dice dónde van la cadera, las manos y los pies, y él dobla
// codos y rodillas con huesos de longitud fija. Metros, +y arriba, +z hacia donde mira. Las matrices son 3x3 por columnas.
const suma=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],resta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],por=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const punto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const largo=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>por(a,1/(largo(a)||1)),mezcla=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),lerp=(a,b,t)=>a+(b-a)*t;
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),suave=(x,a=0,b=1)=>{const t=lim((x-a)/(b-a));return t*t*(3-2*t)};
const mv=(m,v)=>[m[0]*v[0]+m[3]*v[1]+m[6]*v[2],m[1]*v[0]+m[4]*v[1]+m[7]*v[2],m[2]*v[0]+m[5]*v[1]+m[8]*v[2]];
const mm=(a,b)=>[...mv(a,b.slice(0,3)),...mv(a,b.slice(3,6)),...mv(a,b.slice(6,9))];
const tras=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
const giroEje=(e,a)=>{const c=Math.cos(a),s=Math.sin(a),t=1-c,[x,y,z]=e;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c]};
// [inclinación hacia delante, giro a su izquierda, caída lateral]
const giro=([x=0,y=0,z=0])=>mm(giroEje([0,1,0],y),mm(giroEje([1,0,0],x),giroEje([0,0,1],z)));
const perp=(v,d)=>unit(resta(v,por(d,punto(v,d))));
// Base ortonormal cuyo primer eje es d y cuyo segundo se acerca a h.
const base=(d,h)=>{const a=unit(d),b=perp(h,a);return[...a,...b,...cruz(a,b)]};
const entre=(m,a,b)=>mm(b,tras(a));
// Giro a medio camino entre dos matrices (basta para ángulos moderados).
const medio=(a,b,t)=>{const x=mezcla(a.slice(0,3),b.slice(0,3),t),y=mezcla(a.slice(3,6),b.slice(3,6),t),u=unit(x),v=perp(y,u);return[...u,...v,...cruz(u,v)]};

const H={pelvis:0,lumbar:1,pecho:2,cuello:3,cabeza:4,D:{clav:5,muslo:6,tibia:7,pie:8,brazo:9,ante:10,mano:11,dedos:12,puntas:13,pulgar:14},I:{clav:15,muslo:16,tibia:17,pie:18,brazo:19,ante:20,mano:21,dedos:22,puntas:23,pulgar:24}};
const R0=MODELO.huesos,SUELA=.022,TOBILLO=R0[18][1]+SUELA;
const BR=largo(resta(R0[20],R0[19])),ANT=largo(resta(R0[21],R0[20])),MUS=largo(resta(R0[17],R0[16])),TIB=largo(resta(R0[18],R0[17]));
// Marco de la mano en reposo: dedos, palma (hacia dónde mira) y pulgar.
const MANO={};for(const[l,s]of[['I',1],['D',-1]]){const h=H[l],f=unit(resta(R0[h.dedos],R0[h.mano])),g=unit(resta(R0[h.puntas],R0[h.dedos])),palma=perp(resta(g,f),f);MANO[l]={f,palma,pulgar:por(cruz(palma,f),s),s}}
const AGARRE=[.088,.034];

class Cuerpo{
 constructor(){this.R=Array(25);this.p=Array(25);this.aviso=[]}
 pon(i,R,padre){this.R[i]=R;if(padre!==undefined)this.p[i]=suma(this.p[padre],mv(this.R[padre],resta(R0[i],R0[padre])))}
 // cadera: posición del centro; giros absolutos [delante, giro, lateral]
 tronco({cadera,pelvis=[0],pecho=pelvis,cabeza=pecho}){const a=giro(pelvis),b=giro(pecho),c=giro(cabeza);
  this.p[0]=cadera;this.R[0]=a;this.pon(1,medio(a,b,.4),0);this.pon(2,b,1);this.pon(3,medio(b,c,.45),2);this.pon(4,c,3);
  for(const l of'ID'){this.pon(H[l].muslo,a,0);this.escapula(l,0,0)}return this}
 // punto o dirección en el marco del pecho
 dePecho(v){return mv(this.R[2],v)}
 // sube y adelanta el hombro (radianes)
 escapula(l,sube,adelanta){const s=l==='I'?1:-1,h=H[l];this.pon(h.clav,mm(this.R[2],mm(giroEje([0,0,1],s*sube),giroEje([0,1,0],-s*adelanta))),2);this.pon(h.brazo,this.R[2],h.clav);return this}
 hombro(l){return this.p[H[l].brazo]}
 // La escápula acompaña al brazo, como en una persona: sube con el brazo en alto y se adelanta al empujar.
 acompana(l,meta,extra=[0,0]){const s=l==='I'?1:-1,d=mv(tras(this.R[2]),unit(resta(meta,this.hombro(l))));this.escapula(l,lim((d[1]+.35)*.33,0,.42)+extra[0],lim(d[2]*.2-(s*d[0]<0?s*d[0]*.12:0),-.14,.24)+extra[1])}
 dosHuesos(a,b,c,meta,polo,l1,l2,quien){const A=this.p[a];let v=resta(meta,A),d=largo(v);const max=(l1+l2)*.9995;if(d>max){if(d-max>.002)this.aviso.push([quien,d-max]);v=por(v,max/d);d=max}
  const l=por(v,1/d),k=perp(polo,l),x=(d*d+l1*l1-l2*l2)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x)),M=suma(A,suma(por(l,x),por(k,y))),F=suma(A,v),bis=cruz(k,l);
  return{M,F,d1:unit(resta(M,A)),d2:unit(resta(F,M)),bis}}
 // agarre: centro de lo que coge; pulgar: hacia dónde apunta el lado del pulgar (el eje del mango); palma: hacia dónde mira
 mano(l,{agarre,muneca,pulgar,palma,codo,cierre=1,escapula}){const h=H[l],m=MANO[l],T=unit(pulgar),N=perp(palma,T),Fd=por(cruz(N,T),-m.s);
  const Rm=mm([...Fd,...N,...T],tras([...m.f,...m.palma,...m.pulgar]));
  const W=muneca||resta(agarre,suma(por(Fd,AGARRE[0]),por(N,AGARRE[1])));this.acompana(l,W,escapula);
  const S=this.dosHuesos(h.brazo,h.ante,h.mano,W,codo,BR,ANT,'brazo '+l);
  const d0=resta(R0[h.ante],R0[h.brazo]),f0=resta(R0[h.mano],R0[h.ante]),b0=cruz(d0,f0);
  this.R[h.brazo]=mm(base(S.d1,S.bis),tras(base(d0,b0)));this.p[h.ante]=S.M;
  let Ra=mm(base(S.d2,S.bis),tras(base(f0,b0)));const t0=perp(mv(Ra,m.pulgar),S.d2),t1=perp(mv(Rm,m.pulgar),S.d2),ang=Math.atan2(punto(cruz(t0,t1),S.d2),punto(t0,t1));this.torsion=this.torsion||{};this.torsion[l]=ang;
  this.R[h.ante]=mm(giroEje(S.d2,ang*.55),Ra);this.p[h.mano]=S.F;this.R[h.mano]=Rm;
  const eje=por(m.pulgar,-m.s),cd=(k)=>mm(Rm,giroEje(eje,k));this.pon(h.dedos,cd(1.15*cierre),h.mano);this.pon(h.puntas,cd(2.55*cierre),h.dedos);
  this.pon(h.pulgar,mm(Rm,giroEje(m.f,m.s*.75*cierre)),h.mano);return this}
 // brazo por ángulos: codo colocado respecto al hombro y flexión en el plano sagital del pecho
 pie(l,{x,z,y=0,punta=0,alza=0,rodilla,eje}){const h=H[l],s=l==='I'?1:-1,Rp=mm(giroEje([0,1,0],s*punta),giroEje([1,0,0],alza));
  // alza>0: despega el talón girando sobre la bola del pie; alza<0: apoya el talón y levanta la punta
  const piv=[0,-TOBILLO,alza>0?.125:-.04],t=suma([x,y+TOBILLO,z],mv(giroEje([0,1,0],s*punta),resta(piv,mv(giroEje([1,0,0],alza),piv))));
  return this.tobillo(l,t,Rp,rodilla||[s*Math.sin(punta),0,Math.cos(punta)])}
 tobillo(l,t,Rp,polo){const h=H[l],S=this.dosHuesos(h.muslo,h.tibia,h.pie,t,polo,MUS,TIB,'pierna '+l),d0=resta(R0[h.tibia],R0[h.muslo]),f0=resta(R0[h.pie],R0[h.tibia]),x=[1,0,0];
  this.R[h.muslo]=mm(base(S.d1,S.bis),tras(base(d0,x)));this.p[h.tibia]=S.M;this.R[h.tibia]=mm(base(S.d2,S.bis),tras(base(f0,x)));this.p[h.pie]=S.F;this.R[h.pie]=Rp;return this}
 // pierna por ángulos en el plano sagital: muslo (0 = en línea con el tronco, + hacia el pecho) y rodilla
 piernaFK(l,muslo,rodilla,abre=0,tob=0){const h=H[l],s=l==='I'?1:-1,Q=mm(this.R[0],giroEje([0,0,1],s*abre)),d1=mv(Q,[0,-Math.cos(muslo),Math.sin(muslo)]),q=muslo-rodilla,d2=mv(Q,[0,-Math.cos(q),Math.sin(q)]);
  const t=suma(suma(this.p[h.muslo],por(d1,MUS)),por(d2,TIB*.9999)),polo=mv(Q,[0,Math.sin(muslo),Math.cos(muslo)]);return this.tobillo(l,t,mm(Q,giroEje([1,0,0],-q+tob)),polo)}
 matrices(out){for(let i=0;i<25;i++){const R=this.R[i],t=resta(this.p[i],mv(R,R0[i]));out.set([R[0],R[1],R[2],0,R[3],R[4],R[5],0,R[6],R[7],R[8],0,t[0],t[1],t[2],1],i*16)}return out}
}
