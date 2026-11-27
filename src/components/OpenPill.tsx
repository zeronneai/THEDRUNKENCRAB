"use client";
import { useEffect, useState } from "react";
import { DAYS_EN, DAYS_ES, openStatus } from "@/lib/hours";
import { useLang } from "@/lib/lang";
import type { Hours } from "@/lib/site";

export default function OpenPill({ hours, className = "" }: { hours: Hours; className?: string }) {
  const { lang } = useLang();
  const [s, setS] = useState<ReturnType<typeof openStatus> | null>(null);
  useEffect(() => { const tick = () => setS(openStatus(hours)); tick(); const t = setInterval(tick, 60_000); return () => clearInterval(t); }, [hours]);
  if (!s) return <span className={`inline-block h-6 w-36 ${className}`} />;
  const es = lang === "es";
  const day = s.dayOffset === 0 ? (es ? "hoy" : "today") : s.dayOffset === 1 ? (es ? "mañana" : "tomorrow") : (es ? DAYS_ES : DAYS_EN)[s.day];
  return (
    <span className={`chip ${s.open ? "bg-ok/15 text-ok" : "bg-navy/10 text-navy/60"} ${className}`}>
      <span className={`h-2 w-2 rounded-full ${s.open ? "animate-pulse bg-ok" : "bg-navy/40"}`} />
      {s.open ? (es ? `Abierto hasta ${s.until}` : `Open until ${s.until}`) : es ? `Abre ${day} ${s.opens}` : `Opens ${day} ${s.opens}`}
    </span>
  );
}
