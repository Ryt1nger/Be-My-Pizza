import { createClient,type Session } from '@supabase/supabase-js';
import { create } from 'zustand';

const url=String(import.meta.env.VITE_SUPABASE_URL??'').trim();
const key=String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY??'').trim();
export const accountStaging=import.meta.env.MODE==='staging'||import.meta.env.VITE_ACCOUNT_ENV==='staging';
// Never expose service-role/secret credentials. Deliberate release switch keeps
// registration disabled until the dedicated compliant environment is ready.
function makeClient(){
 if(import.meta.env.VITE_ACCOUNT_ENABLED!=='true'||!key.startsWith('sb_publishable_'))return null;
 // A production build must never silently use the foreign QA account project.
 if(url==='https://tdupozootoatlljegkud.supabase.co'&&!accountStaging)return null;
 try{if(new URL(url).protocol!=='https:')return null;
  return createClient(url,key,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 }catch{return null;}
}
export const supabase=makeClient();
type AuthState={ready:boolean;session:Session|null;recovery:boolean;clearRecovery:()=>void};
export const useAccountAuth=create<AuthState>(set=>({
  ready:!supabase,session:null,recovery:false,clearRecovery:()=>set({recovery:false})
}));
if(supabase){
  supabase.auth.onAuthStateChange((event,session)=>{
    useAccountAuth.setState(s=>({ready:true,session,recovery:event==='PASSWORD_RECOVERY'?true:event==='SIGNED_OUT'?false:s.recovery}));
  });
}
export function accountReturnUrl(){
 const target=new URL(import.meta.env.BASE_URL,window.location.origin);
 target.searchParams.set('account','1');
 return target.toString();
}
