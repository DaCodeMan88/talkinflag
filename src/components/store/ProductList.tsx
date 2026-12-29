import Image from "next/image";
import type { ListProduct } from "@/lib/store/products";
import { NotifyForm } from "./NotifyForm";
import { ProductDetails } from "./ProductDetails";

export function ProductList({ products }: { products: ListProduct[] }) {
  return (
    <section id="products" className="scroll-mt-20 bg-brand-black px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="products-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 grid gap-6 md:grid-cols-2 md:items-end">
          <div>
            <h2 id="products-heading" className="font-display text-4xl uppercase tracking-widest text-brand-white md:text-5xl">Everything in store</h2>
            <p className="mt-3 text-brand-white/70">Nothing is on sale here yet, and details may change before we open.</p>
          </div>
          <NotifyForm />
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id} className="border border-brand-white/10 bg-[#0b1b3f]">
              <div className="relative aspect-[4/3] bg-[radial-gradient(circle_at_50%_40%,#f6f0e6,#d9cfbf)]">
                {p.image && (
                  <Image src={p.image} alt={p.name} fill className={p.product ? "object-contain p-6" : "object-cover"} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                )}
              </div>
              <div className="p-4 sm:p-5">
                <h3 className="font-display text-lg uppercase leading-snug text-brand-white">{p.name}</h3>
                <p className="mt-1 text-sm text-brand-yellow">{p.price ?? "Coming soon"}{p.product?.rarity && <span className="ml-2 inline-block bg-brand-yellow px-2 py-0.5 text-xs font-bold uppercase text-brand-black">{p.product.rarity}</span>}</p>
                {p.product && (
                  <>
                    <p className="mt-2 text-sm text-brand-white/80">{p.product.blurb}</p>
                    <ProductDetails product={p.product} className="mt-3" />
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
