import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Promotion } from '@/features/promotions/promotionsData';
import comboArt from '../../assets/promotions/combo-owner.webp';
export function PromotionBanner({promotion}:{promotion:Promotion}){
 return <Link to={promotion.href} className={'d-promo d-promo-'+promotion.theme}>
  <img src={promotion.theme==='combo'?comboArt:import.meta.env.BASE_URL+promotion.image} alt="" decoding="async" onError={e=>{const fallback=import.meta.env.BASE_URL+promotion.fallback;if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback;}}/>
  <div className="d-promo-copy"><span className="d-promo-label">{promotion.theme==='combo'?'Идея для компании':'Демо-акция'}</span><h2>{promotion.title.join(' ')}</h2><p>{promotion.description}</p></div>
  <span className="d-promo-arrow" aria-hidden="true"><ArrowRight size={25}/></span>
 </Link>;
}
