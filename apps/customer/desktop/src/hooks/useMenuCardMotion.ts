import { useLayoutEffect, type RefObject } from 'react';

const gridSelector = '.bmp-menu-products-grid,.d-catalog-search-grid';
const cardSelector = '.bmp-pizza-card,.bmp-menu-small-card,.d-product';
const ghostAttr = 'data-bmp-menu-motion-ghost';
const entryAttr = 'data-bmp-menu-card-enter';
const ease = 'cubic-bezier(.22,.72,.24,1)';
type Box = { x: number; y: number; width: number; height: number };
type Card = { el: HTMLElement; box: Box; search: boolean };
const measure = (el: HTMLElement): Box => {
 const r = el.getBoundingClientRect();
 return { x:r.left+window.scrollX, y:r.top+window.scrollY, width:r.width, height:r.height };
};
const onscreen = (b:Box) => b.x+b.width>window.scrollX && b.x<window.scrollX+window.innerWidth && b.y+b.height>window.scrollY && b.y<window.scrollY+window.innerHeight;

// Original React handlers commit immediately. Observe only product-grid membership/order;
// exiting copies are inert decoration and never participate in the actual grid or store.
export function attachMenuCardMotion(root: HTMLElement): () => void {
 const media = window.matchMedia('(min-width:1024px) and (prefers-reduced-motion:no-preference)');
 let active = false;
 let previous: Card[] = [];
 let seen = new WeakSet<HTMLElement>();
 const entry = new Map<HTMLElement, number>();
 const moves = new Map<HTMLElement, Animation>();
 const ghosts = new Map<HTMLElement, number>();
 let resize: ResizeObserver | undefined;
 let intersection: IntersectionObserver | undefined;
 const list = () => Array.from(root.querySelectorAll<HTMLElement>(gridSelector))
  .filter(grid=>!grid.closest(`[${ghostAttr}]`))
  .flatMap(grid=>Array.from(grid.children).filter((el):el is HTMLElement=>el instanceof HTMLElement&&el.matches(cardSelector))
   .map(el=>({el,box:measure(el),search:grid.classList.contains('d-catalog-search-grid')})));
 function clearEntry(el:HTMLElement){
  const timer=entry.get(el); if(timer!==undefined)window.clearTimeout(timer);
  entry.delete(el);el.removeAttribute(entryAttr);
 }
 function cancelMove(el:HTMLElement){const a=moves.get(el);if(a){moves.delete(el);a.cancel();}}
 function removeGhost(el:HTMLElement){const t=ghosts.get(el);if(t!==undefined)window.clearTimeout(t);ghosts.delete(el);el.remove();}
 function reveal(el:HTMLElement){
  if(!active||seen.has(el)||!root.contains(el))return;
  seen.add(el);intersection?.unobserve(el);
  if(el.contains(document.activeElement))return;
  el.setAttribute(entryAttr,'');
  entry.set(el,window.setTimeout(()=>clearEntry(el),350));
 }
 function watch(card:Card){
  if(seen.has(card.el))return;
  if(onscreen(card.box)||!intersection)reveal(card.el);
  else intersection.observe(card.el);
 }
 function exit(card:Card){
  if(!onscreen(card.box)||card.box.width<=0||card.box.height<=0)return;
  const layer=document.createElement('div');
  layer.setAttribute(ghostAttr,'');layer.setAttribute('aria-hidden','true');layer.inert=true;
  if(card.search)layer.className='d-catalog-search-grid';
  else layer.className='bmp-menu-products-grid';
  Object.assign(layer.style,{position:'fixed',display:'block',left:`${card.box.x-window.scrollX}px`,top:`${card.box.y-window.scrollY}px`,width:`${card.box.width}px`,height:`${card.box.height}px`});
  const clone=card.el.cloneNode(true) as HTMLElement;
  clone.removeAttribute(entryAttr);clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  clone.querySelectorAll('button,input,select,textarea,a,[tabindex]').forEach(el=>{el.setAttribute('tabindex','-1');el.removeAttribute('autofocus');});
  Object.assign(clone.style,{width:'100%',height:'100%',margin:'0'});
  layer.append(clone);root.prepend(layer);
  layer.addEventListener('animationend',event=>{if(event.target===layer)removeGhost(layer);});
  ghosts.set(layer,window.setTimeout(()=>removeGhost(layer),280));
 }
 function flip(el:HTMLElement,old:Box,next:Box){
  const dx=old.x-next.x,dy=old.y-next.y;
  if(Math.abs(dx)<1&&Math.abs(dy)<1)return;
  if(!onscreen(old)&&!onscreen(next))return;
  // Use individual translate, not the existing transform/hover rules. No layout writes.
  if(typeof el.animate!=='function')return;
  try{
   const a=el.animate([{translate:`${dx}px ${dy}px`},{translate:'0px 0px'}],{id:'bmp-menu-flip',duration:340,easing:ease});
   moves.set(el,a);const done=()=>{if(moves.get(el)===a)moves.delete(el);};a.onfinish=done;a.oncancel=done;
  }catch{ /* Unsupported browser: commit remains immediately visible. */ }
 }
 function update(){
  if(!active)return;
  const current=list();
  const changed=current.length!==previous.length||current.some((c,i)=>c.el!==previous[i]?.el);
  if(!changed){
   // A non-catalog mutation (favorite icon, search controls, photo replacement)
   // must not replay motion. Keep base geometry fresh when no animation is active.
   if(!moves.size&&!entry.size)previous=current;
   return;
  }
  const old=new Map(previous.map(c=>[c.el,c]));
  const retained=new Set(current.map(c=>c.el));
  // If a second filter/sort arrives mid-transition, start from the current visual offset.
  for(const c of previous){
   if(retained.has(c.el)&&(moves.has(c.el)||entry.has(c.el))){
    const translate=getComputedStyle(c.el).translate.split(/\s+/).map(parseFloat);
    if(Number.isFinite(translate[0]))c.box={...c.box,x:c.box.x+translate[0],y:c.box.y+(Number.isFinite(translate[1])?translate[1]:0)};
   }
   cancelMove(c.el);clearEntry(c.el);
   if(!retained.has(c.el)){intersection?.unobserve(c.el);exit(c);}
  }
  // Measurements after cancelling previous animations are true final grid positions.
  const next=list();previous=next;
  for(const c of next){const prior=old.get(c.el);if(prior&&seen.has(c.el))flip(c.el,prior.box,c.box);else watch(c);}
 }
 const mutations = new MutationObserver(records=>{
  // Ghost insert/remove must not count as a real product change.
  if(records.some(r=>!(r.target instanceof Element&&r.target.closest(`[${ghostAttr}]`))))update();
 });
 const onFocus=(event:FocusEvent)=>{
  if(!(event.target instanceof Element))return;
  const card=event.target.closest<HTMLElement>(cardSelector);
  if(card&&root.contains(card)){seen.add(card);intersection?.unobserve(card);clearEntry(card);cancelMove(card);}
 };
 const onScroll=()=>{for(const g of ghosts.keys())removeGhost(g);};
 const onResize=()=>{onScroll();if(active&&!moves.size&&!entry.size)previous=list();};
 function stop(){
  active=false;mutations.disconnect();intersection?.disconnect();resize?.disconnect();
  for(const el of entry.keys())clearEntry(el);for(const el of moves.keys())cancelMove(el);for(const el of ghosts.keys())removeGhost(el);
  previous=[];seen=new WeakSet();
 }
 function start(){
  if(active||!media.matches)return;
  active=true;
  if('IntersectionObserver' in window)intersection=new IntersectionObserver(records=>{for(const r of records)if(r.isIntersecting)reveal(r.target as HTMLElement);},{threshold:.08});
  if('ResizeObserver' in window){resize=new ResizeObserver(()=>{if(active&&!moves.size&&!entry.size)previous=list();});resize.observe(root);}
  previous=list();previous.forEach(watch);
  mutations.observe(root,{childList:true,subtree:true});
 }
 const sync=()=>{if(media.matches)start();else stop();};
 media.addEventListener('change',sync);root.addEventListener('focusin',onFocus);
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onResize,{passive:true});sync();
 return()=>{stop();media.removeEventListener('change',sync);root.removeEventListener('focusin',onFocus);window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onResize);};
}
export function useMenuCardMotion(ref:RefObject<HTMLElement>,route:string){
 useLayoutEffect(()=>{const root=ref.current;if(root)return attachMenuCardMotion(root);},[ref,route]);
}
