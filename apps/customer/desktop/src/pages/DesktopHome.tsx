import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Truck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { catalogGateway } from '@/api';
import type { Product } from '@/domain/catalog';
import { promotions } from '@/features/promotions/promotionsData';
import { PizzaProductCard } from '@/shared/ui/PizzaProductCard';
import { CompactProductCard } from '../components/catalog/CompactProductCard';
import { PromotionBanner } from '../components/ui/PromotionBanner';
import { animateHomeRail } from '../hooks/animateHomeRail';
import '../styles/catalog.css';
import '../styles/home-carousel.css';
import homePepperoni from '../assets/hero/home-pepperoni-owner.webp';
const popularIds=['ham-bacon','four-cheeses','pepperoni','margherita'];
export function DesktopHome(){
 const {data:products=[],isLoading,isError}=useQuery({queryKey:['catalog','home'],queryFn:()=>catalogGateway.getProducts()});
 const popular=popularIds.map(id=>products.find(p=>p.id===id)).filter((p):p is Product=>Boolean(p));
 const items=[...popular,...products.filter(p=>!popularIds.includes(p.id))];
 const trackRef=useRef<HTMLDivElement>(null);
 const cancelScroll=useRef<null|(()=>void)>(null);
 const targetScroll=useRef<number|null>(null);
 const [edges,setEdges]=useState({previous:false,next:false});
 useEffect(()=>{
  const track=trackRef.current;
  if(!track)return;
  const sync=()=>{
   const max=track.scrollWidth-track.clientWidth;
   const position=targetScroll.current??track.scrollLeft;
   const previous=position>2,next=position<max-2;
   setEdges(old=>old.previous===previous&&old.next===next?old:{previous,next});
  };
  sync();track.addEventListener('scroll',sync,{passive:true});
  const reset=()=>{cancelScroll.current?.();cancelScroll.current=null;targetScroll.current=null;sync();};
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(reset):null;
  resize?.observe(track);
  window.addEventListener('resize',reset);
  return()=>{cancelScroll.current?.();cancelScroll.current=null;targetScroll.current=null;track.removeEventListener('scroll',sync);resize?.disconnect();window.removeEventListener('resize',reset);};
 },[items.length,isLoading,isError]);
 const scroll=(direction:-1|1)=>{
  const track=trackRef.current;if(!track)return;
  const first=track.firstElementChild,second=first?.nextElementSibling;
  const step=first&&second?second.getBoundingClientRect().left-first.getBoundingClientRect().left:track.clientWidth;
  const max=Math.max(0,track.scrollWidth-track.clientWidth);
  const target=Math.max(0,Math.min(max,(targetScroll.current??track.scrollLeft)+direction*step));
  cancelScroll.current?.();cancelScroll.current=null;
  targetScroll.current=target;
  setEdges({previous:target>2,next:target<max-2});
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){track.scrollLeft=target;targetScroll.current=null;return;}
  cancelScroll.current=animateHomeRail(track,target,()=>{
   cancelScroll.current=null;targetScroll.current=null;
   setEdges({previous:track.scrollLeft>2,next:track.scrollLeft<track.scrollWidth-track.clientWidth-2});
  });
 };
 return <div className="d-home" data-desktop-release="V10">
  <section className="d-hero" aria-labelledby="d-home-title">
   <div className="d-hero-art" aria-hidden="true"><img src={homePepperoni} alt="" width={1672} height={941} fetchPriority="high"/></div>
   <div className="d-hero-copy"><h1 id="d-home-title">Настоящая пицца<br/>рядом</h1><p>Свежие ингредиенты, быстрая доставка<br/>в Орехово</p><div className="d-hero-actions"><Link className="d-order-button" to="/menu">Заказать пиццу <ArrowRight size={25}/></Link><Link className="d-delivery" to="/delivery"><Truck size={30}/><span>Доставка в <strong>Орехово</strong></span></Link></div></div>
  </section>
  <section aria-label="Акции и предложения" className="d-promo-grid">{promotions.slice(0,2).map(p=><PromotionBanner key={p.id} promotion={p}/>)}</section>
  <section className="d-popular" aria-labelledby="d-popular-title"><div className="d-section-heading"><div className="d-popular-title"><h2 id="d-popular-title">Популярное</h2>{!isLoading&&!isError&&items.length>0&&<span className="d-popular-total">{items.length} товаров в меню</span>}</div><div className="d-popular-actions">
    {!isLoading&&!isError&&items.length>0&&<div className="d-popular-arrows" role="group" aria-label="Листать товары">
     <button type="button" className="d-icon d-popular-arrow" aria-label="Предыдущие товары" aria-controls="d-popular-track" disabled={!edges.previous} onClick={()=>scroll(-1)}><ChevronLeft size={25} aria-hidden="true"/></button>
     <button type="button" className="d-icon d-popular-arrow" aria-label="Следующие товары" aria-controls="d-popular-track" disabled={!edges.next} onClick={()=>scroll(1)}><ChevronRight size={25} aria-hidden="true"/></button>
    </div>}
    <Link to="/menu">Смотреть всё <ArrowRight size={22}/></Link>
   </div></div>
   {isLoading?<p role="status">Загружаем товары…</p>:isError?<p role="alert">Не удалось загрузить товары.</p>:items.length===0?<p>Товары пока недоступны.</p>:<div className="d-catalog-existing d-home-catalog"><div id="d-popular-track" ref={trackRef} role="region" aria-label="Товары из меню" className="bmp-menu-products-grid d-catalog-search-grid d-home-rail-v7">{items.map(p=>p.category==='Пиццы'?<PizzaProductCard key={p.id} product={p} display={{sizeLabel:p.weightGrams?'30 см · '+p.weightGrams+' г':'Размер уточняется'}}/>:<CompactProductCard key={p.id} product={p}/>)}</div></div>}
  </section>
 </div>;
}
