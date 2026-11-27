"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, Loading, Page, Stat, usd, useTr } from "@/components/portal/ui";
import { todayYMD, useMe } from "@/lib/portal-client";
import { getDoc, listOrders, onStore } from "@/lib/store";
import type { InvItem, Menu, Order } from "@/lib/types";

export default function PortalHome() {
  const { tr } = useTr();
  const me = useMe();
  const owner = me?.role === "owner";
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [inv, setInv] = useState<InvItem[]>([]);
  const [menu, setMenu] = useState<Menu | null>(null);
  useEffect(() => {
    const get = () => { listOrders().then(setOrders).catch(() => setOrders([])); getDoc("inventory").then(setInv).catch(() => {}); getDoc("menu").then(setMenu).catch(() => {}); };
    get(); return onStore(get);
  }, []);
  if (!orders) return <Loading />;
  const today = todayYMD();
  const local = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
  const todays = orders.filter((o) => o.status !== "cancelled" && local(o.created) === today);
  const open = orders.filter((o) => !["done", "cancelled"].includes(o.status));
  const toCollect = open.filter((o) => !o.paid && o.payMethod === "counter");
  const low = inv.filter((i) => i.onHand < i.par);
  const noPrice = menu?.items.filter((i) => i.price === null) || [];
  const soldOut = menu?.items.filter((i) => !i.available) || [];
  const tiles = [
    { href: "/portal/orders", en: "Kitchen screen", es: "Pantalla de cocina", den: "Orders as they come in", des: "Pedidos conforme llegan", tone: "bg-claw text-white" },
    { href: "/portal/menu", en: "Prices, photos, sold out", es: "Precios, fotos, agotados", den: "Change the menu in seconds", des: "Cambia el menú en segundos", tone: "bg-amber" },
    { href: "/portal/inventory", en: "Receive or count stock", es: "Recibir o contar inventario", den: "Deliveries, usage, waste", des: "Entradas, salidas, merma", tone: "bg-white" },
    ...(owner ? [{ href: "/portal/settings", en: "Payments & costs", es: "Pagos y costos", den: "How guests pay, fees, tax, tips", des: "Cómo pagan, cargos, impuesto, propinas", tone: "bg-white" }] : []),
  ];
  return (
    <Page kicker="The Drunken Crab · North Hollywood" title={`${tr("Hi", "Hola")}, ${me?.name || ""}`}>
      {me?.demo && owner && (
        <Card className="mb-6 !border-dashed !border-amber-deep/50 bg-amber/10 p-5">
          <p className="display text-[19px]">{tr("Preview mode: try everything", "Modo muestra: prueba todo")}</p>
          <p className="mt-1 text-[14.5px] text-navy/75">{tr("Place an order on the site in another tab and watch it land in Orders. Change a price or upload a photo in Menu and see it on the site. Everything is kept in this browser and nothing is charged. Going live needs three keys: database, Stripe and your passwords (see the README).", "Haz un pedido en el sitio en otra pestaña y míralo caer en Pedidos. Cambia un precio o sube una foto en Menú y velo en el sitio. Todo se guarda en este navegador y no se cobra nada. Para salir en vivo faltan tres llaves: base de datos, Stripe y tus contraseñas (ver README).")}</p>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={tr("Orders in progress", "Pedidos en curso")} value={open.length} tone={open.length ? "bg-claw text-white" : "bg-white"} href="/portal/orders" />
        <Stat label={tr("Online sales today", "Ventas en línea hoy")} value={owner ? usd(todays.reduce((a, o) => a + o.totals.total, 0)) : todays.length} sub={`${todays.length} ${tr("orders", "pedidos")}`} />
        <Stat label={tr("To collect at the counter", "Por cobrar en mostrador")} value={toCollect.length} tone={toCollect.length ? "bg-amber" : "bg-white"} href="/portal/orders" sub={toCollect.length ? usd(toCollect.reduce((a, o) => a + o.totals.total, 0)) : undefined} />
        <Stat label={tr("Stock below par", "Inventario bajo mínimo")} value={low.length} href="/portal/inventory" />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {tiles.map((x) => <Link key={x.href} href={x.href} className={`rounded-2xl border border-navy/10 ${x.tone} p-5 transition hover:-translate-y-0.5 hover:shadow-lg`}><p className="display text-[22px]">{tr(x.en, x.es)}</p><p className="mt-1 text-[14px] opacity-80">{tr(x.den, x.des)}</p></Link>)}
      </div>
      {(noPrice.length > 0 || soldOut.length > 0) && (
        <Card className="mt-6 p-5">
          <p className="cond text-[12px] text-claw">{tr("Menu to review", "Menú por revisar")}</p>
          {noPrice.length > 0 && <p className="mt-2 text-[14.5px]"><b>{tr("Market price not set today", "Precio de mercado sin poner hoy")}:</b> {noPrice.map((i) => i.name).join(", ")}. <Link href="/portal/menu" className="font-semibold text-claw underline">{tr("Set prices", "Poner precios")}</Link></p>}
          {soldOut.length > 0 && <p className="mt-2 text-[14.5px]"><b>{tr("Sold out", "Agotados")}:</b> {soldOut.map((i) => i.name).join(", ")}</p>}
        </Card>
      )}
    </Page>
  );
}
