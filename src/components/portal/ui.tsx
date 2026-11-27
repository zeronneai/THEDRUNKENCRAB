"use client";
import TipsyCrab from "@/components/TipsyCrab";
import { useLang } from "@/lib/lang";

export function useTr() { const { lang, setLang } = useLang(); return { lang, setLang, tr: (en: string, es: string) => (lang === "en" ? en : es) }; }

export function Page({ title, kicker, actions, children }: { title: string; kicker?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>{kicker && <p className="cond text-[12px] text-claw">{kicker}</p>}<h1 className="display text-[34px] md:text-[46px]">{title}</h1></div>
        {actions}
      </div>
      {children}
    </div>
  );
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) { return <div className={`card ${className}`}>{children}</div>; }
const TONE: Record<string, string> = {
  new: "bg-claw text-white", preparing: "bg-amber text-navy", ready: "bg-ok text-white", out: "bg-sea text-white", done: "bg-navy/10 text-navy/60", cancelled: "bg-navy/10 text-navy/40 line-through",
  IN: "bg-ok text-white", OUT: "bg-amber text-navy", WASTE: "bg-claw text-white", COUNT: "bg-sea text-white", LOW: "bg-claw text-white", OK: "bg-ok/15 text-ok", paid: "bg-ok/15 text-ok", unpaid: "bg-amber/30 text-amber-deep",
};
export function Badge({ s, label }: { s: string; label?: string }) { return <span className={`chip ${TONE[s] || "bg-navy/10"}`}>{label || s}</span>; }
export function Empty({ text }: { text: string }) { return <div className="rounded-2xl border-2 border-dashed border-navy/20 p-10 text-center text-navy/50">{text}</div>; }
export function Loading() { return <div className="flex items-center gap-3 p-8 text-navy/50"><TipsyCrab size={64} /></div>; }
export function Stat({ label, value, tone = "bg-white", href, sub }: { label: string; value: React.ReactNode; tone?: string; href?: string; sub?: string }) {
  const body = <div className={`h-full rounded-2xl border border-navy/10 ${tone} p-4 transition ${href ? "hover:-translate-y-0.5 hover:shadow-lg" : ""}`}><p className="cond text-[11px] opacity-70">{label}</p><p className="display mt-1 text-[30px] leading-none">{value}</p>{sub && <p className="mt-1.5 text-[12px] opacity-65">{sub}</p>}</div>;
  return href ? <a href={href}>{body}</a> : body;
}
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/70 sm:items-center sm:p-4" onClick={onClose}>
      <div className={`max-h-[94vh] w-full ${wide ? "max-w-2xl" : "max-w-md"} animate-sheet overflow-y-auto rounded-t-[24px] bg-foam p-6 sm:rounded-[24px]`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3"><h2 className="display text-[24px]">{title}</h2><button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy/10 text-[18px] font-bold">×</button></div>
        {children}
      </div>
    </div>
  );
}
export function Toggle({ on, onChange, label, help }: { on: boolean; onChange: (v: boolean) => void; label: string; help?: string }) {
  return (
    <button type="button" onClick={() => onChange(!on)} className="flex w-full items-center justify-between gap-4 py-3 text-left">
      <span><span className="block text-[15.5px] font-semibold leading-tight">{label}</span>{help && <span className="mt-0.5 block text-[13px] leading-snug text-navy/55">{help}</span>}</span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-ok" : "bg-navy/20"}`}><span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} /></span>
    </button>
  );
}
export const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
