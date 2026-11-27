"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import TipsyCrab from "./TipsyCrab";
import { buildLines, check, totals } from "@/lib/calc";
import { LangToggle, T, useLang } from "@/lib/lang";
import { money, orderable, priceLabel } from "@/lib/menu";
import { MAIN } from "@/lib/site";
import { loadShop, onStore, placeOrder, type Shop } from "@/lib/store";
import type { Customer, Draft, Item, Mode, PayMethod } from "@/lib/types";

type Line = Draft["lines"][number];
const EMPTY: Customer = { name: "", phone: "", email: "", address: "", zip: "", notes: "" };
const load = <T,>(k: string, fb: T): T => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? fb; } catch { return fb; } };

/** The ordering app: menu, bag, checkout and payment choice. Phone first; installs as an app. */
export default function OrderApp() {
  const { lang } = useLang();
  const es = lang === "es";
  const router = useRouter();
  const qs = useSearchParams();
  const [shop, setShop] = useState<Shop | null>(null);
  const [mode, setMode] = useState<Mode>("pickup");
  const [lines, setLines] = useState<Line[]>([]);
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState<{ item: Item; preset?: Record<string, string[]> } | null>(null);
  const [bag, setBag] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const get = (fresh = false) => loadShop(fresh).then((s) => { setShop(s); setCat((c) => c || s.menu.categories[0]?.id || ""); return s; });
    get().then((s) => {
      const m = qs.get("mode") || load<string>("tdc_mode", "pickup");
      setMode(m === "delivery" && s.settings.delivery ? "delivery" : s.settings.pickup ? "pickup" : "delivery");
      setLines(load<Line[]>("tdc_cart", []).filter((l) => s.menu.items.some((i) => i.id === l.itemId && orderable(i))));
      const add = s.menu.items.find((i) => i.id === qs.get("add"));
      if (add && orderable(add)) setOpen({ item: add, preset: { sauce: [qs.get("sauce") || ""], spice: [qs.get("spice") || ""] } });
      setReady(true);
    });
    return onStore(() => get(true));
  }, [qs]);
  useEffect(() => { if (ready) { localStorage.setItem("tdc_cart", JSON.stringify(lines)); localStorage.setItem("tdc_mode", mode); } }, [lines, mode, ready]);

  const built = useMemo(() => (shop ? buildLines({ mode, payMethod: "online", tipPct: 0, customer: EMPTY, lines }, shop.menu) : { lines: [] }), [shop, lines, mode]);
  const count = built.lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = built.lines.reduce((a, l) => a + l.unit * l.qty, 0);

  if (!shop) return <div className="night grid min-h-screen place-items-center"><div className="animate-sway"><TipsyCrab size={150} /></div></div>;
  const s = shop.settings;
  const items = shop.menu.items.filter((i) => i.cat === cat);

  return (
    <div className="min-h-screen bg-foam pb-28">
      <header className="night sticky top-0 z-30 text-foam">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
          <Link href="/" className="flex items-center gap-2.5"><Image src="/brand/logo.png" alt="The Drunken Crab" width={640} height={640} priority className="h-12 w-12" /><span className="display hidden text-[17px] sm:block">The Drunken Crab</span></Link>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-white/10 p-1">
              {(["pickup", "delivery"] as const).filter((m) => s[m]).map((m) => (
                <button key={m} onClick={() => setMode(m)} className={`cond rounded-lg px-3.5 py-1.5 text-[12px] transition ${mode === m ? "bg-amber text-navy" : "text-foam/70"}`}>{m === "pickup" ? <T en="Pickup" es="Paso por él" /> : <T en="Delivery" es="A domicilio" />}</button>
              ))}
            </div>
            <LangToggle className="!rounded-lg !border !border-white/30 text-foam/80" />
          </div>
        </div>
        <div className="no-scrollbar mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3">
          {shop.menu.categories.map((c) => <button key={c.id} onClick={() => { setCat(c.id); window.scrollTo({ top: 0 }); }} className={`cond shrink-0 rounded-full px-4 py-1.5 text-[12px] transition ${c.id === cat ? "bg-foam text-navy" : "bg-white/10 text-foam/75"}`}>{es ? c.es : c.name}</button>)}
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4">
        {shop.demo && <p className="mt-3 rounded-xl border border-dashed border-amber-deep/50 bg-amber/15 px-4 py-2 text-[13px] text-navy/80"><b><T en="Preview mode." es="Modo muestra." /></b> <T en="Order all the way through. Nothing is charged and nothing is sent to a kitchen." es="Haz el pedido completo. No se cobra nada y no llega a ninguna cocina." /></p>}
        {!s.ordersOpen && <p className="mt-3 rounded-xl bg-claw px-4 py-3 text-[14px] font-semibold text-white"><T en="Online ordering is paused right now. Call us at" es="Los pedidos en línea están en pausa. Llámanos al" /> <a className="underline" href={`tel:${MAIN.tel}`}>{MAIN.phone}</a></p>}
        {s.notice && <p className="mt-3 rounded-xl bg-navy px-4 py-3 text-[14px] text-foam">{s.notice}</p>}
        <p className="mt-4 text-[13px] text-navy/55">{mode === "pickup" ? <><T en="Pickup at" es="Recoges en" /> {MAIN.street}, {MAIN.city} · <T en={`ready in about ${s.prepMinutes} min`} es={`listo en unos ${s.prepMinutes} min`} /></> : <><T en={`Delivery in about ${s.deliveryMinutes} min`} es={`Entrega en unos ${s.deliveryMinutes} min`} /> · <T en="fee" es="envío" /> {money(s.deliveryFee)} · <T en="minimum" es="mínimo" /> {money(s.deliveryMin)}</>}</p>
        {(() => { const c = shop.menu.categories.find((x) => x.id === cat); const n = c && (es ? c.noteEs : c.note); return n ? <p className="hand mt-2 text-[22px] text-claw">{n}</p> : null; })()}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.map((i) => {
            const can = orderable(i);
            return (
              <button key={i.id} disabled={!can} onClick={() => setOpen({ item: i })} className={`card group flex items-stretch gap-3 overflow-hidden p-0 text-left transition ${can ? "hover:-translate-y-0.5 hover:border-amber" : "opacity-60"}`}>
                <span className="flex min-w-0 flex-1 flex-col justify-between p-4">
                  <span>
                    <span className="flex flex-wrap items-center gap-2"><span className="text-[17px] font-bold leading-tight">{i.name}</span>{i.popular && <span className="chip bg-amber/25 text-amber-deep"><T en="Popular" es="Favorito" /></span>}</span>
                    {i.desc && <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-navy/55">{i.desc}</span>}
                  </span>
                  <span className="mt-3 flex items-center gap-2">
                    <span className="display text-[20px] text-claw">{priceLabel(i)}</span>
                    {!i.available ? <span className="chip bg-navy/10"><T en="Sold out" es="Agotado" /></span> : i.dineInOnly ? <span className="chip bg-navy/10"><T en="Dine in only" es="Solo en el local" /></span> : i.price === null ? <span className="chip bg-navy/10"><T en="Call for price" es="Llama por el precio" /></span> : null}
                  </span>
                </span>
                {i.photo ? <span className="relative m-2 w-[104px] shrink-0 overflow-hidden rounded-xl bg-white"><Image src={i.photo} alt="" fill sizes="104px" className="object-cover transition duration-500 group-hover:scale-110" unoptimized={i.photo.startsWith("data:")} /></span> : null}
                {can && <span className="my-auto mr-3 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber text-[22px] font-bold leading-none shadow-[0_3px_0_0_#C97A00]">+</span>}
              </button>
            );
          })}
        </div>
      </div>

      {count > 0 && !bag && (
        <div className="safe-b fixed inset-x-0 bottom-0 z-30 px-3 pt-2">
          <button onClick={() => setBag(true)} className="mx-auto flex w-full max-w-xl animate-pop items-center justify-between rounded-2xl bg-navy px-5 py-4 text-foam shadow-[0_6px_0_0_#000]">
            <span className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-amber text-[13px] font-bold text-navy">{count}</span><span className="cond text-[14px]"><T en="View my bag" es="Ver mi bolsa" /></span></span>
            <span className="display text-[20px]">{money(subtotal)}</span>
          </button>
        </div>
      )}

      {open && <ItemSheet item={open.item} preset={open.preset} onClose={() => { setOpen(null); if (qs.get("add")) router.replace("/order"); }} onAdd={(l) => { setLines((x) => [...x, l]); setOpen(null); if (qs.get("add")) router.replace("/order"); }} />}
      {bag && <Bag shop={shop} mode={mode} lines={lines} setLines={setLines} onClose={() => setBag(false)} onDone={(id, payUrl) => { setLines([]); localStorage.setItem("tdc_cart", "[]"); if (payUrl) window.location.href = payUrl; else router.push(`/track/${id}`); }} />}
    </div>
  );
}

function ItemSheet({ item, preset, onClose, onAdd }: { item: Item; preset?: Record<string, string[]>; onClose: () => void; onAdd: (l: Line) => void }) {
  const [choices, setChoices] = useState<Record<string, string[]>>(() => Object.fromEntries(item.options.map((g) => [g.id, (preset?.[g.id] || []).filter((id) => g.choices.some((c) => c.id === id))])));
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [warn, setWarn] = useState(false);
  const unit = (item.price || 0) + item.options.reduce((a, g) => a + g.choices.filter((c) => (choices[g.id] || []).includes(c.id)).reduce((x, c) => x + c.price, 0), 0);
  const missing = item.options.filter((g) => g.required && (choices[g.id] || []).length !== 1);
  const pick = (gid: string, cid: string, multi?: boolean) => setChoices((c) => ({ ...c, [gid]: multi ? ((c[gid] || []).includes(cid) ? c[gid].filter((x) => x !== cid) : [...(c[gid] || []), cid]) : [cid] }));
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/70 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="flex max-h-[94vh] w-full max-w-lg animate-sheet flex-col overflow-hidden rounded-t-[26px] bg-foam sm:rounded-[26px]" onClick={(e) => e.stopPropagation()}>
        <div className="overflow-y-auto">
          {item.photo && <div className="relative aspect-[16/9] w-full bg-white"><Image src={item.photo} alt={item.name} fill sizes="520px" className="object-contain" unoptimized={item.photo.startsWith("data:")} /></div>}
          <div className="p-5">
            <div className="flex items-start justify-between gap-3"><h2 className="display text-[30px]">{item.name}</h2><button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy/10 text-[18px] font-bold">×</button></div>
            {item.desc && <p className="mt-1 text-[14px] text-navy/60">{item.desc}</p>}
            {item.options.map((g) => (
              <div key={g.id} className="mt-5">
                <p className="flex items-center gap-2"><span className="cond text-[13px]">{g.label}</span>{g.required && <span className={`chip ${warn && missing.includes(g) ? "bg-claw text-white" : "bg-navy/10 text-navy/60"}`}><T en="Required" es="Obligatorio" /></span>}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {g.choices.map((c) => {
                    const on = (choices[g.id] || []).includes(c.id);
                    return <button key={c.id} onClick={() => pick(g.id, c.id, g.multi)} className={`rounded-xl border-2 px-3.5 py-2 text-[14px] font-semibold transition ${on ? "border-navy bg-navy text-foam" : "border-navy/15 bg-white hover:border-amber"}`}>{c.label}{c.price > 0 && <span className={on ? "text-amber" : "text-claw"}> +{money(c.price)}</span>}</button>;
                  })}
                </div>
              </div>
            ))}
            <label className="mt-5 block"><span className="label"><T en="Note for the kitchen" es="Nota para la cocina" /></span><input className="field" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          </div>
        </div>
        <div className="safe-b flex items-center gap-3 border-t border-navy/10 bg-white px-5 pt-3">
          <div className="flex items-center rounded-xl border-2 border-navy/15">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 text-[22px] font-bold" aria-label="Less">−</button><span className="w-7 text-center text-[17px] font-bold">{qty}</span><button onClick={() => setQty((q) => Math.min(50, q + 1))} className="h-11 w-11 text-[22px] font-bold" aria-label="More">+</button>
          </div>
          <button onClick={() => (missing.length ? setWarn(true) : onAdd({ itemId: item.id, qty, choices, note }))} className="btn-amber flex-1"><T en="Add" es="Agregar" /> · {money(unit * qty)}</button>
        </div>
      </div>
    </div>
  );
}

function Bag({ shop, mode, lines, setLines, onClose, onDone }: { shop: Shop; mode: Mode; lines: Line[]; setLines: (f: (x: Line[]) => Line[]) => void; onClose: () => void; onDone: (id: string, payUrl: string) => void }) {
  const { lang } = useLang();
  const es = lang === "es";
  const s = shop.settings;
  const methods: { id: PayMethod; en: string; es: string; den: string; des: string }[] = [
    ...(s.payOnline && shop.card ? [{ id: "online" as const, en: "Pay now with card", es: "Pagar ahora con tarjeta", den: "Secure online payment", des: "Pago seguro en línea" }] : []),
    ...(mode === "pickup" && s.payAtPickup ? [{ id: "counter" as const, en: "Pay when I pick up", es: "Pagar al recoger", den: "Card or cash at the counter", des: "Tarjeta o efectivo en mostrador" }] : []),
    ...(mode === "delivery" && s.payOnDelivery ? [{ id: "counter" as const, en: "Pay on delivery", es: "Pagar al recibir", den: "Pay the driver", des: "Le pagas al repartidor" }] : []),
  ];
  const [pay, setPay] = useState<PayMethod>(methods[0]?.id || "online");
  const [tip, setTip] = useState(s.tips[1] ?? s.tips[0] ?? 0);
  const [c, setC] = useState<Customer>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { setC(load<Customer>("tdc_customer", EMPTY)); }, []);
  const draft: Draft = { mode, payMethod: pay, tipPct: tip, customer: c, lines };
  const built = buildLines(draft, shop.menu);
  const t = totals(built.lines, s, mode, tip);
  const set = (k: keyof Customer, v: string) => setC((x) => ({ ...x, [k]: v }));
  const go = async () => {
    const problem = built.error || (methods.length ? "" : es ? "No hay forma de pago disponible." : "No payment option is available.") || check(draft, built.lines, s);
    if (problem) { setErr(problem); return; }
    setBusy(true); setErr("");
    try { localStorage.setItem("tdc_customer", JSON.stringify({ ...c, notes: "" })); const r = await placeOrder(draft); onDone(r.id, r.payUrl); } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-navy/70 backdrop-blur-sm" onClick={onClose}>
      <div className="flex h-full w-full max-w-md animate-drawer flex-col bg-foam" onClick={(e) => e.stopPropagation()}>
        <div className="night flex items-center justify-between px-5 py-4 text-foam"><h2 className="display text-[26px]"><T en="My bag" es="Mi bolsa" /> · {mode === "pickup" ? <T en="Pickup" es="Paso por él" /> : <T en="Delivery" es="A domicilio" />}</h2><button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-[18px] font-bold">×</button></div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {built.lines.length === 0 ? <p className="py-10 text-center text-navy/50"><T en="Your bag is empty." es="Tu bolsa está vacía." /></p> : (
            <ul className="space-y-2">
              {built.lines.map((l, i) => (
                <li key={i} className="card flex items-start gap-3 p-3">
                  <div className="flex flex-col items-center rounded-lg border border-navy/15"><button className="h-7 w-8 font-bold" onClick={() => setLines((x) => x.map((y, k) => (k === i ? { ...y, qty: Math.min(50, y.qty + 1) } : y)))}>+</button><span className="text-[14px] font-bold">{l.qty}</span><button className="h-7 w-8 font-bold" onClick={() => setLines((x) => (x[i].qty <= 1 ? x.filter((_, k) => k !== i) : x.map((y, k) => (k === i ? { ...y, qty: y.qty - 1 } : y))))}>−</button></div>
                  <div className="min-w-0 flex-1"><p className="font-bold leading-tight">{l.name}</p>{l.options.length > 0 && <p className="text-[12.5px] text-navy/55">{l.options.join(" · ")}</p>}{l.note && <p className="text-[12.5px] italic text-navy/55">“{l.note}”</p>}</div>
                  <p className="font-bold">{money(l.unit * l.qty)}</p>
                </li>
              ))}
            </ul>
          )}

          <div>
            <p className="cond mb-2 text-[13px]"><T en="Your details" es="Tus datos" /></p>
            <div className="grid grid-cols-2 gap-2.5">
              <input className="field col-span-2" placeholder={es ? "Nombre" : "Name"} autoComplete="name" value={c.name} onChange={(e) => set("name", e.target.value)} />
              <input className="field" placeholder={es ? "Teléfono" : "Phone"} type="tel" autoComplete="tel" value={c.phone} onChange={(e) => set("phone", e.target.value)} />
              <input className="field" placeholder={es ? "Correo (recibo)" : "Email (receipt)"} type="email" autoComplete="email" value={c.email} onChange={(e) => set("email", e.target.value)} />
              {mode === "delivery" && <><input className="field col-span-2" placeholder={es ? "Dirección de entrega" : "Delivery address"} autoComplete="street-address" value={c.address} onChange={(e) => set("address", e.target.value)} /><input className="field" placeholder="ZIP" inputMode="numeric" autoComplete="postal-code" value={c.zip} onChange={(e) => set("zip", e.target.value)} /></>}
              <input className={`field ${mode === "delivery" ? "" : "col-span-2"}`} placeholder={es ? "Notas del pedido" : "Order notes"} value={c.notes} onChange={(e) => set("notes", e.target.value)} />
            </div>
          </div>

          {s.tips.length > 0 && (
            <div>
              <p className="cond mb-2 text-[13px]"><T en="Tip for the crew" es="Propina para el equipo" /></p>
              <div className="flex gap-2">{[0, ...s.tips].map((p) => <button key={p} onClick={() => setTip(p)} className={`cond flex-1 rounded-xl border-2 py-2.5 text-[13px] ${tip === p ? "border-navy bg-navy text-foam" : "border-navy/15 bg-white"}`}>{p === 0 ? (es ? "Sin" : "None") : `${p}%`}</button>)}</div>
            </div>
          )}

          <div>
            <p className="cond mb-2 text-[13px]"><T en="How do you want to pay?" es="¿Cómo quieres pagar?" /></p>
            <div className="space-y-2">
              {methods.map((m) => (
                <button key={m.id} onClick={() => setPay(m.id)} className={`flex w-full items-center gap-3 rounded-xl border-2 p-3.5 text-left transition ${pay === m.id ? "border-amber bg-amber/15" : "border-navy/15 bg-white"}`}>
                  <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${pay === m.id ? "border-navy" : "border-navy/30"}`}>{pay === m.id && <span className="h-2.5 w-2.5 rounded-full bg-navy" />}</span>
                  <span><span className="block font-bold leading-tight">{es ? m.es : m.en}</span><span className="text-[12.5px] text-navy/55">{es ? m.des : m.den}</span></span>
                </button>
              ))}
              {methods.length === 0 && <p className="text-[14px] text-claw"><T en="No payment option is available for this order type." es="No hay forma de pago disponible para este tipo de pedido." /></p>}
            </div>
          </div>

          <dl className="space-y-1.5 text-[14.5px]">
            <Row k={<T en="Subtotal" es="Subtotal" />} v={money(t.subtotal)} />
            <Row k={<T en={`Tax (${s.taxRate}%)`} es={`Impuesto (${s.taxRate}%)`} />} v={money(t.tax)} />
            {t.serviceFee > 0 && <Row k={<T en="Service fee" es="Cargo por servicio" />} v={money(t.serviceFee)} />}
            {mode === "delivery" && <Row k={<T en="Delivery" es="Envío" />} v={t.deliveryFee ? money(t.deliveryFee) : es ? "Gratis" : "Free"} />}
            {t.tip > 0 && <Row k={<T en="Tip" es="Propina" />} v={money(t.tip)} />}
            <div className="flex justify-between border-t-2 border-navy pt-2"><dt className="display text-[20px]">Total</dt><dd className="display text-[24px] text-claw">{money(t.total)}</dd></div>
          </dl>
        </div>
        <div className="safe-b border-t border-navy/10 bg-white px-5 pt-3">
          {err && <p className="mb-2 text-[14px] font-semibold text-claw">{err}</p>}
          <button disabled={busy || built.lines.length === 0 || !s.ordersOpen} onClick={go} className="btn-claw w-full !py-4 disabled:opacity-50">{busy ? "..." : pay === "online" ? <><T en="Pay" es="Pagar" /> {money(t.total)}</> : <><T en="Place order" es="Hacer pedido" /> · {money(t.total)}</>}</button>
        </div>
      </div>
    </div>
  );
}
const Row = ({ k, v }: { k: React.ReactNode; v: string }) => <div className="flex justify-between"><dt className="text-navy/60">{k}</dt><dd className="font-semibold">{v}</dd></div>;
