"use client";
import { usePathname } from "next/navigation";
/** The public header and footer are hidden in the ordering app, order tracking and the staff portal. */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const p = usePathname() || "";
  if (/^\/(portal|order|track|pay)/.test(p)) return null;
  return <>{children}</>;
}
