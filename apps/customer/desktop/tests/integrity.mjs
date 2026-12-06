import { readdir, readFile, lstat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const desktop = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(desktop, '../../..');
const baseline = JSON.parse(await readFile(path.join(desktop,'artifacts/protected-baseline.json'),'utf8'));
const ignored = new Set(['.git','node_modules','dist','.cache','.vite']);
const actual = {};
async function scan(dir) {
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    const full=path.join(dir,entry.name);
    const rel=path.relative(root,full).split(path.sep).join('/');
    if(rel==='apps/customer/desktop') continue;
    if(entry.isDirectory() && ignored.has(entry.name)) continue;
    const info=await lstat(full);
    if(info.isSymbolicLink()) {actual[rel]='SYMLINK: not followed';continue;}
    if(info.isDirectory()) await scan(full);
    else if(info.isFile()) actual[rel]=createHash('sha256').update(await readFile(full)).digest('hex');
    else actual[rel]='UNSUPPORTED FILE TYPE';
  }
}
await scan(root);
const diffs=[];
for(const [p,h] of Object.entries(baseline.files)){
 if(!(p in actual)) diffs.push(`REMOVED ${p}`);
 else if(actual[p]!==h) diffs.push(`CHANGED ${p} expected=${h} actual=${actual[p]}`);
}
for(const p of Object.keys(actual)) if(!(p in baseline.files)) diffs.push(`ADDED ${p}`);
if(diffs.length){ console.error(diffs.join('\n'));process.exitCode=1; }
else console.log(`PASS: ${Object.keys(actual).length} protected files match SHA-256 baseline.`);
