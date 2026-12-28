import { STORE_COLORS, type SampleProduct } from "@/lib/store/products";

const PATHS = {
  tee: "M31 8 L42 12 L55 26 L46 34 L40 29 V60 H24 V29 L18 34 L9 26 L22 12 L33 8 Q32 14 31 8 Z",
  hoodie: "M24 12 Q32 0 40 12 L48 16 L56 54 L48 56 L43 32 V60 H21 V32 L16 56 L8 54 L16 16 Z",
  cap: "M12 40 Q12 18 32 18 Q50 18 51 38 Q61 40 60 46 Q46 41 12 42 Z",
};

/** Flat drawing of a sample product, for the list and the details panel. */
export function GarmentIcon({ product, className }: { product: SampleProduct; className?: string }) {
  const cap = product.category === "cap";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d={PATHS[product.category]} fill={STORE_COLORS[product.color].hex} stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" strokeLinejoin="round" />
      <image href="/store/logo-stacked.webp" x={cap ? 23 : 25} y={cap ? 24 : 24} width="14" height="8.5" />
    </svg>
  );
}
