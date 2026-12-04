import { useLayoutEffect, type RefObject } from 'react';
import photo0 from '../assets/transparent/cart/chicken-bbq.webp';
import photo1 from '../assets/transparent/cart/chicken-mushrooms.webp';
import photo2 from '../assets/transparent/cart/eggplant-nuts.webp';
import photo3 from '../assets/transparent/cart/four-cheeses.webp';
import photo4 from '../assets/transparent/cart/ham-bacon.webp';
import photo5 from '../assets/transparent/cart/margherita.webp';
import photo6 from '../assets/transparent/cart/pear-gorgonzola.webp';
import photo7 from '../assets/transparent/cart/pepperoni.webp';
import photo8 from '../assets/transparent/cart/tuna.webp';
import photo9 from '../assets/transparent/hero/auth-hero.webp';
import photo10 from '../assets/transparent/hero/hero-user.webp';
import photo11 from '../assets/transparent/products/berry-mors.webp';
import photo12 from '../assets/transparent/products/cheese-sticks.webp';
import photo13 from '../assets/transparent/products/chicken-bbq.webp';
import photo14 from '../assets/transparent/products/chicken-mushrooms.webp';
import photo15 from '../assets/transparent/products/eggplant-nuts.webp';
import photo16 from '../assets/transparent/products/four-cheeses.webp';
import photo17 from '../assets/transparent/products/french-fries.webp';
import photo18 from '../assets/transparent/products/ham-bacon.webp';
import photo19 from '../assets/transparent/products/margherita.webp';
import photo20 from '../assets/transparent/products/nuggets.webp';
import photo21 from '../assets/transparent/products/pear-gorgonzola.webp';
import photo22 from '../assets/transparent/products/pepperoni.webp';
import photo23 from '../assets/transparent/products/potato-wedges.webp';
import photo24 from '../assets/transparent/products/sweet-potato-fries.webp';
import photo25 from '../assets/transparent/products/tuna.webp';
import photo26 from '../assets/promotions/pickup-pizza-alpha.webp';
import photo27 from '../assets/promotions/pizza40-pizza-alpha.webp';
import photo28 from '../assets/promotions/combo-owner.webp';
const photos: Readonly<Record<string, string>> = {
  'cart/chicken-bbq.webp': photo0,
  'cart/chicken-mushrooms.webp': photo1,
  'cart/eggplant-nuts.webp': photo2,
  'cart/four-cheeses.webp': photo3,
  'cart/ham-bacon.webp': photo4,
  'cart/margherita.webp': photo5,
  'cart/pear-gorgonzola.webp': photo6,
  'cart/pepperoni.webp': photo7,
  'cart/tuna.webp': photo8,
  'hero/auth-hero.webp': photo9,
  'hero/hero-user.webp': photo10,
  'products/berry-mors.webp': photo11,
  'products/cheese-sticks.webp': photo12,
  'products/chicken-bbq.webp': photo13,
  'products/chicken-mushrooms.webp': photo14,
  'products/eggplant-nuts.webp': photo15,
  'products/four-cheeses.webp': photo16,
  'products/french-fries.webp': photo17,
  'products/ham-bacon.webp': photo18,
  'products/margherita.webp': photo19,
  'products/nuggets.webp': photo20,
  'products/pear-gorgonzola.webp': photo21,
  'products/pepperoni.webp': photo22,
  'products/potato-wedges.webp': photo23,
  'products/sweet-potato-fries.webp': photo24,
  'products/tuna.webp': photo25,
  'promotions/pickup-pizza.webp': photo26,
  'promotions/pizza40-pizza.webp': photo27,
  'promotions/combo-user.webp': photo28,
};
// Only active desktop images are replaced. Keep original React components,
// alt text, handlers, catalog data and mobile media files untouched.
export function useDesktopPhotos(rootRef: RefObject<HTMLDivElement>) {
 useLayoutEffect(() => {
  const root = rootRef.current;
  if (!root || !window.matchMedia('(min-width:1024px)').matches) return;
  const originals = new Map<HTMLImageElement, { original: string; replacement: string }>();
  const inDesktop = (img: HTMLImageElement) => root.contains(img) ||
    Boolean(img.closest('body > .bmp-product-overlay'));
  const replace = (img: HTMLImageElement) => {
   if (!inDesktop(img)) return;
   const src = img.getAttribute('src');
   if (!src) { originals.delete(img); img.removeAttribute('data-bmp-transparent-photo'); return; }
   const existing = originals.get(img);
   if (existing?.replacement === src) return;
   let url: URL;
   try { url = new URL(src, document.baseURI); } catch { return; }
   if (url.origin !== window.location.origin) return;
   const match = url.pathname.match(/\/media\/(.+)$/);
   if (!match) { originals.delete(img); img.removeAttribute('data-bmp-transparent-photo'); return; }
   const key = match[1].replace(/^products\/modal\//, 'products/');
   const replacement = photos[key];
   if (!replacement) { originals.delete(img); img.removeAttribute('data-bmp-transparent-photo'); return; }
   originals.set(img, { original: src, replacement });
   img.setAttribute('data-bmp-transparent-photo', key);
   img.setAttribute('src', replacement);
  };
  const scan = (node: Node) => {
   if (!(node instanceof Element)) return;
   if (node instanceof HTMLImageElement) replace(node);
   node.querySelectorAll<HTMLImageElement>('img').forEach(replace);
  };
  const observer = new MutationObserver(records => {
   for (const record of records) {
    if (record.type === 'attributes' && record.target instanceof HTMLImageElement) replace(record.target);
    else for (const node of record.addedNodes) scan(node);
   }
   for (const [img, entry] of originals) {
    if (!img.isConnected) originals.delete(img);
    else if (!inDesktop(img)) {
     originals.delete(img);
     if (img.getAttribute('src') === entry.replacement) img.setAttribute('src', entry.original);
     img.removeAttribute('data-bmp-transparent-photo');
    }
   }
  });
  scan(root);
  document.querySelectorAll('body > .bmp-product-overlay').forEach(scan);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  return () => {
   observer.disconnect();
   for (const [img, entry] of originals) {
    if (img.getAttribute('src') === entry.replacement) img.setAttribute('src', entry.original);
    img.removeAttribute('data-bmp-transparent-photo');
   }
  };
 }, [rootRef]);
}
