import { Heart, Plus } from 'lucide-react';
import type { Product } from '@/domain/catalog';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import { ProductPhoto } from '@/shared/ui/ProductPhoto';
export function CompactProductCard({product}:{product:Product}){
 const saved=useFavoritesStore(s=>s.ids.includes(product.id));
 const toggle=useFavoritesStore(s=>s.toggle);
 const open=useProductSheetStore(s=>s.openProduct);
 const variant=product.variants.find(v=>v.id==='30')??product.variants[0];
 const facts=[variant?.title,product.weightGrams!=null?`${product.weightGrams} г`:null].filter(Boolean).join(' · ');
 return <article className="d-product">
  <button type="button" className="d-product-art" aria-label={'Открыть '+product.name} onClick={()=>open(product.id)}><ProductPhoto src={product.imageUrl} alt={product.name}/></button>
  <div className="d-product-copy">
   <button type="button" className="d-favorite d-icon" aria-pressed={saved} aria-label={(saved?'Убрать из избранного: ':'В избранное: ')+product.name} onClick={()=>toggle(product.id)}><Heart size={22} fill={saved?'currentColor':'none'}/></button>
   <button type="button" className="d-product-name" onClick={()=>open(product.id)}>{product.name}</button>
   {product.description&&<p className="d-product-description" title={product.description}>{product.description}</p>}
   {facts&&<p className="d-product-facts">{facts}</p>}
   <div className="d-product-bottom"><strong>{product.priceRub===null?'Цена уточняется':`${product.priceRub} ₽`}</strong><button type="button" className="d-plus" aria-label={'Выбрать '+product.name} onClick={()=>open(product.id)}><Plus size={24}/></button></div>
  </div>
 </article>;
}
