"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { X } from "lucide-react";
import { SAMPLE_PRODUCTS, STORE_COLORS, STORE_STOPS, getSampleProduct } from "@/lib/store/products";
import { cn } from "@/lib/utils";
import { GarmentIcon } from "./GarmentIcon";
import { NotifyForm } from "./NotifyForm";

const StoreScene = dynamic(() => import("./scene/StoreScene"), { ssr: false });

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function Store3D() {
  const [support, setSupport] = useState<"checking" | "yes" | "no">("checking");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [stop, setStop] = useState(0);
  const [productId, setProductId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let live = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-anton").trim();
    // Signs are painted onto canvases, so the heading font has to be there first.
    const font = family ? document.fonts.load(`40px ${family}`).catch(() => []) : Promise.resolve([]);
    void font.then(() => {
      if (!live) return;
      setReducedMotion(motion.matches);
      setSupport(hasWebGL() ? "yes" : "no");
    });
    return () => { live = false; };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const pick = useCallback((id: string) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setProductId(id);
  }, []);
  const close = useCallback(() => {
    setProductId(null);
    openerRef.current?.focus?.();
  }, []);

  useEffect(() => {
    if (!productId) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [productId, close]);

  const product = productId ? getSampleProduct(productId) : undefined;
  const here = STORE_STOPS[stop];
  const onThisWall = here.category ? SAMPLE_PRODUCTS.filter((p) => p.category === here.category) : [];

  return (
    <section aria-label="Walk around the Talkin Flag store" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[#050609]">
      {support === "yes" && (
        <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
          <StoreScene stop={stop} instant={reducedMotion} onPick={pick} onReady={onReady} />
        </div>
      )}

      {!ready && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center">
          <Image src="/store/logo-wide.webp" alt="Talkin Flag" width={1024} height={193} className="w-72 md:w-[28rem]" priority />
          <p role="status" className="text-sm text-brand-white/70">
            {support === "no" ? "This device can't show the 3D store. Everything is listed below." : "Opening the store…"}
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-4 pb-10 pt-20 md:pt-24">
        <div className="mx-auto flex max-w-7xl items-start justify-between gap-4 sm:px-2 lg:px-4">
          <div className={cn(stop > 0 && "sr-only")}>
            <h1 className="font-display text-2xl uppercase leading-tight tracking-widest text-brand-white md:text-4xl">The Store</h1>
            <p className="mt-1 text-xs text-brand-white/75 md:text-sm">Coming soon. Look around while we stock the shelves.</p>
          </div>
          <a href="#products" className="pointer-events-auto ml-auto shrink-0 border border-brand-white/40 bg-black/60 px-3 py-2.5 text-xs text-brand-white hover:border-brand-yellow hover:text-brand-yellow md:text-sm">
            View as list
          </a>
        </div>
      </div>

      {ready && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-5 pt-14">
          <div className="mx-auto max-w-4xl space-y-3">
            {stop === 0 ? (
              <div className="text-center">
                <button type="button" onClick={() => setStop(1)} className="pointer-events-auto bg-brand-yellow px-8 py-3.5 font-display uppercase tracking-widest text-brand-black transition-transform hover:scale-105 active:scale-95">
                  Enter store
                </button>
              </div>
            ) : onThisWall.length > 0 ? (
              <ul className="flex flex-wrap justify-center gap-1.5" aria-label={`${here.label} on this wall`}>
                {onThisWall.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => pick(p.id)} aria-label={p.name} className="pointer-events-auto flex min-h-11 items-center gap-1.5 border border-brand-white/30 bg-black/70 px-2.5 text-sm text-brand-white hover:border-brand-yellow">
                      <span className="h-4 w-4 rounded-full border border-white/50" style={{ background: STORE_COLORS[p.color].hex }} />
                      {STORE_COLORS[p.color].label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-xs text-brand-white/80">Drag to look around. Tap a product to see it.</p>
            )}
            <nav aria-label="Areas of the store">
              <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {STORE_STOPS.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setStop(i)}
                      aria-current={i === stop ? "true" : undefined}
                      className={cn(
                        "pointer-events-auto min-h-11 w-full border px-2 text-sm transition-colors",
                        i === stop ? "border-brand-yellow bg-brand-yellow font-semibold text-brand-black" : "border-brand-white/25 bg-[#0b1b3f]/85 text-brand-white hover:border-brand-yellow",
                      )}
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      )}

      {product && (
        <div role="dialog" aria-modal="false" aria-labelledby="store-product-name" className="absolute inset-x-0 bottom-0 z-10 border-t-2 border-brand-yellow bg-[#0b1b3f] p-5 md:inset-y-0 md:left-auto md:right-0 md:flex md:w-[400px] md:flex-col md:justify-center md:border-l-2 md:border-t-0 md:p-8 md:pt-24">
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-brand-white hover:text-brand-yellow md:top-24">
            <X size={22} />
          </button>
          <div className="flex items-center gap-4 md:block">
            <GarmentIcon product={product} className="h-28 w-28 shrink-0 md:mx-auto md:h-60 md:w-60" />
            <div className="pr-10 md:mt-4 md:pr-0">
              <h2 id="store-product-name" className="font-display text-xl uppercase leading-snug text-brand-white md:text-3xl">{product.name}</h2>
              <p className="mt-1 text-sm font-semibold text-brand-yellow">Coming soon</p>
              <p className="mt-2 text-sm text-brand-white/80">{product.blurb} Final design may change.</p>
            </div>
          </div>
          <div className="mt-5"><NotifyForm /></div>
        </div>
      )}
    </section>
  );
}
