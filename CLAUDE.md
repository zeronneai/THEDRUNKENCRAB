# The Drunken Crab: rules for this repo
- Next.js 15 + Tailwind. Self contained: own ordering, payments (Stripe Checkout) and staff portal. Storage is Supabase through REST (src/lib/db.ts).
- No env vars = preview mode: the browser keeps menu edits, orders, inventory and invoices (src/lib/store.ts) and the card step is simulated.
- Never use em dashes or long dashes in any text.
- Never invent prices, hours, phones or reviews. Starting menu: src/lib/menu.ts (from the restaurant's live menu). Unverified items are marked `// CONFIRM`.
- Prices are always computed on the server from the saved menu (src/lib/calc.ts is shared by browser and server). Never trust totals sent by the browser.
- Public pages are bilingual with `<T en es />` (src/lib/lang.tsx).
- Keep Vercel Web Analytics in the root layout. "Vercel" must not appear in copy guests can see.
- Business info lives only in src/lib/site.ts.
