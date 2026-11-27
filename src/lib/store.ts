"use client";
// Browser data layer. Live: talks to the API (database + Stripe). Preview: same screens, but everything is kept in this
// browser (localStorage) so the whole flow can be shown end to end with nothing connected: order, pay, kitchen, menu edits.
import { buildLines, check, totals } from "./calc";
import { SEED_MENU, SEED_SETTINGS } from "./menu";
import { api } from "./portal-client";
import type { Draft, InvItem, InvMove, Invoice, Menu, Order, Settings } from "./types";

export type Shop = { demo: boolean; card: boolean; menu: Menu; settings: Settings };
const K = (k: string) => `tdc_${k}`;
const read = <T,>(k: string, fb: T): T => { try { const v = localStorage.getItem(K(k)); return v ? (JSON.parse(v) as T) : fb; } catch { return fb; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(K(k), JSON.stringify(v)); window.dispatchEvent(new Event("tdc-store")); } catch {} };
const rid = (n = 12) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

let shopP: Promise<Shop> | null = null;
export function loadShop(fresh = false): Promise<Shop> {
  if (!shopP || fresh) {
    shopP = fetch("/api/shop", { cache: "no-store" }).then((r) => r.json()).then((j: Shop) =>
      j.demo ? { ...j, menu: read("menu", j.menu), settings: { ...j.settings, ...read<Partial<Settings>>("settings", {}) } } : j,
    ).catch(() => ({ demo: true, card: true, menu: read("menu", SEED_MENU), settings: { ...SEED_SETTINGS, ...read<Partial<Settings>>("settings", {}) } }));
  }
  return shopP;
}
const isDemo = () => loadShop().then((s) => s.demo);

/* ---------- guest: orders ---------- */
export async function placeOrder(draft: Draft): Promise<{ id: string; payUrl: string }> {
  if (!(await isDemo())) {
    const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Error");
    return { id: j.id, payUrl: j.payUrl || "" };
  }
  const shop = await loadShop(true);
  const built = buildLines(draft, shop.menu);
  const err = built.error || check(draft, built.lines, shop.settings);
  if (err) throw new Error(err);
  const order: Order = {
    id: rid(), number: `DC-${rid(2).toUpperCase()}`, created: new Date().toISOString(), mode: draft.mode, status: "new", payMethod: draft.payMethod, paid: false, paidAt: "",
    customer: draft.customer, lines: built.lines, totals: totals(built.lines, shop.settings, draft.mode, draft.tipPct),
    etaMinutes: draft.mode === "delivery" ? shop.settings.deliveryMinutes : shop.settings.prepMinutes,
  };
  write("orders", [order, ...demoOrders()]);
  return { id: order.id, payUrl: draft.payMethod === "online" ? `/pay/demo/${order.id}` : "" };
}
export async function fetchOrder(id: string, session?: string | null): Promise<Order | null> {
  if (await isDemo()) return demoOrders().find((o) => o.id === id) || null;
  const r = await fetch(`/api/orders/${id}${session ? `?session=${encodeURIComponent(session)}` : ""}`, { cache: "no-store" });
  return r.ok ? ((await r.json()).order as Order) : null;
}
/** Preview only: the simulated payment screen marks the order paid. */
export function demoPay(id: string) { write("orders", demoOrders().map((o) => (o.id === id ? { ...o, paid: true, paidAt: new Date().toISOString() } : o))); }

/* ---------- portal ---------- */
export async function listOrders(): Promise<Order[]> {
  if (await isDemo()) return demoOrders();
  return (await api<{ orders: Order[] }>("orders")).orders;
}
export async function updateOrder(id: string, patch: { status?: Order["status"]; paid?: boolean }) {
  if (await isDemo()) { write("orders", demoOrders().map((o) => (o.id === id ? { ...o, ...patch, paidAt: patch.paid === undefined ? o.paidAt : patch.paid ? new Date().toISOString() : "" } : o))); return; }
  await api("order_update", { id, ...patch });
}
type Docs = { menu: Menu; settings: Settings; inventory: InvItem[]; moves: InvMove[]; invoices: Invoice[] };
export async function getDoc<Kk extends keyof Docs>(key: Kk): Promise<Docs[Kk]> {
  if (await isDemo()) return read(key, DEMO[key] as Docs[Kk]);
  const v = (await api<{ value: Docs[Kk] }>("get", { key })).value;
  return key === "settings" ? ({ ...SEED_SETTINGS, ...(v as Settings) } as Docs[Kk]) : v;
}
export async function setDoc<Kk extends keyof Docs>(key: Kk, value: Docs[Kk]) {
  if (await isDemo()) write(key, value); else await api("set", { key, value });
  if (key === "menu" || key === "settings") shopP = null;
}
export async function setAvailable(id: string, available: boolean) {
  if (await isDemo()) { const m = read("menu", SEED_MENU); write("menu", { ...m, items: m.items.map((i) => (i.id === id ? { ...i, available } : i)) }); }
  else await api("item_available", { id, available });
  shopP = null;
}
/** Shrinks a photo in the browser (max 900 px, JPEG) and stores it. Preview keeps it inside the menu itself. */
export async function uploadPhoto(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 900 / Math.max(img.width, img.height));
  const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const dataUrl = c.toDataURL("image/jpeg", 0.8);
  if (await isDemo()) return dataUrl;
  return (await api<{ url: string }>("upload", { dataUrl })).url;
}
export function onStore(fn: () => void) { window.addEventListener("tdc-store", fn); window.addEventListener("storage", fn); return () => { window.removeEventListener("tdc-store", fn); window.removeEventListener("storage", fn); }; }
export function resetDemo() { ["menu", "settings", "orders", "inventory", "moves", "invoices"].forEach((k) => localStorage.removeItem(K(k))); shopP = null; window.dispatchEvent(new Event("tdc-store")); }

/* ---------- preview sample data (nothing here is real) ---------- */
const ago = (min: number) => new Date(Date.now() - min * 6e4).toISOString();
const day = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
function sampleOrders(): Order[] {
  const mk = (n: string, min: number, mode: Order["mode"], status: Order["status"], payMethod: Order["payMethod"], paid: boolean, name: string, lines: [string, number, number, string[]][]): Order => {
    const ls = lines.map(([nm, qty, unit, options], i) => ({ key: `${n}${i}`, itemId: "", name: nm, qty, unit, options, note: "" }));
    const t = totals(ls, SEED_SETTINGS, mode, 18);
    return { id: `demo${n}`.padEnd(24, "0"), number: `DC-${n}`, created: ago(min), mode, status, payMethod, paid, paidAt: paid ? ago(min) : "", customer: { name, phone: "(818) 555-01" + n.slice(-2), email: "", address: mode === "delivery" ? "12345 Example St, Apt 2" : "", zip: mode === "delivery" ? "91605" : "", notes: "" }, lines: ls, totals: t, etaMinutes: mode === "delivery" ? 45 : 25 };
  };
  return [
    mk("7A41", 4, "pickup", "new", "counter", false, "Sample Guest A", [["Shrimp", 2, 2595, ["Drunken Special", "Spicy", "Make it Louisiana Style"]], ["Cajun Fries", 1, 895, []]]),
    mk("7A38", 11, "delivery", "preparing", "online", true, "Sample Guest B", [["Dungeness Crab Legs", 1, 4895, ["All 3 Sauces", "Medium"]], ["Corn", 2, 545, []], ["Bread", 1, 395, []]]),
    mk("7A35", 24, "pickup", "ready", "online", true, "Sample Guest C", [["Chicken Wings", 1, 2095, ["Buffalo"]], ["Truffle Fries", 1, 1195, []]]),
    mk("7A22", 95, "delivery", "done", "online", true, "Sample Guest D", [["Lobster Tail", 2, 3495, ["Garlic Butter", "Mild"]], ["Clam Chowder", 1, 1595, []]]),
    mk("7A19", 160, "pickup", "done", "counter", true, "Sample Guest E", [["Fish & Chips", 2, 1895, ["Regular Fries"]], ["Calamari", 1, 1645, []]]),
  ];
}
function demoOrders(): Order[] {
  const v = read<Order[] | null>("orders", null);
  if (v) return v;
  const s = sampleOrders(); write("orders", s); return s;
}
const inv = (id: string, name: string, category: string, unit: string, onHand: number, par: number, cost: number, vendor: string): InvItem => ({ id, name, category, unit, onHand, par, cost, vendor, updated: ago(600) });
const DEMO = {
  menu: SEED_MENU, settings: SEED_SETTINGS,
  inventory: [
    inv("I-01", "Shrimp, head-on jumbo", "Seafood", "lb", 48, 60, 6.8, "Sample Seafood Co."), inv("I-02", "Crawfish, Louisiana", "Seafood", "lb", 120, 100, 4.1, "Sample Seafood Co."),
    inv("I-03", "Snow crab clusters", "Seafood", "lb", 35, 70, 13.2, "Sample Seafood Co."), inv("I-04", "King crab legs", "Seafood", "lb", 12, 20, 45, "Sample Seafood Co."),
    inv("I-05", "Dungeness crab", "Seafood", "lb", 26, 25, 16.5, "Sample Seafood Co."), inv("I-06", "Lobster tail 6 to 7 oz", "Seafood", "ea", 18, 24, 12, "Sample Seafood Co."),
    inv("I-07", "Mussels, green", "Seafood", "lb", 22, 20, 3.2, "Sample Seafood Co."), inv("I-08", "Corn, petite cobs", "Produce", "cs", 2, 4, 26, "Sample Produce"),
    inv("I-09", "Red potatoes", "Produce", "lb", 80, 90, 0.7, "Sample Produce"), inv("I-10", "Garlic, peeled", "Produce", "lb", 8, 18, 3.5, "Sample Produce"),
    inv("I-11", "Louisiana sausage", "Meat", "lb", 30, 30, 4.9, "Sample Supply"), inv("I-12", "Butter", "Dairy", "lb", 55, 80, 3.3, "Sample Supply"),
    inv("I-13", "Cajun seasoning", "Dry goods", "lb", 20, 20, 5.2, "Sample Supply"), inv("I-14", "Fry oil", "Dry goods", "gal", 9, 16, 9.4, "Sample Supply"),
    inv("I-15", "Boil bags", "Packaging", "cs", 3, 4, 41, "Sample Supply"), inv("I-16", "Bibs and gloves", "Packaging", "cs", 4, 3, 25, "Sample Supply"),
  ] as InvItem[],
  moves: [
    { id: "M-1", date: ago(600), itemId: "I-02", name: "Crawfish, Louisiana", type: "IN", qty: 80, unit: "lb", by: "Demo", note: "Invoice 1042" },
    { id: "M-2", date: ago(900), itemId: "I-10", name: "Garlic, peeled", type: "OUT", qty: 6, unit: "lb", by: "Demo", note: "Prep" },
    { id: "M-3", date: ago(1500), itemId: "I-07", name: "Mussels, green", type: "WASTE", qty: 2, unit: "lb", by: "Demo", note: "Past date" },
  ] as InvMove[],
  invoices: [
    { id: "V-1", date: day(1), vendor: "Sample Seafood Co.", number: "1042", category: "Seafood", total: 6850, note: "", photo: "" },
    { id: "V-2", date: day(3), vendor: "Sample Produce", number: "88-213", category: "Produce", total: 1840, note: "", photo: "" },
    { id: "V-3", date: day(6), vendor: "Sample Supply", number: "A-5521", category: "Dry goods", total: 2390, note: "", photo: "" },
    { id: "V-4", date: day(9), vendor: "Sample Seafood Co.", number: "1029", category: "Seafood", total: 5120, note: "", photo: "" },
  ] as Invoice[],
};
