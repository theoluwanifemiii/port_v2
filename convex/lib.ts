import type { GenericQueryCtx } from "convex/server";
import type { DataModel } from "./_generated/dataModel";

export const TOTAL_SEATS = 30;

const enc = new TextEncoder();
export async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ADMIN_EMAILS (Convex environment variable): "email:Name,email:Name"
export function admins(): Map<string, string> {
  const m = new Map<string, string>();
  for (const part of (process.env.ADMIN_EMAILS || "").split(",")) {
    const [email, name] = part.split(":").map((s) => (s || "").trim());
    if (email) m.set(email.toLowerCase(), name || email.split("@")[0]);
  }
  return m;
}

// The signed in admin's name, or null when the token is missing, expired or
// belongs to someone who no longer has access.
export async function adminName(ctx: GenericQueryCtx<DataModel>, token: string | undefined) {
  if (!token) return null;
  const tokenHash = await sha256(token);
  const s = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q) => q.eq("tokenHash", tokenHash))
    .unique();
  if (!s || s.expiresAt < Date.now()) return null;
  return admins().get(s.email) ?? null;
}

export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

export function fullName(p: { firstName: string; lastName: string }) {
  return [p.firstName, p.lastName].filter(Boolean).join(" ");
}
