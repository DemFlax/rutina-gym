const {test}=require('node:test'),{execFileSync}=require('node:child_process');
test('los textos y dosis de datos.js son los de rutina.txt',()=>{execFileSync(process.execPath,[__dirname+'/comprobar.js'])});
