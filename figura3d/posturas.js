// Posturas de cada ejercicio, cuadro a cuadro, con el esqueleto del atleta (huesos.json, que escribe atleta.py).
//   node posturas.js <salida.json> <id> [cuadros por segundo]
const fs=require('fs'),vm=require('vm'),lee=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const huesos=()=>{const h=JSON.parse(lee('huesos.json')),j=k=>{const a=h[k][0];return[a[0],a[2],-a[1]]},R=Array(25);
 R[0]=[0,...j('upperleg01.L').slice(1)];R[1]=[0,1.075,-.005];R[2]=[0,1.150,-.011];R[3]=[0,...j('neck01').slice(1)];R[4]=[0,...j('head').slice(1)];
 ['clavicle','upperleg01','lowerleg01','foot','upperarm01','lowerarm01','wrist','finger3-1','finger3-2','finger1-1'].forEach((b,i)=>{R[15+i]=j(b+'.L');R[5+i]=j(b+'.R')});return R};
// Contexto con cuerpo.js y movimientos.js cargados: lo usan esta exportación y los tests
const carga=()=>{const c=vm.createContext({console,Math,Float32Array,Array,JSON});vm.runInContext('const MODELO={huesos:'+JSON.stringify(huesos())+'};\n'+lee('cuerpo.js')+'\n'+lee('movimientos.js'),c);return c};
const posturas=(id,fps=30)=>vm.runInContext(`(()=>{const id='${id}',fps=${fps},M=MOV[id],T=ciclo(id),n=Math.round(T*fps),f=[],av=new Set;
 for(let i=0;i<n;i++){const t=i/fps*(T/(n/fps)),e=escena(id,t),c=e.c;c.aviso.forEach(a=>av.add(String(a)));f.push({p:c.p,R:c.R,s:M.r?M.r(t):0,g:e.guia||null,c:e.cosas,k:[c.cie?.I??1,c.cie?.D??1]})}
 return{id,T,n,fps,rest:R0,mano:MANO,m:M.m,gira:M.gira,sube:M.sube,luz:M.luz||1,avisos:[...av],f}})()`,carga());
module.exports={carga,posturas};
if(require.main===module){const[,,sal,id,fps]=process.argv,o=posturas(id,+fps||30);console.error(o.id,'T',o.T,'cuadros',o.n,'avisos',o.avisos.slice(0,6));fs.writeFileSync(sal,JSON.stringify(o))}
