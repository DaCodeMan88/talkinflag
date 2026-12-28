import type { PrintfulProduct } from "@/lib/printful";

export type StoreColor = "black" | "navy" | "yellow" | "white";
export type StoreCategory = "tee" | "hoodie" | "cap";

export const STORE_COLORS: Record<StoreColor, { label: string; hex: string }> = {
  black: { label: "Black", hex: "#141416" },
  navy: { label: "Navy", hex: "#13275c" },
  yellow: { label: "Yellow", hex: "#FDDD58" },
  white: { label: "White", hex: "#eceae4" },
};

/** A garment on display. These are concepts until real designs exist, so they carry no price. */
export interface SampleProduct {
  id: string;
  name: string;
  category: StoreCategory;
  color: StoreColor;
  blurb: string;
}

const tee = (color: StoreColor): SampleProduct => ({
  id: `tee-${color}`,
  name: `Logo Tee — ${STORE_COLORS[color].label}`,
  category: "tee",
  color,
  blurb: "Short-sleeve tee with the Talkin Flag logo across the chest.",
});
const hoodie = (color: StoreColor): SampleProduct => ({
  id: `hoodie-${color}`,
  name: `Logo Hoodie — ${STORE_COLORS[color].label}`,
  category: "hoodie",
  color,
  blurb: "Pullover hoodie with a front pocket and the Talkin Flag logo.",
});
const cap = (color: StoreColor): SampleProduct => ({
  id: `cap-${color}`,
  name: `Logo Cap — ${STORE_COLORS[color].label}`,
  category: "cap",
  color,
  blurb: "Curved-brim cap with the Talkin Flag logo on the front.",
});

export const SAMPLE_PRODUCTS: SampleProduct[] = [
  tee("black"), tee("navy"), tee("yellow"), tee("white"),
  hoodie("black"), hoodie("navy"), hoodie("yellow"), hoodie("white"),
  cap("black"), cap("navy"), cap("yellow"), cap("white"),
];

export function getSampleProduct(id: string): SampleProduct | undefined {
  return SAMPLE_PRODUCTS.find((p) => p.id === id);
}

type Vec3 = [number, number, number];

/** A place the shopper can stand. Units are metres; the shop front is z = 0 and the shop runs toward -z. */
export interface StoreStop {
  id: string;
  label: string;
  position: Vec3;
  target: Vec3;
  category?: StoreCategory;
}

export const STORE_STOPS: StoreStop[] = [
  { id: "entrance", label: "Entrance", position: [0, 1.9, 9.6], target: [0, 2.35, 0] },
  { id: "floor", label: "Shop floor", position: [0, 1.75, 0.6], target: [0, 1.45, -8] },
  { id: "tees", label: "Tees", position: [1.15, 1.75, -5], target: [7, 1.95, -5], category: "tee" },
  { id: "hoodies", label: "Hoodies", position: [-1.15, 1.75, -5], target: [-7, 1.95, -5], category: "hoodie" },
  { id: "caps", label: "Caps", position: [1.7, 1.75, -10.6], target: [7, 1.95, -10.6], category: "cap" },
  { id: "counter", label: "Checkout", position: [0, 1.7, -8.6], target: [0, 1.65, -15] },
];

/** Portrait screens see a narrow slice sideways, so widen the lens as the screen gets narrower. */
export function fovForAspect(aspect: number): number {
  const wanted = (2 * Math.atan(Math.tan((62 * Math.PI) / 360) / Math.max(aspect, 0.01)) * 180) / Math.PI;
  return Math.min(78, Math.max(50, wanted));
}

export interface ListProduct {
  id: string;
  name: string;
  image: string | null;
  price: string | null;
  sample: SampleProduct | null;
}

/** Real Printful products replace the samples in the list as soon as there are any. */
export function toListProducts(printful: PrintfulProduct[]): ListProduct[] {
  if (printful.length === 0) {
    return SAMPLE_PRODUCTS.map((s) => ({ id: s.id, name: s.name, image: null, price: null, sample: s }));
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
      sample: null,
    };
  });
}
