import { create } from 'zustand';
type DemoProfile={active:boolean;name:string;address:string;notifications:boolean};
const initial:DemoProfile={active:false,name:'',address:'',notifications:false};
// Explicit, session-only UI sandbox. Never used as an authentication credential.
export const useDemoProfile=create<DemoProfile&{enter:()=>void;exit:()=>void;patch:(value:Partial<Omit<DemoProfile,'active'>>)=>void}>()(set=>({
 ...initial,enter:()=>set({active:true}),exit:()=>set(initial),patch:value=>set(value)
}));
