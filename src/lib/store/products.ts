import type { PrintfulProduct } from "@/lib/printful";

export type StoreArea = "rack" | "beanies" | "counter" | "mystery";

export interface StoreProduct {
  id: string;
  name: string;
  /** Shorter name for the row of buttons, where space is tight. */
  short?: string;
  area: StoreArea;
  blurb: string;
  image: string;
  /** Pixel size of the cut-out picture. */
  size: [number, number];
  /** Width in the 3D shop, in metres. */
  width: number;
  /** Cloth color. Navy pictures are too dark for the shop, so those also get brightened. */
  cloth?: "navy" | "white" | "blue";
  /** Plain color of the back, for prints that are only on the front. */
  backColor?: string;
  /** How few there are, such as "1 of 1". Only for the mystery rack. */
  rarity?: "1 of 1" | "Limited set";
  /** Shown in this order. Only list what the supplier states; leave a line out when it is unknown. */
  details: { label: string; value: string }[];
}

const COTTON_CARE = "Machine wash at 30°C (86°F), inside out";
const COTTON_BLEND = "80% ringspun cotton, 20% polyester";
const PRINTED = "Printed on the chest";

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    id: "logo-hoodie",
    name: "Big Logo Hoodie",
    area: "rack",
    blurb: "Pullover hoodie with the Talkin Flag logo across the chest and a front pocket.",
    image: "/store/products/hoodie-print.webp",
    size: [538, 664],
    width: 0.9,
    cloth: "navy",
    details: [
      { label: "Material", value: COTTON_BLEND },
      { label: "Fit", value: "Classic" },
      { label: "Logo", value: PRINTED },
      { label: "Color", value: "Navy" },
      { label: "Sizes", value: "Adult S to 5XL" },
      { label: "Care", value: COTTON_CARE },
    ],
  },
  {
    id: "white-tee",
    name: "White Logo T-Shirt",
    area: "rack",
    blurb: "White short-sleeve tee with the Talkin Flag logo across the chest.",
    image: "/store/products/tee-white.webp",
    size: [527, 585],
    width: 0.88,
    cloth: "white",
    details: [
      { label: "Logo", value: "On the chest" },
      { label: "Color", value: "White" },
    ],
  },
  {
    id: "stitched-hoodie",
    name: "Stitched Logo Hoodie",
    area: "rack",
    blurb: "Pullover hoodie with a small stitched Talkin Flag logo and a front pocket.",
    image: "/store/products/hoodie-stitch.webp",
    size: [538, 664],
    width: 0.9,
    cloth: "navy",
    details: [
      { label: "Material", value: COTTON_BLEND },
      { label: "Fit", value: "Classic" },
      { label: "Logo", value: "Embroidered on the left chest" },
      { label: "Color", value: "Navy" },
      { label: "Sizes", value: "Adult S to 5XL" },
      { label: "Care", value: COTTON_CARE },
    ],
  },
  {
    id: "italia-tee",
    name: "Italia T-Shirt",
    area: "rack",
    blurb: "Blue short-sleeve tee with ITALIA across the chest over the green, white and red.",
    image: "/store/products/tee-italia.webp",
    size: [527, 585],
    width: 0.88,
    cloth: "blue",
    details: [
      { label: "Design", value: "ITALIA with the flag colors" },
      { label: "Color", value: "Blue" },
    ],
  },
  {
    id: "logo-sweatshirt",
    name: "Big Logo Sweatshirt",
    area: "rack",
    blurb: "Crew-neck sweatshirt with the Talkin Flag logo across the chest.",
    image: "/store/products/sweatshirt.webp",
    size: [520, 602],
    width: 0.88,
    cloth: "navy",
    details: [
      { label: "Material", value: COTTON_BLEND },
      { label: "Fit", value: "Classic" },
      { label: "Logo", value: PRINTED },
      { label: "Color", value: "Navy" },
      { label: "Sizes", value: "Adult S to 4XL" },
      { label: "Care", value: COTTON_CARE },
    ],
  },
  {
    id: "white-hoodie",
    name: "White Logo Hoodie",
    area: "rack",
    blurb: "White pullover hoodie with the Talkin Flag logo across the chest and a front pocket.",
    image: "/store/products/hoodie-white.webp",
    size: [538, 664],
    width: 0.9,
    cloth: "white",
    details: [
      { label: "Logo", value: "On the chest" },
      { label: "Color", value: "White" },
    ],
  },
  {
    id: "logo-tee",
    name: "Big Logo T-Shirt",
    area: "rack",
    blurb: "Short-sleeve cotton tee with the Talkin Flag logo across the chest.",
    image: "/store/products/tee.webp",
    size: [527, 585],
    width: 0.88,
    cloth: "navy",
    details: [
      { label: "Material", value: "100% ringspun cotton" },
      { label: "Fit", value: "Classic" },
      { label: "Logo", value: PRINTED },
      { label: "Color", value: "Navy" },
      { label: "Sizes", value: "Adult S to 5XL" },
      { label: "Care", value: COTTON_CARE },
    ],
  },
  {
    id: "italia-hoodie",
    name: "Italia Hoodie",
    area: "rack",
    blurb: "White pullover hoodie with ITALIA across the chest over the green, white and red.",
    image: "/store/products/hoodie-italia.webp",
    size: [538, 664],
    width: 0.9,
    cloth: "white",
    details: [
      { label: "Design", value: "ITALIA with the flag colors" },
      { label: "Color", value: "White" },
    ],
  },
  {
    id: "cuffed-beanie",
    name: "Stitched Beanie",
    area: "beanies",
    blurb: "Warm cuffed beanie with the Talkin Flag logo stitched on the fold.",
    image: "/store/products/beanie.webp",
    size: [432, 391],
    width: 0.3,
    cloth: "navy",
    details: [
      { label: "Material", value: "Double-layer knit" },
      { label: "Logo", value: "Embroidered on the cuff" },
      { label: "Color", value: "Navy" },
      { label: "Sizes", value: "One size, adult" },
      { label: "Care", value: "Machine washable" },
    ],
  },
  {
    id: "white-beanie",
    name: "White Beanie",
    area: "beanies",
    blurb: "White cuffed beanie with the Talkin Flag logo on the fold.",
    image: "/store/products/beanie-white.webp",
    size: [432, 391],
    width: 0.3,
    cloth: "white",
    details: [
      { label: "Logo", value: "On the cuff" },
      { label: "Color", value: "White" },
    ],
  },
  {
    id: "italia-beanie",
    name: "Italia Beanie",
    area: "beanies",
    blurb: "Blue cuffed beanie with ITALIA and the flag colors on the fold.",
    image: "/store/products/beanie-italia.webp",
    size: [432, 391],
    width: 0.3,
    cloth: "blue",
    details: [
      { label: "Design", value: "ITALIA with the flag colors" },
      { label: "Color", value: "Blue" },
    ],
  },
  {
    id: "mini-flag",
    name: "Mini Flag",
    area: "counter",
    blurb: "A little Talkin Flag flag on a stick for your desk.",
    image: "/store/products/mini-flag.webp",
    size: [360, 560],
    width: 0.17,
    details: [
      { label: "Size", value: "Fits in a pencil holder" },
      { label: "Logo", value: "Talkin Flag" },
    ],
  },
  {
    id: "playbook",
    name: "Flag Football Playbook",
    short: "Playbook",
    area: "counter",
    blurb: "An idea for a digital product: plays to draw up and run with your own team.",
    image: "/store/products/playbook.webp",
    size: [420, 560],
    width: 0.2,
    details: [
      { label: "Format", value: "Digital download" },
      { label: "Status", value: "Sample idea" },
    ],
  },
  {
    id: "practice-planner",
    name: "Practice Planner",
    short: "Planner",
    area: "counter",
    blurb: "An idea for a digital product: practice plans and drills laid out week by week.",
    image: "/store/products/practice-planner.webp",
    size: [420, 560],
    width: 0.2,
    details: [
      { label: "Format", value: "Digital download" },
      { label: "Status", value: "Sample idea" },
    ],
  },
  {
    id: "iq-guide",
    name: "Flag IQ Study Guide",
    short: "IQ guide",
    area: "counter",
    blurb: "An idea for a digital product: a study guide to go with the Flag IQ quiz.",
    image: "/store/products/iq-guide.webp",
    size: [420, 560],
    width: 0.2,
    details: [
      { label: "Format", value: "Digital download" },
      { label: "Status", value: "Sample idea" },
    ],
  },
  {
    id: "drop-tie-dye",
    name: "Tie-Dye Hoodie",
    short: "Tie-dye",
    area: "mystery",
    rarity: "1 of 1",
    blurb: "A one-off: only one is made, and once it is gone it is gone.",
    image: "/store/products/drop-tie-dye.webp",
    size: [538, 664],
    width: 0.9,
    details: [
      { label: "Type", value: "Hoodie" },
      { label: "Design", value: "Rainbow spiral" },
      { label: "Status", value: "Sample design" },
    ],
  },
  {
    id: "drop-splatter",
    name: "Paint Splatter T-Shirt",
    short: "Splatter",
    area: "mystery",
    rarity: "1 of 1",
    blurb: "A one-off: only one is made, and once it is gone it is gone.",
    image: "/store/products/drop-splatter.webp",
    size: [527, 585],
    width: 0.88,
    backColor: "#e9e8e4",
    details: [
      { label: "Type", value: "T-shirt" },
      { label: "Design", value: "Paint splatter" },
      { label: "Status", value: "Sample design" },
    ],
  },
  {
    id: "drop-topo",
    name: "Map Lines Hoodie",
    short: "Map lines",
    area: "mystery",
    rarity: "1 of 1",
    blurb: "A one-off: only one is made, and once it is gone it is gone.",
    image: "/store/products/drop-topo.webp",
    size: [538, 664],
    width: 0.9,
    details: [
      { label: "Type", value: "Hoodie" },
      { label: "Design", value: "Map contour lines" },
      { label: "Status", value: "Sample design" },
    ],
  },
  {
    id: "drop-sunset",
    name: "Retro Sunset T-Shirt",
    short: "Sunset",
    area: "mystery",
    rarity: "Limited set",
    blurb: "Part of a limited set. When the set sells out, it does not come back.",
    image: "/store/products/drop-sunset.webp",
    size: [527, 585],
    width: 0.88,
    backColor: "#1b363c",
    details: [
      { label: "Type", value: "T-shirt" },
      { label: "Design", value: "Striped sunset" },
      { label: "Status", value: "Sample design" },
    ],
  },
  {
    id: "drop-color-block",
    name: "Color Block Sweatshirt",
    short: "Color block",
    area: "mystery",
    rarity: "Limited set",
    blurb: "Part of a limited set. When the set sells out, it does not come back.",
    image: "/store/products/drop-color-block.webp",
    size: [520, 602],
    width: 0.9,
    details: [
      { label: "Type", value: "Sweatshirt" },
      { label: "Design", value: "Yellow, cream and red panels" },
      { label: "Status", value: "Sample design" },
    ],
  },
  {
    id: "drop-checker",
    name: "Checkerboard T-Shirt",
    short: "Checker",
    area: "mystery",
    rarity: "Limited set",
    blurb: "Part of a limited set. When the set sells out, it does not come back.",
    image: "/store/products/drop-checker.webp",
    size: [527, 585],
    width: 0.88,
    backColor: "#d97592",
    details: [
      { label: "Type", value: "T-shirt" },
      { label: "Design", value: "Checkerboard stripe" },
      { label: "Status", value: "Sample design" },
    ],
  },
];

export const RACK_PRODUCTS = STORE_PRODUCTS.filter((p) => p.area === "rack");

/** What hangs on the best sellers rack, front to back. Pick these from real sales once there are some. */
export const BEST_SELLER_IDS = ["logo-hoodie", "white-tee", "italia-tee", "white-hoodie"];

/** Products to offer as buttons at a stop. */
export function productsAt(stop: StoreStop["id"]): StoreProduct[] {
  if (stop === "bestsellers") return BEST_SELLER_IDS.map((id) => getStoreProduct(id)!);
  return stop === "rack" ? [] : STORE_PRODUCTS.filter((p) => p.area === stop);
}

export function getStoreProduct(id: string): StoreProduct | undefined {
  return STORE_PRODUCTS.find((p) => p.id === id);
}

type Vec3 = [number, number, number];

/** A place the shopper can stand. Units are metres; the shop runs from the big screen at +z to the clothing rack at -z. */
export interface StoreStop {
  id: "shop" | "rack" | "bestsellers" | "mystery" | "counter" | "beanies" | "hosts" | "trophies" | "screen" | "sponsors";
  label: string;
  position: Vec3;
  target: Vec3;
}

/** The first stop is where every visitor lands: just inside, facing in. */
export const STORE_STOPS: StoreStop[] = [
  { id: "shop", label: "Shop floor", position: [0, 1.65, 4.9], target: [0, 1.25, -4.2] },
  { id: "rack", label: "Clothing", position: [0, 1.62, -1.55], target: [0, 1.6, -4.7] },
  { id: "bestsellers", label: "Best sellers", position: [-0.75, 1.55, -0.95], target: [-2.35, 1.12, -2.7] },
  { id: "mystery", label: "Mystery", position: [0.75, 1.55, -0.95], target: [2.35, 1.12, -2.7] },
  { id: "counter", label: "Counter", position: [2.25, 1.62, 3.3], target: [2.25, 0.9, 1.4] },
  { id: "beanies", label: "Beanies", position: [-1.05, 1.6, 1.2], target: [-5, 1.42, 1.2] },
  { id: "hosts", label: "The hosts", position: [0.9, 1.6, -0.9], target: [5, 1.75, -0.9] },
  { id: "trophies", label: "Trophy case", position: [0.95, 1.6, 5.1], target: [5, 1.58, 5.1] },
  { id: "screen", label: "Big screen", position: [0, 1.6, 2.2], target: [0, 1.75, 7.6] },
  { id: "sponsors", label: "Sponsors", position: [-0.7, 1.6, 5.3], target: [-5, 1.6, 5.3] },
];

/** The part of the floor the shopper can stand on, and the furniture (with elbow room) in the middle of it. */
const FLOOR = { minX: -3.9, maxX: 3.6, minZ: -3.2, maxZ: 6.9 };
const FURNITURE = [
  { minX: -3.4, maxX: -1.1, minZ: 0, maxZ: 2.4 },
  { minX: 1.1, maxX: 3.4, minZ: 0, maxZ: 2.4 },
  // The best sellers rack and the round rack.
  { minX: -3.4, maxX: -1.35, minZ: -3.6, maxZ: -1.65 },
  { minX: 1.35, maxX: 3.4, minZ: -3.6, maxZ: -1.65 },
];

/** Nearest place to stand to a tapped point on the floor. */
export function walkSpot(x: number, z: number): [number, number] {
  const px = Math.min(FLOOR.maxX, Math.max(FLOOR.minX, x));
  const pz = Math.min(FLOOR.maxZ, Math.max(FLOOR.minZ, z));
  const inside = FURNITURE.find((f) => px > f.minX && px < f.maxX && pz > f.minZ && pz < f.maxZ);
  if (!inside) return [px, pz];
  const exits: [number, number][] = [[inside.minX, pz], [inside.maxX, pz], [px, inside.minZ], [px, inside.maxZ]];
  const onFloor = exits.filter(([ex, ez]) => ex >= FLOOR.minX && ex <= FLOOR.maxX && ez >= FLOOR.minZ && ez <= FLOOR.maxZ);
  const far = ([ex, ez]: [number, number]) => Math.hypot(ex - px, ez - pz);
  return onFloor.reduce((a, b) => (far(b) < far(a) ? b : a));
}

/** Turns `to` into the same heading reached by the shortest turn from `from`. */
export function shortestTurn(from: number, to: number): number {
  const full = Math.PI * 2;
  return from + wrap(to - from + Math.PI, full) - Math.PI;
}

/** Garments hang this far apart on the sliding rack. */
export const RACK_SPACING = 1.12;
/** The rack is a loop, repeated so that there is always clothing out of sight on both sides. */
export const RACK_SLOTS = RACK_PRODUCTS.length * 2;

const wrap = (n: number, size: number) => ((n % size) + size) % size;

/** Product hanging in the middle once the rack has slid `offset` places. */
export function rackProductAt(offset: number): StoreProduct {
  return RACK_PRODUCTS[wrap(Math.round(offset), RACK_PRODUCTS.length)];
}

/** Sideways position of a slot, wrapping round so the row never ends. */
export function rackSlotX(slot: number, offset: number): number {
  const half = RACK_SLOTS / 2;
  return (wrap(slot - offset + half, RACK_SLOTS) - half) * RACK_SPACING;
}

/** Portrait screens see a narrow slice sideways, so widen the lens as the screen gets narrower. */
export function fovForAspect(aspect: number): number {
  const wanted = (2 * Math.atan(Math.tan((62 * Math.PI) / 360) / Math.max(aspect, 0.01)) * 180) / Math.PI;
  return Math.min(74, Math.max(48, wanted));
}

export interface ListProduct {
  id: string;
  name: string;
  image: string | null;
  price: string | null;
  product: StoreProduct | null;
}

/** Products from Printful replace the ones above in the list as soon as there are any. */
export function toListProducts(printful: PrintfulProduct[]): ListProduct[] {
  if (printful.length === 0) {
    return STORE_PRODUCTS.map((p) => ({ id: p.id, name: p.name, image: p.image, price: null, product: p }));
  }
  return printful.map((p) => {
    const variant = Array.isArray(p.variants) ? p.variants[0] : undefined;
    return {
      id: String(p.id),
      name: p.name,
      image: p.thumbnail_url || null,
      price: variant?.retail_price
        ? new Intl.NumberFormat("en-US", { style: "currency", currency: variant.currency || "USD" }).format(Number(variant.retail_price))
        : null,
      product: null,
    };
  });
}
