import { describe, expect, it } from "vitest";
import {
  contactLinks,
  defaultProducts,
  deleteProductById,
  emptyProductMarketPricing,
  filterProducts,
  internationalDigits,
  isValidPhone,
  lowestPrice,
  marketPricingFor,
  MARKETS,
  priceSummary,
  readStored,
  refreshMarketDates,
  saveProduct,
  toggleFavoriteId,
  whatsappMessage,
} from "./market";

const catfish = defaultProducts[0];
if (!catfish) throw new Error("Missing default catfish product");

describe("market logic", () => {
  it("keeps 18 default products after the owner's removals", () => {
    expect(defaultProducts).toHaveLength(18);
    expect(defaultProducts.some((p) => /catfish|titus|tilapia|stock fish/i.test(p.name))).toBe(false);
  });

  it("refreshes old market dates to 17 October 2026 without changing other data", () => {
    const stored = { ...catfish, name: "Custom Catfish", lagos: 4321, updated: "24/05/2024" };
    expect(refreshMarketDates([stored])).toEqual([{ ...stored, updated: "17/10/2026" }]);
  });

  it("retains updates recorded after the requested date refresh", () => {
    const later = { ...catfish, updated: "18/10/2026" };
    expect(refreshMarketDates([later])).toEqual([later]);
  });

  it("lowest price is the minimum of the three cities", () => {
    expect(lowestPrice(catfish)).toBe(5300);
    expect(priceSummary(catfish).cheapest).toEqual(["Lagos"]);
    expect(priceSummary(catfish).savings).toBe(700);
  });

  it("search and category combine", () => {
    const r = filterProducts(defaultProducts, { search: "rice", category: "Grains", favoritesOnly: false, favorites: [] });
    expect(r.map((p) => p.id)).toEqual([10, 11, 12]);
    expect(filterProducts(defaultProducts, { search: "rice", category: "Fish", favoritesOnly: false, favorites: [] })).toHaveLength(0);
  });

  it("saved-only shows favourites", () => {
    const r = filterProducts(defaultProducts, { search: "", category: "All", favoritesOnly: true, favorites: [3, 7] });
    expect(r.map((p) => p.id)).toEqual([3, 7]);
  });

  it("toggling a favourite adds then removes", () => {
    expect(toggleFavoriteId([], 5)).toEqual([5]);
    expect(toggleFavoriteId([5], 5)).toEqual([]);
  });

  it("deleting a product also removes it from favourites", () => {
    const r = deleteProductById(defaultProducts, [3, 7], 3);
    expect(r.products).toHaveLength(17);
    expect(r.favorites).toEqual([7]);
  });

  it("gives every product three markets with exactly three blank description entries", () => {
    const empty = emptyProductMarketPricing();
    expect(Object.keys(empty)).toEqual(["lagos", "aba", "ph"]);
    for (const product of defaultProducts) {
      const pricing = marketPricingFor(product);
      expect(MARKETS.map(({ key }) => pricing[key].entries)).toHaveLength(3);
      for (const { key } of MARKETS) {
        expect(pricing[key].entries).toEqual([
          { description: "" },
          { description: "" },
          { description: "" },
        ]);
      }
    }
  });

  it("add puts product first; edit keeps id", () => {
    const input = { name: "Yam", category: "Other", lagos: 1, aba: 2, ph: 3, seller: "X", rating: 4 };
    const added = saveProduct(defaultProducts, input, null);
    expect(added).toHaveLength(19);
    expect(added[0]?.name).toBe("Yam");
    const edited = saveProduct(defaultProducts, input, 3);
    expect(edited.find((p) => p.id === 3)?.name).toBe("Yam");
    expect(edited).toHaveLength(18);
  });

  it("stored data is used; corrupt data falls back without throwing", () => {
    expect(readStored("[1]", [])).toEqual([1]);
    expect(readStored(null, [9])).toEqual([9]);
    expect(readStored("{bad", [9])).toEqual([9]);
  });

  it("optional seller phones: blank allowed, bad formats rejected, links use Nigeria's 234 code", () => {
    expect(isValidPhone("")).toBe(true);
    expect(isValidPhone("   ")).toBe(true);
    expect(isValidPhone("0901 750 9043")).toBe(true);
    expect(isValidPhone("+2349017509043")).toBe(true);
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("abc")).toBe(false);
    expect(isValidPhone("09017509043extra999999999")).toBe(false);

    const contactable = { ...catfish, sellerPhone: "0901 750 9043", whatsapp: "09017509043" };
    const links = contactLinks(contactable, "Catfish (1kg)");
    expect(links.tel).toBe("tel:+2349017509043");
    expect(links.whatsapp).toContain("https://wa.me/2349017509043");
    expect(links.whatsapp).toContain(encodeURIComponent(whatsappMessage("Catfish (1kg)")));

    const callOnly = contactLinks({ ...catfish, sellerPhone: "0901 750 9043" }, "Catfish (1kg)");
    expect(callOnly.tel).toBe("tel:+2349017509043");
    expect(callOnly.whatsapp).toBe("");
    expect(callOnly.hasContact).toBe(true);

    expect(contactLinks(catfish, "Catfish (1kg)")).toEqual({ tel: "", whatsapp: "", hasContact: false });
  });
});

import { priceTrend as _pt, withHistory as _wh, priceSummary as _ps, isRemovedProduct as _rm } from "./market";
describe("owner price rules", () => {
  it("trend needs two snapshots and reports % change", () => {
    expect(_pt([{ date: "01/12/2026", lagos: 2000, aba: 0, ph: 0 }])).toBeNull();
    const t = _pt([{ date: "01/12/2026", lagos: 2000, aba: 0, ph: 0 }, { date: "03/12/2026", lagos: 1940, aba: 0, ph: 0 }]);
    expect(t?.pct).toBe(-3);
    expect(t?.direction).toBe("down");
  });
  it("records a dated snapshot only when prices change", () => {
    const base = { name: "x", category: "Fish", seller: "s", rating: 4, lagos: 1, aba: 0, ph: 0, updated: "06/12/2026" };
    const h = _wh(undefined, base);
    expect(_wh({ id: 1, ...base, history: h }, { ...base, updated: "07/12/2026" })).toHaveLength(1);
    expect(_wh({ id: 1, ...base, history: h }, { ...base, lagos: 2, updated: "07/12/2026" })).toHaveLength(2);
  });
  it("records changes to market ranges and entry prices in product history", () => {
    const base = { name: "Chicken (Full Live)", category: "Meat", seller: "s", rating: 4, lagos: 0, aba: 0, ph: 0, updated: "08/12/2026" };
    const firstPricing = emptyProductMarketPricing();
    const first = { ...base, marketPricing: firstPricing };
    const history = _wh(undefined, first);
    const changedPricing: typeof firstPricing = {
      ...firstPricing,
      aba: {
        ...firstPricing.aba,
        minPrice: 11000,
        maxPrice: 20000,
        entries: [{ description: "", price: 11000 }, { description: "" }, { description: "" }],
      },
    };
    const next = { ...first, marketPricing: changedPricing, updated: "09/12/2026" };
    expect(_wh({ id: 6, ...first, history }, next)).toHaveLength(2);
    expect(_wh({ id: 6, ...first, history }, next)[1]?.marketPricing?.aba.minPrice).toBe(11000);
  });
  it("pending prices are ignored when finding the cheapest", () => {
    expect(_ps({ lagos: 5300, aba: 6000, ph: 0 }).cheapest).toEqual(["Lagos"]);
    expect(_ps({ lagos: 8000, aba: 0, ph: 0 }).cheapest).toEqual([]);
  });
  it("removed products are hidden", () => {
    expect(_rm("Titus Fish (Carton)")).toBe(true);
    expect(_rm("Croaker Fish (1kg)")).toBe(false);
  });
});
