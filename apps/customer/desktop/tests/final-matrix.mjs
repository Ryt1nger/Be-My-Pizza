// Full viewport/route smoke on an already running, built desktop preview.
// Local browser contexts only. All remote requests are blocked.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
import * as playwright from 'playwright';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(desktop,'artifacts','final-matrix');await mkdir(out,{recursive:true});
const base='http://127.0.0.1:5174';
const catalog=JSON.parse(await readFile(path.join(desktop,'../src/api/mock/products.json'),'utf8'));
const p=catalog.find(p=>p.id==='ham-bacon');assert.ok(p);
const variant=p.variants[0];
const line={key:[p.id,variant?.id??'base'].join(':'),productId:p.id,variantId:variant?.id,modifierIds:[],quantity:1};
const routes=[['home','/'],['menu','/menu'],['pizza','/menu/pizza'],['snacks','/menu/snacks'],['drinks','/menu/drinks'],['favorites','/favorites'],['promotions','/promotions'],['cart','/cart'],['checkout','/checkout'],['orders','/orders'],['auth','/auth'],['profile','/profile'],['support','/support'],['delivery','/delivery'],['about','/about'],['bonuses','/bonuses'],['terms','/terms'],['privacy','/privacy'],['not-found','/unknown-test-route']];
const engines=process.argv.slice(2).length?process.argv.slice(2):['chromium'];
for(const name of engines){
 assert.ok(['chromium','firefox','webkit'].includes(name),'unknown browser');
 const browser=await playwright[name].launch();
 const issues=[];
 try{
  const sizes=name==='chromium'?[[1024,768],[1280,720],[1366,768],[1440,900],[1670,941],[1671,941],[1672,941],[1920,1080],[2560,1440],[3840,2160]]:[[1024,768],[1672,941]];
  for(const [width,height] of sizes){
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
   await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
   await context.addInitScript(({line})=>{
    if(!sessionStorage.getItem('bmp-matrix-seeded')){
     localStorage.setItem('bmp-cart-v1',JSON.stringify({state:{lines:[line],promoCode:null},version:0}));
     localStorage.setItem('bmp-favorites',JSON.stringify({state:{ids:[line.productId]},version:0}));
     sessionStorage.setItem('bmp-matrix-seeded','true');
    }
   },{line});
   try{
    const page=await context.newPage();
    page.on('pageerror',e=>issues.push(`${name} ${width}x${height}: ${e}`));
    page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)issues.push(`${r.status()} ${r.url()}`);});
    const go=async route=>{await page.goto(base+'/#'+route);await page.locator('.bmp-desktop').waitFor();};
    const verify=async label=>{
     await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.decode().catch(()=>{})));});
     assert.equal(await page.locator('.d-header').count(),1,`${label}: single header`);
     assert.equal(await page.locator('main:visible').count(),1,`${label}: single main`);
     assert.equal(await page.locator('h1:visible').count(),1,`${label}: single h1`);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${label}: horizontal overflow`);
     assert.ok(await page.locator('.d-header-inner').evaluate(el=>{
      const rect=el.getBoundingClientRect();return [...el.children].filter(c=>c.getBoundingClientRect().width>0).every(c=>{const r=c.getBoundingClientRect();return r.left>=rect.left-1&&r.right<=rect.right+1;});
     }),`${label}: header overflow`);
     assert.ok(await page.locator('.bmp-desktop img:visible').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),`${label}: broken image`);
     if(name==='chromium'&&[1670,1671,1672].includes(width))await page.screenshot({path:path.join(out,`${label}-${width}x${height}.png`),animations:'disabled'});
    };
    for(const [label,route] of routes){await go(route);await verify(label);}
    // Generate confirmation using the original demo checkout action, not a fake order object.
    await go('/checkout');await page.locator('.bmp-checkout-submit').waitFor();
    await page.getByRole('button',{name:/Самовывоз/}).click();
    await page.locator('.bmp-checkout-submit').click();
    await page.waitForURL('**/#/orders/*');await page.getByRole('heading',{name:'Заказ оформлен!'}).waitFor();
    await verify('confirmation');
    await go('/product/'+encodeURIComponent(p.id));const dialog=page.getByRole('dialog');await dialog.getByRole('heading',{name:p.name}).waitFor();assert.equal(await dialog.count(),1);
    await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});assert.equal(await page.locator('#root').getAttribute('inert'),null);
    await go('/auth');await page.getByRole('button',{name:'Поиск по меню',exact:true}).click();await page.getByRole('searchbox',{name:'Поиск товаров'}).fill(p.name);await page.locator('.d-search-result').first().click();await dialog.waitFor();await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>document.body.style.overflow==='hidden'||document.documentElement.style.overflow==='hidden'),false,'auth lock leaked after search');
    await page.setViewportSize({width:1023,height:768});await page.locator('.bmp-desktop-notice').waitFor();assert.equal(await page.locator('body').getAttribute('data-bmp-desktop-active'),null);
    await page.setViewportSize({width,height});await page.locator('.bmp-desktop').waitFor();
    console.log(`PASS ${name} ${width}x${height}: route matrix, demo confirmation, modal, breakpoint`);
   }finally{await context.close();}
  }
  assert.deepEqual(issues,[],'browser errors or local HTTP failures');
 }finally{await browser.close();}
}
