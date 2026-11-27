import { NextResponse } from "next/server";
import { getOrder, live, saveOrder } from "@/lib/db";
import { sessionPaid, stripeReady } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Order status for the guest's tracking page. ?session=cs_... confirms a card payment when the guest returns from Stripe. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!live()) return NextResponse.json({ demo: true });
  try {
    const o = await getOrder(id);
    if (!o) return NextResponse.json({ error: "not found" }, { status: 404 });
    const session = new URL(req.url).searchParams.get("session");
    if (session && !o.paid && o.payMethod === "online" && stripeReady() && (await sessionPaid(session, o.id))) {
      o.paid = true; o.paidAt = new Date().toISOString();
      await saveOrder(o);
    }
    return NextResponse.json({ ok: true, order: o });
  } catch {
    return NextResponse.json({ error: "try again" }, { status: 500 });
  }
}
