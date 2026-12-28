# 3D Merch Store: brief and build plan

**Status:** FIRST VERSION BUILT on the branch, 2026-12-28. Not merged, not live.

**PAUSED BY THE OWNER. Do not build further yet.** The owner wants to share Instagram links first. This version was built before those links arrived, so treat it as a draft that can be changed or thrown away. Get the links, agree the direction with the owner, then build.
**Branch:** `claude/hopeful-fermat-9561zh`

**To resume on the Mac:** open Claude Code in the talkinflag folder and say:
> "Fetch the branch claude/hopeful-fermat-9561zh, read docs/plans/2026-12-28-3d-merch-store.md, and ask me for my Instagram links before building anything."

## What the owner asked for
- A **3D world environment** for the store, with clothing racks and shelves of merch and products.
- **No partner logos** anywhere.
- **Both color schemes together:** black, yellow, navy and white.
- **Photos of Ambra and Tika** in the store.
- **Realistic, not cartoon.** The store should have its own personality that reflects the Talkin Flag brand.
- **Help finding products** to sell, by automation. Scope to be agreed; nothing built.
- Instagram links about shopping experiences are coming as further inspiration (add them below).

## Reference image
![Store concept](assets/2026-12-28-3d-store-reference.jpg)

- Original link: https://chatgpt.com/s/m_6b32de3cde0c81918ff8fa1d7a2b1303
- Direction only, never a site background. The "Our Partners" panel is covered on purpose.
- **Take from it:** lit storefront sign, dark ceiling with light strips, glowing gold trim, wall racks, folded-product tables, cap shelves, mannequins at the entrance, checkout counter, "Flag football. Bigger than a game." banner.
- **Do not take from it:** partner or sportswear logos (check the mannequins' clothing too), or its flag logo, which is not the site's logo. Use `public/logo-horizontal.png`.

## Instagram inspiration
1. https://www.instagram.com/reel/DcJitRUOjdo/ (marc.kaz). Caption and video frames checked. It is a talking-head explainer, nothing visual to borrow.
   - **About:** Lunar (https://github.com/lunarphp/lunar), a free, open-source store backend for Laravel: products, orders, staff and an admin panel, with the storefront left up to you.
   - **Fit:** the idea fits (custom storefront, ready-made backend). The tool itself is PHP/Laravel, and this site is Next.js on Vercel, so it would need its own separate server.
   - **Suggested instead:** Printful for products and shipping plus Stripe for payment, both already started in this repo. Not decided; owner to confirm.
2. https://www.instagram.com/reel/DfxhzSszu0y/ (phantasticbrian). 54 s, no caption. On-screen text and frames checked, audio not heard.
   - **About:** a promo for "Branded Dropshipping", a pack of 15 Claude skills said to find products, make video ads, ship orders, answer customers and clone other stores. Viewers comment "DROPSHIP" to get the setup.
   - **Worth borrowing:** the look (bright toy-like 3D world, fast camera moves, bold labels) and two ideas: turning product photos into short promo videos, and drafting replies to customer questions.
   - **Leave out:** cloning other stores (copyright and trademark risk) and the sales claims, which the video does not back up. The skill pack has not been reviewed; do not install it without reading it first.
   - **Owner says:** the interest is the automation, specifically finding products to sell. Not the cartoon look.

Found in the owner's saved links (older saves, not added 2026-12-28). Audio not heard.

3. **Best match:** https://www.instagram.com/reel/Df_LBMixDoM/ (jerrythewebdev). Video frames checked. A dark, rainy street with a closed shutter and a "Drop 07" sign; the shutter lifts and you enter a warm, realistic shop with a clothing rack and shoe shelves. Clicking an item floats it to the front with color dots and "Add to bag" while the shop stays behind it.
   - **Proposed for us:** warm realistic light, the floating product view with color choices, and named drops.
4. https://www.instagram.com/reel/DfTSlKLtYue/ (tmvdesignstudio). Cover image and saved description only. Makes realistic pictures of the shop interior and each garment first, then builds the clickable store from them.
   - **Proposed for us:** the picture-first method, to get past the drawn-in-code look. Product pictures must match what is really sold.
5. https://www.instagram.com/reel/DfRpwCcRys6/ (vibe_code). Video frames checked. A clean hoodie store built from a downloadable template kit (price and terms not checked); garments slide past in a row, and outfits are shown on models.
   - **Proposed for us:** the sliding row, for the simple list view. Skip the kit.
6. https://www.instagram.com/reel/DXM0eSwMEJP/ (devbymansi). Cover image and saved description only. A 3D shoe wall with filters.
   - **Proposed for us:** filters, once there are enough products to need them.
- Product picking: https://www.instagram.com/reel/DfRaGK0AOmA/ (saved description only). Read bad reviews, spot trends, pick a keen niche, check margins, test with three short videos.

First product line is **Talkin Flag's own merch**. Other sites are out of scope for now.
- (more links may be coming from the owner)

## Owner decisions, 2026-12-28 (after the links)
- **Racks:** style them like the hoodie store video (link 5): a clean, evenly spaced row of garments on hangers that slides past, not a crowded rail. This replaces the earlier idea of using it only in the list view.
- **Tap an item:** it floats forward (link 3) and lists its details: material, weight, fit, sizes, colors, care, where it is made, shipping. Use the supplier's real data; hide a line when the detail is unknown. Never guess a material.
- **Product testing:** run the "Will this product sell?" checklist on products for athletes before listing them: read bad reviews for repeated complaints, spot trends, pick a keen niche, check margins, then test with three short videos.
- **Jersey numbers:** Ambra is #12, Tika is #16.
- **Entrance:** no shutter, no storefront, no intro. Any Shop, Merch or Store link drops the visitor straight inside, facing in. The current draft starts at the `entrance` stop outside; start at `floor` instead.
- **Not confirmed yet:** the go-ahead to build.

## Existing Talkin Flag merch (found 2026-12-28, still on sale)
Page: https://www.footballamerica.co.uk/en/541-talkin-balls-apparel (Football America UK). 17 items: 8 Talkin Flag, 8 Talkin Balls, 1 other. All Talkin Flag items are navy with the yellow and white logo. Prices are what the site showed to this session and may exclude UK VAT.

| Item | Price shown | Sizes | Material listed |
|---|---|---|---|
| Printed cotton t-shirt | £13.33 | S to 5XL | 100% ringspun cotton |
| Printed cotton sweatshirt | £20.83 | S to 4XL | 80% ringspun cotton, 20% polyester |
| Printed cotton hoodie | £23.33 | S to 5XL | 80% ringspun cotton, 20% polyester |
| Embroidered cotton hoodie | £23.33 | S to 5XL | 80% ringspun cotton, 20% polyester |
| Embroidered Flexfit cap | £20.83 | S/M, L/XL | not fully listed |
| Embroidered beanie | £12.50 | one size | double-layer knit |
| Nike embroidered t-shirt | £29.17 | S to 2XL | 100% recycled polyester |
| Nike embroidered 1/4 zip | £45.83 | S to 3XL | sweat-wicking, blend not listed |

- Gridiron Supply Co (https://gridironsupplyco.co.uk) sells four Talkin Balls items and no Talkin Flag items.
- **Use for the store:** the product range and the logo placement (large print on the chest, small embroidery on the left chest). Make our own product pictures, or get permission to use theirs.
- **Leave out for now:** the two Nike items, because of the no-partner-logos rule.
- **Owner to confirm:** who owns the logo artwork, whether that shop stays open, and whether our store links to it or replaces it.

## What was built
- `src/app/merch/page.tsx`: the 3D store, then a normal product list underneath (search engines, screen readers, devices without 3D).
- `src/components/store/Store3D.tsx`: page controls, product panel, loading and no-3D states.
- `src/components/store/scene/`: the shop. `StoreScene.tsx` is the layout, `fixtures.tsx` the racks, shelves, tables, mannequins and clothes, `CameraRig.tsx` the movement, `textures.ts` the painted cloth and signs. Everything is drawn in code, so there are no model files to download.
- `src/lib/store/products.ts`: the 12 sample products and the six places to stand. **Edit products here.**
- `public/store/`: web-sized logos and host pictures made from existing site photos.
- "Notify me" posts to the existing newsletter list, and the text says so. It does not record which product someone was looking at.
- The old `ProductCard` with the dead "Add to Cart" button was removed.

**Known limits:** products are concepts with no prices. Real Printful products would replace the samples in the list, but not yet on the 3D shelves. Speed has not been measured on a real phone.

**Host names:** Ambra is #12 and Tika is #16 (confirmed by the owner). `ambra.jpg` and `tika.jpg` were already right; the homepage photo descriptions were swapped and are corrected on this branch. The store pictures can now carry names.

## Design
- **Colors:** black `#000000` ceiling and fixtures, yellow `#FDDD58` light trim and price tags, navy (suggested `#0B1B3F`) walls, white logo and product text.
- **Flow:** start inside, facing in, then move between stops: rack wall, folded tables, cap shelves, checkout counter.
- **Movement:** drag to look, tap a stop to glide there, tap a product to open its details. No game-style controls, so it works with a thumb.
- **Product panel:** ordinary HTML over the scene (photo, name, price, sizes, button), so it is readable and accessible.
- **Fallback:** a normal product grid for search engines, screen readers, reduced-motion users and devices without WebGL, plus an always-visible "View as list" switch.

## What already exists
- `three`, `@react-three/fiber` and `@react-three/drei` are in `package.json`. Existing 3D examples: `src/components/hero/HeroScene.tsx`, `src/components/map/GuestGlobe.tsx`.
- `src/app/merch/page.tsx` shows "Coming Soon" when no products load. It is linked in the footer and sitemap.
- `src/lib/printful.ts` loads products when `PRINTFUL_API_KEY` is set. The list call may not include variants or prices; check against the Printful docs.
- `src/components/merch/ProductCard.tsx` has an "Add to Cart" button with no action. There is no cart.
- `src/app/api/checkout/route.ts` is a Stripe draft that nothing in the merch page calls. **Before payments go on, prices must be looked up on the server, not accepted from the browser.**
- `src/app/api/newsletter/route.ts` accepts an email address. It could back "Notify me", but it does not record which product someone wants.

## Next steps
1. Get the Instagram links (or screenshots) from the owner and add them above.
2. Agree with the owner what to keep, change or start over.
3. Only then continue building.
4. Swap samples for real designs, and put them on the 3D shelves.
5. Owner reviews on a real phone and approves going live, then merge to `main`.
6. Later: sizes, cart and checkout, once payments are approved.

## Open questions for the owner
1. Are there real product designs (Printful or files), or should samples be used first?
2. Which products launch first: tees, hoodies, caps, other?
3. Can payments be turned on yet, or does the store launch with "Notify me"?
4. Is there a full-size original of each concept view?
