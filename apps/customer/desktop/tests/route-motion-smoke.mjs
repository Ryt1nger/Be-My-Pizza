// Run against the local desktop preview. No dependencies are installed here.
import assert from 'node:assert/strict';
const { chromium }=await import('playwright').catch(()=>{throw Error('BLOCKED: local Playwright unavailable');});
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1672,height:941},reducedMotion:'no-preference'});
try{
 await context.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:5174'?r.continue():r.abort());
 await context.addInitScript(()=>{
  const original=Element.prototype.animate;
  window.__bmpEntryEvents=[];
  Element.prototype.animate=function(frames,options){
   const animation=original.call(this,frames,options);
   if(animation.id==='bmp-route-entry')window.__bmpEntryEvents.push({path:location.hash,tag:this.tagName,delay:animation.effect.getTiming().delay,duration:animation.effect.getTiming().duration,main:!!this.closest('.d-main'),header:!!this.closest('.d-header')});
   return animation;
  };
 });
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const count=()=>page.evaluate(()=>window.__bmpEntryEvents.length);
 const waitFinished=()=>page.waitForFunction(()=>!document.querySelector('[data-bmp-route-entry-pending]')&&!document.getAnimations().some(a=>a.id==='bmp-route-entry'&&(a.playState==='running'||a.pending)));
 const waitEntry=async previous=>{await page.waitForFunction(n=>window.__bmpEntryEvents.length>n,previous);await waitFinished();};
 await page.goto('http://127.0.0.1:5174/#/');await waitEntry(0);
 const first=await page.evaluate(()=>window.__bmpEntryEvents);
 assert.ok(first.some(e=>e.tag==='H1'&&e.delay===60));
 assert.ok(first.some(e=>e.delay===140));
 assert.ok(first.every(e=>e.main&&!e.header&&e.duration===350&&[60,100,140,180].includes(e.delay)));
 assert.ok(first.every(e=>e.delay+e.duration<=530));
 const homeCount=await count();
 // Actual tab navigation must trigger entry; reload must also do so.
 await page.locator('.d-main-nav').getByRole('link',{name:'Акции',exact:true}).click();await waitEntry(homeCount);
 const offers=await page.evaluate(n=>window.__bmpEntryEvents.slice(n),homeCount);
 assert.ok(offers.some(e=>e.tag==='H1'&&e.delay===150));
 assert.ok(offers.every(e=>e.duration===700));
 const offersCount=await count();
 await page.locator('.d-main-nav').getByRole('link',{name:'Главная',exact:true}).click();await waitEntry(offersCount);
 const again=await page.evaluate(n=>window.__bmpEntryEvents.slice(n),offersCount);
 assert.ok(again.some(e=>e.tag==='H1'&&e.delay===60));
 assert.ok(again.every(e=>e.duration===350));
 let previous=await count();
 await page.locator('.d-main-nav').getByRole('link',{name:'Поддержка',exact:true}).click();await waitEntry(previous);
 previous=await count();
 await page.goto('http://127.0.0.1:5174/#/menu/pizza');await waitEntry(previous);
 // Filtering on the same route must not start another entry sequence.
 previous=await count();
 await page.getByRole('button',{name:'Мясные',exact:true}).click();await page.waitForTimeout(1400);assert.equal(await count(),previous);
 await page.getByRole('button',{name:'Все пиццы',exact:true}).click();await page.waitForTimeout(1400);assert.equal(await count(),previous);
 // Header dropdown is not a page entry.
 await page.locator('.d-main-nav').getByRole('button',{name:'Меню',exact:true}).click();await page.waitForTimeout(900);assert.equal(await count(),previous);
 await page.keyboard.press('Escape');
 await page.reload();await waitEntry(0);
 await page.emulateMedia({reducedMotion:'reduce'});previous=await count();
 await page.locator('.d-main-nav').getByRole('link',{name:'Главная',exact:true}).click();await page.waitForTimeout(1500);
 assert.equal(await count(),previous);assert.equal(await page.locator('[data-bmp-route-entry-pending]').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS: delayed entry on load/reload/routes; no filter/dropdown replay; reduced motion');
}finally{await context.close();await browser.close();}
