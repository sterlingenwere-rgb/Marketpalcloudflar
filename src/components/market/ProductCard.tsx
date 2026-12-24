import { Beef, CalendarDays, Carrot, Droplet, Fish, Heart, MessageCircle, ShoppingBasket, Star, Store, Wheat, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { MARKETS, contactLinks, formatNaira, formatPrice, priceSummary, type Product } from "@/lib/market";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  Fish,
  Meat: Beef,
  Grains: Wheat,
  Vegetables: Carrot,
  Oils: Droplet,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? ShoppingBasket;
  return <Icon className={className} aria-hidden />;
}

export function PriceRow({ product, labels = "short" }: { product: Pick<Product, "lagos" | "aba" | "ph">; labels?: "short" | "label" }) {
  const { min, cheapest } = priceSummary(product);
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {MARKETS.map((m) => {
        const low = cheapest.length > 0 && product[m.key] === min;
        return (
          <div
            key={m.key}
            className={cn(
              "rounded-xl border px-2 py-2.5 text-center",
              low ? "border-primary/30 bg-success-soft" : "border-border bg-muted/60",
            )}
          >
            <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {labels === "short" ? m.short : m.label}
            </div>
            <div className={cn("tabular mt-0.5 font-bold", product[m.key] > 0 ? "text-[15px]" : "text-[11px] leading-tight text-muted-foreground", low ? "text-primary" : "text-foreground")}>
              {formatPrice(product[m.key])}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ProductCard({
  product,
  isFav,
  onToggleFav,
  onDetails,
  onPriceDetails,
}: {
  product: Product;
  isFav: boolean;
  onToggleFav: () => void;
  onDetails: () => void;
  onPriceDetails: () => void;
}) {
  const [variantIdx, setVariantIdx] = useState(0);
  const variant = product.variants?.[variantIdx];
  const prices = variant ?? product;
  const s = priceSummary(prices);
  const contact = contactLinks(product, product.name);
  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-card shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start gap-3 p-4 pb-3">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
          <CategoryIcon category={product.category} className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-primary">{product.category}</span>
          <h3 className="text-[17px] font-bold leading-snug text-foreground">{product.name}</h3>
        </div>
        <button
          type="button"
          onClick={onToggleFav}
          aria-pressed={isFav}
          aria-label={isFav ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full border transition-colors active:scale-95",
            isFav ? "border-destructive/30 bg-destructive-soft text-destructive" : "border-border bg-card text-muted-foreground hover:text-destructive",
          )}
        >
          <Heart className={cn("size-[18px]", isFav && "fill-current")} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 pb-3 text-[13px] text-muted-foreground">
        <span className="flex min-w-0 items-center gap-1.5"><Store className="size-3.5 shrink-0" /><span className="truncate">{product.seller}</span></span>
        <span className="flex items-center gap-1 font-semibold text-accent-foreground"><Star className="size-3.5 fill-accent text-accent" />{product.rating}</span>
      </div>

      <div className="px-4">
        {product.variants?.length ? (
          <label className="mb-2 block">
            <span className="mb-1 block text-[12px] font-semibold text-muted-foreground">Choose type</span>
            <select value={variantIdx} onChange={(e) => setVariantIdx(Number(e.target.value))} className="h-11 w-full rounded-xl border border-input bg-card px-3 text-sm font-semibold">
              {product.variants.map((v, i) => <option key={v.name} value={i}>{v.name}</option>)}
            </select>
          </label>
        ) : null}
        <PriceRow product={prices} />
      </div>

      <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
        {s.cheapest.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-[12px] font-bold text-accent-foreground">
            Lowest in {s.cheapest.join(" & ")}
          </span>
        )}
        {s.savings > 0 && (
          <span className="text-[12px] font-semibold text-primary">
            Save {formatNaira(s.savings)} ({s.savingsPct}%) vs highest
          </span>
        )}
      </div>

      <div className="mt-auto border-t border-border px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <CalendarDays className="size-3.5" />Updated {product.updated}
          </span>
          {contact.whatsapp && (
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp the seller of ${product.name}`}
              className="grid size-11 place-items-center rounded-xl border border-border bg-card text-primary transition-colors hover:bg-secondary"
            >
              <MessageCircle className="size-5" aria-hidden />
            </a>
          )}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDetails}
            className="h-11 rounded-xl border border-border bg-card px-2 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary active:scale-[0.98]"
          >
            View Details
          </button>
          <button
            type="button"
            onClick={onPriceDetails}
            className="h-11 rounded-xl bg-primary px-2 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary-deep active:scale-[0.98]"
          >
            View Price Details
          </button>
        </div>
      </div>
    </article>
  );
}
