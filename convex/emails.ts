import { v } from "convex/values";
import { internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { fullName } from "./lib";

// Waitlist emails, sent after a new signup is saved. They only go out once
// RESEND_API_KEY is set in the Convex dashboard (Settings > Environment Variables).
//   WAITLIST_NOTIFY_TO  who gets the signup emails (default below)
//   MAIL_FROM           sender, on a domain verified in Resend

export const person = internalQuery({
  args: { id: v.id("waitlist") },
  handler: (ctx, { id }) => ctx.db.get(id),
});

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const signupEmails = internalAction({
  args: { id: v.id("waitlist") },
  handler: async (ctx, { id }) => {
    const key = process.env.RESEND_API_KEY;
    if (!key) return;
    const p = await ctx.runQuery(internal.emails.person, { id });
    if (!p) return;
    const from = process.env.MAIL_FROM || "Idea to Real <hello@mail.olusworks.xyz>";
    const notifyTo = process.env.WAITLIST_NOTIFY_TO || "Olu@olusworks.xyz";
    const name = fullName(p);
    const rows: [string, string][] = [
      ["Name", name],
      ["Email", p.email],
      ["WhatsApp", p.whatsapp],
      ["Joining as", p.roles.length ? p.roles.join(", ") : "Not given"],
      ["Wants to build", p.idea || "Not given"],
      ["Came from", p.source || "Direct"],
    ];
    const send = (body: object) =>
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).then(async (r) => {
        if (!r.ok) console.error("waitlist email", r.status, (await r.text()).slice(0, 300));
      });

    await Promise.all([
      send({
        from,
        to: [notifyTo],
        reply_to: p.email,
        subject: `Waitlist: ${name}`,
        text: rows.map(([k, val]) => `${k}: ${val}`).join("\n"),
        html: `<table cellpadding="6" style="font-family:Helvetica,Arial,sans-serif;font-size:14px;color:#14181F">${rows
          .map(([k, val]) => `<tr><td style="color:#4A5160;vertical-align:top">${k}</td><td>${esc(val).replace(/\n/g, "<br/>")}</td></tr>`)
          .join("")}</table>`,
      }),
      send({
        from,
        to: [p.email],
        reply_to: notifyTo,
        subject: "You're on the Idea to Real waitlist",
        text: `Hi ${p.firstName},\n\nThanks for joining the waitlist for Idea to Real, Cohort 01 (starts Monday 11 January).\n\nYou're on the list. We'll email you as soon as seats open for payment.\n\nIf you have a question, reply to this email.\n\nIdea to Real`,
      }),
    ]);
  },
});

// Invite a new admin. Run from the Convex dashboard or CLI:
//   npx convex run emails:sendAdminInvite '{"to":"name@example.com","name":"Kenny"}'
// The email must also be in ADMIN_EMAILS for sign in to work.
export const sendAdminInvite = internalAction({
  args: { to: v.string(), name: v.string() },
  handler: async (_ctx, { to, name }) => {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");
    const from = process.env.MAIL_FROM || "Idea to Real <hello@mail.olusworks.xyz>";
    const url = "https://ideatoreal.olusworks.xyz/admin";
    const text = `Hi ${name},

The Idea to Real admin is live. Everyone who joins the waitlist shows up there as a lead, and once they pay we move them to Students, with their payment, onboarding checklist, attendance and project all in one place.

Sign in here: ${url}

Enter ${to} and tap Send code. A 6 digit code will land in your inbox, and you'll stay signed in for 30 days on that device.

A few things you can do:
• Move leads through New, Contacted, Interested or Not now
• Add notes and set follow up dates
• Tap WhatsApp on any lead to message them directly
• Mark someone as paid when their payment comes in

Every change shows in the Activity tab with your name on it, so we can both see who did what.

Olu`;
    const html = `<div style="font-family:Helvetica,Arial,sans-serif;color:#14181F;font-size:15px;line-height:23px;max-width:520px">
<p>Hi ${esc(name)},</p>
<p>The Idea to Real admin is live. Everyone who joins the waitlist shows up there as a lead, and once they pay we move them to Students, with their payment, onboarding checklist, attendance and project all in one place.</p>
<p style="margin:24px 0"><a href="${url}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#1F3D94;color:#fff;text-decoration:none;font-weight:600">Open the admin</a></p>
<p>Enter <b>${esc(to)}</b> and tap Send code. A 6 digit code will land in your inbox, and you'll stay signed in for 30 days on that device.</p>
<p>A few things you can do:</p>
<ul style="padding-left:20px;color:#4A5160"><li>Move leads through New, Contacted, Interested or Not now</li><li>Add notes and set follow up dates</li><li>Tap WhatsApp on any lead to message them directly</li><li>Mark someone as paid when their payment comes in</li></ul>
<p>Every change shows in the Activity tab with your name on it, so we can both see who did what.</p>
<p>Olu</p></div>`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: "Olu@olusworks.xyz", subject: "Your access to the Idea to Real admin", text, html }),
    });
    const body = await res.text();
    if (!res.ok) throw new Error(`Resend ${res.status}: ${body.slice(0, 300)}`);
    return "sent";
  },
});
