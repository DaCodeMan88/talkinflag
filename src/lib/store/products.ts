import type { PrintfulProduct } from "@/lib/printful";

export type StoreArea = "rack" | "beanies";

export interface StoreProduct {
  id: string;
  name: string;
  area: StoreArea;
  blurb: string;
  image: string;
  /** Pixel size of the cut-out picture. */
  size: [number, number];
  /** Width in the 3D shop, in metres. */
  width: number;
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
    id: "logo-tee",
    name: "Big Logo T-Shirt",
    area: "rack",
    blurb: "Short-sleeve cotton tee with the Talkin Flag logo across the chest.",
    image: "/store/products/tee.webp",
    size: [527, 585],
    width: 0.88,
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
    id: "stitched-hoodie",
    name: "Stitched Logo Hoodie",
    area: "rack",
    blurb: "Pullover hoodie with a small stitched Talkin Flag logo and a front pocket.",
    image: "/store/products/hoodie-stitch.webp",
    size: [538, 664],
    width: 0.9,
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
    id: "logo-sweatshirt",
    name: "Big Logo Sweatshirt",
    area: "rack",
    blurb: "Crew-neck sweatshirt with the Talkin Flag logo across the chest.",
    image: "/store/products/sweatshirt.webp",
    size: [520, 602],
    width: 0.88,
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
    id: "cuffed-beanie",
    name: "Stitched Beanie",
    area: "beanies",
    blurb: "Warm cuffed beanie with the Talkin Flag logo stitched on the fold.",
    image: "/store/products/beanie.webp",
    size: [432, 391],
    width: 0.3,
    details: [
      { label: "Material", value: "Double-layer knit" },
      { label: "Logo", value: "Embroidered on the cuff" },
      { label: "Color", value: "Navy" },
      { label: "Sizes", value: "One size, adult" },
      { label: "Care", value: "Machine washable" },
    ],
  },
];

export const RACK_PRODUCTS = STORE_PRODUCTS.filter((p) => p.area === "rack");

export function getStoreProduct(id: string): StoreProduct | undefined {
  return STORE_PRODUCTS.find((p) => p.id === id);
}

type Vec3 = [number, number, number];

/** A place the shopper can stand. Units are metres; the shop runs from the door at +z to the clothing rack at -z. */
export interface StoreStop {
  id: "shop" | "rack" | "beanies" | "hosts";
  label: string;
  position: Vec3;
  target: Vec3;
}

/** The first stop is where every visitor lands: just inside, facing in. */
export const STORE_STOPS: StoreStop[] = [
  { id: "shop", label: "Shop floor", position: [0, 1.65, 4.6], target: [0, 1.6, -4.2] },
  { id: "rack", label: "Clothing", position: [0, 1.62, -1.55], target: [0, 1.6, -4.7] },
  { id: "beanies", label: "Beanies", position: [-1.75, 1.55, -1.1], target: [-5, 1.42, -1.1] },
  { id: "hosts", label: "The hosts", position: [0.9, 1.6, -0.9], target: [5, 1.75, -0.9] },
];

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
