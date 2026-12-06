import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight, Banknote, Bike, CalendarDays, ChevronLeft, Clock3,
  CreditCard, DoorOpen, MapPin, MessageSquareText, ShoppingBag, Wallet
} from 'lucide-react';
import { catalogGateway } from '@/api';
import { useCartStore } from '@/features/cart/cartStore';
import { getCartQuote } from '@/features/cart/cartQuote';
import { useCheckoutDraft } from '@/features/orders/checkoutDraft';
import { useAccountAuth } from '@/features/account/authClient';
import {
  useOrdersStore, orderRub, type DeliveryTiming, type Fulfillment,
  type OrderItem, type PaymentMethod
} from '@/features/orders/ordersStore';
import './order-pages.css';

const paymentChoices:{value:PaymentMethod;label:string;Icon:typeof CreditCard}[]=[
  {value:'online',label:'Банковской картой онлайн',Icon:CreditCard},
  {value:'sbp',label:'СБП',Icon:Wallet},
  {value:'cash',label:'Наличными при получении',Icon:Banknote}
];

function SbpMark(){
  return <svg className="bmp-sbp-mark" width={27} height={27} viewBox="0 0 30 30"
    aria-hidden="true" fill="none">
    <path d="M4 4L19 15L4 26Z" stroke="#4089D6" strokeWidth="2.2" strokeLinejoin="round"/>
    <path d="M10 4L25 15L10 26Z" stroke="#66B451" strokeWidth="2.3" strokeLinejoin="round"/>
    <path d="M5 4L19 15L10 15Z" fill="#EE7A44"/>
    <path d="M5 26L19 15L10 15Z" fill="#885BBF"/>
    <path d="M19 9L26 15L19 21Z" fill="#E5B943"/>
  </svg>;
}

export function CheckoutPage(){
  const navigate=useNavigate();
  const {session,ready}=useAccountAuth();
  const lines=useCartStore(state=>state.lines);
  const promoCode=useCartStore(state=>state.promoCode);
  const clearCart=useCartStore(state=>state.clear);
  const placeDemoOrder=useOrdersStore(state=>state.placeDemoOrder);
  const {data:products=[],isLoading,isError}=useQuery({
    queryKey:['catalog','checkout'],queryFn:()=>catalogGateway.getProducts()
  });
  const draft=useCheckoutDraft();
  const {fulfillment,address,entrance,floor,deliveryComment,pickupComment,timing,scheduledAt,payment,contactName,contactPhone}=draft;
  const setFulfillment=(value:Fulfillment)=>draft.patch({fulfillment:value});
  const setAddress=(value:string)=>draft.patch({address:value});
  const setEntrance=(value:string)=>draft.patch({entrance:value});
  const setFloor=(value:string)=>draft.patch({floor:value});
  const comment=fulfillment==='pickup'?pickupComment:deliveryComment;
  const setComment=(value:string)=>draft.patch(fulfillment==='pickup'?{pickupComment:value}:{deliveryComment:value});
  const setTiming=(value:DeliveryTiming)=>draft.patch({timing:value});
  const setScheduledAt=(value:string)=>draft.patch({scheduledAt:value});
  const setPayment=(value:PaymentMethod)=>draft.patch({payment:value});
  const [error,setError]=useState('');

  const orderItems=useMemo(()=>{
    const byId=new Map(products.map(p=>[p.id,p]));
    return lines.flatMap((line):OrderItem[]=>{
      const p=byId.get(line.productId);
      if(!p)return [];
      const variant=p.variants.find(v=>v.id===line.variantId);
      const mods=p.modifierGroups.flatMap(g=>g.modifiers)
        .filter(m=>line.modifierIds.includes(m.id));
      return [{
        line:{...line,modifierIds:[...line.modifierIds]},
        name:p.name,category:p.category,imageUrl:p.imageUrl,
        variantTitle:variant?.title??(p.category==='Пиццы'?'30 см':'1 шт.'),
        modifierTitles:mods.map(m=>m.title),
        unitPrice:(variant?.priceRub??p.priceRub??0)+
          mods.reduce((sum,m)=>sum+(m.priceRub??0),0)
      }];
    });
  },[lines,products]);
  const quote=getCartQuote(lines,products,promoCode,fulfillment==='pickup');
  const {subtotal,pickupDiscount,promoDiscount,total}=quote;
  const discount=pickupDiscount+promoDiscount;
  const qty=orderItems.reduce((sum,item)=>sum+item.line.quantity,0);
  const localNow=new Date(Date.now()-new Date().getTimezoneOffset()*60_000)
    .toISOString().slice(0,16);

  function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!ready||isLoading||isError||!lines.length||orderItems.length!==lines.length||!quote.complete){
      setError('Состав заказа не загрузился. Вернитесь в корзину.');
      return;
    }
    if(fulfillment==='delivery'&&!address.trim()){
      setError('Укажите адрес доставки.');
      document.getElementById('bmp-checkout-address')?.focus();
      return;
    }
    if(timing==='scheduled'&&(!scheduledAt||new Date(scheduledAt).getTime()<=Date.now())){
      setError('Выберите будущую дату и время.');
      document.getElementById('bmp-checkout-time')?.focus();
      return;
    }
    if(contactPhone.trim()&&(!/^\+?[\d\s()\-]{10,20}$/.test(contactPhone.trim())||!/^\d{10,15}$/.test(contactPhone.replace(/\D/g,'')))){
      setError('Проверьте номер телефона.');
      document.getElementById('bmp-checkout-phone')?.focus();return;
    }
    setError('');
    // Demo only. No payment gateway, order API or actual restaurant acceptance.
    const id=placeDemoOrder({
      ownerId:session?.user.id??null,
      fulfillment,
      address:fulfillment==='delivery'?address.trim():'',
      entrance:fulfillment==='delivery'?entrance.trim():'',
      floor:fulfillment==='delivery'?floor.trim():'',
      comment:comment.trim(),
      timing,scheduledAt:timing==='scheduled'?scheduledAt:'',
      payment,items:orderItems,subtotal,discount,promoCode,total
    });
    clearCart();
    draft.reset();
    navigate('/orders/'+encodeURIComponent(id),{replace:true});
  }

  if(!lines.length)return <section className="bmp-order-page bmp-checkout-page">
    <h1 className="bmp-display text-3xl">Доставка и оплата</h1>
    <div className="bmp-orders-empty" role="status"><h2>Корзина пуста</h2><p>Добавьте блюда в корзину, чтобы перейти к оформлению.</p><Link className="bmp-order-primary-action" to="/menu">Перейти в меню <ArrowRight size={20}/></Link></div>
  </section>;
  return <section className="bmp-order-page bmp-checkout-page" aria-labelledby="bmp-checkout-heading">
    <div className="bmp-order-titlebar">
      <Link to="/cart" className="bmp-order-back" aria-label="Вернуться в корзину">
        <ChevronLeft size={29} strokeWidth={2.25} aria-hidden="true"/>
      </Link>
      <div>
        <h1 id="bmp-checkout-heading">Доставка и оплата</h1>
        <p>Укажите адрес и удобный способ оплаты</p>
      </div>
    </div>

    <form onSubmit={submit} noValidate>
      <div className="bmp-checkout-fulfillment" role="group" aria-label="Способ получения">
        <button type="button" aria-pressed={fulfillment==='delivery'}
          className={'bmp-choice-tile'+(fulfillment==='delivery'?' bmp-choice-tile--selected':'')}
          onClick={()=>{setFulfillment('delivery');setError('');}}>
          <Bike size={27} strokeWidth={1.8} aria-hidden="true"/><strong>Доставка</strong>
        </button>
        <button type="button" aria-pressed={fulfillment==='pickup'}
          className={'bmp-choice-tile'+(fulfillment==='pickup'?' bmp-choice-tile--selected':'')}
          onClick={()=>{setFulfillment('pickup');setError('');}}>
          <ShoppingBag size={27} strokeWidth={1.8} aria-hidden="true"/>
          <span>Самовывоз</span><em>−10%</em>
        </button>
      </div>

      {fulfillment==='delivery'?<div className="bmp-checkout-address">
        <label className="bmp-checkout-input-card bmp-checkout-input-card--wide" htmlFor="bmp-checkout-address">
          <MapPin size={26} strokeWidth={1.8} aria-hidden="true"/>
          <span><small>Адрес доставки</small>
            <input id="bmp-checkout-address" type="text" autoComplete="street-address"
              value={address} onChange={event=>{setAddress(event.target.value);setError('');}}
              placeholder="Улица, дом, квартира" maxLength={200}/>
          </span>
        </label>
        <div className="bmp-checkout-input-row">
          <label className="bmp-checkout-input-card" htmlFor="bmp-checkout-entrance">
            <DoorOpen size={25} strokeWidth={1.8} aria-hidden="true"/>
            <span><small>Подъезд</small><input id="bmp-checkout-entrance" type="text"
              inputMode="numeric" value={entrance} onChange={event=>setEntrance(event.target.value)}
              placeholder="—" maxLength={12}/></span>
          </label>
          <label className="bmp-checkout-input-card" htmlFor="bmp-checkout-floor">
            <span className="bmp-checkout-stairs" aria-hidden="true">
              <svg width={27} height={27} viewBox="0 0 28 28" fill="none">
                <path d="M2 25H8V19H14V13H20V7H26" stroke="currentColor"
                  strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span><small>Этаж</small><input id="bmp-checkout-floor" type="text"
              inputMode="numeric" value={floor} onChange={event=>setFloor(event.target.value)}
              placeholder="—" maxLength={12}/></span>
          </label>
        </div>
      </div>:<div className="bmp-checkout-pickup-note">
        <ShoppingBag size={25} strokeWidth={1.8} aria-hidden="true"/>
        <span><strong>Самовывоз</strong>
          <small>Адрес пиццерии появится после подключения реального оформления.</small>
        </span>
      </div>}

      <fieldset className="bmp-checkout-group">
        <legend>Контактные данные</legend>
        <div className="bmp-checkout-input-row">
          <label className="bmp-checkout-input-card"><span><small>Имя (необязательно в демо)</small><input type="text" autoComplete="off" maxLength={80} value={contactName} onChange={event=>draft.patch({contactName:event.target.value})} placeholder="Имя"/></span></label>
          <label className="bmp-checkout-input-card" htmlFor="bmp-checkout-phone"><span><small>Телефон (необязательно в демо)</small><input id="bmp-checkout-phone" type="tel" inputMode="tel" autoComplete="off" maxLength={20} value={contactPhone} onChange={event=>{draft.patch({contactPhone:event.target.value});setError('');}} placeholder="+7 (000) 000-00-00"/></span></label>
        </div>
      </fieldset>
      <label className="bmp-checkout-input-card bmp-checkout-comment" htmlFor="bmp-checkout-comment">
        <MessageSquareText size={26} strokeWidth={1.8} aria-hidden="true"/>
        <span><small>{fulfillment==='pickup'?'Комментарий к самовывозу':'Комментарий к заказу'}</small>
          <textarea id="bmp-checkout-comment" value={comment}
            onChange={event=>setComment(event.target.value)}
            placeholder={fulfillment==='pickup'
              ?'Например: заказ заберёт другой человек'
              :'Например: домофон не работает'} rows={1} maxLength={500}/>
        </span>
      </label>

      <fieldset className="bmp-checkout-group">
        <legend>Время {fulfillment==='delivery'?'доставки':'получения'}</legend>
        <div className="bmp-checkout-timing">
          <button type="button" aria-pressed={timing==='asap'}
            className={'bmp-checkout-time-tile'+(timing==='asap'?' bmp-checkout-time-tile--active':'')}
            onClick={()=>{setTiming('asap');setError('');}}>
            <Clock3 size={27} strokeWidth={1.8} aria-hidden="true"/>
            <span><strong>Как можно скорее</strong><small>Время уточняется</small></span>
          </button>
          <button type="button" aria-pressed={timing==='scheduled'}
            className={'bmp-checkout-time-tile'+(timing==='scheduled'?' bmp-checkout-time-tile--active':'')}
            onClick={()=>{setTiming('scheduled');setError('');}}>
            <CalendarDays size={27} strokeWidth={1.8} aria-hidden="true"/>
            <span><strong>К определённому времени</strong></span>
          </button>
        </div>
        {timing==='scheduled'&&<label className="bmp-checkout-schedule" htmlFor="bmp-checkout-time">
          Выберите дату и время
          <input id="bmp-checkout-time" type="datetime-local" min={localNow}
            value={scheduledAt} onChange={event=>{setScheduledAt(event.target.value);setError('');}}/>
        </label>}
      </fieldset>

      <fieldset className="bmp-checkout-group">
        <legend>Способ оплаты</legend>
        <div className="bmp-checkout-payments">
          {paymentChoices.map(({value,label,Icon})=>
            <label key={value} className={'bmp-checkout-payment'+(payment===value?' bmp-checkout-payment--selected':'')}>
              <input type="radio" name="payment-method" value={value} checked={payment===value}
                onChange={()=>setPayment(value)}/>
              {value==='sbp'?<SbpMark/>:<Icon size={25} strokeWidth={1.8} aria-hidden="true"/>}
              <span>{label}</span>
              <i aria-hidden="true"/>
            </label>)}
        </div>
      </fieldset>

      <div className="bmp-checkout-total">
        <span>{qty} {qty===1?'товар':qty>=2&&qty<=4?'товара':'товаров'}</span>
        <strong>{orderRub(total)}</strong>
      </div>
      {pickupDiscount>0&&<p className="bmp-checkout-discount">Самовывоз −10%: {orderRub(pickupDiscount)}</p>}
      {promoDiscount>0&&<p className="bmp-checkout-discount">Промокод {promoCode}: скидка {orderRub(promoDiscount)}</p>}
      <p className="bmp-checkout-demo-note">
        Приём заказов пока не подключён. Вы можете сохранить состав заказа на этом устройстве. Пиццерия его не получит, оплата не проводится. Не вводите реальные контактные данные.
      </p>
      {error&&<p className="bmp-checkout-error" role="alert">{error}</p>}
      <button type="submit" className="bmp-checkout-submit" disabled={!ready||isLoading||isError||!lines.length||!quote.complete}>
        Сохранить заказ <ArrowRight size={24} strokeWidth={2.25} aria-hidden="true"/>
      </button>
      {(!lines.length||isError)&&<Link to="/cart" className="bmp-checkout-cart-link">
        {isLoading?'Загружаем состав заказа…':'Вернуться в корзину'}
      </Link>}
    </form>
  </section>;
}
