import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { catalogGateway } from '@/api';
import { useCartStore } from './cartStore';
import { getCartQuote } from './cartQuote';

export function MobileCartBar(){
  const lines=useCartStore(s=>s.lines);
  const promoCode=useCartStore(s=>s.promoCode);
  const {data:products,isError,isLoading}=useQuery({queryKey:['catalog','cart'],queryFn:()=>catalogGateway.getProducts()});
  const quote=products?getCartQuote(lines,products,promoCode):null;
  const price=quote?.complete&&!isError&&!isLoading?quote.total.toLocaleString('ru-RU')+' ₽':null;
  return <Link to="/cart" className="bmp-mobile-cart-bar" aria-label="Перейти в корзину">
    <ShoppingBag size={23} strokeWidth={2} aria-hidden="true"/>
    <span>Корзина</span><strong aria-live="polite">{price??'Уточнить сумму'}</strong>
    <ArrowRight size={20} aria-hidden="true"/>
  </Link>;
}
