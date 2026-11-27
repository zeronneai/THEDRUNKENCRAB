"use client";
import { useEffect, useState } from "react";
import { T, useLang } from "@/lib/lang";
import { SEED_MENU, priceLabel } from "@/lib/menu";
import { loadShop } from "@/lib/store";
import type { Menu } from "@/lib/types";

/** The menu as a chalk board on the wood wall. Always shows the saved prices and sold out items. */
export default function MenuBoard() {
  const { lang } = useLang();
  const [menu, setMenu] = useState<Menu>(SEED_MENU);
  useEffect(() => { loadShop().then((s) => setMenu(s.menu)); }, []);
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {menu.categories.map((c, k) => (
        <div key={c.id} className={`rounded-[22px] border-[6px] border-wood-dark bg-navy p-6 text-foam shadow-[0_18px_40px_-18px_rgba(0,0,0,.8)] ${k === 1 ? "lg:-rotate-1" : k === 2 ? "lg:rotate-1" : ""}`}>
          <h3 className="hand text-[38px] text-amber">{lang === "es" ? c.es : c.name}</h3>
          {(lang === "es" ? c.noteEs : c.note) && <p className="mt-1 text-[13px] text-foam/55">{lang === "es" ? c.noteEs : c.note}</p>}
          <ul className="mt-4 space-y-2.5">
            {menu.items.filter((i) => i.cat === c.id).map((i) => (
              <li key={i.id} className={i.available ? "" : "opacity-45"}>
                <div className="flex items-baseline gap-2">
                  <span className="text-[16px] font-semibold leading-tight">{i.name}</span>
                  <span className="flex-1 border-b border-dotted border-foam/25" />
                  <span className="display text-[17px] text-amber-light">{i.available ? priceLabel(i) : <T en="Sold out" es="Agotado" />}</span>
                </div>
                {i.desc && <p className="mt-0.5 text-[12.5px] leading-snug text-foam/50">{i.desc}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
