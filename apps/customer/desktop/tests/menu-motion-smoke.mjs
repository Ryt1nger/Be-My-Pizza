// Actual application regression. Run against desktop preview on port 5174.
import assert from 'node:assert/strict';
const { chromium }=await import('playwright').catch(()=>{throw Error('BLOCKED: local Playwright unavailable');});
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:1672,height:941},reducedMotion:'no-preference'});
try{
 await context.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:5174'?r.continue():r.abort());
 await context.addInitScript(()=>{
  const original=Element.prototype.animate;window.__menuFlips=[];
  Element.prototype.animate=function(frames,options){const a=original.call(this,frames,options);if(a.id==='bmp-menu-flip')window.__menuFlips.push(a.effect.getTiming().duration);return a;};
 });
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:5174/#/menu/pizza');
 const grid=page.locator('.bmp-menu-products-grid:not([data-bmp-menu-motion-ghost])');
 const cards=grid.locator(':scope > article');
 await cards.first().waitFor();const total=await cards.count();assert.ok(total>1);
 await page.waitForFunction(()=>!document.querySelector('[data-bmp-menu-card-enter], [data-bmp-route-entry-pending]')&&!document.getAnimations().some(a=>a.id==='bmp-route-entry'&&(a.playState==='running'||a.pending)));
 // Photo hover is composited; product card geometry stays unchanged.
 const card=cards.first();const rect=await card.boundingBox();await card.hover();await page.waitForFunction(()=>getComputedStyle(document.querySelector('.bmp-menu-products-grid article img')).scale==='1.03');
 const next=await card.boundingBox();assert.deepEqual(next,rect);await page.mouse.move(0,0);
 const start=await page.evaluate(()=>window.__menuFlips.length);
 await page.locator('.bmp-menu-sort-control select').selectOption('price-asc');
 await page.waitForFunction(n=>window.__menuFlips.length>n,start);
 const prices=(await cards.locator('.bmp-price').allTextContents()).map(s=>Number(s.replace(/\D/g,'')));assert.deepEqual(prices,[...prices].sort((a,b)=>a-b));
 assert.ok(await page.evaluate(()=>window.__menuFlips.every(ms=>ms===340)));
 await page.getByRole('button',{name:'Мясные',exact:true}).click();
 assert.ok(await cards.count()<total,'Filter must immediately change actual grid');
 await page.waitForFunction(()=>!document.querySelector('[data-bmp-menu-motion-ghost]'));
 await page.getByRole('button',{name:'Все пиццы',exact:true}).click();assert.equal(await cards.count(),total);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>!document.querySelector('[data-bmp-menu-motion-ghost], [data-bmp-menu-card-enter]')&&!document.getAnimations().some(a=>a.id==='bmp-menu-flip'&&a.playState==='running'));
 const reduced=await page.evaluate(()=>window.__menuFlips.length);await page.locator('.bmp-menu-sort-control select').selectOption('price-desc');await page.getByRole('button',{name:'Мясные',exact:true}).click();assert.equal(await page.evaluate(()=>window.__menuFlips.length),reduced);
 assert.equal(await page.locator('[data-bmp-menu-motion-ghost], [data-bmp-menu-card-enter]').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS: desktop menu hover, immediate filter, FLIP sort, reduced motion');
}finally{await context.close();await browser.close();}
