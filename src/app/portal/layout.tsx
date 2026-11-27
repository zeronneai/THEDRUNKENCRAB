"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import TipsyCrab from "@/components/TipsyCrab";
import { useTr } from "@/components/portal/ui";
import { MeCtx, type Me } from "@/lib/portal-client";

const NAV: { href: string; en: string; es: string; icon: string; owner?: boolean }[] = [
  { href: "/portal", en: "Home", es: "Inicio", icon: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/portal/orders", en: "Orders", es: "Pedidos", icon: "M5 8h14l-1.2 12H6.2zM9 8V6a3 3 0 0 1 6 0v2" },
  { href: "/portal/menu", en: "Menu & photos", es: "Menú y fotos", icon: "M5 4v7a3 3 0 0 0 6 0V4M8 4v17M19 21V4c-3 1-4 4-4 8h4" },
  { href: "/portal/inventory", en: "Inventory", es: "Inventario", icon: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" },
  { href: "/portal/invoices", en: "Invoices & margin", es: "Facturas y margen", icon: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5", owner: true },
  { href: "/portal/settings", en: "Payments & costs", es: "Pagos y costos", icon: "M3 7h18v10H3zM3 11h18M7 15h4", owner: true },
];
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { tr, lang, setLang } = useTr();
  const [me, setMe] = useState<Me | null | "out">(null);
  useEffect(() => {
    fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "me" }) })
      .then((r) => (r.ok ? r.json() : null)).then((j) => setMe(j ? { name: j.name, role: j.role, demo: j.demo } : "out")).catch(() => setMe("out"));
  }, []);
  if (me === null) return <div className="night grid min-h-screen place-items-center"><div className="animate-sway"><TipsyCrab size={130} /></div></div>;
  if (me === "out") return <Login />;
  const nav = NAV.filter((n) => !n.owner || me.role === "owner");
  const active = (h: string) => (h === "/portal" ? path === "/portal" : path?.startsWith(h));
  const logout = async () => { await fetch("/api/portal/logout", { method: "POST" }); location.href = "/portal"; };
  return (
    <MeCtx.Provider value={me}>
      <div className="min-h-screen bg-foam lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="night no-print sticky top-0 hidden h-screen flex-col p-5 text-foam lg:flex">
          <Link href="/portal" className="flex items-center gap-3"><Image src="/brand/logo.png" alt="" width={640} height={640} className="h-16 w-16" /><span><span className="display block text-[16px] leading-tight">The Drunken Crab</span><span className="cond text-[10px] text-amber">{tr("Staff portal", "Portal del equipo")}</span></span></Link>
          <nav className="mt-7 space-y-1">
            {nav.map((n) => <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-semibold transition ${active(n.href) ? "bg-amber text-navy" : "text-foam/70 hover:bg-white/10"}`}><Icon d={n.icon} />{tr(n.en, n.es)}</Link>)}
          </nav>
          <div className="mt-auto space-y-3 text-[13px] text-foam/55">
            {me.demo && <p className="rounded-lg bg-amber/15 px-3 py-2 font-semibold text-amber">{tr("Preview: changes stay in this browser", "Muestra: los cambios se quedan en este navegador")}</p>}
            <div className="flex gap-1">{(["es", "en"] as const).map((l) => <button key={l} onClick={() => setLang(l)} className={`cond rounded-md px-2 py-1 text-[11px] ${lang === l ? "bg-foam text-navy" : ""}`}>{l}</button>)}</div>
            <a href="/" target="_blank" className="block hover:text-foam">{tr("View website", "Ver sitio")} ↗</a>
            <button onClick={logout} className="hover:text-foam">{tr("Sign out", "Salir")} · {me.name}</button>
          </div>
        </aside>
        <header className="night no-print sticky top-0 z-30 flex h-[56px] items-center justify-between px-4 text-foam lg:hidden">
          <Link href="/portal" className="flex items-center gap-2"><Image src="/brand/logo.png" alt="" width={640} height={640} className="h-10 w-10" /><span className="display text-[15px]">Portal</span></Link>
          <div className="flex items-center gap-3">{me.demo && <span className="chip bg-amber text-navy">Demo</span>}<button onClick={() => setLang(lang === "es" ? "en" : "es")} className="cond rounded-md bg-white/15 px-2 py-1 text-[11px]">{lang === "es" ? "EN" : "ES"}</button><button onClick={logout} className="cond text-[11px] text-foam/80">{tr("Sign out", "Salir")}</button></div>
        </header>
        <main className="min-w-0 pb-24 lg:pb-0">{children}</main>
        <nav className="safe-b no-print fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-navy/10 bg-white px-1 pt-1.5 lg:hidden">
          {nav.map((n) => <Link key={n.href} href={n.href} className={`cond flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1 text-[9px] ${active(n.href) ? "text-claw" : "text-navy/45"}`}><Icon d={n.icon} /><span className="max-w-full truncate px-0.5">{tr(n.en, n.es).split(" ")[0]}</span></Link>)}
        </nav>
      </div>
    </MeCtx.Provider>
  );
}

function Login() {
  const { tr, lang, setLang } = useTr();
  const [name, setName] = useState(""); const [secret, setSecret] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { try { setName(localStorage.getItem("tdc-portal-name") || ""); } catch {} }, []);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await fetch("/api/portal/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, secret }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      try { localStorage.setItem("tdc-portal-name", name); } catch {}
      location.reload();
    } catch (e2) { setErr((e2 as Error).message); setBusy(false); }
  };
  return (
    <div className="night grid min-h-screen place-items-center p-4">
      <form onSubmit={go} className="relative w-full max-w-sm rounded-[26px] bg-foam p-7">
        <div className="absolute -right-4 -top-16 animate-sway"><TipsyCrab size={120} /></div>
        <div className="flex items-center justify-between"><Image src="/brand/logo.png" alt="The Drunken Crab" width={640} height={640} className="h-20 w-20" /><button type="button" onClick={() => setLang(lang === "es" ? "en" : "es")} className="cond rounded-md border border-navy/30 px-2 py-1 text-[11px]">{lang === "es" ? "EN" : "ES"}</button></div>
        <h1 className="display mt-4 text-[30px]">{tr("Staff portal", "Portal del equipo")}</h1>
        <label className="mt-5 block"><span className="label">{tr("Your name", "Tu nombre")}</span><input className="field" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label className="mt-4 block"><span className="label">{tr("Password or staff PIN", "Contraseña o PIN de staff")}</span><input className="field" type="password" required value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="current-password" /></label>
        {err && <p className="mt-3 text-[14px] font-semibold text-claw">{err}</p>}
        <button disabled={busy} className="btn-amber mt-6 w-full !py-4 disabled:opacity-60">{busy ? "..." : tr("Sign in", "Entrar")}</button>
      </form>
    </div>
  );
}
