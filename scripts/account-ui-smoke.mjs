// Synthetic API contract test. No external auth or personal data is used.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.BMP_ACCOUNT_TEST_URL||'http://127.0.0.1:4174/';
const userId='00000000-0000-4000-8000-000000000001';
const email='customer@example.invalid';
const password='synthetic-password-123';
const now=new Date().toISOString();
const user={id:userId,aud:'authenticated',role:'authenticated',email,email_confirmed_at:now,created_at:now,updated_at:now,app_metadata:{provider:'email',providers:['email']},user_metadata:{},identities:[]};
const b64=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url');
const accessToken=b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:userId,aud:'authenticated',role:'authenticated',exp:Math.floor(Date.now()/1000)+3600,iat:Math.floor(Date.now()/1000)})+'.synthetic';
const browser=await chromium.launch();
try{
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  const calls=[];
  let profile=null;
  await context.route('https://account.invalid/**',async route=>{
   const req=route.request(),u=new URL(req.url()),method=req.method();
   const headers={'access-control-allow-origin':new URL(base).origin,'access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','content-type':'application/json'};
   const reply=(status,data)=>route.fulfill({status,headers,body:data===undefined?'':JSON.stringify(data)});
   if(method==='OPTIONS')return reply(204);
   calls.push(method+' '+u.pathname);
   if(u.pathname==='/auth/v1/signup')return reply(200,{...user,email_confirmed_at:undefined,identities:[{id:userId,user_id:userId,provider:'email',identity_data:{email},created_at:now,updated_at:now}]});
   if(u.pathname==='/auth/v1/token')return reply(200,{access_token:accessToken,refresh_token:'synthetic-refresh',expires_in:3600,token_type:'bearer',user});
   if(u.pathname==='/auth/v1/user')return reply(200,user);
   if(u.pathname==='/auth/v1/recover')return reply(200,{});
   if(u.pathname==='/auth/v1/logout')return reply(204);
   if(u.pathname==='/rest/v1/customer_profiles'&&method==='GET')return reply(200,profile?[profile]:[]);
   if(u.pathname==='/rest/v1/customer_profiles'&&method==='POST'){
    const data=req.postDataJSON();assert.equal(data.user_id,userId);
    profile={display_name:data.display_name,address:data.address};
    return reply(201);
   }
   return reply(404,{message:'Unknown synthetic endpoint'});
  });
  const page=await context.newPage();const errors=[];page.on('pageerror',err=>errors.push(err.message));
  try{
   await page.goto(base+'#/auth');
   await page.getByRole('heading',{name:'Войти в аккаунт'}).waitFor();
   await page.getByRole('button',{name:'Регистрация',exact:true}).click();
   await page.getByLabel('Email',{exact:true}).fill(email);
   await page.getByLabel('Пароль',{exact:true}).fill(password);
   await page.getByLabel('Повторите пароль').fill('different');
   const consent=page.getByRole('checkbox');
   assert.ok(await consent.isVisible(),'registration consent must be visible');
   await consent.check();
   assert.ok(await consent.isChecked());
   await page.getByRole('button',{name:'Зарегистрироваться',exact:true}).click();
   await page.getByRole('alert').filter({hasText:'Пароли должны совпадать'}).waitFor();
   assert.equal(calls.filter(s=>s.includes('/signup')).length,0);
   await page.getByLabel('Повторите пароль').fill(password);
   await page.getByRole('button',{name:'Зарегистрироваться',exact:true}).click();
   await page.getByRole('status').filter({hasText:'на почту придёт письмо'}).waitFor();
   assert.equal(calls.filter(s=>s.includes('/signup')).length,1);
   await page.getByRole('button',{name:'Уже есть аккаунт'}).click();
   await page.getByLabel('Пароль',{exact:true}).fill(password);
   await page.getByRole('button',{name:'Войти',exact:true}).click();
   await page.getByRole('heading',{name:'Вы вошли'}).waitFor();
   await page.getByRole('link',{name:'Перейти в профиль'}).click();
   await page.getByLabel('Имя',{exact:true}).fill('Тестовый клиент');
   await page.getByLabel('Адрес',{exact:true}).fill('Тестовый адрес');
   await page.getByRole('button',{name:'Сохранить данные'}).click();
   await page.getByRole('status').filter({hasText:'Данные сохранены'}).waitFor();
   assert.deepEqual(profile,{display_name:'Тестовый клиент',address:'Тестовый адрес'});
   await page.reload();
   await page.getByRole('heading',{name:'Ваш аккаунт'}).waitFor();
   await page.waitForFunction(()=>document.querySelector('input[autocomplete="street-address"]')?.value==='Тестовый адрес');
   await page.getByRole('button',{name:'Выйти из аккаунта'}).click();
   await page.waitForURL('**/#/');
   await page.goto(base+'#/auth');
   await page.getByRole('button',{name:'Забыли пароль?'}).click();
   await page.getByLabel('Email',{exact:true}).fill(email);
   await page.getByRole('button',{name:'Отправить письмо'}).click();
   await page.getByRole('status').filter({hasText:'письмо с инструкцией'}).waitFor();
   assert.ok(calls.some(s=>s.includes('/recover')));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   assert.deepEqual(errors,[]);
   console.log('PASS synthetic account UI',viewport.width,viewport.height);
  }finally{await context.close();}
 }
}finally{await browser.close();}
