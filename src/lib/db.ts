// Server side storage: Supabase (Postgres + Storage) through its REST API. No SDK needed.
// Without SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY the site runs in preview: the browser keeps the data (see store.ts).
import type { Order } from "./types";

const URL_ = () => (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const KEY = () => process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export const live = () => Boolean(URL_() && KEY());

async function sb(path: string, init: RequestInit & { prefer?: string } = {}) {
  const res = await fetch(`${URL_()}/rest/v1/${path}`, {
    ...init, cache: "no-store",
    headers: { apikey: KEY(), Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json", ...(init.prefer ? { Prefer: init.prefer } : {}) },
  });
  if (!res.ok) throw new Error(`db ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

/** Small JSON documents: menu, settings, inventory, moves, invoices. */
export async function kvGet<T>(key: string, fallback: T): Promise<T> {
  const rows = (await sb(`kv?key=eq.${encodeURIComponent(key)}&select=value`)) as { value: T }[];
  return rows?.[0]?.value ?? fallback;
}
export async function kvSet(key: string, value: unknown) {
  await sb("kv?on_conflict=key", { method: "POST", prefer: "resolution=merge-duplicates,return=minimal", body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }) });
}

export async function insertOrder(o: Order) {
  await sb("orders", { method: "POST", prefer: "return=minimal", body: JSON.stringify({ id: o.id, created_at: o.created, status: o.status, paid: o.paid, data: o }) });
}
export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[a-f0-9]{24}$/.test(id)) return null;
  const rows = (await sb(`orders?id=eq.${id}&select=data`)) as { data: Order }[];
  return rows?.[0]?.data || null;
}
export async function saveOrder(o: Order) {
  await sb(`orders?id=eq.${o.id}`, { method: "PATCH", prefer: "return=minimal", body: JSON.stringify({ status: o.status, paid: o.paid, data: o }) });
}
export async function listOrders(days = 14): Promise<Order[]> {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const rows = (await sb(`orders?created_at=gte.${since}&select=data&order=created_at.desc&limit=400`)) as { data: Order }[];
  return (rows || []).map((r) => r.data);
}

/** Saves a photo (data URL) in the public "menu" bucket and returns its URL. */
export async function uploadPhoto(dataUrl: string): Promise<string> {
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) throw new Error("bad image");
  const bytes = Buffer.from(m[2], "base64");
  if (bytes.length > 1_500_000) throw new Error("image too large");
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${m[1].split("/")[1].replace("jpeg", "jpg")}`;
  const res = await fetch(`${URL_()}/storage/v1/object/menu/${name}`, { method: "POST", headers: { apikey: KEY(), Authorization: `Bearer ${KEY()}`, "Content-Type": m[1], "Cache-Control": "31536000" }, body: bytes });
  if (!res.ok) throw new Error(`upload ${res.status}`);
  return `${URL_()}/storage/v1/object/public/menu/${name}`;
}
