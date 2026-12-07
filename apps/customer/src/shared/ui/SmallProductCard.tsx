import { Heart, Plus } from 'lucide-react';
import type { Product } from '@/domain/catalog';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import { useFavoritesStore } from '@/features/favorites/favoritesStore';
import { ProductPhoto } from './ProductPhoto';

export function SmallProductCard({product}:{product:Product}){
  const open=useProductSheetStore(s=>s.openProduct);
  const saved=useFavoritesStore(s=>s.ids.includes(product.id));
  const toggle=useFavoritesStore(s=>s.toggle);
  return <article className="bmp-menu-small-card group relative min-w-0 overflow-hidden rounded-[22px] bg-[#FFFDF9]">
    <button type="button" onClick={()=>open(product.id)} className="relative block aspect-square w-full overflow-hidden rounded-t-[22px]" aria-label={'Открыть '+product.name}>
      <ProductPhoto src={product.imageUrl} alt={product.name} className="h-full w-full object-cover"/>
    </button>
    <button type="button" onClick={()=>toggle(product.id)} aria-pressed={saved}
      aria-label={saved?'Убрать '+product.name+' из избранного':'Добавить '+product.name+' в избранное'}
      className="bmp-card-favorite absolute right-[1px] top-[1px] z-20 grid h-[44px] w-[44px] place-items-center rounded-full">
      <Heart size={18} strokeWidth={2.15} fill={saved?'currentColor':'none'} className="text-primary" aria-hidden="true"/>
    </button>
    <div className="bmp-product-glass flex min-h-[112px] flex-col rounded-b-[21px] px-3 pb-3 pt-3">
      <button type="button" onClick={()=>open(product.id)} className="bmp-body-strong text-left text-[14px] leading-5 text-ink">{product.name}</button>
      {product.description&&<p className="bmp-menu-small-description bmp-body mt-1 text-[11px] leading-[1.3] text-[#69706A]">{product.description}</p>}
      <div className="mt-auto flex items-end justify-between gap-1 pt-3">
        <span className="bmp-price text-[20px]">{product.priceRub===null?'Уточняется':product.priceRub+' ₽'}</span>
        <button type="button" onClick={()=>open(product.id)}
          aria-label={'Выбрать '+product.name} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#16833D] text-white">
          <Plus size={22} strokeWidth={2.5} aria-hidden="true"/>
        </button>
      </div>
    </div>
  </article>;
}

