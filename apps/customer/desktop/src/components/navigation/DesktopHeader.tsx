import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, MapPin, Search, ShoppingCart, UserRound, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { catalogGateway } from '@/api';
import { useCartStore } from '@/features/cart/cartStore';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import { BrandLogo } from '@/shared/ui/BrandLogo';
import { ProductPhoto } from '@/shared/ui/ProductPhoto';

const categories = [{path:'pizza',title:'Пицца'},{path:'snacks',title:'Горячие закуски'},{path:'drinks',title:'Напитки'}] as const;
export function DesktopHeader(){
 const [panel,setPanel]=useState<'menu'|'search'|null>(null);
 const [term,setTerm]=useState('');
 const header=useRef<HTMLElement>(null);
 const menuButton=useRef<HTMLButtonElement>(null);
 const searchButton=useRef<HTMLButtonElement>(null);
 const searchInput=useRef<HTMLInputElement>(null);
 const location=useLocation();
 const hideCart=['/cart','/checkout','/profile'].includes(location.pathname.replace(/\/+$/, ''));
 const navigate=useNavigate();
 const count=useCartStore(s=>s.lines.reduce((sum,line)=>sum+line.quantity,0));
 const openProduct=useProductSheetStore(s=>s.openProduct);
 const {data:products=[],isLoading,isError}=useQuery({queryKey:['catalog','desktop-search'],queryFn:()=>catalogGateway.getProducts(),enabled:panel==='search'});
 const query=term.trim().toLocaleLowerCase('ru');
 const results=query?products.filter(p=>`${p.name} ${p.description??''}`.toLocaleLowerCase('ru').includes(query)):[];
 useEffect(()=>{setPanel(null);setTerm('');},[location.pathname]);
 useEffect(()=>{
  if(!panel)return;
  if(panel==='search')searchInput.current?.focus();
  const outside=(event:PointerEvent)=>{if(event.target instanceof Node&&!header.current?.contains(event.target))setPanel(null);};
  const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();setPanel(null);(panel==='menu'?menuButton:searchButton).current?.focus();}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
 },[panel]);
 const navClass=({isActive}:{isActive:boolean})=>'d-nav-link'+(isActive?' d-active':'');
 return <header className="d-header" ref={header}>
  <div className="d-container d-header-inner">
   <Link to="/" className="d-logo" aria-label="Be My Pizza — главная"><BrandLogo/></Link>
   <nav className="d-main-nav" aria-label="Основная навигация">
    <NavLink end to="/" className={navClass}>Главная</NavLink>
    <div className="d-menu-anchor">
     <button ref={menuButton} type="button" className={'d-nav-link'+(location.pathname.startsWith('/menu')?' d-active':'')} aria-expanded={panel==='menu'} aria-controls="d-menu-links" onClick={()=>setPanel(p=>p==='menu'?null:'menu')}>Меню <ChevronDown size={16}/></button>
     {panel==='menu'&&<div className="d-dropdown" id="d-menu-links">
      <Link to="/menu" onClick={()=>setPanel(null)}>Все категории</Link>
      {categories.map(c=><Link key={c.path} to={'/menu/'+c.path} onClick={()=>setPanel(null)}>{c.title}</Link>)}
     </div>}
    </div>
    <NavLink to="/promotions" className={navClass}>Акции</NavLink>
    <NavLink to="/about" className={navClass}>О нас</NavLink>
    <NavLink to="/support" className={navClass}>Поддержка</NavLink>
   </nav>
   <div className="d-header-actions">
    <Link to="/delivery" className="d-location" aria-label="Орехово — доставка и оплата"><MapPin size={22}/><span>Орехово</span></Link>
    <button ref={searchButton} className="d-icon" type="button" aria-label="Поиск по меню" aria-expanded={panel==='search'} aria-controls="d-search-panel" onClick={()=>setPanel(p=>p==='search'?null:'search')}><Search/></button>
    <NavLink to="/favorites" className="d-icon" aria-label="Избранное"><Heart/></NavLink>
    <NavLink to="/profile" className="d-icon" aria-label="Профиль"><UserRound/></NavLink>
    {!hideCart&&<><span className="d-header-separator" aria-hidden="true"/>
    <Link to="/cart" className="d-cart" aria-label={`Корзина: ${count} товаров`}><span className="d-cart-icon"><ShoppingCart size={26}/>{count>0&&<span className="d-count">{count>99?'99+':count}</span>}</span><span>Корзина</span></Link></>}
   </div>
   {panel==='search'&&<section className="d-search-panel" id="d-search-panel" aria-label="Поиск товаров">
    <div className="d-search-field"><Search size={20}/><input ref={searchInput} value={term} onChange={e=>setTerm(e.target.value)} type="search" placeholder="Название или ингредиент" aria-label="Поиск товаров"/><button type="button" className="d-icon" aria-label="Закрыть поиск" onClick={()=>{setPanel(null);searchButton.current?.focus();}}><X size={20}/></button></div>
    <div className="d-search-results" aria-live="polite">
     {isLoading?<p>Загружаем меню…</p>:isError?<p role="alert">Не удалось загрузить меню.</p>:!query?<p>Введите название блюда.</p>:!results.length?<p>Ничего не найдено.</p>:results.map(p=><button type="button" key={p.id} className="d-search-result" onClick={()=>{setPanel(null);searchButton.current?.focus();
      // Auth owns a document scroll lock. Avoid nesting it with the original modal lock.
      if(location.pathname.replace(/\/+$/, '')==='/auth')navigate('/product/'+encodeURIComponent(p.id));
      else openProduct(p.id);}}><ProductPhoto src={p.imageUrl} alt=""/><span>{p.name}</span><strong>{p.priceRub===null?'Цена уточняется':`${p.priceRub} ₽`}</strong></button>)}
    </div>
   </section>}
  </div>
 </header>;
}
