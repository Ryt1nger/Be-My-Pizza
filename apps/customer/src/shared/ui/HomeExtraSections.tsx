import { useLayoutEffect, useRef, useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import { ArrowRight, ChefHat, Heart, MapPin, Plus, Users, User, UtensilsCrossed, X } from 'lucide-react';
import type { Product } from '@/domain/catalog';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import { useCartStore } from '@/features/cart/cartStore';
import { ProductPhoto } from './ProductPhoto';
import './home-extra.css';

const occasions=[
 {id:'solo',title:'Для себя',subtitle:'Любимый вкус и напиток',icon:User,theme:'solo',art:['margherita'],lines:[['margherita',1],['berry-mors',1]]},
 {id:'duo',title:'На двоих',subtitle:'Две пиццы на выбор',icon:Heart,theme:'duo',art:['pepperoni','four-cheeses'],lines:[['pepperoni',1],['four-cheeses',1]]},
 {id:'party',title:'Для компании',subtitle:'Пицца, закуска и напитки',icon:Users,theme:'party',art:['ham-bacon','margherita','french-fries'],lines:[['ham-bacon',1],['margherita',1],['french-fries',1],['berry-mors',2]]}
] as const;
type OccasionId=typeof occasions[number]['id'];
const rub=(n:number)=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(n)+' ₽';
const variantFor=(p:Product)=>p.variants.find(v=>v.id==='30')??p.variants[0];
const priceFor=(p:Product)=>p.variants.length?variantFor(p)?.priceRub??null:p.priceRub;
const shortDescription=(p:Product)=>p.description?.replace(/^Пицца на тонком тесте с(?:о)?\s+/i,'').replace(/\.$/,'')??'';

export function HomeExtraSections({products}:{products:Product[]}){
 const [selected,setSelected]=useState<OccasionId|null>(null);
 const [message,setMessage]=useState('');
 const dialogRef=useRef<HTMLDialogElement>(null);
 const closeRef=useRef<HTMLButtonElement>(null);
 useLayoutEffect(()=>{
  const dialog=dialogRef.current;
  if(!selected||!dialog)return;
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const y=window.scrollY,body=document.body,html=document.documentElement;
  const bodyStyle={position:body.style.position,top:body.style.top,left:body.style.left,right:body.style.right,width:body.style.width,overflow:body.style.overflow};
  const htmlOverflow=html.style.overflow;
  body.style.position='fixed';body.style.top='-'+y+'px';body.style.left='0';body.style.right='0';body.style.width='100%';body.style.overflow='hidden';html.style.overflow='hidden';
  dialog.showModal();closeRef.current?.focus({preventScroll:true});
  return()=>{if(dialog.open)dialog.close();Object.assign(body.style,bodyStyle);html.style.overflow=htmlOverflow;window.scrollTo(0,y);if(previous?.isConnected)previous.focus({preventScroll:true});};
 },[selected]);
 const closeBundle=()=>{setSelected(null);setMessage('');};
 const navigate=useNavigate();
 const open=useProductSheetStore(s=>s.openProduct);
 const add=useCartStore(s=>s.add);
 const productById=(id:string)=>products.find(p=>p.id===id);
 const featured=productById('pear-gorgonzola');
 const addOns=['cheese-sticks','berry-mors','nuggets','french-fries'].map(productById).filter((p):p is Product=>Boolean(p));
 const active=occasions.find(o=>o.id===selected);
 const available=occasions.filter(o=>o.lines.every(([id])=>productById(id)));
 const bundle=active?.lines.flatMap(([id,quantity])=>{const product=productById(id);return product?[{product,quantity,variant:variantFor(product),price:priceFor(product)}]:[];})??[];
 const total=bundle.reduce((sum,line)=>sum+(line.price??0)*line.quantity,0);
 const canAdd=Boolean(active&&bundle.length===active.lines.length&&bundle.every(l=>l.price!==null&&l.product.modifierGroups.every(g=>g.minSelected===0)));
 function addBundle(){
  if(!canAdd)return;
  // Use the same keys, default variants and cart state as ProductModal.
  const next=bundle.map(l=>({key:[l.product.id,l.variant?.id??'base'].join(':'),productId:l.product.id,variantId:l.variant?.id,modifierIds:[],quantity:l.quantity}));
  const current=useCartStore.getState().lines;
  if(next.some(line=>(current.find(l=>l.key===line.key)?.quantity??0)+line.quantity>99)){
   setMessage('В корзине уже максимальное количество одной из позиций.');return;
  }
  next.forEach(add);
  setMessage('');setSelected(null);navigate('/cart');
 }
 return <div className="bmp-home-extra" data-home-extra>
  {available.length>0&&<section aria-labelledby="home-occasions-title" className="hx-occasions">
   <div className="hx-heading"><div><h2 id="home-occasions-title">На любой случай</h2><p>Подборки для любого повода</p></div></div>
   <div className="hx-occasion-grid">
    {available.map(o=><button type="button" key={o.id} className={'hx-occasion hx-occasion--'+o.theme} data-occasion={o.id}
      aria-haspopup="dialog" aria-expanded={selected===o.id} aria-controls={selected===o.id?'hx-bundle-panel':undefined}
      onClick={()=>{setMessage('');setSelected(v=>v===o.id?null:o.id);}}>
     <div className="hx-occasion-art" aria-hidden="true">{o.art.map((id,i)=>{const p=productById(id);return p?<ProductPhoto key={id} src={p.imageUrl} alt="" className={'hx-occasion-photo hx-occasion-photo--'+i}/>:null;})}</div>
     <div className="hx-occasion-copy"><o.icon size={17} aria-hidden="true"/><strong>{o.title}</strong><span>{o.subtitle}</span></div>
     <span className="hx-round-arrow" aria-hidden="true"><ArrowRight size={19}/></span>
    </button>)}
   </div>
   {active&&<dialog ref={dialogRef} id="hx-bundle-panel" className="hx-bundle" aria-modal="true" aria-labelledby="hx-bundle-title"
     onCancel={event=>{event.preventDefault();closeBundle();}}
     onClick={event=>{if(event.target!==event.currentTarget)return;const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeBundle();}}>
    <div className="hx-bundle-heading"><div><h3 id="hx-bundle-title">{active.title}</h3><p>Готовая подборка по ценам меню</p></div><button ref={closeRef} type="button" className="hx-close" aria-label="Закрыть подборку" onClick={closeBundle}><X size={23}/></button></div>
    <div className="hx-bundle-lines">{bundle.map(l=><div key={l.product.id} className="hx-bundle-line">
     <ProductPhoto src={l.product.imageUrl} alt="" className="hx-line-photo"/>
     <div className="hx-line-name"><strong>{l.product.name}</strong><span>{[l.variant?.title,l.quantity+' шт.'].filter(Boolean).join(' · ')}</span></div>
     <strong className="hx-line-price">{l.price===null?'Уточняется':rub(l.price*l.quantity)}</strong>
    </div>)}</div>
    {message&&<p role="alert" className="hx-message">{message}</p>}
    <div className="hx-bundle-bottom"><span>Итого <strong>{canAdd?rub(total):'Уточняется'}</strong></span><button type="button" className="hx-primary" disabled={!canAdd} onClick={addBundle}>В корзину <ArrowRight size={20}/></button></div>
   </dialog>}
  </section>}
  <div className="hx-food-grid">
   {featured&&<section aria-labelledby="hx-feature-title" className="hx-feature">
    <div className="hx-feature-art" aria-hidden="true"><ProductPhoto src={featured.imageUrl} alt=""/></div>
    <div className="hx-feature-copy">
     <span className="hx-feature-badge">Рекомендуем попробовать</span>
     <h2 id="hx-feature-title">{featured.name}</h2>
     <p>{shortDescription(featured)}</p>
     <div className="hx-feature-bottom"><strong>{priceFor(featured)===null?'Цена уточняется':rub(priceFor(featured)!)}</strong><button className="hx-feature-button" type="button" onClick={()=>open(featured.id)}>Попробовать <ArrowRight size={19}/></button></div>
    </div>
   </section>}
   {addOns.length>0&&<section aria-labelledby="hx-addons-title" className="hx-addons">
    <div className="hx-heading"><div><h2 id="hx-addons-title">Идеальное дополнение</h2><p>Добавьте к любимой пицце</p></div></div>
    <div className="hx-addon-grid">{addOns.map(p=><article key={p.id} className="hx-addon-card">
     <button type="button" className="hx-addon-art" onClick={()=>open(p.id)} aria-label={'Открыть '+p.name}><ProductPhoto src={p.imageUrl} alt={p.name}/></button>
     <div className="hx-addon-copy"><button type="button" className="hx-addon-name" onClick={()=>open(p.id)}>{p.name}</button><div className="hx-addon-bottom"><strong>{p.priceRub===null?'Уточняется':rub(p.priceRub)}</strong><button type="button" className="hx-plus" aria-label={'Выбрать '+p.name} onClick={()=>open(p.id)}><Plus size={21}/></button></div></div>
    </article>)}</div>
    <Link className="hx-menu-link" to="/menu">Смотреть всё меню <ArrowRight size={17}/></Link>
   </section>}
  </div>
  <div className="hx-info-grid">
   <section aria-labelledby="hx-about-title" className="hx-about">
    <div className="hx-about-copy"><h2 id="hx-about-title">Почему Be My Pizza?</h2><p>Любимые вкусы, авторские рецепты и горячие закуски — в одном меню.</p>
     <div className="hx-values"><span><ChefHat size={23}/>Тонкое тесто</span><span><UtensilsCrossed size={23}/>Разные вкусы</span><span><Heart size={23}/>Для любого повода</span></div>
     <Link to="/about" className="hx-about-link">О пиццерии <ArrowRight size={18}/></Link>
    </div>
    <div className="hx-about-art" aria-hidden="true">{productById('pepperoni')&&<ProductPhoto src={productById('pepperoni')!.imageUrl} alt=""/>}</div>
   </section>
   <section aria-labelledby="hx-near-title" className="hx-near">
    <div className="hx-near-heading"><span className="hx-near-pin"><MapPin size={26}/></span><div><h2 id="hx-near-title">Мы рядом</h2><p>Пиццерия в Орехово</p></div></div>
    <p className="hx-near-description">Доставка и самовывоз. Выберите удобный способ получения при оформлении.</p>
    <div className="hx-near-links"><Link to="/delivery">Доставка и самовывоз <ArrowRight size={19}/></Link><Link to="/support">Связаться с нами <ArrowRight size={19}/></Link></div>
   </section>
  </div>
 </div>;
}
