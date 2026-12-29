import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  BEST_SELLER_IDS, RACK_PRODUCTS, RACK_SLOTS, RACK_SPACING, STORE_PRODUCTS, STORE_STOPS,
  fovForAspect, getStoreProduct, productsAt, rackProductAt, rackSlotX, shortestTurn, toListProducts, walkSpot,
} from "./products";
import { EXHIBITS, REEL, getExhibit } from "./exhibits";

/** Reads the canvas size from a WebP file with transparency. */
function webpSize(file: string): [number, number] {
  const b = readFileSync(file);
  expect(b.toString("latin1", 12, 16)).toBe("VP8X");
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

describe("store products", () => {
  it("have unique ids and can be looked up", () => {
    expect(new Set(STORE_PRODUCTS.map((p) => p.id)).size).toBe(STORE_PRODUCTS.length);
    for (const p of STORE_PRODUCTS) expect(getStoreProduct(p.id)).toBe(p);
    expect(getStoreProduct("nope")).toBeUndefined();
  });
  it("have a picture file and no blank details", () => {
    for (const p of STORE_PRODUCTS) {
      expect(existsSync(join(process.cwd(), "public", p.image))).toBe(true);
      expect(p.details.length).toBeGreaterThan(0);
      for (const d of p.details) expect(d.value.trim()).not.toBe("");
    }
  });
  it("all hang or sit somewhere the shopper can walk to", () => {
    const stops = STORE_STOPS.map((s) => s.id);
    for (const p of STORE_PRODUCTS) expect(stops).toContain(p.area);
  });
  it("can all be reached with the buttons, not only by tapping the 3D shop", () => {
    const offered = STORE_STOPS.flatMap((s) => (s.id === "rack" ? RACK_PRODUCTS : productsAt(s.id)));
    for (const p of STORE_PRODUCTS) expect(offered).toContain(p);
    expect(productsAt("bestsellers")).toHaveLength(BEST_SELLER_IDS.length);
    expect(productsAt("bestsellers").every(Boolean)).toBe(true);
    expect(productsAt("hosts")).toEqual([]);
  });
  it("say how rare they are on the mystery rack, and nowhere else", () => {
    for (const p of STORE_PRODUCTS) expect(Boolean(p.rarity)).toBe(p.area === "mystery");
  });
  it("list the real size of each picture", () => {
    for (const p of STORE_PRODUCTS) expect(webpSize(join(process.cwd(), "public", p.image))).toEqual(p.size);
  });
});

describe("arriving in the store", () => {
  it("starts inside the room, facing the clothing rack", () => {
    const [first] = STORE_STOPS;
    expect(first.id).toBe("shop");
    expect(first.position[2]).toBeLessThan(5.6);
    expect(first.target[2]).toBeLessThan(first.position[2]);
  });
});

describe("sliding rack", () => {
  it("puts the current product in the middle and wraps both ways", () => {
    for (const offset of [0, 1, 3, 4, 9, -1, -6]) {
      const middle = Array.from({ length: RACK_SLOTS }, (_, i) => i).find((i) => Math.abs(rackSlotX(i, offset)) < 1e-9)!;
      expect(RACK_PRODUCTS[middle % RACK_PRODUCTS.length]).toBe(rackProductAt(offset));
    }
  });
  it("keeps every slot evenly spaced within one loop", () => {
    const xs = Array.from({ length: RACK_SLOTS }, (_, i) => rackSlotX(i, 2.3)).sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1]).toBeCloseTo(RACK_SPACING);
  });
});

describe("walking around", () => {
  it("goes where you tap when the floor is clear", () => {
    expect(walkSpot(0, 1)).toEqual([0, 1]);
  });
  it("keeps you inside the walls and out of the counters and racks", () => {
    expect(walkSpot(99, -99)).toEqual([3.6, -3.2]);
    for (let x = -5; x <= 5; x += 0.25) for (let z = -5.5; z <= 7.5; z += 0.25) {
      const spot = walkSpot(x, z);
      expect(walkSpot(...spot)).toEqual(spot);
      expect(Math.abs(spot[0]) > 1.1 && Math.abs(spot[0]) < 3.4 && spot[1] > 0 && spot[1] < 2.4).toBe(false);
      expect(Math.abs(spot[0]) > 1.35 && Math.abs(spot[0]) < 3.4 && spot[1] > -3.6 && spot[1] < -1.65).toBe(false);
    }
  });
  it("every stop is somewhere you could also walk to", () => {
    for (const { position: [x, , z] } of STORE_STOPS) expect(walkSpot(x, z)).toEqual([x, z]);
  });
  it("turns the short way round", () => {
    expect(shortestTurn(3, -3)).toBeCloseTo(-3 + Math.PI * 2);
    expect(shortestTurn(-3, 3)).toBeCloseTo(3 - Math.PI * 2);
    expect(shortestTurn(12 * Math.PI, 0.5)).toBeCloseTo(12 * Math.PI + 0.5);
  });
});

describe("exhibits", () => {
  it("have unique ids that do not clash with products", () => {
    const ids = [...EXHIBITS, ...STORE_PRODUCTS].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getExhibit("trophy")?.kind).toBe("artifact");
    expect(getExhibit("nope")).toBeUndefined();
  });
  it("have the files the big screen needs", () => {
    for (const f of Object.values(REEL)) expect(existsSync(join(process.cwd(), "public", f))).toBe(true);
  });
});

describe("fovForAspect", () => {
  it("widens on portrait phones and stays in range", () => {
    expect(fovForAspect(390 / 844)).toBe(74);
    expect(fovForAspect(16 / 9)).toBe(48);
    expect(fovForAspect(1)).toBeCloseTo(62);
    expect(fovForAspect(0)).toBeLessThanOrEqual(74);
  });
});

describe("toListProducts", () => {
  it("falls back to the store products with no price", () => {
    const list = toListProducts([]);
    expect(list).toHaveLength(STORE_PRODUCTS.length);
    expect(list.every((p) => p.price === null && p.product && p.image)).toBe(true);
  });
  it("uses Printful products when there are any", () => {
    expect(
      toListProducts([{ id: 7, name: "Real Tee", thumbnail_url: "https://files.cdn.printful.com/a.png", variants: [{ id: 1, name: "S", retail_price: "28.00", currency: "USD" }] }]),
    ).toEqual([{ id: "7", name: "Real Tee", image: "https://files.cdn.printful.com/a.png", price: "$28.00", product: null }]);
  });
  it("copes with Printful's list call, where variants is a count", () => {
    const [p] = toListProducts([{ id: 8, name: "Cap", thumbnail_url: "", variants: 5 as unknown as undefined }]);
    expect(p).toMatchObject({ image: null, price: null });
  });
});
