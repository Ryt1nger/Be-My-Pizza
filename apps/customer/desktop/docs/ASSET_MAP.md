# Stage 00 asset inventory

The original homepage PNG is 1671 × 941. All 15 catalog image paths have physical files in the supplied snapshot. Current-stage candidate mappings (visual content from the owner uploads; existing WebP crop and visual suitability still need review at Stage 01):

| ID | Owner photo | Original dimensions | Existing public path | Existing dimensions |
|---|---|---|---|---|
| ham-bacon | photo_4_2026-12-01_12-41-16.jpg | 1254 × 1254 | `/media/products/ham-bacon.webp` | 960 × 960 |
| four-cheeses | photo_9_2026-12-01_12-41-16.jpg | 1254 × 1254 | `/media/products/four-cheeses.webp` | 960 × 960 |
| pepperoni | photo_11_2026-12-01_12-41-16.jpg | 1254 × 1254 | `/media/products/pepperoni.webp` | 960 × 960 |
| margherita | photo_10_2026-12-01_12-41-16.jpg | 1254 × 1254 | `/media/products/margherita.webp` | 960 × 960 |

Existing hero, brand and promotions assets are present; composition comparison and selection remain pending. No new runtime derivatives were made. Original references are not runtime dependencies.

## Stage 01 correction and reviewed runtime assets
Actual Home reference is `86f0833e-c816-4c85-837c-2e73a9061a7e.png` (1672 × 941); see REFERENCE_MAP_CORRECTION.md. Earlier Stage 00 filename mapping was incorrect. The four original catalog product WebPs were visually checked against original photos 4, 9, 11, 10. Reuse those physical 960 × 960 WebPs without copying or replacing them. Do not use cart image variants for homepage: they differ visibly from supplied originals.

| Role | Runtime path | Deviation |
|---|---|---|
| Wordmark | Original BrandLogo / media/brand/wordmark.webp | Original asset, no redraw |
| Hero | media/hero/hero-user.webp (480 × 853) | Portrait source cropped for wide banner; resolution and composition differ from reference. No separate desktop hero artwork supplied. |
| Combo | media/promotions/combo-user.webp | Actual combo idea, no special bundle price |
| Pickup | media/promotions/pickup-pizza.webp | Actual 10% demo pickup offer; reference-only first-order discount omitted |

Original raw photos / reference images not bundled as runtime assets. No fabricated food photography. No new asset derivatives required at this draft stage. Hero slide indicators omitted because only one authorized hero exists (not fake controls). No promised delivery ETA; locality link uses existing delivery route.

## Stage 02
Category artwork uses original catalog WebPs through `ProductPhoto`: pizza — `pepperoni` (photo 11), snacks — `nuggets` (photo 14), drinks — `berry-mors` (photo 6). No reference-only soda or product imagery generated. Category counts and descriptions reflect actual catalog. Modal displays original catalog image and original clean modifier photos from the shared ProductModal. No new runtime assets or copies. Remaining original product photo mappings: chicken-mushrooms 5, eggplant-nuts 8, chicken-bbq 12, tuna 13, pear-gorgonzola 15, cheese-sticks 1, french-fries 2, sweet-potato-fries 3, potato-wedges 7. These are owner-upload order; existing catalog physical paths are authoritative.

## Stage 03
Actual Promotions PNG: `6cdc2f5f-4010-4abf-a676-cc001bde7aec.png` (1672 × 941). Existing authorized promotion artwork inspected; no new runtime copies or generated images.
| Offer | Existing source | Dimensions |
|---|---|---|
| Company combo | `public/media/promotions/combo-user.webp` | 896 × 299 |
| Pickup | `public/media/promotions/pickup-pizza.webp` | 1600 × 533 |
| PIZZA40 | `public/media/promotions/pizza40-pizza.webp` | 1600 × 533 |
All reuse the original page background definitions. Reference-only offer artwork, exact composition and unsupported discounts are not reproduced.

## Stage 04
| Screen | Actual reference basename and dimensions | Existing runtime artwork |
|---|---|---|
| Cart | 632e3d17-d1c9-4e69-ab55-4100dc0fcf7d.png, 1672×941 | Original CartPage uses `public/media/cart/<product-id>.webp` with catalog fallback; nine dedicated pizza images present |
| Checkout | 32a96e10-06ae-47a6-9c92-201837d84783.png, 1671×941 | Actual ProductPhoto and catalog `imageUrl` in read-only item overview |
| Confirmation | aca03599-03f4-4ce5-8af6-fab51a4f9e34.png, 1671×941 | Original OrderItemPhoto: dedicated pizza cart photos, catalog photo for other products |
| History | No original PNG | Original OrderItemPhoto |
No new runtime copies or generated images. The decorative confirmation pizza is omitted; exact decorative artwork is not available separately and stored order content can grow. Mockup drinks/products not in catalog are not reproduced. All runtime images remain at original paths. No image loading in a rendered app was verified at this stage.


## Stage 05
| Screen | Actual reference basename and dimensions | Existing runtime artwork |
|---|---|---|
| Auth | 2d35c786-1679-4b0d-a946-3f11fe601894.png, 1670×941 | Original AuthPage `public/media/hero/auth-hero.webp` (480×498), original fallback hero; original Apple/Google marks |
| Profile | 270259a0-302e-44da-b364-9c6ba18c689d.png, 1670×941 | Existing icons and guest avatar; no fictional customer image |
| Support | b63344b3-0241-4083-8a4e-2d0dbc64bdb0.png, 1670×941 | Existing auth-hero.webp reused for decorative artwork, alt empty |
No new runtime copies or generated images. The low-resolution auth art is the supplied existing asset, not a high-resolution crop of a mockup. Its actual desktop sharpness requires rendered review. Artwork reduced on compact laptops to prioritize the original forms and FAQ. No screenshot-derived UI graphics.

## Owner review — change 01
- Company combo decorative image: owner upload `image(3).png`, 1672 × 941 RGBA; derived `src/assets/promotions/combo-owner.webp`, 1400 × 815, transparent margins trimmed and alpha preserved. Desktop homepage and promotions page only. Original parent media unchanged.

## Owner review — change 03
- Compared all 15 owner photos against the physical catalog WebPs in the supplied repository ZIP: each depicts the matching product. No duplicate runtime product assets needed. Desktop horizontal cards use CSS blending, edge masks and object positioning; original files unchanged.

## Owner review 05 — transparent desktop photographs
- 15 catalog products: original `public/media/products/<id>.webp` -> `src/assets/transparent/products/<id>.webp`, genuine alpha channel; 9 dedicated cart photos and 2 original hero images have separate transparent derivatives. Existing clean add-on photos already have alpha and remain reused. Legacy modal paths map to the corresponding catalog derivative, avoiding duplicate runtime assets. Brand assets and unused mobile category/bonus banner originals are not altered.
- `src/assets/promotions/combo-owner.webp` (owner photo) and transparent derivatives `pickup-pizza-alpha.webp`, `pizza40-pizza-alpha.webp` preserve previous approved themes; existing color gradients are CSS, not rectangular image backgrounds. Pickup/code source images are already edge-cropped, so their intentional framing is retained; source artwork cannot reveal content outside its original boundaries.
- `src/assets/support/pizza-support.webp` is a new generated decorative pizza supplied by the prior image generation in this conversation. It is not a catalog product or a replacement for the owner's actual product photographs. Support uses full contain sizing, without the previous 205% zoom, mask or abrupt crop.
- Original images have not been retouched. Alpha derivatives are segmented from original pixels and compressed as WebP. Automated extraction may slightly alter thin cheese strands, shadows and garnish edges; visual acceptance remains pending.

## Owner review 08 — homepage hero (V5)
- Owner-approved `image(10).png`, 1672 × 941 RGBA, converted without resizing to `src/assets/hero/home-pepperoni-owner.webp` (quality 96, alpha preserved). Direct bundled import on DesktopHome only. Existing original and all product/other hero assets are unchanged. Intentional top/right/bottom crop follows the reference banner; at wide screens decorative bleed is capped at 96px.
