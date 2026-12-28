// Construye modelo.js: cuerpo con huesos y músculos + pantalón + zapatillas, simplificado y comprimido.
// La app no lo necesita para funcionar. Para rehacerlo, copia modelo.mjs y lee.js a una carpeta aparte y, en ella:
//   npm i meshoptimizer@1.3.0 ecorche-body@0.3.2
//   node modelo.mjs <app>/modelo.js node_modules/ecorche-body/models/male_anatomy_mobile.glb
import {createRequire} from 'module';import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer/simplifier';
const require=createRequire(import.meta.url),m=require('./lee.js');await S.ready;S.useExperimentalFeatures=true;
const N=m.mus.length,V=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nz=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
// huesos en reposo
const J=[];for(let b=0;b<25;b++){const a=m.ibm.subarray(b*16,b*16+16),t=[a[12],a[13],a[14]];J.push([0,1,2].map(c=>-(a[c*4]*t[0]+a[c*4+1]*t[1]+a[c*4+2]*t[2])))}
// músculos → grupos de la app
const G={1:[225,226,227,228,229,230],2:[279,280,282,283],3:[281,284,287,288,291,292],4:[295,296,297,298,299,301],5:[304,305,307,308],6:[313,315,319,320,321,322,331,332,334,336,337,338,339,342,343,344],7:[216,222,293,294],8:[204,205,207,208],9:[203,206],10:[163,166,169,170],11:[252,253,256,257,238,245],12:[405,406,409,410,408,412],13:[426,427,428,430,431,432],14:[450,452,454,455,456,457],15:[472,473,475,476,478,479,474,477]};
const grupo=new Uint8Array(1000);for(const g in G)G[g].forEach(i=>grupo[i]=+g);
// materiales: 0 piel, 1 pelo (juntos, para que el borde entre los dos sea limpio), 2 pantalón, 3 zapatilla, 4 suela
const out={p:[],n:[],w:[],j:[],g:[],mat:[],idx:[]};
const mete=(P,Nn,Jn,Wn,Gg,Mt,I)=>{const b=out.p.length/3;out.p.push(...P);out.n.push(...Nn);out.j.push(...Jn);out.w.push(...Wn);out.g.push(...Gg);out.mat.push(...Mt);for(const i of I)out.idx.push(i+b)};
const normales=(P,I)=>{const n=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]],q=cr(sub(V(P,b),V(P,a)),sub(V(P,c),V(P,a)));for(const v of[a,b,c])for(let k=0;k<3;k++)n[v*3+k]+=q[k]}for(let i=0;i<n.length;i+=3){const q=nz([n[i],n[i+1],n[i+2]]);n[i]=q[0];n[i+1]=q[1];n[i+2]=q[2]}return n};
const vecinos=(nv,I)=>{const a=Array.from({length:nv},()=>new Set);for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const x=I[i+k],y=I[i+(k+1)%3];a[x].add(y);a[y].add(x)}return a.map(s=>[...s])};
const compacta=(I,...arr)=>{const map=new Map,sel=[];const J2=Array.from(I,i=>{if(!map.has(i)){map.set(i,sel.length);sel.push(i)}return map.get(i)});return[J2,sel,...arr.map(([a,s])=>{const o=new a.constructor(sel.length*s);sel.forEach((v,i)=>{for(let k=0;k<s;k++)o[i*s+k]=a[v*s+k]});return o})]};
const simplifica=(I,P,Nn,ratio,err,peso=.35)=>{const[r]=S.simplifyWithAttributes(new Uint32Array(I),new Float32Array(P),3,new Float32Array(Nn),3,[peso,peso,peso],null,Math.floor(I.length*ratio/3)*3,err,[]);return r};

// ---- cuerpo: fuera ojos, pies (van dentro de la zapatilla) y lo que tapa el pantalón
const ojo=i=>{const p=V(m.pos,i);return p[1]>1.62&&p[1]<1.66&&Math.abs(p[0])>.012&&Math.abs(p[0])<.047&&p[2]>.13&&0};
const CINT=1.035,BAJO=.7;// cintura y bajo del pantalón (m)
const enTronco=i=>{const j=m.joi.subarray(i*4,i*4+4),w=m.wei.subarray(i*4,i*4+4);let s=0;for(let k=0;k<4;k++)if([0,1,2,6,7,16,17].includes(j[k]))s+=w[k];return s>.6};
const mano=i=>{const j=m.joi[i*4];return j>=10&&j<=14||j>=20};
const T=[];for(let i=0;i<m.idx.length;i+=3)T.push([m.idx[i],m.idx[i+1],m.idx[i+2]]);
const y=i=>m.pos[i*3+1],esPie=t=>t.every(i=>y(i)<.085&&enPierna(i)),enPierna=i=>Math.abs(m.pos[i*3])<.35&&y(i)<.5;
const tapado=t=>t.every(i=>enTronco(i)&&y(i)<CINT-.025&&y(i)>BAJO+.035);
let cuerpo=T.filter(t=>!esPie(t)&&!tapado(t)).flat();
const cabeza=cuerpo.filter((_,q)=>{const t=Math.floor(q/3)*3;return [0,1,2].every(k=>y(cuerpo[t+k])>1.56)}),resto=cuerpo.filter((_,q)=>{const t=Math.floor(q/3)*3;return ![0,1,2].every(k=>y(cuerpo[t+k])>1.56)});
const manos=resto.filter((_,q)=>{const t=Math.floor(q/3)*3;return [0,1,2].every(k=>mano(resto[t+k])&&Math.hypot(m.pos[resto[t+k]*3]) > .5)}),tronco=resto.filter((_,q)=>{const t=Math.floor(q/3)*3;return ![0,1,2].every(k=>mano(resto[t+k])&&Math.hypot(m.pos[resto[t+k]*3]) > .5)});
console.log('tris cabeza',cabeza.length/3,'manos',manos.length/3,'tronco',tronco.length/3);
const pelo=i=>{const[x,h,z]=V(m.pos,i);return h>1.64+(z-.02)*(z>.02?.72:.95)&&!(Math.abs(x)>.076&&h<1.672&&z>-.01)};
const todos=[...simplifica(cabeza,m.pos,m.nor,.16,.02,.2),...simplifica(manos,m.pos,m.nor,.24,.02,.2),...simplifica(tronco,m.pos,m.nor,+process.env.R||.45,.02,.3)];
{const[I,sel,P,Nn,Jn,Wn]=compacta(todos,[m.pos,3],[m.nor,3],[m.joi,4],[m.wei,4]);const Mt=sel.map(i=>pelo(i)?1:0);
 const A=vecinos(sel.length,I);let hp=Mt.slice();for(let it=0;it<5;it++)hp=hp.map((h,i)=>A[i].length?h*.4+.6*A[i].reduce((q,v)=>q+hp[v],0)/A[i].length:h);
 sel.forEach((v,i)=>{for(let k=0;k<3;k++)P[i*3+k]+=Nn[i*3+k]*.004*hp[i];const h=P[i*3+1];if(enTronco(v)&&h<CINT-.004&&h>BAJO+.006){const q=.014*Math.min(1,(CINT-.004-h)/.02,(h-BAJO-.006)/.02);for(let k=0;k<3;k++)P[i*3+k]-=Nn[i*3+k]*q}});
 mete(P,Nn,Jn,Wn,sel.map(i=>grupo[m.mus[i]]||0),Mt,I);console.log('cuerpo v',sel.length,'t',I.length/3)}

// ---- pantalón: la malla de cadera y muslo, alisada y separada de la piel
{const t=T.filter(t=>t.every(i=>enTronco(i)&&y(i)<CINT&&y(i)>BAJO)).flat();const[I,sel,P0,Nn,Jn,W0]=compacta(t,[m.pos,3],[m.nor,3],[m.joi,4],[m.wei,4]);
 // solo la pieza grande (deja fuera restos)
 const A=vecinos(sel.length,I);const P=Float32Array.from(P0);
 const borde=new Set;{const e=new Map;for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const a=I[i+k],b=I[i+(k+1)%3],q=Math.min(a,b)+'_'+Math.max(a,b);e.set(q,(e.get(q)||0)+1)}for(const[q,n]of e)if(n===1)q.split('_').forEach(v=>borde.add(+v))}
 for(let it=0;it<60;it++){const Q=Float32Array.from(P);for(let i=0;i<sel.length;i++){if(borde.has(i)||!A[i].length)continue;for(let k=0;k<3;k++){let s=0;for(const v of A[i])s+=Q[v*3+k];P[i*3+k]=Q[i*3+k]*.4+.6*s/A[i].length}}}
 let n=normales(P,I);
 for(let i=0;i<sel.length;i++){const h=P[i*3+1],mus=Math.max(0,Math.min(1,(.86-h)/.16)),d=.013+.015*mus;for(let k=0;k<3;k++)P[i*3+k]+=n[i*3+k]*d;if(borde.has(i)){if(h<.8)P[i*3+1]=BAJO+.004*Math.sin(P[i*3]*40);else P[i*3+1]=CINT}}
 for(let it=0;it<12;it++){const Q=Float32Array.from(P);for(let i=0;i<sel.length;i++){const b=borde.has(i),v=b?A[i].filter(x=>borde.has(x)):A[i];if(!v.length)continue;for(let k=0;k<3;k++){let s=0;for(const x of v)s+=Q[x*3+k];P[i*3+k]=Q[i*3+k]*.5+.5*s/v.length}}}
 // pesos suavizados: la tela no se pliega de golpe en la ingle
 let W=sel.map((_,i)=>{const w=new Float32Array(25);for(let k=0;k<4;k++)w[Jn[i*4+k]]+=W0[i*4+k];return w});
 for(let it=0;it<14;it++)W=W.map((w,i)=>{const o=new Float32Array(25);for(let b=0;b<25;b++){let s=0;for(const v of A[i])s+=W[v][b];o[b]=w[b]*.5+.5*s/(A[i].length||1)}return o});
 const J2=[],W2=[];W.forEach(w=>{const o=[...w.keys()].sort((a,b)=>w[b]-w[a]).slice(0,4),s=o.reduce((a,b)=>a+w[b],0);o.forEach(b=>{J2.push(b);W2.push(w[b]/s)})});
 n=normales(P,I);const R=simplifica(I,P,n,.3,.012,.4);const[I3,s3,P3,N3,J3,W3]=compacta(R,[P,3],[n,3],[Float32Array.from(J2),4],[Float32Array.from(W2),4]);
 // cada punto de la tela hereda el músculo que tiene debajo, para poder marcarlo encima
 const cerca=s3.map(q=>{const o=sel[q];let g=0,md=9;for(let i=0;i<N;i++){const G2=grupo[m.mus[i]];if(!G2)continue;const d=(m.pos[i*3]-m.pos[o*3])**2+(m.pos[i*3+1]-m.pos[o*3+1])**2+(m.pos[i*3+2]-m.pos[o*3+2])**2;if(d<md){md=d;g=G2}}return md<.0009&&g!==11?g:0});
 mete(P3,N3,J3,W3,cerca,s3.map(()=>2),I3);console.log('pantalon v',s3.length,'t',I3.length/3)}

// ---- zapatillas: forma propia por secciones a lo largo del pie
for(const L of[1,-1]){const pies=[];for(let i=0;i<N;i++)if(m.pos[i*3]*L>.05&&enPierna(i)&&y(i)<.09)pies.push(V(m.pos,i));
 const c=[0,1,2].map(k=>pies.reduce((a,p)=>a+p[k],0)/pies.length);let sxx=0,sxz=0,szz=0;for(const p of pies){const x=p[0]-c[0],z=p[2]-c[2];sxx+=x*x;sxz+=x*z;szz+=z*z}
 let an=.5*Math.atan2(2*sxz,szz-sxx);const ej=[Math.sin(an),0,Math.cos(an)],la=[ej[2],0,-ej[0]];
 const u=pies.map(p=>[dot(sub(p,c),la),p[1],dot(sub(p,c),ej)]),z0=Math.min(...u.map(p=>p[2])),z1=Math.max(...u.map(p=>p[2]));if(L>0)console.log('pie largo',(z1-z0).toFixed(3),'giro',an.toFixed(3),'eje',ej.map(x=>x.toFixed(3)));
 const lx0=Math.min(...u.map(p=>p[0])),lx1=Math.max(...u.map(p=>p[0]));
 const NZ=22,NA=18,P=[],I=[],Mt=[];const a0=z0-.012,a1=z1+.014;
 const lerpT=(t,K)=>{for(let i=1;i<K.length;i++)if(t<=K[i][0]){let f=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);f=f*f*(3-2*f);return K[i-1][1]+(K[i][1]-K[i-1][1])*f}return K.at(-1)[1]};
 const anc=t=>lerpT(t,[[0,.016],[.05,.029],[.2,.036],[.42,.036],[.68,.05],[.84,.044],[.95,.027],[1,.012]]),alt=t=>lerpT(t,[[0,.082],[.06,.098],[.25,.094],[.34,.088],[.55,.066],[.8,.044],[.93,.034],[1,.02]]),cen=t=>L*lerpT(t,[[0,0],[.4,0],[.7,.004],[1,-.006]]),pun=t=>lerpT(t,[[0,.006],[.08,0],[.72,0],[1,.014]]);
 const capa=(sue)=>{const b=P.length/3;for(let i=0;i<=NZ;i++){const s=i/NZ,t=.5-.5*Math.cos(Math.PI*s),w=anc(t)+(sue?.004:0),h=alt(t);for(let a=0;a<NA;a++){const f=a/NA*2*Math.PI,cx=Math.cos(f),sy=Math.sin(f);let x,yy;
   if(sue){x=Math.sign(cx)*Math.pow(Math.abs(cx),.35)*w;yy=sy>0?.012+pun(t)*.8:-.022+pun(t)}
   else{x=Math.sign(cx)*Math.pow(Math.abs(cx),.75)*w*(sy>0?1-.34*sy*sy*(t<.4?.6:1):1);yy=sy>0?.004+pun(t)*.8+Math.pow(sy,.8)*(h-.004):-.004}
   const zz=a0+(a1-a0)*t+(sue?(t>.5?.004:-.004):0);for(let k=0;k<3;k++)P.push(c[k]*(k===1?0:1)+la[k]*(x+cen(t))+(k===1?yy:0)+ej[k]*zz);Mt.push(sue?4:3)}}
  for(let i=0;i<NZ;i++)for(let a=0;a<NA;a++){const q=b+i*NA+a,r=b+i*NA+(a+1)%NA;I.push(q,r,q+NA,r,r+NA,q+NA)}
  for(const[i,s]of[[0,1],[NZ,-1]])for(let a=1;a<NA-1;a++)I.push(...(s>0?[b+i*NA,b+i*NA+a+1,b+i*NA+a]:[b+i*NA,b+i*NA+a,b+i*NA+a+1]))};
 capa(0);capa(1);let n=normales(P,I);// orienta hacia fuera
 let d=0;for(let i=0;i<P.length/3;i++)d+=dot(V(n,i),sub(V(P,i),[c[0],.03,c[2]]));if(d<0){for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];n=normales(P,I)}
 const nv=P.length/3,b=L>0?18:8;mete(P,n,Array(nv).fill([b,0,0,0]).flat(),Array(nv).fill([1,0,0,0]).flat(),Array(nv).fill(0),Mt,I);if(L>0)console.log('zapatilla v',nv,'t',I.length/3)}

// ---- oclusión: cuántas direcciones ven cada vértice en reposo (mapas de profundidad)
const nv=out.p.length/3,ao=new Float32Array(nv),tot=new Float32Array(nv),D=96,Z=320;
for(let d=0;d<D;d++){const yy=1-2*(d+.5)/D,r=Math.sqrt(1-yy*yy),f=d*2.39996,dir=[Math.cos(f)*r,yy,Math.sin(f)*r],a=nz(cr(Math.abs(yy)>.9?[1,0,0]:[0,1,0],dir)),b=cr(dir,a),B=new Float32Array(Z*Z).fill(-9);
 const q=new Float32Array(nv*3);for(let i=0;i<nv;i++){const p=[out.p[i*3],out.p[i*3+1]-.88,out.p[i*3+2]];q[i*3]=(dot(p,a)/2.1+.5)*Z;q[i*3+1]=(dot(p,b)/2.1+.5)*Z;q[i*3+2]=dot(p,dir)}
 for(let i=0;i<out.idx.length;i+=3){const[A,Bb,C]=[out.idx[i]*3,out.idx[i+1]*3,out.idx[i+2]*3],x0=q[A],y0=q[A+1],x1=q[Bb],y1=q[Bb+1],x2=q[C],y2=q[C+1],ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(ar)<1e-6)continue;
  for(let py=Math.max(0,Math.ceil(Math.min(y0,y1,y2)));py<=Math.min(Z-1,Math.max(y0,y1,y2));py++)for(let px=Math.max(0,Math.ceil(Math.min(x0,x1,x2)));px<=Math.min(Z-1,Math.max(x0,x1,x2));px++){const u=((x1-px)*(y2-py)-(x2-px)*(y1-py))/ar,v=((x2-px)*(y0-py)-(x0-px)*(y2-py))/ar,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue;const z=u*q[A+2]+v*q[Bb+2]+w*q[C+2];if(z>B[py*Z+px])B[py*Z+px]=z}}
 for(let i=0;i<nv;i++){const c=dot(V(out.n,i),dir);if(c<=.05)continue;tot[i]+=c;const z=B[Math.min(Z-1,Math.max(0,Math.round(q[i*3+1])))*Z+Math.min(Z-1,Math.max(0,Math.round(q[i*3])))];if(q[i*3+2]>z-.018)ao[i]+=c}}
let AO=Float32Array.from(ao,(a,i)=>tot[i]?a/tot[i]:1);{const A=vecinos(nv,out.idx);for(let it=0;it<2;it++)AO=AO.map((a,i)=>A[i].length?a*.5+.5*A[i].reduce((s,v)=>s+AO[v],0)/A[i].length:a)}

// ---- empaquetado: pos u16x3, normal i8x3, huesos u8x4, pesos u8x4, [grupo+material*16] u8, ao u8; índices u16
let lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<nv;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],out.p[i*3+k]);hi[k]=Math.max(hi[k],out.p[i*3+k])}
if(nv>65535)throw'demasiados';const pos=new Uint16Array(nv*3),nor=new Int8Array(nv*3),jo=new Uint8Array(nv*4),we=new Uint8Array(nv*4),ma=new Uint8Array(nv),oc=new Uint8Array(nv);
for(let i=0;i<nv;i++){for(let k=0;k<3;k++){pos[i*3+k]=Math.round((out.p[i*3+k]-lo[k])/(hi[k]-lo[k])*65535);nor[i*3+k]=Math.round(out.n[i*3+k]*127)}let w=[0,1,2,3].map(k=>Math.round(out.w[i*4+k]*255));w[0]+=255-w.reduce((a,b)=>a+b);for(let k=0;k<4;k++){we[i*4+k]=w[k];jo[i*4+k]=w[k]?out.j[i*4+k]:0}ma[i]=out.g[i]+out.mat[i]*16;oc[i]=Math.round(AO[i]*255)}
const buf=Buffer.concat([pos,nor,jo,we,ma,oc,Uint16Array.from(out.idx)].map(a=>Buffer.from(a.buffer)));
const f=x=>+x.toFixed(4);
fs.writeFileSync(process.argv[2],`// Generado por scripts/modelo.mjs. Cuerpo: MakeHuman (CC0). Mapa de músculos: Z-Anatomy / BodyParts3D (CC BY-SA 4.0), vía ecorche-body.\nconst MODELO={nv:${nv},ni:${out.idx.length},lo:${JSON.stringify(lo.map(f))},hi:${JSON.stringify(hi.map(f))},huesos:${JSON.stringify(J.map(p=>p.map(f)))},b64:'${buf.toString('base64')}'};\n`);
console.log('total v',nv,'t',out.idx.length/3,'KB',buf.length/1024|0);
