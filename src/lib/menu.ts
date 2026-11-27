// Starting menu. Source: The Drunken Crab North Hollywood online menu (Nov 2026). Prices in cents.
// This is only the seed: once the portal saves a change, the saved menu (database, or the browser in preview) is what guests see.
import type { Category, Choice, Group, Item, Menu, Settings } from "./types";

const slug = (s: string) => s.toLowerCase().replace(/[’'"]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ch = (label: string, price = 0): Choice => ({ id: slug(label), label, price });
const one = (id: string, label: string, choices: Choice[]): Group => ({ id, label, required: true, choices });
const many = (id: string, label: string, choices: Choice[]): Group => ({ id, label, required: false, multi: true, choices });

export const SAUCES = [
  { id: "cajun", name: "Cajun", en: "The classic. Butter, garlic and Cajun spice.", es: "La clásica. Mantequilla, ajo y especias cajún." },
  { id: "garlic-butter", name: "Garlic Butter", en: "All butter, all garlic.", es: "Pura mantequilla y puro ajo." },
  { id: "lemon-pepper", name: "Lemon Pepper", en: "Bright, zesty, peppery.", es: "Fresca, cítrica y con pimienta." },
  { id: "all-3", name: "All 3 Sauces", en: "Cajun, Garlic Butter and Lemon Pepper mixed together.", es: "Cajun, Garlic Butter y Lemon Pepper, las tres juntas." },
  { id: "drunken-special", name: "Drunken Special", en: "The signature: tomato base with garlic, butter, beer and spices.", es: "La de la casa: base de tomate con ajo, mantequilla, cerveza y especias." },
];
export const SPICE = ["Mild", "Medium", "Spicy", "Call Me Stupid"];

const SAUCE = one("sauce", "Season it with my sauce", SAUCES.map((s) => ch(s.name)));
const HEAT = one("spice", "Spice it up", SPICE.map((s) => ch(s)));
const LA = many("louisiana", "Make it Louisiana Style", [ch("Add 2 corn, 2 potato and 1 Louisiana sausage", 695)]);
// CONFIRM with the restaurant which sides qualify as "choice of side".
const SIDE = one("side", "Choice of side", [ch("Regular Fries"), ch("Cajun Fries"), ch("Sweet Potato Fries"), ch("Rice")]);
const WINGS = one("flavor", "Tossed in", ["Cajun", "Drunken Special", "Garlic Butter", "Lemon Pepper", "BBQ", "Buffalo"].map((s) => ch(s)));

type X = Partial<Pick<Item, "photo" | "market" | "dineInOnly" | "popular" | "options">> & { id?: string };
const it = (cat: string, name: string, price: number | null, desc = "", x: X = {}): Item => ({
  id: x.id || slug(name), cat, name, desc, price, market: x.market ?? price === null, photo: x.photo || "", available: true,
  dineInOnly: !!x.dineInOnly, popular: !!x.popular, options: x.options || [],
});
const lb = (name: string, price: number | null, desc = "", x: X = {}) => it("pound", name, price, desc, { ...x, options: [SAUCE, HEAT, LA] });

export const CATEGORIES: Category[] = [
  { id: "pound", name: "Seafood by the Pound", es: "Mariscos por libra", note: "Pick your catch, your sauce and your heat. Louisiana Style is an up-charge.", noteEs: "Escoge tu marisco, tu salsa y tu picor. Louisiana Style tiene cargo extra." },
  { id: "more", name: "More Fun", es: "Más antojo", note: "", noteEs: "" },
  { id: "treats", name: "Small Treats", es: "Para acompañar", note: "", noteEs: "" },
];

export const ITEMS: Item[] = [
  lb("Shrimp", 2595, "Jumbo, head-on, whole white shrimp.", { photo: "/photos/shrimp.webp", popular: true }),
  lb("Crawfish", null, "Large, Louisiana, freshwater.", { photo: "/photos/crawfish.webp", popular: true }),
  lb("Snow Crab Legs", null, "Served only by the cluster."),
  lb("King Crab Legs", null, "", { photo: "/photos/king-crab.webp", popular: true }),
  lb("Lobster", null, "1 to 1.5 lb, live from Maine, cold water.", { photo: "/photos/lobster.webp" }),
  lb("Lobster Tail", 3495, "6 to 7 oz North Atlantic lobster tail."),
  lb("Dungeness Crab Legs", 4895),
  lb("Jonah Crab Claws", 4295),
  lb("Peeled And Deveined Jumbo White Shrimp", 3195),
  lb("Mussels", 1995, "Green mussels."),
  lb("Clams", 1895, "Tender Littleneck clams."),

  it("more", "Raw Oysters", 445, "Fresh seasonal oysters served on the half shell. Not available for take-out orders.", { photo: "/photos/oysters.webp", dineInOnly: true, options: [one("count", "How many", [ch("Single (1)"), ch("Half dozen (6)", 1750), ch("Dozen (12)", 3850)])] }),
  it("more", "Fried Shrimp", 2445, "Panko-battered jumbo shrimp served with choice of side, and a side of Cajun aioli.", { options: [SIDE] }),
  it("more", "Soft Shell Crab", 2595, "Three soft shell blue crabs fried crispy, served with choice of side.", { options: [SIDE] }),
  it("more", "Chicken Wings", 2095, "10 chicken wings, fried and tossed in your choice of sauce. Served with a side of ranch.", { options: [WINGS], popular: true }),
  it("more", "Calamari", 1645, "Lightly battered and fried premium calamari tubes and tentacles tossed in our signature sweet and spicy sauce."),
  it("more", "Fish & Chips", 1895, "Strips of cod loin in fresh tempura beer batter, served with choice of side and tartar sauce.", { options: [SIDE] }),
  it("more", "Chicken Tenders", 1695, "Crispy chicken tenderloins served with choice of side.", { options: [SIDE] }),
  it("more", "Clam Chowder", 1595, "Classic New England style, served with a side of toasted artisan bread."),
  it("more", "Truffle Fries", 1195, "Regular fries tossed with truffle oil and grated Parmesan, garnished with green onions."),
  it("more", "Fried Brussel Sprouts", 995, "Fried and tossed in a balsamic glaze."),

  it("treats", "Regular Fries", 745, "Lightly seasoned shoestring fries."),
  it("treats", "Sweet Potato Fries", 795, "Lightly salted.", { photo: "/photos/sweet-potato-fries.webp" }),
  it("treats", "Cajun Fries", 895, "Thick-cut fries tossed with Cajun seasoning."),
  it("treats", "Sausage", 995, "2 sliced spicy Louisiana-style sausages."),
  it("treats", "Corn", 545, "Side of petite corn on the cob (3)."),
  it("treats", "Potatoes", 445, "Side of perfectly cooked red potatoes (3)."),
  it("treats", "Rice", 445, "Jasmine rice."),
  it("treats", "Boiled Eggs (2)", 395),
  it("treats", "Bread", 395, "Toasted artisan bread for dipping."),
  it("treats", "Extra Signature Sauce or Drawn Butter", 175, "", { options: [one("size", "Size", [ch("2 oz"), ch("8 oz", 420)]), one("which", "Which one", [...SAUCES.map((s) => ch(s.name)), ch("Drawn Butter")])] }),
];

export const SEED_MENU: Menu = { categories: CATEGORIES, items: ITEMS };

// Starting configuration. The owner changes all of it in /portal > Pagos y costos.
export const SEED_SETTINGS: Settings = {
  ordersOpen: true, pickup: true, delivery: true,
  payOnline: true, payAtPickup: true, payOnDelivery: false,
  taxRate: 9.75, // CONFIRM current local sales tax rate
  serviceFee: 0, tips: [15, 18, 20],
  deliveryFee: 599, deliveryMin: 2500, freeDeliveryOver: 0, deliveryZips: "", // starting values, set by the owner
  prepMinutes: 25, deliveryMinutes: 45, notice: "",
};

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const priceLabel = (i: Item) => (i.price === null ? "MKT" : `${money(i.price)}${i.options.some((g) => g.choices.some((c) => c.price > 0) && g.required) ? "+" : ""}`);
export const orderable = (i: Item) => i.available && !i.dineInOnly && i.price !== null;
export { slug };
