// Market Pal data + pure logic. Data shape and storage keys are preserved
// from the original site so returning visitors keep their data.

export type Category = "Fish" | "Meat" | "Grains" | "Vegetables" | "Oils" | "Other";

/** Legacy retail/wholesale values are retained when reading old records, but are no longer displayed. */
export interface LegacyMarketPricing {
  retailUnit?: string; // e.g. "1 kg"
  retailPrice?: number;
  wholesaleQuantity?: string; // e.g. "1 carton"
  wholesalePrice?: number;
}
export type LegacyProductPricing = Partial<Record<MarketKey, LegacyMarketPricing>>;

export interface MarketPriceEntry {
  description: string;
  price?: number;
}
export type MarketPriceEntries = [MarketPriceEntry, MarketPriceEntry, MarketPriceEntry];
export interface MarketPriceDetails {
  minPrice?: number;
  maxPrice?: number;
  entries: MarketPriceEntries;
}
export type ProductMarketPricing = Record<MarketKey, MarketPriceDetails>;

/** One selectable type of a product (e.g. Indomie Super Pack); 0 = price pending. */
export interface ProductVariant { name: string; lagos: number; aba: number; ph: number }
/** One dated snapshot of a product's city prices; 0 = no price recorded. */
export interface PricePoint {
  date: string;
  lagos: number;
  aba: number;
  ph: number;
  marketPricing?: ProductMarketPricing | undefined;
}

export interface Product {
  id: number;
  name: string;
  category: Category | string;
  lagos: number;
  aba: number;
  ph: number;
  seller: string;
  rating: number;
  updated: string; // DD/MM/YYYY
  /** Optional seller contact details; absent on existing records. */
  sellerPhone?: string | undefined;
  whatsapp?: string | undefined;
  /** Legacy pricing is kept for data preservation, but not used by the current pricing interface. */
  pricing?: LegacyProductPricing | undefined;
  /** Editable price ranges and three description-price entries per market. */
  marketPricing?: ProductMarketPricing | undefined;
  /** Optional selectable types, each with its own city prices. */
  variants?: ProductVariant[] | undefined;
  /** Dated price snapshots, appended whenever prices change. */
  history?: PricePoint[] | undefined;
}

/** 0 in a city price means "Current price pending". */
export const PENDING = "Current price pending";
export const PRICES_SET_DATE = "06/12/2026";
const dateKey = (d: string) => { const [dd, mm, yy] = d.split("/").map(Number); return (yy ?? 0) * 10000 + (mm ?? 0) * 100 + (dd ?? 0); };
export { dateKey };

/** Owner-removed products; hidden from every source (defaults, saved, Firebase reads). */
const REMOVED = ["catfish", "titus fish", "tilapia", "stock fish"];
export function isRemovedProduct(name: string) {
  const n = name.toLowerCase();
  return REMOVED.some((r) => n.startsWith(r));
}

const samePrices = (
  a: Pick<Product, "lagos" | "aba" | "ph" | "marketPricing">,
  b: Pick<Product, "lagos" | "aba" | "ph" | "marketPricing">,
) => a.lagos === b.lagos && a.aba === b.aba && a.ph === b.ph && MARKETS.every(({ key }) => {
  const left = a.marketPricing?.[key];
  const right = b.marketPricing?.[key];
  return left?.minPrice === right?.minPrice && left?.maxPrice === right?.maxPrice &&
    [0, 1, 2].every((index) => left?.entries[index]?.price === right?.entries[index]?.price);
});

/** Append a dated snapshot when prices changed (one entry per day, latest wins). */
export function withHistory(prev: Product | undefined, next: Omit<Product, "id">): PricePoint[] {
  const history = [...(prev?.history ?? [])];
  const point: PricePoint = {
    date: next.updated,
    lagos: next.lagos,
    aba: next.aba,
    ph: next.ph,
    ...(next.marketPricing ? { marketPricing: next.marketPricing } : {}),
  };
  const last = history[history.length - 1];
  if (last && samePrices(last, point)) return history;
  if (last && last.date === point.date) history[history.length - 1] = point;
  else history.push(point);
  return history;
}

/** Average of the recorded city prices in one snapshot; null when none. */
export function averagePrice(p: { lagos: number; aba: number; ph: number }) {
  const v = [p.lagos, p.aba, p.ph].filter((n) => n > 0);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

/** Trend over recorded history: % change of the average price, first vs latest. */
export function priceTrend(history: PricePoint[] | undefined) {
  const pts = (history ?? []).map((h) => ({ date: h.date, avg: averagePrice(h) })).filter((h): h is { date: string; avg: number } => h.avg !== null);
  if (pts.length < 2) return null;
  const first = pts[0]!.avg, last = pts[pts.length - 1]!.avg;
  const pct = Math.round(((last - first) / first) * 1000) / 10;
  return { points: pts, pct, direction: pct > 0 ? "up" as const : pct < 0 ? "down" as const : "flat" as const };
}

/** Replace owner-superseded default prices on records not edited since they were set. */
export function applyOwnerPrices(products: Product[]): Product[] {
  return products.filter((p) => !isRemovedProduct(p.name)).map((p) => {
    const def = defaultProducts.find((d) => d.id === p.id || d.name === p.name || (d.id === 21 && p.name.startsWith("Indomie")));
    if (!def || dateKey(p.updated) >= dateKey(PRICES_SET_DATE)) return p;
    return { ...p, name: def.name, lagos: def.lagos, aba: def.aba, ph: def.ph, variants: def.variants, history: def.history, updated: def.updated };
  });
}

export const PRODUCTS_KEY = "market_pal_prods";
export const FAVS_KEY = "market_pal_favs";

export const MARKET_UPDATED_DATE = "17/10/2026";

/** Date-only refresh requested by the owner; retain any later product updates. */
export function refreshMarketDates(products: Product[]): Product[] {
  return products.map((product) => {
    const [day, month, year] = product.updated.split("/").map(Number);
    if (day === undefined || month === undefined || year === undefined) return product;
    const key = year * 10000 + month * 100 + day;
    return key <= 20261017 && product.updated !== MARKET_UPDATED_DATE
      ? { ...product, updated: MARKET_UPDATED_DATE }
      : product;
  });
}

export const CATEGORIES: { value: "All" | Category; label: string }[] = [
  { value: "All", label: "All Items" },
  { value: "Fish", label: "Fish" },
  { value: "Meat", label: "Meat" },
  { value: "Grains", label: "Grains" },
  { value: "Vegetables", label: "Vegetables" },
  { value: "Oils", label: "Oils" },
  { value: "Other", label: "Other Essentials" },
];

export const MARKETS = [
  { key: "lagos", label: "Lagos", short: "Lagos" },
  { key: "aba", label: "Aba", short: "Aba" },
  { key: "ph", label: "Port Harcourt", short: "Port H." },
] as const;

export type MarketKey = (typeof MARKETS)[number]["key"];

const emptyMarketDetails = (): MarketPriceDetails => ({
  entries: [{ description: "" }, { description: "" }, { description: "" }],
});

export function emptyProductMarketPricing(): ProductMarketPricing {
  return { lagos: emptyMarketDetails(), aba: emptyMarketDetails(), ph: emptyMarketDetails() };
}

/** Give every product all three markets and three blank entries without inventing prices. */
export function marketPricingFor(product: Pick<Product, "marketPricing">): ProductMarketPricing {
  return product.marketPricing ?? emptyProductMarketPricing();
}

const D = "06/12/2026";
const mk = (id: number, name: string, category: Category, lagos: number, aba: number, ph: number, seller: string, rating: number, variants?: ProductVariant[]): Product => ({
  id, name, category, lagos, aba, ph, seller, rating, updated: D, ...(variants ? { variants } : {}),
  history: [{ date: D, lagos, aba, ph }],
});

export const defaultProducts: Product[] = [
  mk(3, "Croaker Fish (1kg)", "Fish", 5300, 6000, 0, "Mile 1 Market PH", 4.6),
  mk(6, "Chicken (Full Live)", "Meat", 11000, 25000, 0, "Ikorodu Poultry Market", 4.7),
  mk(7, "Beef (1kg)", "Meat", 8000, 0, 0, "Bodija Abattoir", 4.8),
  mk(8, "Goat Meat (1kg)", "Meat", 0, 0, 0, "Ahia Ohuru Market", 4.6),
  mk(9, "Turkey (Frozen 1kg)", "Meat", 9800, 0, 0, "Garki Cold Hub", 4.5),
  mk(10, "Foreign Rice (50kg)", "Grains", 68875, 78000, 0, "Daleko Market", 4.9),
  mk(11, "Local Rice (50kg)", "Grains", 52500, 60000, 0, "Abakaliki Grain Depot", 4.7),
  mk(12, "Rice (Paint Bucket)", "Grains", 6000, 6000, 0, "Mile 12 Market", 4.6),
  mk(13, "Beans (Oloyin 1 Paint)", "Grains", 5500, 0, 0, "Oya Market", 4.8),
  mk(14, "Yellow Garri (Paint)", "Grains", 2000, 2000, 0, "Oil Mill Market PH", 4.9),
  mk(15, "Onion (1 Big Bag)", "Vegetables", 0, 0, 0, "Mile 12 Market", 4.7),
  mk(16, "Tomatoes (1 Basket)", "Vegetables", 40000, 60000, 0, "Mile 12 Market", 4.5),
  mk(17, "Irish Potatoes (5kg)", "Vegetables", 0, 0, 0, "Jos Depot Traders", 4.8),
  mk(18, "Palm Oil (4 Litres)", "Oils", 0, 0, 0, "Ngwa Road Market", 4.9),
  mk(19, "Groundnut Oil (5 Litres)", "Oils", 0, 0, 0, "Alaba Produce Hub", 4.7),
  mk(20, "Crate of Eggs", "Other", 5500, 6500, 0, "Farm Direct Lagos", 4.8),
  mk(21, "Indomie (Carton)", "Other", 14800, 0, 0, "Wholesale Depot", 4.9, [
    { name: "Super Pack", lagos: 14800, aba: 0, ph: 0 },
    { name: "Belle Full", lagos: 0, aba: 0, ph: 0 },
    { name: "Tomy Tomy", lagos: 0, aba: 0, ph: 0 },
    { name: "Supreme", lagos: 0, aba: 0, ph: 0 },
  ]),
  mk(22, "Milo (500g Refill)", "Other", 0, 0, 0, "Supermart NG", 4.8),
];

/**
 * Retail or wholesale comparison across markets. Null unless at least two
 * markets carry the price AND their units/quantities match, so unequal
 * measures are never ranked against each other.
 */
export function comparablePricing(p: Product, kind: "retail" | "wholesale") {
  interface Row { key: MarketKey; label: string; unit: string; price: number }
  const rows = MARKETS.flatMap<Row>((m) => {
    const mp = p.pricing?.[m.key];
    if (!mp) return [];
    const unit = kind === "retail" ? mp.retailUnit : mp.wholesaleQuantity;
    const price = kind === "retail" ? mp.retailPrice : mp.wholesalePrice;
    if (!unit?.trim() || typeof price !== "number" || !Number.isFinite(price)) return [];
    return [{ key: m.key, label: m.label, unit: unit.trim(), price }];
  });
  if (rows.length < 2) return null;
  if (new Set(rows.map((r) => r.unit.toLowerCase())).size !== 1) return null;
  const min = Math.min(...rows.map((r) => r.price));
  const unit = rows[0]?.unit ?? "";
  return { unit, rows, min, cheapest: rows.filter((r) => r.price === min).map((r) => r.label) };
}

/** Same as original: Math.min of the three city prices. */
export function lowestPrice(p: Pick<Product, "lagos" | "aba" | "ph">) {
  const v = [p.lagos, p.aba, p.ph].filter((n) => n > 0);
  return v.length ? Math.min(...v) : 0;
}

/** Pending (0) prices are ignored; cheapest needs at least two recorded cities. */
export function priceSummary(p: Pick<Product, "lagos" | "aba" | "ph">) {
  const known = MARKETS.filter((m) => p[m.key] > 0);
  const min = lowestPrice(p);
  const max = known.length ? Math.max(...known.map((m) => p[m.key])) : 0;
  const cheapest = known.length >= 2 ? known.filter((m) => p[m.key] === min).map((m) => m.label) : [];
  const savings = max - min;
  const savingsPct = max > 0 && savings > 0 ? Math.round((savings / max) * 100) : 0;
  return { min, max, cheapest, savings, savingsPct };
}

/** Original rendering used toLocaleString(); en-NG keeps comma grouping. */
export function formatPrice(n: number) {
  return n > 0 ? formatNaira(n) : PENDING;
}

export function formatNaira(n: number) {
  return `₦${Number(n).toLocaleString("en-NG")}`;
}

/** Required WhatsApp prefill wording for the Contact Seller feature. */
export function whatsappMessage(name: string) {
  return `Hello, I'm interested in ${name} listed on Market Pal. Is it available?`;
}

/** Digits-only international number; a local leading 0 becomes Nigeria's 234 code. */
export function internationalDigits(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
}

/** Safe contact links; empty strings mean the product has no usable number. */
export function contactLinks(p: Pick<Product, "sellerPhone" | "whatsapp">, name: string) {
  const digits = (raw?: string) => (raw ? internationalDigits(raw) : "");
  const tel = digits(p.sellerPhone);
  const whatsapp = digits(p.whatsapp);
  return {
    tel: tel ? `tel:+${tel}` : "",
    whatsapp: whatsapp
      ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappMessage(name))}`
      : "",
    hasContact: Boolean(tel || whatsapp),
  };
}

/** Optional phone numbers may be blank but must look like a phone number. */
export function isValidPhone(raw: string) {
  if (!raw.trim()) return true;
  return /^\+?[\d\s-]{7,16}$/.test(raw.trim()) && raw.replace(/\D/g, "").length >= 7;
}

export function filterProducts(
  products: Product[],
  opts: { search: string; category: string; favoritesOnly: boolean; favorites: number[] },
) {
  const term = opts.search.toLowerCase();
  return products.filter((p) => {
    const matchesCat = opts.category === "All" || p.category === opts.category;
    const matchesSearch =
      p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term);
    const matchesFav = opts.favoritesOnly ? opts.favorites.includes(p.id) : true;
    return matchesCat && matchesSearch && matchesFav;
  });
}

export function toggleFavoriteId(favorites: number[], id: number) {
  return favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
}

export function deleteProductById(products: Product[], favorites: number[], id: number) {
  return {
    products: products.filter((p) => p.id !== id),
    favorites: favorites.filter((f) => f !== id),
  };
}

export function todayFormatted(d = new Date()) {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export type ProductInput = Omit<Product, "id" | "updated">;

export function saveProduct(products: Product[], input: ProductInput, editId: number | null) {
  const updated = todayFormatted();
  if (editId !== null) {
    return products.map((p) => (p.id === editId ? { id: editId, ...input, updated, history: withHistory(p, { ...input, updated }) } : p));
  }
  return [{ id: Date.now(), ...input, updated, history: withHistory(undefined, { ...input, updated }) }, ...products];
}

/** Mirrors `JSON.parse(localStorage.getItem(key)) || fallback`, but never throws. */
export function readStored<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback;
  try {
    const v = JSON.parse(raw);
    return v || fallback;
  } catch {
    return fallback;
  }
}

export function marketStats(products: Product[]) {
  return {
    products: products.length,
    markets: MARKETS.length,
    categories: new Set(products.map((p) => p.category)).size,
    sellers: new Set(products.map((p) => p.seller)).size,
  };
}
