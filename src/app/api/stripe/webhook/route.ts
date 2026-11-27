import { NextResponse } from "next/server";
import { getOrder, live, saveOrder } from "@/lib/db";
import { verifyWebhook } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe > Developers > Webhooks > endpoint https://<domain>/api/stripe/webhook, event checkout.session.completed.
// Marks the order paid even if the guest closes the tab before coming back to the site.
export async function POST(req: Request) {
  const payload = await req.text();
  if (!live() || !verifyWebhook(payload, req.headers.get("stripe-signature"))) return NextResponse.json({ error: "bad signature" }, { status: 400 });
  const evt = JSON.parse(payload);
  if (evt.type === "checkout.session.completed" && evt.data?.object?.payment_status === "paid") {
    const o = await getOrder(String(evt.data.object.metadata?.order || ""));
    if (o && !o.paid) { o.paid = true; o.paidAt = new Date().toISOString(); await saveOrder(o); }
  }
  return NextResponse.json({ received: true });
}
