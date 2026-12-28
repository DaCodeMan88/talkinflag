import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  RACK_PRODUCTS, RACK_SLOTS, RACK_SPACING, STORE_PRODUCTS, STORE_STOPS,
  fovForAspect, getStoreProduct, rackProductAt, rackSlotX, toListProducts,
} from "./products";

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
