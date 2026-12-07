import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { promotions } from '@/features/promotions/promotionsData';
import { PromotionBanner } from './PromotionBanner';

const count=promotions.length;
export function DesktopPromoCarousel(){
 const [index,setIndex]=useState(0);
 const [hovered,setHovered]=useState(false);
 const [focused,setFocused]=useState(false);
 const [paused,setPaused]=useState(false);
 const [hidden,setHidden]=useState(false);
 const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>setReduced(media.matches);
  const visibility=()=>setHidden(document.hidden);
  motion();visibility();
  media.addEventListener('change',motion);
  document.addEventListener('visibilitychange',visibility);
  return()=>{media.removeEventListener('change',motion);document.removeEventListener('visibilitychange',visibility);};
 },[]);
 useEffect(()=>{
  if(hovered||focused||paused||hidden||reduced||count<3)return;
  const timer=window.setTimeout(()=>setIndex(i=>(i+1)%count),4500);
  return()=>window.clearTimeout(timer);
 },[index,hovered,focused,paused,hidden,reduced]);
 const step=(direction:number)=>setIndex(i=>(i+direction+count)%count);
 return <section className="d-promo-carousel" aria-label="Акции и предложения"
  onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
  onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
  <div id="d-promo-track" className="d-promo-grid" data-promo-index={index} aria-live={paused||reduced?'polite':'off'}>
   {[0,1].map(offset=>{const p=promotions[(index+offset)%count];return <PromotionBanner key={p.id} promotion={p}/>;})}
  </div>
  <div className="d-promo-controls" role="group" aria-label="Переключить акции">
   <button type="button" className="d-promo-control" aria-label="Предыдущая акция" aria-controls="d-promo-track" onClick={()=>step(-1)}><ChevronLeft size={17}/></button>
   {promotions.map((promo,i)=><button type="button" key={promo.id} className="d-promo-page-dot" aria-label={'Акция '+(i+1)+': '+promo.title.join(' ')} aria-pressed={i===index} aria-controls="d-promo-track" onClick={()=>setIndex(i)}><span aria-hidden="true"/></button>)}
   <button type="button" className="d-promo-control" aria-label="Следующая акция" aria-controls="d-promo-track" onClick={()=>step(1)}><ChevronRight size={17}/></button>
   {!reduced&&<button type="button" className="d-promo-control d-promo-pause" aria-label={paused?'Возобновить прокрутку акций':'Приостановить прокрутку акций'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>}
  </div>
 </section>;
}
