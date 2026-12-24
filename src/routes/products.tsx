import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Heart, Lock, Menu, Search, ShoppingBasket, X } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useMarketStore } from "@/hooks/use-market-store";
import { CATEGORIES, filterProducts, marketStats, type Product } from "@/lib/market";
import { ProductCard } from "@/components/market/ProductCard";
import { AdminAuthDialog, AdminDashboardDialog, DetailsDialog, InfoDialog, PriceDetailsDialog, type InfoKind } from "@/components/market/Dialogs";
import { cn } from "@/lib/utils";
import { SiteLinks } from "@/components/market/SiteNav";
import marketPhoto from "@/assets/market-2.jpg";

const TITLE = "Market Pal — Today's Market Prices";
const DESC = "Compare foodstuff prices across Lagos, Aba and Port Harcourt markets and make smarter shopping decisions.";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MarketPal,
});

function MarketPal() {
  const { products, favorites, cloudError, cloudLoaded, toggleFavorite, upsert, remove, adminStatus, setAdminToken } = useMarketStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [favsOnly, setFavsOnly] = useState(false);
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const [priceDetailsId, setPriceDetailsId] = useState<number | null>(null);
  const [info, setInfo] = useState<InfoKind | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const catRowRef = useRef<HTMLDivElement>(null);
  const [catMore, setCatMore] = useState(false);
  const updateCatScroll = () => {
    const el = catRowRef.current;
    setCatMore(!!el && el.scrollWidth - el.clientWidth - el.scrollLeft > 8);
  };
  useEffect(() => {
    updateCatScroll();
    window.addEventListener("resize", updateCatScroll);
    // Chips measure differently once display fonts load.
    document.fonts?.ready.then(updateCatScroll).catch(() => {});
    return () => window.removeEventListener("resize", updateCatScroll);
  }, []);
  const scrollCats = () => catRowRef.current?.scrollBy({ left: 240, behavior: "smooth" });

  const filtered = useMemo(
    () => filterProducts(products, { search, category, favoritesOnly: favsOnly, favorites }),
    [products, search, category, favsOnly, favorites],
  );
  const stats = marketStats(products);
  const details: Product | null = products.find((p) => p.id === detailsId) ?? null;
  const priceDetails: Product | null = products.find((p) => p.id === priceDetailsId) ?? null;

  const openInfo = (k: InfoKind) => { setMenuOpen(false); setInfo(k); };
  const navItems: { k: InfoKind; label: string }[] = [
    { k: "about", label: "About Us" },
    { k: "contact", label: "Contact" },
    { k: "terms", label: "Terms" },
  ];

  const SavedButton = ({ className }: { className?: string }) => (
    <button
      type="button"
      onClick={() => { setFavsOnly((v) => !v); setMenuOpen(false); }}
      aria-pressed={favsOnly}
      className={cn(
        "flex h-11 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors",
        favsOnly ? "border-primary bg-primary text-primary-foreground" : "border-accent/60 bg-accent-soft text-accent-foreground hover:border-accent",
        className,
      )}
    >
      <Heart className={cn("size-4", favsOnly ? "fill-current" : "fill-destructive text-destructive")} />
      Saved <span id="favCount" className="tabular rounded-full bg-card/80 px-1.5 text-xs text-foreground">{favorites.length}</span>
    </button>
  );

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <a href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-accent sm:size-10"><ShoppingBasket className="size-5" /></span>
            <span className="min-w-0 leading-tight">
              <span className="block whitespace-nowrap font-display text-base font-extrabold text-primary-deep sm:text-lg">Market Pal</span>
              <span className="block whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.14em] text-accent-foreground/70 sm:text-[10px]">Price Comparison</span>
            </span>
          </a>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            <SiteLinks />
            {navItems.map((n) => (
              <button key={n.k} type="button" onClick={() => openInfo(n.k)} className="h-11 rounded-lg px-3 text-sm font-semibold text-foreground/80 hover:bg-muted hover:text-primary">{n.label}</button>
            ))}
            <SavedButton className="ml-2" />
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <SavedButton />
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <button type="button" aria-label="Open menu" className="grid size-11 place-items-center rounded-full border border-border bg-card"><Menu className="size-5" /></button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72 p-0">
                <SheetTitle className="border-b border-border px-5 py-4 text-left font-display">Menu</SheetTitle>
                <nav className="grid p-3" aria-label="Mobile">
                  <SiteLinks className="h-12 text-base" onNavigate={() => setMenuOpen(false)} />
                  {navItems.map((n) => (
                    <button key={n.k} type="button" onClick={() => openInfo(n.k)} className="h-12 rounded-xl px-3 text-left text-base font-semibold hover:bg-muted">{n.label}</button>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-primary-deep text-primary-foreground">
        <img src={marketPhoto} alt="" aria-hidden="true" className="absolute inset-0 -z-10 size-full object-cover object-[48%_center]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-primary-deep/90 via-primary-deep/65 to-primary-deep/40" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-14 pt-10 sm:pt-14">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-accent" /> Lagos · Aba · Port Harcourt
          </p>
          <h1 className="max-w-2xl text-[2.1rem] font-extrabold leading-[1.05] sm:text-5xl">
            Know Your Market. <span className="text-accent">Save Your Money.</span>
          </h1>
          <p className="mt-3 max-w-xl text-base text-primary-foreground/80 sm:text-lg">
            Compare prices across Nigerian markets and make smarter shopping decisions.
          </p>
          <label className="relative mt-6 block max-w-xl">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-primary" />
            <input
              id="searchInput"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search e.g. Croaker, Rice, Garri"
              className="h-14 w-full rounded-2xl border-0 bg-card pl-12 pr-4 text-base text-foreground shadow-lift outline-none placeholder:text-muted-foreground focus:ring-4 focus:ring-accent/40"
            />
          </label>
          <dl className="mt-7 grid max-w-xl grid-cols-3 gap-2">
            {[
              { v: stats.products, l: "Products" },
              { v: stats.markets, l: "Cities compared" },
              { v: stats.sellers, l: "Sellers listed" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl border border-primary-foreground/15 bg-primary-foreground/5 px-3 py-2.5">
                <dt className="text-[11px] font-medium text-primary-foreground/70">{s.l}</dt>
                <dd className="tabular font-display text-2xl font-extrabold">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <main className="mx-auto -mt-6 max-w-6xl px-4 pb-16">
        <div className="relative">
          <div ref={catRowRef} onScroll={updateCatScroll} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-4" role="tablist" aria-label="Categories">
            {CATEGORIES.map((c) => {
              const active = category === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => { setCategory(c.value); setFavsOnly(false); }}
                  className={cn(
                    "h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold shadow-card transition-colors",
                    active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-primary",
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          {catMore && (
            <button
              type="button"
              onClick={scrollCats}
              aria-label="More categories — swipe or tap to reveal"
              className="absolute bottom-4 right-0 grid h-11 w-12 place-items-center rounded-l-full bg-gradient-to-r from-transparent via-background/90 to-background text-foreground"
            >
              <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift"><ChevronRight className="size-4" /></span>
            </button>
          )}
        </div>

        {cloudError && <p role="alert" className="mb-4 text-sm text-destructive">{cloudError}</p>}
        {cloudLoaded && <p className="mb-3 text-xs text-muted-foreground">Products are shared from Firebase. Prices are recorded estimates.</p>}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground">
            Showing <strong className="text-foreground">{filtered.length}</strong> {filtered.length === 1 ? "product" : "products"}
            {favsOnly && " from your saved items"}. Prices are recorded estimates — check each date.
          </p>
          {favsOnly && (
            <button type="button" onClick={() => setFavsOnly(false)} className="flex h-9 items-center gap-1 rounded-full bg-secondary px-3 text-sm font-semibold text-secondary-foreground">
              <X className="size-4" /> Show all
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <ShoppingBasket className="mb-3 size-10 text-muted-foreground" />
            <p className="font-semibold">No products found matching your criteria.</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search or category.</p>
          </div>
        ) : (
          <div id="productGrid" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isFav={favorites.includes(p.id)}
                onToggleFav={() => toggleFavorite(p.id)}
                onDetails={() => setDetailsId(p.id)}
                onPriceDetails={() => setPriceDetailsId(p.id)}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-10 text-center text-sm text-muted-foreground">
          <p className="font-display text-base font-bold text-primary-deep">Market Pal</p>
          <p className="mt-1">&copy; 2024 Market Pal. Smart Nigerian Market Price Comparison.</p>
          <div className="my-5 flex flex-wrap justify-center gap-1">
            {navItems.map((n) => (
              <button key={n.k} type="button" onClick={() => openInfo(n.k)} className="h-11 rounded-lg px-3 font-semibold hover:bg-muted hover:text-primary">{n.label}</button>
            ))}
          </div>
          <button type="button" onClick={() => setAuthOpen(true)} className="inline-flex h-11 items-center gap-1.5 rounded-lg px-3 font-semibold text-accent-foreground hover:bg-accent-soft">
            <Lock className="size-4" /> Admin Area
          </button>
        </div>
      </footer>

      <DetailsDialog product={details} onClose={() => setDetailsId(null)} />
      <PriceDetailsDialog product={priceDetails} onClose={() => setPriceDetailsId(null)} />
      <InfoDialog kind={info} onClose={() => setInfo(null)} />
      <AdminAuthDialog open={authOpen} onOpenChange={setAuthOpen} onSuccess={(token) => { setAdminToken(token); setAuthOpen(false); setAdminOpen(true); }} />
      <AdminDashboardDialog open={adminOpen} onOpenChange={setAdminOpen} products={products} onSave={upsert} onDelete={remove} status={adminStatus} />
    </div>
  );
}
