import React from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import '@/shared/styles/index.css';
import { DesktopLayout, DesktopHome, DesktopMenu, DesktopMenuCategory, DesktopFavorites, DesktopPromotions, DesktopCart, DesktopCheckout, DesktopOrders, DesktopOrderConfirmation, DesktopAuth, DesktopProfile, DesktopSupport, DesktopPlaceholder } from '../index';
// All authorized screen groups now use desktop presentation wrappers.
import { CatalogSandboxPage } from '@/pages/CatalogSandboxPage';
const placeholder=(title:string)=><DesktopPlaceholder title={title} reference=""/>;
const router=createHashRouter([{path:'/',element:<DesktopLayout/>,children:[
 {index:true,element:<DesktopHome/>},{path:'product/:slug',element:<DesktopHome/>},
 {path:'menu',element:<DesktopMenu/>},{path:'menu/:category',element:<DesktopMenuCategory/>},
 {path:'promotions',element:<DesktopPromotions/>},{path:'favorites',element:<DesktopFavorites/>},
 {path:'cart',element:<DesktopCart/>},{path:'checkout',element:<DesktopCheckout/>},
 {path:'orders',element:<DesktopOrders/>},{path:'orders/:id',element:<DesktopOrderConfirmation/>},
 {path:'profile',element:<DesktopProfile/>},{path:'auth',element:<DesktopAuth/>},{path:'support',element:<DesktopSupport/>},
 {path:'delivery',element:placeholder('Доставка и оплата')},{path:'about',element:placeholder('О нас')},
 {path:'bonuses',element:placeholder('Бонусная программа')},{path:'terms',element:placeholder('Условия использования')},
 {path:'privacy',element:placeholder('Политика конфиденциальности')},{path:'dev/catalog',element:<CatalogSandboxPage/>},
 {path:'*',element:placeholder('Страница не найдена')}
]}]);
const client=new QueryClient({defaultOptions:{queries:{retry:1,staleTime:60_000,refetchOnWindowFocus:false}}});
createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={client}><RouterProvider router={router}/></QueryClientProvider></React.StrictMode>);
