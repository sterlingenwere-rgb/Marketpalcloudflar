import { Link } from "@tanstack/react-router";
import { ShoppingBasket } from "lucide-react";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Prices" },
  { to: "/trends", label: "Price Trends" },
] as const;

/** The three main pages; shared by every page header. */
export function SiteLinks({ className = "", onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <>
      {LINKS.map((l) => (
        <Link key={l.to} to={l.to} onClick={onNavigate} activeOptions={{ exact: true }}
          className={`flex h-11 items-center rounded-lg px-3 text-sm font-semibold text-foreground/80 hover:bg-muted hover:text-primary data-[status=active]:text-primary data-[status=active]:underline underline-offset-4 ${className}`}>
          {l.label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-accent"><ShoppingBasket className="size-5" /></span>
          <span className="hidden font-display text-base font-extrabold text-primary-deep sm:block">Market Pal</span>
        </Link>
        <nav className="flex items-center" aria-label="Main"><SiteLinks className="px-2 sm:px-3" /></nav>
      </div>
    </header>
  );
}
