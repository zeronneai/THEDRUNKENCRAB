"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Card, Empty, Loading, Modal, Page, Toggle, useTr } from "@/components/portal/ui";
import { money, slug } from "@/lib/menu";
import { useMe } from "@/lib/portal-client";
import { getDoc, setAvailable, setDoc, uploadPhoto } from "@/lib/store";
import type { Group, Item, Menu } from "@/lib/types";

const groupsToText = (gs: Group[]) => gs.map((g) => `${g.required ? "*" : ""}${g.multi ? "+" : ""}${g.label}\n${g.choices.map((c) => `  ${c.label}${c.price ? ` | ${(c.price / 100).toFixed(2)}` : ""}`).join("\n")}`).join("\n\n");
function textToGroups(t: string): Group[] {
  const out: Group[] = [];
  for (const raw of t.split("\n")) {
    if (!raw.trim()) continue;
    if (/^\s/.test(raw) && out.length) { const [label, p] = raw.split("|").map((x) => x.trim()); if (label) out[out.length - 1].choices.push({ id: slug(label), label, price: Math.round((parseFloat(p || "0") || 0) * 100) }); }
    else { let l = raw.trim(); const required = l.startsWith("*"); if (required) l = l.slice(1); const multi = l.startsWith("+"); if (multi) l = l.slice(1); out.push({ id: slug(l) || `g${out.length}`, label: l.trim(), required: required && !multi, multi: multi || undefined, choices: [] }); }
  }
  return out.filter((g) => g.choices.length);
}

/** Menu manager: prices, photos, sold out, market price of the day, options. Saved changes show on the site right away. */
export default function MenuAdmin() {
  const { tr, lang } = useTr();
  const me = useMe();
  const owner = me?.role === "owner";
  const [menu, setMenu] = useState<Menu | null>(null);
  const [cat, setCat] = useState("");
  const [edit, setEdit] = useState<Item | null>(null);
  const [isNew, setIsNew] = useState(false);
  useEffect(() => { getDoc("menu").then((m) => { setMenu(m); setCat(m.categories[0]?.id || ""); }); }, []);
  if (!menu) return <Loading />;
  const save = async (m: Menu) => { setMenu(m); await setDoc("menu", m); };
  const toggle = async (i: Item) => { setMenu({ ...menu, items: menu.items.map((x) => (x.id === i.id ? { ...x, available: !x.available } : x)) }); await setAvailable(i.id, !i.available); };
  const blank: Item = { id: "", cat, name: "", desc: "", price: 0, market: false, photo: "", available: true, dineInOnly: false, popular: false, options: [] };
  const list = menu.items.filter((i) => i.cat === cat);
  return (
    <Page kicker={tr("What guests see and what they pay", "Lo que ve y paga el cliente")} title={tr("Menu & photos", "Menú y fotos")}
      actions={owner && <button onClick={() => { setIsNew(true); setEdit(blank); }} className="btn-amber !py-2.5">+ {tr("New dish", "Platillo nuevo")}</button>}>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {menu.categories.map((c) => <button key={c.id} onClick={() => setCat(c.id)} className={`cond shrink-0 rounded-full px-4 py-2 text-[12px] ${c.id === cat ? "bg-navy text-foam" : "bg-white text-navy/60"}`}>{lang === "es" ? c.es : c.name} ({menu.items.filter((i) => i.cat === c.id).length})</button>)}
      </div>
      {list.length === 0 ? <Empty text={tr("No dishes in this category yet.", "Aún no hay platillos en esta categoría.")} /> : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((i) => (
            <Card key={i.id} className={`flex items-center gap-3 p-3 ${i.available ? "" : "opacity-60"}`}>
              <button onClick={() => owner && (setIsNew(false), setEdit(i))} className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl bg-navy/5">
                {i.photo ? <Image src={i.photo} alt="" fill sizes="72px" className="object-cover" unoptimized={i.photo.startsWith("data:")} /> : <span className="cond grid h-full place-items-center text-[9px] text-navy/40">{tr("No photo", "Sin foto")}</span>}
              </button>
              <button onClick={() => owner && (setIsNew(false), setEdit(i))} className="min-w-0 flex-1 text-left">
                <p className="truncate text-[16px] font-bold leading-tight">{i.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[13px]">
                  <span className="display text-[16px] text-claw">{i.price === null ? "MKT" : money(i.price)}</span>
                  {i.price === null && <span className="chip bg-claw text-white">{tr("Set today's price", "Pon el precio de hoy")}</span>}
                  {i.market && i.price !== null && <span className="chip bg-amber/25 text-amber-deep">{tr("Market", "Mercado")}</span>}
                  {i.dineInOnly && <span className="chip bg-navy/10">{tr("Dine in only", "Solo local")}</span>}
                  {i.popular && <span className="chip bg-navy/10">★</span>}
                </p>
              </button>
              <div className="w-[104px] shrink-0 text-right"><Toggle on={i.available} onChange={() => toggle(i)} label="" /><p className="cond -mt-2 text-[10px] text-navy/50">{i.available ? tr("Available", "Disponible") : tr("Sold out", "Agotado")}</p></div>
            </Card>
          ))}
        </div>
      )}
      {!owner && <p className="mt-4 text-[13px] text-navy/50">{tr("Staff can switch dishes to sold out. Prices and photos are changed by the owner.", "El staff puede marcar agotados. Precios y fotos los cambia el dueño.")}</p>}
      {edit && <Editor item={edit} isNew={isNew} menu={menu} onClose={() => setEdit(null)}
        onSave={async (it) => { await save({ ...menu, items: isNew ? [...menu.items, it] : menu.items.map((x) => (x.id === edit.id ? it : x)) }); setEdit(null); }}
        onDelete={async () => { await save({ ...menu, items: menu.items.filter((x) => x.id !== edit.id) }); setEdit(null); }} />}
    </Page>
  );
}

function Editor({ item, isNew, menu, onClose, onSave, onDelete }: { item: Item; isNew: boolean; menu: Menu; onClose: () => void; onSave: (i: Item) => Promise<void>; onDelete: () => Promise<void> }) {
  const { tr, lang } = useTr();
  const [f, setF] = useState(item);
  const [price, setPrice] = useState(item.price === null ? "" : (item.price / 100).toFixed(2));
  const [opts, setOpts] = useState(groupsToText(item.options));
  const [busy, setBusy] = useState(""); const [err, setErr] = useState(""); const [sure, setSure] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const set = <Kk extends keyof Item>(k: Kk, v: Item[Kk]) => setF((x) => ({ ...x, [k]: v }));
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fl = e.target.files?.[0]; if (!fl) return;
    setBusy("photo"); setErr("");
    try { set("photo", await uploadPhoto(fl)); } catch { setErr(tr("That photo could not be uploaded. Try a JPG or PNG.", "No se pudo subir esa foto. Prueba con JPG o PNG.")); }
    setBusy("");
  };
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const cents = price.trim() === "" ? null : Math.round(parseFloat(price) * 100);
    if (f.name.trim().length < 2) return setErr(tr("Write the name.", "Escribe el nombre."));
    if (cents !== null && (!Number.isFinite(cents) || cents < 0)) return setErr(tr("Check the price.", "Revisa el precio."));
    if (cents === null && !f.market) return setErr(tr("Write a price, or turn on market price.", "Escribe un precio o activa precio de mercado."));
    let id = f.id || slug(f.name);
    if (isNew) while (menu.items.some((x) => x.id === id)) id += "-2";
    setBusy("save");
    try { await onSave({ ...f, id, name: f.name.trim(), price: cents, options: textToGroups(opts) }); } catch (x) { setErr((x as Error).message); setBusy(""); }
  };
  return (
    <Modal wide title={isNew ? tr("New dish", "Platillo nuevo") : tr("Edit dish", "Editar platillo")} onClose={onClose}>
      <form onSubmit={go} className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border-2 border-dashed border-navy/20 bg-white">
            {f.photo ? <Image src={f.photo} alt="" fill sizes="180px" className="object-cover" unoptimized={f.photo.startsWith("data:")} /> : <span className="cond grid h-full place-items-center text-[11px] text-navy/40">{tr("No photo", "Sin foto")}</span>}
          </div>
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={pick} />
          <button type="button" onClick={() => file.current?.click()} className="btn-navy mt-2 w-full !py-2 !text-[12px]">{busy === "photo" ? "..." : f.photo ? tr("Change photo", "Cambiar foto") : tr("Upload photo", "Subir foto")}</button>
          {f.photo && <button type="button" onClick={() => set("photo", "")} className="cond mt-1 w-full py-1 text-[11px] text-navy/45">{tr("Remove photo", "Quitar foto")}</button>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="col-span-2"><span className="label">{tr("Name", "Nombre")}</span><input className="field" value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label><span className="label">{tr("Price ($)", "Precio ($)")}</span><input className="field !text-[20px] font-bold" inputMode="decimal" placeholder={f.market ? "MKT" : "0.00"} value={price} onChange={(e) => setPrice(e.target.value)} /></label>
          <label><span className="label">{tr("Category", "Categoría")}</span><select className="field" value={f.cat} onChange={(e) => set("cat", e.target.value)}>{menu.categories.map((c) => <option key={c.id} value={c.id}>{lang === "es" ? c.es : c.name}</option>)}</select></label>
          <label className="col-span-2"><span className="label">{tr("Description", "Descripción")}</span><textarea className="field" rows={2} value={f.desc} onChange={(e) => set("desc", e.target.value)} /></label>
          <div className="col-span-2 divide-y divide-navy/10 rounded-xl bg-white px-4">
            <Toggle on={f.available} onChange={(v) => set("available", v)} label={tr("Available", "Disponible")} help={tr("Off shows it as sold out.", "Apagado sale como agotado.")} />
            <Toggle on={f.market} onChange={(v) => set("market", v)} label={tr("Market price", "Precio de mercado")} help={tr("Leave the price empty to show MKT (guests call). Write today's price to sell it online.", "Deja el precio vacío para mostrar MKT (el cliente llama). Escribe el precio de hoy para venderlo en línea.")} />
            <Toggle on={f.dineInOnly} onChange={(v) => set("dineInOnly", v)} label={tr("Dine in only", "Solo en el local")} help={tr("Shown on the menu, not sold online.", "Sale en el menú, no se vende en línea.")} />
            <Toggle on={f.popular} onChange={(v) => set("popular", v)} label={tr("Popular badge", "Etiqueta de favorito")} />
          </div>
          <label className="col-span-2"><span className="label">{tr("Options (sauces, sides, sizes)", "Opciones (salsas, acompañantes, tamaños)")}</span>
            <textarea className="field font-mono !text-[13px]" rows={6} value={opts} onChange={(e) => setOpts(e.target.value)} spellCheck={false} />
            <span className="mt-1 block text-[12px] leading-snug text-navy/50">{tr("One group per block. Start the title with * if the guest must choose one, or + if they can pick several. Indent each choice; add a surcharge after | (example:  Large | 2.50).", "Un grupo por bloque. Empieza el título con * si el cliente debe escoger una, o con + si puede escoger varias. Cada opción va con sangría; el cargo extra va después de | (ejemplo:  Grande | 2.50).")}</span>
          </label>
          {err && <p className="col-span-2 text-[14px] font-semibold text-claw">{err}</p>}
          <button disabled={!!busy} className="btn-amber col-span-2 disabled:opacity-60">{busy === "save" ? "..." : tr("Save", "Guardar")}</button>
          {!isNew && (sure ? <button type="button" onClick={onDelete} className="cond col-span-2 rounded-xl border-2 border-claw py-2 text-[12px] text-claw">{tr("Yes, delete this dish", "Sí, borrar este platillo")}</button>
            : <button type="button" onClick={() => setSure(true)} className="cond col-span-2 py-1 text-[11px] text-navy/45">{tr("Delete dish", "Borrar platillo")}</button>)}
        </div>
      </form>
    </Modal>
  );
}
