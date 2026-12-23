// Waitlist signups while payments are switched off.
//
// Each signup is:
//   0. saved with every field in the Convex "waitlist" table (Convex dashboard >
//      Data > waitlist), one row per email. This is the main list.
//   1. saved as a Resend contact (Resend dashboard > Audience), so the list can
//      be emailed later, for example when checkout opens
//   2. emailed to the organiser with every detail from the form
//   3. sent a short "you're on the list" confirmation
//
// Environment (set in the Vercel project):
//   NEXT_PUBLIC_CONVEX_URL  set automatically by `convex deploy` at build time
//   WAITLIST_SECRET     required for Convex: the same value must be set in the
//                       Convex dashboard (Settings > Environment Variables)
//   RESEND_API_KEY      required for the emails
//   RESEND_SEGMENT_ID   optional: put waitlist contacts in this segment
//   WAITLIST_NOTIFY_TO  optional: who gets the signup emails (default below)
//   WAITLIST_FROM       optional: sender, must be on a domain verified in Resend

const NOTIFY_TO = process.env.WAITLIST_NOTIFY_TO || "Olu@olusworks.xyz";
const FROM = process.env.WAITLIST_FROM || "Idea to Real <hello@mail.olusworks.xyz>";
import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";

const ROLES = ["Business owner", "Designer", "Founder", "Solo builder"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const json = (body: object, status = 200) => Response.json(body, { status });

async function resend(path: string, key: string, body: object) {
  const res = await fetch(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Resend ${path} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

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
  const roles = Array.isArray(data.roles) ? data.roles.filter((r): r is string => ROLES.includes(r as string)) : [];

  if (!EMAIL_RE.test(email)) return json({ error: "Enter a valid email address." }, 400);
  if (!firstName) return json({ error: "Add your first name." }, 400);
  if (!whatsapp) return json({ error: "Add a valid WhatsApp number, like 803 000 1234." }, 400);

  // 0. Convex: the full record, every field
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  const secret = process.env.WAITLIST_SECRET;
  let saved = false;
  if (convexUrl && secret) {
    try {
      await new ConvexHttpClient(convexUrl).mutation(anyApi.waitlist.add, {
        secret, firstName, lastName, email, whatsapp, roles, idea,
      });
      saved = true;
    } catch (e) {
      console.error("waitlist convex:", e);
    }
  } else {
    console.error("waitlist: Convex is not configured (NEXT_PUBLIC_CONVEX_URL or WAITLIST_SECRET missing)");
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("waitlist: RESEND_API_KEY is not set");
    if (saved) return json({ ok: true });
    return json({ error: "The waitlist isn't open yet. Please try again shortly." }, 503);
  }

  const segment = process.env.RESEND_SEGMENT_ID;
  const name = [firstName, lastName].filter(Boolean).join(" ");
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["WhatsApp", whatsapp],
    ["Joining as", roles.length ? roles.join(", ") : "Not given"],
    ["Wants to build", idea || "Not given"],
  ];

  const [contact, notify, confirm] = await Promise.allSettled([
    resend("/contacts", key, {
      email,
      first_name: firstName,
      last_name: lastName || undefined,
      unsubscribed: false,
      ...(segment ? { segments: [{ id: segment }] } : {}),
    }),
    resend("/emails", key, {
      from: FROM,
      to: [NOTIFY_TO],
      reply_to: email,
      subject: `Waitlist: ${name}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
      html: `<table cellpadding="6" style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#14181F">${rows
        .map(([k, v]) => `<tr><td style="color:#4A5160;vertical-align:top">${k}</td><td>${esc(v).replace(/\n/g, "<br/>")}</td></tr>`)
        .join("")}</table>`,
    }),
    resend("/emails", key, {
      from: FROM,
      to: [email],
      reply_to: NOTIFY_TO,
      subject: "You're on the Idea to Real waitlist",
      text: `Hi ${firstName},\n\nThanks for joining the waitlist for Idea to Real, Cohort 01 (starts Monday 11 January).\n\nYou're on the list. We'll email you as soon as seats open for payment.\n\nIf you have a question, reply to this email.\n\nIdea to Real`,
    }),
  ]);

  for (const [label, r] of [["contact", contact], ["notify", notify], ["confirm", confirm]] as const) {
    if (r.status === "rejected") console.error(`waitlist ${label}:`, r.reason);
  }

  // The signup counts as saved if it reached Convex, the contact list or the organiser's inbox.
  if (!saved && contact.status === "rejected" && notify.status === "rejected") {
    return json({ error: "We couldn't save your spot. Please try again in a minute." }, 502);
  }
  return json({ ok: true });
}
