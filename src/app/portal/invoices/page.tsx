"use client";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Card, Empty, Loading, Modal, Page, Stat, usd, useTr } from "@/components/portal/ui";
import { fmtDay, todayYMD, useMe } from "@/lib/portal-client";
import { getDoc, listOrders, setDoc, uploadPhoto } from "@/lib/store";
import type { Invoice, Order } from "@/lib/types";

const CATS = ["Seafood", "Produce", "Meat", "Dairy", "Dry goods", "Packaging", "Drinks", "Other"];
const CAT_ES: Record<string, string> = { Seafood: "Mariscos", Produce: "Verdura", Meat: "Carnes", Dairy: "Lácteos", "Dry goods": "Abarrotes", Packaging: "Empaque", Drinks: "Bebidas", Other: "Otros" };

/** Supplier invoices against online sales: what was bought, from whom, and the margin left in the period. */
export default function Invoices() {
  const { tr, lang } = useTr();
  const me = useMe();
  const [inv, setInv] = useState<Invoice[] | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [days, setDays] = useState(14);
  const [edit, setEdit] = useState<Invoice | null>(null);
  useEffect(() => { getDoc("invoices").then(setInv); listOrders().then(setOrders).catch(() => {}); }, []);
  const since = useMemo(() => new Date(Date.now() - days * 864e5).toISOString().slice(0, 10), [days]);
  if (me?.role !== "owner") return <div className="p-6"><Empty text={tr("Only the owner can see this.", "Solo el dueño puede ver esto.")} /></div>;
  if (!inv) return <Loading />;
  const inRange = inv.filter((v) => v.date >= since);
  const cost = inRange.reduce((a, v) => a + v.total, 0);
  const sales = orders.filter((o) => o.status !== "cancelled" && o.created.slice(0, 10) >= since).reduce((a, o) => a + o.totals.subtotal, 0);
  const margin = sales > 0 ? Math.round(((sales - cost) / sales) * 100) : null;
  const byCat = CATS.map((c) => [c, inRange.filter((v) => v.category === c).reduce((a, v) => a + v.total, 0)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  const byVendor = Object.entries(inRange.reduce<Record<string, number>>((m, v) => { m[v.vendor] = (m[v.vendor] || 0) + v.total; return m; }, {})).sort((a, b) => b[1] - a[1]);
  const save = async (v: Invoice) => { const next = (v.id ? inv.map((x) => (x.id === v.id ? v : x)) : [{ ...v, id: `V-${Date.now().toString(36)}` }, ...inv]).sort((a, b) => b.date.localeCompare(a.date)); setInv(next); setEdit(null); await setDoc("invoices", next); };
  const del = async (v: Invoice) => { const next = inv.filter((x) => x.id !== v.id); setInv(next); setEdit(null); await setDoc("invoices", next); };
  const cat = (c: string) => (lang === "en" ? c : CAT_ES[c] || c);
  return (
    <Page kicker={tr("What you buy against what you sell", "Lo que compras contra lo que vendes")} title={tr("Invoices & margin", "Facturas y margen")}
      actions={<button onClick={() => setEdit({ id: "", date: todayYMD(), vendor: "", number: "", category: "Seafood", total: 0, note: "", photo: "" })} className="btn-amber !py-2.5">+ {tr("Add invoice", "Agregar factura")}</button>}>
      <div className="mb-4 flex gap-2">{[7, 14, 30].map((d) => <button key={d} onClick={() => setDays(d)} className={`cond rounded-full px-4 py-2 text-[12px] ${days === d ? "bg-navy text-foam" : "bg-white text-navy/60"}`}>{d} {tr("days", "días")}</button>)}</div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={tr("Online sales (before tax)", "Ventas en línea (sin impuesto)")} value={usd(sales)} />
        <Stat label={tr("Purchases", "Compras")} value={usd(cost)} sub={`${inRange.length} ${tr("invoices", "facturas")}`} />
        <Stat label={tr("Left after purchases", "Queda después de compras")} value={usd(sales - cost)} tone={sales - cost >= 0 ? "bg-ok/10" : "bg-claw/10"} />
        <Stat label={tr("Margin", "Margen")} value={margin === null ? "·" : `${margin}%`} tone="bg-amber/20" sub={tr("Counts online sales only", "Cuenta solo ventas en línea")} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="divide-y divide-navy/10">
          {inv.length === 0 ? <div className="p-8 text-center text-navy/50">{tr("No invoices yet.", "Aún no hay facturas.")}</div> : inv.slice(0, 100).map((v) => (
            <button key={v.id} onClick={() => setEdit(v)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-amber/10">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-navy/5">{v.photo ? <Image src={v.photo} alt="" fill sizes="44px" className="object-cover" unoptimized /> : <span className="grid h-full place-items-center text-[16px]">🧾</span>}</div>
              <div className="min-w-0 flex-1"><p className="truncate font-bold leading-tight">{v.vendor}</p><p className="text-[12.5px] text-navy/55">{fmtDay(v.date, lang)} · {cat(v.category)}{v.number ? ` · #${v.number}` : ""}</p></div>
              <p className="display text-[17px]">{usd(v.total)}</p>
            </button>
          ))}
        </Card>
        <div className="space-y-5">
          <Card className="p-5"><p className="cond text-[12px] text-navy/55">{tr("By category", "Por categoría")}</p>
            <ul className="mt-3 space-y-2.5">{byCat.map(([c, n]) => <li key={c}><div className="flex justify-between text-[14px]"><span>{cat(c)}</span><b>{usd(n)}</b></div><div className="mt-1 h-2 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-sea" style={{ width: `${cost ? (n / cost) * 100 : 0}%` }} /></div></li>)}</ul>
            {byCat.length === 0 && <p className="mt-2 text-[14px] text-navy/45">·</p>}
          </Card>
          <Card className="p-5"><p className="cond text-[12px] text-navy/55">{tr("By vendor", "Por proveedor")}</p><ul className="mt-2 divide-y divide-navy/10">{byVendor.map(([v, n]) => <li key={v} className="flex justify-between gap-3 py-2 text-[14px]"><span className="truncate">{v}</span><b>{usd(n)}</b></li>)}</ul></Card>
        </div>
      </div>
      {edit && <Form v={edit} onClose={() => setEdit(null)} onSave={save} onDelete={del} cat={cat} />}
    </Page>
  );
}

function Form({ v, onClose, onSave, onDelete, cat }: { v: Invoice; onClose: () => void; onSave: (v: Invoice) => Promise<void>; onDelete: (v: Invoice) => Promise<void>; cat: (c: string) => string }) {
  const { tr } = useTr();
  const [f, setF] = useState(v);
  const [total, setTotal] = useState(v.total ? (v.total / 100).toFixed(2) : "");
  const [busy, setBusy] = useState(""); const [err, setErr] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const set = (k: keyof Invoice, x: string) => setF((y) => ({ ...y, [k]: x }));
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const cents = Math.round(parseFloat(total) * 100);
    if (f.vendor.trim().length < 2 || !Number.isFinite(cents) || cents <= 0) return setErr(tr("Add the vendor and the total.", "Pon el proveedor y el total."));
    setBusy("save"); await onSave({ ...f, vendor: f.vendor.trim(), total: cents });
  };
  return (
    <Modal title={v.id ? tr("Edit invoice", "Editar factura") : tr("Add invoice", "Agregar factura")} onClose={onClose}>
      <form onSubmit={go} className="grid grid-cols-2 gap-3">
        <label className="col-span-2"><span className="label">{tr("Vendor", "Proveedor")}</span><input className="field" value={f.vendor} onChange={(e) => set("vendor", e.target.value)} /></label>
        <label><span className="label">{tr("Date", "Fecha")}</span><input className="field" type="date" value={f.date} onChange={(e) => set("date", e.target.value)} /></label>
        <label><span className="label">{tr("Total ($)", "Total ($)")}</span><input className="field font-bold" inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} /></label>
        <label><span className="label">{tr("Category", "Categoría")}</span><select className="field" value={f.category} onChange={(e) => set("category", e.target.value)}>{CATS.map((c) => <option key={c} value={c}>{cat(c)}</option>)}</select></label>
        <label><span className="label">{tr("Invoice #", "# de factura")}</span><input className="field" value={f.number} onChange={(e) => set("number", e.target.value)} /></label>
        <label className="col-span-2"><span className="label">{tr("Note", "Nota")}</span><input className="field" value={f.note} onChange={(e) => set("note", e.target.value)} /></label>
        <input ref={file} type="file" accept="image/*" capture="environment" className="hidden" onChange={async (e) => { const fl = e.target.files?.[0]; if (!fl) return; setBusy("photo"); try { set("photo", await uploadPhoto(fl)); } catch { setErr(tr("That photo could not be uploaded.", "No se pudo subir esa foto.")); } setBusy(""); }} />
        <button type="button" onClick={() => file.current?.click()} className="btn-line col-span-2 !py-2.5 !text-[12px]">{busy === "photo" ? "..." : f.photo ? `✓ ${tr("Photo attached. Change it", "Foto adjunta. Cambiarla")}` : tr("Take or attach a photo of the invoice", "Tomar o adjuntar foto de la factura")}</button>
        {err && <p className="col-span-2 text-[14px] font-semibold text-claw">{err}</p>}
        <button disabled={!!busy} className="btn-amber col-span-2 disabled:opacity-60">{busy === "save" ? "..." : tr("Save", "Guardar")}</button>
        {v.id && <button type="button" onClick={() => onDelete(v)} className="cond col-span-2 py-1 text-[11px] text-navy/45">{tr("Delete invoice", "Borrar factura")}</button>}
      </form>
    </Modal>
  );
}
