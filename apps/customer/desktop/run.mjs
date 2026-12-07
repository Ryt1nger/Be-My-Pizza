import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
const desktop=fileURLToPath(new URL('./',import.meta.url));
const customer=path.resolve(desktop,'..');
const root=path.resolve(customer,'../..');
const require=createRequire(import.meta.url);
const mode=process.argv[2]??'dev';
console.log('Be My Pizza Desktop V10 | '+mode+' | '+desktop);
const localRoots=[path.join(customer,'node_modules'),path.join(root,'node_modules')];
function local(spec){
 const resolved=require.resolve(spec);
 if(!localRoots.some(dir=>resolved.startsWith(dir+path.sep))) throw new Error(`Not a parent-local dependency: ${spec} -> ${resolved}`);
 return resolved;
}
const packages=['vite','@vitejs/plugin-react','react','react-dom','react-router-dom','@tanstack/react-query','zustand','lucide-react','tailwindcss','postcss','autoprefixer','typescript'];
const missing=[];
for(const pkg of packages){
 try{console.log(pkg,local(pkg));}catch(e){missing.push(pkg);}
}
if(missing.length){console.error('BLOCKED: parent-local dependencies unavailable: '+missing.join(', '));process.exit(1);}
if(mode==='check-deps') process.exit(0);
if(mode==='typecheck'){
 const r=spawnSync(process.execPath,[local('typescript/bin/tsc'),'-p',path.join(desktop,'tsconfig.json'),'--noEmit','--incremental','false'],{cwd:desktop,stdio:'inherit'});
 process.exit(r.status??1);
}
if(!['dev','build','preview'].includes(mode)) throw new Error('Use dev, build, preview, typecheck or check-deps');
const {createServer,build,preview}=await import('vite');
const {default:react}=await import('@vitejs/plugin-react');
const {default:tailwind}=await import('tailwindcss');
const {default:autoprefixer}=await import('autoprefixer');
const config={
 configFile:false,envFile:false,root:desktop,base:'/',
 publicDir:path.join(customer,'public'),
 cacheDir:path.join(desktop,'artifacts','vite-cache'),
 plugins:[react()],
 resolve:{alias:{'@':path.join(customer,'src'),'@desktop':path.join(desktop,'src')},dedupe:['react','react-dom','react-router','react-router-dom','@tanstack/react-query','zustand']},
 css:{postcss:{plugins:[tailwind(require('./tailwind.config.cjs')),autoprefixer()]}},
 server:{host:'127.0.0.1',port:5174,strictPort:true,fs:{allow:[root]}},
 preview:{host:'127.0.0.1',port:5174,strictPort:true},
 build:{outDir:path.join(desktop,'dist'),emptyOutDir:true}
};
if(mode==='build') await build(config);
else if(mode==='preview'){const server=await preview(config);server.printUrls();}
else{const server=await createServer(config);await server.listen();server.printUrls();}
