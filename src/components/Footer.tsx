"use client";
import Image from "next/image";
import Link from "next/link";
import { T } from "@/lib/lang";
import { LOCATIONS, SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="night text-foam">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.1fr_1fr_1fr_.8fr] md:px-8">
        <div>
          <Image src="/brand/logo.png" alt="The Drunken Crab" width={640} height={640} className="h-28 w-28" />
          <p className="hand mt-3 text-[26px] text-amber">{SITE.tagline}</p>
        </div>
        {LOCATIONS.map((l) => (
          <div key={l.id}>
            <p className="cond text-[12px] text-amber">{l.name}</p>
            <a href={l.maps} target="_blank" rel="noopener" className="mt-2 block text-[16px] font-semibold leading-snug hover:underline">{l.street}<br />{l.city}, {l.state} {l.zip}</a>
            <a href={`tel:${l.tel}`} className="mt-2 block text-foam/70 hover:text-amber">{l.phone}</a>
          </div>
        ))}
        <nav className="cond flex flex-col gap-2 text-[13px] text-foam/70">
          <Link href="/order" className="hover:text-amber"><T en="Order online" es="Ordenar en línea" /></Link>
          <Link href="/#menu" className="hover:text-amber"><T en="Menu" es="Menú" /></Link>
          <a href={`mailto:${SITE.email}`} className="normal-case tracking-normal hover:text-amber">{SITE.email}</a>
          {SITE.instagram && <a href={SITE.instagram} target="_blank" rel="noopener" className="hover:text-amber">Instagram</a>}
          <Link href="/portal" className="hover:text-amber"><T en="Staff portal" es="Portal del equipo" /></Link>
        </nav>
      </div>
      <p className="border-t border-white/10 px-4 py-5 text-center text-[12px] text-foam/40">© {new Date().getFullYear()} {SITE.name}. <T en="Foods are produced in a kitchen that uses shellfish, milk, wheat, soybean, fish and egg products." es="Los alimentos se preparan en una cocina que usa mariscos, leche, trigo, soya, pescado y huevo." /></p>
    </footer>
  );
}
