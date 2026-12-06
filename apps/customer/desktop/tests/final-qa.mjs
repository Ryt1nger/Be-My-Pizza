// Owner-run final QA. No installations, Git, real orders, or external contact.
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(desktop,'artifacts');const tmp=path.join(out,'tmp');await mkdir(tmp,{recursive:true});
const env={...process.env,TMPDIR:tmp,TEMP:tmp,TMP:tmp};
const results=[];let server;
const record=(name,status,detail='')=>{results.push({name,status,detail});console.log(`${status}: ${name}${detail?' — '+detail:''}`);};
const run=(name,args)=>{const r=spawnSync(process.execPath,args,{cwd:desktop,env,stdio:'inherit'});record(name,r.status===0?'PASS':'FAIL',r.error?.message??`exit ${r.status}`);return r.status===0;};
try{
 if(!run('protected baseline before',['tests/integrity.mjs']))throw new Error('Protected source mismatch: stop; do not restore automatically.');
 if(!run('dependency probe',['run.mjs','check-deps']))throw new Error('Required parent-local dependencies are missing.');
 if(!run('strict typecheck',['run.mjs','typecheck']))throw new Error('TypeScript failed.');
 if(!run('production desktop build',['run.mjs','build']))throw new Error('Vite build failed.');
 let playwright;
 try{playwright=await import('playwright');const b=await playwright.chromium.launch();await b.close();record('Chromium availability','PASS');}catch(e){record('Browser verification','BLOCKED',String(e));throw new Error('Local Playwright/Chromium required; no download attempted.');}
 // Do not connect to an unrelated process already using 5174.
 try{await fetch('http://127.0.0.1:5174/',{signal:AbortSignal.timeout(700)});throw new Error('Port 5174 is already in use; stop the old server first.');}catch(e){if(e.message.startsWith('Port 5174'))throw e;}
 server=spawn(process.execPath,['run.mjs','preview'],{cwd:desktop,env,stdio:'inherit'});
 let ready=false;for(let i=0;i<60;i++){if(server.exitCode!==null)break;try{const r=await fetch('http://127.0.0.1:5174/',{signal:AbortSignal.timeout(1000)});if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,500));}
 if(!ready){record('built preview start','FAIL');throw new Error('Preview did not start.');}record('built preview start','PASS');
 for(const name of ['home','catalog','promotions','commerce','account','review','route-motion','menu-motion'])run(`${name} browser smoke`,[`tests/${name}-smoke.mjs`]);
 run('Chromium full matrix',['tests/final-matrix.mjs','chromium']);
 for(const name of ['firefox','webkit']){
  try{const b=await playwright[name].launch();await b.close();}catch(e){record(`${name} representative checks`,'BLOCKED',String(e));continue;}
  run(`${name} representative checks`,['tests/final-matrix.mjs',name]);
 }
}catch(e){record('QA execution','BLOCKED',String(e));}
finally{
 if(server&&server.exitCode===null){server.kill();await new Promise(r=>setTimeout(r,250));}
 run('protected baseline after',['tests/integrity.mjs']);
 const pathReport=path.join(out,'final-qa-results.json');await writeFile(pathReport,JSON.stringify({results,visualApproval:'NOT GIVEN',hostIntegration:'NOT TESTED'},null,2));
 console.log('Report: '+pathReport);process.exitCode=results.some(r=>r.status!=='PASS')?1:0;
}
