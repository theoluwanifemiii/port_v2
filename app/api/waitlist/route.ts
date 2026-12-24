// Waitlist signups.
//
// Each signup is checked here, then saved in the Convex "waitlist" table with
// every field (Convex dashboard > Data > waitlist, or the admin at /admin).
// Convex sends the signup emails once RESEND_API_KEY is set there.
//
// Environment (optional):
//   NEXT_PUBLIC_CONVEX_URL  set by `convex deploy` at build time; falls back to
//                           the deployment below

import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

const CONVEX_URL = "https://merry-wombat-529.convex.cloud";
const ROLES = ["Designer", "Founder", "Solo builder"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const json = (body: object, status = 200) => Response.json(body, { status });

export async function POST(req: Request) {
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return json({ error: "Something went wrong. Please try again." }, 400);
  }

  // Honeypot: people never see this field, bots fill it in. Pretend it worked.
  if (clip(data.company, 200)) return json({ ok: true });

  const email = clip(data.email, 320).toLowerCase();
  const firstName = clip(data.firstName, 80);
  const lastName = clip(data.lastName, 80);
  // Nigerian mobile after the +234 prefix: accept 803..., 0803... or 234803..., spaces and dashes are fine
  let phone = clip(data.whatsapp, 30).replace(/\D/g, "");
  if (phone.length === 13 && phone.startsWith("234")) phone = phone.slice(3);
  if (phone.length === 11 && phone.startsWith("0")) phone = phone.slice(1);
  const whatsapp = /^[789]\d{9}$/.test(phone) ? `+234 ${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}` : "";
  const idea = clip(data.idea, 2000);
  const source = clip(data.source, 40).toLowerCase().replace(/[^a-z0-9._-]/g, "");
  const roles = Array.isArray(data.roles) ? data.roles.filter((r): r is string => ROLES.includes(r as string)) : [];

  if (!EMAIL_RE.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (!firstName) return json({ error: "Add your first name." }, 400);
  if (!whatsapp) return json({ error: "Add a valid WhatsApp number, like 803 000 1234." }, 400);

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || CONVEX_URL;
  let saved = false;
  try {
    await new ConvexHttpClient(convexUrl).mutation(anyApi.waitlist.add, {
      firstName, lastName, email, whatsapp, roles, idea, source,
    });
    saved = true;
  } catch (e) {
    console.error("waitlist convex:", e);
  }

  if (!saved) return json({ error: "We couldn't save your spot. Please try again in a minute." }, 502);
  return json({ ok: true });
}
