import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Check,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Store,
  Zap,
} from "lucide-react";
import market1 from "@/assets/market-1.jpg";
import market2 from "@/assets/market-2.jpg";

const TITLE = "Market Pal — Know Market Prices Before You Go";
const DESC = "Compare foodstuff prices across Lagos, Aba and Port Harcourt markets before you budget and shop.";

/** Real shopper reviews only; the section stays hidden while this is empty. */
const REVIEWS: { name: string; city: string; text: string }[] = [];

const BENEFITS = [
  { icon: Zap, title: "Real-time data", detail: "Check the latest prices from markets." },
  { icon: BarChart3, title: "Price trends", detail: "See how prices move over time." },
  { icon: Store, title: "Multiple markets", detail: "Compare Lagos, Aba and Port Harcourt." },
  { icon: Smartphone, title: "Mobile friendly", detail: "Plan your shopping wherever you are." },
  { icon: ShieldCheck, title: "Trusted information", detail: "Make better-informed decisions." },
];

const MARKETS = [
  { name: "Lagos", note: "Compare prices before you shop", image: market1, position: "object-[25%_center]" },
  { name: "Aba", note: "See what local markets offer", image: market2, position: "object-[50%_center]" },
  { name: "Port Harcourt", note: "Plan your market budget", image: market1, position: "object-[75%_center]" },
];

export const Route = createFileRoute("/")({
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
  component: Landing,
});

function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Market Pal home">
      <span className="grid size-10 place-items-center rounded-full border border-accent/70 bg-primary text-accent">
        <ShoppingBasket className="size-6" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-extrabold text-primary-foreground">Market <span className="text-accent">Pal</span></span>
        <span className="hidden text-[10px] text-primary-foreground/75 sm:block">Compare · Save · Shop Smart</span>
      </span>
    </Link>
  );
}

function PriceNavLink({ children = "Prices" }: { children?: string }) {
  return (
    <Link to="/products" className="flex h-11 items-center whitespace-nowrap px-2 text-sm font-semibold text-primary-foreground/90 transition-colors hover:text-accent">
      {children}
    </Link>
  );
}

function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-primary-foreground/10 bg-primary-deep text-primary-foreground">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          <Link to="/" activeOptions={{ exact: true }} className="flex h-11 items-center border-b-2 border-accent px-3 text-sm font-semibold text-accent">Home</Link>
          <PriceNavLink />
          <Link to="/trends" className="flex h-11 items-center whitespace-nowrap px-2 text-sm font-semibold text-primary-foreground/90 transition-colors hover:text-accent">Price Trends</Link>
          <a href="#about" className="flex h-11 items-center px-2 text-sm font-semibold text-primary-foreground/90 transition-colors hover:text-accent">About</a>
          <a href="#contact" className="flex h-11 items-center px-2 text-sm font-semibold text-primary-foreground/90 transition-colors hover:text-accent">Contact</a>
        </nav>
        <Link to="/products" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent px-4 text-sm font-extrabold text-accent-foreground transition-transform hover:scale-[1.02]">
          Check prices <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-primary-foreground/10 px-4 lg:hidden" aria-label="Mobile">
        <Link to="/" activeOptions={{ exact: true }} className="flex h-11 shrink-0 items-center border-b-2 border-accent px-3 text-sm font-semibold text-accent">Home</Link>
        <PriceNavLink />
        <Link to="/trends" className="flex h-11 shrink-0 items-center whitespace-nowrap px-2 text-sm font-semibold text-primary-foreground/90">Price Trends</Link>
        <a href="#about" className="flex h-11 shrink-0 items-center px-2 text-sm font-semibold text-primary-foreground/90">About</a>
        <a href="#contact" className="flex h-11 shrink-0 items-center px-2 text-sm font-semibold text-primary-foreground/90">Contact</a>
      </nav>
    </header>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingHeader />

      <main>
        <section className="relative isolate overflow-hidden bg-primary-deep text-primary-foreground">
          <div className="mx-auto grid max-w-7xl md:min-h-[590px] md:grid-cols-[1.02fr_.98fr]">
            <div className="relative z-10 px-4 py-12 sm:px-6 sm:py-16 md:py-20">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-xs font-semibold">
                <span className="size-2 rounded-full bg-accent" /> Nigeria’s market price comparison platform
              </p>
              <h1 className="mt-5 max-w-2xl font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl lg:text-6xl">
                Know the price before you go <span className="text-accent">to market.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
                Compare foodstuff prices across Lagos, Aba and Port Harcourt. Get the best deals, avoid overpaying and save more money.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/products" className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-5 font-extrabold text-accent-foreground transition-transform hover:scale-[1.02]">
                  See today’s prices <ArrowRight className="size-4" aria-hidden />
                </Link>
                <a href="#how-it-works" className="inline-flex h-12 items-center gap-2 rounded-full border border-primary-foreground/50 px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10">
                  <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-foreground"><ArrowRight className="size-3" aria-hidden /></span>
                  How it works
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-primary-foreground/90 sm:text-sm">
                <span className="inline-flex items-center gap-2"><Store className="size-4 text-accent" aria-hidden /> 3 markets compared</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-accent" aria-hidden /> Price updates</span>
                <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-accent" aria-hidden /> Lagos · Aba · PH</span>
              </div>
            </div>

            <div className="relative mx-4 mb-5 min-h-[350px] overflow-hidden rounded-lg sm:mx-6 sm:min-h-[430px] md:absolute md:inset-y-0 md:right-0 md:mx-0 md:mb-0 md:w-[49%] md:rounded-none">
              <img src={market2} alt="A Nigerian market woman with fresh produce" className="absolute inset-0 size-full object-cover object-[48%_center]" />
              <div className="absolute inset-0 bg-primary-deep/20" />
              <div className="absolute bottom-4 right-3 w-[min(52%,220px)] rounded-[1.35rem] border-[5px] border-foreground/80 bg-card p-2 text-card-foreground shadow-lift sm:bottom-7 sm:right-6">
                <div className="rounded-lg border border-border bg-background p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary"><ShoppingBasket className="size-4" aria-hidden /> Market Pal</span>
                    <span className="size-2 rounded-full bg-primary" />
                  </div>
                  <p className="mt-4 text-sm font-extrabold leading-tight">Compare prices across markets</p>
                  <div className="mt-3 flex h-9 items-center justify-between rounded-md border border-border bg-card px-2 text-xs font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3.5 text-primary" aria-hidden /> Lagos</span>
                    <span aria-hidden>⌄</span>
                  </div>
                  <Link to="/products" className="mt-2 flex h-9 items-center justify-center gap-1 rounded-md bg-primary text-xs font-bold text-primary-foreground">
                    Check prices <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                  <p className="mt-4 text-[10px] font-bold text-foreground">Popular products</p>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center gap-2 rounded-md bg-muted p-2">
                      <span className="grid size-7 place-items-center rounded bg-accent-soft text-primary"><Store className="size-4" aria-hidden /></span>
                      <span className="min-w-0"><span className="block text-[10px] font-bold">Tomatoes</span><span className="block text-[9px] text-muted-foreground">Current price pending</span></span>
                    </div>
                    <div className="flex items-center gap-2 rounded-md bg-muted p-2">
                      <span className="grid size-7 place-items-center rounded bg-success-soft text-primary"><ShoppingBasket className="size-4" aria-hidden /></span>
                      <span className="min-w-0"><span className="block text-[10px] font-bold">Rice</span><span className="block text-[9px] text-muted-foreground">Current price pending</span></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-card">
          <div className="mx-auto grid max-w-7xl gap-7 px-4 py-12 sm:px-6 md:grid-cols-[1fr_.9fr_1.15fr] md:items-center md:py-14">
            <div>
              <p className="inline-flex rounded-full bg-destructive-soft px-3 py-1 text-xs font-bold text-destructive">The problem</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight">Market prices keep <span className="text-destructive">changing.</span></h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">From rising prices to sudden market changes, it’s hard to know what to expect. Many people end up paying more, while others miss better deals.</p>
            </div>
            <img src={market1} alt="A busy Nigerian market with produce and food staples" loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover shadow-card" />
            <div id="about">
              <p className="inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-primary">Our solution</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight text-primary">Market Pal</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Your trusted market price checker, built for everyday Nigerians. Get accurate, up-to-date prices, compare markets and plan your shopping better.</p>
              <Link to="/products" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-deep">
                Explore prices <ArrowRight className="size-4" aria-hidden />
              </Link>
              <blockquote className="mt-5 border-l-2 border-accent pl-3 text-xs leading-relaxed text-muted-foreground">
                “Knowing the price before you go should not be a luxury.” <span className="mt-1 block font-bold text-foreground">— Sterling Enwere, Founder</span>
              </blockquote>
            </div>
          </div>
        </section>

        <section className="bg-primary-deep text-primary-foreground">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
            <h2 className="text-center font-display text-2xl font-extrabold">Why choose <span className="text-accent">Market Pal?</span></h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {BENEFITS.map(({ icon: Icon, title, detail }) => (
                <div key={title} className="rounded-lg border border-primary-foreground/15 bg-primary-foreground/5 px-4 py-5 text-center">
                  <Icon className="mx-auto size-6 text-accent" aria-hidden />
                  <h3 className="mt-3 text-sm font-extrabold">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-primary-foreground/75">{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-card">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-[.8fr_2.2fr] md:items-center md:py-14">
            <div>
              <p className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent-foreground">Our coverage</p>
              <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight">Major markets across Nigeria</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Compare foodstuff prices from the markets that matter to your budget.</p>
              <Link to="/products" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground">
                View all prices <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {MARKETS.map((market) => (
                <Link key={market.name} to="/products" className="group relative isolate flex aspect-[1.12/1] min-h-40 items-end overflow-hidden rounded-lg bg-primary-deep text-primary-foreground shadow-card">
                  <img src={market.image} alt={`Nigerian market scene for ${market.name} price coverage`} loading="lazy" className={`absolute inset-0 -z-10 size-full object-cover transition-transform duration-300 group-hover:scale-105 ${market.position}`} />
                  <div className="absolute inset-0 -z-10 bg-primary-deep/55" />
                  <div className="p-4">
                    <h3 className="font-display text-xl font-extrabold">{market.name}</h3>
                    <p className="mt-0.5 text-xs text-primary-foreground/90">{market.note}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {REVIEWS.length > 0 && (
          <section className="bg-primary-deep text-primary-foreground">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
              <h2 className="text-center font-display text-2xl font-extrabold">What our <span className="text-accent">users say</span></h2>
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {REVIEWS.map((review) => (
                  <figure key={review.name} className="rounded-lg border border-primary-foreground/15 bg-primary-foreground/5 p-5">
                    <blockquote className="text-sm leading-relaxed">“{review.text}”</blockquote>
                    <figcaption className="mt-4 text-xs font-semibold text-accent">{review.name} · {review.city}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="relative isolate overflow-hidden bg-primary-deep text-primary-foreground">
          <img src={market2} alt="A market vendor and fresh produce" loading="lazy" className="absolute inset-0 -z-10 size-full object-cover object-[30%_center] opacity-35" />
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 py-8 sm:px-6 sm:py-10 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"><ShoppingBasket className="size-8" aria-hidden /></span>
              <div>
                <h2 className="font-display text-2xl font-extrabold">Start checking prices today!</h2>
                <p className="mt-1 text-sm text-primary-foreground/85">Make smarter decisions. Save more money.</p>
              </div>
            </div>
            <Link to="/products" className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-5 font-extrabold text-accent-foreground transition-transform hover:scale-[1.02]">
              Check prices now <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer id="contact" className="bg-primary-deep text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[1.2fr_.8fr_1fr] md:items-center">
          <div><Brand /><p className="mt-3 max-w-xs text-xs leading-relaxed text-primary-foreground/70">Compare · Save · Shop Smart</p></div>
          <nav className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold" aria-label="Footer">
            <Link to="/" className="flex h-11 items-center">Home</Link>
            <Link to="/products" className="flex h-11 items-center">Prices</Link>
            <Link to="/trends" className="flex h-11 items-center">Price Trends</Link>
            <a href="#about" className="flex h-11 items-center">About</a>
          </nav>
          <div className="grid gap-2 text-xs text-primary-foreground/85">
            <a href="tel:+2349017509043" className="flex min-h-11 items-center gap-2"><Check className="size-4 text-accent" aria-hidden /> +234 901 750 9043</a>
            <a href="mailto:sterlingenwere@gmail.com" className="flex min-h-11 items-center gap-2"><Check className="size-4 text-accent" aria-hidden /> sterlingenwere@gmail.com</a>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-primary-foreground/65 sm:px-6 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 Market Pal. All rights reserved.</span>
            <span>Together for a smarter Nigeria</span>
          </div>
        </div>
      </footer>
    </div>
  );
}