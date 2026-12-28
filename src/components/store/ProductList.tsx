import Image from "next/image";
import type { ListProduct } from "@/lib/store/products";
import { GarmentIcon } from "./GarmentIcon";
import { NotifyForm } from "./NotifyForm";

export function ProductList({ products }: { products: ListProduct[] }) {
  return (
    <section id="products" className="scroll-mt-20 bg-brand-black px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="products-heading">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 grid gap-6 md:grid-cols-2 md:items-end">
          <div>
            <h2 id="products-heading" className="font-display text-4xl uppercase tracking-widest text-brand-white md:text-5xl">Everything in store</h2>
            <p className="mt-3 text-brand-white/70">Designs are still being finalized. Nothing is on sale yet.</p>
          </div>
          <NotifyForm />
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {products.map((p) => (
            <li key={p.id} className="border border-brand-white/10 bg-[#0b1b3f]">
              <div className="relative flex aspect-square items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#2a4c9c,#0b1b3f_75%)]">
                {p.sample ? (
                  <GarmentIcon product={p.sample} className="h-3/4 w-3/4" />
                ) : p.image ? (
                  <Image src={p.image} alt={p.name} fill className="object-cover" sizes="(max-width: 1024px) 50vw, 25vw" />
                ) : null}
              </div>
              <div className="p-3 sm:p-4">
                <h3 className="font-display text-sm uppercase leading-snug text-brand-white sm:text-base">{p.name}</h3>
                <p className="mt-1 text-sm text-brand-yellow">{p.price ?? "Coming soon"}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
