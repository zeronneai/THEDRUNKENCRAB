"use client";
import { useEffect, useRef, useState } from "react";
import { Badge, Card, Empty, Loading, Page, usd, useTr } from "@/components/portal/ui";
import { ago } from "@/lib/portal-client";
import { listOrders, onStore, updateOrder } from "@/lib/store";
import type { Order, OrderStatus } from "@/lib/types";

const NEXT: Record<string, { to: OrderStatus; en: string; es: string } | null> = {
  new: { to: "preparing", en: "Start cooking", es: "Empezar a preparar" }, preparing: { to: "ready", en: "Mark ready", es: "Marcar listo" },
  ready: { to: "done", en: "Handed over", es: "Entregado" }, out: { to: "done", en: "Delivered", es: "Entregado" }, done: null, cancelled: null,
};
const LABEL: Record<string, [string, string]> = { new: ["New", "Nuevo"], preparing: ["Cooking", "Preparando"], ready: ["Ready", "Listo"], out: ["On its way", "En camino"], done: ["Done", "Terminado"], cancelled: ["Cancelled", "Cancelado"] };

/** Kitchen screen: every online order, newest first. Refreshes by itself and chimes on a new order. */
export default function Orders() {
  const { tr, lang } = useTr();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<"open" | "done">("open");
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    const get = () => listOrders().then((o) => {
      if (seen.current && o.some((x) => !seen.current!.has(x.id))) chime();
      seen.current = new Set(o.map((x) => x.id)); setOrders(o);
    }).catch(() => {});
    get(); const t = setInterval(get, 10_000); const off = onStore(get);
    return () => { clearInterval(t); off(); };
  }, []);
  const act = async (o: Order, patch: { status?: OrderStatus; paid?: boolean }) => {
    setOrders((xs) => (xs || []).map((x) => (x.id === o.id ? { ...x, ...patch } : x)));
    await updateOrder(o.id, patch).catch(() => {});
  };
  if (!orders) return <Loading />;
  const open = orders.filter((o) => !["done", "cancelled"].includes(o.status));
  const list = tab === "open" ? open : orders.filter((o) => ["done", "cancelled"].includes(o.status));
  return (
    <Page kicker={tr("Refreshes every 10 seconds", "Se actualiza cada 10 segundos")} title={tr("Orders", "Pedidos")}>
      <div className="mb-4 flex gap-2">
        {(["open", "done"] as const).map((k) => <button key={k} onClick={() => setTab(k)} className={`cond rounded-full px-4 py-2 text-[12px] ${tab === k ? "bg-navy text-foam" : "bg-white text-navy/60"}`}>{k === "open" ? `${tr("In progress", "En curso")} (${open.length})` : tr("History", "Historial")}</button>)}
      </div>
      {list.length === 0 ? <Empty text={tr("No orders here right now.", "No hay pedidos aquí por ahora.")} /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((o) => {
            const next = o.status === "preparing" && o.mode === "delivery" ? { to: "out" as const, en: "Out for delivery", es: "Salió a entrega" } : NEXT[o.status];
            return (
              <Card key={o.id} className={`flex flex-col p-4 ${o.status === "new" ? "!border-claw ring-2 ring-claw/30" : ""}`}>
                <div className="flex items-start justify-between gap-2">
                  <div><p className="display text-[22px] leading-none">{o.number}</p><p className="mt-1 text-[12.5px] text-navy/55">{ago(o.created, lang)} · {o.customer.name}</p></div>
                  <div className="flex flex-col items-end gap-1"><Badge s={o.status} label={tr(...LABEL[o.status])} /><span className={`chip ${o.mode === "delivery" ? "bg-sea/15 text-sea" : "bg-wood/15 text-wood-dark"}`}>{o.mode === "delivery" ? tr("Delivery", "Domicilio") : tr("Pickup", "Recoger")}</span></div>
                </div>
                <ul className="mt-3 flex-1 space-y-1.5 border-y border-navy/10 py-3 text-[14.5px]">
                  {o.lines.map((l, i) => <li key={i}><b>{l.qty} ×</b> {l.name}{l.options.length > 0 && <span className="block pl-6 text-[12.5px] text-navy/55">{l.options.join(" · ")}</span>}{l.note && <span className="block pl-6 text-[12.5px] font-semibold text-claw">“{l.note}”</span>}</li>)}
                </ul>
                {o.customer.notes && <p className="mt-2 rounded-lg bg-amber/15 px-3 py-1.5 text-[13px]">{o.customer.notes}</p>}
                {o.mode === "delivery" && <p className="mt-2 text-[13px] text-navy/70">📍 {o.customer.address}, {o.customer.zip}</p>}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <a href={`tel:${o.customer.phone}`} className="text-[13px] font-semibold underline">{o.customer.phone}</a>
                  <div className="flex items-center gap-2"><span className="display text-[18px]">{usd(o.totals.total)}</span><Badge s={o.paid ? "paid" : "unpaid"} label={o.paid ? tr("Paid", "Pagado") : o.payMethod === "online" ? tr("Card pending", "Tarjeta pendiente") : tr("Collect", "Cobrar")} /></div>
                </div>
                {tab === "open" && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {next && <button onClick={() => act(o, { status: next.to })} className="btn-amber col-span-2 !py-2.5 !text-[13px]">{tr(next.en, next.es)}</button>}
                    {!o.paid && <button onClick={() => act(o, { paid: true })} className="btn-line !px-2 !py-2 !text-[11px]">{tr("Mark as paid", "Marcar pagado")}</button>}
                    <button onClick={() => act(o, { status: "cancelled" })} className={`btn-line !px-2 !py-2 !text-[11px] text-claw ${o.paid ? "col-span-2" : ""}`}>{tr("Cancel order", "Cancelar pedido")}</button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </Page>
  );
}
function chime() {
  try {
    const A = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    [880, 1175].forEach((f, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = f; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0.0001, A.currentTime + i * 0.18); g.gain.exponentialRampToValueAtTime(0.25, A.currentTime + i * 0.18 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, A.currentTime + i * 0.18 + 0.3); o.start(A.currentTime + i * 0.18); o.stop(A.currentTime + i * 0.18 + 0.32); });
  } catch {}
}
