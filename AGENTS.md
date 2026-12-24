<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep product date refreshes in the pure market module and apply them after hydration, preserving other stored fields and later updates so SSR remains consistent and visitor data stays intact.
- Self-hosting (Cloudflare Workers): `vite.config.ts` sets `nitro: { preset: "cloudflare-module" }` and root `wrangler.jsonc` holds the Worker name and `nodejs_compat`; `npm run build` writes `dist/server/wrangler.json` plus `.wrangler/deploy/config.json`, so `npx wrangler deploy` (or `npm run deploy`) uploads it. The Lovable sandbox overrides the preset with its own, so Lovable builds are unaffected.
- Firestore products use public REST reads and authenticated admin writes; keep new per-market ranges and three description/price entries in optional `marketPricing`, and update documents with field masks so unrelated and legacy fields remain intact. Why: shared admin changes must persist without replacing existing product data.
- Keep owner-confirmed duplicate Firestore document exclusions limited to public reads; never treat an app-side exclusion as a remote deletion.
- A city price of 0 means "Current price pending"; pending prices are skipped in cheapest/lowest logic. Why: owner wants unverified prices shown as pending, not guessed.
- Owner-set default prices (PRICES_SET_DATE) override older saved/Firebase records via applyOwnerPrices; owner-removed products are filtered by name in every read. Why: Firestore writes need an admin session the agent lacks.
- Price history lives on each product (`history` array, also in the Firestore doc) and is appended on every price-changing save; trends read only that. Why: trends must be real.
- Keep reusable controlled form inputs at module scope rather than declaring them inside a rendering component. Why: nested component identities change on each parent render and can drop input focus while typing.
