import {readFileSync} from 'node:fs';
const names=['cottage','market','workshop','power','water','park','maple','fir','bridge','leaf'];
let failed=false;
for(const name of names){
  try{
    const bytes=readFileSync(new URL('../public/assets/sprites/'+name+'.png',import.meta.url));
    if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.subarray(12,16).toString()!=='IHDR')throw new Error('not PNG');
    const [w,h]=name==='bridge'?[96,64]:['maple','fir','leaf'].includes(name)?[32,40]:[32,48];
    if(bytes.readUInt32BE(16)!==w||bytes.readUInt32BE(20)!==h)throw new Error('wrong canvas size');
    if(bytes[25]!==6)throw new Error('expected RGBA PNG; export in RGB(A) mode');
    console.log('OK',name, w+'×'+h+' RGBA');
  }catch(e){console.error(name+': '+e.message);failed=true;}
}
if(failed)process.exitCode=1;
