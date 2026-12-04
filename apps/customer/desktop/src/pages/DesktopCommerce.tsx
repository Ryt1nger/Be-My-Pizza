import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { catalogGateway } from '@/api';
import { useCartStore } from '@/features/cart/cartStore';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderConfirmationPage } from '@/pages/OrderConfirmationPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { ProductPhoto } from '@/shared/ui/ProductPhoto';
import '@/pages/account-pages.css';
import '../styles/commerce.css';

// Presentation only: keep all original mutation, pricing and validation handlers.
export function DesktopCart(){
 return <div className="d-commerce d-cart-page"><CartPage/><p className="d-commerce-note">Демоверсия: стоимость доставки и заказа показана для демонстрации. Реальная доставка и оплата не подключены.</p></div>;
}

// Read-only item overview. Totals and submission stay in the original form;
// do not recompute the checkout discount or expose new cart mutations here.
function CheckoutItems(){
 const lines=useCartStore(s=>s.lines);
 const {data:products=[],isLoading,isError}=useQuery({queryKey:['catalog','checkout'],queryFn:()=>catalogGateway.getProducts()});
 return <aside className="d-checkout-items" aria-labelledby="d-checkout-items-title">
  <div className="d-checkout-items-heading"><h2 id="d-checkout-items-title">Ваш заказ</h2><span>Товаров: {lines.reduce((n,line)=>n+line.quantity,0)}</span></div>
  {isLoading?<p role="status">Загружаем состав заказа…</p>:isError?<p role="alert">Не удалось загрузить состав заказа.</p>:!lines.length?<p>Корзина пуста.</p>:<ul className="d-checkout-list">
    {lines.map(line=>{
      const p=products.find(product=>product.id===line.productId);
      if(!p)return <li key={line.key} className="d-checkout-unavailable">Товар недоступен. Проверьте корзину.</li>;
      const variant=p.variants.find(v=>v.id===line.variantId);
      const modifiers=p.modifierGroups.flatMap(g=>g.modifiers).filter(m=>line.modifierIds.includes(m.id));
      return <li key={line.key} className="d-checkout-line">
        <ProductPhoto src={p.imageUrl} alt={p.name} className="d-checkout-photo"/>
        <div><strong>{p.name}</strong>{variant&&<small>{variant.title}</small>}{modifiers.length>0&&<small>{modifiers.map(m=>m.title).join(', ')}</small>}</div>
        <span>{line.quantity} шт.</span>
      </li>;
    })}
  </ul>}
  <Link to="/cart" className="d-checkout-edit">Изменить состав заказа <ArrowRight size={19} aria-hidden="true"/></Link>
  <p className="d-commerce-note">Итог с учётом выбранного способа получения и скидок рассчитывается в форме оформления заказа.</p>
 </aside>;
}
export function DesktopCheckout(){
 return <div className="d-commerce d-checkout-page"><CheckoutPage/><CheckoutItems/></div>;
}
export function DesktopOrderConfirmation(){
 return <div className="d-commerce d-confirmation-page"><OrderConfirmationPage/></div>;
}
export function DesktopOrders(){
 return <div className="d-commerce d-orders-page"><OrdersPage/></div>;
}
