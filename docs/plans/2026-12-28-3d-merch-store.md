# 3D Merch Store: brief and build plan

**Status:** FIRST VERSION BUILT on the branch, 2026-12-28. Not merged, not live. Waiting for owner review.
**Branch:** `claude/hopeful-fermat-9561zh`

**To resume on the Mac:** open Claude Code in the talkinflag folder and say:
> "Fetch the branch claude/hopeful-fermat-9561zh, read docs/plans/2026-12-28-3d-merch-store.md, and continue the 3D store."

## What the owner asked for
- A **3D world environment** for the store, with clothing racks and shelves of merch and products.
- **No partner logos** anywhere.
- **Both color schemes together:** black, yellow, navy and white.
- **Photos of Ambra and Tika** in the store.
- Instagram links about shopping experiences are coming as further inspiration (add them below).

## Reference image
![Store concept](assets/2026-12-28-3d-store-reference.jpg)

- Original link: https://chatgpt.com/s/m_6b32de3cde0c81918ff8fa1d7a2b1303
- Direction only, never a site background. The "Our Partners" panel is covered on purpose.
- **Take from it:** lit storefront sign, dark ceiling with light strips, glowing gold trim, wall racks, folded-product tables, cap shelves, mannequins at the entrance, checkout counter, "Flag football. Bigger than a game." banner.
- **Do not take from it:** partner or sportswear logos (check the mannequins' clothing too), or its flag logo, which is not the site's logo. Use `public/logo-horizontal.png`.

## Instagram inspiration
- (waiting on links from the owner)

## What was built
- `src/app/merch/page.tsx`: the 3D store, then a normal product list underneath (search engines, screen readers, devices without 3D).
- `src/components/store/Store3D.tsx`: page controls, product panel, loading and no-3D states.
- `src/components/store/scene/`: the shop. `StoreScene.tsx` is the layout, `fixtures.tsx` the racks, shelves, tables, mannequins and clothes, `CameraRig.tsx` the movement, `textures.ts` the painted cloth and signs. Everything is drawn in code, so there are no model files to download.
- `src/lib/store/products.ts`: the 12 sample products and the six places to stand. **Edit products here.**
- `public/store/`: web-sized logos and host pictures made from existing site photos.
- "Notify me" posts to the existing newsletter list, and the text says so. It does not record which product someone was looking at.
- The old `ProductCard` with the dead "Add to Cart" button was removed.

**Known limits:** products are concepts with no prices. Real Printful products would replace the samples in the list, but not yet on the 3D shelves. Speed has not been measured on a real phone.

**Host names:** the pictures carry no individual names, because the site disagrees with itself. The homepage code labels #16 as Ambra and #12 as Tika, while `ambra.jpg` shows #12 and `tika.jpg` shows #16. Owner to confirm.

## Design
- **Colors:** black `#000000` ceiling and fixtures, yellow `#FDDD58` light trim and price tags, navy (suggested `#0B1B3F`) walls, white logo and product text.
- **Flow:** start outside the storefront, enter, then move between stops: rack wall, folded tables, cap shelves, checkout counter.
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
1. Owner reviews the preview on a real phone.
2. Work in ideas from the Instagram links.
3. Swap samples for real designs, and put them on the 3D shelves.
4. Owner approves going live, then merge to `main`.
5. Later: sizes, cart and checkout, once payments are approved.

## Open questions for the owner
1. Are there real product designs (Printful or files), or should samples be used first?
2. Which products launch first: tees, hoodies, caps, other?
3. Can payments be turned on yet, or does the store launch with "Notify me"?
4. Is there a full-size original of each concept view?
