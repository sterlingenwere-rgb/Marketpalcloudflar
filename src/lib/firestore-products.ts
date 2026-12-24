import { MARKETS, defaultProducts, isRemovedProduct, type LegacyMarketPricing, type LegacyProductPricing, type MarketPriceDetails, type MarketPriceEntry, type MarketPriceEntries, type PricePoint, type Product, type ProductMarketPricing, type ProductVariant } from "./market";

export const FIRESTORE_COLLECTION = "market_products";
const endpoint = `https://firestore.googleapis.com/v1/projects/admire-tech-hub/databases/(default)/documents/${FIRESTORE_COLLECTION}`;
/** Suppress the owner-selected duplicate from public reads without deleting it. */
const IGNORED_FIRESTORE_DOCUMENT_IDS = new Set(["u7Mjz5ywLHl1Htpkopvz"]);

type Field = { stringValue?: string; integerValue?: string; doubleValue?: number; mapValue?: { fields: Record<string, Field> }; arrayValue?: { values?: Field[] } };
type Document = { name: string; fields: Record<string, Field> };

/** Stable browser-only identity; never adds an id field to Firestore. */
export function documentProductId(path: string) {
  let hash = 0;
  for (const char of path) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return -(Math.abs(hash) + 1);
}

export function decodeProduct(document: Document): Product {
  const fields = document.fields;
  const text = (key: string) => {
    const value = fields[key]?.stringValue;
    if (typeof value !== "string") throw new Error("A Firebase product has missing or invalid fields.");
    return value;
  };
  const number = (key: string) => {
    const field = fields[key];
    const value = field?.integerValue !== undefined ? Number(field.integerValue) : field?.doubleValue;
    if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("A Firebase product has missing or invalid prices or rating.");
    return value;
  };
  const optionalText = (key: string) => {
    const value = fields[key]?.stringValue;
    return typeof value === "string" && value.trim() ? value : undefined;
  };
  const name = text("name");
  const original = defaultProducts.find((product) => product.name === name || (product.id === 21 && name.startsWith("Indomie")));
  return {
    id: original?.id ?? documentProductId(document.name), name,
    category: text("category"), lagos: number("lagos"), aba: number("aba"), ph: number("ph"),
    seller: text("seller"), rating: number("rating"), updated: text("updated"),
    sellerPhone: optionalText("sellerPhone"), whatsapp: optionalText("whatsapp"),
    pricing: optionalLegacyPricing(fields),
    marketPricing: optionalMarketPricing(fields),
    variants: optionalList(fields, "variants", (f) => typeof f["name"]?.stringValue === "string" ? { name: f["name"].stringValue, ...cityPrices(f) } as ProductVariant : null),
    history: optionalList(fields, "history", (f) => typeof f["date"]?.stringValue === "string" ? { date: f["date"].stringValue, ...cityPrices(f), marketPricing: optionalMarketPricing(f) } as PricePoint : null),
  };
}

const num = (f?: Field) => {
  const v = f?.integerValue !== undefined ? Number(f.integerValue) : f?.doubleValue;
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
};
const cityPrices = (f: Record<string, Field>) => ({ lagos: num(f["lagos"]), aba: num(f["aba"]), ph: num(f["ph"]) });

function optionalList<T>(fields: Record<string, Field>, key: string, read: (f: Record<string, Field>) => T | null): T[] | undefined {
  const values = fields[key]?.arrayValue?.values;
  if (!values) return undefined;
  const out = values.flatMap((v) => { const f = v.mapValue?.fields; const r = f ? read(f) : null; return r ? [r] : []; });
  return out.length ? out : undefined;
}

const cityFields = (x: { lagos: number; aba: number; ph: number }) => ({
  lagos: { integerValue: String(Math.round(x.lagos)) }, aba: { integerValue: String(Math.round(x.aba)) }, ph: { integerValue: String(Math.round(x.ph)) },
});
function encodeLists(p: Omit<Product, "id">) {
  const out: Record<string, Field> = {};
  if (p.variants?.length) out["variants"] = { arrayValue: { values: p.variants.map((v) => ({ mapValue: { fields: { name: { stringValue: v.name }, ...cityFields(v) } } })) } };
  if (p.history?.length) out["history"] = { arrayValue: { values: p.history.map((h) => ({ mapValue: { fields: { date: { stringValue: h.date }, ...cityFields(h), ...(h.marketPricing ? { marketPricing: encodeMarketPricingValue(h.marketPricing) } : {}) } } })) } };
  return out;
}

/** Optional per-market pricing maps; anything malformed is simply absent. */
function optionalLegacyPricing(fields: Record<string, Field>): LegacyProductPricing | undefined {
  const marketMap = fields["pricing"]?.mapValue?.fields;
  if (!marketMap) return undefined;
  const pricing: LegacyProductPricing = {};
  let any = false;
  for (const market of MARKETS) {
    const f = marketMap[market.key]?.mapValue?.fields;
    if (!f) continue;
    const mp: LegacyMarketPricing = {};
    const unit = (key: string) => {
      const value = f[key]?.stringValue;
      return typeof value === "string" && value.trim() ? value.trim() : undefined;
    };
    const price = (key: string) => {
      const field = f[key];
      const value = field?.integerValue !== undefined ? Number(field.integerValue) : field?.doubleValue;
      return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
    };
    const retailUnit = unit("retailUnit");
    const retailPrice = price("retailPrice");
    const wholesaleQuantity = unit("wholesaleQuantity");
    const wholesalePrice = price("wholesalePrice");
    if (retailUnit !== undefined) mp.retailUnit = retailUnit;
    if (retailPrice !== undefined) mp.retailPrice = retailPrice;
    if (wholesaleQuantity !== undefined) mp.wholesaleQuantity = wholesaleQuantity;
    if (wholesalePrice !== undefined) mp.wholesalePrice = wholesalePrice;
    if (retailUnit !== undefined || retailPrice !== undefined || wholesaleQuantity !== undefined || wholesalePrice !== undefined) {
      pricing[market.key] = mp;
      any = true;
    }
  }
  return any ? pricing : undefined;
}

function optionalMarketPricing(fields: Record<string, Field>): ProductMarketPricing | undefined {
  const marketMap = fields["marketPricing"]?.mapValue?.fields;
  if (!marketMap) return undefined;
  const readPrice = (fields: Record<string, Field> | undefined, key: string) => {
    const field = fields?.[key];
    const value = field?.integerValue !== undefined ? Number(field.integerValue) : field?.doubleValue;
    return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
  };
  const readEntry = (value?: Field): MarketPriceEntry => {
    const entry = value?.mapValue?.fields;
    const description = entry?.["description"]?.stringValue;
    const price = readPrice(entry, "price");
    return { description: typeof description === "string" ? description : "", ...(price !== undefined ? { price } : {}) };
  };
  const readMarket = (key: (typeof MARKETS)[number]["key"]): MarketPriceDetails => {
    const fields = marketMap[key]?.mapValue?.fields;
    const storedEntries = fields?.["entries"]?.arrayValue?.values ?? [];
    const entries: MarketPriceEntries = [readEntry(storedEntries[0]), readEntry(storedEntries[1]), readEntry(storedEntries[2])];
    const minPrice = readPrice(fields, "minPrice");
    const maxPrice = readPrice(fields, "maxPrice");
    return { ...(minPrice !== undefined ? { minPrice } : {}), ...(maxPrice !== undefined ? { maxPrice } : {}), entries };
  };
  return { lagos: readMarket("lagos"), aba: readMarket("aba"), ph: readMarket("ph") };
}

/** Public read of all products. */
export async function fetchFirestoreProducts(signal?: AbortSignal): Promise<Product[]> {
  const products: Product[] = [];
  let pageToken = "";
  do {
    const url = new URL(endpoint);
    url.searchParams.set("pageSize", "1000");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url, { signal: signal ?? null });
    if (!response.ok) {
      throw new Error(response.status === 403 || response.status === 401
        ? "Firebase denied access to products. Check public-read permissions. Your saved products are unchanged."
        : "Firebase products could not be loaded. Your saved products are unchanged.");
    }
    const page = await response.json() as { documents?: Document[]; nextPageToken?: string };
    for (const doc of page.documents ?? []) {
      const documentId = doc.name.slice(doc.name.lastIndexOf("/") + 1);
      if (IGNORED_FIRESTORE_DOCUMENT_IDS.has(documentId)) continue;
      const product = decodeProduct(doc);
      if (isRemovedProduct(product.name)) continue;
      cloudDocNames.set(product.id, doc.name);
      products.push(product);
    }
    pageToken = page.nextPageToken ?? "";
  } while (pageToken);
  if (new Set(products.map((product) => product.id)).size !== products.length) {
    throw new Error("Firebase products have conflicting identities. Your saved products are unchanged.");
  }
  return products;
}

/** Preserve local changes and all defaults; cloud prices replace unedited defaults only. */
export function mergeFirestoreProducts(local: Product[], cloud: Product[]) {
  const merged = [...local];
  for (const remote of cloud) {
    const index = merged.findIndex((product) => product.id === remote.id);
    if (index < 0) { merged.push(remote); continue; }
    const current = merged[index];
    const original = defaultProducts.find((product) => product.id === remote.id);
    if (current && original && Object.keys(original).every((key) =>
      key === "updated" || key === "history" || key === "variants" || key === "name" || current[key as keyof Product] === original[key as keyof Product])) {
      merged[index] = remote;
    }
  }
  return merged;
}
/** Firestore document path for each loaded product id (filled on fetch/write). */
export const cloudDocNames = new Map<number, string>();

const priceField = (value: number): Field =>
  Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };

function encodeMarketPricingValue(pricing: ProductMarketPricing): Field {
  const markets = Object.fromEntries(MARKETS.map(({ key }) => {
    const market = pricing[key];
    const fields: Record<string, Field> = {};
    if (market.minPrice !== undefined && Number.isFinite(market.minPrice) && market.minPrice > 0) fields["minPrice"] = priceField(market.minPrice);
    if (market.maxPrice !== undefined && Number.isFinite(market.maxPrice) && market.maxPrice > 0) fields["maxPrice"] = priceField(market.maxPrice);
    const entries = [0, 1, 2].map((index) => {
      const entry = market.entries[index] ?? { description: "" };
      const entryFields: Record<string, Field> = { description: { stringValue: entry.description.trim() } };
      if (entry.price !== undefined && Number.isFinite(entry.price) && entry.price > 0) entryFields["price"] = priceField(entry.price);
      return { mapValue: { fields: entryFields } };
    });
    fields["entries"] = { arrayValue: { values: entries } };
    return [key, { mapValue: { fields } }];
  }));
  return { mapValue: { fields: markets } };
}

export function encodeProduct(p: Omit<Product, "id">) {
  return { fields: {
    name: { stringValue: p.name }, category: { stringValue: p.category }, seller: { stringValue: p.seller },
    updated: { stringValue: p.updated }, rating: { doubleValue: p.rating },
    lagos: { integerValue: String(Math.round(p.lagos)) }, aba: { integerValue: String(Math.round(p.aba)) },
    ph: { integerValue: String(Math.round(p.ph)) },
    ...(p.sellerPhone ? { sellerPhone: { stringValue: p.sellerPhone } } : {}),
    ...(p.whatsapp ? { whatsapp: { stringValue: p.whatsapp } } : {}),
    ...(p.marketPricing ? { marketPricing: encodeMarketPricingValue(p.marketPricing) } : {}),
    ...encodeLists(p),
  } };
}

async function writeCall(url: string, method: string, token: string, body?: unknown) {
  const res = await fetch(url, {
    method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : null,
  });
  if (!res.ok) {
    throw new Error(res.status === 401 || res.status === 403
      ? "Firebase refused this change. Please sign in to the Admin Area again."
      : "Firebase could not save this change. Please try again.");
  }
  return res.status === 204 ? null : (await res.json() as Document);
}

/** Admin-only writes; the published UID rules decide whether they succeed. */
export async function createCloudProduct(p: Omit<Product, "id">, token: string) {
  const doc = (await writeCall(endpoint, "POST", token, encodeProduct(p)))!;
  const product = decodeProduct(doc);
  cloudDocNames.set(product.id, doc.name);
  return product;
}

export async function updateCloudProduct(docName: string, id: number, p: Omit<Product, "id">, token: string) {
  const payload = encodeProduct(p);
  const url = new URL(`https://firestore.googleapis.com/v1/${docName}`);
  for (const field of Object.keys(payload.fields)) url.searchParams.append("updateMask.fieldPaths", field);
  await writeCall(url.toString(), "PATCH", token, payload);
  return { id, ...p };
}

export async function deleteCloudProduct(docName: string, token: string) {
  await writeCall(`https://firestore.googleapis.com/v1/${docName}`, "DELETE", token);
}
