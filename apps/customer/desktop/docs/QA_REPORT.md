# QA — Stage 01
| Check | Result |
|---|---|
| Source protected SHA-256 | PASS — 126 files |
| Original assets present and reference identified | PASS — visually inspected four product WebPs and corrected Home PNG |
| Stage 00 on owner's PC | Owner reports no errors; no output capture independently reviewed |
| Parent-local dependencies in chat | BLOCKED |
| Stage 01 strict typecheck / Vite build | NOT RUN — no parent-local dependencies here |
| Stage 01 browser smoke / screenshots / actual font load | NOT RUN — no local app runtime or Playwright here |
| Mobile regression / host integration | NOT RUN — separate later owner-managed step |
| Visual approval | NOT GIVEN |

Known visual deviations: actual pickup offer replaces unsupported first-order offer; original portrait hero rather than exact wide artwork; actual catalog product photos, prices, weights; no inactive slider dots or unsupported delivery ETA. Original ProductModal is intentionally not restyled until Stage 02. Other routes remain original and unapproved. Verify header, compact layout, photo scale and focus/portal behavior in real browser before approval.

Additional executed checks: global TypeScript 5.8.3 transpileModule syntax diagnostics for 7 new TS/TSX files — PASS (syntax only, not project typecheck); `node --check tests/home-smoke.mjs` — PASS; CSS top-level parser — PASS; `node tests/integrity.mjs` — PASS 126 files after edits.

## Stage 02
| Check | Result |
|---|---|
| Correct original Menu and ProductModal PNGs inspected | PASS |
| Syntax transpile of desktop TS/TSX | PASS — 8 files (syntax only) |
| CSS syntax parse | PASS — 3 files |
| catalog-smoke.mjs syntax | PASS |
| Protected path/hash inventory | PASS — 126 files |
| Parent-local dependency probe | BLOCKED — dependencies missing in chat runtime |
| Strict typecheck, production build, browser smoke and screenshot comparison | NOT RUN |
| Visual approval / integrated mobile regression | NOT GIVEN / NOT RUN |

Test source: `tests/catalog-smoke.mjs`, intended screenshots `artifacts/stage02/` at 1024×768, exact reference dimensions and 1920×1080. Tests are unexecuted. Original category/favorite logic and modal are imported without changes; the new CSS is scoped. Actual food photography differs from illustrative menu and modal references. The 3-category count (9/5/1 at audited snapshot) derives from actual catalog. The original post-add quantity behavior and actual prices are preserved. No fake pre-add counter or new payment functionality. Compact layout omits unsupported more-addons tile. The current module has not been run on owner's PC since Stage 00.

## Stage 03
| Check | Result |
|---|---|
| Actual Promotions reference and three existing artwork files | PASS — visually inspected |
| TS/TSX syntax | PASS — 9 files, transpile only |
| CSS syntax | PASS — 4 files, PostCSS parse |
| promotions-smoke.mjs syntax | PASS |
| Protected path/hash inventory | PASS — 126 files |
| Parent dependency probe | BLOCKED — local dependencies absent |
| Strict typecheck, Vite build, actual browser checks, screenshots | NOT RUN |
| Visual approval and integrated mobile regression | NOT GIVEN / NOT RUN |

Original PromotionsPage and cart store reused unchanged. The mockup shows four offers, including unsupported pricing and a dessert gift; implementation uses the actual company combo idea as the feature, and pickup and PIZZA40 as the two lower cards. Cream cards have existing authorized imagery; visible demo disclaimer and offer details are retained, so exact artwork and density differ. `tests/promotions-smoke.mjs` specifies 1024×768, 1672×941 and 1920×1080 checks of layout, images, actual copy, CTA routes, code activation with empty and nonempty cart, reload persistence and breakpoint; not executed. Screenshots intended in `artifacts/stage03/`; `artifacts/stage03-assets.jpg` is a source-art contact sheet only, not a rendered screenshot.

## Stage 04
| Check | Result |
|---|---|
| Original cart, checkout and confirmation PNGs | PASS — correct references visually inspected |
| Desktop TS/TSX syntax | PASS — 10 files via global TypeScript 5.8.3 transpileModule; not a strict typecheck |
| CSS syntax | PASS — 5 files via PostCSS parser |
| commerce-smoke.mjs syntax | PASS — node --check |
| Protected path/hash inventory | PASS — 126 files |
| Parent dependency probe | BLOCKED — local installed packages missing in chat runtime |
| Strict typecheck, Vite build, actual browser checks, screenshots | NOT RUN |
| Visual approval and integrated mobile regression | NOT GIVEN / NOT RUN |

`tests/commerce-smoke.mjs` is an unexecuted browser test plan for 1024×768, 1280×720, exact reference dimensions and 1920×1080. It covers empty cart, product add, quantity controls and bound, invalid/valid promo, persistence, clear cancel/confirm, separate delivery/pickup comments, required address, scheduled-time validation, pickup/promo total, synthetic confirmation with stored ID/items/status, history, repeat, missing order, and breakpoint. Actual screenshots are intended for `artifacts/stage04/`. Source review JPGs in artifacts are not browser screenshots. Browser test blocks external URLs, so font load may use fallback. No real payment, address, order or external contact. Parent source was not modified. Checkout uses original total and submit in left form; right column shows actual products read-only and links to cart. This is a material visual deviation from the PNG, deferred for owner review rather than copying business calculations. No fake delivery, timing, tracking or paid status. Existing cart free-delivery text is explicitly demo-only. Decorative confirmation pizza omitted. No exact screenshot match or functional pass claimed.


## Stage 05
| Check | Result |
|---|---|
| Auth, profile and support references | PASS — original PNGs visually inspected |
| Desktop TS/TSX syntax | PASS — 11 files via TypeScript 5.8.3 transpileModule; not a strict typecheck |
| CSS syntax | PASS — 6 files via PostCSS parser |
| account-smoke.mjs syntax | PASS — node --check |
| Protected path/hash inventory | PASS — 126 files |
| Parent dependency and Playwright probes | BLOCKED — unavailable in chat runtime |
| Strict typecheck, Vite build, actual browser checks, screenshots | NOT RUN |
| Visual approval and integrated mobile regression | NOT GIVEN / NOT RUN |

`tests/account-smoke.mjs` specifies 1024×768, 1280×720, 1670×941, 1920×1080 and 1024×540; guest/favorites counts, original phone formatting, country switch, invalid/valid phone, SMS and OAuth notices, legal/skip links, auth scroll restoration on exit and breakpoint, support composer/FAQ, contact href inspection and placeholder routes. The test only inspects mail/tel links, blocks external network requests and uses synthetic isolated data. It has not been executed. Intended screenshots: artifacts/stage05/. The source-only reference review JPG is not a browser screenshot. Existing auth layout is adapted via CSS and a local scroll region rather than editing the original scroll-lock effect. Guest panel and disclosure deliberately differ from authenticated mockup. No live support or unverified response-time claim. Original contact labels/links are retained with visible demo warning. Compact laptop support artwork hidden for legibility; auth artwork dimmed. Final stage must verify actual layout, font rendering, images, navigation, modal lifecycle including auth, breakpoint and all commerce flows. No mobile runtime safety or exact visual match asserted.

## Stage 06 — final QA / handover candidate

| Check | Actual result |
|---|---|
| `node tests/integrity.mjs` | PASS — 126 protected paths and SHA-256 hashes match the original owner archive |
| TS/TSX transpile diagnostics (global TS 5.8.3, syntax only) | PASS — 11 files, no syntax errors |
| PostCSS parsing | PASS — 6 files |
| Local source import/export path resolution | PASS — 56 references |
| Catalog inventory and physical photo paths | PASS — 15 distinct products, 9 pizzas, 5 snacks, 1 drink |
| Static desktop media paths | PASS — 2 unique literal paths in desktop TSX; existing original promotion paths reused |
| `node --check` for run.mjs and 8 test scripts | PASS |
| `node tests/final-qa.mjs` in chat runtime | Executed: integrity before PASS; parent dependency probe exit 1 / missing Vite, React and other parent packages; QA BLOCKED; integrity after PASS |
| Strict desktop TypeScript / Vite production build | NOT RUN — parent-local toolchain unavailable in this runtime |
| Built preview and real browser functional tests | NOT RUN — blocked by dependency probe; Playwright not available here |
| Actual rendered screenshots / reference comparison / fonts | NOT RUN |
| Integrated mobile/tablet/native regression | NOT RUN — host unchanged, owner integration required |
| Explicit owner visual approval | NOT GIVEN |

### Final scope and deviations
- All ten supplied reference screens are represented by desktop code. Category detail, favorites, history and informational routes adapted from original pages. Actual rendered fidelity and functionality have not been independently demonstrated.
- Home: existing portrait hero asset instead of exact wide reference artwork, one authorized hero without fake indicators, original offers replacing mockup-only campaigns. Product imagery reused; no generated food photos.
- Menu: three actual categories and counts instead of five. Category illustrations use actual product photos. Modal: original post-add quantity control, original variant/modifier selection and supported limits; two-column CSS and portal marker require runtime testing.
- Promotions: actual demo combo idea, 10% pickup and PIZZA40 only. No fictional campaign prices.
- Commerce: original total and submit remain in checkout form, separate read-only item overview on right; edit via cart. Decorative confirmation pizza omitted. No real payment, delivery or restaurant acceptance, no invented ETA/tracking status.
- Account: original guest/auth state, not mockup personal data; original auth artwork, compact scroll region. Support composer opens email, no live chat, unconfirmed contacts. Auth search now navigates to existing product deep link to avoid overlapping scroll locks; runtime regression pending.
- Mockup name mapping correction is recorded separately; original master prompt and PNGs unchanged.
- Final matrix tests Chromium widths 1024, 1280, 1366, 1440, exact 1670/1671/1672, 1920, 2560, 3840 plus breakpoint; Firefox/WebKit representative checks if installed. Existing targeted smoke suites cover detailed state and interaction flows. All tests are **test source, not pass evidence**, until owner runs them. External requests blocked in automated suites, so fonts may fall back.

### Owner actions / acceptance gate
Extract final module ZIP in original project root. Run the single Windows CMD line in README (integrity, strict typecheck, build, dev), inspect all ten screens in browser at port 5174. Report any compile or visual defects with screenshots. Stop dev and run `node tests/final-qa.mjs` with existing local Playwright and browser binaries if available; send `artifacts/final-qa-results.json` and relevant screenshots. The runner does not install dependencies or browsers. A PASS report does not imply visual acceptance; owner must approve. Do not activate host or publish before QA and visual acceptance. Stage 06 handover preparation completed, required runtime and visual checks remain open.

## Consolidated owner review 01–04
- Original ZIP inventory compared with protected-baseline.json: PASS, 126/126 paths and SHA-256 hashes. The present chat workspace contains the desktop module and source ZIP, not the extracted complete parent tree; this is archive verification, not a local parent filesystem integrity run.
- Parent-local dependency probe: BLOCKED (Vite/React/TypeScript/etc. unavailable here). Strict typecheck, Vite build, real browser screenshots and integrated mobile regression remain not run.
- Added `tests/review-smoke.mjs` to final QA, not executed here.
- Deviations: search pill retains existing click-to-open behavior, no invented badges, original snack category cards do not expose favorites; the original shared favorites route and global search retain their behavior. Existing catalog photos are blended/cropped via CSS rather than replaced. Exact rendered fidelity to screenshots remains for owner review.
- Static checks for revised module: PASS, 12 TS/TSX syntax parses, 7 CSS parses, all Node scripts syntax checked; not strict TypeScript or browser evidence.

## Owner review 05 — asset and motion verification
| Check | Actual result |
|---|---|
| Original ZIP vs protected baseline | PASS 126/126; archive-only comparison, not owner filesystem verification |
| Master prompt | PASS byte-for-byte unchanged |
| Derived WebP alpha | PASS 30/30 files have transparent and opaque pixels (15 catalog, 9 cart, 2 hero, 3 promo, 1 support) |
| Composite image inspection | PASS at contact-sheet scale; no browser rendering claim |
| TS/TSX syntax / CSS parse | PASS 13 / 8 |
| Relative import / CSS asset paths | PASS 58 |
| Node scripts syntax | PASS |
| `node run.mjs check-deps` | BLOCKED: parent-local dependencies unavailable here |
| Strict TS / Vite build / browser tests / mobile integration | NOT RUN |
Updated `tests/review-smoke.mjs` verifies decoded alpha pixels on category photos and support image, support bounds, prior promotion colors and reduced motion. This test source has not been executed. Alpha asset inventory is in `artifacts/alpha-audit.json`. The image adapter runs only inside the active desktop layout and original modal portal, restores substituted sources on unmount and never changes catalog or files outside desktop. No GitHub actions.

## Owner review 06 — route entry motion
- PASS: isolated scheduler test with mocked animation frame, DOM and query cache; confirms pending initial data blocks start, stagger 150/230/310 ms, no replay on same-path render, next-path replay, marker cleanup, reduced-motion bypass. This is not a real browser test.
- PASS: TS/TSX transpile diagnostics and CSS syntax parse; Node test script syntax.
- PASS: original ZIP vs baseline 126/126 SHA-256; master prompt byte-for-byte unchanged. No protected files modified.
- Added `tests/route-motion-smoke.mjs` to final QA for actual browser checks (load, tab change, filter, dropdown, reload, reduced motion). NOT RUN: no parent-local React/Vite/Playwright dependencies in this environment. Full strict TS/build and visual comparison remain owner-side.
- Readiness is capped at 1600 ms so slow images or queries cannot hold entry indefinitely; late content after the cap appears normally. No artificial replay for filtering or sorting. Original micro-interactions remain intact.

## Owner review 07 — menu product motion
- PASS: Chromium isolated DOM fixture, actual menu-motion hook transpiled with installed TypeScript and actual menu-motion.css: offscreen reveal, 1.03 photo hover with unchanged card geometry, immediate removal plus inert exit/cleanup, new card reveal, 340 ms FLIP sort, reduced-motion cleanup, zero page errors. Synthetic DOM, not React app integration.
- Full project dependency probe BLOCKED; owner-side browser smoke provided, not executed here. Original ZIP compared to protected baseline; local mounted parent tree is incomplete, so filesystem integrity cannot be re-run against a complete project here. All writes stayed inside desktop. No homepage art update in this menu-only package.

## Owner review 08 — homepage hero
- PASS: new WebP 1672×941 RGBA, alpha extrema 0/255; modified TSX transpile and CSS parse.
- PASS: Chromium standalone HTML fixture using actual desktop CSS and new hero asset at five widths (1024, 1280, 1672, 1920, 3840); no overflow, promo overlap or broken image; visually inspected reference-width fixture. This is not a full React app screenshot or proof of exact visual matching.
- PASS: protected original ZIP vs baseline 126/126; unrelated V4 archive files unchanged. Complete application build, strict typecheck and integration regression remain owner-side.

## Review V6 — homepage carousel
- PASS: TypeScript transpile syntax check of DesktopHome.tsx; `node --check tests/home-smoke.mjs`.
- PASS: Chromium standalone fixture using the actual desktop/catalog/carousel CSS, 15 actual catalog items, transparent desktop images and the extracted scroll function. Tested 1024, 1280, 1440, 1672, 1920 and 3840 CSS px: two/three visible cards as appropriate; each width matched the comparison catalog grid within 1px; no page-level horizontal overflow; forward/back and last-item scroll worked. Fixture uses fallback fonts and illustrative icons, not the actual React application. Rail height is content-driven to fit the longest product names.
- PASS: 126 hashes in the protected baseline match the supplied original repository ZIP; no protected files were edited. Only desktop files were written.
- NOT RUN: full strict TypeScript check, Vite build and actual React browser smoke; parent-installed dependencies unavailable. Updated home-smoke.mjs tests all catalog IDs/names, arrow states, end-to-end rail scrolling and previous shared store/modal behavior. Run on owner PC after installing this cumulative module. No claim of live visual acceptance or integrated mobile regression.

## Review V7 — evidence and limitations
- V6 ZIP passed CRC; comparison to V5 shows the V6 home source and CSS really were included. Cause of owner's unchanged view is not verified.
- Static Chromium fixture from actual DesktopHome and original PizzaProductCard TSX (mocked hooks, icons, gateway and image adapter; Tailwind v4 utility generation instead of parent v3; fallback font) passed 1024, 1280, 1440, 1672, 1920 and 3840 CSS px: 15 cards, 9 original pizza cards, 2/3 visible, all images decoded, first-card width and height matched comparison menu at all widths, no horizontal document overflow, next/previous/end scroll. At 1672, first card 495×256 CSS px. This is not a full app runtime test.
- Updated home-smoke.mjs asserts V7 marker, 15 actual catalog items, 9 original pizza cards, width comparison against actual menu route, and existing favorite/modal actions. Not run against app here.
- Full strict TypeScript/Vite and real React browser smoke remain blocked by missing parent-local dependencies. No claim of mobile integration/visual acceptance. V7 release manifest supports checking copied package on owner PC.

## Review V8 — focused visual regression
- Compared V7 and V8 on the prior static Chromium fixture (actual card markup with mocked hooks; representative promo nodes to compare computed styles, not full promotional artwork or full React app). At 1024, 1280, 1440, 1672, 1920, 2560 and 3840 CSS px, hero/image bounds reach the viewport right edge within 1px, approved image loads at natural width 1672, and no document horizontal overflow is present. Previously the cap produced right gaps of 96px at 1920, 416px at 2560, 1056px at 3840.
- All 15 home card backgrounds have the new cream gradient; sizes match V7, representative promo computed backgrounds/pseudo-backgrounds/text colors and menu card background match V7, both carousel arrows work in the fixture. The first attempt at the comparison reused a document and failed due to duplicate fixture script bindings; using separate browser pages passed all widths. Evidence is local, excluded from transfer.
- `node --check` passed for runner, release verifier and home smoke script. Original source ZIP SHA-256 baseline 126/126 matched; no protected source files edited. Hero and all assets unchanged versus V7. Full app build/typecheck/browser test not run here: original source is supplied as ZIP and parent-local dependencies are unavailable. Owner should run the included local checks. Color matching is approximate, not a pixel-identical acceptance claim.

## Review V9 — homepage-only animation
- PASS: Chromium standalone fixture using the actual transpiled `useDesktopReveal` hook and existing route-mask CSS; React and catalog query mocked, synthetic layout. Verified 60/100/140/180 ms delays, 350 ms duration, 6 px offset, scheduling despite both pending catalog and image, only three visible rail cards animated, late insertion does not restart entry, non-home route still waits and uses 150/700 ms, home return and reduced motion. Theoretical animation budget 530 ms from scheduling, not a guarantee of total page loading time.
- PASS: TypeScript transpile diagnostics for changed TS/TSX; Node syntax checks, original source archive 126/126 SHA-256 baseline. Runtime change limited to homepage branch in entry hook; version markers and tests/docs updated. All CSS and artwork byte-identical to V8.
- NOT RUN: complete app strict typecheck/build/browser integration due to missing parent-local dependencies and incomplete mounted source tree; updated route-motion-smoke.mjs for owner-side checks. No change to image loading policy, mobile sources or GitHub.

## Review V10 — homepage carousel
PASS: V9 release SHA-256 manifest checked before edits. TypeScript transpilation of changed TS/TSX passed. Chromium isolated rail fixture using actual helper and rail CSS passed at 1024, 1280, 1672, 1920 and 3840px: hidden scrollbar, horizontal wheel blocked, intermediate positions, exact target, repeated command retargeting, end bounds and reverse. Reduced motion passed. Full React typecheck/build/browser test BLOCKED: parent dependencies unavailable here. Keyboard focus on accessible product controls may still bring them into view. No new dependencies.
