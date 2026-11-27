import { NextResponse } from "next/server";
import { kvGet, live } from "@/lib/db";
import { SEED_MENU, SEED_SETTINGS } from "@/lib/menu";
import { stripeReady } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Public: the menu and the ordering rules guests see. */
export async function GET() {
  if (!live()) return NextResponse.json({ demo: true, card: true, menu: SEED_MENU, settings: SEED_SETTINGS });
  try {
    const [menu, settings] = await Promise.all([kvGet("menu", SEED_MENU), kvGet("settings", SEED_SETTINGS)]);
    return NextResponse.json({ demo: false, card: stripeReady(), menu, settings: { ...SEED_SETTINGS, ...settings } });
  } catch {
    return NextResponse.json({ demo: false, card: false, menu: SEED_MENU, settings: { ...SEED_SETTINGS, ordersOpen: false } });
  }
}
