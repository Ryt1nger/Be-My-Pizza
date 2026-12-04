// Run only with an existing local Playwright + Chromium and desktop dev server.
// Isolated browser storage, synthetic orders only; no external network requests.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(desktop,'artifacts','stage04');await mkdir(out,{recursive:true});
let chromium;try{({chromium}=await import('playwright'));}catch{console.error('BLOCKED: local Playwright unavailable. No download attempted.');process.exit(1);}
const products=JSON.parse(await readFile(path.join(desktop,'../src/api/mock/products.json'),'utf8'));
const pizza=products.find(p=>p.id==='pepperoni'),cheese=products.find(p=>p.id==='four-cheeses');assert.ok(pizza&&cheese);
const makeLine=(p,quantity,modifierIds=[])=>({key:[p.id,p.variants[0]?.id??'base',...modifierIds.slice().sort()].join(':'),productId:p.id,variantId:p.variants[0]?.id,modifierIds,quantity});
const addon=pizza.modifierGroups.flatMap(g=>g.modifiers).find(m=>m.priceRub!=null);
const fixtures=[makeLine(pizza,1,addon?[addon.id]:[]),makeLine(cheese,1)];
const unit=line=>{const p=products.find(p=>p.id===line.productId);return (p.variants.find(v=>v.id===line.variantId)?.priceRub??p.priceRub??0)+p.modifierGroups.flatMap(g=>g.modifiers).filter(m=>line.modifierIds.includes(m.id)).reduce((sum,m)=>sum+(m.priceRub??0),0);};
const subtotal=lines=>lines.reduce((sum,line)=>sum+unit(line)*line.quantity,0);
const base='http://127.0.0.1:5174';
const browser=await chromium.launch();const errors=[];
try{
 for(const [width,height] of [[1024,768],[1280,720],[1672,941],[1920,1080]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   const go=route=>page.goto(base+'/#'+route);
   const readState=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)??'{}').state,key);
   const cart=()=>readState('bmp-cart-v1');
   const orders=()=>readState('bmp-demo-orders-v1');
   const amount=async selector=>Number((await page.locator(selector).innerText()).replace(/\D/g,''));
   const capture=async name=>{
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.decode().catch(()=>{})));});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+name);
    await page.screenshot({path:path.join(out,`${name}-${page.viewportSize().width}x${page.viewportSize().height}.png`),animations:'disabled',fullPage:true});
   };
   await go('/cart');await page.locator('.bmp-cart-empty').waitFor();await capture('empty-cart');
   await go('/product/'+pizza.id);const dialog=page.getByRole('dialog');await dialog.getByRole('heading',{name:pizza.name}).waitFor();
   if(pizza.variants[0])await dialog.getByRole('button',{name:pizza.variants[0].title,exact:true}).click();
   await dialog.locator('.bmp-product-add').click();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('bmp-cart-v1')??'{}').state?.lines.length===1);
   assert.equal((await cart()).lines[0].productId,pizza.id);await page.keyboard.press('Escape');await dialog.waitFor({state:'detached'});
   // Seed deterministic synthetic items in this isolated test context only.
   await page.evaluate(lines=>localStorage.setItem('bmp-cart-v1',JSON.stringify({state:{lines,promoCode:null},version:0})),fixtures);
   await go('/cart');await page.reload();await page.locator('.bmp-cart-item').first().waitFor();assert.equal(await page.locator('.bmp-cart-item').count(),2);
   assert.equal(await amount('.bmp-cart-total strong:last-child'),subtotal(fixtures));
   const first=page.locator('.bmp-cart-item').first();await first.getByRole('button',{name:'Увеличить количество'}).click();assert.equal((await cart()).lines.find(l=>l.key===fixtures[0].key).quantity,2);
   await first.getByRole('button',{name:'Уменьшить количество'}).click();assert.equal(await amount('.bmp-cart-total strong:last-child'),subtotal(fixtures));
   await page.locator('#bmp-promo-code').fill('INVALID-DEMO');await page.getByRole('button',{name:'Применить'}).click();assert.equal((await cart()).promoCode,null);await page.getByText('Промокод не найден.').waitFor();
   await page.locator('#bmp-promo-code').fill('pizza40');await page.getByRole('button',{name:'Применить'}).click();assert.equal((await cart()).promoCode,'PIZZA40');assert.equal(await amount('.bmp-cart-total strong:last-child'),subtotal(fixtures)-Math.min(40,subtotal(fixtures)));
   await page.reload();await page.locator('.bmp-cart-item').first().waitFor();assert.equal((await cart()).promoCode,'PIZZA40');await capture('cart');
   await page.evaluate(lines=>localStorage.setItem('bmp-cart-v1',JSON.stringify({state:{lines:[{...lines[0],quantity:99},lines[1]],promoCode:'PIZZA40'},version:0})),fixtures);await page.reload();await page.locator('.bmp-cart-item').first().waitFor();assert.ok(await page.locator('.bmp-cart-item').first().getByRole('button',{name:'Увеличить количество'}).isDisabled());
   await page.evaluate(lines=>localStorage.setItem('bmp-cart-v1',JSON.stringify({state:{lines,promoCode:'PIZZA40'},version:0})),fixtures);await page.reload();await page.locator('.bmp-cart-item').first().waitFor();
   page.once('dialog',d=>d.dismiss());await page.locator('.bmp-cart-clear').click();assert.equal((await cart()).lines.length,2);
   await page.locator('.bmp-cart-checkout').click();await page.waitForURL('**/#/checkout');await page.locator('.d-checkout-line').first().waitFor();assert.equal(await page.locator('.d-checkout-line').count(),2);
   if(width===1672)await page.setViewportSize({width:1671,height});
   await page.locator('.bmp-checkout-submit').click();await page.getByRole('alert').filter({hasText:'Укажите адрес доставки.'}).waitFor();
   await page.locator('#bmp-checkout-address').fill('Тестовый адрес (демо)');await page.locator('#bmp-checkout-comment').fill('Тест доставки');
   await page.getByRole('button',{name:/Самовывоз/}).click();assert.equal(await page.locator('#bmp-checkout-comment').inputValue(),'');await page.locator('#bmp-checkout-comment').fill('Тест самовывоза');
   await page.getByRole('button',{name:'Доставка',exact:true}).click();assert.equal(await page.locator('#bmp-checkout-comment').inputValue(),'Тест доставки');await page.getByRole('button',{name:/Самовывоз/}).click();assert.equal(await page.locator('#bmp-checkout-comment').inputValue(),'Тест самовывоза');
   const pickup=Math.round(subtotal(fixtures)*.10),discount=pickup+Math.min(40,subtotal(fixtures)-pickup),total=subtotal(fixtures)-discount;
   assert.equal(await amount('.bmp-checkout-total strong'),total);
   await page.getByRole('button',{name:'К определённому времени'}).click();await page.locator('.bmp-checkout-submit').click();await page.getByRole('alert').filter({hasText:'Выберите будущую дату и время.'}).waitFor();
   await page.getByRole('button',{name:/Как можно скорее/}).click();await page.locator('input[name="payment-method"][value="cash"]').check();await capture('checkout');
   await page.locator('.bmp-checkout-submit').click();await page.waitForURL('**/#/orders/*');await page.getByRole('heading',{name:'Заказ оформлен!'}).waitFor();
   const order=(await orders()).orders[0];assert.equal(order.status,'demo-created');assert.equal(order.total,total);assert.equal(order.discount,discount);assert.equal(order.comment,'Тест самовывоза');assert.equal(order.address,'');assert.equal(order.payment,'cash');assert.equal(order.fulfillment,'pickup');assert.deepEqual(order.items.map(i=>i.line.key),fixtures.map(i=>i.key));assert.equal((await cart()).lines.length,0);assert.equal((await cart()).promoCode,null);
   assert.equal(await page.locator('.bmp-confirmation-step--current').count(),1);assert.equal(await page.locator('.bmp-confirmation-step--future').count(),4);await capture('confirmation');
   await page.reload();await page.getByRole('heading',{name:'Заказ оформлен!'}).waitFor();await page.locator('.bmp-order-primary-action').click();await page.waitForURL('**/#/orders');await page.locator('.bmp-order-history-card').first().waitFor();await capture('history');
   await page.getByRole('button',{name:'Повторить заказ'}).click();await page.waitForURL('**/#/cart');await page.locator('.bmp-cart-item').first().waitFor();assert.deepEqual((await cart()).lines.map(l=>l.key),fixtures.map(l=>l.key));
   await page.getByRole('button',{name:'Удалить '+pizza.name}).click();assert.equal((await cart()).lines.length,1);
   page.once('dialog',d=>d.accept());await page.locator('.bmp-cart-clear').click();await page.locator('.bmp-cart-empty').waitFor();assert.equal((await cart()).lines.length,0);
   await go('/checkout');assert.ok(await page.locator('.bmp-checkout-submit').isDisabled());await go('/orders/not-a-real-order');await page.getByRole('heading',{name:'Заказ не найден'}).waitFor();
   await page.setViewportSize({width:1023,height:768});await page.locator('.bmp-desktop-notice').waitFor();assert.equal(await page.locator('.d-commerce').count(),0);
   console.log(`PASS ${width}x${height}: add, cart, discounts, validation, demo confirmation, repeat, empty states, breakpoint`);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
