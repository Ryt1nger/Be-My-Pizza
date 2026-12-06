// Run only with existing locally installed Playwright and browser, dev server on 5174.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir,readFile } from 'node:fs/promises';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(desktop,'artifacts','stage02');await mkdir(out,{recursive:true});
let chromium;try{({chromium}=await import('playwright'));}catch{console.error('BLOCKED: local Playwright unavailable. No download attempted.');process.exit(1);}
const products=JSON.parse(await readFile(path.join(desktop,'../src/api/mock/products.json'),'utf8'));
const product=products.find(p=>p.id==='ham-bacon');assert.ok(product);
const browser=await chromium.launch();
const errors=[];
try{
 for(const [width,height] of [[1024,768],[1671,941],[1920,1080]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:5174'?r.continue():r.abort());
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   const go=route=>page.goto('http://127.0.0.1:5174/#'+route);
   const capture=async name=>{await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.decode().catch(()=>{})));});await page.screenshot({path:path.join(out,`${name}-${page.viewportSize().width}x${page.viewportSize().height}.png`),animations:'disabled'});};
   const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
   await go('/menu');await page.locator('.d-category-card').first().waitFor();
   assert.equal(await page.locator('.d-category-card').count(),3);
   for(const [slug,category] of [['pizza','Пиццы'],['snacks','Закуски'],['drinks','Напитки']]){const n=products.filter(p=>p.category===category).length;assert.ok((await page.locator(`.d-category-card[href$="/${slug}"] .d-category-count`).innerText()).startsWith(n+' '));}
   await overflow();await capture('menu');
   await page.getByRole('searchbox',{name:'Поиск по всему меню'}).fill('Маргарита');await page.locator('.d-catalog-search-grid .d-product').first().waitFor();assert.ok(await page.locator('.d-catalog-search-grid').innerText().then(s=>s.includes('Маргарита')));
   await page.getByRole('searchbox',{name:'Поиск по всему меню'}).fill('zzzz-test-none');await page.getByText('Ничего не найдено',{exact:true}).waitFor();
   await page.getByRole('button',{name:'Очистить поиск'}).click();await page.locator('.d-category-card[href$="/pizza"]').click();
   await page.locator('.bmp-pizza-card').first().waitFor();assert.equal(await page.locator('.bmp-pizza-card').count(),products.filter(p=>p.category==='Пиццы').length);await capture('pizza-category');
   await page.locator('.bmp-menu-sort-control select').selectOption('price-asc');const prices=await page.locator('.bmp-pizza-card .bmp-price').allTextContents();const numeric=prices.map(p=>Number(p.replace(/\D/g,'')));assert.deepEqual(numeric,[...numeric].sort((a,b)=>a-b));
   const favorite=page.getByRole('button',{name:'Добавить '+product.name+' в избранное'});await favorite.click();
   await go('/favorites');await page.locator('.bmp-favorites-grid .bmp-pizza-card').first().waitFor();assert.equal(await page.locator('.bmp-favorites-grid .bmp-pizza-card').count(),1);await page.reload();await page.locator('.bmp-favorites-grid .bmp-pizza-card').first().waitFor();
   if(width===1671)await page.setViewportSize({width:1672,height});
   await go('/product/'+product.id);const dialog=page.getByRole('dialog');await dialog.getByRole('heading',{name:product.name}).waitFor();assert.equal(await dialog.count(),1);assert.equal(await page.locator('#root').getAttribute('inert'),'');await capture('product-modal');
   const rect=await dialog.boundingBox();assert.ok(rect&&rect.x>=0&&rect.y>=0&&rect.x+rect.width<=page.viewportSize().width+1&&rect.y+rect.height<=height+1);
   const variant=product.variants[0];if(variant)await dialog.getByRole('button',{name:variant.title,exact:true}).click();
   const add=dialog.locator('.bmp-product-add');await add.click();await dialog.getByRole('button',{name:'Увеличить количество'}).waitFor();await dialog.getByRole('button',{name:'Увеличить количество'}).click();
   const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('bmp-cart-v1')??'{}').state);assert.equal(state.lines.length,1);assert.equal(state.lines[0].productId,product.id);assert.equal(state.lines[0].quantity,2);
   await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});assert.equal(await page.locator('#root').getAttribute('inert'),null);
   await go('/product/'+product.id);await page.getByRole('dialog').getByRole('heading',{name:product.name}).waitFor();await page.setViewportSize({width:1023,height:768});await page.locator('.bmp-desktop-notice').waitFor();assert.equal(await page.getByRole('dialog').count(),0);assert.equal(await page.locator('body').getAttribute('data-bmp-desktop-active'),null);assert.equal(await page.locator('#root').getAttribute('inert'),null);
   console.log(`PASS ${width}x${height}: categories/search/sort/favorite persistence/deep-link/cart quantity/modal cleanup`);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
