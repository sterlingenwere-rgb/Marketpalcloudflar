import { useState, type FormEvent, type ReactNode } from "react";
import { CalendarDays, Lock, Mail, MessageCircle, Pencil, Phone, Star, Store, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CATEGORIES, MARKETS, PENDING, contactLinks, formatNaira, formatPrice, isValidPhone, lowestPrice, marketPricingFor, type MarketKey, type MarketPriceDetails, type ProductMarketPricing, type ProductVariant, priceSummary, type Product, type ProductInput } from "@/lib/market";
import { CategoryIcon, PriceRow } from "./ProductCard";
import marketPhoto from "@/assets/market-2.jpg";

export type InfoKind = "about" | "contact" | "terms";

const fieldCls =
  "h-11 w-full rounded-xl border border-input bg-card px-3 text-[15px] text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20";
const primaryBtn =
  "h-11 w-full rounded-xl bg-primary px-4 font-semibold text-primary-foreground transition-colors hover:bg-primary-deep active:scale-[0.99]";

function Shell({ open, onOpenChange, children, wide }: { open: boolean; onOpenChange: (o: boolean) => void; children: ReactNode; wide?: boolean }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`max-h-[90dvh] w-[calc(100vw-1.5rem)] overflow-y-auto rounded-2xl p-5 sm:p-6 ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export function DetailsDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const s = product ? priceSummary(product) : null;
  const contact = product ? contactLinks(product, product.name) : { tel: "", whatsapp: "", hasContact: false };
  return (
    <Shell open={!!product} onOpenChange={(o) => !o && onClose()}>
      {product && s && (
        <>
          <DialogHeader className="text-left">
            <div className="mb-1 flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
                <CategoryIcon category={product.category} className="size-5" />
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">{product.category}</span>
            </div>
            <DialogTitle className="text-2xl">{product.name}</DialogTitle>
            <DialogDescription>Regional price breakdown from recorded market prices.</DialogDescription>
          </DialogHeader>
          <dl className="grid gap-2 rounded-xl bg-muted p-4 text-sm">
            <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-muted-foreground"><Store className="size-4" />Verified Seller</dt><dd className="text-right font-semibold">{product.seller}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-muted-foreground"><Star className="size-4" />Quality Rating</dt><dd className="font-semibold">{product.rating}</dd></div>
            <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="size-4" />Last Updated</dt><dd className="font-semibold">{product.updated}</dd></div>
          </dl>
          <h4 className="text-base font-bold">Regional Price Breakdown</h4>
          {product.variants?.length ? product.variants.map((v) => (
            <div key={v.name}><p className="mb-1 text-sm font-semibold">{v.name}</p><PriceRow product={v} labels="label" /></div>
          )) : <PriceRow product={product} labels="label" />}
          {s.cheapest.length > 0 && !product.variants?.length && <p className="text-sm text-muted-foreground">
            Lowest: <strong className="text-primary">{formatNaira(s.min)}</strong> in {s.cheapest.join(" & ")}.
            {s.savings > 0 && <> That's {formatNaira(s.savings)} ({s.savingsPct}%) less than the highest ({formatNaira(s.max)}).</>}
          </p>}
          {contact.whatsapp && (
            <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground transition-colors hover:bg-primary-deep">
              <MessageCircle className="size-5" aria-hidden /> WhatsApp Seller
            </a>
          )}
          {contact.tel && (
            <a href={contact.tel} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 font-semibold text-foreground transition-colors hover:bg-muted">
              <Phone className="size-5" aria-hidden /> Call {product.sellerPhone}
            </a>
          )}
          {contact.hasContact && <h4 className="sr-only">Contact Seller</h4>}
        </>
      )}
    </Shell>
  );
}

export function PriceDetailsDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const pricing = product ? marketPricingFor(product) : null;
  return (
    <Shell open={!!product} onOpenChange={(o) => !o && onClose()} wide>
      {product && (
        <>
          <DialogHeader className="text-left">
            <div className="mb-1 flex flex-wrap items-center gap-3">
              <div className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"><CategoryIcon category={product.category} className="size-5" /></div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">{product.category}</span>
              <span className="flex items-center gap-1 text-[12px] text-muted-foreground"><CalendarDays className="size-3.5" />Updated {product.updated}</span>
            </div>
            <DialogTitle className="text-2xl">{product.name}</DialogTitle>
            <DialogDescription>Market price ranges and available descriptions across Lagos, Aba and Port Harcourt.</DialogDescription>
          </DialogHeader>
          {pricing && (
            <div className="relative isolate overflow-hidden rounded-xl bg-primary-deep text-primary-foreground">
              <img src={marketPhoto} alt="" aria-hidden="true" className="absolute inset-0 -z-10 size-full object-cover" />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-primary-deep/75" />
              <div className="grid gap-2 p-3 sm:grid-cols-3">
                {MARKETS.map((market) => {
                  const details = pricing[market.key];
                  const entries = details.entries.filter((entry) => entry.description.trim().length > 0);
                  const range = details.minPrice !== undefined && details.maxPrice !== undefined
                    ? `${formatNaira(details.minPrice)} – ${formatNaira(details.maxPrice)}`
                    : details.minPrice !== undefined
                      ? `From ${formatNaira(details.minPrice)}`
                      : details.maxPrice !== undefined
                        ? `Up to ${formatNaira(details.maxPrice)}`
                        : PENDING;
                  return (
                    <section key={market.key} className="min-w-0 rounded-lg border border-primary-foreground/25 bg-primary-foreground/10 p-3 backdrop-blur-sm">
                      <h3 className="font-display text-base font-bold">{market.label} Market</h3>
                      <p className="mt-1 text-sm font-semibold text-accent">{range}</p>
                      <div className="mt-3 grid gap-2">
                        {entries.length === 0 ? (
                          <p className="rounded-md border border-dashed border-primary-foreground/25 px-2.5 py-3 text-sm text-primary-foreground/80">{PENDING}</p>
                        ) : entries.map((entry, index) => (
                          <div key={`${market.key}-${index}`} className="rounded-md border border-primary-foreground/20 bg-primary-deep/60 p-2.5">
                            <p className="break-words text-sm font-semibold">{entry.description}</p>
                            <p className="mt-1 text-sm font-bold tabular">{entry.price !== undefined ? formatNaira(entry.price) : PENDING}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </Shell>
  );
}

export function InfoDialog({ kind, onClose }: { kind: InfoKind | null; onClose: () => void }) {
  return (
    <Shell open={!!kind} onOpenChange={(o) => !o && onClose()}>
      {kind === "about" && (
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl">About Market Pal</DialogTitle>
          <DialogDescription className="text-[15px] leading-relaxed">
            Market Pal helps Nigerians compare market prices across different regional markets before buying, making shopping smarter and helping families save money on their daily foodstuffs and essentials.
          </DialogDescription>
        </DialogHeader>
      )}
      {kind === "contact" && (
        <>
          <DialogHeader className="text-left">
            <DialogTitle className="text-xl">Contact Us</DialogTitle>
            <DialogDescription>Reach the Market Pal team directly.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <a href="https://wa.me/2349017509043" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl border border-border p-3 hover:bg-muted">
              <MessageCircle className="size-5 text-primary" /><span><span className="block text-xs text-muted-foreground">WhatsApp</span><strong>09017509043</strong></span>
            </a>
            <a href="mailto:sterlingenwere@gmail.com" className="flex items-center gap-3 rounded-xl border border-border p-3 hover:bg-muted">
              <Mail className="size-5 text-primary" /><span className="min-w-0"><span className="block text-xs text-muted-foreground">Email</span><strong className="break-all">sterlingenwere@gmail.com</strong></span>
            </a>
          </div>
        </>
      )}
      {kind === "terms" && (
        <>
          <DialogHeader className="text-left">
            <DialogTitle className="text-xl">Terms of Use</DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed">
              Prices listed on Market Pal are estimates based on market surveys and may vary by individual seller, product quality, quantity, seasonal availability, and specific market location. Always confirm prices with sellers before making purchases.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border border-border bg-muted/50 p-4">
            <h4 className="text-sm font-bold text-foreground">Restricted Administrative Access</h4>
            <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">
              The Market Pal administration dashboard is reserved exclusively for authorized administrators. Visitors and other unauthorized users must not attempt to access, use, modify, or interfere with administrative functions. Unauthorized access attempts or interference with the platform may result in access restrictions or other appropriate action.
            </p>
          </div>
        </>
      )}
    </Shell>
  );
}

// Firebase Authentication (email/password) via REST; only the admin UID may open the dashboard.
// Real write protection lives in the Firestore rules, which check the same UID.
const FIREBASE_API_KEY = "AIzaSyCy2UJRZGpX1P8_BzTuyYA646okiXEjaOc";
export const ADMIN_UID = "vAOPbL7AKlZ2cUeZ0hWmrWqQZYs2";

export function AdminAuthDialog({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (o: boolean) => void; onSuccess: (token: string) => void }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass, returnSecureToken: true }),
      });
      const data = await res.json();
      if (!res.ok) setError("Incorrect email or password.");
      else if (data.localId !== ADMIN_UID) setError("This account is not an administrator.");
      else { setPass(""); onSuccess(data.idToken as string); }
    } catch {
      setError("Could not reach Firebase. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Shell open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) { setError(null); setPass(""); } }}>
      <DialogHeader className="text-left">
        <div className="mb-1 grid size-11 place-items-center rounded-xl bg-secondary text-primary"><Lock className="size-5" /></div>
        <DialogTitle className="text-xl">Admin Portal</DialogTitle>
        <DialogDescription>Sign in with your admin account to manage products.</DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="grid gap-3">
        <label htmlFor="adminEmail" className="text-sm font-semibold">Email</label>
        <input id="adminEmail" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={fieldCls} />
        <label htmlFor="adminPass" className="text-sm font-semibold">Password</label>
        <input id="adminPass" type="password" autoComplete="current-password" required value={pass} onChange={(e) => setPass(e.target.value)} className={fieldCls} />
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <button type="submit" disabled={busy} className={primaryBtn}>{busy ? "Signing in…" : "Login"}</button>
      </form>
    </Shell>
  );
}

type MarketEntryForm = { description: string; price: string };
type MarketPricingForm = {
  minPrice: string;
  maxPrice: string;
  entries: [MarketEntryForm, MarketEntryForm, MarketEntryForm];
};
type PricingForm = Record<MarketKey, MarketPricingForm>;

function PricingInput({ id, label, value, onChange, placeholder, type = "text" }: { id: string; label: string; value: string; onChange: (e: { target: { value: string } }) => void; placeholder: string; type?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-0.5 block text-[11px] font-semibold text-muted-foreground">{label}</label>
      <input id={id} type={type} inputMode={type === "number" ? "decimal" : "text"} min={type === "number" ? 0 : undefined} value={value} onChange={onChange} placeholder={placeholder} className="h-10 w-full rounded-lg border border-input bg-card px-2.5 text-[14px] text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/20" />
    </div>
  );
}

const emptyMarketPricingForm = (): PricingForm => ({
  lagos: { minPrice: "", maxPrice: "", entries: [{ description: "", price: "" }, { description: "", price: "" }, { description: "", price: "" }] },
  aba: { minPrice: "", maxPrice: "", entries: [{ description: "", price: "" }, { description: "", price: "" }, { description: "", price: "" }] },
  ph: { minPrice: "", maxPrice: "", entries: [{ description: "", price: "" }, { description: "", price: "" }, { description: "", price: "" }] },
});

const createEmptyForm = () => ({
  name: "", category: "Fish", lagos: "", aba: "", ph: "", seller: "", rating: "4.8", sellerPhone: "", whatsapp: "",
  marketPricing: emptyMarketPricingForm(),
  variants: [] as { name: string; lagos: string; aba: string; ph: string }[],
});

type AdminProductForm = ReturnType<typeof createEmptyForm>;
const cityNum = (v: string) => { const n = parseInt(v, 10); return Number.isFinite(n) && n > 0 ? n : 0; };

export function AdminDashboardDialog({
  open,
  onOpenChange,
  products,
  onSave,
  onDelete,
  status,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  products: Product[];
  onSave: (input: ProductInput, editId: number | null) => void | Promise<void>;
  onDelete: (id: number) => void | Promise<void>;
  status?: string | null;
}) {
  const [form, setForm] = useState<AdminProductForm>(createEmptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const set = (k: "name" | "category" | "lagos" | "aba" | "ph" | "seller" | "rating" | "sellerPhone" | "whatsapp") => (e: { target: { value: string } }) => setForm((current) => ({ ...current, [k]: e.target.value }));
  const setMarketRange = (market: MarketKey, field: "minPrice" | "maxPrice") => (e: { target: { value: string } }) =>
    setForm((current) => ({ ...current, marketPricing: { ...current.marketPricing, [market]: { ...current.marketPricing[market], [field]: e.target.value } } }));
  const setMarketEntry = (market: MarketKey, entryIndex: number, field: keyof MarketEntryForm) => (e: { target: { value: string } }) =>
    setForm((current) => {
      const entries = [...current.marketPricing[market].entries] as MarketPricingForm["entries"];
      const entry = entries[entryIndex];
      if (!entry) return current;
      entries[entryIndex] = { ...entry, [field]: e.target.value };
      return { ...current, marketPricing: { ...current.marketPricing, [market]: { ...current.marketPricing[market], entries } } };
    });

  const reset = () => { setForm(createEmptyForm()); setEditId(null); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidPhone(form.sellerPhone) || !isValidPhone(form.whatsapp)) {
      setPhoneError("Phone numbers must be 7–16 digits (spaces, dashes and + are allowed) or left blank.");
      return;
    }
    setPhoneError(null);
    const price = (value: string) => {
      if (!value.trim()) return undefined;
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
    };
    const toEntry = (entry: MarketEntryForm) => {
      const parsed = price(entry.price);
      return { description: entry.description.trim(), ...(parsed !== undefined ? { price: parsed } : {}) };
    };
    const toMarketPricing = (market: MarketPricingForm): MarketPriceDetails => {
      const minPrice = price(market.minPrice);
      const maxPrice = price(market.maxPrice);
      return {
        ...(minPrice !== undefined ? { minPrice } : {}),
        ...(maxPrice !== undefined ? { maxPrice } : {}),
        entries: [toEntry(market.entries[0]), toEntry(market.entries[1]), toEntry(market.entries[2])],
      };
    };
    const marketPricing: ProductMarketPricing = {
      lagos: toMarketPricing(form.marketPricing.lagos),
      aba: toMarketPricing(form.marketPricing.aba),
      ph: toMarketPricing(form.marketPricing.ph),
    };
  const variants: ProductVariant[] = form.variants.filter((v) => v.name.trim()).map((v) => ({ name: v.name.trim(), lagos: cityNum(v.lagos), aba: cityNum(v.aba), ph: cityNum(v.ph) }));
  const first = variants[0];
  onSave(
      {
        name: form.name,
        category: form.category,
        lagos: first ? first.lagos : cityNum(form.lagos),
        aba: first ? first.aba : cityNum(form.aba),
        ph: first ? first.ph : cityNum(form.ph),
        variants: variants.length ? variants : undefined,
        seller: form.seller,
        rating: parseFloat(form.rating),
        sellerPhone: form.sellerPhone.trim() || undefined,
        whatsapp: form.whatsapp.trim() || undefined,
        marketPricing,
      },
      editId,
    );
    reset();
  };

  const edit = (p: Product) => {
    setEditId(p.id);
    const toMarketForm = (details: MarketPriceDetails): MarketPricingForm => ({
      minPrice: details.minPrice !== undefined ? String(details.minPrice) : "",
      maxPrice: details.maxPrice !== undefined ? String(details.maxPrice) : "",
      entries: [0, 1, 2].map((index) => {
        const entry = details.entries[index];
        return { description: entry?.description ?? "", price: entry?.price !== undefined ? String(entry.price) : "" };
      }) as MarketPricingForm["entries"],
    });
    const savedPricing = marketPricingFor(p);
    setForm({ name: p.name, category: p.category, lagos: p.lagos ? String(p.lagos) : "", aba: p.aba ? String(p.aba) : "", ph: p.ph ? String(p.ph) : "", variants: (p.variants ?? []).map((v) => ({ name: v.name, lagos: v.lagos ? String(v.lagos) : "", aba: v.aba ? String(v.aba) : "", ph: v.ph ? String(v.ph) : "" })), seller: p.seller, rating: String(p.rating), sellerPhone: p.sellerPhone ?? "", whatsapp: p.whatsapp ?? "", marketPricing: { lagos: toMarketForm(savedPricing.lagos), aba: toMarketForm(savedPricing.aba), ph: toMarketForm(savedPricing.ph) } });
    document.getElementById("pName")?.focus();
  };

  const L = ({ htmlFor, children }: { htmlFor: string; children: ReactNode }) => (
    <label htmlFor={htmlFor} className="mb-1 block text-[13px] font-semibold">{children}</label>
  );
  return (
    <>
      <Shell open={open} onOpenChange={onOpenChange} wide>
        <DialogHeader className="text-left">
          <DialogTitle className="text-xl">Product Management</DialogTitle>
          <DialogDescription>{editId ? "Editing a product — saving will refresh its date." : "Add a new product or edit existing inventory."}</DialogDescription>
        </DialogHeader>

        {status && <p role="status" className="rounded-xl border border-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">{status}</p>}
        <form id="prodForm" onSubmit={submit} className="grid gap-3 rounded-xl border border-border bg-muted/50 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><L htmlFor="pName">Product Name</L><input id="pName" required value={form.name} onChange={set("name")} placeholder="e.g. Catfish" className={fieldCls} /></div>
            <div><L htmlFor="pCategory">Category</L>
              <select id="pCategory" required value={form.category} onChange={set("category")} className={fieldCls}>
                {CATEGORIES.filter((c) => c.value !== "All").map((c) => <option key={c.value} value={c.value}>{c.value}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><L htmlFor="pLagos">Lagos (₦)</L><input id="pLagos" type="number" inputMode="numeric" value={form.lagos} onChange={set("lagos")} placeholder="Blank = pending" className={fieldCls} /></div>
            <div><L htmlFor="pAba">Aba (₦)</L><input id="pAba" type="number" inputMode="numeric" value={form.aba} onChange={set("aba")} placeholder="Blank = pending" className={fieldCls} /></div>
            <div><L htmlFor="pPH">Port H. (₦)</L><input id="pPH" type="number" inputMode="numeric" value={form.ph} onChange={set("ph")} placeholder="Blank = pending" className={fieldCls} /></div>
          </div>
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="text-[13px] font-bold">Types (optional)</p>
            <p className="mt-0.5 text-xs text-muted-foreground">e.g. Super Pack, Belle Full. Each type has its own city prices; blank = "Current price pending". The first type's prices show in the list above.</p>
            {form.variants.map((v, i) => {
              const upd = (k: "name" | "lagos" | "aba" | "ph") => (e: { target: { value: string } }) =>
                setForm({ ...form, variants: form.variants.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)) });
              return (
                <div key={i} className="mt-2 grid grid-cols-2 gap-1.5 rounded-lg bg-muted/60 p-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                  <input aria-label="Type name" value={v.name} onChange={upd("name")} placeholder="Type name" className="col-span-2 h-11 rounded-lg border border-input bg-card px-2.5 text-sm sm:col-span-1" />
                  <input aria-label="Lagos ₦" type="number" value={v.lagos} onChange={upd("lagos")} placeholder="Lagos ₦" className="h-11 rounded-lg border border-input bg-card px-2.5 text-sm" />
                  <input aria-label="Aba ₦" type="number" value={v.aba} onChange={upd("aba")} placeholder="Aba ₦" className="h-11 rounded-lg border border-input bg-card px-2.5 text-sm" />
                  <input aria-label="Port Harcourt ₦" type="number" value={v.ph} onChange={upd("ph")} placeholder="Port H. ₦" className="h-11 rounded-lg border border-input bg-card px-2.5 text-sm" />
                  <button type="button" onClick={() => setForm({ ...form, variants: form.variants.filter((_, j) => j !== i) })} className="h-11 rounded-lg bg-destructive-soft px-3 text-xs font-bold text-destructive">Remove</button>
                </div>
              );
            })}
            <button type="button" onClick={() => setForm({ ...form, variants: [...form.variants, { name: "", lagos: "", aba: "", ph: "" }] })} className="mt-2 h-11 rounded-lg bg-secondary px-3 text-xs font-bold text-secondary-foreground">+ Add type</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><L htmlFor="pSeller">Seller / Market Name</L><input id="pSeller" required value={form.seller} onChange={set("seller")} placeholder="e.g. Mile 12 Market" className={fieldCls} /></div>
            <div><L htmlFor="pRating">Rating (1.0 - 5.0)</L><input id="pRating" type="number" step="0.1" min="1" max="5" required value={form.rating} onChange={set("rating")} className={fieldCls} /></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><L htmlFor="pSellerPhone">Seller Phone (optional)</L><input id="pSellerPhone" type="tel" inputMode="tel" value={form.sellerPhone} onChange={set("sellerPhone")} placeholder="e.g. 0803 123 4567" className={fieldCls} /></div>
            <div><L htmlFor="pWhatsApp">WhatsApp Number (optional)</L><input id="pWhatsApp" type="tel" inputMode="tel" value={form.whatsapp} onChange={set("whatsapp")} placeholder="e.g. 0803 123 4567" className={fieldCls} /></div>
          </div>
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="text-[13px] font-bold">Market pricing</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Set a range and up to three description-and-price entries for each market. Leave unknown fields blank.</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {MARKETS.map((market) => {
                const marketForm = form.marketPricing[market.key];
                return (
                  <section key={market.key} className="min-w-0 rounded-lg border border-border bg-muted/60 p-2.5">
                    <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wide text-primary">{market.label} Market</h4>
                    <div className="grid grid-cols-2 gap-1.5">
                      <PricingInput id={`${market.key}MinPrice`} label="Minimum price (₦)" value={marketForm.minPrice} onChange={setMarketRange(market.key, "minPrice")} placeholder="Leave blank" type="number" />
                      <PricingInput id={`${market.key}MaxPrice`} label="Maximum price (₦)" value={marketForm.maxPrice} onChange={setMarketRange(market.key, "maxPrice")} placeholder="Leave blank" type="number" />
                    </div>
                    <div className="mt-2 grid gap-2">
                      {marketForm.entries.map((entry, index) => (
                        <div key={index} className="rounded-lg border border-border bg-background p-2">
                          <p className="mb-1 text-[11px] font-bold text-muted-foreground">Border {index + 1}</p>
                          <div className="grid gap-1.5">
                            <PricingInput id={`${market.key}Entry${index + 1}Description`} label="Description" value={entry.description} onChange={setMarketEntry(market.key, index, "description")} placeholder="" />
                            <PricingInput id={`${market.key}Entry${index + 1}Price`} label="Price (₦)" value={entry.price} onChange={setMarketEntry(market.key, index, "price")} placeholder="Leave blank" type="number" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
          {phoneError && <p role="alert" className="text-sm font-medium text-destructive">{phoneError}</p>}
          <div className="flex gap-2">
            <button type="submit" id="saveBtn" className={primaryBtn}>{editId ? "Update Product" : "Save Product"}</button>
            {editId && <button type="button" onClick={reset} className="h-11 shrink-0 rounded-xl border border-border bg-card px-4 font-semibold hover:bg-muted">Cancel</button>}
          </div>
        </form>

        <div className="flex items-baseline justify-between">
          <h4 className="text-base font-bold">Current Inventory</h4>
          <span className="text-sm text-muted-foreground">{products.length} products</span>
        </div>
        <ul id="adminInventory" className="max-h-72 divide-y divide-border overflow-y-auto rounded-xl border border-border">
          {products.map((p) => (
            <li key={p.id} className={`flex items-center gap-3 px-3 py-2.5 ${editId === p.id ? "bg-accent-soft" : "bg-card"}`}>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.category} · from {formatPrice(lowestPrice(p))}</div>
              </div>
              <button type="button" onClick={() => edit(p)} aria-label={`Edit ${p.name}`} className="flex h-11 min-w-11 items-center gap-1 rounded-lg bg-secondary px-3 text-xs font-bold text-secondary-foreground hover:bg-success-soft"><Pencil className="size-3.5" />Edit</button>
              <button type="button" onClick={() => setPendingDelete(p)} aria-label={`Delete ${p.name}`} className="flex h-11 min-w-11 items-center gap-1 rounded-lg bg-destructive-soft px-3 text-xs font-bold text-destructive hover:bg-destructive/15"><Trash2 className="size-3.5" />Delete</button>
            </li>
          ))}
        </ul>
      </Shell>

      <AlertDialog open={!!pendingDelete} onOpenChange={(o) => !o && setPendingDelete(null)}>
        <AlertDialogContent className="w-[calc(100vw-1.5rem)] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{pendingDelete?.name}</strong>? It will also be removed from saved items.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (pendingDelete) {
                  if (editId === pendingDelete.id) reset();
                  onDelete(pendingDelete.id);
                }
                setPendingDelete(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
