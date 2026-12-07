import { useState,type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase,useAccountAuth,accountReturnUrl,accountStaging } from './authClient';
import './account-auth.css';

type Mode='login'|'signup'|'reset';
export function AccountAuthPage(){
 const {ready,session,recovery,clearRecovery}=useAccountAuth();
 const [mode,setMode]=useState<Mode>('login');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [confirmation,setConfirmation]=useState('');
 const [consent,setConsent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const [error,setError]=useState('');
 const change=(next:Mode)=>{setMode(next);setPassword('');setConfirmation('');setConsent(false);setNotice('');setError('');};
 const submit=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();if(!supabase||busy)return;
  setError('');setNotice('');
  if(!recovery&&!email.trim()){setError('Укажите email.');return;}
  if((recovery||mode==='signup')&&(password.length<12||password!==confirmation)){setError('Пароли должны совпадать и содержать не менее 12 символов.');return;}
  if(mode==='signup'&&!recovery&&!consent){setError('Подтвердите ознакомление с условиями.');return;}
  setBusy(true);
  try{
   if(recovery){
    const {error}=await supabase.auth.updateUser({password});
    if(error)throw error;
    setPassword('');setConfirmation('');clearRecovery();setNotice('Пароль обновлён.');
   }else if(mode==='signup'){
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:accountReturnUrl()}});
    if(error)throw error;
    setNotice(data.session?'Аккаунт создан.':'Если регистрация доступна, на почту придёт письмо с подтверждением. Откройте его в этом браузере.');
    setPassword('');setConfirmation('');
   }else if(mode==='reset'){
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:accountReturnUrl()});
    if(error)throw error;
    setNotice('Если аккаунт существует, письмо с инструкцией будет отправлено.');
   }else{
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(error)throw error;
    setPassword('');
   }
  }catch{setError('Не удалось выполнить действие. Проверьте данные, подтверждение email и соединение. Попробуйте ещё раз.');}
  finally{setBusy(false);}
 };
 return <main className="bmp-real-auth">
  <div className="bmp-real-auth-story"><Link className="bmp-real-auth-brand" to="/" aria-label="На главную"><img src={import.meta.env.BASE_URL+'media/brand/wordmark.webp?v=2'} alt="Be My Pizza"/></Link><h1>Ваш любимый вкус — всегда рядом</h1><p>Войдите, чтобы сохранить личные данные и адрес.</p><img className="bmp-real-auth-pizza" src={import.meta.env.BASE_URL+'media/hero/auth-hero.webp'} alt="" loading="eager"/></div>
  <div className="bmp-real-auth-form">
   {accountStaging&&<p className="bmp-account-stage" role="note">Тестовое окружение. Используйте только тестовый email под вашим контролем и вымышленные личные данные.</p>}
   {!ready?<p role="status">Проверяем вход…</p>:!supabase?<><h2>Вход в аккаунт</h2><p>Регистрация пока недоступна. Меню и корзина работают без аккаунта.</p><div className="text-sm flex flex-wrap gap-3"><Link to="/terms">Условия использования</Link><Link to="/privacy">Политика конфиденциальности</Link></div></>:session&&!recovery?<><h2>Вы вошли</h2><p>{session.user.email}</p><Link className="bmp-real-auth-primary" to="/profile">Перейти в профиль</Link></>:<>
    <h2>{recovery?'Новый пароль':mode==='signup'?'Создать аккаунт':mode==='reset'?'Восстановить доступ':'Войти в аккаунт'}</h2>
    <form onSubmit={submit} className="grid gap-3">
      {!recovery&&<label>Email<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
      {(recovery||mode!=='reset')&&<label>Пароль<input type="password" autoComplete={recovery||mode==='signup'?'new-password':'current-password'} required maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
      {(recovery||mode==='signup')&&<label>Повторите пароль<input type="password" autoComplete="new-password" required maxLength={128} value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label>}
      {!recovery&&mode==='signup'&&<label className="bmp-real-auth-consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>Я ознакомился с <Link to="/terms">условиями</Link> и <Link to="/privacy">политикой обработки данных</Link>.</span></label>}
      {error&&<p role="alert" className="text-red-700">{error}</p>}
      <button type="submit" className="bmp-real-auth-primary" disabled={busy}>{busy?'Выполняем…':recovery?'Сохранить пароль':mode==='signup'?'Зарегистрироваться':mode==='reset'?'Отправить письмо':'Войти'}</button>
    </form>
    {!recovery&&<div className="flex flex-wrap gap-3 text-sm text-primary">
      {mode!=='login'&&<button type="button" onClick={()=>change('login')}>Уже есть аккаунт</button>}
      {mode!=='signup'&&<button type="button" onClick={()=>change('signup')}>Регистрация</button>}
      {mode!=='reset'&&<button type="button" onClick={()=>change('reset')}>Забыли пароль?</button>}
    </div>}
   </>}
   {notice&&<p role="status">{notice}</p>}
   {recovery&&<button type="button" className="text-primary underline" onClick={async()=>{if(supabase){await supabase.auth.signOut({scope:'local'});clearRecovery();}}}>Отменить восстановление</button>}
   <Link to="/menu" className="bmp-real-auth-skip">Продолжить без аккаунта</Link>
  </div>
 </main>;
}
