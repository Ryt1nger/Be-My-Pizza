# Integration contract — Stage 06 candidate, host activation not tested
Exports in desktop/src/index.ts: `DesktopLayout()` (Outlet shell, original modal host), `DesktopHome()`, `DesktopHeader()`, `CompactProductCard({product: Product})`, `PromotionBanner({promotion: Promotion})`, `useDesktopWidth(): boolean`. Imports use existing @ alias and original modules. Additional exports: `DesktopMenu()`, `DesktopMenuCategory()` and `DesktopFavorites()` for /menu, /menu/:category and /favorites. Map /product/:slug to DesktopHome under DesktopLayout; its original ProductModal host handles the deep link. No preview providers imported into exports. Desktop styles are scoped to .bmp-desktop at min-width 1024px, body marker is set/cleaned on active layout lifecycle; portal styles are scoped by the active body marker and >=1024px. Preview root uses one hash router and query client. Do not mount preview inside a host router.

Future owner integration (not applied): select desktop layout and desktop route elements only on web >=1024px and non-native (original platform.isNative()). Preserve existing app router mode, single QueryClient, one active modal host, original mobile/tablet/native layout and all shared stores. Auth must be explicitly handled as a host route. Host must resolve @ to customer/src, include desktop in typecheck/build and Tailwind scan if needed, import original CSS before desktop CSS, preserve base-aware public media. When resizing, unmount inactive shell and clean portal state; verify focus/scroll and mobile regression. No host files edited. A proposed route mapping and rollback procedure are included below; copying desktop alone does not activate existing website. Preview and host on different origins do not share localStorage.

Stage 03 export: `DesktopPromotions()` for `/promotions`, under DesktopLayout. It wraps original PromotionsPage, preserves its original promo/cart handlers and imports only scoped desktop overrides. No new promotion engine or provider.

Stage 04 exports: `DesktopCart()` for `/cart`, `DesktopCheckout()` for `/checkout`, `DesktopOrders()` for `/orders`, `DesktopOrderConfirmation()` for `/orders/:id`, all under DesktopLayout. Each wraps the original page. Checkout adds a read-only item overview from the original catalog query and cart store; it does not recalculate totals, duplicate validation or mutate the cart. Keep the original form intact. The original submit path creates a local demo order and clears the cart; no external payment or order service. All new commerce selectors require `.bmp-desktop` and >=1024px. Original account/order stylesheet imports are reused, not modified. No parent route or entrypoint changes applied.


Stage 05 exports: `DesktopAuth()`, `DesktopProfile()`, `DesktopSupport()`, `DesktopPlaceholder({title: string, reference: string})`. Mount `/auth` under the desktop shell (only in desktop selection); original mobile/native `/auth` must remain outside original AppShell. DesktopLayout provides a non-main wrapper on `/auth` so original AuthPage supplies the single main landmark, and a local scroll region accommodates its document overflow lock without changing original effects. On other routes DesktopLayout provides the main landmark. Account CSS scoped to `.bmp-desktop` and >=1024px. Keep original auth handlers and profile/support stores. Support contact information is demo/unconfirmed; do not activate any real SMS, OAuth or external support integrations. Desktop informational routes use original placeholders; preview preserves existing paths. Test header/search/modal lifecycle and auth lock cleanup on route/breakpoint changes during final verification.

## Final owner-managed integration proposal (NOT applied or runtime-tested)

**Do this only after visual approval of the standalone preview and successful QA.** Keep the original application available for rollback. The owner performs all host edits and Git operations; no source file outside desktop was altered by this module. The standalone preview is not an integrated or published website.

1. Copy the `apps/customer/desktop/` tree into the original snapshot. Keep `src/main.tsx` and its single QueryClientProvider and RouterProvider. Do not mount `desktop/src/preview/main.tsx`, do not create a second router, and do not use port 5174 for the final deployed app.
2. In the host `apps/customer/src/app/router.tsx`, retain the existing imports (including `ProductRoutePage`, all page components and router constructors). Add these proposed imports and the presentation selector. The existing `@` alias resolves the original core; this relative desktop import resolves the new presentation module. Do not copy stores or the API.

```tsx
import { createContext, useContext, useLayoutEffect, useRef, type ReactElement } from 'react';
import { Outlet, useMatch } from 'react-router-dom';
import { platform } from '@/platform/runtime';
import { useProductSheetStore } from '@/features/product/productSheetStore';
import {
  useDesktopWidth, DesktopLayout, DesktopHome, DesktopMenu, DesktopMenuCategory,
  DesktopPromotions, DesktopFavorites, DesktopCart, DesktopCheckout,
  DesktopOrders, DesktopOrderConfirmation, DesktopAuth, DesktopProfile,
  DesktopSupport, DesktopPlaceholder
} from '../../desktop/src';

const DesktopSelected = createContext(false);
function ResponsiveShell() {
  const desktop = useDesktopWidth() && !platform.isNative();
  const auth = Boolean(useMatch('/auth'));
  const previous = useRef(desktop);
  useLayoutEffect(() => {
    // On a presentation switch, close stale UI-only modal selection.
    if (previous.current !== desktop) useProductSheetStore.getState().closeProduct();
    previous.current = desktop;
  }, [desktop]);
  return <DesktopSelected.Provider value={desktop}>
    {desktop ? <DesktopLayout/> : auth ? <Outlet/> : <AppShell/>}
  </DesktopSelected.Provider>;
}
function ResponsivePage({mobile, desktop}: {mobile: ReactElement; desktop: ReactElement}) {
  return useContext(DesktopSelected) ? desktop : mobile;
}
const adapt = (mobile: ReactElement, desktop: ReactElement) =>
  <ResponsivePage mobile={mobile} desktop={desktop}/>;
```

3. Replace only the host route array with the following proposed route mapping; leave the existing BrowserRouter/HashRouter selection expression unchanged. The auth page remains outside the mobile AppShell but within the common desktop shell. The desktop deep link uses DesktopHome with the sole DesktopLayout modal host, whereas the mobile branch retains original ProductRoutePage. No `/desktop` URL prefix. There is only one active shell/page tree; nothing is hidden as an alternative active tree.

```tsx
const info = (title: string, reference: string) => adapt(
  <PlaceholderPage title={title} reference={reference}/>,
  <DesktopPlaceholder title={title} reference={reference}/>
);
const routes = [{path: '/', element: <ResponsiveShell/>, children: [
  {index: true, element: adapt(<HomePage/>, <DesktopHome/>)},
  {path: 'menu', element: adapt(<MenuPage/>, <DesktopMenu/>)},
  {path: 'menu/:category', element: adapt(<MenuCategoryPage/>, <DesktopMenuCategory/>)},
  {path: 'product/:slug', element: adapt(<ProductRoutePage/>, <DesktopHome/>)},
  {path: 'promotions', element: adapt(<PromotionsPage/>, <DesktopPromotions/>)},
  {path: 'favorites', element: adapt(<FavoritesPage/>, <DesktopFavorites/>)},
  {path: 'profile', element: adapt(<ProfilePage/>, <DesktopProfile/>)},
  {path: 'cart', element: adapt(<CartPage/>, <DesktopCart/>)},
  {path: 'checkout', element: adapt(<CheckoutPage/>, <DesktopCheckout/>)},
  {path: 'orders', element: adapt(<OrdersPage/>, <DesktopOrders/>)},
  {path: 'orders/:id', element: adapt(<OrderConfirmationPage/>, <DesktopOrderConfirmation/>)},
  {path: 'auth', element: adapt(<AuthPage/>, <DesktopAuth/>)},
  {path: 'support', element: adapt(<SupportPage/>, <DesktopSupport/>)},
  {path: 'delivery', element: info('Доставка и оплата','информация о доставке и оплате')},
  {path: 'about', element: info('О нас','информация о пиццерии')},
  {path: 'bonuses', element: info('Бонусная программа','бонусная программа')},
  {path: 'terms', element: info('Условия использования','юридический текст пока не предоставлен')},
  {path: 'privacy', element: info('Политика конфиденциальности','юридический текст пока не предоставлен')},
  {path: 'dev/catalog', element: <CatalogSandboxPage/>},
  {path: '*', element: info('Страница не найдена','—')}
]}];
```

4. Build inclusion: add `./desktop/src/**/*.{ts,tsx}` to the existing host Tailwind `content` array (not the raw references or artifacts). Host TypeScript imports already bring desktop entry dependencies into compilation; for explicit coverage add `desktop/src` to the host tsconfig `include` array, preserving existing entries. Existing `@/*` and Vite alias remain intact. No new workspace, framework, dependency or public directory. Preserve host Vite base; the existing public media paths use `import.meta.env.BASE_URL` via original helpers. Do not import preview CSS twice or add another Tailwind preflight. Existing main.tsx imports shared `index.css`; ensure generated CSS loads base/shared declarations before desktop overrides in the host build. Check actual bundle order; if required, move the existing shared CSS import ahead of the router import in main.tsx, as an owner-approved host integration change only. Desktop-specific classes are plain scoped CSS, and portal selectors require the active body marker and >=1024px.
5. Test the proposal on a local backup. Owner runs existing host typecheck, build and responsive tests from the original project only after authorizing integration; test GitHub Pages base/hash URLs locally without publishing. At 320, 390, 412, 768 and 1023 px and in Capacitor (including wide native windows), verify original mobile/tablet/native routes, appearance, scroll and forms; no desktop marker or desktop modal styles. At 1024 px and above on web, verify desktop layouts, navigation, auth, modal deep links, checkout, and one shared store instance. Test resize both ways while a modal is open and with a populated cart; check #root inert/aria-hidden, document/body overflow and focus restoration. UI form drafts may reset when the shell switches; persisted cart, favorites and demo orders must not reset. No cross-port storage sync claim. Test both direct URLs and back/forward. Run original CI/responsive checks only by owner when ready; do not publish until visual and functional acceptance. Actual host integration has not been executed.
6. Rollback: stop the host server; restore the original router and any explicitly edited host Tailwind/TypeScript/import-order files from your backup; remove the desktop folder or leave it unreferenced; rebuild the original app; verify original mobile and native behavior. Do not clear customer storage as a rollback step. No database or storage migration was introduced. If the integrated original code differs from the baseline, record the intentional owner edits; do not overwrite automatically.

### Transfer manifest

Required: `src/`, `index.html`, `run.mjs`, `tsconfig.json`, `tailwind.config.cjs`, `tests/`, `README.md`, `INTEGRATION.md`, `docs/`, and `artifacts/protected-baseline.json` (baseline required for verification against the supplied snapshot). The unchanged master prompt may be included for traceability. Exclude raw references/photos, generated screenshots, `dist`, `node_modules`, temporary browser profiles, caches, prior ZIP packages, and local logs. The ZIP is rooted at `apps/customer/desktop/`; extract to project root. This contract does not authorize edits to the protected host files during desktop development.

### Review 05 asset lifecycle
The active desktop layout loads `useDesktopPhotos` and a narrowly scoped CSS layer. The adapter substitutes bundled alpha assets in existing desktop images (including the original body-portalled product modal), preserves the original catalog and DOM handlers, and restores substitutions when the active layout unmounts. No parent public assets need to be copied or replaced. Original mobile paths remain unchanged; verify desktop-to-mobile resize in the host integration harness before publication.

### Review 06 — entry motion
The route-entry hook uses the existing QueryClient and pathname. It masks only selected desktop main content during bounded initial readiness, then starts independent Web Animations with delay/stagger; no MutationObserver or click-driven page replays. Cleanup removes pending markers and cancels its own animations. Existing CSS interactions are retained. The host must preserve the shared QueryClientProvider and scoped CSS import.
