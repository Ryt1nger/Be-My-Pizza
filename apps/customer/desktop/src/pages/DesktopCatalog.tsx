import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { catalogGateway } from '@/api';
import type { ProductCategory } from '@/domain/catalog';
import { ProductPhoto } from '@/shared/ui/ProductPhoto';
import { MenuCategoryPage } from '@/pages/MenuPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { CompactProductCard } from '../components/catalog/CompactProductCard';
import '../styles/catalog.css';
import '../styles/menu-motion.css';
import { useMenuCardMotion } from '../hooks/useMenuCardMotion';

const categories: {slug:string;category:ProductCategory;title:string;description:string;photoId:string}[] = [
 {slug:'pizza',category:'Пиццы',title:'Пицца',description:'Классические и авторские рецепты',photoId:'pepperoni'},
 {slug:'snacks',category:'Закуски',title:'Горячие закуски',description:'Картофель, наггетсы и сырные палочки',photoId:'nuggets'},
 {slug:'drinks',category:'Напитки',title:'Напитки',description:'Ягодный морс',photoId:'berry-mors'},
];
const countLabel=(n:number)=>`${n} ${n%100>=11&&n%100<=14?'позиций':n%10===1?'позиция':n%10>=2&&n%10<=4?'позиции':'позиций'}`;
export function DesktopMenu(){
 const motionRef=useRef<HTMLElement>(null);
 useMenuCardMotion(motionRef,'/menu');
 const [term,setTerm]=useState('');
 const {data:products=[],isLoading,isError}=useQuery({queryKey:['catalog','menu'],queryFn:()=>catalogGateway.getProducts()});
 const query=term.trim().toLocaleLowerCase('ru');
 const matches=query?products.filter(p=>`${p.name} ${p.description??''}`.toLocaleLowerCase('ru').includes(query)):[];
 return <section ref={motionRef} data-bmp-menu-motion className="d-catalog-page" aria-labelledby="desktop-menu-title">
  <div className="d-catalog-heading">
   <div><h1 id="desktop-menu-title">Меню</h1><p>Выберите категорию и соберите свой идеальный заказ</p></div>
   <div className="d-catalog-search"><Search aria-hidden="true" size={27}/><input aria-label="Поиск по всему меню" type="search" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Поиск по меню"/>{term&&<button type="button" className="d-icon" aria-label="Очистить поиск" onClick={()=>setTerm('')}><X size={20}/></button>}</div>
  </div>
  {isLoading?<p className="d-catalog-status" role="status">Загружаем меню…</p>:isError?<p className="d-catalog-status" role="alert">Не удалось загрузить меню. Попробуйте позже.</p>:query?<>
   <p role="status" className="d-catalog-status">{matches.length?`Найдено: ${countLabel(matches.length)}`:'Ничего не найдено'}</p>
   <div className="d-catalog-search-grid">{matches.map(product=><CompactProductCard key={product.id} product={product}/>)}</div>
  </>:<div className="d-category-grid">{categories.map(c=>{
   const items=products.filter(p=>p.category===c.category);
   if(!items.length)return null;
   const photo=items.find(p=>p.id===c.photoId)??items[0];
   return <Link key={c.slug} className="d-category-card" to={'/menu/'+c.slug}>
    <div className="d-category-art"><ProductPhoto src={photo.imageUrl} alt=""/></div>
    <div className="d-category-copy"><h2>{c.title}</h2><p>{c.description}</p><span className="d-category-count">{countLabel(items.length)}</span></div>
    <span className="d-category-arrow" aria-hidden="true"><ArrowRight size={29}/></span>
   </Link>;
  })}{products.length===0&&<p role="status" className="d-catalog-status">В меню пока нет товаров.</p>}</div>}
 </section>;
}
// Preserve all original category filtering/sorting and favorite state handlers.
export function DesktopMenuCategory(){
 const motionRef=useRef<HTMLDivElement>(null);
 const {pathname}=useLocation();
 useMenuCardMotion(motionRef,pathname);
 return <div ref={motionRef} data-bmp-menu-motion className="d-catalog-existing"><MenuCategoryPage/></div>;
}
export function DesktopFavorites(){return <div className="d-catalog-existing"><FavoritesPage/></div>;}
