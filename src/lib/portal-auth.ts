import { createHmac, timingSafeEqual } from "node:crypto";
import { live } from "./db";

export type Role = "owner" | "staff";
export type Session = { name: string; role: Role; exp: number };
export const COOKIE = "tdc_portal";

const key = () => process.env.PORTAL_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "tdc-preview-only";
const sign = (data: string) => createHmac("sha256", key()).update(data).digest("base64url");

export function makeToken(s: Omit<Session, "exp">, days = 30) {
  const body = Buffer.from(JSON.stringify({ ...s, exp: Date.now() + days * 864e5 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token?: string | null): Session | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export function sessionFrom(req: Request) {
  const raw = req.headers.get("cookie") || "";
  const m = raw.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`));
  return readToken(m ? decodeURIComponent(m[1]) : null);
}

/** Owner: PORTAL_PASSWORD. Staff: STAFF_PIN. Preview (no backend, no passwords): "demo" logs in as owner. */
export function checkLogin(secret: string): Role | null {
  const owner = process.env.PORTAL_PASSWORD;
  const staff = process.env.STAFF_PIN;
  const eq = (x?: string) => Boolean(x) && x!.length === secret.length && timingSafeEqual(Buffer.from(x!), Buffer.from(secret));
  if (eq(owner)) return "owner";
  if (eq(staff)) return "staff";
  if (!owner && !live() && secret === "demo") return "owner";
  return null;
}
