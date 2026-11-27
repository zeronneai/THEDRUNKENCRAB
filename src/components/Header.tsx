"use client";
import Image from "next/image";
import Link from "next/link";
import { LangToggle, T } from "@/lib/lang";

const NAV = [["/#bag", "Build your bag", "Arma tu bolsa"], ["/#menu", "Menu", "Menú"], ["/#sauces", "Sauces", "Salsas"], ["/#photos", "Photos", "Fotos"], ["/#locations", "Locations", "Sucursales"]] as const;

export default function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-navy/90 text-foam backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/brand/logo.png" alt="The Drunken Crab" width={640} height={640} priority className="h-14 w-14 translate-y-2 drop-shadow-lg md:h-[76px] md:w-[76px] md:translate-y-4" />
          <span className="display hidden text-[20px] sm:block">The Drunken Crab</span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV.map(([h, en, es]) => <Link key={h} href={h} className="cond text-[13px] text-foam/75 transition hover:text-amber"><T en={en} es={es} /></Link>)}
        </nav>
        <div className="flex items-center gap-2.5">
          <LangToggle className="!rounded-lg !border !border-white/30 text-foam/80" />
          <Link href="/order" className="btn-amber !px-5 !py-2.5 !text-[13px]"><T en="Order now" es="Ordenar" /></Link>
        </div>
      </div>
    </header>
  );
}
