import { describe, expect, it } from "vitest";
import { SAMPLE_PRODUCTS, STORE_STOPS, fovForAspect, getSampleProduct, toListProducts } from "./products";

describe("sample products", () => {
  it("have unique ids and can be looked up", () => {
    expect(new Set(SAMPLE_PRODUCTS.map((p) => p.id)).size).toBe(SAMPLE_PRODUCTS.length);
    for (const p of SAMPLE_PRODUCTS) expect(getSampleProduct(p.id)).toBe(p);
    expect(getSampleProduct("nope")).toBeUndefined();
  });
  it("every category has a stop in the shop", () => {
    const stops = new Set(STORE_STOPS.map((s) => s.category));
    for (const p of SAMPLE_PRODUCTS) expect(stops.has(p.category)).toBe(true);
  });
});

describe("fovForAspect", () => {
  it("widens on portrait phones and stays in range", () => {
    expect(fovForAspect(390 / 844)).toBe(78);
    expect(fovForAspect(16 / 9)).toBe(50);
    expect(fovForAspect(1)).toBeCloseTo(62);
    expect(fovForAspect(0)).toBeLessThanOrEqual(78);
  });
});

describe("toListProducts", () => {
  it("falls back to samples with no price", () => {
    const list = toListProducts([]);
    expect(list).toHaveLength(SAMPLE_PRODUCTS.length);
    expect(list.every((p) => p.price === null && p.sample)).toBe(true);
  });
  it("uses real products when there are any", () => {
    expect(
      toListProducts([{ id: 7, name: "Real Tee", thumbnail_url: "https://files.cdn.printful.com/a.png", variants: [{ id: 1, name: "S", retail_price: "28.00", currency: "USD" }] }]),
    ).toEqual([{ id: "7", name: "Real Tee", image: "https://files.cdn.printful.com/a.png", price: "$28.00", sample: null }]);
  });
  it("copes with Printful's list call, where variants is a count", () => {
    const [p] = toListProducts([{ id: 8, name: "Cap", thumbnail_url: "", variants: 5 as unknown as undefined }]);
    expect(p).toMatchObject({ image: null, price: null });
  });
});
