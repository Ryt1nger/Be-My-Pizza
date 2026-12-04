// Run only with an existing local Playwright + Chromium and desktop dev server.
// Never dial, open a real mail client, send SMS, or contact an external service.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(desktop,'artifacts','stage05');await mkdir(out,{recursive:true});
let chromium;try{({chromium}=await import('playwright'));}catch{console.error('BLOCKED: local Playwright unavailable. No download attempted.');process.exit(1);}
const base='http://127.0.0.1:5174';
const browser=await chromium.launch();const errors=[];
try{
 for(const [width,height] of [[1024,768],[1280,720],[1670,941],[1920,1080],[1024,540]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   const go=route=>page.goto(base+'/#'+route);
   const capture=async name=>{
    await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.decode().catch(()=>{})));});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+name);
    assert.equal(await page.locator('main').count(),1,'one main landmark '+name);
    assert.equal(await page.locator('h1:visible').count(),1,'one h1 '+name);
    await page.screenshot({path:path.join(out,`${name}-${width}x${height}.png`),animations:'disabled',fullPage:true});
   };
   await go('/profile');await page.getByRole('heading',{name:'Профиль',exact:true}).waitFor();await page.getByRole('heading',{name:'Войдите в свой профиль'}).waitFor();
   assert.match(await page.locator('.bmp-profile-links').innerText(),/0 товаров/);assert.match(await page.locator('.bmp-profile-links').innerText(),/История заказов/);
   assert.equal(await page.locator('input').count(),0,'no fake personal-data fields');
   await page.evaluate(()=>localStorage.setItem('bmp-favorites',JSON.stringify({state:{ids:['pepperoni']},version:0})));await page.reload();await page.getByRole('heading',{name:'Профиль',exact:true}).waitFor();assert.match(await page.locator('.bmp-profile-links').innerText(),/1 товаров/);
   await capture('guest-profile');
   await page.locator('.bmp-profile-login').click();await page.waitForURL('**/#/auth');await page.locator('.bmp-auth-form').waitFor();assert.equal(await page.locator('.d-header').count(),1);
   await capture('auth');
   const phone=page.getByRole('textbox',{name:'Введите номер телефона'});const submit=page.getByRole('button',{name:/Получить код/});const status=page.locator('.bmp-auth-notice');
   await submit.click();await status.filter({hasText:'Введите номер телефона полностью.'}).waitFor();
   await phone.fill('+7 000 123 45 67');assert.equal(await phone.inputValue(),'(000) 123-45-67');
   await submit.click();await status.filter({hasText:'Отправка СМС пока не подключена.'}).waitFor();
   const country=page.getByRole('combobox',{name:'Код страны'});await country.selectOption('BY');assert.equal(await phone.inputValue(),'');
   await phone.fill('+375 29 000 00 00');assert.equal(await phone.inputValue(),'(29) 000-00-00');await submit.click();await status.filter({hasText:'Отправка СМС пока не подключена.'}).waitFor();
   await page.getByRole('button',{name:'Apple ID',exact:true}).click();await status.filter({hasText:'Вход через Apple ID пока не подключён.'}).waitFor();
   await page.getByRole('button',{name:'Google',exact:true}).click();await status.filter({hasText:'Вход через Google пока не подключён.'}).waitFor();
   const skip=page.getByRole('link',{name:'Пропустить',exact:true});await skip.focus();await skip.scrollIntoViewIfNeeded();assert.ok(await skip.isVisible());
   const legal=page.getByRole('link',{name:'Условиями использования',exact:true});await legal.click();await page.waitForURL('**/#/terms');await page.getByText('Информация в этом разделе скоро появится.').waitFor();
   await page.waitForFunction(()=>document.documentElement.style.overflow!=='hidden'&&document.body.style.overflow!=='hidden');
   await go('/auth');await page.getByRole('link',{name:'Политикой конфиденциальности',exact:true}).click();await page.waitForURL('**/#/privacy');
   await go('/auth');await skip.click();await page.waitForURL('**/#/');await page.waitForFunction(()=>document.documentElement.style.overflow!=='hidden'&&document.body.style.overflow!=='hidden');
   await go('/profile');await page.locator('.bmp-profile-links').getByRole('link',{name:/Избранное/}).click();await page.waitForURL('**/#/favorites');
   await go('/profile');await page.locator('.bmp-profile-links').getByRole('link',{name:/Мои заказы/}).click();await page.waitForURL('**/#/orders');
   await go('/profile');await page.locator('.bmp-profile-links').getByRole('link',{name:/Поддержка/}).click();await page.waitForURL('**/#/support');
   await page.getByRole('heading',{name:'Поддержка',exact:true}).waitFor();await page.locator('.d-support-disclosure').filter({hasText:'онлайн-чат не подключён'}).waitFor();
   assert.equal(await page.locator('a[href^="tel:"]').count(),1);assert.equal(await page.locator('a[href="mailto:support@bemypizza.ru"]').count(),1); // inspect only
   await capture('support');
   const faq=page.locator('.bmp-faq-item');assert.equal(await faq.count(),5);await faq.first().locator('summary').focus();await page.keyboard.press('Enter');assert.ok(await faq.first().evaluate(e=>e.open));await page.keyboard.press('Enter');assert.equal(await faq.first().evaluate(e=>e.open),false);
   await page.getByRole('button',{name:/Все вопросы/}).click();assert.equal(await page.locator('.bmp-faq-item[open]').count(),5);await page.getByRole('button',{name:/Свернуть/}).click();
   await page.locator('.bmp-support-bottom-action').click();const composer=page.locator('#bmp-support-composer');await composer.waitFor();const send=composer.locator('.bmp-support-send');assert.equal(await send.getAttribute('aria-disabled'),'true');
   const message='Синтетическое тестовое сообщение';await composer.getByRole('textbox',{name:'Ваше сообщение'}).fill(message);assert.equal(await send.getAttribute('aria-disabled'),'false');
   const href=new URL(await send.getAttribute('href'));assert.equal(href.protocol,'mailto:');assert.equal(href.searchParams.get('body'),message); // no click or external send
   await capture('support-composer');
   await page.locator('.bmp-support-chat-row').click();await composer.waitFor({state:'detached'});
   for(const route of ['/delivery','/about','/bonuses','/terms','/privacy','/not-a-real-route']){await go(route);await page.getByText('Информация в этом разделе скоро появится.').waitFor();assert.equal(await page.locator('.d-header').count(),1);}
   await go('/auth');await page.locator('.bmp-auth-form').waitFor();await page.setViewportSize({width:1023,height:768});await page.locator('.bmp-desktop-notice').waitFor();await page.waitForFunction(()=>document.documentElement.style.overflow!=='hidden'&&document.body.style.overflow!=='hidden');assert.equal(await page.locator('.bmp-auth').count(),0);assert.equal(await page.locator('body[data-bmp-desktop-active]').count(),0);
   await page.setViewportSize({width,height});await page.locator('.bmp-auth-form').waitFor();await page.getByRole('link',{name:'Пропустить',exact:true}).click();await page.waitForURL('**/#/');
   console.log(`PASS ${width}x${height}: guest, auth validation, navigation/scroll, support mail-link/FAQ, placeholders and breakpoint`);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
