// One pricing function shared by the browser (preview) and the server (live), so totals always match.
import type { CartLine, Draft, Menu, Settings, Totals } from "./types";

export function buildLines(draft: Draft, menu: Menu): { lines: CartLine[]; error?: string } {
  const lines: CartLine[] = [];
  for (const d of draft.lines) {
    const item = menu.items.find((i) => i.id === d.itemId);
    if (!item || !item.available || item.dineInOnly || item.price === null) return { lines, error: `${item?.name || "An item"} is not available right now.` };
    let unit = item.price;
    const labels: string[] = [];
    for (const g of item.options) {
      const picked = (d.choices[g.id] || []).map((id) => g.choices.find((c) => c.id === id)).filter(Boolean) as typeof g.choices;
      if (g.required && picked.length !== 1) return { lines, error: `Choose ${g.label.toLowerCase()} for ${item.name}.` };
      if (!g.multi && picked.length > 1) return { lines, error: `Choose one ${g.label.toLowerCase()} for ${item.name}.` };
      for (const c of picked) { unit += c.price; labels.push(g.multi && g.choices.length === 1 ? g.label : c.label); }
    }
    const qty = Math.max(1, Math.min(50, Math.floor(d.qty)));
    lines.push({ key: `${item.id}:${labels.join("|")}:${d.note}`, itemId: item.id, name: item.name, qty, unit, options: labels, note: String(d.note || "").slice(0, 200) });
  }
  return { lines };
}

export function totals(lines: CartLine[], s: Settings, mode: "pickup" | "delivery", tipPct: number): Totals {
  const subtotal = lines.reduce((a, l) => a + l.unit * l.qty, 0);
  const tax = Math.round((subtotal * s.taxRate) / 100);
  const serviceFee = Math.round((subtotal * (s.serviceFee || 0)) / 100);
  const deliveryFee = mode === "delivery" ? (s.freeDeliveryOver > 0 && subtotal >= s.freeDeliveryOver ? 0 : s.deliveryFee) : 0;
  const tip = Math.round((subtotal * Math.max(0, Math.min(50, tipPct))) / 100);
  return { subtotal, tax, serviceFee, deliveryFee, tip, total: subtotal + tax + serviceFee + deliveryFee + tip };
}

/** Rules a draft must pass before it becomes an order. Returns an error message or "". */
export function check(draft: Draft, lines: CartLine[], s: Settings): string {
  if (!s.ordersOpen) return "Online ordering is paused right now. Please call us.";
  if (!lines.length) return "Your bag is empty.";
  if (draft.mode === "pickup" && !s.pickup) return "Pickup is not available right now.";
  if (draft.mode === "delivery" && !s.delivery) return "Delivery is not available right now.";
  const c = draft.customer;
  if (c.name.trim().length < 2 || c.phone.replace(/\D/g, "").length < 10) return "Add your name and a phone number.";
  const subtotal = lines.reduce((a, l) => a + l.unit * l.qty, 0);
  if (draft.mode === "delivery") {
    if (c.address.trim().length < 6 || !/^\d{5}$/.test(c.zip.trim())) return "Add your delivery address and ZIP code.";
    const zips = s.deliveryZips.split(/[\s,]+/).filter(Boolean);
    if (zips.length && !zips.includes(c.zip.trim())) return "Sorry, we do not deliver to that ZIP code yet. Try pickup.";
    if (subtotal < s.deliveryMin) return `Delivery minimum is $${(s.deliveryMin / 100).toFixed(2)}.`;
  }
  const allowed = draft.payMethod === "online" ? s.payOnline : draft.mode === "pickup" ? s.payAtPickup : s.payOnDelivery;
  if (!allowed) return "That payment option is not available. Choose another one.";
  return "";
}
