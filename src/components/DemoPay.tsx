"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import TipsyCrab from "./TipsyCrab";
import { T } from "@/lib/lang";
import { money } from "@/lib/menu";
import { demoPay, fetchOrder } from "@/lib/store";
import type { Order } from "@/lib/types";

/** Preview only. Stands in for the card payment page so the flow can be shown. No card data is asked for and nothing is charged. */
export default function DemoPay({ id }: { id: string }) {
  const router = useRouter();
  const [o, setO] = useState<Order | null>(null);
  useEffect(() => { fetchOrder(id).then(setO); }, [id]);
  return (
    <div className="night grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-sm rounded-[26px] bg-foam p-7 text-center">
        <div className="mx-auto w-fit animate-sway"><TipsyCrab size={120} /></div>
        <p className="chip mx-auto mt-2 bg-amber/25 text-amber-deep"><T en="Preview payment" es="Pago de muestra" /></p>
        <h1 className="display mt-3 text-[28px]"><T en="This is where the card page goes" es="Aquí va la página de la tarjeta" /></h1>
        <p className="mt-2 text-[14px] text-navy/65"><T en="In live mode the guest pays here with card on a secure Stripe page and the money goes to the restaurant's account. In preview nothing is charged." es="En vivo el cliente paga aquí con tarjeta en una página segura de Stripe y el dinero cae en la cuenta del restaurante. En muestra no se cobra nada." /></p>
        {o && <p className="display mt-4 text-[40px] text-claw">{money(o.totals.total)}</p>}
        {o && <p className="cond text-[12px] text-navy/55"><T en="Order" es="Pedido" /> {o.number}</p>}
        <button onClick={() => { demoPay(id); router.replace(`/track/${id}`); }} className="btn-amber mt-5 w-full"><T en="Simulate approved payment" es="Simular pago aprobado" /></button>
        <button onClick={() => router.replace(`/track/${id}`)} className="cond mt-3 text-[12px] text-navy/50"><T en="Simulate leaving without paying" es="Simular que no pagó" /></button>
      </div>
    </div>
  );
}
