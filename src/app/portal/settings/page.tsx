"use client";
import { useEffect, useState } from "react";
import { Card, Empty, Loading, Page, Toggle, useTr } from "@/components/portal/ui";
import { useMe } from "@/lib/portal-client";
import { getDoc, loadShop, resetDemo, setDoc } from "@/lib/store";
import type { Settings } from "@/lib/types";

/** Everything the owner controls about charging: how guests can pay, fees, tax, tips, delivery rules. */
export default function SettingsPage() {
  const { tr } = useTr();
  const me = useMe();
  const [s, setS] = useState<Settings | null>(null);
  const [card, setCard] = useState(true);
  const [state, setState] = useState<"" | "dirty" | "busy" | "ok">("");
  useEffect(() => { getDoc("settings").then(setS); loadShop().then((x) => setCard(x.card)); }, []);
  if (me?.role !== "owner") return <div className="p-6"><Empty text={tr("Only the owner can see this.", "Solo el dueño puede ver esto.")} /></div>;
  if (!s) return <Loading />;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => { setS({ ...s, [k]: v }); setState("dirty"); };
  const Dollars = ({ k, label, help }: { k: "deliveryFee" | "deliveryMin" | "freeDeliveryOver"; label: string; help?: string }) => (
    <label className="block"><span className="label">{label}</span><input className="field" inputMode="decimal" defaultValue={(s[k] / 100).toFixed(2)} onBlur={(e) => set(k, Math.max(0, Math.round((parseFloat(e.target.value) || 0) * 100)))} />{help && <span className="mt-1 block text-[12px] text-navy/50">{help}</span>}</label>
  );
  const Num = ({ k, label, help, step = 1 }: { k: "taxRate" | "serviceFee" | "prepMinutes" | "deliveryMinutes"; label: string; help?: string; step?: number }) => (
    <label className="block"><span className="label">{label}</span><input className="field" type="number" min={0} step={step} defaultValue={s[k]} onBlur={(e) => set(k, Math.max(0, parseFloat(e.target.value) || 0))} />{help && <span className="mt-1 block text-[12px] text-navy/50">{help}</span>}</label>
  );
  const save = async () => { setState("busy"); await setDoc("settings", s); setState("ok"); };
  return (
    <Page kicker={tr("You decide how and how much", "Tú decides cómo y cuánto")} title={tr("Payments & costs", "Pagos y costos")}
      actions={<button onClick={save} disabled={state !== "dirty"} className="btn-amber !py-2.5 disabled:opacity-50">{state === "ok" ? `✓ ${tr("Saved", "Guardado")}` : state === "busy" ? "..." : tr("Save changes", "Guardar cambios")}</button>}>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="display text-[22px]">{tr("Online ordering", "Pedidos en línea")}</h2>
          <div className="mt-2 divide-y divide-navy/10">
            <Toggle on={s.ordersOpen} onChange={(v) => set("ordersOpen", v)} label={tr("Accept online orders", "Aceptar pedidos en línea")} help={tr("Turn off to pause when the kitchen is slammed.", "Apágalo para pausar cuando la cocina está a tope.")} />
            <Toggle on={s.pickup} onChange={(v) => set("pickup", v)} label={tr("Pickup", "Para recoger")} />
            <Toggle on={s.delivery} onChange={(v) => set("delivery", v)} label={tr("Delivery", "A domicilio")} />
          </div>
          <label className="mt-3 block"><span className="label">{tr("Notice on the ordering page", "Aviso en la página de pedidos")}</span><input className="field" maxLength={160} defaultValue={s.notice} onBlur={(e) => set("notice", e.target.value)} placeholder={tr("Example: Crawfish season is here!", "Ejemplo: ¡Llegó la temporada de crawfish!")} /></label>
        </Card>

        <Card className="p-5">
          <h2 className="display text-[22px]">{tr("How guests can pay", "Cómo puede pagar el cliente")}</h2>
          <div className="mt-2 divide-y divide-navy/10">
            <Toggle on={s.payOnline} onChange={(v) => set("payOnline", v)} label={tr("Card online, when ordering", "Tarjeta en línea, al ordenar")} help={tr("The money goes to your Stripe account.", "El dinero cae en tu cuenta de Stripe.")} />
            <Toggle on={s.payAtPickup} onChange={(v) => set("payAtPickup", v)} label={tr("Pay at the counter (pickup)", "Pagar en mostrador (para recoger)")} help={tr("The order arrives as “Collect”. Mark it paid when they pay.", "El pedido llega como “Cobrar”. Lo marcas pagado cuando paguen.")} />
            <Toggle on={s.payOnDelivery} onChange={(v) => set("payOnDelivery", v)} label={tr("Pay the driver (delivery)", "Pagar al repartidor (a domicilio)")} />
          </div>
          {!card && <p className="mt-3 rounded-xl bg-claw/10 px-3 py-2 text-[13px] text-claw">{tr("Card payments are not connected yet: add STRIPE_SECRET_KEY in the hosting settings. Until then guests only see the other options.", "El cobro con tarjeta aún no está conectado: falta STRIPE_SECRET_KEY en el hosting. Mientras tanto el cliente solo ve las otras opciones.")}</p>}
          {me?.demo && <p className="mt-3 rounded-xl bg-amber/15 px-3 py-2 text-[13px]">{tr("Preview: the card step is simulated and nothing is charged.", "Muestra: el paso de tarjeta es simulado y no se cobra nada.")}</p>}
        </Card>

        <Card className="p-5">
          <h2 className="display text-[22px]">{tr("Tax, fees and tips", "Impuesto, cargos y propinas")}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Num k="taxRate" label={tr("Sales tax (%)", "Impuesto (%)")} step={0.05} />
            <Num k="serviceFee" label={tr("Service fee (%)", "Cargo por servicio (%)")} step={0.5} help={tr("0 turns it off.", "0 lo apaga.")} />
            <label className="col-span-2 block"><span className="label">{tr("Tip options (%)", "Opciones de propina (%)")}</span><input className="field" defaultValue={s.tips.join(", ")} onBlur={(e) => set("tips", e.target.value.split(/[\s,]+/).map(Number).filter((n) => n > 0 && n <= 50).slice(0, 4))} /><span className="mt-1 block text-[12px] text-navy/50">{tr("Up to four, separated by commas. Leave empty to hide tips.", "Hasta cuatro, separadas por coma. Vacío oculta la propina.")}</span></label>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="display text-[22px]">{tr("Delivery and timing", "Envío y tiempos")}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Dollars k="deliveryFee" label={tr("Delivery fee ($)", "Costo de envío ($)")} />
            <Dollars k="deliveryMin" label={tr("Delivery minimum ($)", "Mínimo para envío ($)")} />
            <Dollars k="freeDeliveryOver" label={tr("Free delivery over ($)", "Envío gratis desde ($)")} help={tr("0 means never free.", "0 es nunca gratis.")} />
            <label className="block"><span className="label">{tr("ZIP codes served", "Códigos postales")}</span><input className="field" defaultValue={s.deliveryZips} onBlur={(e) => set("deliveryZips", e.target.value)} placeholder="91605, 91606" /><span className="mt-1 block text-[12px] text-navy/50">{tr("Empty means any ZIP.", "Vacío es cualquiera.")}</span></label>
            <Num k="prepMinutes" label={tr("Pickup ready in (min)", "Listo para recoger en (min)")} />
            <Num k="deliveryMinutes" label={tr("Delivery in (min)", "Entrega en (min)")} />
          </div>
        </Card>
      </div>
      {me?.demo && <button onClick={() => { resetDemo(); location.reload(); }} className="cond mt-6 text-[12px] text-navy/50 underline">{tr("Reset the preview data in this browser", "Reiniciar los datos de muestra en este navegador")}</button>}
    </Page>
  );
}
