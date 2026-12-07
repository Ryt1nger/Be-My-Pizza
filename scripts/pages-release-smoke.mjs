import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=new URL(process.argv[2]||'http://127.0.0.1:4182/Be-My-Pizza/');
const app=new URL('app/',root);
const browser=await chromium.launch();
try{
 for(const [width,height] of [[390,844],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const faults=[];
  page.on('pageerror',e=>faults.push(e.message));
  page.on('response',r=>{if(r.url().startsWith(app.href)&&r.status()>=400)faults.push(r.status()+' '+r.url());});
  await page.goto(app.href+'#/',{waitUntil:'domcontentloaded'});
  await page.locator(width>=1024?'.bmp-desktop':'.bmp-mobile-dock').waitFor();
  await page.goto(app.href+'#/promotions',{waitUntil:'domcontentloaded'});
  await page.locator(width>=1024?'.bmp-promotions-page--desktop':'.bmp-promotions-page--mobile').waitFor();
  assert.equal(await page.locator('.bmp-offer-card').count(),3);
  if(width<1024){
    const cards=await page.locator('.bmp-offer-card').evaluateAll(cards=>cards.map(card=>({color:getComputedStyle(card).backgroundColor,photo:getComputedStyle(card.querySelector('.bmp-offer-photo')).backgroundImage})));
    assert.deepEqual(cards.map(c=>c.color),['rgb(14, 87, 48)','rgb(248, 197, 173)','rgb(48, 36, 81)']);
    for(const [i,name] of ['combo-user.webp','pickup-pizza.webp','pizza40-pizza.webp'].entries())assert.ok(cards[i].photo.includes(name));
  }
  await page.goto(app.href+'#/cart',{waitUntil:'domcontentloaded'});
  const empty=page.locator('.bmp-cart-empty a');await empty.waitFor();
  assert.ok(await empty.evaluate(el=>getComputedStyle(el).color===getComputedStyle(el.querySelector('svg')).color),'empty cart CTA arrow must match text');
  await page.goto(app.href+'#/menu/pizza',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:/Пицца/}).first().waitFor();
  await page.goto(app.href+'#/product/pepperoni',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Пепперони'}).waitFor();
  await page.locator('.bmp-product-add').click();
  await page.locator('.bmp-product-counter').waitFor();
  await page.locator('.bmp-product-add').click();
  await page.locator('.bmp-cart-item').waitFor();
  await page.locator('.bmp-cart-checkout').click();
  await page.locator('#bmp-checkout-address').fill('Тестовый адрес');
  await page.locator('.bmp-checkout-submit').click();
  await page.getByRole('heading',{name:'Заказ сохранён'}).waitFor();
  await page.goto(app.href+'#/orders');await page.locator('.bmp-order-history-card').waitFor();
  assert.equal(await page.getByRole('button',{name:'Удалить сохранённый заказ'}).count(),0);
  await page.goto(app.href+'#/auth',{waitUntil:'domcontentloaded'});
  await page.getByText('Регистрация пока недоступна.',{exact:false}).waitFor();
  await page.locator('.bmp-auth-art img').waitFor();
  assert.ok(await page.locator('.bmp-auth-sms').isDisabled());
  assert.equal(await page.getByRole('textbox',{name:'Email'}).count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
  assert.deepEqual(faults,[]);
  console.log('PASS published-path guest flow',width,height,app.href);
  await page.close();
 }
}finally{await browser.close();}
