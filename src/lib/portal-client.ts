"use client";
import { createContext, useContext } from "react";

export type Me = { name: string; role: "owner" | "staff"; demo: boolean };
export const MeCtx = createContext<Me | null>(null);
export const useMe = () => useContext(MeCtx);

export async function api<T = Record<string, unknown>>(action: string, data: Record<string, unknown> = {}): Promise<T> {
  const r = await fetch("/api/portal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...data }) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { window.location.reload(); throw new Error("login"); }
  if (!r.ok || j.ok === false) throw new Error(j.error || "Error");
  return j as T;
}

export const fmtDay = (ymd: string, lang: string) =>
  ymd ? new Date(`${ymd.slice(0, 10)}T12:00:00Z`).toLocaleDateString(lang === "en" ? "en-US" : "es-MX", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "";
export const fmt12 = (t: string) => {
  if (!t || !/^\d{1,2}:\d{2}/.test(t)) return t || "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
export const ago = (iso: string, lang: string) => {
  if (!iso) return "";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 6e4);
  const en = lang === "en";
  if (m < 60) return en ? `${m} min ago` : `hace ${m} min`;
  if (m < 1440) return en ? `${Math.round(m / 60)} h ago` : `hace ${Math.round(m / 60)} h`;
  return en ? `${Math.round(m / 1440)} d ago` : `hace ${Math.round(m / 1440)} d`;
};
export const todayYMD = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
