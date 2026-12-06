# Be My Pizza — Desktop Development Master Prompt

**Version:** 1.0 — approved architecture, 1 December 2026  
**Placement:** `apps/customer/desktop/DESKTOP_MASTER_PROMPT.md`  
**Audience:** Codex, acting as the local desktop frontend implementation engineer.

## 1. Mission and authority

Implement the Be My Pizza desktop frontend with high visual fidelity to the ten owner-supplied desktop mockups and authentic menu photographs. Deliver an independently runnable local preview and an integration-ready UI module that the owner can manually transfer into the existing repository. The desktop module must reuse the existing application core, not recreate it.

The owner controls product decisions, visual approval, all Git operations, GitHub, publication, and eventual integration. The technical architect (ChatGPT) has already reviewed the repository and prepared this specification. Your role is implementation, focused local verification, and handover. Make minor technical decisions autonomously within the approved scope; do not make new product, architectural, or business decisions without approval.

**Do not implement every stage at once.** On the first invocation, complete Stage 00 and, if its prerequisites are satisfied, Stage 01. Stop at the homepage approval gate. On subsequent invocations, read the progress record and execute only the next authorized stage or correction. Never infer approval from a successful build or your own visual review.

## 2. Absolute write boundary and prohibitions

The only writable project directory is `apps/customer/desktop/` (the directory containing this file). Resolve its actual filesystem path before any write. Everything outside it is read-only, including existing frontend sources, shared modules, media, root and customer manifests, lockfiles, build configurations, documentation, scripts, native projects, and `.github/` workflows.

- Do not use Git commands, GitHub connectors, remote repository APIs, GitHub CLI, or browser access to GitHub. Do not clone, fetch, pull, checkout, branch, stage, commit, push, create a PR, merge, or publish anything. The owner performs all repository operations. The repository URLs in this specification are identification only, not instructions to access them.
- Do not alter the mobile or tablet implementation, backend, domain models, original catalog, original stores, original API gateways, existing shared CSS or components, Capacitor configuration, infrastructure, hosting, or CI workflows.
- Do not write, delete, rename, regenerate, format, or restore any file outside the permitted directory. Do not follow symlinks or junctions that would cause writes outside it. Do not run parent-project build or install commands that write outside it.
- Keep generated output, temporary files, dependency optimization caches, screenshots, test reports, and any local tooling configuration inside the desktop directory. Verify output destinations before running commands. Use an existing local toolchain; do not use commands that implicitly download missing executables or install packages into the parent workspace. If required dependencies or browser binaries are unavailable, report the exact prerequisite for the owner to prepare. No new application dependencies without approval.
- Do not introduce a new backend, actual payment processing, SMS/OAuth, CRM/POS, delivery integration, live chat, fake orders accepted by the restaurant, or real account data. Never make external customer-support calls or send messages during testing.
- Do not use credentials or secrets. Do not upload source files, images, or test data to external services. Use local tools and supplied materials.

At Stage 00, establish a reproducible read-only baseline of protected files using a local filesystem inventory and SHA-256 hashes, not Git. Cover all protected project source/configuration/documentation/media files and record paths as well as hashes so additions, removals, and modifications can be detected. Exclude only documented non-source generated directories (e.g. existing node_modules, dist, cache folders and .git), without permitting writes there. Save the manifest and verification script inside desktop. Verify the boundary after each stage and before handover. Do not claim integrity if the check was not executed. If a protected file changed, stop, report the exact path and difference, and do not attempt automatic restoration. The owner must resolve it. Hash checking supplements, rather than replaces, write isolation.

## 3. Local inputs and audited repository context

Repository identifier: `Ryt1nger/Be-My-Pizza`. Existing application: `https://ryt1nger.github.io/Be-My-Pizza/app/#/`. Default branch at audit: `main`. Observed tree revision during the initial read-only audit: `b8ab5bbd5934d25bb40b75f376ea60c81ccad9de`. This is a reference snapshot, not a requirement to access Git or a guarantee that the owner's local files match it. Ask the owner only if a material version mismatch prevents implementation.

The owner supplies an extracted local repository snapshot (Git metadata is unnecessary), this file, the ten original PNG mockups, and original menu photos. The parent dependencies are prepared by the owner. The actual local source is authoritative for implementation interfaces. Verify only the files needed for the current stage; do not conduct another broad repository audit. If a necessary local source is missing, request the specific file or a complete local snapshot rather than reconstructing it from this prompt.

### 3.1 Existing stack (audited package constraints)

| Package / technology | Existing version or role |
|---|---|
| React / React DOM | ^18.3.1 |
| TypeScript | ^5.6.3 |
| Vite | ^5.4.10 |
| @vitejs/plugin-react | ^4.3.2 |
| Tailwind CSS | ^3.4.15 |
| PostCSS / Autoprefixer | ^8.4.49 / ^10.4.20 |
| React Router DOM | ^6.27.0 |
| Zustand | ^4.5.5 |
| TanStack React Query | ^5.59.13 |
| Lucide React | ^0.468.0 |
| Capacitor | ^8.5.0; existing native platform support, read-only |
| Node / npm | Node 22+ per README; npm 10.9.2 declared at root |
| Playwright | Existing responsive smoke approach; not declared as a permanent dependency in the audited customer manifest |

Use the locally installed compatible versions. No framework migration, package upgrade, or separate duplicate React installation. The existing root is an npm workspace with `apps/customer`. Its normal dev server uses port 5173. Do not register desktop as a new root workspace or edit the workspace manifest.

### 3.2 Source map (all paths below relative to `apps/customer/`, read-only)

| Path | Responsibility |
|---|---|
| `src/main.tsx` | Existing React entry; StrictMode, QueryClientProvider and RouterProvider |
| `src/app/router.tsx` | Existing route definitions and browser/hash router selection |
| `src/app/shell/AppShell.tsx` | Existing shell, navigation, cart count, modal host, scroll behavior |
| `src/api/index.ts` | `catalogGateway` backed by the local mock adapter |
| `src/api/mock/catalog.ts`, `src/api/mock/products.json` | Actual catalog source |
| `src/domain/catalog.ts`, `src/domain/orders.ts` | Shared types |
| `src/features/cart/cartStore.ts` | Persistent shared cart |
| `src/features/favorites/favoritesStore.ts` | Shared favorites |
| `src/features/product/productSheetStore.ts` | Shared product modal state |
| `src/features/orders/ordersStore.ts` | Persistent demo order history and creation |
| `src/features/promotions/promotionsData.ts` | Existing three demo promotions |
| `src/shared/styles/index.css` | Existing design tokens, typography, mobile and responsive UI rules |
| `src/shared/ui/BrandLogo.tsx`, `BrandIcon.tsx`, `NavTabIcon.tsx` | Brand UI |
| `src/shared/ui/ProductPhoto.tsx`, `PizzaProductCard.tsx` | Original product imagery and pizza card |
| `src/shared/ui/ProductModal.tsx` | Existing product selection, modifiers, price, cart actions, modal lifecycle |
| `src/shared/ui/Button.tsx`, `PromoCarousel.tsx` | Shared controls and promotion carousel |
| `src/shared/ui/promo-carousel.css` | Existing carousel styles |
| `src/pages/*.tsx` | Existing screens and page-local logic |
| `src/pages/account-pages.css`, `order-pages.css`, `auth.css`, `favorites-page.css`, `promotions-page.css` | Existing page styles |
| `src/platform/runtime.ts` | Capacitor runtime detection |
| `public/media/` | Existing brand, hero, categories, products, cart, promotions and add-on media |
| `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.cjs`, `index.html` | Existing build and font setup; reference only |

The repository-level `docs/BE_MY_PIZZA_MASTER_CONTEXT.md`, `docs/DECISIONS.md`, `README.md`, and `scripts/responsive-smoke.mjs` may be read selectively. The README and parts of the master context describe an earlier project state; current local code takes precedence for implementation. This desktop specification overrides earlier instructions to update shared documentation or make commits: all desktop documentation remains inside desktop.

### 3.3 Existing shared contracts and behavior

Use original imports through the `@` alias pointing at `apps/customer/src`, for example `@/api`, `@/features/cart/cartStore`, `@/features/favorites/favoritesStore`, `@/features/orders/ordersStore`, `@/features/product/productSheetStore`, and `@/shared/ui/ProductModal`. Do not copy these modules. Verify signatures locally before use.

- `catalogGateway.getProducts(): Promise<Product[]>` and `getProduct(id): Promise<Product | null>`. Product fields include id, name, category, imageUrl, description, nullable priceRub, optional weightGrams, variants, modifierGroups. Categories currently are pizza, snacks and drinks; do not extend the domain union. Variant/modifier IDs and prices come from actual data. Derive counts from the catalog, not the mockup.
- `useCartStore`: `lines`, `promoCode`, `setPromoCode`, `add`, `setQuantity`, `remove`, `clear`. CartLine contains `key`, `productId`, optional `variantId`, `modifierIds`, `quantity`. Existing persistence key `bmp-cart-v1`; quantity is bounded by the current store (1–99 for a retained line). Preserve line identity and merge behavior. Header badge sums quantities, not distinct lines. Do not invent a separate cart or change storage schema.
- `useFavoritesStore`: original favorite IDs and toggle behavior. Preserve original persistence and shared identity; inspect exact API locally.
- `useProductSheetStore`: `productId`, `openProduct(productId)`, `closeProduct()`. Render one modal host per active UI. Use the existing `ProductModal({productId,onClose})` rather than reimplementing selection, pricing or add-to-cart behavior. The audited modal builds its cart key from product ID, variant ID (or base) and sorted modifier IDs. Keep this identity unchanged. The quantity control currently appears after adding a product; retain this behavior even though the mockup shows a counter before adding. Existing add action initially adds one item, then the modal supports quantity adjustment and navigation to cart.
- `useOrdersStore`: `orders`, `placeDemoOrder(order)`; persistent key `bmp-demo-orders-v1`; new orders are marked `demo-created`. Preserve order data and IDs, demo semantics, and existing history behavior.
- `promotionsData.ts` currently contains three display-only offers: a company combo idea without a connected special bundle price, a 10% demo pickup discount, and code `PIZZA40` for 40 RUB off. Cart demo code is `PIZZA40`; checkout calculates the 10% pickup discount and the bounded promo discount according to its current code. Do not introduce the reference mockup's other campaign terms, alter amounts, or claim a real offer is active. Verify actual local behavior and preserve it.
- Current profile has guest mode only; phone/SMS and OAuth are not connected. Existing support composer opens an email application, not a real online chat. Existing displayed support contact values may be demo placeholders; do not assert they are verified or use them in real tests. Delivery, tracking, order statuses, and payment are demo-only. Missing business data must not be manufactured.

### 3.4 Route contract

Preserve existing URL paths and navigation semantics. Do not add a `/desktop` prefix to application routes merely for the local preview. The preview has its own server/base, not a different set of customer URLs.

| Route | Existing reference |
|---|---|
| `/` | `HomePage.tsx` |
| `/menu` | `MenuPage.tsx` |
| `/menu/:category` | `MenuCategoryPage` in `MenuPage.tsx`; slugs pizza, snacks, drinks |
| `/product/:slug` | `ProductRoutePage.tsx`; keep original deep-link behavior |
| `/promotions` | `PromotionsPage.tsx` |
| `/favorites` | `FavoritesPage.tsx` |
| `/cart` | `CartPage.tsx` |
| `/checkout` | `CheckoutPage.tsx` |
| `/orders` | `OrdersPage.tsx` |
| `/orders/:id` | `OrderConfirmationPage.tsx` |
| `/auth` | `AuthPage.tsx`; currently outside the existing AppShell |
| `/profile` | `ProfilePage.tsx` |
| `/support` | `SupportPage.tsx` |
| `/delivery`, `/about`, `/bonuses`, `/terms`, `/privacy` | Existing placeholder routes; preserve honest placeholder content |
| `/dev/catalog` | Existing development-only route, not a customer navigation item |
| `*` | Existing not-found behavior |

The existing app selects hash routing when `VITE_DEMO_PAGES=true`, otherwise browser routing. Retain compatibility with both when documenting eventual integration. Do not import and mount the existing router inside a second router. Prefer reusing existing route components under the desktop shell when their behavior and structure permit; use thin desktop wrappers, scoped CSS and presentation-only components for differences. In particular, keep the commerce and auth form handlers intact. If a required design cannot be implemented without copying page-local business logic or modifying a protected file, stop that item, explain the conflict and propose the smallest presentation-only solution for owner approval. Do not silently duplicate business logic.

## 4. Approved architecture

A hybrid, responsive desktop presentation module in a separate directory, with an independent local preview, importing the original read-only application core. No separate deployed product, duplicate domain model, API adapter, cart, auth system, or order engine.

- Desktop layout threshold: 1024 CSS px. Preserve existing mobile/tablet UI below 1024 px in the future integrated application. The isolated desktop preview is not a replacement mobile site; below 1024 px it may show a clear desktop-preview-only notice or a safe compact fallback. Do not edit the mobile UI to achieve this.
- Maximum usable content width: 1536 CSS px. Outer gutters are approximately 24–48 px, adapting to viewport and original references. At large widths center the bounded content; background/decorative elements may span further where the reference warrants it. No arbitrary fixed viewport scaling.
- Use one shared desktop shell, sticky header and coherent presentation system. Header height must not jump on scroll. Use CSS Grid/Flexbox, flexible tracks, minmax(0,1fr), min-width:0, appropriate image aspect ratios, and fluid typography. Avoid viewport-dependent hardcoded absolute positioning for functional content.
- Separate preview-only infrastructure (entry point, router and query provider) from exported integration-ready UI. Export stable components/route elements through `desktop/src/index.ts`; do not require a nested RouterProvider or create a QueryClient inside the integration-facing module. The owner must be able to mount it using the existing router, query provider and original stores.
- The desktop UI must not import preview entrypoints, local dev server settings, or preview-only fixtures. Preview and future integrated app must resolve original stores to the same module instances. Separate localhost ports have separate browser storage origins; do not claim cross-port state synchronization.
- Desktop CSS must be scoped to an explicit desktop root class/data attribute and, where needed, a narrowly controlled portal/body marker. In future integration, desktop layout overrides apply only while the desktop UI is active at >=1024 px. No unscoped global resets or changes to original tokens. Do not leak desktop styles onto mobile or hidden layouts. Avoid unnecessary !important and broad selectors.
- Existing ProductModal portals to document.body and marks #root inert/aria-hidden, locks body scrolling, manages Escape and Tab focus, restores focus/scroll, and closes with a 230 ms timer. A wrapper alone is not sufficient for scoped portal styles: arrange a narrowly scoped active desktop body/portal marker, clean it on unmount or breakpoint changes, preserve original lifecycle, and do not mount another modal host. Preview uses #root; future integration must preserve the portal assumptions. Test open/close and resizing carefully. Do not alter the original component.
- Prefer locally scoped CSS overrides and existing pages/components over large new abstractions. Create desktop-specific presentation components only when layout or imagery genuinely differs. No hidden duplicate active UI, duplicate form IDs, or competing effects/listeners. Keep original accessibility, reduced-motion behavior and focus management.

### 4.1 Proposed directory layout

Create files only when needed. The layout below defines responsibilities, not a requirement to scaffold empty modules.

```text
apps/customer/desktop/
  DESKTOP_MASTER_PROMPT.md
  README.md
  INTEGRATION.md
  references/
    mockups/                 # owner-supplied originals; read-only inputs
    original-photos/         # owner-supplied originals; read-only inputs
  src/
    index.ts                 # public integration exports
    app/                     # DesktopLayout, reusable route elements
    components/
      navigation/            # DesktopHeader, MenuDropdown, search as needed
      catalog/               # compact/category cards, modal wrapper as needed
      commerce/              # presentation-only order summary/quantity controls
      ui/                    # shared local presentation primitives as needed
    pages/                   # desktop wrappers/compositions
    styles/                  # tokens, layout, component and page CSS
    assets/                  # only required derived/new local images
    preview/                 # local preview entry, router/providers
  docs/
    PROGRESS.md
    ASSET_MAP.md
    QA_REPORT.md
  tests/                     # focused browser checks and file integrity tooling
  artifacts/                 # local screenshots, reports, manifests, caches as needed
  index.html
  vite.config.ts             # or equivalent desktop-local configuration/runner
  tsconfig.json
  tailwind.config.ts
  postcss.config.cjs
  dist/                      # local build only
```

Keep the master prompt unchanged unless the owner explicitly updates it. All progress, deviations and corrections belong in `docs/PROGRESS.md`. Do not create or modify any repository-level context file.

## 5. Preview, build and dependency setup

Stage 00 must prove the setup locally before screen work. Use the existing parent-installed toolchain, not a new independent dependency tree. Verify the actual executable paths and installed package versions. The following is the intended configuration, not a claim that it has already been tested:

- Vite root = desktop directory, server port 5174, strict port, local loopback by default. Allow read access to required parent sources/assets and dependency resolution without expanding the permitted write boundary. Use `@` = `../src` and optional `@desktop` = `./src` (absolute resolved paths in configuration). Use React plugin; deduplicate React, React DOM, router and provider packages if necessary to avoid multiple instances.
- Use the existing public directory (`../public`) as a read-only Vite publicDir, so `import.meta.env.BASE_URL + 'media/...'` continues to work. Preview base is `/` unless required otherwise; do not hardcode the GitHub Pages path or localhost URL into reusable components. Added desktop images should be imported as bundled assets, not silently expected in the parent's public folder. When reusing existing ProductPhoto, preserve its base-aware URL handling; if using a derived photo, use an explicit desktop-only presentation mapping keyed by actual product ID, not mutations to the catalog. Missing original assets must be reported.
- Explicitly set Vite `cacheDir`, `build.outDir`, and any tool-generated paths within desktop. Ensure no config loader or dependency optimizer writes a temporary file into a protected directory; if the installed version's CLI cannot guarantee this, use a small desktop-local programmatic Vite runner with explicit configuration and `configFile: false`, rather than changing parent tooling. Never delete or empty a directory outside desktop. Run commands with desktop as cwd where appropriate.
- TypeScript: extend or mirror the parent's strict ES2022/bundler/React JSX settings; include desktop sources and resolve parent modules. Override relative baseUrl/paths/include as needed, avoid emitting files, and use only installed types. Validate desktop code with the parent-installed tsc and explicit desktop config. Do not alter the parent's tsconfig.
- Tailwind: use a desktop-local config whose content includes desktop HTML/TSX and all reused parent JSX/TSX sources, with correct paths relative to config or cwd. Preserve existing color token mapping. Ensure PostCSS points to the desktop-local config. Reuse existing shared CSS in preview when required, imported before desktop overrides. Avoid duplicating Tailwind preflight/base styles when integrated; explicitly document the host Tailwind content-scan requirement for desktop files or use scoped plain CSS for desktop-specific classes. Existing parent Tailwind scans only its own `src`, not desktop. Do not assume integrated styling works without the documented host-side step.
- Preview `index.html` uses lang=ru, proper viewport, and #root. Mirror existing Manrope (600/700/800) and Onest (400/500/600/700/800) font setup if available. Prefer existing authorized local font assets; the existing HTML references Google Fonts. No new external resource fetching by Codex; if fonts cannot load offline, report fallback use and do not claim exact visual matching.
- Preview entry mounts one React root, one QueryClientProvider, one RouterProvider. Existing default query settings: retry 1, staleTime 60000 ms, refetchOnWindowFocus false. Preserve shared query behavior. Preview may use hash routing for reliable static/deep-link testing, or compatible browser routing with a local fallback; document the actual choice. Do not include production integrations.
- Supply verified start, typecheck, build, and test commands in README. Use the installed local binaries or desktop-local Node runners. Do not call `npx` in a way that downloads missing packages, run root npm install, or execute the parent CI/publish workflows. If Playwright/browser binaries are not available, request owner setup; do not claim tests passed. Keep any browser profile/download/report/screenshot output within desktop when configurable. Use temporary in-memory test contexts and synthetic data; no real user data.

## 6. Design references and asset rules

The owner has approved visual fidelity to the original desktop references, not an approximate redesign. Use the actual PNGs at the current stage. The following reference map was checked against the supplied archive; match by basename even if the owner renames the enclosing folder. The original filenames may be retained or mapped to descriptive local names. Never modify the originals.

| Screen | Original PNG basename | Reference viewport |
|---|---|---|
| Home | `aca03599-03f4-4ce5-8af6-fab51a4f9e34.png` | 1671 × 941 |
| Menu categories | `2d35c786-1679-4b0d-a946-3f11fe601894.png` | 1670 × 941 |
| Product modal | `b63344b3-0241-4083-8a4e-2d0dbc64bdb0.png` | 1670 × 941 |
| Promotions | `270259a0-302e-44da-b364-9c6ba18c689d.png` | 1670 × 941 |
| Cart | `86f0833e-c816-4c85-837c-2e73a9061a7e.png` | 1672 × 941 |
| Checkout | `632e3d17-d1c9-4e69-ab55-4100dc0fcf7d.png` | 1672 × 941 |
| Order confirmation | `32a96e10-06ae-47a6-9c92-201837d84783.png` | 1671 × 941 |
| Registration | `31c533fc-a406-4f1e-93cd-b75fa940c9b3.png` | 1672 × 941 |
| Profile | `6cdc2f5f-4010-4abf-a676-cc001bde7aec.png` | 1672 × 941 |
| Support | `e9a9ad99-78fe-4fb0-a196-07931015de9b.png` | 1671 × 941 |

### 6.1 Source-of-truth hierarchy

1. Owner-approved scope, constraints and subsequent decisions.
2. Original desktop mockups for visual composition, proportions, alignment, spacing, colors, typography, artwork and UI states, subject to the approved use of original project design tokens.
3. Owner-supplied original photographs and existing authorized brand assets for product imagery.
4. Existing local source code and catalog for actual data and behavior. Mockup prices, product counts, personal data, promotions and order statuses are not business requirements.
5. The architectural and screen guidance in this prompt for implementation and unrepresented states.

If appearance and actual behavior conflict, retain the approved business logic, follow the reference's visual structure as closely as possible, and document the specific deviation. For example, the supplied menu mockup shows five categories, but only the three actual categories are approved. Do not populate missing items to fill visual space. The prototype is not a production storefront.

### 6.2 Image preparation

- Use actual supplied food photographs. Inspect existing images first, and prefer matching original assets to new copies. Preserve the owner-approved wordmark and logo; no redraw or substitute branding.
- Build `docs/ASSET_MAP.md` once and update only when needed: actual product ID or decorative role, source filename/path, intended screen/use, derived asset path if needed, dimensions, and unresolved mapping. Confirm that the photograph depicts the corresponding real item. Never guess ambiguous mappings.
- Original photographs and reference PNGs remain unchanged. When required, crop/resize/compress derivative copies only inside `desktop/src/assets/`, preserving aspect ratio, natural colors, texture, and the framing in the mockup. Use WebP where useful, without excessive compression. Avoid copying all existing media or embedding giant base64 images in source code.
- Reproduce circular/isolated pizza treatments, appropriate crop and object-position, generous hero artwork, ingredient images, and card-specific framing. Do not stretch, flatten, distort, generate replacement food images, use stock photos, or use a screenshot of the mockup as the implemented interface. Do not crop UI controls or baked-in text from the design into the site. Missing decorative assets may be approximated with simple CSS only where they are not product photography; document the difference.
- Reference images and raw photo files are development inputs, not runtime dependencies. Bundle only the necessary approved derived assets. Do not fetch images externally. Use descriptive alt text for food photographs and empty alt text/aria-hidden for purely decorative artwork.
- Reserve aspect-ratio/space to avoid layout shift. Prioritize visible hero imagery; lazy-load below-fold products and other suitable images. Verify actual image loads and fallbacks in browser. Existing ProductPhoto falls back to a missing-photo indicator on error; do not claim a photo exists merely because its path is in JSON.

## 7. Desktop design system and reusable UI

Use existing branding. Define additional desktop-only tokens within the scoped desktop root/portal rather than altering the original `:root` rules.

| Token | Approved starting value |
|---|---|
| Background | `#FCF7F3` |
| Surface | `#FFFDF9` |
| Primary | `#145421` |
| Ink | `#083123` |
| Accent | `#F65A12` |
| Muted | `#676767` |
| Border | `#E9E6DF` |
| Selected surface | `#E3EDD2` (proposed desktop token approved with design system) |
| Primary hover | `#104419` (desktop token) |

Typography: Manrope for display, headings and prices (usually 800); Onest for body and navigation. Use actual fonts, not a materially different substitute if avoidable. The reference screenshots are raster images, not exact Figma token specifications. Starting ranges: hero 48–72px, page heading 40–64px, section heading 26–36px, card heading 18–24px, price 20–28px, body 16–18px, nav 14–16px, supporting text 12–14px. Use fluid sizing and refine against the original PNGs; do not treat these ranges as more authoritative than visual fidelity. Use a roughly 4px spacing scale, 16–24px card gaps, 24–48px section gaps, 20–24px card radii, 24–32px large banner radii, 28–32px modal radii, 48–56px primary actions, and 40–44px icon hit targets where practical. Compact controls should remain accessible.

Create reusable presentation primitives only when there are actual repeated uses: DesktopHeader, PageHeading, CompactProductCard, CategoryCard, shared button/icon treatment, order summary and quantity controls where compatible, EmptyState and modal wrapper. Reuse original BrandLogo, ProductPhoto, PizzaProductCard, Button, ProductModal, original page components and icon library where suitable. No general-purpose design-system framework or unnecessary abstractions. Shared components must remain coherent across screens.

### 7.1 Header and navigation (all desktop screens, including auth)

Reproduce the horizontal header from the references: logo on the left; main links (home, menu with dropdown, promotions, about, support); location display, search, favorites, profile, and green cart action on the right. Keep the current active section visually apparent; preserve correct links and keyboard navigation. At 1024–1279px, reduce gaps and use compact icon-based secondary actions if needed rather than overlapping or creating horizontal overflow. Keep every available destination accessible. The cart badge is derived from shared cart quantities, including on cart/profile screens as indicated by the desktop mockups. Do not change mobile header behavior.

Use a sticky desktop header without layout shifts, with appropriate stacking order below dialogs. Dropdowns open/close via keyboard and pointer, close on Escape, outside click and route changes. Only show actual categories. Search should operate on the existing catalog with real results and open the existing product modal or navigate to existing routes; reuse existing search/filter behavior where practical. No new remote search service. The local project does not have a verified location-selection service: present the current configured locality as in the actual app (Orekhovo, spelled correctly in Russian UI), and do not invent selectable cities/addresses or a working location service. If a location dropdown is depicted but unsupported, display an honest non-interactive/disabled state or existing delivery link, and record the deviation. Use the original logo asset, not a text recreation. Preserve the Russian language of customer UI; all development documentation and reports should be English.

### 7.2 States, motion and accessibility

Provide visual states for default, hover, keyboard focus, active/selected, disabled, loading, empty and error where relevant. Preserve existing behavior; do not render nonfunctional controls as working. Use native buttons/links/form controls with appropriate accessible names and semantic landmarks. Maintain accessible focus-visible indicators, aria-pressed for toggles, keyboard interaction, meaningful labels, adequate contrast, and a single h1 per screen where appropriate. No hover-only access to essential features.

Use lightweight CSS transitions rather than animation libraries: button hover ~150ms, cards ~200ms, selection ~150–200ms, dropdown ~180–200ms, modal entry ~250ms and original close timing 230ms. These are starting values; preserve existing interaction timing where changing it risks correctness. Limit motion to transform/opacity where appropriate, avoid layout jumps, honor prefers-reduced-motion. Preserve existing carousel pause/loop behavior if reused, including reduced-motion, hidden-tab and hover handling. Avoid continuous decorative animation that distracts or wastes resources.

## 8. Screen-level implementation specifications

At each screen's reference viewport, inspect its original PNG before implementation. Match the visual hierarchy, relative column widths, image composition, backgrounds, section alignment, density, typography and visual weight. Do not use the architect's conceptual sketches as references instead of the original mockups. Preserve all supported interactions.

### 8.1 Home — `/` (first visual approval gate)

Use the common header and a broad hero with large left-aligned text, supporting copy, primary order button, delivery information and dominant food photography on the right. Match the reference's artwork composition (pizza and decorative elements) using authorized assets. The order button navigates to `/menu`. Keep slider indicators/controls consistent with the reference; if carousel content exists, use actual authorized content and maintain usable navigation and pause behavior rather than manufacturing extra slides or promotions. Reuse original promotion data and carousel logic where compatible. Arrange the two promotional banner positions beneath the hero as in the desktop reference, displaying actual existing demo offers; the additional third actual offer can remain available in the promotions section/working carousel. No fake first-order discount.

Show a popular section with "view all" linking to the real pizza category. On standard desktop widths use four compact horizontal product cards in a row, with food image, real name, supported size/weight, real price or honest unavailable state, favorite toggle and product selection action. Existing home IDs are ham-bacon, four-cheeses, pepperoni, margherita; use the actual local list and omit missing IDs rather than fake them. At compact widths use fewer columns if needed to preserve legibility. Keep shared modal and favorite behavior. The owner must approve this screen before proceeding, because it defines the visual foundation for the rest of the site.

### 8.2 Menu and catalog — `/menu`, `/menu/:category`, `/favorites`, `/product/:slug`

Match menu reference: large page heading and description, a search control on the right, two-column category-card grid at standard desktop widths, cream surfaces, large original food imagery, category names, actual counts and directional affordances. Show ONLY three populated categories: pizza, hot snacks and drinks; do not add combo or desserts, fake counts or inactive placeholder tiles to reproduce the five-card screenshot. Allow the last real card to occupy its natural grid position unless reference-aligned balancing requires a minor adjustment. Clicking a category goes to its actual route.

No supplied desktop mockup for individual category or favorites: adapt existing catalog UI using the approved visual system. Preserve existing search, filters, sort, favorites-only filtering, ingredient and price controls where applicable. Use shared catalog cards, with a standard four-column grid on larger desktop and a comfortable compact grid on laptops. Non-pizza product cards must still show their actual data and appropriate imagery. Show loading, empty search/favorites, unavailable products and errors honestly. Do not add a second product or favorites store. Preserve deep-linked product opening and navigation/close semantics. The global search may be a scoped overlay or a simple in-menu search using actual gateway data; do not invent API functionality.

### 8.3 Product modal — one original ProductModal host

Reproduce the centered cream two-column dialog over the darkened page from the reference: large original product photo on the left; title, ingredients, valid size/weight, supported popularity marker, size selection, add-ons and actions on the right. Use a flexible width around 920px at 1024px viewport, 1080px at 1280px, 1160px at 1440px and up to 1200px around reference width and wider, constrained by available viewport space. These are upper-bound starting values; reference proportions and content legibility take priority. Ensure modal height fits short laptop viewports; content scrolls inside while close and purchase actions remain reachable.

Keep original ProductModal logic and portal lifecycle. Adjust desktop layout via scoped CSS and a thin wrapper. Position the existing action bar in the right column where feasible without changing behavior. Retain the existing post-add quantity control (approved deviation from mockup); no new pre-add counter or copied pricing algorithm. Use real variant and modifier options with real limits and prices; unknown values must not become invented prices. Do not make the unsupported "more" add-ons tile interactive. Test click outside, Escape, Tab trap, focus restoration, background inert state, scroll restoration, close animation, size/modifier changes, cart totals and quantity limits. Only one mounted modal host. If a faithful layout cannot be achieved with the original DOM and local CSS, escalate the precise conflict rather than editing the original source or copying its logic.

### 8.4 Promotions — `/promotions`

Match the reference's page title/subtitle, large dark-green feature offer with food artwork and CTA, and smaller campaign cards beneath. Adapt the number and text of cards to the three existing promotions (company combo, 10% pickup and PIZZA40). Use the actual `promotionsData.ts` content and available assets. Never display the reference-only 999 RUB two-pizza deal, 20% pickup offer, first-order code or free dessert as available. Preserve existing offer details and action routing; a combo idea without a connected special price must remain clearly a demo idea. No new promotion engine, discounts or hardcoded prices. Use the approved banner styles from the homepage.

### 8.5 Cart — `/cart`

Match the reference's heading, cart count/total, clear action, product list on the left and order summary on the right (roughly 60–65% / 35–40% at reference width, adjust for content). Use real cart items, current selected variant/modifiers, original cart food images when available, price, quantity controls, remove and clear actions, promo input and actual discount result. Preserve existing confirmation before clearing, cart line identity, quantity and totals. CTA navigates to checkout. The right summary may be sticky below the header if it fits; do not trap content on short viewports. Maintain empty cart and unavailable catalog states. Do not fabricate free delivery or fees from the reference; show only supported demo pricing. Reuse original CartPage handlers and calculations by adapting layout; do not duplicate or change them.

### 8.6 Checkout — `/checkout`

Reproduce the two-column reference: delivery/payment form on the left, live order summary on the right. Provide existing delivery vs pickup selection, address/entrance/floor/comment as applicable, ASAP vs scheduled time, and current payment choices (online card, SBP, cash). Keep current validation and separate fulfillment comments; preserve navigation back to cart and existing demo submit action. Use actual existing discounts and data, not sample addresses, fictional delivery estimates or campaign values from the PNG. The reference shows inline cart quantity/remove actions in its summary: preserve existing checkout-supported behavior, and use the existing cart editing route when inline editing is not already supported. Do not add new order mutation behavior without approval. Use the shared summary visual treatment where practical; do not create a new checkout engine. Explicitly label the submission as a demo wherever needed to avoid suggesting real payment or restaurant fulfillment. A valid demo order follows the original confirmation route; no real charge, payment link or external requests.

### 8.7 Order confirmation and history — `/orders/:id`, `/orders`

Match the confirmation reference's left success/status area and right order composition, buttons and decorative pizza imagery. Use the actual generated demo order ID, stored items, quantity and totals. Preserve only actual demo status; do not mark cooking, packing, courier handover or delivery as completed or in progress without data. Do not invent ETA, GPS, live tracking or map location. Reference-only tracking controls must be clearly unavailable if unsupported, or replaced by an honest existing action. Keep the support action functional via existing route. Adapt the existing history screen in the same visual language (no desktop mockup supplied), preserving its navigation and supported actions; handle empty history, reload persistence and missing order IDs. Keep all test orders synthetic and in isolated browser contexts.

### 8.8 Registration — `/auth`

Match the reference's common desktop header, left welcome/benefits column, centered phone registration panel and large decorative pizza on the right. Preserve original country selection/phone formatting, paste behavior, validation, existing legal links and skip/navigation behavior. Use existing Apple and Google control appearance and accurate unavailable/demo behavior; no fake login, SMS sending, OAuth or token handling. The original AuthPage locks document scrolling on mount; test short viewports to ensure controls and legal text remain reachable. If original scroll-lock behavior prevents an acceptable desktop layout, address only within an approved desktop-local presentation mechanism or escalate; never modify the original component. No sample phone numbers prefilled from mockups.

### 8.9 Profile — `/profile`

Follow the reference's left navigation sidebar and right account information/settings panel, with actual guest-state presentation instead of the screenshot's fictional signed-in name, address, phone, email or points. Use original routes and real favorite/order counts. Existing supported links (login, favorites, orders, delivery, support) must work. For unavailable authenticated features (personal information editing, saved addresses, loyalty, notifications, logout), use honest guest guidance or a clearly unavailable state; do not implement fake accounts/preferences or show a sign-out button for a nonexistent session. Apply consistent visual treatment to the available sidebar links and content. Do not invent an authenticated state to obtain screenshot similarity.

### 8.10 Support — `/support`

Match the original reference's heading, three contact-channel positions, support composer/online-chat area, FAQ accordions, right-side food decoration and main support CTA. Reuse actual existing FAQ and mail composer behavior. Clearly indicate that the composer opens email and that real chat is not connected; do not claim live response times or active agents. Existing phone/email values require owner confirmation before real use. Do not test by dialing, sending mail or invoking external services; use local intercepted href/assertion checks instead. Preserve FAQ opening/closing and keyboard accessibility. No separate support backend.

### 8.11 Other existing routes and unrepresented states

Keep `/about`, `/delivery`, `/bonuses`, `/terms`, `/privacy`, unknown routes, and existing development route behavior accessible as appropriate. These are not new design/content assignments. Apply a consistent desktop wrapper to existing placeholders and keep truthful missing-content messages. Do not write unapproved legal terms, restaurant policies, addresses or bonus rules. Preserve back/forward navigation and reload/deep links. No customer-facing navigation to development-only routes. Use approved visual system for states without mockups, not invented features.

## 9. Execution plan and approval gates

Execute only authorized stages, in order. The first invocation authorizes Stage 00 and Stage 01, subject to prerequisites. Each later visual gate requires explicit owner approval before starting the next group. Within the current stage, fix ordinary implementation defects and perform relevant checks autonomously. Do not pause for trivial CSS or code decisions. Stop and ask only when the design or scope cannot be respected, a necessary resource is missing, a material business/architecture decision is required, or a protected file/tool constraint would be violated.

| Stage | Scope and relevant references | Acceptance / stopping point |
|---|---|---|
| 00 — Preparation | Check local snapshot and installed tooling; confirm references and current-stage assets; integrity baseline; desktop-local configuration; verify preview boots and builds | Working isolated preview, or exact blocker for owner. Continue to 01 only if prerequisites are met. |
| 01 — Foundation & Home | Tokens, scoped layout, common sticky header, homepage, compact product cards, reusable promotion presentation, actual images; Home PNG | Functional home; reference-size screenshot, 1024 and 1920 width checks; owner approves visual foundation. STOP. |
| 02 — Catalog & Product | Menu and Product modal PNGs; category routes, search, filters, favorites, product deep-link, shared modal and imagery | Complete product selection/cart-add flow, modal regression tests, screenshots; owner approves group. STOP. |
| 03 — Promotions | Promotions PNG; actual three offers, aligned banner style, existing details and actions | Consistent offer rendering and navigation, screenshots; owner approves. STOP. |
| 04 — Commerce | Cart, Checkout, Order confirmation PNGs; existing order history | Complete demo flow, cart/checkout totals and validations, persistence, no real payments/statuses; owner approves group. STOP. |
| 05 — Account & Support | Registration, Profile, Support PNGs; existing placeholder routes | Honest guest/auth/support behavior and accessibility, all relevant screens; owner approves group. STOP. |
| 06 — Final QA & Handover | All approved screens and existing reachable routes, full desktop regression matrix, final build, integrity verification and documentation | All acceptance criteria evidenced or explicitly reported as blocked; portable handover directory. No Git operations or publication. |

Do not change previously approved visual components casually. If a necessary correction affects approved screens, document it, run focused regression checks and request renewed visual approval when materially changed. Do not combine gates merely to save time. The owner may explicitly authorize batching after homepage approval; still record the acceptance status of each group.

### 9.1 Context and limit discipline

This master prompt is the persistent specification. Read it on first invocation; on subsequent sessions read the short progress file, the relevant stage sections of this prompt and only the necessary local source files. Avoid rereading unchanged source trees and all ten large mockups for each task. Use one targeted search/read for each relevant module, then implement the smallest coherent change. Use actual reference images for visual decisions; inspect only current-stage images and reuse the asset map. Avoid repeated costly screenshots of unchanged screens. Prefer existing components, built-in CSS and current dependencies. Do not refactor unrelated code, generate exhaustive boilerplate, install tools opportunistically, or create parallel implementations just to experiment. Group related edits and run focused checks after a coherent change, not every tiny edit. Run full verification at final QA and when a high-risk shared change warrants it. Limit retry loops: if a focused fix repeatedly fails for the same underlying cause, identify the blocker instead of repeatedly rebuilding or guessing. Do not sacrifice required correctness or fabricate test results to reduce usage.

Maintain `docs/PROGRESS.md` as a short durable checkpoint, not a second master prompt. Record source snapshot identifier if provided by owner, current stage, completed work, explicit owner approvals, changed local files, verified commands and results, screenshot paths, asset gaps/deviations, blockers, and exact next action. Do not reprint the entire spec or entire source files in chat. Keep reports factual and compact; source code remains in local files.

## 10. Verification and visual acceptance

Use local browser automation (prefer existing locally available Playwright) and real rendered screenshots. Existing repository smoke tests are read-only reference, not a script to run blindly: they contain mobile assumptions and write artifacts outside desktop by default. Write focused desktop-local tests and use equivalent assertions without weakening protected tests. The original CI/responsive workflows must not be changed or triggered by Codex. If test tooling is unavailable, state precisely what was not executed and how the owner can prepare it. Do not claim a browser test, build, font load, or visual match without evidence.

### 10.1 Viewport matrix (CSS viewport pixels)

| Width × height | Purpose |
|---|---|
| 1024 × 768 | Minimum supported desktop / breakpoint |
| 1280 × 720 | Compact laptop, short viewport |
| 1366 × 768 | Common laptop |
| 1440 × 900 | Standard laptop/monitor |
| 1670–1672 × 941 | Exact original reference for each screen |
| 1920 × 1080 | Full HD |
| 2560 × 1440 | QHD |
| 3840 × 2160 | 4K bounded content |

At intermediate stages use 1024, exact reference width/height and 1920 as the default focused desktop matrix; add short heights for modal, auth and checkout. At final QA cover the complete matrix across relevant routes in Chromium, plus representative interaction/layout checks in Firefox and WebKit when available. Test just below and at the 1024 threshold for style gating and preview fallback; do not modify or retest the entire mobile application at every stage. A full mobile regression check is the owner's later integration responsibility. A local desktop preview alone cannot establish that integrated mobile behavior is safe. If an integration harness can be created within desktop without touching protected files, use it for an additional scoped CSS/provider smoke check; report its exact coverage, not a claim of production integration.

### 10.2 Visual review method

1. Open the actual PNG and identify its main layout regions, typography, gutters, column widths, image framing, corner radii and alignment. Use actual image dimensions; do not assume 1672 for every mockup.
2. Render the relevant route with deterministic synthetic demo data from actual catalog, stable font loading and controlled carousel state. Use a clean browser context, deviceScaleFactor 1 for comparable screenshots, no real customer data. Document the fixture/state used; never mutate production data to match screenshots.
3. Capture a real screenshot at the exact reference CSS viewport. For content below the fold, optionally capture a full-page screenshot as well. Place evidence inside `artifacts/` with descriptive names (stage, route, width, height, state). Wait for fonts/images or document loading failure. Keep screenshot capture repeatable.
4. Compare to the original visually (side-by-side or local overlay where useful). Correct material differences in composition, typography, spacing, crop, navigation, controls and overall density. No absolute pixel-diff pass threshold for different legitimate data or raster references. Note unavoidable differences (three categories, guest account, real local prices, actual promotion count, demo status, post-add counter, missing assets).
5. Check responsive widths, keyboard and relevant interactions, inspect console/errors and broken image requests. No horizontal overflow (allow only negligible subpixel rounding), clipped primary controls, overlapping header items, unintended fixed overlays or inaccessible bottom content. Sticky header and summaries must not obscure content.
6. Provide the screenshot paths and a concise list of remaining differences to the owner. Stop at the approval gate.

### 10.3 Functional and technical assertions

Use deterministic synthetic input and the actual existing catalog; do not hardcode screenshot prices into tests. Assert existing semantics and compare against expected values derived from the local data and rules. Include normal, empty and error states where practical.

- Header/navigation: logo, active links, categories dropdown, search, cart badge, favorites/profile/support routes, back/forward, direct route and reload, menu dismissal, no overlapping controls at minimum width.
- Catalog: exactly actual categories and counts, valid category route, search results and empty state, filters and sort, favorites toggle and reload persistence, product card/modal/deep-link interactions, correct image or honest fallback.
- ProductModal: valid variant and modifier selection, current limits, selected price, original cart line key, repeated add merge, post-add count increment/decrement and removal, correct totals, close by button/Escape/backdrop, focus trap/restoration, body scroll lock and restoration, reduced-motion and short-height usability.
- Cart/checkout: add from product flow, quantity bounds and removal, clear confirmation/cancel, persistence, invalid promo feedback and PIZZA40 calculation, delivery/pickup and actual discount, separate comments and required address validation, scheduled-time validation, existing payment choices, demo submit, resulting confirmation and stored history. Verify invalid/empty order prevention as supported. No actual payment or network submission.
- Account/support: phone formatting, country switch and validation, unavailable SMS/OAuth messages, skip/legal links, guest profile and shared counts, FAQ expansion, local support composer and accurate mail link, no actual contact action.
- Accessibility and performance: keyboard-only primary flow, visible focus, meaningful labels, no duplicate modal hosts/IDs, appropriate reduced motion, no new browser errors, no broken required assets, sensible lazy loading and bounded content. Avoid adding large JS packages or unnecessary duplicate asset bytes. Do not claim specific Lighthouse metrics unless actually measured.
- Compile/build: desktop-local strict TypeScript check, production desktop build, and serve the generated build for representative navigation and asset checks. Verify current local dependencies and configuration. No parent build or catalog mutation. If a pre-existing parent type issue is encountered through imported modules, report it without modifying protected code.
- Integrity: compare the protected file path/hash manifest against the baseline. Verify runtime imports do not depend on original reference PNGs/raw photo inputs, absolute machine paths, preview-only providers, or another independent store. Check public exports and documented integration instructions. Record test commands and actual pass/fail/blocked status in QA_REPORT.md.

## 11. Handover and manual integration contract

The owner, not Codex, will transfer the completed `apps/customer/desktop/` directory to the appropriate local copy/branch and handle all GitHub operations. Do not assume copying the folder will automatically activate the desktop UI on the existing public website. The present app entry/router, CSS/Tailwind scan, and build workflow do not know about the new folder. Activation requires a separate owner-managed integration step. The isolated preview and future UI integration are different deliverables.

Prepare these deliverables entirely inside desktop:

- Working UI source, public exports, necessary derived assets, local preview configuration and test scripts. Reuse parent assets/code at runtime; no duplicate project copy.
- `README.md`: actual prerequisites and commands from the correct working directory, local URL/port, typecheck/build/test procedure, reference and photo placement, limitations and troubleshooting. Explicitly identify any dependency/browser/font setup the owner must perform. Document where generated files are written.
- `INTEGRATION.md`: exact exported component names and signatures, path imports relative to the existing host, route mapping, explicit minimal host-side steps for selecting desktop at >=1024px while preserving mobile/tablet/native behavior, provider/store reuse, auth route handling, modal host lifecycle, asset/base URL handling, Tailwind/TypeScript build inclusion, CSS import order/scoping and cleanup, resize and navigation behavior, and owner-side verification and rollback steps. Show small proposed code snippets or diffs as documentation only, without applying them. Clearly distinguish verified standalone behavior from proposed or tested integration-harness behavior. Preserve existing BrowserRouter/HashRouter strategy and one active router/query context; do not require a separate deployment. Make the native/Capacitor selection policy explicit so the existing mobile/native experience is not unintentionally replaced by desktop on a wide native viewport.
- `docs/ASSET_MAP.md`, `docs/PROGRESS.md`, `docs/QA_REPORT.md`: source mappings, approval status, known deviations, actual checks and unresolved blockers. Include a precise list of paths safe/required for manual transfer (or a small manifest inside docs). Do not alter the repository's existing master context or CI.

Transfer list: include runtime `src/`, required derived images, local configs and test source, README, INTEGRATION, and relevant documentation. The owner decides whether to transfer master prompt, raw reference files and QA screenshots. Exclude node_modules, browser installations/profiles, cache files, temporary files, logs, local test artifacts and generated dist by default. Do not include secrets or actual personal data. Do not require raw mockups/original photos at runtime. Do not write an external archive or move files into the parent's protected directories.

## 12. Reporting and definition of done

At each gate, update progress and provide a short English report in this format:

```text
Stage: <number/name and completed/blocked/awaiting approval>
Implemented: <concise summary>
Files: <desktop-relative paths or grouped file list>
Verification: <commands actually run, PASS/FAIL/BLOCKED, key evidence>
Screenshots: <desktop-relative paths, viewport, state>
Issues / deviations: <specific remaining differences, missing assets, or none>
Integrity: <verified result or explicit not-run reason>
Decisions needed: <only material questions, or none>
Next stage: <next authorized action; wait for approval if at a gate>
```

Completion requires all ten supplied screen designs implemented with approved data/behavior deviations, relevant existing routes adapted, explicit homepage and group approvals, original product imagery where supplied, responsive desktop layout from 1024px with 1536px bounded content, common sticky header, consistent UI, preserved original business logic, no new unresolved critical functional or browser errors, successful desktop typecheck/build and actual functional/visual checks, verified protected-file integrity, and complete manual-transfer/integration documentation. If any requirement cannot be met, record it as incomplete or blocked; never mark it passed simply because implementation was attempted. Do not claim integrated website readiness, mobile regression pass, publication, or owner approval without evidence.

## 13. Start instruction

Start with Stage 00 using only the supplied local workspace. Confirm the directory boundary, local source prerequisites, relevant original references, available installed tooling, and asset availability. Prepare the local preview and protected-file baseline. If successful, implement Stage 01 (foundation and homepage), verify it, record the results and screenshots, then stop for the owner's explicit visual approval. Do not touch GitHub, the original project files, or any later stage until authorized.
