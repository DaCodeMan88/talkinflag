"use client";
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { REEL } from "@/lib/store/exhibits";
import { STORE_PRODUCTS } from "@/lib/store/products";
import { blobTexture, clothTexture, cornerTexture, foldTexture, jerseyTexture, oakTexture, plainTexture, plasterTexture, plusTexture, puffedGeometry, rugTexture, sponsorTexture, textTexture, washTexture } from "./textures";

const PICTURES = ["logo-wide", "host-left", "host-right", "action-run", "field-smile", "hosts-together"].map((n) => `/store/${n}.webp`).concat(REEL.poster);
const FILES = [...PICTURES, ...STORE_PRODUCTS.map((p) => p.image)];
const YELLOW = "#FDDD58";
/** Cloth colors for the backs of clothes and for folded piles. */
export const CLOTH = { navy: "#1a2147", white: "#f1f0ec", blue: "#1b5cb4" };

class PictureLoader extends THREE.TextureLoader {
  load(...args: Parameters<THREE.TextureLoader["load"]>) {
    const t = super.load(...args);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
}

function buildAssets(files: THREE.Texture[]) {
  const [logoWide, tikaPoster, ambraPoster, ambraRun, tikaField, together, reelPoster] = files;
  const products = Object.fromEntries(
    STORE_PRODUCTS.map((p, i) => {
      const picture = files[PICTURES.length + i].image as HTMLImageElement;
      const depth = { rack: 0.05, mystery: 0.05, beanies: p.width * 0.28, counter: 0.006 }[p.area];
      const hangs = p.area === "rack" || p.area === "mystery";
      return [p.id, {
        map: p.cloth === "navy" ? clothTexture(picture) : files[PICTURES.length + i],
        cloth: p.cloth,
        // Chest prints are on the front only. All-over designs and flags show on both sides.
        reverse: p.cloth || p.backColor ? plainTexture(picture, p.backColor ?? CLOTH[p.cloth!]) : files[PICTURES.length + i],
        ...puffedGeometry(picture, p.width, depth, hangs),
        lite: puffedGeometry(picture, p.width, depth, hangs, 30),
      }];
    }),
  );
  const navyTee = files[PICTURES.length + STORE_PRODUCTS.findIndex((p) => p.id === "logo-tee")].image as HTMLImageElement;
  const plate = (name: string, number: string) => textTexture([{ text: `${name}  ${number}`, color: YELLOW }], 1024, 170, 104, "#0a0b10");
  return {
    logoWide, tikaPoster, ambraPoster, ambraRun, tikaField, together, reelPoster, products,
    folds: Object.fromEntries(["logo-tee", "white-tee", "italia-tee"].map((id) => [id, foldTexture(products[id].map.image as HTMLCanvasElement)])),
    floor: oakTexture("floor"),
    oak: oakTexture("board"),
    rug: rugTexture(logoWide.image as HTMLImageElement),
    plaster: plasterTexture(),
    corner: cornerTexture(),
    wash: washTexture(),
    slogan: textTexture(
      [{ text: "FLAG", color: "#fff" }, { text: "FOOTBALL.", color: "#fff" }, { text: "BIGGER", color: YELLOW }, { text: "THAN A", color: YELLOW }, { text: "GAME.", color: YELLOW }],
      512, 860, 122, "#0b1b3f",
    ),
    ambraPlate: plate("AMBRA", "#12"),
    tikaPlate: plate("TIKA", "#16"),
    togetherPlate: plate("AMBRA", "& TIKA"),
    sponsorPanel: sponsorTexture(560, 330, ["YOUR LOGO"], 92, false),
    sponsorBanner: sponsorTexture(512, 940, ["YOUR", "LOGO", "HERE"], 150, true),
    sponsorSign: textTexture([{ text: "OUR SPONSORS", color: "#0b1b3f" }], 1024, 150, 118),
    trophySign: textTexture([{ text: "THE TROPHY CASE", color: "#ffffff" }], 1024, 150, 112),
    jersey12: jerseyTexture(navyTee, "AMBRA", "12"),
    jersey16: jerseyTexture(navyTee, "TIKA", "16"),
    bestSign: textTexture([{ text: "BEST SELLERS", color: YELLOW }], 1024, 260, 170, "#0b1b3f"),
    mysterySign: textTexture([{ text: "MYSTERY", color: YELLOW }, { text: "& CLEARANCE", color: "#ffffff" }], 1024, 460, 170, "#0b1b3f"),
    tags: {
      "1 of 1": textTexture([{ text: "1 OF 1", color: "#0b1b3f" }], 256, 160, 86, YELLOW),
      "Limited set": textTexture([{ text: "LIMITED", color: "#0b1b3f" }], 256, 160, 70, "#ffffff"),
    },
    glow: blobTexture("255,214,140"),
    shadow: blobTexture("0,0,0"),
    plus: plusTexture(),
  };
}

type StoreAssets = ReturnType<typeof buildAssets>;
const Ctx = createContext<StoreAssets | null>(null);

export function useStoreAssets() {
  const a = useContext(Ctx);
  if (!a) throw new Error("useStoreAssets must be used inside StoreAssetsProvider");
  return a;
}

export function StoreAssetsProvider({ onReady, children }: { onReady: () => void; children: ReactNode }) {
  const files = useLoader(PictureLoader, FILES);
  const assets = useMemo(() => buildAssets(files), [files]);
  useEffect(() => onReady(), [onReady]);
  return <Ctx.Provider value={assets}>{children}</Ctx.Provider>;
}
