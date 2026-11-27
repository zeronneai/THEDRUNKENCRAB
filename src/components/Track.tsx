"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import TipsyCrab from "./TipsyCrab";
import { T } from "@/lib/lang";
import { money } from "@/lib/menu";
import { MAIN } from "@/lib/site";
import { fetchOrder, onStore } from "@/lib/store";
import type { Order } from "@/lib/types";

const STEPS = { pickup: ["new", "preparing", "ready", "done"], delivery: ["new", "preparing", "out", "done"] } as const;
const NAME: Record<string, [string, string]> = { new: ["Order received", "Pedido recibido"], preparing: ["In the pot", "En la olla"], ready: ["Ready for pickup", "Listo para recoger"], out: ["On its way", "Va en camino"], done: ["Enjoy!", "¡Provecho!"] };

/** The guest's order page: live status, payment state and receipt. */
export default function Track({ id }: { id: string }) {
  const qs = useSearchParams();
  const [o, setO] = useState<Order | null | undefined>(undefined);
  useEffect(() => {
    let first = true;
    const get = () => fetchOrder(id, first ? qs.get("session") : null).then((x) => { first = false; setO(x); }).catch(() => {});
    get();
    const t = setInterval(get, 8000);
    const off = onStore(get);
    return () => { clearInterval(t); off(); };
  }, [id, qs]);

  if (o === undefined) return <div className="night grid min-h-screen place-items-center"><div className="animate-sway"><TipsyCrab size={150} /></div></div>;
  if (!o) return <div className="night grid min-h-screen place-items-center px-4 text-center text-foam"><div><TipsyCrab size={150} className="mx-auto" /><p className="display mt-4 text-[30px]"><T en="We cannot find that order" es="No encontramos ese pedido" /></p><Link href="/order" className="btn-amber mt-5"><T en="Back to the menu" es="Volver al menú" /></Link></div></div>;
  const steps = STEPS[o.mode] as readonly string[];
  const at = Math.max(0, steps.indexOf(o.status));
  const cancelled = o.status === "cancelled";
  const unpaidOnline = o.payMethod === "online" && !o.paid;
  return (
    <div className="min-h-screen bg-foam pb-16">
      <div className="night px-4 pb-16 pt-6 text-center text-foam">
        <Link href="/"><Image src="/brand/logo.png" alt="The Drunken Crab" width={640} height={640} className="mx-auto h-20 w-20" /></Link>
        <p className="cond mt-4 text-[13px] text-amber"><T en="Order" es="Pedido" /> {o.number} · {o.mode === "pickup" ? <T en="Pickup" es="Paso por él" /> : <T en="Delivery" es="A domicilio" />}</p>
        <h1 className="display mt-2 text-[40px] md:text-[56px]">{cancelled ? <T en="Order cancelled" es="Pedido cancelado" /> : unpaidOnline ? <T en="Payment pending" es="Pago pendiente" /> : <T en={NAME[steps[at]][0]} es={NAME[steps[at]][1]} />}</h1>
        {!cancelled && !unpaidOnline && at < steps.length - 1 && <p className="mt-2 text-foam/70"><T en={`About ${o.etaMinutes} minutes from when you ordered`} es={`Unos ${o.etaMinutes} minutos desde que pediste`} /></p>}
      </div>
      <div className="mx-auto -mt-10 max-w-xl space-y-4 px-4">
        {!cancelled && (
          <div className="card p-5">
            <ol className="flex items-start justify-between">
              {steps.map((s, k) => (
                <li key={s} className="relative flex flex-1 flex-col items-center text-center">
                  {k > 0 && <span className={`absolute right-1/2 top-4 h-1 w-full ${k <= at ? "bg-amber" : "bg-navy/10"}`} />}
                  <span className={`relative z-10 grid h-9 w-9 place-items-center rounded-full text-[14px] font-bold ${k <= at ? "bg-amber text-navy shadow-[0_3px_0_0_#C97A00]" : "bg-navy/10 text-navy/40"} ${k === at && at < steps.length - 1 ? "animate-pulse" : ""}`}>{k < at ? "✓" : k + 1}</span>
                  <span className={`cond mt-2 text-[10.5px] leading-tight ${k <= at ? "" : "text-navy/40"}`}><T en={NAME[s][0]} es={NAME[s][1]} /></span>
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className={`card flex items-center justify-between gap-3 p-4 ${o.paid ? "" : "!border-amber"}`}>
          <div><p className="cond text-[12px] text-navy/55"><T en="Payment" es="Pago" /></p><p className="font-bold">{o.paid ? <T en="Paid" es="Pagado" /> : o.payMethod === "online" ? <T en="Card payment not completed" es="Pago con tarjeta sin completar" /> : o.mode === "pickup" ? <T en="Pay at the counter when you pick up" es="Pagas en mostrador al recoger" /> : <T en="Pay the driver on delivery" es="Le pagas al repartidor" />}</p></div>
          <span className={`chip ${o.paid ? "bg-ok/15 text-ok" : "bg-amber/25 text-amber-deep"}`}>{o.paid ? "✓" : money(o.totals.total)}</span>
        </div>
        {unpaidOnline && !cancelled && <p className="text-center text-[14px] text-navy/60"><T en="If you closed the payment page, place the order again or call us." es="Si cerraste la página de pago, haz el pedido de nuevo o llámanos." /></p>}
        <div className="card p-5">
          <ul className="space-y-2">{o.lines.map((l, i) => <li key={i} className="flex justify-between gap-3 text-[15px]"><span><b>{l.qty} ×</b> {l.name}{l.options.length > 0 && <span className="block text-[12.5px] text-navy/55">{l.options.join(" · ")}</span>}</span><span className="font-semibold">{money(l.unit * l.qty)}</span></li>)}</ul>
          <dl className="mt-4 space-y-1 border-t border-navy/10 pt-3 text-[14px] text-navy/70">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt><T en="Tax" es="Impuesto" /></dt><dd>{money(o.totals.tax)}</dd></div>
            {o.totals.serviceFee > 0 && <div className="flex justify-between"><dt><T en="Service fee" es="Cargo por servicio" /></dt><dd>{money(o.totals.serviceFee)}</dd></div>}
            {o.mode === "delivery" && <div className="flex justify-between"><dt><T en="Delivery" es="Envío" /></dt><dd>{money(o.totals.deliveryFee)}</dd></div>}
            {o.totals.tip > 0 && <div className="flex justify-between"><dt><T en="Tip" es="Propina" /></dt><dd>{money(o.totals.tip)}</dd></div>}
            <div className="flex justify-between pt-1 text-[17px] font-bold text-navy"><dt>Total</dt><dd>{money(o.totals.total)}</dd></div>
          </dl>
        </div>
        <div className="card p-5 text-[15px]">
          <p className="font-bold">{o.mode === "pickup" ? <T en="Pick up at" es="Recoges en" /> : <T en="Delivering to" es="Entregamos en" />}</p>
          <p className="text-navy/70">{o.mode === "pickup" ? `${MAIN.street}, ${MAIN.city}, ${MAIN.state} ${MAIN.zip}` : `${o.customer.address}, ${o.customer.zip}`}</p>
          <div className="mt-3 flex flex-wrap gap-2">{o.mode === "pickup" && <a href={MAIN.maps} target="_blank" rel="noopener" className="btn-line !px-4 !py-2 !text-[12px]"><T en="Directions" es="Cómo llegar" /></a>}<a href={`tel:${MAIN.tel}`} className="btn-line !px-4 !py-2 !text-[12px]"><T en="Call the restaurant" es="Llamar al restaurante" /></a><Link href="/order" className="btn-line !px-4 !py-2 !text-[12px]"><T en="Order more" es="Pedir más" /></Link></div>
        </div>
      </div>
    </div>
  );
}
