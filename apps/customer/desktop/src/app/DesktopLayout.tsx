import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useMatch, useNavigate } from 'react-router-dom';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import { ProductModal } from '@/shared/ui/ProductModal';
import { DesktopHeader } from '../components/navigation/DesktopHeader';
import '../styles/desktop.css';
import '../styles/product-modal.css';
import '../styles/review-motion.css';
import '../styles/transparent-photos.css';
import { useDesktopPhotos } from '../hooks/useDesktopPhotos';
import { useDesktopReveal } from '../hooks/useDesktopReveal';

export function useDesktopWidth(){
 const [wide,setWide]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(min-width: 1024px)').matches);
 useEffect(()=>{const media=window.matchMedia('(min-width: 1024px)');const sync=()=>setWide(media.matches);sync();media.addEventListener('change',sync);window.addEventListener('resize',sync);return()=>{media.removeEventListener('change',sync);window.removeEventListener('resize',sync);};},[]);
 return wide;
}
function ActiveLayout(){
 const location=useLocation();
 const rootRef=useRef<HTMLDivElement>(null);
 useDesktopPhotos(rootRef);
 useDesktopReveal(rootRef,location.pathname);
 const navigate=useNavigate();
 const deep=useMatch('/product/:slug');
 const selected=useProductSheetStore(s=>s.productId);
 const editKey=useProductSheetStore(s=>s.editKey);
 const close=useProductSheetStore(s=>s.closeProduct);
 const productId=deep?.params.slug??selected;
 useLayoutEffect(()=>{const prior=document.body.getAttribute('data-bmp-desktop-active');document.body.setAttribute('data-bmp-desktop-active','true');return()=>{if(prior===null)document.body.removeAttribute('data-bmp-desktop-active');else document.body.setAttribute('data-bmp-desktop-active',prior);};},[]);
 useLayoutEffect(()=>{window.scrollTo(0,0);},[location.pathname]);
 useEffect(()=>()=>{close();},[close]);
 const closeModal=()=>{close();if(deep)navigate('/',{replace:true});};
 const isAuth=location.pathname.replace(/\/+$/, '')==='/auth';
 return <div ref={rootRef} className="bmp-desktop" data-bmp-desktop><DesktopHeader/>{isAuth?<div className="d-container d-main d-auth-main"><Outlet/></div>:<main className="d-container d-main"><Outlet/></main>}{productId&&<ProductModal key={productId+':'+(deep?'direct':editKey??'new')} productId={productId} editKey={deep?null:editKey} onClose={closeModal}/>}</div>;
}
export function DesktopLayout({integrated=false}:{integrated?:boolean}){
 const wide=useDesktopWidth();
 return (integrated||wide)?<ActiveLayout/>:<main className="bmp-desktop-notice"><h1>Be My Pizza — десктопное превью</h1><p>Откройте окно шириной от 1024 пикселей. Мобильное приложение не изменено.</p></main>;
}
