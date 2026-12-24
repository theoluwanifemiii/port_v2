import { v } from "convex/values";
import { action, internalMutation, mutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { admins, sha256 } from "./lib";

// Admin sign in by email code.
// Codes and tokens are made in actions (real randomness), only their hashes
// are stored. Codes last 10 minutes and allow 5 tries. Sessions last 30 days.

const FROM = () => process.env.MAIL_FROM || "Idea to Real <hello@mail.olusworks.xyz>";

function randomHex(bytes: number) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const requestCode = action({
  args: { email: v.string() },
  handler: async (ctx, args): Promise<{ ok: boolean; error?: string }> => {
    const email = args.email.trim().toLowerCase();
    const name = admins().get(email);
    // Same answer for any email, so the form doesn't reveal who has access.
    if (!name) return { ok: true };

    const key = process.env.RESEND_API_KEY;
    if (!key) return { ok: false, error: "Email sign in isn't switched on yet. Add RESEND_API_KEY in the Convex dashboard." };

    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
    const stored: boolean = await ctx.runMutation(internal.auth.storeCode, {
      email,
      codeHash: await sha256(`${email}:${code}`),
    });
    if (!stored) return { ok: false, error: "A code was just sent. Wait a minute before asking for another." };

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM(),
        to: [email],
        subject: `${code} is your Idea to Real admin code`,
        text: `Hi ${name},\n\nYour sign in code is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.\n\nIdea to Real`,
        html: `<div style="font-family:Helvetica,Arial,sans-serif;color:#14181F;font-size:15px;line-height:22px"><p>Hi ${name},</p><p>Your sign in code is</p><p style="font-size:32px;letter-spacing:6px;font-weight:600;color:#1F3D94;margin:8px 0 16px">${code}</p><p style="color:#4A5160">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p><p style="color:#8A92A3">Idea to Real</p></div>`,
      }),
    });
    if (!res.ok) {
      console.error("admin code email", res.status, (await res.text()).slice(0, 300));
      return { ok: false, error: "The code email couldn't be sent. Check the Resend setup." };
    }
    return { ok: true };
  },
});

export const storeCode = internalMutation({
  args: { email: v.string(), codeHash: v.string() },
  handler: async (ctx, { email, codeHash }) => {
    const now = Date.now();
    const old = await ctx.db.query("loginCodes").withIndex("by_email", (q) => q.eq("email", email)).collect();
    if (old.some((c) => now - c.createdAt < 45_000)) return false;
    for (const c of old) await ctx.db.delete(c._id);
    await ctx.db.insert("loginCodes", { email, codeHash, expiresAt: now + 10 * 60_000, attempts: 0, createdAt: now });
    return true;
  },
});

export const verifyCode = action({
  args: { email: v.string(), code: v.string() },
  handler: async (ctx, args): Promise<{ ok: true; token: string; name: string } | { ok: false; error: string }> => {
    const email = args.email.trim().toLowerCase();
    const name = admins().get(email);
    if (!name) return { ok: false, error: "That code isn't right." };
    const token = randomHex(32);
    const result: { ok: boolean; error?: string } = await ctx.runMutation(internal.auth.consumeCode, {
      email,
      name,
      codeHash: await sha256(`${email}:${args.code.replace(/\D/g, "")}`),
      tokenHash: await sha256(token),
    });
    return result.ok ? { ok: true, token, name } : { ok: false, error: result.error ?? "That code isn't right." };
  },
});

export const consumeCode = internalMutation({
  args: { email: v.string(), name: v.string(), codeHash: v.string(), tokenHash: v.string() },
  handler: async (ctx, { email, name, codeHash, tokenHash }) => {
    const now = Date.now();
    const c = await ctx.db.query("loginCodes").withIndex("by_email", (q) => q.eq("email", email)).first();
    if (!c || c.expiresAt < now) return { ok: false, error: "That code has expired. Ask for a new one." };
    if (c.codeHash !== codeHash) {
      if (c.attempts + 1 >= 5) {
        await ctx.db.delete(c._id);
        return { ok: false, error: "Too many tries. Ask for a new code." };
      }
      await ctx.db.patch(c._id, { attempts: c.attempts + 1 });
      return { ok: false, error: "That code isn't right." };
    }
    await ctx.db.delete(c._id);
    await ctx.db.insert("sessions", { email, tokenHash, expiresAt: now + 30 * 24 * 3600_000 });
    await ctx.db.insert("activity", { actor: name, personName: "", action: "signed in", at: now });
    return { ok: true };
  },
});

export const signOut = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const tokenHash = await sha256(token);
    const s = await ctx.db.query("sessions").withIndex("by_token", (q) => q.eq("tokenHash", tokenHash)).unique();
    if (s) await ctx.db.delete(s._id);
  },
});
