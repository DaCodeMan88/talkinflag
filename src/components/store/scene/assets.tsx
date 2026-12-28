"use client";
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { STORE_COLORS, type StoreColor } from "@/lib/store/products";
import { blobTexture, floorTexture, garmentTexture, plusTexture, screenTexture, textTexture } from "./textures";

const FILES = ["logo-wide", "logo-stacked", "host-left", "host-right", "action-run", "field-smile", "hosts-together"].map((n) => `/store/${n}.webp`);

class PictureLoader extends THREE.TextureLoader {
  load(...args: Parameters<THREE.TextureLoader["load"]>) {
    const t = super.load(...args);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
}

function buildAssets([logoWide, logoStacked, hostLeft, hostRight, actionRun, fieldSmile, hostsTogether]: THREE.Texture[]) {
  const stacked = logoStacked.image as HTMLImageElement;
  const wide = logoWide.image as HTMLImageElement;
  const paint = (kind: "tee" | "hoodie"): Record<StoreColor, THREE.Texture> => {
    const one = (c: StoreColor) => garmentTexture(kind, STORE_COLORS[c].hex, stacked);
    return { black: one("black"), navy: one("navy"), yellow: one("yellow"), white: one("white") };
  };
  const heading = (text: string) => textTexture([{ text, color: "#FDDD58" }], 1024, 205, 130, "#0b1b3f");
  const concrete = floorTexture("concrete");
  concrete.repeat.set(16, 16);
  const carpet = floorTexture("carpet");
  carpet.repeat.set(3, 8);
  return {
    logoWide, logoStacked, hostLeft, hostRight, actionRun, fieldSmile, hostsTogether, concrete, carpet,
    garments: { tee: paint("tee"), hoodie: paint("hoodie") },
    screen: screenTexture(wide),
    slogan: textTexture(
      [{ text: "FLAG", color: "#fff" }, { text: "FOOTBALL.", color: "#fff" }, { text: "BIGGER", color: "#FDDD58" }, { text: "THAN A", color: "#FDDD58" }, { text: "GAME.", color: "#FDDD58" }],
      512, 860, 122, "#0b1b3f",
    ),
    teesTitle: heading("TEES"),
    hoodiesTitle: heading("HOODIES"),
    capsTitle: heading("CAPS"),
    glow: blobTexture("253,221,88"),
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
  const pictures = useLoader(PictureLoader, FILES);
  const assets = useMemo(() => buildAssets(pictures), [pictures]);
  useEffect(() => onReady(), [onReady]);
  return <Ctx.Provider value={assets}>{children}</Ctx.Provider>;
}
