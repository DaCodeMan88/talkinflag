"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, RotateCw, X } from "lucide-react";
import { EXHIBITS, getExhibit } from "@/lib/store/exhibits";
import { STORE_STOPS, getStoreProduct, productsAt, rackProductAt } from "@/lib/store/products";
import { cn } from "@/lib/utils";
import { NotifyForm } from "./NotifyForm";
import { ProductDetails } from "./ProductDetails";
import type { Visit } from "./scene/CameraRig";

const StoreScene = dynamic(() => import("./scene/StoreScene"), { ssr: false });

const control = "pointer-events-auto min-h-11 border border-brand-white/30 bg-black/75 text-sm text-brand-white transition-colors hover:border-brand-yellow";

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
  const [visit, setVisit] = useState<Visit>({ stop: 0 });
  const [playing, setPlaying] = useState(true);
  /** Once the shopper looks around, the title gets out of the way of the walls. */
  const [looked, setLooked] = useState(false);
  const turnRef = useRef<((way: -1 | 1) => void) | null>(null);
  const [rackOffset, setRackOffset] = useState(0);
  /** The product or exhibit whose panel is open. */
  const [openId, setOpenId] = useState<string | null>(null);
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
      setPlaying(!motion.matches);
      setSupport(hasWebGL() ? "yes" : "no");
    });
    return () => { live = false; };
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const pick = useCallback((id: string) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setOpenId(id);
  }, []);
  const close = useCallback(() => {
    setOpenId(null);
    openerRef.current?.focus?.();
  }, []);
  const walk = useCallback((spot: [number, number]) => setVisit({ stop: null, spot }), []);
  const turn = (way: -1 | 1) => {
    setLooked(true);
    turnRef.current?.(way);
  };
  const toggleScreen = useCallback(() => setPlaying((p) => !p), []);

  useEffect(() => {
    if (!openId) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId, close]);

  const product = openId ? getStoreProduct(openId) : undefined;
  const exhibit = openId ? getExhibit(openId) : undefined;
  const here = visit.stop === null ? null : STORE_STOPS[visit.stop].id;
  const onRack = rackProductAt(rackOffset);
  const onShow = here ? productsAt(here) : [];

  return (
    <section aria-label="Walk around the Talkin Flag store" className="relative h-[100svh] min-h-[560px] overflow-hidden bg-[#0e0f13]">
      {support === "yes" && (
        <div className={cn("absolute inset-0 transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")} onPointerDown={() => setLooked(true)}>
          <StoreScene
            visit={visit} onWalk={walk} turnRef={turnRef} instant={reducedMotion} onReady={onReady}
            rackOffset={rackOffset} onSlide={setRackOffset}
            productId={product ? product.id : null} onPick={pick} onShow={pick}
            playing={playing} onToggleScreen={toggleScreen}
          />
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

      {!product && (
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 to-transparent px-4 pb-10 pt-20 md:pt-24">
          <div className="mx-auto flex max-w-7xl items-start justify-between gap-4 sm:px-2 lg:px-4">
            <div className={cn((looked || visit.stop !== 0) && "sr-only")}>
              <h1 className="font-display text-2xl uppercase leading-tight tracking-widest text-brand-white md:text-4xl">The Store</h1>
              <p className="mt-1 text-xs text-brand-white/85 md:text-sm">Coming soon. Come in and look around.</p>
            </div>
            <a href="#products" className={cn(control, "ml-auto flex shrink-0 items-center px-3")}>View as list</a>
          </div>
        </div>
      )}

      {ready && !product && !exhibit && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pb-5 pt-14">
          <div className="mx-auto max-w-6xl space-y-3">
            {here === "rack" ? (
              <div className="flex items-stretch justify-center gap-1.5">
                <button type="button" onClick={() => setRackOffset((o) => o - 1)} aria-label="Previous item" className={cn(control, "flex w-12 items-center justify-center")}><ChevronLeft size={22} /></button>
                <button type="button" onClick={() => pick(onRack.id)} className={cn(control, "min-w-0 flex-1 px-3 py-2 sm:max-w-sm")}>
                  <span aria-live="polite" className="block font-display uppercase tracking-wide">{onRack.name}</span>
                  <span className="block text-xs text-brand-yellow">See details</span>
                </button>
                <button type="button" onClick={() => setRackOffset((o) => o + 1)} aria-label="Next item" className={cn(control, "flex w-12 items-center justify-center")}><ChevronRight size={22} /></button>
              </div>
            ) : onShow.length > 0 ? (
              <ul className="flex flex-wrap justify-center gap-1.5" aria-label="On display here">
                {onShow.map((p) => (
                  <li key={p.id}><button type="button" onClick={() => pick(p.id)} className={cn(control, "px-2.5 sm:px-4")}>{p.short ?? p.name}</button></li>
                ))}
              </ul>
            ) : here === "screen" ? (
              <div className="flex justify-center">
                <button type="button" onClick={toggleScreen} className={cn(control, "flex items-center gap-2 px-4")}>
                  {playing ? <Pause size={16} /> : <Play size={16} />}{playing ? "Pause video" : "Play video"}
                </button>
              </div>
            ) : here === "trophies" || here === "sponsors" ? (
              <ul className="flex justify-center gap-1.5" aria-label="On this wall">
                {EXHIBITS.filter((e) => e.kind === (here === "sponsors" ? "sponsor" : "artifact")).map((e) => (
                  <li key={e.id}><button type="button" onClick={() => pick(e.id)} className={cn(control, "px-2.5 sm:px-4")}>{e.short}</button></li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center justify-center gap-3">
                <button type="button" onClick={() => turn(-1)} aria-label="Turn left" className={cn(control, "flex w-11 shrink-0 items-center justify-center")}><RotateCcw size={18} /></button>
                <p className="text-center text-xs text-brand-white/90 md:text-sm">Drag to look all the way around. Tap the floor to walk, or an item to see it.</p>
                <button type="button" onClick={() => turn(1)} aria-label="Turn right" className={cn(control, "flex w-11 shrink-0 items-center justify-center")}><RotateCw size={18} /></button>
              </div>
            )}
            <nav aria-label="Areas of the store">
              <ul className="grid grid-cols-5 gap-1.5 lg:grid-cols-10">
                {STORE_STOPS.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setVisit({ stop: i })}
                      aria-current={i === visit.stop ? "true" : undefined}
                      className={cn(
                        "pointer-events-auto h-full min-h-11 w-full border px-0.5 text-xs leading-tight transition-colors sm:text-sm",
                        i === visit.stop ? "border-brand-yellow bg-brand-yellow font-semibold text-brand-black" : "border-brand-white/25 bg-[#0b1b3f]/90 text-brand-white hover:border-brand-yellow",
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

      {exhibit && (
        <div role="dialog" aria-modal="false" aria-labelledby="store-exhibit-name" className="absolute inset-x-0 bottom-0 z-10 border-t-2 border-brand-yellow bg-[#0b1b3f] px-5 pb-6 pt-5 md:inset-x-auto md:bottom-6 md:right-6 md:w-[380px] md:border-2 md:px-6">
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-brand-white hover:text-brand-yellow">
            <X size={22} />
          </button>
          <p className="text-sm font-semibold text-brand-yellow">{exhibit.kind === "sponsor" ? "Sponsor space" : "Sample display"}</p>
          <h2 id="store-exhibit-name" className="mt-1 pr-12 font-display text-2xl uppercase leading-snug text-brand-white">{exhibit.name}</h2>
          <p className="mt-2 text-sm text-brand-white/85">{exhibit.blurb}</p>
          {exhibit.kind === "sponsor" && (
            <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center bg-brand-yellow px-5 font-display uppercase tracking-widest text-brand-black">Ask about sponsoring</Link>
          )}
        </div>
      )}

      {/* FloatingProduct leaves room for this panel, so keep its size in step with the constants there. */}
      {product && (
        <div role="dialog" aria-modal="false" aria-labelledby="store-product-name" className="absolute inset-x-0 bottom-0 z-10 h-[54%] border-t-2 border-brand-yellow bg-[#0b1b3f] md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[420px] md:border-l-2 md:border-t-0">
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center bg-[#0b1b3f] text-brand-white hover:text-brand-yellow md:right-4 md:top-24">
            <X size={22} />
          </button>
          <div className="h-full overflow-y-auto overscroll-contain px-5 pb-6 pt-5 md:px-8 md:pt-28">
            <h2 id="store-product-name" className="pr-12 font-display text-2xl uppercase leading-snug text-brand-white md:text-3xl">{product.name}</h2>
            <p className="mt-1 text-sm font-semibold text-brand-yellow">Coming soon{product.rarity && <span className="ml-2 inline-block bg-brand-yellow px-2 py-0.5 text-xs font-bold uppercase text-brand-black">{product.rarity}</span>}</p>
            <p className="mt-2 text-sm text-brand-white/85">{product.blurb}</p>
            <ProductDetails product={product} className="mt-4" />
            <p className="mb-5 mt-2 text-xs text-brand-white/65">Details may change before the store opens.</p>
            <NotifyForm />
          </div>
        </div>
      )}
    </section>
  );
}
