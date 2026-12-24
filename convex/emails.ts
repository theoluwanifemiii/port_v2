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
