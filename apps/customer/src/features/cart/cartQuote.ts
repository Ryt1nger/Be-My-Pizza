import type { Product } from '@/domain/catalog';
import type { CartLine } from './cartStore';

/** Local preview quote only; production prices and promotions must be server-authoritative. */
export function getCartQuote(lines:CartLine[],products:Product[],promoCode:string|null,pickup=false){
  const byId=new Map(products.map(p=>[p.id,p]));
  let subtotal=0,complete=true;
  for(const line of lines){
    const p=byId.get(line.productId);
    if(!p){complete=false;continue;}
    const variant=p.variants.find(v=>v.id===line.variantId);
    const base=variant?variant.priceRub:p.priceRub;
    const mods=p.modifierGroups.flatMap(g=>g.modifiers).filter(m=>line.modifierIds.includes(m.id));
    if(!Number.isInteger(line.quantity)||line.quantity<1||line.quantity>99||base==null||(p.variants.length>0&&!variant)||mods.length!==line.modifierIds.length||mods.some(m=>m.priceRub==null)){
      complete=false;continue;
    }
    subtotal+=(base+mods.reduce((sum,m)=>sum+(m.priceRub??0),0))*line.quantity;
  }
  const pickupDiscount=pickup?Math.round(subtotal*.10):0;
  const promoDiscount=promoCode==='PIZZA40'?Math.min(40,subtotal-pickupDiscount):0;
  return {subtotal,pickupDiscount,promoDiscount,total:subtotal-pickupDiscount-promoDiscount,complete};
}
