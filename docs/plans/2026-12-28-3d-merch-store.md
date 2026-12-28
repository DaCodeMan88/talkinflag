# 3D Merch Store: brief and build plan

**Status:** NOT STARTED. Brief saved 2026-12-28 from a phone session. No site code has changed.
**Branch:** `claude/hopeful-fermat-9561zh`

**To resume on the Mac:** open Claude Code in the talkinflag folder and say:
> "Fetch the branch claude/hopeful-fermat-9561zh, read docs/plans/2026-12-28-3d-merch-store.md, and start the 3D store."

## What the owner asked for
- A **3D world environment** for the store, with clothing racks and shelves of merch and products.
- **No partner logos** anywhere.
- **Both color schemes together:** black, yellow, navy and white.
- Instagram links about shopping experiences are coming as further inspiration (add them below).

## Reference image
![Store concept](assets/2026-12-28-3d-store-reference.jpg)

- Original link: https://chatgpt.com/s/m_6b32de3cde0c81918ff8fa1d7a2b1303
- This is a 1200x630 preview, so use it for direction only, never as a site background. The "Our Partners" panel is covered on purpose.
- **Take from it:** lit storefront sign, dark ceiling with light strips, glowing gold trim, wall racks, folded-product tables, cap shelves, mannequins at the entrance, checkout counter, "Flag football. Bigger than a game." banner.
- **Do not take from it:** partner or sportswear logos (check the mannequins' clothing too), or its flag logo, which is not the site's logo. Use `public/logo-horizontal.png`.

## Instagram inspiration
- (waiting on links from the owner)

## Proposed design (not yet approved)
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

## Build steps
1. Collect the Instagram links, then confirm the movement style and product list.
2. Build the empty shop: storefront, floor, ceiling, lights, sign.
3. Add racks, shelves, tables, mannequins and counter as reusable low-detail models. Repeat garments with instancing.
4. Add products from one data list, with clearly marked "Coming soon" samples until real ones exist.
5. Add the stops, camera moves and product panel.
6. Add the list view and fallbacks. Load the 3D code only on `/merch`.
7. Add "Notify me" in place of checkout until payments are approved.
8. Test on a real iPhone and a mid-range Android. Targets: about 30 fps or better, and under 5 MB of models and textures.
9. Run type check, tests and build. Owner reviews a preview, then approves going live.

## Open questions for the owner
1. Are there real product designs (Printful or files), or should samples be used first?
2. Which products launch first: tees, hoodies, caps, other?
3. Can payments be turned on yet, or does the store launch with "Notify me"?
4. Is there a full-size original of each concept view?
