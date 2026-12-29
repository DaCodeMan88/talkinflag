# 3D Merch Store: brief and build plan

**Status:** The fourth version (best sellers and mystery racks, counter goods, white and Italia items) is LIVE at /merch since 2026-12-29, including the rarity labels and sample one-off designs on the mystery rack (owner approved both). Do not spend time on the look of sample designs. Not yet checked on a real iPhone.

**Branch:** `claude/hopeful-fermat-9561zh`

**To resume on the Mac:** open Claude Code in the talkinflag folder and say:
> "Fetch the branch claude/hopeful-fermat-9561zh, read docs/plans/2026-12-28-3d-merch-store.md, and show me the store page before changing anything."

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
- **Go-ahead given:** build with the existing items and their pictures for now.
- **The items are stand-ins.** They will be replaced once a print-on-demand service (Printful, Printify or similar) is connected. Do not fine-tune the clothing colors.
- **Do not use the fitted cap.**

**Host names:** Ambra is #12 and Tika is #16 (confirmed by the owner). The swapped homepage photo descriptions are corrected on this branch.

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
- **Settled by the owner (2026-12-28):** our store does not link to that shop, and brand ownership is already decided. Do not raise either again.

## What was built (second version)
- **Arrival:** `/merch` opens inside the shop, facing in. No storefront or intro. The main menu has a "Shop" link; `/shop` and `/store` go to the same page.
- **Room:** plaster and navy walls, oak floor and shelves, spotlights, gold light strips, a rug marked like a flag football field, Ambra (#12) and Tika (#16) on the walls with name plates.
- **Clothing rack:** an endless, evenly spaced row (`SlidingRack.tsx`). Drag it or use the arrows.
- **Tap an item:** it floats forward with the shop behind it (`FloatingProduct.tsx`), and a panel lists material, fit, logo, color, sizes and care. Lines with no known answer are left out.
- **Items:** two hoodies, a T-shirt, a sweatshirt and a beanie. Left out: the two Nike items (no partner logos) and the cap (owner).
- **Not for sale:** no price, checkout or outside shop link. "Notify me" joins the existing newsletter list and does not record which item.
- **Fallbacks:** devices without 3D get the full list with details; reduced-motion visitors get jumps instead of glides.

### 360 shop with sample displays (third version)
The owner asked for a full 360 view, artifacts, sponsors on the walls and a video screen, as placeholders to show Ambra.
- **Looking and walking:** drag to look all the way round and up or down, tap the floor to walk, or use the turn buttons. At the clothing rack, dragging the clothes slides them and dragging anywhere else looks around.
- **Trophy case:** trophy, game ball, flag belt and two framed numbered shirts. All are samples and say so when tapped.
- **Big screen:** plays `public/store/reel.mp4` (silent, 20 seconds, made from pictures already on the site). It only loads and plays while in view, and can be paused. Replace that file and `reel-poster.webp` to change it.
- **Sponsors:** six empty wall panels and three banners reading "Your logo here". No real sponsor or partner logos. Tapping one links to the contact page.
- Names and text are in `src/lib/store/exhibits.ts`; the models are in `scene/exhibits.tsx` and `scene/BigScreen.tsx`.
- **Still to do:** real artifacts, real clips and signed sponsors. Letting Ambra swap the video and logos herself needs an admin page.

### Racks, counters and new sample items (fourth version, 2026-12-29)
- **Best sellers:** a freestanding black square-tube rack (`scene/racks.tsx`). What hangs there is `BEST_SELLER_IDS` in `products.ts`: picks for now, not sales figures. Swap in real best sellers once there are sales.
- **Mystery and clearance:** a round chrome rack. Owner, 2026-12-29: it holds random, different clothing designs that do not have to be branded, with details such as how rare each one is (1 of 1 pieces, limited set drops). Six unbranded sample designs hang there now, each with a `rarity` label ("1 of 1" or "Limited set") on a hang tag, in its details and in the list. The designs are placeholders and nothing is on sale.
- **Before 1 of 1 and limited items can be sold:** the site has to count what is left and stop at zero, because a print-on-demand service will keep printing. Decide the size of each set and the drop dates too.
- **Counters:** mini flags in pencil holders on both (`scene/counter.tsx`), and printed notebooks on the right one standing in for digital products: a playbook, a practice planner and a Flag IQ study guide. None of these exist yet.
- **White items:** T-shirt, hoodie and beanie. **Italia items:** T-shirt, hoodie and beanie. Our own lettering and flag colors; no federation crest or official team marks. Material and sizes are left out because no supplier is chosen.
- **Layout:** the beanie shelves are behind the left counter, the rug is centered between the two counters, and visitors arrive a little further back so they see both.
- The new pictures are recolored from the existing product pictures; replace them with the print service's own.

### Swapping in the real products
- Items live in `src/lib/store/products.ts`; cut-out pictures (transparent background) in `public/store/products/`. The 3D shapes are made from those pictures, so a new item needs only a picture and an entry. Rack items show in list order.
- **Still to do:** when Printful returns products, only the list below the shop switches to them. The 3D shop keeps the stand-ins until it is wired up too.

## What already exists
- `three`, `@react-three/fiber` and `@react-three/drei` are in `package.json`. Existing 3D examples: `src/components/hero/HeroScene.tsx`, `src/components/map/GuestGlobe.tsx`.
- `src/app/merch/page.tsx` shows "Coming Soon" when no products load. It is linked in the footer and sitemap.
- `src/lib/printful.ts` loads products when `PRINTFUL_API_KEY` is set. The list call may not include variants or prices; check against the Printful docs.
- There is no cart.
- `src/app/api/checkout/route.ts` is a Stripe draft that nothing in the merch page calls. **Before payments go on, prices must be looked up on the server, not accepted from the browser.**
- `src/app/api/newsletter/route.ts` accepts an email address. It could back "Notify me", but it does not record which product someone wants.

## Next steps
1. Owner walks through the live store on a real phone: is it smooth, and does the big screen video play?
2. Choose and connect the print-on-demand service, then feed its products to the 3D shop as well as the list.
3. Use the "Will this product sell?" checklist to test products for athletes before stocking them.
4. Swap the samples for real things as they arrive: screen clips, trophy case photos, mini flag photo, first digital product, sponsor logos.
5. Build an admin page so Ambra and Tika can change the screen videos, trophy case and sponsor logos themselves.
6. Limited drops: decide set sizes and drop dates, and build the stock count before any go on sale.
7. Later: cart and checkout, only after the US entity exists and prices are looked up on the server.

## Open questions for the owner
1. Printful (recommended; code is already started) or Printify?
