import { create } from 'zustand';
import type { Fulfillment,PaymentMethod,DeliveryTiming } from './ordersStore';

type Draft={fulfillment:Fulfillment;address:string;entrance:string;floor:string;deliveryComment:string;pickupComment:string;timing:DeliveryTiming;scheduledAt:string;payment:PaymentMethod;contactName:string;contactPhone:string};
const initial:Draft={fulfillment:'delivery',address:'',entrance:'',floor:'',deliveryComment:'',pickupComment:'',timing:'asap',scheduledAt:'',payment:'online',contactName:'',contactPhone:''};
// Session memory only: keeps form data during navigation and layout switches,
// but does not persist contact details to localStorage or send them anywhere.
export const useCheckoutDraft=create<Draft&{patch:(value:Partial<Draft>)=>void;reset:()=>void}>()(set=>({
  ...initial,patch:value=>set(value),reset:()=>set(initial)
}));
