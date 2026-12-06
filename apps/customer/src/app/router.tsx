import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactElement } from 'react';
import { createBrowserRouter, createHashRouter, Outlet, useMatch, useNavigate } from 'react-router-dom';
import { platform } from '@/platform/runtime';
import { useAccountAuth } from '@/features/account/authClient';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import { useDesktopWidth, DesktopLayout, DesktopHome, DesktopMenu, DesktopMenuCategory,
  DesktopPromotions, DesktopFavorites, DesktopCart, DesktopCheckout, DesktopOrders,
  DesktopOrderConfirmation, DesktopAuth, DesktopProfile, DesktopSupport, DesktopPlaceholder
} from '../../desktop/src';
import { AppShell } from '@/app/shell/AppShell';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import { HomePage } from '@/pages/HomePage';
import { PromotionsPage } from '@/pages/PromotionsPage';
import { MenuPage, MenuCategoryPage } from '@/pages/MenuPage';
import { ProductRoutePage } from '@/pages/ProductRoutePage';
import { AuthPage } from '@/pages/AuthPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { CartPage } from '@/pages/CartPage';
import { SupportPage } from '@/pages/SupportPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { OrderConfirmationPage } from '@/pages/OrderConfirmationPage';
const DesktopSelected=createContext(false);
function ResponsiveShell(){
  const desktop=useDesktopWidth()&&!platform.isNative();
  const auth=Boolean(useMatch('/auth'));
  const navigate=useNavigate();
  const ready=useAccountAuth(s=>s.ready);
  useEffect(()=>{
    const url=new URL(window.location.href);
    if(!ready||url.searchParams.get('account')!=='1')return;
    url.searchParams.delete('account');window.history.replaceState(window.history.state,'',url.toString());
    navigate('/auth',{replace:true});
  },[ready,navigate]);
  const previous=useRef(desktop);
  useLayoutEffect(()=>{
    if(previous.current!==desktop)useProductSheetStore.getState().closeProduct();
    previous.current=desktop;
  },[desktop]);
  return <DesktopSelected.Provider value={desktop}>
    {desktop?<DesktopLayout integrated/>:auth?<Outlet/>:<AppShell/>}
  </DesktopSelected.Provider>;
}
function ResponsivePage({mobile,desktop}:{mobile:ReactElement;desktop:ReactElement}){
  return useContext(DesktopSelected)?desktop:mobile;
}
const adapt=(mobile:ReactElement,desktop:ReactElement)=><ResponsivePage mobile={mobile} desktop={desktop}/>;
const page=(title:string,reference:string)=>adapt(<PlaceholderPage title={title} reference={reference}/>,<DesktopPlaceholder title={title} reference={reference}/>);
const routes=[{path:'/',element:<ResponsiveShell/>,errorElement:<RouteErrorPage/>,children:[
  {index:true,element:adapt(<HomePage/>,<DesktopHome/>)},
  {path:'menu',element:adapt(<MenuPage/>,<DesktopMenu/>)},
  {path:'menu/:category',element:adapt(<MenuCategoryPage/>,<DesktopMenuCategory/>)},
  {path:'product/:slug',element:adapt(<ProductRoutePage/>,<DesktopHome/>)},
  {path:'promotions',element:adapt(<PromotionsPage/>,<DesktopPromotions/>)},
  {path:'favorites',element:adapt(<FavoritesPage/>,<DesktopFavorites/>)},
  {path:'profile',element:adapt(<ProfilePage/>,<DesktopProfile/>)},
  {path:'cart',element:adapt(<CartPage/>,<DesktopCart/>)},
  {path:'checkout',element:adapt(<CheckoutPage/>,<DesktopCheckout/>)},
  {path:'orders',element:adapt(<OrdersPage/>,<DesktopOrders/>)},
  {path:'orders/:id',element:adapt(<OrderConfirmationPage/>,<DesktopOrderConfirmation/>)},
  {path:'auth',element:adapt(<AuthPage/>,<DesktopAuth/>)},
  {path:'delivery',element:page('Доставка и оплата','информация о доставке и оплате')},
  {path:'about',element:page('О нас','информация о пиццерии')},
  {path:'bonuses',element:page('Бонусная программа','бонусная программа')},
  {path:'terms',element:page('Условия использования','юридический текст пока не предоставлен')},
  {path:'privacy',element:page('Политика конфиденциальности','юридический текст пока не предоставлен')},
  {path:'support',element:adapt(<SupportPage/>,<DesktopSupport/>)},
  {path:'*',element:page('Страница не найдена','—')}
]}];
// Pages serves static files without an SPA fallback: use hash URLs only in that build.
// Browser history routing remains unchanged in local development and native WebView.
export const router=import.meta.env.VITE_DEMO_PAGES==='true'
  ? createHashRouter(routes)
  : createBrowserRouter(routes);
