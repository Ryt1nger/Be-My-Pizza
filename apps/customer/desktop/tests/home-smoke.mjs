// Optional: only run with an already installed local Playwright and Chromium.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
const desktop=fileURLToPath(new URL('../',import.meta.url));
let chromium;
try { ({chromium}=await import('playwright')); } catch { console.error('BLOCKED: local Playwright unavailable. No download attempted.');process.exit(1); }
const screenshots=path.join(desktop,'artifacts','stage01');await mkdir(screenshots,{recursive:true});
const catalog=JSON.parse(await readFile(path.join(desktop,'../src/api/mock/products.json'),'utf8'));
const browser=await chromium.launch();
const errors=[];
try {
 for(const [width,height] of [[1024,768],[1672,941],[1920,1080]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:5174'?r.continue():r.abort());
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   await page.goto('http://127.0.0.1:5174/#/');
   await page.locator('#d-popular-track > article').first().waitFor();
   await page.evaluate(async()=>{await document.fonts.ready;for(const img of document.querySelectorAll('.bmp-desktop img'))img.loading='eager';await Promise.all([...document.querySelectorAll('.bmp-desktop img')].map(img=>img.decode().catch(()=>{})));});
   assert.equal(await page.locator('#d-popular-track > article').count(),catalog.length);
   for(const p of catalog)assert.equal(await page.locator('#d-popular-track > article').filter({has:page.getByRole('button',{name:p.name,exact:true})}).count(),1);
   const track=page.locator('#d-popular-track');
   assert.equal(await page.locator('.d-home').getAttribute('data-desktop-release'),'V10');
   const heroBounds=await page.locator('.d-hero-art').evaluate(el=>({right:el.getBoundingClientRect().right,viewport:document.documentElement.clientWidth,loaded:el.querySelector('img')?.naturalWidth}));
   assert.ok(Math.abs(heroBounds.right-heroBounds.viewport)<=1,'hero reaches viewport right edge');
   assert.equal(heroBounds.loaded,1672,'existing approved hero image');
   const homeSurfaces=await track.locator(':scope > article').evaluateAll(cards=>cards.map(card=>getComputedStyle(card).backgroundImage));
   assert.ok(homeSurfaces.every(bg=>bg.includes('rgb(250, 238, 228)')&&bg.includes('rgb(255, 248, 241)')),'warm cream homepage cards');
   assert.equal(await track.locator(':scope > .bmp-pizza-card').count(),catalog.filter(p=>p.category==='Пиццы').length);
   assert.equal(await track.evaluate(el=>getComputedStyle(el).display),'flex');
   assert.equal(await track.evaluate(el=>getComputedStyle(el).overflowX),'hidden');
   assert.equal(await track.evaluate(el=>getComputedStyle(el).scrollbarWidth),'none');
   assert.equal(await track.getAttribute('tabindex'),null);
   const previous=page.getByRole('button',{name:'Предыдущие товары'}),next=page.getByRole('button',{name:'Следующие товары'});
   await page.waitForFunction(()=>!document.querySelector('[aria-label="Следующие товары"]').disabled);
   assert.equal(await previous.isDisabled(),true);assert.equal(await next.isEnabled(),true);
   await next.click();await page.waitForFunction(()=>document.querySelector('#d-popular-track').scrollLeft>2);
   await page.waitForFunction(()=>!document.querySelector('[aria-label="Предыдущие товары"]').disabled);assert.equal(await previous.isEnabled(),true);
   await track.evaluate(el=>{el.scrollLeft=el.scrollWidth;});
   await page.waitForFunction(()=>document.querySelector('#d-popular-track').scrollWidth-document.querySelector('#d-popular-track').clientWidth-document.querySelector('#d-popular-track').scrollLeft<2);
   await page.waitForFunction(()=>document.querySelector('[aria-label="Следующие товары"]').disabled);assert.equal(await next.isDisabled(),true);
   await track.evaluate(el=>{el.scrollLeft=0;});
   await page.waitForFunction(()=>document.querySelector('#d-popular-track').scrollLeft<2);
   const cardWidth=await page.locator('#d-popular-track > article').first().evaluate(el=>el.getBoundingClientRect().width);
   const trackWidth=await track.evaluate(el=>el.clientWidth);
   const gap=await track.evaluate(el=>parseFloat(getComputedStyle(el).columnGap));
   const columns=width>=1400?3:2;
   assert.ok(Math.abs(cardWidth-(trackWidth-(columns-1)*gap)/columns)<2,'catalog-sized cards');
   for(const id of ['ham-bacon','four-cheeses','pepperoni','margherita']){const p=catalog.find(x=>x.id===id);assert.ok(p);const card=page.locator('#d-popular-track > article').filter({has:page.getByRole('button',{name:p.name,exact:true})});assert.equal(await card.count(),1);assert.ok((await card.innerText()).includes(`${p.priceRub} ₽`));}
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'horizontal overflow');
   assert.equal(await page.locator('.bmp-desktop img').evaluateAll(imgs=>imgs.every(img=>img.complete&&img.naturalWidth>0)),true,'broken images');
   assert.equal(await page.locator('.d-header-inner').evaluate(el=>[...el.children].filter(c=>c.getBoundingClientRect().width>0).every(c=>c.getBoundingClientRect().right<=el.getBoundingClientRect().right+1)),true,'header overflow');
   await page.screenshot({path:path.join(screenshots,`home-${width}x${height}.png`),fullPage:true,animations:'disabled'});
   await page.getByRole('button',{name:'Меню',exact:true}).click();assert.equal(await page.locator('.d-dropdown a').count(),4);await page.keyboard.press('Escape');assert.equal(await page.locator('.d-dropdown').count(),0);
   await page.getByRole('button',{name:'Поиск по меню',exact:true}).click();await page.getByRole('searchbox',{name:'Поиск товаров'}).fill('Маргарита');await page.locator('.d-search-result').first().waitFor();await page.keyboard.press('Escape');
   const p=catalog.find(x=>x.id==='ham-bacon');const favorite=page.getByRole('button',{name:'Добавить '+p.name+' в избранное'});await favorite.click();assert.equal(await page.getByRole('button',{name:'Убрать '+p.name+' из избранного'}).getAttribute('aria-pressed'),'true');
   await page.getByRole('button',{name:'Выбрать '+p.name}).click();await page.getByRole('dialog').waitFor();assert.equal(await page.getByRole('dialog').count(),1);await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'detached'});assert.equal(await page.locator('#root').getAttribute('inert'),null);
   await page.goto('http://127.0.0.1:5174/#/menu/pizza');
   const menuCard=page.locator('.bmp-menu-products-grid > .bmp-pizza-card').first();await menuCard.waitFor();
   const menuWidth=await menuCard.evaluate(el=>el.getBoundingClientRect().width);
   assert.ok(Math.abs(cardWidth-menuWidth)<2,'home uses same width as actual menu');
   await page.setViewportSize({width:1023,height:768});await page.locator('.bmp-desktop-notice').waitFor();assert.equal(await page.locator('.bmp-desktop').count(),0);assert.equal(await page.locator('body').getAttribute('data-bmp-desktop-active'),null);
   console.log(`PASS ${width}x${height}: home layout, assets, menu, search, favorite, modal close, breakpoint.`);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[],'browser errors');
}finally{await browser.close();}
