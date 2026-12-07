import { useEffect,useState } from 'react';
import { useQuery,useMutation,useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase,accountStaging } from './authClient';
import { useCheckoutDraft } from '@/features/orders/checkoutDraft';
import { useCartStore } from '@/features/cart/cartStore';
import { UserRound } from 'lucide-react';

export function AccountProfilePanel({userId,email}:{userId:string;email:string}){
 const client=useQueryClient();
 const navigate=useNavigate();
 const [name,setName]=useState('');
 const [address,setAddress]=useState('');
 const [notice,setNotice]=useState('');
 const [dirty,setDirty]=useState(false);
 const [signingOut,setSigningOut]=useState(false);
 const query=useQuery({queryKey:['customer-profile',userId],queryFn:async()=>{
  if(!supabase)throw Error('Account not configured');
  const {data,error}=await supabase.from('customer_profiles').select('display_name,address').eq('user_id',userId).maybeSingle();
  if(error)throw error;return data;
 }});
 useEffect(()=>{if(!dirty&&query.isSuccess){setName(query.data?.display_name??'');setAddress(query.data?.address??'');}},[dirty,query.data,query.isSuccess]);
 const mutation=useMutation({mutationFn:async()=>{
  if(!supabase)throw Error('Account not configured');
  const {error}=await supabase.from('customer_profiles').upsert({user_id:userId,display_name:name.trim(),address:address.trim()},{onConflict:'user_id'});
  if(error)throw error;
 },onSuccess:async()=>{setNotice('Данные сохранены.');await client.invalidateQueries({queryKey:['customer-profile',userId]});setDirty(false);},onError:()=>setNotice('Не удалось сохранить данные. Попробуйте ещё раз.')});
 const logout=async()=>{
  if(!supabase||signingOut)return;setSigningOut(true);
  try{const {error}=await supabase.auth.signOut({scope:'local'});if(error)throw error;
   useCheckoutDraft.getState().reset();useCartStore.getState().clear();
   client.removeQueries({queryKey:['customer-profile',userId]});navigate('/');
  }catch{setNotice('Не удалось выйти. Попробуйте ещё раз.');}
  finally{setSigningOut(false);}
 };
 return <div className="bmp-profile-guest">
  <span className="bmp-profile-avatar" aria-hidden="true"><UserRound size={43}/></span>
  <div className="bmp-profile-guest-copy"><h2>Ваш аккаунт</h2><p className="break-all">{email}</p></div>
  <div className="col-span-full grid gap-3">
    {accountStaging&&<p className="bmp-account-stage" role="note">Тестовое окружение. Не вводите реальные имена и адреса.</p>}
    {query.isLoading?<p role="status">Загружаем данные…</p>:query.isError?<p role="alert">Не удалось загрузить профиль. <button className="underline" type="button" onClick={()=>query.refetch()}>Повторить</button></p>:<>
      <label className="grid gap-1 text-sm font-medium">Имя<input className="min-w-0 rounded-xl border border-line bg-white px-3 py-2" value={name} onChange={e=>{setName(e.target.value);setDirty(true);}} maxLength={80} autoComplete="given-name"/></label>
      <label className="grid gap-1 text-sm font-medium">Адрес<input className="min-w-0 rounded-xl border border-line bg-white px-3 py-2" value={address} onChange={e=>{setAddress(e.target.value);setDirty(true);}} maxLength={250} autoComplete="street-address"/></label>
      <button type="button" className="rounded-xl bg-primary px-4 py-3 font-semibold text-white disabled:opacity-50" disabled={mutation.isPending||!dirty} onClick={()=>mutation.mutate()}>{mutation.isPending?'Сохраняем…':'Сохранить данные'}</button>
      <button type="button" className="rounded-xl border border-line px-4 py-3 font-semibold text-primary disabled:opacity-50" disabled={!address.trim()} onClick={()=>{useCheckoutDraft.getState().patch({address:address.trim(),contactName:name.trim()});setNotice('Адрес выбран для оформления.');}}>Использовать адрес при оформлении</button>
    </>}
    {notice&&<p role="status" className="text-sm">{notice}</p>}
    <button type="button" className="bmp-profile-logout" disabled={signingOut} onClick={logout}>Выйти из аккаунта</button>
  </div>
 </div>;
}
