// Shared data shapes (website, ordering, portal, database).
export type Choice = { id: string; label: string; price: number }; // price in cents, added to the item
export type Group = { id: string; label: string; required: boolean; multi?: boolean; choices: Choice[] };
export type Item = {
  id: string; cat: string; name: string; desc: string;
  price: number | null; // cents. null = market price not set yet (owner sets today's price in the portal)
  market: boolean; // show "MKT" badge
  photo: string; // URL or data URL
  available: boolean; // sold out switch
  dineInOnly: boolean; // shown on the menu, not sold online
  popular: boolean;
  options: Group[];
};
export type Category = { id: string; name: string; es: string; note: string; noteEs: string };
export type Menu = { categories: Category[]; items: Item[] };

export type Settings = {
  ordersOpen: boolean; // master switch for online ordering
  pickup: boolean; delivery: boolean;
  payOnline: boolean; // card online
  payAtPickup: boolean; // pay at the counter when picking up
  payOnDelivery: boolean; // pay the driver (cash or terminal)
  taxRate: number; // percent, e.g. 9.75
  serviceFee: number; // percent added to online orders, 0 = off
  tips: number[]; // percent options
  deliveryFee: number; // cents
  deliveryMin: number; // cents, minimum subtotal for delivery
  freeDeliveryOver: number; // cents, 0 = never free
  deliveryZips: string; // comma separated ZIP codes served, empty = any
  prepMinutes: number; deliveryMinutes: number;
  notice: string; // banner on the ordering page
};

export type Mode = "pickup" | "delivery";
export type PayMethod = "online" | "counter";
export type OrderStatus = "new" | "preparing" | "ready" | "out" | "done" | "cancelled";
export type CartLine = { key: string; itemId: string; name: string; qty: number; unit: number; options: string[]; note: string };
export type Totals = { subtotal: number; tax: number; serviceFee: number; deliveryFee: number; tip: number; total: number };
export type Customer = { name: string; phone: string; email: string; address: string; zip: string; notes: string };
export type Order = {
  id: string; number: string; created: string; mode: Mode; status: OrderStatus;
  payMethod: PayMethod; paid: boolean; paidAt: string; refunded?: boolean;
  customer: Customer; lines: CartLine[]; totals: Totals; etaMinutes: number;
};
export type Draft = { mode: Mode; payMethod: PayMethod; tipPct: number; customer: Customer; lines: { itemId: string; qty: number; choices: Record<string, string[]>; note: string }[] };

export type InvItem = { id: string; name: string; category: string; unit: string; onHand: number; par: number; cost: number; vendor: string; updated: string };
export type InvMove = { id: string; date: string; itemId: string; name: string; type: string; qty: number; unit: string; by: string; note: string };
export type Invoice = { id: string; date: string; vendor: string; number: string; category: string; total: number; note: string; photo: string };
