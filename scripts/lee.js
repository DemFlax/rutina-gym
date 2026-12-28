// Lee el cuerpo de ecorche-body (npm): vértices, huesos y número de músculo de cada vértice.
const fs=require('fs');const b=fs.readFileSync(process.argv[3]);
const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n);
const T={5126:Float32Array,5121:Uint8Array,5125:Uint32Array,5123:Uint16Array},C={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};
const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],K=T[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0),l=a.count*C[a.type]*K.BYTES_PER_ELEMENT;return new K(new Uint8Array(bin.subarray(o,o+l)).buffer)};
module.exports={j,acc,pos:acc(0),nor:acc(1),col:acc(2),joi:acc(3),wei:acc(4),mus:acc(5),idx:acc(6),ibm:acc(7)};
