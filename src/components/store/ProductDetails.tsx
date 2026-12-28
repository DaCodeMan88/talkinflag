import type { StoreProduct } from "@/lib/store/products";
import { cn } from "@/lib/utils";

export function ProductDetails({ product, className }: { product: StoreProduct; className?: string }) {
  return (
    <dl className={cn("divide-y divide-brand-white/15 text-sm", className)}>
      {product.details.map((d) => (
        <div key={d.label} className="grid grid-cols-[5.5rem_1fr] gap-3 py-2">
          <dt className="text-brand-white/65">{d.label}</dt>
          <dd className="text-brand-white">{d.value}</dd>
        </div>
      ))}
    </dl>
  );
}
