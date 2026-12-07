import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const manifest=JSON.parse(await readFile(path.join(desktop,'docs/RELEASE_V10.json'),'utf8'));
let failures=0;
for(const [relative,expected] of Object.entries(manifest.files)){
 try{
  const actual=createHash('sha256').update(await readFile(path.join(desktop,relative))).digest('hex');
  if(actual!==expected){console.error('DIFFERENT: '+relative);failures++;}
 }catch{console.error('MISSING: '+relative);failures++;}
}
if(failures){console.error('V10 not installed completely. Extract into the project root and replace desktop files.');process.exitCode=1;}
else console.log(`PASS: Desktop ${manifest.version} | ${Object.keys(manifest.files).length} files | ${desktop}`);
