import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { buildLines, check, totals } from "@/lib/calc";
import { insertOrder, kvGet, live } from "@/lib/db";
import { SEED_MENU, SEED_SETTINGS } from "@/lib/menu";
import { createCheckout, stripeReady } from "@/lib/stripe";
import type { Draft, Order, Settings } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const s = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

/** Creates an order. Prices always come from the saved menu, never from the browser. */
export async function POST(req: Request) {
  if (!live()) return NextResponse.json({ demo: true }); // preview: the browser keeps the order
  const b = (await req.json().catch(() => null)) as Draft | null;
  if (!b || !Array.isArray(b.lines) || b.lines.length > 60) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const draft: Draft = {
    mode: b.mode === "delivery" ? "delivery" : "pickup", payMethod: b.payMethod === "online" ? "online" : "counter", tipPct: Number(b.tipPct) || 0,
    customer: { name: s(b.customer?.name, 80), phone: s(b.customer?.phone, 25), email: s(b.customer?.email, 120), address: s(b.customer?.address, 200), zip: s(b.customer?.zip, 10), notes: s(b.customer?.notes, 400) },
    lines: b.lines.map((l) => ({ itemId: s(l.itemId, 80), qty: Number(l.qty) || 1, choices: l.choices && typeof l.choices === "object" ? l.choices : {}, note: s(l.note, 200) })),
  };
  try {
    const [menu, saved] = await Promise.all([kvGet("menu", SEED_MENU), kvGet<Partial<Settings>>("settings", SEED_SETTINGS)]);
    const settings = { ...SEED_SETTINGS, ...saved };
    const built = buildLines(draft, menu);
    const err = built.error || check(draft, built.lines, settings) || (draft.payMethod === "online" && !stripeReady() ? "Card payments are not set up yet. Choose another option." : "");
    if (err) return NextResponse.json({ error: err }, { status: 400 });
    const order: Order = {
      id: randomBytes(12).toString("hex"), number: `DC-${randomBytes(2).toString("hex").toUpperCase()}`, created: new Date().toISOString(),
      mode: draft.mode, status: "new", payMethod: draft.payMethod, paid: false, paidAt: "", customer: draft.customer, lines: built.lines,
      totals: totals(built.lines, settings, draft.mode, draft.tipPct), etaMinutes: draft.mode === "delivery" ? settings.deliveryMinutes : settings.prepMinutes,
    };
    await insertOrder(order);
    const payUrl = order.payMethod === "online" ? await createCheckout(order, new URL(req.url).origin) : "";
    return NextResponse.json({ ok: true, id: order.id, payUrl });
  } catch (e) {
    return NextResponse.json({ error: "We could not place the order. Please try again or call us." , detail: String(e).slice(0, 120) }, { status: 500 });
  }
}
