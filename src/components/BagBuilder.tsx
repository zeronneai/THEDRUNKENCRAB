"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import TipsyCrab from "./TipsyCrab";
import { T, useLang } from "@/lib/lang";
import { ITEMS, SAUCES, SPICE, priceLabel } from "@/lib/menu";
import { loadShop } from "@/lib/store";
import type { Item } from "@/lib/types";

const HEAT_BG = ["#FFE7A6", "#FFC24D", "#F47B2A", "#C8160C"];
const HEAT_ES = ["Suave", "Medio", "Picante", "Dime tonto"];

/** Three taps: catch, sauce, heat. Then it opens that exact bag in the ordering page. */
export default function BagBuilder() {
  const { lang } = useLang();
  const [items, setItems] = useState<Item[]>(ITEMS.filter((i) => i.cat === "pound"));
  const [catchId, setCatch] = useState("shrimp");
  const [sauce, setSauce] = useState("drunken-special");
  const [heat, setHeat] = useState(1);
  useEffect(() => { loadShop().then((s) => setItems(s.menu.items.filter((i) => i.cat === "pound" && i.available))); }, []);
  const item = items.find((i) => i.id === catchId) || items[0];
  const sc = SAUCES.find((s) => s.id === sauce)!;
  const href = `/order?add=${item?.id}&sauce=${sc.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}&spice=${SPICE[heat].toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_.65fr]">
      <div className="space-y-6">
        <Step n="1" title={<T en="Pick your catch" es="Escoge tu marisco" />}>
          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
            {items.map((i) => (
              <button key={i.id} onClick={() => setCatch(i.id)} className={`shrink-0 rounded-xl border-2 px-4 py-2.5 text-left transition ${i.id === item?.id ? "border-navy bg-navy text-foam shadow-[0_5px_0_0_#000]" : "border-navy/15 bg-white hover:border-amber"}`}>
                <span className="block text-[15px] font-bold leading-tight">{i.name}</span>
                <span className={`cond text-[11px] ${i.id === item?.id ? "text-amber" : "text-claw"}`}>{priceLabel(i)}{i.price !== null ? " / lb" : ""}</span>
              </button>
            ))}
          </div>
        </Step>
        <Step n="2" title={<T en="Season it with my sauce" es="Ponle mi salsa" />}>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {SAUCES.map((s) => (
              <button key={s.id} onClick={() => setSauce(s.id)} className={`rounded-xl border-2 p-3.5 text-left transition ${s.id === sauce ? "border-claw bg-claw text-white shadow-[0_5px_0_0_#A31A10]" : "border-navy/15 bg-white hover:border-claw"}`}>
                <span className="display block text-[19px]">{s.name}</span>
                <span className={`mt-1 block text-[13px] leading-snug ${s.id === sauce ? "text-white/85" : "text-navy/60"}`}>{lang === "es" ? s.es : s.en}</span>
              </button>
            ))}
          </div>
        </Step>
        <Step n="3" title={<T en="Spice it up" es="Súbele al picor" />}>
          <div className="grid grid-cols-4 gap-2">
            {SPICE.map((s, k) => (
              <button key={s} onClick={() => setHeat(k)} className={`rounded-xl border-2 px-2 py-3 text-center transition ${k === heat ? "-translate-y-1 border-navy shadow-[0_5px_0_0_#0E1F2B]" : "border-transparent opacity-75"}`} style={{ background: HEAT_BG[k], color: k === 3 ? "#fff" : "#0E1F2B" }}>
                <span className="block text-[18px]">{"🌶️".repeat(k) || "🧈"}</span>
                <span className="cond mt-1 block text-[11px] leading-tight">{lang === "es" ? HEAT_ES[k] : s}</span>
              </button>
            ))}
          </div>
        </Step>
      </div>

      {/* the bag */}
      <div className="relative lg:sticky lg:top-24 lg:self-start">
        <div className="relative overflow-hidden rounded-[28px] border-2 border-navy bg-white p-6 shadow-[0_8px_0_0_#0E1F2B]">
          <div className="absolute inset-x-0 top-0 h-3" style={{ background: "repeating-linear-gradient(90deg,#D92B1E 0 14px,#fff 14px 28px)" }} />
          <p className="cond mt-3 text-[12px] text-navy/50"><T en="Your bag" es="Tu bolsa" /></p>
          {item?.photo ? <div className="relative mx-auto my-2 aspect-[5/4] w-full max-w-[260px]"><Image key={item.id} src={item.photo} alt={item.name} fill sizes="260px" className="multiply animate-pop object-contain" unoptimized={item.photo.startsWith("data:")} /></div>
            : <div className="my-4 flex justify-center"><div className="animate-sway"><TipsyCrab size={150} /></div></div>}
          <p className="display text-[30px] leading-none">{item?.name}</p>
          <p className="mt-2 text-[15px] text-navy/70"><b>{sc.name}</b> · {lang === "es" ? HEAT_ES[heat] : SPICE[heat]} {"🌶️".repeat(heat)}</p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${25 + heat * 25}%`, background: HEAT_BG[heat] }} /></div>
          <div className="mt-4 flex items-end justify-between">
            <p className="display text-[34px] text-claw">{item ? priceLabel(item) : ""}</p>
            {item?.price === null && <p className="max-w-[150px] text-right text-[12px] leading-tight text-navy/55"><T en="Market price. Call for today's price." es="Precio de mercado. Llama para el precio de hoy." /></p>}
          </div>
          <Link href={href} className="btn-amber mt-4 w-full"><T en="Order this bag" es="Pedir esta bolsa" /></Link>
        </div>
      </div>
    </div>
  );
}
function Step({ n, title, children }: { n: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 flex items-center gap-3"><span className="display grid h-10 w-10 place-items-center rounded-full bg-amber text-[20px] shadow-[0_4px_0_0_#C97A00]">{n}</span><span className="display text-[24px]">{title}</span></p>
      {children}
    </div>
  );
}
