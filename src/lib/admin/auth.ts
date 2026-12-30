// Server-only helpers for the admin dashboard: the website address passkeys are
// tied to, random secrets and sessions. See docs/features/admin.md.
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { site as content } from "@/lib/content";
import { db } from "./db";

const SESSION_COOKIE = "moly_admin";
const SESSION_DAYS = 7;
const secure = process.env.NODE_ENV === "production";

// Passkeys only work on the address they were made on. On Vercel this is the
// production address; ADMIN_ORIGIN overrides it (e.g. a custom domain or local testing).
export function site() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const onVercel = host ? `https://${host}` : process.env.VERCEL ? content.siteUrl : "";
  const origin = (process.env.ADMIN_ORIGIN || onVercel || "http://localhost:3000").replace(/\/$/, "");
  return { origin, rpID: new URL(origin).hostname, rpName: "Moly admin" };
}

export const newSecret = () => randomBytes(32).toString("base64url");
export const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: secure && !site().origin.startsWith("http://"),
  sameSite: "strict" as const,
  path: "/",
  maxAge,
});

export async function startSession(adminId: string) {
  const token = newSecret();
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  await db().session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db().session.create({
    data: { tokenHash: hash(token), adminId, expiresAt: new Date(Date.now() + maxAge * 1000) },
  });
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(maxAge));
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db().session.deleteMany({ where: { tokenHash: hash(token) } });
  jar.delete(SESSION_COOKIE);
}

// The signed-in admin, or null. Every admin page and action must check this.
export async function currentAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await db().session.findUnique({
    where: { tokenHash: hash(token) },
    include: { admin: true },
  });
  return session && session.expiresAt > new Date() ? session.admin : null;
}
