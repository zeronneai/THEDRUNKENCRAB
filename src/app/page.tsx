import Image from "next/image";
import Link from "next/link";
import BagBuilder from "@/components/BagBuilder";
import MenuBoard from "@/components/MenuBoard";
import OpenPill from "@/components/OpenPill";
import Reveal from "@/components/Reveal";
import TipsyCrab from "@/components/TipsyCrab";
import { T } from "@/lib/lang";
import { weekRows } from "@/lib/hours";
import { SAUCES } from "@/lib/menu";
import { LOCATIONS, SITE } from "@/lib/site";

const FIZZ = [[4, 7, 7, 0], [11, 12, 10, 2], [19, 6, 8, 4], [27, 10, 12, 1], [36, 8, 9, 5], [46, 14, 13, 3], [55, 6, 7, 6], [63, 10, 11, 2.5], [72, 8, 9, 7], [81, 13, 12, 1.5], [89, 7, 8, 4.5], [96, 10, 10, 3.5]];
const Wave = ({ fill, className = "" }: { fill: string; className?: string }) => (
  <svg viewBox="0 0 2400 120" preserveAspectRatio="none" className={`h-[70px] w-[200%] ${className}`} aria-hidden>
    <path fill={fill} d="M0 60 C150 10 300 110 450 60 S750 10 900 60 1200 110 1350 60 1650 10 1800 60 2100 110 2250 60 2400 40 2400 60 V120 H0Z" />
  </svg>
);
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], DIA = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export default function Home() {
  return (
    <>
      {/* ---------- HERO: a porthole into the pot ---------- */}
      <section className="night relative overflow-hidden pt-[68px] text-foam">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {FIZZ.map(([l, s, d, dl], i) => <span key={i} className="fizz" style={{ left: `${l}%`, width: s, height: s, animationDuration: `${d}s`, animationDelay: `${dl}s` }} />)}
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-36 pt-12 md:grid-cols-[.9fr_1.1fr] md:px-8 md:pb-44 md:pt-20">
          <div className="relative order-2 mx-auto w-full max-w-[500px] md:order-1">
            <div className="absolute -inset-5 animate-ring rounded-full border-2 border-dashed border-amber/40" aria-hidden />
            <div className="porthole">
              <div className="glass aspect-square"><Image src="/photos/hero.webp" alt="A pile of king crab legs" fill priority sizes="(max-width:768px) 88vw, 480px" className="scale-110 object-cover" /></div>
            </div>
            <div className="absolute -right-4 -top-10 animate-sway md:-right-12"><TipsyCrab size={170} /></div>
            <div className="absolute -bottom-3 -left-2 rotate-[-8deg] rounded-xl bg-claw px-4 py-2 shadow-[0_5px_0_0_#A31A10] md:-left-8"><p className="hand text-[22px] font-bold text-white"><T en="bibs on, phones down" es="babero puesto, cel abajo" /></p></div>
          </div>
          <div className="order-1 md:order-2">
            <p className="cond text-[13px] text-amber">North Hollywood · Santa Barbara</p>
            <h1 className="display mt-3 text-[13.5vw] text-shadow sm:text-[72px] lg:text-[96px]">
              <T en={<>Get your<br /><span className="text-amber">claws</span> dirty.</>} es={<>Ensúciate<br />las <span className="text-amber">tenazas</span>.</>} />
            </h1>
            <p className="hand mt-5 max-w-xl text-[26px] text-foam/85 md:text-[30px]"><T en="Seafood by the pound, shaken in the bag with your sauce and your heat. Your favorite neighborhood crab shack." es="Mariscos por libra, agitados en la bolsa con tu salsa y tu picor. Tu crab shack favorito del barrio." /></p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/order?mode=pickup" className="btn-amber !px-7 !py-4 !text-[16px]"><T en="Order pickup" es="Paso por él" /></Link>
              <Link href="/order?mode=delivery" className="btn-claw !px-7 !py-4 !text-[16px]"><T en="Order delivery" es="A domicilio" /></Link>
            </div>
            <p className="mt-5 text-[14px] text-foam/60"><T en="Pay online or when you pick up. Your call." es="Paga en línea o al recoger. Tú decides." /></p>
          </div>
        </div>
        {/* beer foam tide */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0">
          <Wave fill="#F2A30F" className="absolute bottom-3 animate-wave-slow opacity-80" />
          <Wave fill="#FFD466" className="absolute bottom-1 animate-wave opacity-70" />
          <Wave fill="#FBF4E4" className="relative animate-wave-slow" />
        </div>
      </section>

      {/* ---------- BUILD YOUR BAG ---------- */}
      <section id="bag" className="px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-10 max-w-3xl">
            <p className="cond text-[13px] text-claw"><T en="Give me my seafood by the pound" es="Mis mariscos por libra" /></p>
            <h2 className="display mt-2 text-[44px] md:text-[72px]"><T en="Three taps to a full bag" es="Tres toques y bolsa llena" /></h2>
          </Reveal>
          <Reveal><BagBuilder /></Reveal>
        </div>
      </section>

      {/* ---------- TICKER ---------- */}
      <div className="overflow-hidden bg-amber py-3 text-navy">
        <div className="flex w-max animate-ticker gap-10 whitespace-nowrap">
          {[...Array(4)].flatMap((_, r) => ["Cajun", "Garlic Butter", "Lemon Pepper", "All 3 Sauces", "Drunken Special", "Call Me Stupid"].map((s) => <span key={r + s} className="display flex items-center gap-10 text-[20px]">{s}<span className="text-claw">🦀</span></span>))}
        </div>
      </div>

      {/* ---------- MENU on the wood wall ---------- */}
      <section id="menu" className="wood px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display text-[48px] text-foam text-shadow md:text-[80px]"><T en="The menu" es="El menú" /></h2>
            <Link href="/order" className="btn-navy"><T en="Order online" es="Ordenar en línea" /> →</Link>
          </Reveal>
          <Reveal><MenuBoard /></Reveal>
          <p className="mt-6 text-[13px] text-foam/75"><T en="MKT = market price, ask us for today's price. North Hollywood menu shown; Santa Barbara may differ." es="MKT = precio de mercado, pregunta el precio de hoy. Menú de North Hollywood; Santa Barbara puede variar." /></p>
        </div>
      </section>

      {/* ---------- SAUCES ---------- */}
      <section id="sauces" className="relative overflow-hidden px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal><h2 className="display max-w-3xl text-[44px] md:text-[72px]"><T en={<>Five sauces. One has <span className="text-amber-deep">beer</span> in it.</>} es={<>Cinco salsas. Una lleva <span className="text-amber-deep">cerveza</span>.</>} /></h2></Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SAUCES.map((s, i) => (
              <Reveal key={s.id} delay={i * 80}>
                <div className={`group relative h-full overflow-hidden rounded-2xl border-2 border-navy p-5 transition hover:-translate-y-1.5 ${s.id === "drunken-special" ? "bg-navy text-foam" : "bg-white"}`}>
                  {/* the glass fills on hover */}
                  <div className="absolute inset-x-0 bottom-0 h-0 bg-amber/25 transition-all duration-700 group-hover:h-full" aria-hidden />
                  <p className="cond relative text-[11px] opacity-60">0{i + 1}</p>
                  <p className="display relative mt-1 text-[24px]">{s.name}</p>
                  <p className="relative mt-2 text-[14px] leading-snug opacity-75"><T en={s.en} es={s.es} /></p>
                  {s.id === "drunken-special" && <p className="hand relative mt-3 text-[20px] text-amber"><T en="the house signature" es="la de la casa" /></p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- PHOTOS in portholes ---------- */}
      <section id="photos" className="night relative overflow-hidden px-4 py-16 text-foam md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal><h2 className="display text-[44px] md:text-[72px]"><T en="Come as you are. Leave messy." es="Ven como eres. Sal embarrado." /></h2></Reveal>
          <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {[["interior", "The dining room"], ["lobster-crab", "A tray of shrimp, crawfish and corn"], ["cocktails", "Mimosas at the bar"], ["exterior", "The Drunken Crab at night"]].map(([p, alt], i) => (
              <Reveal key={p} delay={i * 90} className={i % 2 ? "md:translate-y-10" : ""}>
                <div className="porthole !p-3 animate-floaty" style={{ animationDelay: `${i * 0.7}s` }}><div className="glass aspect-square"><Image src={`/photos/${p}.webp`} alt={alt} fill sizes="(max-width:768px) 44vw, 280px" className="object-cover" /></div></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- LOCATIONS ---------- */}
      <section id="locations" className="px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Reveal><h2 className="display text-[44px] md:text-[72px]"><T en="Two shacks" es="Dos sucursales" /></h2></Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {LOCATIONS.map((l, i) => (
              <Reveal key={l.id} delay={i * 120}>
                <div className="card h-full overflow-hidden">
                  <div className="h-3" style={{ background: "repeating-linear-gradient(90deg,#0E1F2B 0 14px,#F2A30F 14px 28px)" }} />
                  <div className="p-6 md:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="display text-[32px]">{l.name}</h3><OpenPill hours={l.hours} /></div>
                    <a href={l.maps} target="_blank" rel="noopener" className="mt-3 block text-[18px] font-semibold leading-snug hover:text-claw">{l.street}<br />{l.city}, {l.state} {l.zip}</a>
                    <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-[14px]">
                      {weekRows(l.hours).map((r) => <li key={r.d} className="flex justify-between gap-2 border-b border-navy/10 py-1"><span className="text-navy/55"><T en={DAY[r.d]} es={DIA[r.d]} /></span><span className="font-semibold">{r.value || <T en="Closed" es="Cerrado" />}</span></li>)}
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-2.5">
                      {l.ordering ? <Link href="/order" className="btn-amber !py-2.5"><T en="Order here" es="Pedir aquí" /></Link> : <a href={`tel:${l.tel}`} className="btn-amber !py-2.5"><T en="Call to order" es="Llama para pedir" /></a>}
                      <a href={l.maps} target="_blank" rel="noopener" className="btn-line !py-2.5"><T en="Directions" es="Cómo llegar" /></a>
                      <a href={`tel:${l.tel}`} className="btn-line !py-2.5">{l.phone}</a>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-center text-[14px] text-navy/55">{SITE.name} <T en="does not accept reservations. Walk-ins only." es="no acepta reservaciones. Solo por orden de llegada." /></p>
        </div>
      </section>
    </>
  );
}
