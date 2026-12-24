import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SiteHeader } from "@/components/market/SiteNav";
import { useMarketStore } from "@/hooks/use-market-store";
import { formatNaira, priceTrend, type Product } from "@/lib/market";

export const Route = createFileRoute("/trends")({
  head: () => ({
    meta: [
      { title: "Price Trends — Market Pal" },
      { name: "description", content: "See how Nigerian market prices have moved over recent days." },
    ],
  }),
  component: Trends,
});

function Trends() {
  const { products } = useMarketStore();
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-extrabold">Price trends</h1>
        <p className="mt-2 text-muted-foreground">Average price across recorded markets, built from every saved price change.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => <TrendCard key={p.id} product={p} />)}
        </div>
      </main>
    </div>
  );
}

function TrendCard({ product }: { product: Product }) {
  const t = priceTrend(product.history);
  const short = product.name.replace(/\s*\(.*\)/, "");
  return (
    <article className="rounded-2xl border border-border bg-card p-4 shadow-card">
      <h2 className="font-bold">{product.name}</h2>
      {!t ? (
        <p className="mt-6 grid h-32 place-items-center rounded-xl bg-muted text-sm text-muted-foreground">Not enough data yet</p>
      ) : (
        <>
          <p className={`mt-1 flex items-center gap-1 text-sm font-semibold ${t.direction === "down" ? "text-destructive" : t.direction === "up" ? "text-primary" : "text-muted-foreground"}`}>
            {t.direction === "down" ? <ArrowDown className="size-4" /> : t.direction === "up" ? <ArrowUp className="size-4" /> : <Minus className="size-4" />}
            {t.direction === "flat" ? `${short} has held steady` : `${short} has ${t.direction === "down" ? "fallen" : "risen"} ${Math.abs(t.pct)}%`} over the past few days
          </p>
          <div className="mt-3 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={t.points}>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis hide domain={["auto", "auto"]} />
                <Tooltip formatter={(v: number) => formatNaira(Math.round(v))} />
                <Line type="monotone" dataKey="avg" stroke="var(--primary)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </article>
  );
}
