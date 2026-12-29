// Los 26 movimientos. Cada uno es una función del tiempo que coloca cadera, tronco, manos y pies, y el material que
// los acompaña. Lo que apoya o agarra queda fijo de verdad; codos y rodillas los calcula cuerpo.js.
const PI=Math.PI,LADOS=[['I',1],['D',-1]];
// ---- ritmo: fases [segundos, desde, hasta]; entre medias, arranque y frenada suaves
const jerk=x=>x*x*x*(x*(x*6-15)+10);
const ritmo=(...F)=>{const T=F.reduce((a,f)=>a+f[0],0),r=t=>{t=((t%T)+T)%T;for(const[d,a,b]of F){if(t<d)return a+(b-a)*jerk(t/d);t-=d}return F.at(-1)[2]};r.T=T;return r};
const empuje=ritmo([1.9,0,1],[.25,1,1],[1.15,1,0],[.4,0,0]);   // baja controlado y sube
const tiron=ritmo([1.05,0,1],[.35,1,1],[1.9,1,0],[.3,0,0]);    // tira, aguanta y vuelve controlado
// ---- material
const GR='#24272e',NE='#14161a',AC='#c4c9d2',TA='#1c1e24';
const caja=(p,e,r=.012,c=GR,R,x)=>({t:'caja',p,e,r,c,R,...x});
const eje=d=>{const u=unit(d),h=Math.abs(u[1])>.95?[1,0,0]:[0,1,0],x=unit(cruz(u,h)),z=cruz(x,u);return[...x,...u,...z]};
const cil=(a,b,r,c=GR,x)=>({t:'cil',p:mezcla(a,b,.5),R:eje(resta(b,a)),e:[r,largo(resta(b,a)),r],c,...x});
const bola=(p,r,c=GR)=>({t:'esf',p,e:[r,r,r],c});
const mancuerna=(p,d,g=.056,l=.15)=>[{t:"manc",p,d:unit(d),g,l}];
const banco=(z0,z1,alto=.43,x=0)=>[{t:"banco",p:[x,0,(z0+z1)/2],z0,z1,alto}];
// torre de poleas en (x,z): la placa sube lo que se tira del cable
const torre=(x,z,alto,dir,tira=0,H1=2.25)=>[{t:"torre",p:[x,0,z],alto,dir,tira:lim(tira,0,1.1),H1}];
const boca=(x,z,alto,dir)=>[x,alto,z];
const cable=(a,b)=>cil(a,b,.0055,'#e9ebef');
const cuerda=(n,ms)=>[bola(n,.017,AC),...ms.flatMap(m=>[cil(n,m,.013,'#101114'),bola(suma(m,por(unit(resta(m,n)),.045)),.024,'#101114'),cil(m,suma(m,por(unit(resta(m,n)),.045)),.013,'#101114')])];
const cinta=(inc,av,z1=.95,z0=-.95)=>{const R=giroEje([1,0,0],-inc),q=(x,y,z)=>suma([0,0,0],mv(R,[x,y,z])),o=[];
 // la superficie de la banda pasa por el origen; av es lo que ha corrido
 o.push(caja(q(0,-.07,0),[.62,.1,z1-z0],.03,GR,R),caja(q(0,-.012,0),[.5,.02,z1-z0-.06],.006,'#2f323a',R));for(const s of[-1,1])o.push(caja(q(s*.29,-.005,0),[.07,.03,z1-z0],.01,'#4a4e59',R));
 const L=z1-z0-.12;for(let i=0;i<6;i++){const z=((i/6*L-av)%L+L)%L-L/2;o.push(caja(q(0,-.0015,z),[.48,.003,.03],.001,'#5b606d',R,{sinSombra:1}))}
 for(const s of[-1,1]){o.push(cil(q(s*.37,-.02,z1-.12),[s*.37,1.12,z1+.03],.026),cil([s*.37,1.04,z1],[s*.37,1.0,z1-.34],.02,AC,{br:.4}))}
 o.push(caja([0,1.2,z1+.05],[.68,.26,.05],.02,NE,giroEje([1,0,0],-.35)),caja([0,1.21,z1+.02],[.34,.15,.03],.01,'#c4c9d2',giroEje([1,0,0],-.35)));return o};
// ---- poses de apoyo
const DEPIE=R0[0][1]+SUELA;
const nuevo=()=>new Cuerpo();
// brazo con el codo puesto por ángulos (marco del pecho): el: eleva delante, ab: separa; fl: flexión del codo
const brazoFK=(c,l,s,{el=0,ab=.08,fl=.1,pulgar,palma,cierre=1,rot=0,escapula})=>{const h=H[l];c.escapula(l,...(escapula||[0,0]));const d1=c.dePecho(mv(giroEje([0,0,1],s*ab),mv(giroEje([1,0,0],-el),[0,-1,0]))),ad=c.dePecho(mv(giroEje([0,0,1],s*ab),mv(giroEje([1,0,0],-el),[s*-Math.sin(rot),0,Math.cos(rot)]))),d2=suma(por(d1,Math.cos(fl)),por(ad,Math.sin(fl))),S=c.hombro(l),E=suma(S,por(d1,BR)),W=suma(E,por(d2,ANT*.9995));
 const med=c.dePecho([-s,0,0]),T=pulgar||perp(suma(por(d1,-Math.sin(fl)),por(ad,Math.cos(fl))),d2);
 // muñeca directa: la mano sigue la línea del antebrazo
 const pal=palma||perp(med,T);const S2={agarre:0,muneca:W,pulgar:T,palma:pal,codo:suma(por(d1,1),por(ad,-1)),cierre};c.mano(l,S2);c.p[h.ante]=c.p[h.ante];return c};
const centro=(c,l)=>{const m=MANO[l],h=H[l];return suma(c.p[h.mano],mv(c.R[h.mano],suma(por(m.f,AGARRE[0]),por(m.palma,AGARRE[1]))))};
const parado=(c,{w=.1,punta=.12,z=0}={})=>{for(const[l,s]of LADOS)c.pie(l,{x:s*w,z,punta});return c};
const bisagra=(c,s,{max=1.12,atras=.25,baja=.055,w=.11,punta=.08}={})=>{const a=max*s;c.tronco({cadera:[0,DEPIE-.012-baja*s,-atras*Math.sin(a)/Math.sin(max)],pelvis:[a],pecho:[a*.99],cabeza:[a*.72]});return parado(c,{w,punta})};
const respira=t=>0;
// Marcha y carrera: puntos clave del tobillo por fase [fase, z, alto, giro del pie], unidos con una curva periódica
const curva=(K,f)=>{f=((f%1)+1)%1;const n=K.length;let i=K.findLastIndex(k=>k[0]<=f);if(i<0)i=n-1;const k=j=>{const q=((j%n)+n)%n,v=Math.floor(j/n);return[K[q][0]+v,...K[q].slice(1)]},a=k(i-1),b=k(i),c=k(i+1),d=k(i+2),h=c[0]-b[0],u=(f<b[0]?f+1-b[0]:f-b[0])/h;
 return b.slice(1).map((_,j)=>{const m0=(c[j+1]-a[j+1])/(c[0]-a[0])*h,m1=(d[j+1]-b[j+1])/(d[0]-b[0])*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[j+1]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[j+1]+(u3-u2)*m1})};
const ANDA=[[0,.26,.012,-.26],[.08,.2,0,-.02],[.2,.105,0,0],[.33,.002,0,0],[.46,-.1,0,.08],[.55,-.165,.012,.4],[.63,-.2,.055,.85],[.73,-.1,.115,.8],[.84,.1,.085,.22],[.93,.24,.045,-.2]];
const CORRE=[[0,.17,.012,-.06],[.08,.075,0,0],[.18,-.06,0,.12],[.28,-.2,.03,.55],[.38,-.36,.16,1.15],[.5,-.36,.34,1.5],[.62,-.1,.38,1.2],[.74,.2,.25,.5],[.86,.34,.12,.02],[.94,.28,.05,-.1]];
const zancada=(t,{K,T,cad,alto,lean,inc=0,bob,brazos,codo,giroP=.08,w=.085,vel})=>{const c=nuevo(),f=t/T,tan=Math.tan(inc),yb=bob*Math.cos(4*PI*(f-cad)),tw=giroP*Math.cos(2*PI*f);
 c.tronco({cadera:[.012*Math.sin(2*PI*(f-.05)),alto+yb,0],pelvis:[lean*.6,-tw,0],pecho:[lean,tw*.9,0],cabeza:[lean*.35,0,0]});
 LADOS.forEach(([l,s],i)=>{const[z,y,a]=curva(K,f+i*.5),Rp=giroEje([1,0,0],a-inc*(y<.02?1:.6)),piv=[0,-TOBILLO,a>0?.125:-.04],an=resta([0,0,0],piv);const q=suma([s*w,y+z*tan,z],suma(resta([0,0,0],[0,0,0]),suma(piv,suma([0,TOBILLO,0],mv(Rp,an)))));c.tobillo(l,q,mm(giroEje([0,1,0],s*.06),Rp),[s*.1,0,1]);
  if(brazos){const p=Math.cos(2*PI*(f+i*.5)+PI);brazoFK(c,l,s,{el:brazos*p+(codo>1?-.12:.02),ab:.13,fl:codo+(codo>1?.18:.12)*p,rot:codo>1?.28:.12,cierre:.55,escapula:[0,.06*p]})}});return c};

const MOV={
goblet:{m:[13,12],gira:.95,sube:.1,r:empuje,f(s){const c=nuevo(),z=-.33*Math.pow(s,.9),y=lerp(DEPIE-.008,.545,s);c.tronco({cadera:[0,y,z],pelvis:[.68*s-.06*s*s],pecho:[.55*s],cabeza:[.18*s]});for(const[l,k]of LADOS)c.pie(l,{x:k*.17,z:.06,punta:.32});
 const g=suma(c.p[2],c.dePecho([0,.165,.235])),ax=c.dePecho([0,1,.04]);for(const[l,k]of LADOS)c.mano(l,{agarre:suma(g,c.dePecho([k*.052,.03,-.005])),pulgar:c.dePecho([-k*.15,.35,-1]),palma:c.dePecho([-k,.55,0]),codo:c.dePecho([k*.5,-1,.1]),cierre:.5});
 return{c,cosas:[...mancuerna(suma(g,por(ax,-.045)),ax,.066,.13),...banco(-.78,-.2)]}}},
remo:{m:[7,8,3],gira:-2.35,sube:.24,r:tiron,f(s){const c=nuevo(),a=.92;c.tronco({cadera:[0,.66,0],pelvis:[a],pecho:[a-.05*s],cabeza:[a-.22]});for(const[l,k]of LADOS)c.pie(l,{x:k*.2,z:-.5,punta:.1,alza:.42});
 const cosas=[];for(const[l,k]of LADOS){const S=c.hombro(l),g=[k*lerp(.235,.285,s),lerp(S[1]-.6,S[1]-.215,s),lerp(S[2]+.02,S[2]-.2,s)];c.mano(l,{agarre:g,pulgar:[0,.12*s,1],palma:[-k,0,0],codo:[k*.42,.55,-.8],escapula:[0,lerp(.12,-.3,s)]});cosas.push(...mancuerna(g,[0,.12*s,1]))}
 const u=[0,Math.cos(a),Math.sin(a)],n=[0,-Math.sin(a),Math.cos(a)],b=suma(c.p[0],por(n,.155)),R=giroEje([1,0,0],a);cosas.push(caja(suma(b,por(u,.24)),[.27,.74,.075],.03,TA,R),caja([0,.4,-.2],[.27,.07,.3],.03,TA,giroEje([1,0,0],-.12)),cil([0,.05,-.45],[0,.05,.75],.03),cil([0,.05,.55],suma(b,suma(por(u,.36),por(n,.05))),.026),cil([0,.05,-.1],[0,.38,-.16],.03),cil([-.26,.03,.75],[.26,.03,.75],.028),cil([-.2,.03,-.42],[.2,.03,-.42],.028));return{c,cosas}}},
inclinado:{m:[1,2,5],gira:.85,sube:.34,r:empuje,f(s){const inc=.44,a=-(PI/2-inc),c=nuevo();c.tronco({cadera:[0,.545,0],pelvis:[a+.06],pecho:[a-.03],cabeza:[a+.12]});for(const[l,k]of LADOS)c.pie(l,{x:k*.24,z:.43,punta:.22,rodilla:[k*.3,.6,1]});
 const cosas=[];for(const[l,k]of LADOS){const S=c.hombro(l),ang=s,g=[S[0]+k*lerp(-.05,.125,Math.sin(ang*PI/2)),S[1]+lerp(.6,.165,s),S[2]+lerp(.02,.15,s)];c.mano(l,{agarre:g,pulgar:[-k*.12,0,-1],palma:[-k,0,.1],codo:[k*.85,-.75,.65],escapula:[-.05,-.08]});cosas.push(...mancuerna(g,[-k*.12,0,-1]))}
 const u=[0,Math.cos(a),Math.sin(a)],n=[0,-Math.sin(a),Math.cos(a)],o=suma([0,.545,0],por(n,-.125)),R=giroEje([1,0,0],a);cosas.push(caja(suma(o,por(u,.4)),[.28,.86,.075],.03,TA,R),caja([0,.41,.12],[.28,.075,.34],.03,TA,giroEje([1,0,0],-.1)),cil([0,.05,-.75],[0,.05,.42],.03),cil([0,.05,-.6],suma(o,suma(por(u,.62),por(n,-.05))),.026),cil([0,.05,.1],[0,.38,.08],.03),cil([-.27,.03,-.76],[.27,.03,-.76],.028),cil([-.2,.03,.42],[.2,.03,.42],.028));return{c,cosas}}},
rumano:{m:[14,12,10],gira:1.95,sube:.08,r:empuje,f(s){const c=bisagra(nuevo(),s,{max:1.16,atras:.27,baja:.06}),cosas=[];for(const[l,k]of LADOS){const S=c.hombro(l),g=[k*.17,S[1]-lerp(.588,.592,s),lerp(.125,.155,s)];c.mano(l,{agarre:g,pulgar:[-k,0,.05],palma:[0,0,-1],codo:[k*.7,0,-1],escapula:[0,.02]});cosas.push(...mancuerna(g,[-k,0,.05]))}return{c,cosas}}},
jalon:{m:[7,8,4],gira:-2.5,sube:.12,r:tiron,f(s){const c=nuevo(),a=lerp(-.05,-.2,s);c.tronco({cadera:[0,.6,0],pelvis:[a*.7],pecho:[a-.06*s],cabeza:[-.12+.06*s]});for(const[l,k]of LADOS)c.pie(l,{x:k*.17,z:.4,punta:.15});
 const S=c.p[2],y=lerp(1.725,1.045,s),z=lerp(.19,.235,s),cosas=[];for(const[l,k]of LADOS)c.mano(l,{agarre:[k*.2,y,z],pulgar:[0,.12,-1],palma:[-k,0,0],codo:mezcla([k*.5,-.15,.9],[k*.38,-1,-.3],suave(s,.05,.9)),escapula:[lerp(.1,-.12,s),lerp(.05,-.14,s)]});
 const n=[0,y+.16,z];for(const k of[1,-1])cosas.push(cil([k*.2,y,z-.075],[k*.2,y,z+.075],.0155,AC,{br:.5}),cil([k*.2,y,z+.075],[k*.12,y+.07,z],.011,AC),cil([k*.2,y,z-.075],[k*.12,y+.07,z],.011,AC));cosas.push(cil([-.13,y+.07,z],[.13,y+.07,z],.014,AC,{br:.5}),cil([0,y+.07,z],n,.01,AC),cable(n,[0,2.3,.24]),cil([-.02,2.33,.24],[.02,2.33,.24],.055,AC),caja([0,2.4,.55],[.07,.07,.95],.015),...torre(0,1.02,2.2,[0,0,-1],(1.725-y),2.4),caja([0,.475,-.04],[.34,.08,.36],.03,TA),cil([0,.03,-.03],[0,.45,-.03],.035),cil([0,.04,-.03],[0,.04,.95],.035),cil([0,.04,.33],[0,.78,.33],.026),cil([-.25,.765,.3],[.25,.765,.3],.052,TA));return{c,cosas}}},
laterales:{m:[2],gira:.5,sube:.08,r:ritmo([1.05,0,1],[.25,1,1],[1.8,1,0],[.3,0,0]),f(s,t){const c=nuevo();c.tronco({cadera:[0,DEPIE-.02,-.01],pelvis:[.05],pecho:[.07],cabeza:[.02]});parado(c,{w:.115,punta:.15});const cosas=[];for(const[l,k]of LADOS){const an=lerp(.13,1.42,s),r=.558,S0=c.hombro(l),g=suma([k*.225,S0[1]-.0,S0[2]],[k*Math.sin(an)*r*.985,-Math.cos(an)*r,lerp(.04,.2,s)]);c.mano(l,{agarre:g,pulgar:[k*.1*s,-.12*s,1],palma:[-k*Math.cos(an),-Math.sin(an),0],codo:[k*.25,.28*s,-1],escapula:[lerp(0,-.07,s),.02]});cosas.push(...mancuerna(centro(c,l),[k*.1*s,-.12*s,1],.05))}return{c,cosas}}},
pallof:{m:[11],gira:.42,sube:.1,r:ritmo([1.2,0,1],[1,1,1],[1.3,1,0],[.4,0,0]),f(s,t){const c=nuevo();c.tronco({cadera:[0,DEPIE-.045,-.03],pelvis:[.08],pecho:[.1+respira(t)],cabeza:[.04]});parado(c,{w:.17,punta:.14});const g=[0,lerp(1.235,1.29,s),lerp(.24,.655,s)];for(const[l,k]of LADOS)c.mano(l,{agarre:suma(g,[k*.012,k*.028,0]),pulgar:[0,1,.12],palma:[-k,0,0],codo:[k*.75,-1,-.2],escapula:[0,.12*s]});
 const n=suma(g,[.095,0,0]),P=[1.28,1.26,.42];return{c,cosas:[cil(suma(g,[0,-.075,0]),suma(g,[0,.075,0]),.015,AC,{br:.5}),cil(suma(g,[0,.075,0]),n,.008,AC),cil(suma(g,[0,-.075,0]),n,.008,AC),cable(n,P),...torre(1.28,.42,1.26,[-1,0,0],largo(resta(P,n))-1)]}}},
levantarse:{m:[13,12],gira:.95,sube:.1,r:ritmo([.62,0,1],[.55,1,1],[1.9,1,0],[.55,0,0]),f(s){const c=nuevo(),u=suave(s,.16,1),inc=.72*Math.sin(PI*Math.min(1,Math.pow(s,.62)))*(1-.15*s)+.1*(1-s),z=lerp(-.36,-.005,Math.pow(u,.9));c.tronco({cadera:[0,lerp(.54,DEPIE-.006,u),z],pelvis:[inc],pecho:[inc*.96],cabeza:[inc*.4]});for(const[l,k]of LADOS)c.pie(l,{x:k*.14,z:.0,punta:.16});for(const[l,k]of LADOS)brazoFK(c,l,k,{el:lerp(1.05,.02,suave(s,.1,1)),ab:.12,fl:lerp(.55,.16,s),cierre:.3});return{c,cosas:banco(-.8,-.2)}}},
pull:{m:[12,14],gira:1.75,sube:.1,r:ritmo([1.8,1,0],[.2,0,0],[1.1,0,1],[1,1,1]),f(s){const q=1-s,c=nuevo(),a=1.18*q-.05*s;c.tronco({cadera:[0,DEPIE-.03-.075*q,-.25*Math.sin(1.18*q)/Math.sin(1.18)+.02*s],pelvis:[a],pecho:[a+.02*s],cabeza:[a*.7]});for(const[l,k]of LADOS)c.pie(l,{x:k*.24,z:0,punta:.28});
 const M=[];const S=mezcla(c.hombro('I'),c.hombro('D'),.5),dir=unit(mezcla([0,-1,-.3],[0,-1,.2],Math.pow(s,.8))),o=suma(S,por(dir,.555));for(const[l,k]of LADOS){const g=[k*.045,o[1],o[2]];M.push(g);c.mano(l,{agarre:g,pulgar:mezcla([0,.25,1],[0,.55,.85],s),palma:[-k,0,0],codo:[k,0,-.35],escapula:[0,.08]})}
 const n=suma(o,por(unit(resta([0,.2,-1.3],o)),.2)),P=[0,.2,-1.3];return{c,cosas:[...cuerda(n,M.map(g=>suma(g,por(unit(resta(g,n)),.05)))),cable(n,P),...torre(0,-1.3,.2,[0,0,1],largo(resta(P,n))-.8)]}}},
stepup:{m:[13,12],cabe:[[.36,0,.63],[-.36,0,.63],[.36,0,.21]],gira:.9,sube:.12,r:ritmo([1.15,0,1],[.45,1,1],[1.6,1,0],[.35,0,0]),f(s){const c=nuevo(),h=.2,u=suave(s,.08,.95),K=[[0,-.13,0,0],[.22,-.12,.03,.5],[.45,-.02,.17,.62],[.7,.2,.3,.25],[.88,.33,.235,.03],[1,.36,.2,0]];
 let i=0;while(i<K.length-2&&s>K[i+1][0])i++;const w=lim((s-K[i][0])/(K[i+1][0]-K[i][0])),q=[1,2,3].map(j=>{const g=a=>{const x=K[Math.max(0,a-1)],y=K[Math.min(K.length-1,a+1)];return(y[j]-x[j])/(y[0]-x[0])*(K[i+1][0]-K[i][0])},a=K[i][j],b=K[i+1][j];return(2*w**3-3*w*w+1)*a+(w**3-2*w*w+w)*(i?g(i):0)+(3*w*w-2*w**3)*b+(w**3-w*w)*(i<K.length-2?g(i+1):0)});
 const inc=.12+.26*Math.sin(PI*lim(s*1.05));c.tronco({cadera:[.03*Math.sin(PI*s),lerp(DEPIE-.035,DEPIE+h-.008,u),lerp(.0,.345,suave(s,0,.85))],pelvis:[inc,0,0],pecho:[inc],cabeza:[inc*.3]});c.pie('I',{x:.1,z:.36,y:h,punta:.08});c.pie('D',{x:-.1,z:q[0],y:q[1],punta:.08,alza:Math.max(0,q[2])});
 for(const[l,k]of LADOS)brazoFK(c,l,k,{el:.05+k*-.32*Math.sin(PI*s)+.1,ab:.12,fl:.35+.25*Math.sin(PI*s),cierre:.5});return{c,cosas:[caja([0,h/2-.004,.42],[.72,h-.008,.42],.03,GR),caja([0,h-.012,.42],[.7,.02,.4],.008,'#3a3e48'),caja([0,h-.05,.205],[.6,.018,.006],.002,'#c4c9d2')]}}},
plano:{m:[1,5,2],gira:.85,sube:.36,r:empuje,f(s){const c=nuevo(),a=-PI/2;c.tronco({cadera:[0,.545,.02],pelvis:[a+.05],pecho:[a-.05],cabeza:[a+.08]});for(const[l,k]of LADOS)c.pie(l,{x:k*.25,z:.44,punta:.22,rodilla:[k*.3,.6,1]});const cosas=[];
 for(const[l,k]of LADOS){const S=c.hombro(l),p=[-k*.55,0,-1],g=[S[0]+k*lerp(-.045,.17,Math.sin(s*PI/2)),S[1]+lerp(.6,.15,s),S[2]+lerp(.015,.17,s)];c.mano(l,{agarre:g,pulgar:p,palma:[-k,0,.55],codo:[k,-.75,.6],escapula:[-.05,-.08]});cosas.push(...mancuerna(g,p))}cosas.push(...banco(-.88,.2,.44));return{c,cosas}}},
remoPolea:{m:[7,8,3],gira:-2.25,sube:.2,r:tiron,f(s){const c=nuevo(),a=lerp(.1,-.04,s);c.tronco({cadera:[0,.46,0],pelvis:[a*.6],pecho:[a-.04*s],cabeza:[.03]});for(const[l,k]of LADOS)c.tobillo(l,[k*.13,.34,.755],giroEje([1,0,0],-1.0),[k*.25,1,.1]);
 const g=[0,lerp(.74,.715,s),lerp(.565,.235,s)];for(const[l,k]of LADOS)c.mano(l,{agarre:suma(g,[k*.05,0,0]),pulgar:[0,1,-.28],palma:[-k,0,0],codo:[k*.38,-.75,-.8],escapula:[0,lerp(.16,-.26,s)]});const n=suma(g,[0,-.005,.12]),P=[0,.62,1.35],cosas=[];for(const k of[1,-1])cosas.push(cil(suma(g,[k*.05,-.07,.02]),suma(g,[k*.05,.07,-.02]),.0155,AC,{br:.5}),cil(suma(g,[k*.05,.07,-.02]),n,.009,AC),cil(suma(g,[k*.05,-.07,.02]),n,.009,AC),caja([k*.13,.33,.9],[.16,.3,.03],.01,NE,giroEje([1,0,0],.55)));
 cosas.push(cable(n,P),caja([0,.32,.0],[.34,.08,.95],.03,TA),cil([0,.04,-.4],[0,.04,1.3],.035),...[-.3,.3].map(z=>cil([0,.03,z],[0,.29,z],.032)),cil([-.22,.03,-.4],[.22,.03,-.4],.028),cil([0,.05,.92],[0,.33,.92],.03),cil([-.2,.25,.93],[.2,.25,.93],.02),...torre(0,1.35,.62,[0,0,-1],largo(resta(P,n))-.65,1.75));return{c,cosas}}},
curl:{m:[4,6],gira:.75,sube:.06,r:ritmo([1.05,0,1],[.25,1,1],[1.8,1,0],[.25,0,0]),f(s,t){const c=nuevo();c.tronco({cadera:[0,DEPIE-.02,-.01],pelvis:[.02],pecho:[.02+respira(t)-.015*s],cabeza:[.03]});parado(c,{w:.12,punta:.14});const cosas=[];for(const[l,k]of LADOS){brazoFK(c,l,k,{el:lerp(-.02,.1,s),ab:.07,fl:lerp(.16,2.3,s),rot:.05});cosas.push(...mancuerna(centro(c,l),mv(c.R[H[l].mano],MANO[l].pulgar)))}return{c,cosas}}},
triceps:{m:[5],gira:-2.2,sube:.08,r:ritmo([1.05,0,1],[.35,1,1],[1.8,1,0],[.2,0,0]),f(s,t){const c=nuevo();c.tronco({cadera:[0,DEPIE-.035,-.07],pelvis:[.16],pecho:[.17+respira(t)],cabeza:[.12]});parado(c,{w:.13,punta:.12});const M=[];for(const[l,k]of LADOS){brazoFK(c,l,k,{el:.2,ab:.06,fl:lerp(1.95,.1,s),rot:lerp(.34,.02,s)});M.push(centro(c,l))}
 const o=mezcla(M[0],M[1],.5),P=[0,2.12,.66],n=suma(o,por(unit(resta(P,o)),lerp(.2,.17,s)));return{c,cosas:[...cuerda(n,M.map(g=>suma(g,por(unit(resta(g,n)),.05)))),cable(n,P),...torre(0,.78,2.12,[0,0,-1],largo(resta(P,n))-.75)]}}},
carry:{m:[11,6,9],gira:.72,sube:.08,T:1.25,f(_,t){const c=zancada(t,{K:ANDA,T:1.25,cad:.29,alto:DEPIE-.023,lean:.03,bob:.018,brazos:.2,codo:.2,giroP:.05});const S=c.hombro('I'),g=[S[0]+.075,S[1]-.58,S[2]+.02+.02*Math.sin(2*PI*t/1.25)];c.mano('I',{agarre:g,pulgar:[0,0,1],palma:[-1,0,0],codo:[.3,0,-1]});const av=t*.79/1.25,L=2.4;return{c,cosas:[...mancuerna(g,[0,0,1],.082,.15),...Array.from({length:6},(_,i)=>{const z=((i/6*L-av)%L+L)%L-L/2,k=1-Math.abs(z)/(L/2);return caja([0,.0005,z],[.62*Math.min(1,k*3),.002,.022],.0008,'#ffffff',undefined,{sinSombra:1})})]}}},
multipower:{m:[13,12],gira:.82,sube:.12,r:empuje,f(s){const c=nuevo(),zb=.0,a=lerp(.04,.34,s),y=lerp(DEPIE-.03,.55,s);const cad=[0,y,0];c.tronco({cadera:cad,pelvis:[a+.04*s],pecho:[a],cabeza:[.02]});const b0=suma(c.p[2],c.dePecho([0,.315,-.075])),dz=zb-b0[2];c.tronco({cadera:[0,y,dz],pelvis:[a+.04*s],pecho:[a],cabeza:[.02]});const b=suma(c.p[2],c.dePecho([0,.315,-.075]));for(const[l,k]of LADOS)c.pie(l,{x:k*.17,z:.24,punta:.26});
 for(const[l,k]of LADOS)c.mano(l,{agarre:[k*.38,b[1],b[2]],pulgar:[-k,0,0],palma:[0,.25,1],codo:[k*.35,-1,-.5]});const Y=b[1],Z=b[2],cosas=[cil([-.86,Y,Z],[.86,Y,Z],.0145,AC,{br:.5})];for(const k of[1,-1])cosas.push(cil([k*.64,.03,Z],[k*.64,2.2,Z],.017,AC,{br:.5}),caja([k*.64,Y,Z],[.06,.1,.07],.012,NE),cil([k*.72,Y,Z],[k*.755,Y,Z],.2,'#c4c9d2',{br:.3}),cil([k*.757,Y,Z],[k*.785,Y,Z],.15,NE),caja([k*.64,.03,Z],[.08,.05,1],.015),caja([k*.64,1.1,Z-.42],[.06,2.2,.06],.012),caja([k*.64,2.2,Z-.2],[.07,.07,.5],.015));cosas.push(cil([-.64,2.2,Z-.42],[.64,2.2,Z-.42],.025),...banco(dz-.75+0,dz-.12,.43).map(q=>q));
 return{c,cosas:cosas.slice(0,-1).concat(banco(-.72,-.14,.43))}}},
deadbug:{m:[11],gira:1.18,sube:.42,r:ritmo([1,0,1],[.0,1,1],[1,1,0]),T:4,f(s,t){const izq=(t%4)<2,c=nuevo(),a=-PI/2;c.tronco({cadera:[0,.125,.1],pelvis:[a],pecho:[a+.03],cabeza:[a+.1]});for(const[l,k]of LADOS){const act=(l==='I')===izq,b=act?s:0,p=act?0:s;const el=lerp(PI/2,PI-.2,b);brazoFK(c,l,k,{el,ab:.02,fl:.05,cierre:.12});c.piernaFK(l,lerp(PI/2,.1,p),lerp(PI/2,.06,p),.03,lerp(-.1,.1,p))}return{c,cosas:[caja([0,-.006,-.1],[.75,.02,1.95],.008,'#2b2f38')]}}},
puente:{m:[12,14],gira:1.15,sube:.24,r:ritmo([1.05,0,1],[.6,1,1],[1.7,1,0],[.25,0,0]),f(s){const c=nuevo(),L=.454,hz=-.46,y=lerp(.13,.375,s),be=Math.asin((y-.13)/L),z=hz+L*Math.cos(be);c.tronco({cadera:[0,y,z],pelvis:[-PI/2-be*1.08],pecho:[-PI/2-be*.92],cabeza:[-PI/2+.14]});c.pie('I',{x:.1,z:.42,punta:.04,rodilla:[.05,1,.35]});const kn=c.p[H.I.tibia],mu=unit(resta(kn,c.p[H.I.muslo]));
 const h=c.p[H.D.muslo],ang=Math.atan2(mu[1],mu[2]);c.tobillo('D',suma(h,por([-.01,Math.sin(ang),Math.cos(ang)],(MUS+TIB)*.985)),giroEje([1,0,0],-ang-PI/2+.25+PI/2-.0-.35),[0,1,-.2]);for(const[l,k]of LADOS)c.mano(l,{agarre:[k*.34,.05,hz+.5],pulgar:[-k*.9,0,.45],palma:[0,-1,0],codo:[k,.12,-.1],cierre:.08});return{c,cosas:[caja([0,-.006,-.08],[.78,.02,1.95],.008,'#2b2f38')]}}},
extension:{m:[5],gira:2.2,sube:.1,r:ritmo([1.8,0,1],[.2,1,1],[1.1,1,0],[.4,0,0]),f(s,t){const c=nuevo();c.tronco({cadera:[0,DEPIE-.025,0],pelvis:[0],pecho:[-.03+respira(t)],cabeza:[.06]});parado(c,{w:.13,punta:.14});const S=c.hombro('I'),e=[.155,S[1]+.265,S[2]+.075],f=lerp(.16,2.05,s),w=suma(e,por([0,Math.cos(f),-Math.sin(f)],ANT)),d=unit(resta(w,e)),g=suma([0,w[1],w[2]],suma(por(d,.07),[0,0,-.0]));for(const[l,k]of LADOS)c.mano(l,{agarre:[k*.045,g[1],g[2]],pulgar:mezcla([-k*.9,.1,-.35],[-k*.4,-.8,.45],s),palma:suma([-k*.25,0,0],d),codo:[k*.35,.35,1],cierre:.45,escapula:[.06,.1]});return{c,cosas:mancuerna(suma(g,[0,-.075,-.01]),[0,1,0],.06,.12)}}},
eliptica:{m:[],gira:-1.0,sube:.08,T:1.5,f(_,t){const w=2*PI*t/1.5,c=nuevo(),cosas=[];c.tronco({cadera:[.01*Math.sin(w),DEPIE+.145+.012*Math.cos(2*w),-.06],pelvis:[.08,.05*Math.sin(w),0],pecho:[.1,-.03*Math.sin(w),0],cabeza:[.03]});for(const[l,k]of LADOS){const p=w+(k>0?0:PI),z=.02+.21*Math.cos(p),y=.23+.085*Math.sin(p),al=.18*Math.max(0,-Math.cos(p+.6));c.pie(l,{x:k*.12,z,y,punta:.03,alza:al});cosas.push(caja([k*.12,y-.018,z+.04],[.13,.03,.36],.012,NE,giroEje([1,0,0],al*.4)),cil([k*.12,y-.03,z+.18],[k*.12,.36+.09*Math.sin(p),.92+.05*Math.cos(p)],.022),cil([k*.12,.36+.09*Math.sin(p),.92+.05*Math.cos(p)],[k*.05,.36,.92],.02,AC));c.mano(l,{agarre:[k*.2,1.2,.42],pulgar:[-k*.25,1,.1],palma:[-k,0,.1],codo:[k*.5,-1,-.2]});cosas.push(cil([k*.2,1.1,.45],[k*.2,1.3,.4],.018,NE),cil([k*.2,1.1,.45],[0,1.02,.68],.018))}
 cosas.push(cil([-.05,.36,.92],[.05,.36,.92],.23,GR),cil([-.055,.36,.92],[.055,.36,.92],.12,'#c4c9d2'),cil([0,.36,.92],[0,1.28,.66],.035),caja([0,1.36,.64],[.3,.2,.04],.02,NE,giroEje([1,0,0],-.4)),cil([0,.04,-.55],[0,.04,1.15],.035),cil([-.28,.04,1.12],[.28,.04,1.12],.032),cil([-.28,.04,-.52],[.28,.04,-.52],.032));return{c,cosas}}},
pared:{m:[2,9],luz:.6,gira:2.0,sube:.1,r:ritmo([1.5,0,1],[.3,1,1],[1.5,1,0],[.3,0,0]),f(s){const c=nuevo(),zw=.36,ey=lerp(-.09,.2,s),ex=.015,dz=Math.sqrt(BR*BR-ey*ey-ex*ex);const pz=a=>{c.tronco({cadera:[0,DEPIE-.012,a],pelvis:[.03],pecho:[.03],cabeza:[-.06]})};pz(0);const poner=()=>{for(const[l,k]of LADOS){c.escapula(l,lerp(.02,.2,s),.1)}};poner();const falta=(zw-.045)-(c.hombro('I')[2]+dz);pz(falta);for(const[l,k]of LADOS)c.pie(l,{x:k*.1,z:-.03,punta:.08});
 for(const[l,k]of LADOS){c.escapula(l,lerp(.02,.2,s),.1);const S=c.hombro(l),E=[S[0]+k*ex,S[1]+ey,zw-.045];c.mano(l,{muneca:suma(E,[k*.012,ANT*.998,0]),pulgar:[-k*.25,0,-1],palma:[-k,0,.25],codo:[k*.1,-1,.45],cierre:.1})}return{c,cosas:[caja([0,1.1,zw+.05],[1.5,2.2,.1],.004,'#dfe3ea',undefined,{sinSombra:1})]}}},
bisagra:{m:[14,12],gira:1.95,sube:.08,r:ritmo([1.5,0,1],[.25,1,1],[1.2,1,0],[.35,0,0]),f(s){const c=bisagra(nuevo(),s,{max:1.2,atras:.28,baja:.05,w:.12});for(const[l,k]of LADOS){const h=c.p[H[l].muslo],R=c.R[0],g=suma(h,mv(R,[k*.062,.075,.095]));c.mano(l,{agarre:suma(g,mv(R,[k*.01,0,0])),pulgar:mv(R,[k*.2,1,.1]),palma:mv(R,[-k*.35,0,-1]),codo:mv(R,[k,.1,-.8]),cierre:.15})}return{c,cosas:[]}}},
tobillo:{m:[15],luz:.6,gira:1.95,sube:.08,r:ritmo([1.2,0,1],[.5,1,1],[1.2,1,0],[.35,0,0]),f(s){const c=nuevo(),zw=.5;c.tronco({cadera:[0,DEPIE-.115-.03*s,lerp(-.075,.03,s)],pelvis:[.12],pecho:[.1],cabeza:[.02]});c.pie('I',{x:.09,z:.19,punta:0,rodilla:[.02,0,1]});c.pie('D',{x:-.09,z:-.4,punta:.06,alza:lerp(.33,.46,s)});for(const[l,k]of LADOS)c.mano(l,{agarre:[k*.2,1.28,zw-.022],pulgar:[-k,.25,0],palma:[0,0,1],codo:[k*.5,-1,-.2],cierre:.04});return{c,cosas:[caja([0,1.1,zw+.05],[1.5,2.2,.1],.004,'#dfe3ea',undefined,{sinSombra:1})]}}},
andar:{m:[],gira:-1.0,sube:.1,T:1.15,f(_,t){return{c:zancada(t,{K:ANDA,T:1.15,cad:.29,alto:DEPIE-.023,lean:.04,bob:.019,brazos:.34,codo:.3}),cosas:cinta(0,t*.79/1.15)}}},
cuesta:{m:[12,15],gira:-1.0,sube:.1,T:.98,f(_,t){return{c:zancada(t,{K:ANDA,T:.98,cad:.29,alto:DEPIE-.028,lean:.16,inc:.075,bob:.02,brazos:.5,codo:1.1}),cosas:cinta(.075,t*.79/.98)}}},
correr:{m:[13,15],gira:-1.05,sube:.09,T:.7,f(_,t){return{c:zancada(t,{K:CORRE,T:.7,cad:.33,alto:DEPIE-.045,lean:.13,inc:.012,bob:.03,brazos:.62,codo:1.5,giroP:.13,w:.06}),cosas:cinta(.012,t*1.95)}}}
};
// Escena de un ejercicio en el segundo t
const escena=(id,t)=>{const M=MOV[id],s=M.r?M.r(t):0,e=M.f(s,t);e.musculos=M.m;return e};
const ciclo=id=>MOV[id].T||MOV[id].r.T;
// Ritmos: los tiempos caen en cuadros enteros (30 por segundo) y la subida repite los de la bajada, para calcular menos cuadros
const RITMOS={goblet:[[2,0,1],[.2,1,1],[1,1,0],[.4,0,0]],
 inclinado:[[2,0,1],[.2,1,1],[1,1,0],[.4,0,0]],
 rumano:[[2,0,1],[.2,1,1],[1,1,0],[.4,0,0]],
 plano:[[2,0,1],[.2,1,1],[1,1,0],[.4,0,0]],
 multipower:[[2,0,1],[.2,1,1],[1,1,0],[.4,0,0]],
 remo:[[1,0,1],[.4,1,1],[2,1,0],[.3,0,0]],
 remoPolea:[[1,0,1],[.4,1,1],[2,1,0],[.3,0,0]],
 pallof:[[1.2,0,1],[1,1,1],[1.2,1,0],[.4,0,0]],
 levantarse:[[19/30,0,1],[.5,1,1],[1.9,1,0],[.5,0,0]],
 pull:[[56/30,1,0],[.2,0,0],[28/30,0,1],[1,1,1]],
 stepup:[[1.3,0,1],[.4,1,1],[1.3,1,0],[.4,0,0]],
 curl:[[28/30,0,1],[.3,1,1],[56/30,1,0],[.3,0,0]],
 triceps:[[28/30,0,1],[.4,1,1],[56/30,1,0],[.2,0,0]],
 extension:[[56/30,0,1],[.2,1,1],[28/30,1,0],[.4,0,0]],
 puente:[[.9,0,1],[.6,1,1],[1.8,1,0],[.3,0,0]],
 pared:[[1.5,0,1],[.3,1,1],[1.5,1,0],[.3,0,0]],
 bisagra:[[1.4,0,1],[.3,1,1],[1.4,1,0],[.4,0,0]],
 tobillo:[[1.2,0,1],[.5,1,1],[1.2,1,0],[.4,0,0]]};
for(const id in RITMOS)MOV[id].r=ritmo(...RITMOS[id]);
// Cuánto se cierra cada mano (1, agarrada; 0, abierta): lo usa anima2.py para los dedos
{const q=Cuerpo.prototype.mano;Cuerpo.prototype.mano=function(l,o){(this.cie=this.cie||{})[l]=o.cierre??1;return q.call(this,l,o)}}
{const f0=MOV.puente.f,m0=Cuerpo.prototype.mano;MOV.puente.f=function(s,t){Cuerpo.prototype.mano=function(l,o){const k=l==='I'?1:-1;return m0.call(this,l,{...o,agarre:[o.agarre[0],.010,o.agarre[2]],codo:[k,-.2,-.1],cierre:.32})};try{return f0(s,t)}finally{Cuerpo.prototype.mano=m0}}}
