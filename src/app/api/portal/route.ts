import { NextResponse } from "next/server";
import { getOrder, kvGet, kvSet, listOrders, live, saveOrder, uploadPhoto } from "@/lib/db";
import { SEED_MENU, SEED_SETTINGS } from "@/lib/menu";
import { sessionFrom } from "@/lib/portal-auth";
import { stripeReady } from "@/lib/stripe";
import type { Menu, OrderStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Staff (PIN): orders, sold out switches and inventory counts. Owner: everything (prices, photos, payments, invoices).
const KEYS = ["menu", "settings", "inventory", "moves", "invoices"] as const;
type Key = (typeof KEYS)[number];
const STAFF_READ: Key[] = ["menu", "inventory", "moves"];
const STAFF_WRITE: Key[] = ["inventory", "moves"];
const FALLBACK: Record<Key, unknown> = { menu: SEED_MENU, settings: SEED_SETTINGS, inventory: [], moves: [], invoices: [] };
const STATUSES: OrderStatus[] = ["new", "preparing", "ready", "out", "done", "cancelled"];
const no = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const s = sessionFrom(req);
  if (!s) return no("login", 401);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = String(b.action || "");
  const owner = s.role === "owner";
  if (action === "me") return NextResponse.json({ ok: true, name: s.name, role: s.role, demo: !live(), card: live() ? stripeReady() : true });
  if (!live()) return NextResponse.json({ ok: true, demo: true }); // preview: the browser keeps every change

  try {
    switch (action) {
      case "get": {
        const key = String(b.key) as Key;
        if (!KEYS.includes(key) || (!owner && !STAFF_READ.includes(key))) return no("Solo el dueño puede ver esto", 403);
        return NextResponse.json({ ok: true, value: await kvGet(key, FALLBACK[key]) });
      }
      case "set": {
        const key = String(b.key) as Key;
        if (!KEYS.includes(key) || (!owner && !STAFF_WRITE.includes(key))) return no("Solo el dueño puede cambiar esto", 403);
        if (JSON.stringify(b.value ?? null).length > 900_000) return no("Demasiado grande");
        await kvSet(key, b.value);
        return NextResponse.json({ ok: true });
      }
      case "item_available": { // staff can mark an item sold out without touching prices
        const menu = await kvGet<Menu>("menu", SEED_MENU);
        const item = menu.items.find((i) => i.id === b.id);
        if (!item) return no("not found", 404);
        item.available = Boolean(b.available);
        await kvSet("menu", menu);
        return NextResponse.json({ ok: true });
      }
      case "orders":
        return NextResponse.json({ ok: true, orders: await listOrders(Number(b.days) || 14) });
      case "order_update": {
        const o = await getOrder(String(b.id));
        if (!o) return no("not found", 404);
        if (b.status !== undefined) { if (!STATUSES.includes(b.status as OrderStatus)) return no("bad status"); o.status = b.status as OrderStatus; }
        if (b.paid !== undefined) { o.paid = Boolean(b.paid); o.paidAt = o.paid ? new Date().toISOString() : ""; }
        await saveOrder(o);
        return NextResponse.json({ ok: true, order: o });
      }
      case "upload":
        if (!owner) return no("Solo el dueño puede subir fotos", 403);
        return NextResponse.json({ ok: true, url: await uploadPhoto(String(b.dataUrl || "")) });
      default:
        return no("unknown action");
    }
  } catch (e) {
    return no(String(e).slice(0, 160), 500);
  }
}
