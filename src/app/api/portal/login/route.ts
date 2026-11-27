import { NextResponse } from "next/server";
import { COOKIE, checkLogin, makeToken } from "@/lib/portal-auth";
import { live } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { name, secret } = (await req.json().catch(() => ({}))) as { name?: string; secret?: string };
  const who = String(name || "").trim().slice(0, 40);
  if (who.length < 2) return NextResponse.json({ error: "Escribe tu nombre" }, { status: 400 });
  await new Promise((r) => setTimeout(r, 400)); // slow down guessing
  const role = checkLogin(String(secret || ""));
  if (!role) return NextResponse.json({ error: "Contraseña o PIN incorrecto" }, { status: 401 });
  const res = NextResponse.json({ ok: true, role, name: who, demo: !live() });
  res.cookies.set(COOKIE, makeToken({ name: who, role }), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 30 * 86400 });
  return res;
}
