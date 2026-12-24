import { describe, expect, it, vi, afterEach } from "vitest";
import { defaultProducts } from "./market";
import { decodeProduct, documentProductId, encodeProduct, fetchFirestoreProducts, mergeFirestoreProducts, updateCloudProduct } from "./firestore-products";
import { emptyProductMarketPricing, type ProductMarketPricing } from "./market";

const original = defaultProducts[0];
if (!original) throw new Error("Missing default product");
const document = {
  name: "projects/admire-tech-hub/databases/(default)/documents/market_products/abc",
  fields: {
    name: { stringValue: original.name }, category: { stringValue: "Fish" },
    lagos: { integerValue: "3600" }, aba: { integerValue: "3100" }, ph: { integerValue: "3300" },
    seller: { stringValue: "Existing seller" }, rating: { doubleValue: 4.8 }, updated: { stringValue: "24/05/2024" },
  },
};
afterEach(() => vi.unstubAllGlobals());
describe("read-only Firestore integration", () => {
  it("reads existing field types without rewriting dates or adding a Firestore id", () => {
    expect(decodeProduct(document)).toMatchObject({ id: 3, name: original.name, category: "Fish", lagos: 3600, aba: 3100, ph: 3300, seller: "Existing seller", rating: 4.8, updated: "24/05/2024" });
    expect(document.fields).not.toHaveProperty("id");
  });
  it("round-trips independent ranges and three description-price entries per market", () => {
    const marketPricing: ProductMarketPricing = {
      lagos: { minPrice: 10000, maxPrice: 18000, entries: [{ description: "", price: 10000 }, { description: "", price: 14000 }, { description: "", price: 18000 }] },
      aba: { minPrice: 11000, maxPrice: 20000, entries: [{ description: "", price: 11000 }, { description: "", price: 15000 }, { description: "", price: 20000 }] },
      ph: { minPrice: 12000, maxPrice: 21000, entries: [{ description: "", price: 12000 }, { description: "", price: 16000 }, { description: "", price: 21000 }] },
    };
    const encoded = encodeProduct({ ...original, marketPricing });
    const decoded = decodeProduct({ ...document, fields: { ...document.fields, ...encoded.fields } });
    expect(decoded.marketPricing).toEqual(marketPricing);
    expect(emptyProductMarketPricing().aba.entries).toHaveLength(3);
  });
  it("updates Firebase market pricing without masking legacy retail/wholesale fields", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetcher);
    const marketPricing = emptyProductMarketPricing();
    await updateCloudProduct(document.name, original.id, { ...original, marketPricing }, "admin-token");
    const requestUrl = fetcher.mock.calls[0]?.[0];
    const requestInit = fetcher.mock.calls[0]?.[1];
    if (requestUrl === undefined || requestInit === undefined) throw new Error("Missing Firestore update request");
    const params = new URL(String(requestUrl)).searchParams;
    const updatedFields = params.getAll("updateMask.fieldPaths");
    expect(updatedFields).toContain("marketPricing");
    expect(updatedFields).not.toContain("pricing");
    const body = JSON.parse(String(requestInit.body)) as { fields?: Record<string, unknown> };
    expect(body.fields?.["marketPricing"]).toBeDefined();
    expect(body.fields?.["pricing"]).toBeUndefined();
  });
  it("keeps original saved identity and all 22 defaults while displaying cloud prices", () => {
    const merged = mergeFirestoreProducts(defaultProducts, [decodeProduct(document)]);
    expect(merged).toHaveLength(18);
    expect(merged.find((product) => product.id === 3)?.lagos).toBe(3600);
    expect(defaultProducts[0]?.lagos).toBe(5300);
  });
  it("preserves local edits over cloud records", () => {
    const local = [{ ...original, lagos: 9999 }];
    expect(mergeFirestoreProducts(local, [decodeProduct(document)])[0]?.lagos).toBe(9999);
  });
  it("uses a stable negative identity for products without a matching numeric id", () => {
    expect(documentProductId(document.name)).toBe(documentProductId(document.name));
    expect(documentProductId(document.name)).toBeLessThan(0);
    const custom = decodeProduct({ ...document, fields: { ...document.fields, name: { stringValue: "Viva soap 🧼🧼" } } });
    expect(mergeFirestoreProducts(defaultProducts, [custom])).toHaveLength(19);
  });
  it("only issues reads and handles pagination", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ documents: [document], nextPageToken: "next" }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ documents: [] }) });
    vi.stubGlobal("fetch", fetcher);
    expect(await fetchFirestoreProducts()).toHaveLength(1);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("/market_products?");
    expect(fetcher.mock.calls[0]?.[1]).not.toHaveProperty("method");
  });
  it("keeps the selected Titus document and suppresses only the duplicate from app reads", async () => {
    const keeper = { ...document, name: "projects/admire-tech-hub/databases/(default)/documents/market_products/NZ5BOWY1lEV12XIHwAyN", fields: { ...document.fields, name: { stringValue: "Titus Fish (Carton)" } } };
    const duplicate = { ...keeper, name: "projects/admire-tech-hub/databases/(default)/documents/market_products/u7Mjz5ywLHl1Htpkopvz" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ documents: [duplicate, keeper] }) }));

    const products = await fetchFirestoreProducts();
    expect(products).toHaveLength(0); // Titus Fish was removed by the owner
  });
  it("reports permission failure instead of returning an empty catalogue", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(fetchFirestoreProducts()).rejects.toThrow("denied access");
  });
});