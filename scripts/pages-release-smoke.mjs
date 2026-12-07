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
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('img[src*="wordmark.webp"]')).every(img=>img.complete&&img.naturalWidth>0));
  await page.locator('[data-home-extra] .hx-occasion').first().waitFor();
  assert.equal(await page.locator('[data-home-extra] .hx-occasion').count(),3);
  assert.equal(await page.locator('[data-home-extra] .hx-addon-grid .bmp-menu-small-card').count(),4);
  await page.locator('[data-home-extra] .hx-about-link').waitFor();
  assert.equal(await page.locator('.hx-near-links a').count(),2);
  if(width<1024){
    const stack=await page.locator('.hx-occasion').evaluateAll(cards=>cards.map(c=>({x:c.getBoundingClientRect().x,y:c.getBoundingClientRect().y,width:c.getBoundingClientRect().width})));
    assert.ok(stack[0].x===stack[1].x&&stack[1].x===stack[2].x&&stack[0].y<stack[1].y&&stack[1].y<stack[2].y);
  }
  await page.locator('.hx-feature-art img').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.hx-feature-art img')).every(img=>img.complete&&img.naturalWidth>0));
  await page.locator('[data-occasion="solo"]').click();
  await page.getByRole('dialog',{name:'Для себя',exact:true}).waitFor();
  assert.ok(await page.locator('#hx-bundle-panel').evaluate(el=>el.matches(':modal')));
  assert.equal(await page.locator('#hx-bundle-panel').evaluate(el=>getComputedStyle(el).position),'fixed');
  assert.equal(await page.evaluate(()=>document.body.style.position),'fixed');
  assert.equal(await page.locator('.hx-bundle-line').count(),2);
  assert.ok((await page.locator('.hx-bundle-bottom').innerText()).includes('680'));
  await page.locator('.hx-bundle-bottom .hx-primary').click();
  await page.locator('.bmp-cart-item').first().waitFor();
  assert.equal(await page.evaluate(()=>document.body.style.position),'');
  const bundleLines=await page.evaluate(()=>JSON.parse(localStorage.getItem('bmp-cart-v1')).state.lines);
  assert.deepEqual(bundleLines.map(l=>[l.productId,l.variantId??null,l.quantity]),[['margherita','30',1],['berry-mors',null,1]]);
  await page.evaluate(()=>localStorage.removeItem('bmp-cart-v1'));
  await page.goto(app.href+'#/');
  await page.reload();
  await page.locator('[data-home-extra] .hx-feature-button').waitFor();
  await page.locator('[data-home-extra] .hx-feature-button').click();
  await page.locator('.bmp-product-sheet').getByRole('heading',{name:'Груша с горгонзолой'}).waitFor();
  await page.getByRole('button',{name:'Закрыть карточку товара'}).click();
  await page.locator('.bmp-product-sheet').waitFor({state:'detached'});
  await page.evaluate(()=>window.scrollTo(0,0));
  assert.equal(await page.locator(width>=1024?'.d-header img[src*="logo.webp"]':'.bmp-header img[src*="logo.webp"]').count(),0);
  if(width>=1024){
    await page.locator('.d-promo-carousel').waitFor();
   await page.locator('.bmp-pizza-card .bmp-pizza-composition').first().waitFor({state:'visible'});
   const info=await page.locator('.bmp-pizza-card').first().evaluate(card=>{const c=card.querySelector('.bmp-product-glass'),d=c.querySelector('.bmp-pizza-composition'),n=c.querySelector('.bmp-body-strong'),b=c.lastElementChild;return {text:d.textContent.trim(),top:n.getBoundingClientRect().top-card.getBoundingClientRect().top,description:d.getBoundingClientRect().height,actionTop:b.getBoundingClientRect().top,descriptionBottom:d.getBoundingClientRect().bottom,height:card.getBoundingClientRect().height};});
   assert.ok(info.text.length>4&&info.description>0&&info.top<info.height*.32&&info.actionTop>=info.descriptionBottom-1,'desktop card composition and vertical layout');
    assert.equal(await page.locator('.d-home-rail-v7>.bmp-pizza-card').count(),4,'homepage shows selected popular pizzas, not the full catalog');
    assert.equal(await page.locator('.d-promo-grid .d-promo').count(),2);
    assert.equal(await page.locator('.d-promo-controls button').count(),5,'only arrows and three dots');
    await page.getByRole('button',{name:'Следующая акция',exact:true}).click();
    await page.locator('.d-promo-grid [data-promotion-id="code"]').waitFor();
    await page.getByRole('button',{name:'Предыдущая акция',exact:true}).click();
    await page.locator('.d-promo-grid [data-promotion-id="combo"]').waitFor();
    await page.goto(app.href+'#/menu');
    await page.locator('.d-category-card').first().waitFor();
    const geometry=await page.locator('.d-category-grid').evaluate(grid=>Array.from(grid.querySelectorAll('.d-category-card')).map(c=>{const r=c.getBoundingClientRect();return {width:r.width,y:r.y};}));
    assert.ok(geometry[0].width>geometry[1].width*1.8&&Math.abs(geometry[1].y-geometry[2].y)<3,'desktop category layout');
  }
  const homeOfferVisuals=width<1024?await page.locator('.bmp-promo-slide').evaluateAll(cards=>cards.map(card=>({id:card.dataset.promotionId,color:getComputedStyle(card).backgroundColor,photo:getComputedStyle(card).backgroundImage,height:Math.round(card.getBoundingClientRect().height*10)/10,title:card.querySelector('.bmp-promo-title').textContent,description:card.querySelector('.bmp-promo-description').textContent}))):[];
  await page.goto(app.href+'#/promotions',{waitUntil:'domcontentloaded'});
  await page.locator(width>=1024?'.bmp-promotions-page--desktop':'.bmp-promotions-page--mobile').waitFor();
  if(width<1024){
    const cards=await page.locator('.bmp-mobile-offer-list .bmp-promo-slide').evaluateAll(cards=>cards.map(card=>({id:card.dataset.promotionId,color:getComputedStyle(card).backgroundColor,photo:getComputedStyle(card).backgroundImage,height:Math.round(card.getBoundingClientRect().height*10)/10,title:card.querySelector('.bmp-promo-title').textContent,description:card.querySelector('.bmp-promo-description').textContent})));
    assert.equal(cards.length,3);
    for(const card of cards)assert.deepEqual(card,homeOfferVisuals.find(home=>home.id===card.id));
    await page.getByRole('link',{name:'Активировать PIZZA40'}).click();
    await page.locator('.bmp-menu-catalog').waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bmp-cart-v1')??'{}').state?.promoCode),'PIZZA40');
    // Keep the remaining guest-flow check independent of the promo scenario.
    await page.evaluate(()=>localStorage.removeItem('bmp-cart-v1'));
    await page.reload();
  }else assert.equal(await page.locator('.bmp-offer-card').count(),3);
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
