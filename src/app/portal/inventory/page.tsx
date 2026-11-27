"use client";
import { useMemo, useState } from "react";
import { useEffect } from "react";
import { Badge, Card, Empty, Loading, Modal, Page, Stat, useTr } from "@/components/portal/ui";
import { ago, useMe } from "@/lib/portal-client";
import { getDoc, setDoc } from "@/lib/store";
import type { InvItem as Item, InvMove as Move } from "@/lib/types";

type MoveType = "IN" | "OUT" | "WASTE" | "COUNT";

const CATS = ["Seafood", "Produce", "Meat", "Dairy", "Dry goods", "Packaging", "Drinks", "Other"];
const CAT_ES: Record<string, string> = { Seafood: "Mariscos", Produce: "Verdura", Meat: "Carnes", Dairy: "Lácteos", "Dry goods": "Abarrotes", Packaging: "Empaque", Drinks: "Bebidas", Other: "Otros" };
const UNITS = ["lb", "oz", "ea", "dz", "cs", "gal", "bag", "box"];
const usd2 = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const n2 = (n: number) => Math.round(n * 100) / 100;
const BLANK: Item = { id: "", name: "", category: "Seafood", unit: "lb", onHand: 0, par: 0, cost: 0, vendor: "", updated: "" };

export default function Inventory() {
  const { tr, lang } = useTr();
  const t = (k: string) => ({ all: tr("All", "Todos"), search: tr("Search", "Buscar"), none: tr("Nothing here yet.", "Todavía no hay nada."), inventory: tr("Inventory", "Inventario") }[k] || k);
  const me = useMe();
  const owner = me?.role === "owner";
  const [invItems, setInv] = useState<Item[] | null>(null);
  const [moves, setMoves] = useState<Move[] | null>(null);
  useEffect(() => { getDoc("inventory").then(setInv); getDoc("moves").then(setMoves); }, []);
  const [view, setView] = useState<"stock" | "buy" | "log">("stock");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [moving, setMoving] = useState<{ item: Item; type: MoveType } | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [copied, setCopied] = useState(false);

  const items = useMemo(() => invItems || [], [invItems]);
  const list = useMemo(() => items.filter((i) => (cat === "all" || i.category === cat) && (!q || `${i.name} ${i.vendor}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => Number(b.onHand < b.par) - Number(a.onHand < a.par) || a.name.localeCompare(b.name)), [items, cat, q]);
  const low = items.filter((i) => i.onHand < i.par);
  const value = items.reduce((s, i) => s + i.onHand * i.cost, 0);
  const buyTotal = low.reduce((s, i) => s + (i.par - i.onHand) * i.cost, 0);
  const byVendor = useMemo(() => { const m: Record<string, Item[]> = {}; low.forEach((i) => (m[i.vendor || "-"] ||= []).push(i)); return Object.entries(m).sort(); }, [low]);
  const catName = (c: string) => (lang === "en" ? c : CAT_ES[c] || c);
  const moveName = (k: string) => ({ IN: tr("Received", "Entrada"), OUT: tr("Used", "Salida"), WASTE: tr("Waste", "Merma"), COUNT: tr("Count", "Conteo") }[k] || k);

  const doMove = async (item: Item, type: MoveType, qty: number, note: string) => {
    const onHand = n2(type === "IN" ? item.onHand + qty : type === "COUNT" ? qty : Math.max(0, item.onHand - qty));
    const nextInv = items.map((x) => (x.id === item.id ? { ...x, onHand, updated: new Date().toISOString() } : x));
    const nextMoves = [{ id: `M-${Date.now()}`, date: new Date().toISOString(), itemId: item.id, name: item.name, type, qty, unit: item.unit, by: me?.name || "", note }, ...(moves || [])].slice(0, 300);
    setInv(nextInv); setMoves(nextMoves); setMoving(null);
    await setDoc("inventory", nextInv); await setDoc("moves", nextMoves);
  };
  const save = async (it: Item) => {
    const saved = { ...it, id: it.id || `I-${Date.now().toString(36)}`, updated: new Date().toISOString() };
    const next = it.id ? items.map((x) => (x.id === it.id ? saved : x)) : [...items, saved];
    setInv(next); setEditing(null); await setDoc("inventory", next);
  };
  const remove = async (it: Item) => { const next = items.filter((x) => x.id !== it.id); setInv(next); setEditing(null); await setDoc("inventory", next); };
  const copyList = async () => {
    const txt = byVendor.map(([v, xs]) => `${v}\n${xs.map((i) => `  ${n2(i.par - i.onHand)} ${i.unit}  ${i.name}`).join("\n")}`).join("\n\n");
    try { await navigator.clipboard.writeText(`The Drunken Crab · ${tr("Shopping list", "Lista de compras")}\n\n${txt}`); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  if (!invItems) return <Loading />;
  return (
    <Page kicker={tr("Walk-in, dry storage and bar", "Cámara fría, bodega y barra")} title={t("inventory")}
      actions={owner && <button onClick={() => setEditing(BLANK)} className="btn-claw !py-2.5">+ {tr("New product", "Producto nuevo")}</button>}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={tr("Products", "Productos")} value={items.length} />
        <Stat label={tr("Below par", "Bajo mínimo")} value={low.length} tone={low.length ? "bg-claw text-white" : "bg-white"} />
        {owner && <Stat label={tr("Stock value", "Valor del inventario")} value={usd2(value).replace(/\.\d\d$/, "")} sub={tr("At last cost", "A último costo")} />}
        {owner && <Stat label={tr("To restock to par", "Para surtir al mínimo")} value={usd2(buyTotal).replace(/\.\d\d$/, "")} tone="bg-amber" />}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {([["stock", tr("Stock", "Existencias")], ["buy", `${tr("Shopping list", "Lista de compras")} (${low.length})`], ["log", tr("Movements", "Movimientos")]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} className={`cond rounded-full border-navy px-4 py-2 text-[13px] font-bold ${view === k ? "bg-navy text-foam" : "bg-white"}`}>{l}</button>
        ))}
      </div>

      {view === "stock" && (
        <>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
            {["all", ...CATS.filter((c) => items.some((i) => i.category === c))].map((c) => <button key={c} onClick={() => setCat(c)} className={`cond shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold ${cat === c ? "bg-claw text-white" : "bg-white text-navy/60"}`}>{c === "all" ? t("all") : catName(c)}</button>)}
            <input className="field !w-44 shrink-0 !py-1.5 !text-[14px]" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {list.length === 0 ? <div className="mt-4"><Empty text={t("none")} /></div> : (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {list.map((i) => {
                const pct = i.par > 0 ? Math.min(100, (i.onHand / i.par) * 100) : 100;
                const isLow = i.onHand < i.par;
                return (
                  <Card key={i.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <button onClick={() => owner && setEditing(i)} className="min-w-0 text-left">
                        <p className="truncate text-[17px] font-bold leading-tight">{i.name}</p>
                        <p className="cond mt-0.5 text-[11px] font-bold text-navy/50">{catName(i.category)}{i.vendor ? ` · ${i.vendor}` : ""}{owner ? ` · ${usd2(i.cost)}/${i.unit}` : ""}</p>
                      </button>
                      <Badge s={isLow ? "LOW" : "OK"} label={isLow ? tr("LOW", "BAJO") : "OK"} />
                    </div>
                    <div className="mt-3 flex items-end justify-between gap-3">
                      <p className="display text-[34px] leading-none">{i.onHand}<span className="cond ml-1 text-[13px] text-navy/50">{i.unit}</span></p>
                      <p className="text-[12px] text-navy/50">{tr("par", "mínimo")} {i.par} {i.unit} · {ago(i.updated, lang)}</p>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-navy/10"><div className={`h-full rounded-full ${isLow ? "bg-claw" : "bg-ok"}`} style={{ width: `${pct}%` }} /></div>
                    <div className="mt-3 grid grid-cols-4 gap-1.5">
                      {(["IN", "OUT", "WASTE", "COUNT"] as const).map((k) => (
                        <button key={k} onClick={() => setMoving({ item: i, type: k })} className={`cond rounded-xl border border-navy/20 py-2 text-[11px] font-bold transition hover:-translate-y-0.5 ${k === "IN" ? "bg-ok text-white" : k === "OUT" ? "bg-amber" : k === "WASTE" ? "bg-white text-claw" : "bg-white"}`}>
                          {k === "IN" ? "+ " : k === "OUT" ? "− " : ""}{moveName(k)}
                        </button>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {view === "buy" && (
        <div className="mt-4">
          {low.length === 0 ? <Empty text={tr("Everything is at par. Nothing to buy.", "Todo está al mínimo. Nada que comprar.")} /> : (
            <>
              <div className="mb-3 flex flex-wrap gap-2">
                <button onClick={copyList} className="btn-navy !py-2 !text-[13px]">{copied ? `✓ ${tr("Copied", "Copiado")}` : tr("Copy list", "Copiar lista")}</button>
                <button onClick={() => window.print()} className="btn-line !py-2 !text-[13px]">{tr("Print", "Imprimir")}</button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {byVendor.map(([v, xs]) => (
                  <Card key={v} className="p-5">
                    <div className="flex items-baseline justify-between gap-2"><p className="display text-[22px] text-claw">{v === "-" ? tr("No vendor", "Sin proveedor") : v}</p>{owner && <p className="cond text-[12px] font-bold">{usd2(xs.reduce((s, i) => s + (i.par - i.onHand) * i.cost, 0))}</p>}</div>
                    <ul className="mt-2 divide-y divide-ink/10">
                      {xs.map((i) => <li key={i.id} className="flex justify-between gap-3 py-2 text-[15px]"><span>{i.name}</span><span className="whitespace-nowrap font-bold">{n2(i.par - i.onHand)} {i.unit}</span></li>)}
                    </ul>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {view === "log" && (
        <div className="mt-4">
          {!moves ? <Loading /> : moves.length === 0 ? <Empty text={t("none")} /> : (
            <Card className="divide-y divide-ink/10">
              {moves.slice(0, 80).map((m) => (
                <div key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-[14.5px]">
                  <Badge s={m.type} label={moveName(m.type)} />
                  <span className="font-semibold">{m.name}</span>
                  <span className="font-bold">{m.type === "IN" ? "+" : m.type === "COUNT" ? "=" : "−"}{m.qty} {m.unit}</span>
                  <span className="ml-auto text-[12px] text-navy/50">{m.by} · {ago(m.date, lang)}{m.note ? ` · ${m.note}` : ""}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}

      {moving && <MoveForm moving={moving} name={moveName(moving.type)} onClose={() => setMoving(null)} onSave={doMove} tr={tr} />}
      {editing && <ItemForm item={editing} onClose={() => setEditing(null)} onSave={save} onDelete={remove} tr={tr} catName={catName} />}
    </Page>
  );
}

type Tr = (en: string, es: string) => string;

function MoveForm({ moving, name, onClose, onSave, tr }: { moving: { item: Item; type: MoveType }; name: string; onClose: () => void; onSave: (i: Item, t: MoveType, q: number, n: string) => Promise<void>; tr: Tr }) {
  const { item, type } = moving;
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const q = parseFloat(qty);
  const after = Number.isFinite(q) ? n2(type === "IN" ? item.onHand + q : type === "COUNT" ? q : Math.max(0, item.onHand - q)) : item.onHand;
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(q) || q < 0 || (type !== "COUNT" && q === 0)) { setErr(tr("Enter a quantity", "Escribe una cantidad")); return; }
    setBusy(true);
    try { await onSave(item, type, q, note); } catch (x) { setErr((x as Error).message); setBusy(false); }
  };
  return (
    <Modal title={`${name} · ${item.name}`} onClose={onClose}>
      <form onSubmit={go}>
        <label><span className="label">{type === "COUNT" ? tr(`Counted on hand (${item.unit})`, `Conteo físico (${item.unit})`) : tr(`Quantity (${item.unit})`, `Cantidad (${item.unit})`)}</span>
          <input autoFocus inputMode="decimal" className="field !text-[24px] font-bold" value={qty} onChange={(e) => { setQty(e.target.value); setErr(""); }} placeholder="0" /></label>
        <p className="mt-2 text-[14px] text-navy/60">{tr("On hand", "En mano")}: <b>{item.onHand} {item.unit}</b> → <b className="text-claw">{after} {item.unit}</b></p>
        <label className="mt-4 block"><span className="label">{tr("Note (invoice #, reason)", "Nota (# de factura, motivo)")}</span><input className="field" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></label>
        {err && <p className="mt-3 text-[14px] font-semibold text-claw">{err}</p>}
        <button disabled={busy} className="btn-claw mt-5 w-full disabled:opacity-60">{busy ? "..." : tr("Save", "Guardar")}</button>
      </form>
    </Modal>
  );
}

function ItemForm({ item, onClose, onSave, onDelete, tr, catName }: { item: Item; onClose: () => void; onSave: (i: Item) => Promise<void>; onDelete: (i: Item) => Promise<void>; tr: Tr; catName: (c: string) => string }) {
  const [f, setF] = useState({ ...item, onHand: String(item.onHand), par: String(item.par), cost: String(item.cost) });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sure, setSure] = useState(false);
  const set = (k: string, v: string) => setF((x) => ({ ...x, [k]: v }));
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { await onSave({ ...item, ...f, onHand: parseFloat(f.onHand) || 0, par: parseFloat(f.par) || 0, cost: parseFloat(f.cost) || 0 }); } catch (x) { setErr((x as Error).message); setBusy(false); }
  };
  return (
    <Modal title={item.id ? tr("Edit product", "Editar producto") : tr("New product", "Producto nuevo")} onClose={onClose}>
      <form onSubmit={go} className="grid grid-cols-2 gap-3">
        <label className="col-span-2"><span className="label">{tr("Name", "Nombre")}</span><input required minLength={2} className="field" value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
        <label><span className="label">{tr("Category", "Categoría")}</span><select className="field" value={f.category} onChange={(e) => set("category", e.target.value)}>{CATS.map((c) => <option key={c} value={c}>{catName(c)}</option>)}</select></label>
        <label><span className="label">{tr("Unit", "Unidad")}</span><select className="field" value={f.unit} onChange={(e) => set("unit", e.target.value)}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></label>
        <label><span className="label">{tr("On hand", "En mano")}</span><input inputMode="decimal" className="field" value={f.onHand} onChange={(e) => set("onHand", e.target.value)} /></label>
        <label><span className="label">{tr("Par (minimum)", "Mínimo")}</span><input inputMode="decimal" className="field" value={f.par} onChange={(e) => set("par", e.target.value)} /></label>
        <label><span className="label">{tr("Cost per unit ($)", "Costo por unidad ($)")}</span><input inputMode="decimal" className="field" value={f.cost} onChange={(e) => set("cost", e.target.value)} /></label>
        <label><span className="label">{tr("Vendor", "Proveedor")}</span><input className="field" value={f.vendor} onChange={(e) => set("vendor", e.target.value)} /></label>
        {err && <p className="col-span-2 text-[14px] font-semibold text-claw">{err}</p>}
        <button disabled={busy} className="btn-claw col-span-2 disabled:opacity-60">{busy ? "..." : tr("Save", "Guardar")}</button>
        {item.id && (sure
          ? <button type="button" onClick={() => onDelete(item)} className="cond col-span-2 rounded-full border-2 border-claw py-2 text-[13px] font-bold text-claw">{tr("Yes, delete this product", "Sí, borrar este producto")}</button>
          : <button type="button" onClick={() => setSure(true)} className="cond col-span-2 py-1 text-[12px] font-bold text-navy/45">{tr("Delete product", "Borrar producto")}</button>)}
      </form>
    </Modal>
  );
}
