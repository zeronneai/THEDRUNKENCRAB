// Card payments with Stripe Checkout through the REST API (no SDK). The restaurant's own Stripe account: STRIPE_SECRET_KEY.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Order } from "./types";

export const stripeReady = () => Boolean(process.env.STRIPE_SECRET_KEY);

async function stripe(path: string, params?: Record<string, string>) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: params ? "POST" : "GET", cache: "no-store",
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: params ? new URLSearchParams(params).toString() : undefined,
  });
  const j = await res.json();
  if (!res.ok) throw new Error(j?.error?.message || `stripe ${res.status}`);
  return j;
}

/** Hosted payment page for one order. The guest comes back to /track/<id>. */
export async function createCheckout(o: Order, origin: string): Promise<string> {
  const s = await stripe("checkout/sessions", {
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(o.totals.total),
    "line_items[0][price_data][product_data][name]": `The Drunken Crab order ${o.number}`,
    "line_items[0][price_data][product_data][description]": o.lines.map((l) => `${l.qty} x ${l.name}`).join(", ").slice(0, 300),
    client_reference_id: o.id,
    "metadata[order]": o.id,
    "payment_intent_data[metadata][order]": o.id,
    ...(o.customer.email ? { customer_email: o.customer.email } : {}),
    success_url: `${origin}/track/${o.id}?session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/track/${o.id}?cancelled=1`,
  });
  return s.url as string;
}

/** True when that Checkout session belongs to the order and is paid. */
export async function sessionPaid(sessionId: string, orderId: string) {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return false;
  const s = await stripe(`checkout/sessions/${sessionId}`);
  return s.payment_status === "paid" && s.metadata?.order === orderId;
}

/** Verifies the Stripe-Signature header of a webhook. */
export function verifyWebhook(payload: string, header: string | null) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  if (!parts.t || !parts.v1 || Math.abs(Date.now() / 1000 - Number(parts.t)) > 600) return false;
  const expected = createHmac("sha256", secret).update(`${parts.t}.${payload}`).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
