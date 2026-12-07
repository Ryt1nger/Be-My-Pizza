import { PromotionsPage } from '@/pages/PromotionsPage';
import '../styles/promotions.css';

// Presentation only: keep the original offer data, handlers and cart store.
export function DesktopPromotions(){
 return <div className="d-promotions-existing"><PromotionsPage layout="desktop"/></div>;
}
