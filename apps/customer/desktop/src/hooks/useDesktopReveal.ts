import { useLayoutEffect, type RefObject } from 'react';
import { useQueryClient } from '@tanstack/react-query';

// One entry sequence per committed pathname, not per click or data mutation.
// Independent WAAPI opacity/translate effects leave existing CSS animations intact.
const titleSelector='h1';
const copySelector=[
 '.d-hero-copy > p','.d-catalog-heading p','.bmp-page-heading > p',
 '.bmp-menu-heading-copy > p','.bmp-offers-heading > p','.bmp-auth-intro > p',
 '.bmp-cart-heading > p','.bmp-orders-heading > p','.d-section-heading',
 '.bmp-support-faq-heading'
].join(',');
const contentSelector=[
 '.d-hero-actions > a','.d-hero-art','.d-category-card','.d-promo','.d-product',
 '.bmp-pizza-card','.bmp-menu-small-card','.bmp-offer-card','.d-support-art',
 '.bmp-support-channel','.bmp-support-chat-row','.bmp-support-faq',
 '.bmp-cart-item','.bmp-cart-promo','.bmp-order-panel','.bmp-order-history-card',
 '.d-checkout-items','.bmp-profile-guest','.bmp-profile-links',
 '.bmp-auth-benefits','.bmp-auth-actions','.bmp-auth-art'
].join(',');
const selector=[titleSelector,copySelector,contentSelector].join(',');
const pendingAttribute='data-bmp-route-entry-pending';
const routeTiming={delay:150,stagger:80,duration:700,easing:'cubic-bezier(.22,.72,.24,1)',maxWait:1600};

const homeTiming={...routeTiming,delay:60,stagger:40,duration:350,maxWait:0};

export function useDesktopReveal(rootRef:RefObject<HTMLDivElement>, route:string){
 const queryClient=useQueryClient();
 useLayoutEffect(()=>{
  const root=rootRef.current;
  const content=root?.querySelector<HTMLElement>('.d-main');
  if(!root||!content||typeof Element.prototype.animate!=='function'||typeof Element.prototype.getAnimations!=='function')return;
  const main:HTMLElement=content;
  // Only the actual homepage gets the shorter, non-blocking entry sequence.
  const isHome=route==='/';
  const timing=isHome?homeTiming:routeTiming;
  function homeVisible(el:Element){
   const r=el.getBoundingClientRect();
   if(r.bottom<=0||r.top>=window.innerHeight||r.right<=0||r.left>=window.innerWidth)return false;
   const rail=el.closest('#d-popular-track');
   if(rail){const clip=rail.getBoundingClientRect();if(r.right<=clip.left||r.left>=clip.right)return false;}
   return true;
  }
  function homeStage(el:Element){
   if(el.matches('h1,.d-hero-art'))return 0;
   if(el.matches('.d-hero-copy > p,.d-hero-actions > a'))return 1;
   if(el.matches('.d-promo'))return 2;
   return 3;
  }
  const media=window.matchMedia('(min-width:1024px) and (prefers-reduced-motion:no-preference)');
  if(!media.matches)return;
  let frame=0,stopped=false,started=false,paintFrames=0;
  const pending=new Set<Element>();
  const animations=new Map<Element,Animation>();
  const focused=new WeakSet<Element>();
  const begin=performance.now();
  // Avoid nested fades: choose one animated ancestor for a card/section.
  const targets=()=>Array.from(main.querySelectorAll(selector)).filter(el=>{
   if(el.parentElement?.closest(selector))return false;
   // The menu has its own short scroll/filter/sort motion; never mask or replay its product cards.
   if(el.closest('[data-bmp-menu-motion-ghost]')||(el.closest('[data-bmp-menu-motion]')&&el.matches('.d-product,.bmp-pizza-card,.bmp-menu-small-card')))return false;
   if(el.getClientRects().length===0||(isHome&&!homeVisible(el)))return false;
   return !focused.has(el)&&!el.contains(document.activeElement)&&!el.getAnimations().some(a=>a.playState==='running'||a.pending);
  });
  const unmask=(el:Element)=>{el.removeAttribute(pendingAttribute);pending.delete(el);};
  function maskCurrent(){
   for(const el of targets())if(!pending.has(el)){el.setAttribute(pendingAttribute,'');pending.add(el);}
  }
  function stop(){
   stopped=true;if(frame)cancelAnimationFrame(frame);frame=0;
   for(const el of pending)unmask(el);
   for(const a of animations.values())a.cancel();animations.clear();
  }
  function play(){
   if(stopped||started)return;
   started=true;
   const elements=targets();
   // Unmask and start the backwards-filled animations in the same frame.
   for(const el of pending)unmask(el);
   let cardIndex=0,copyIndex=0;
   for(const el of elements){
    const title=el.matches(titleSelector),copy=el.matches(copySelector);
    const delay=isHome?timing.delay+timing.stagger*homeStage(el):title?timing.delay:copy?timing.delay+timing.stagger*(1+Math.min(copyIndex++,1)):timing.delay+timing.stagger*(2+Math.min(cardIndex++,3));
    try{
     const a=el.animate([{opacity:0,translate:`0 ${isHome?6:title?10:8}px`},{opacity:1,translate:'0 0px'}],{id:'bmp-route-entry',duration:timing.duration,delay,easing:timing.easing,fill:'backwards'});
     animations.set(el,a);
     const clear=()=>{if(animations.get(el)===a)animations.delete(el);};a.onfinish=clear;a.oncancel=clear;
    }catch{ /* Unsupported animation properties must never hide content. */ }
   }
  }
  function ready(){
   // Home artwork and catalog load independently: never hide ready text while waiting for them.
   if(isHome)return true;
   // Wait only for active initial catalog requests, not background refreshes.
   const loading=queryClient.getQueryCache().getAll().some(q=>q.queryKey[0]==='catalog'&&q.getObserversCount()>0&&q.state.data===undefined&&q.state.fetchStatus==='fetching');
   const imagePending=Array.from(main.querySelectorAll('img')).some(img=>{
    const r=img.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight&&!img.complete;
   });
   return !loading&&!imagePending;
  }
  function tick(){
   frame=0;if(stopped||!media.matches){stop();return;}
   maskCurrent();paintFrames++;
   if(paintFrames>=2&&(ready()||performance.now()-begin>=timing.maxWait)){play();return;}
   frame=requestAnimationFrame(tick);
  }
  const onFocus=(event:FocusEvent)=>{
   if(!(event.target instanceof Node))return;
   for(const el of pending)if(el.contains(event.target)){focused.add(el);unmask(el);}
   for(const [el,a] of animations)if(el.contains(event.target))a.cancel();
  };
  // No restart on reduced-motion changes or data updates; next route can animate.
  const onMedia=()=>{if(!media.matches)stop();};
  main.addEventListener('focusin',onFocus);media.addEventListener('change',onMedia);
  maskCurrent();frame=requestAnimationFrame(tick);
  return()=>{stop();main.removeEventListener('focusin',onFocus);media.removeEventListener('change',onMedia);};
 },[rootRef,route,queryClient]);
}
