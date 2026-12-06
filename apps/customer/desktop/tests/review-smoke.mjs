// Run on owner PC against the isolated desktop preview (no external traffic).
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
const desktop=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(desktop,'artifacts','owner-review');await mkdir(out,{recursive:true});
let chromium;try{({chromium}=await import('playwright'));}catch{console.error('BLOCKED: local Playwright unavailable.');process.exit(1);}
const browser=await chromium.launch();
const errors=[];
try{
 for(const width of [1024,1672,1920]){
  const context=await browser.newContext({viewport:{width,height:941},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:5174'?r.continue():r.abort());
  try{
   const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
   const go=route=>page.goto('http://127.0.0.1:5174/#'+route);
   const shot=async label=>{await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().width>0).map(i=>i.decode().catch(()=>{})));});await page.screenshot({path:path.join(out,`${label}-${width}.png`),animations:'disabled'});};
   await go('/');const combo=page.locator('.d-promo-combo img');await combo.waitFor();await combo.evaluate(async i=>{await i.decode();if(!i.naturalWidth)throw Error('Missing combo');});
   await go('/promotions');const pickup=page.locator('.bmp-offer-card--pickup');const code=page.locator('.bmp-offer-card--code');await pickup.waitFor();
   assert.equal(await pickup.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(248, 197, 173)');
   assert.equal(await code.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(48, 36, 81)');
   assert.equal(await pickup.locator('.bmp-offer-action').evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
   assert.equal(await code.locator('.bmp-offer-action').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 253, 249)');
   await page.locator('.bmp-offer-card--combo .bmp-offer-photo').evaluate(async el=>{const bg=getComputedStyle(el).backgroundImage;const url=bg.match(/url\(["']?(.*?)["']?\)/)?.[1];if(!url)throw Error('Combo background missing');const img=new Image();img.src=url;await img.decode();});await shot('promotions');
   for(const category of ['pizza','snacks','drinks']){
    await go('/menu/'+category);const card=page.locator('.bmp-menu-products-grid article').first();await card.waitFor();
    const grid=page.locator('.bmp-menu-products-grid');assert.equal(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),width>=1400?3:2);
    const geometry=await card.evaluate(el=>{const photo=el.querySelector('img');const name=el.querySelector('.bmp-product-glass');return {photo:photo?.getBoundingClientRect().x,copy:name?.getBoundingClientRect().x,hasImage:!!photo};});assert.ok(geometry.hasImage&&geometry.photo>geometry.copy,'Photo must be right of product info');
    await shot(category);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow');
   }
   // Actual decoded image pixels must have transparency, not merely a CSS blend.
   const checkAlpha=async images=>{
    await images.first().waitFor();
    const checks=await images.evaluateAll(async nodes=>Promise.all(nodes.map(async img=>{
     await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
     const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
     const a=ctx.getImageData(0,0,canvas.width,canvas.height).data;
     let hasClear=false,hasOpaque=false;for(let i=3;i<a.length;i+=4){if(a[i]===0)hasClear=true;if(a[i]===255)hasOpaque=true;if(hasClear&&hasOpaque)break;}
     return hasClear&&hasOpaque;
    })));
    assert.ok(checks.length&&checks.every(Boolean),'All visible food photos must decode with real alpha');
   };
   for(const category of ['pizza','snacks','drinks']){
    await go('/menu/'+category);
    await checkAlpha(page.locator('.bmp-menu-products-grid img[data-bmp-transparent-photo]'));
   }
   await go('/support');const art=page.locator('.d-support-art img');await checkAlpha(art);
   assert.equal(await art.evaluate(i=>getComputedStyle(i).objectFit),'contain');
   assert.ok(await art.evaluate(i=>{const r=i.getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth+1;}),'Support art must fit within viewport');
   await shot('support-alpha');
   await page.emulateMedia({reducedMotion:'no-preference'});await go('/');await page.locator('.d-hero-copy h1').waitFor();await page.waitForFunction(()=>!document.querySelector('[data-bmp-route-entry-pending]')&&!document.getAnimations().some(a=>a.id==='bmp-route-entry'&&(a.playState==='running'||a.pending))&&getComputedStyle(document.querySelector('.d-hero-copy h1')).opacity==='1');
   assert.equal(await page.locator('.d-hero-copy h1').evaluate(el=>getComputedStyle(el).opacity),'1');
   await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.d-hero-copy h1').evaluate(el=>el.getAnimations().filter(a=>a.playState==='running').length),0);
   console.log(`PASS ${width}: combo, promotion palette, horizontal cards, reduced motion`);
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
