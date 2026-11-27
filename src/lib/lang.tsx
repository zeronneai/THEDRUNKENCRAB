"use client";
import { createContext, useContext, useEffect, useState } from "react";

// Language is shared with the ordering page and the kitchen panel (localStorage key epf_lang).
export type Lang = "en" | "es";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState<Lang>("en");
  useEffect(() => {
    try {
      const v = localStorage.getItem("epf_lang");
      if (v === "en" || v === "es") set(v);
      else if ((navigator.language || "").toLowerCase().startsWith("es")) set("es");
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem("epf_lang", l); } catch {} };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);

/** Inline bilingual text: <T en="Order now" es="Ordena ya" /> */
export function T({ en, es }: { en: React.ReactNode; es: React.ReactNode }) {
  const { lang } = useLang();
  return <>{lang === "es" ? es : en}</>;
}
export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <button onClick={() => setLang(lang === "es" ? "en" : "es")} aria-label="Language" className={`cond rounded-full border-2 border-current px-2.5 py-1 text-[12px] font-bold ${className}`}>
      {lang === "es" ? "EN" : "ES"}
    </button>
  );
}
