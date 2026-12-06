import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium,firefox,webkit } from 'playwright';
const base=process.env.BMP_TEST_URL||'http://127.0.0.1:4173/';
await mkdir('artifacts/responsive',{recursive:true});
const suites=[['chromium',chromium,[[1024,768],[1280,800],[1440,900],[1920,1080],[2560,1440]]],['firefox',firefox,[[1024,768],[1440,900]]],['webkit',webkit,[[1024,768],[1440,900]]]];
const errors=[];
const paths=['/','/menu','/menu/pizza','/menu/snacks','/menu/drinks','/promotions','/favorites','/cart','/checkout','/orders','/profile','/auth','/support','/delivery','/about','/bonuses','/terms','/privacy','/not-found'];
for(const [name,engine,sizes] of suites){
 const browser=await engine.launch();
 try{for(const [width,height] of sizes){
  const label=name+' '+width+'x'+height;
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await context.newPage();
  const go=async path=>{await page.goto(base+'#'+path);await page.locator('.bmp-desktop').waitFor();await page.locator('h1:visible').first().waitFor();};
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bmp-cart-v1')??'{}').state);
  const overflow=async route=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),label+' horizontal overflow '+route);};
  page.on('pageerror',err=>errors.push(label+' '+err.message));
  try{
   for(const route of paths){
    await go(route);
    assert.equal(await page.locator('.d-header').count(),1,label+' duplicate desktop shell '+route);
    assert.equal(await page.locator('.bmp-mobile-dock').count(),0,label+' mobile shell mounted '+route);
    assert.equal(await page.locator('main:visible').count(),1,label+' main landmark '+route);
    await overflow(route);
    if(name==='chromium'&&[1024,1440,1920].includes(width))await page.screenshot({path:'artifacts/responsive/desktop-'+width+'-'+(route.replaceAll('/','-')||'home')+'.png',fullPage:true,animations:'disabled'});
   }
   await go('/product/pepperoni');
   const dialog=page.locator('.bmp-product-sheet');
   await dialog.getByRole('heading',{name:'Пепперони'}).waitFor();
   assert.equal(await dialog.count(),1);
   await dialog.locator('.bmp-product-add').click();
   await dialog.locator('.bmp-product-counter').waitFor();
   await dialog.getByRole('button',{name:'Увеличить количество'}).click();
   await dialog.locator('.bmp-product-add').click();
   await page.locator('.bmp-cart-item').waitFor();
   assert.equal((await state()).lines[0].quantity,2);
   assert.equal(await page.locator('.d-header .d-cart').count(),0);
   await page.locator('.bmp-cart-item-title').click();
   await dialog.getByRole('heading',{name:'Пепперони'}).waitFor();
   await dialog.locator('.bmp-product-variant').nth(1).click();
   await dialog.getByRole('button',{name:/Сохранить изменения/}).click();
   await dialog.waitFor({state:'detached'});
   assert.equal((await state()).lines.length,1);
   assert.equal((await state()).lines[0].quantity,2);
   assert.equal((await state()).lines[0].variantId,'40');
   await page.locator('#bmp-promo-code').fill('PIZZA40');
   await page.getByRole('button',{name:'Применить'}).click();
   const total=await page.locator('.bmp-cart-total strong:last-child').innerText();
   await page.locator('.bmp-cart-checkout').click();
   await page.locator('#bmp-checkout-address').fill('Тестовый адрес');
   await page.locator('#bmp-checkout-phone').fill('+7 000 000 00 00');
   await page.getByRole('link',{name:'Вернуться в корзину'}).click();
   await page.locator('.bmp-cart-checkout').click();
   assert.equal(await page.locator('#bmp-checkout-address').inputValue(),'Тестовый адрес');
   await page.setViewportSize({width:390,height:844});
   await page.locator('.bmp-mobile-dock').waitFor();
   assert.equal(await page.locator('#bmp-checkout-address').inputValue(),'Тестовый адрес');
   assert.equal(await page.locator('.bmp-mobile-cart-bar').count(),0);
   await page.goto(base+'#/menu/pizza');
   await page.locator('.bmp-mobile-cart-bar').waitFor();
   await page.waitForFunction(()=>document.querySelector('.bmp-mobile-cart-bar strong')?.textContent?.includes('₽'));
   assert.equal(await page.locator('.bmp-mobile-cart-bar strong').innerText(),total);
   const button=await page.locator('.bmp-mobile-cart-bar').boundingBox();
   const dock=await page.locator('.bmp-mobile-dock').boundingBox();
   assert.ok(button.y+button.height<=dock.y,label+' cart overlaps bottom navigation');
   assert.equal(await page.locator('.bmp-header-action[aria-label^="Корзина"]').count(),0);
   await page.locator('.bmp-mobile-cart-bar').click();
   await page.locator('.bmp-cart-item').waitFor();
   await page.setViewportSize({width,height});
   await page.locator('.bmp-desktop').waitFor();
   assert.equal((await state()).lines.length,1);
   await page.locator('.bmp-cart-checkout').click();
   await page.locator('#bmp-checkout-address').fill('Тестовый адрес');
   await page.locator('.bmp-checkout-submit').click();
   await page.getByRole('heading',{name:'Заказ оформлен!'}).waitFor();
   assert.equal((await state()).lines.length,0);
   await page.goto(base+'#/menu/pizza');
   await page.locator('.bmp-pizza-card').first().waitFor();
   await page.setViewportSize({width:1023,height:768});
   await page.locator('.bmp-app-main').waitFor();
   assert.equal(await page.locator('.bmp-desktop-notice').count(),0);
   assert.equal(await page.locator('body[data-bmp-desktop-active]').count(),0);
   await page.setViewportSize({width,height});
   await go('/product/pepperoni');
   await dialog.waitFor();
   await page.setViewportSize({width:390,height:844});
   await dialog.waitFor();
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'detached'});
   assert.equal(await page.locator('#root').getAttribute('inert'),null);
   assert.equal(await page.evaluate(()=>document.body.style.overflow==='hidden'||document.documentElement.style.overflow==='hidden'),false);
   console.log('PASS',label);
  }catch(error){errors.push(label+' '+error.message);await page.screenshot({path:'artifacts/responsive/failed-integrated-'+name+'-'+width+'.png',fullPage:true}).catch(()=>{});}
  finally{await context.close();}
 }}finally{await browser.close();}
}
assert.deepEqual(errors,[]);
