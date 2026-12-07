// Run only with existing local Playwright + Chromium and desktop dev server.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
const desktop=fileURLToPath(new URL('../',import.meta.url));
let chromium;
try { ({chromium}=await import('playwright')); } catch { console.error('BLOCKED: local Playwright unavailable. No download attempted.');process.exit(1); }
const dir=path.join(desktop,'artifacts','stage03');await mkdir(dir,{recursive:true});
const catalog=JSON.parse(await readFile(path.join(desktop,'../src/api/mock/products.json'),'utf8'));
const product=catalog.find(p=>p.id==='ham-bacon');assert.ok(product);
const variant=product.variants[0];
const fixture={key:[product.id,variant?.id??'base'].join(':'),productId:product.id,variantId:variant?.id,modifierIds:[],quantity:1};
const base='http://127.0.0.1:5174/#';
const browser=await chromium.launch();const errors=[];
try {
 for(const [width,height] of [[1024,768],[1672,941],[1920,1080]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:5174'?r.continue():r.abort());
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   const go=route=>page.goto(base+route);
   await go('/promotions');await page.locator('.bmp-offers-grid').waitFor();
   assert.equal(await page.locator('.bmp-offer-card').count(),3);
   assert.equal(await page.locator('.bmp-offer-card--combo').count(),1);
   assert.equal(await page.locator('.bmp-offer-card--pickup').count(),1);
   assert.equal(await page.locator('.bmp-offer-card--code').count(),1);
   const text=await page.locator('.bmp-promotions-page').innerText();
   for(const expected of ['10%','PIZZA40','40 ₽','Специальная цена на набор пока не подключена','демонстрационном'])assert.ok(text.includes(expected),expected);
   for(const invalid of ['999 ₽','20%','Десерт в подарок'])assert.ok(!text.includes(invalid),invalid);
   await page.evaluate(async()=>{await document.fonts.ready;});
   const images=await page.locator('.bmp-offer-photo').evaluateAll(async els=>Promise.all(els.map(async el=>{const urls=[...getComputedStyle(el).backgroundImage.matchAll(/url\("?([^"\)]+)"?\)/g)].map(m=>m[1]);return urls.length>0&&(await Promise.all(urls.map(url=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i.naturalWidth>0);i.onerror=()=>resolve(false);i.src=url;})))).every(Boolean);})));assert.ok(images.every(Boolean),'offer image loads');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
   await page.screenshot({path:path.join(dir,`promotions-${width}x${height}.png`),fullPage:true,animations:'disabled'});
   for(const label of ['Собрать набор','Выбрать пиццу']){await page.getByRole('link',{name:label}).click();await page.waitForURL('**/#/menu/pizza');await go('/promotions');}
   await page.getByRole('button',{name:'Активировать PIZZA40'}).click();await page.waitForURL('**/#/menu/pizza');
   const persisted=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bmp-cart-v1')??'{}').state);
   assert.equal((await persisted()).promoCode,'PIZZA40');assert.equal((await persisted()).lines.length,0);
   await page.evaluate(line=>{localStorage.setItem('bmp-cart-v1',JSON.stringify({state:{lines:[line],promoCode:null},version:0}));},fixture);
   await go('/promotions');await page.reload();await page.getByRole('button',{name:'Активировать PIZZA40'}).click();await page.waitForURL('**/#/cart');
   assert.equal((await persisted()).promoCode,'PIZZA40');assert.deepEqual((await persisted()).lines,JSON.parse(JSON.stringify([fixture])));
   await page.reload();assert.equal((await persisted()).promoCode,'PIZZA40');
   await go('/promotions');await page.setViewportSize({width:1023,height:768});await page.locator('.bmp-desktop-notice').waitFor();assert.equal(await page.locator('.d-promotions-existing').count(),0);
   console.log(`PASS ${width}x${height}: actual offers, assets, actions, persisted code, desktop breakpoint`);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
