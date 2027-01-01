import {readFileSync} from 'node:fs';
const names=['cottage','market','workshop','power','water','park'];
let failed=false;
for(const name of names){
  try{
    const bytes=readFileSync(new URL('../public/assets/sprites/'+name+'.png',import.meta.url));
    if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.subarray(12,16).toString()!=='IHDR')throw new Error('not PNG');
    if(bytes.readUInt32BE(16)!==32||bytes.readUInt32BE(20)!==48)throw new Error('expected 32x48');
    if(bytes[25]!==6)throw new Error('expected RGBA PNG; export in RGB(A) mode');
    console.log('OK',name, '32×48 RGBA');
  }catch(e){console.error(name+': '+e.message);failed=true;}
}
if(failed)process.exitCode=1;
