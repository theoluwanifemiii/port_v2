import { mutationGeneric as mutation } from "convex/server";
import { v } from "convex/values";

// Called by the site's /api/waitlist route, which checks the form first.
// The checks are repeated here because a Convex function can be called directly.
// A repeat signup with the same email never overwrites what's saved: it only
// fills in fields that were empty and counts the extra signup.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ["Designer", "Founder", "Solo builder"];
const cut = (s: string, max: number) => s.trim().slice(0, max);

export const add = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    whatsapp: v.string(),
    roles: v.array(v.string()),
    idea: v.string(),
  },
  handler: async (ctx, a) => {
    const email = cut(a.email, 320).toLowerCase();
    const person = {
      firstName: cut(a.firstName, 80),
      lastName: cut(a.lastName, 80),
      email,
      whatsapp: cut(a.whatsapp, 30),
      roles: a.roles.filter((r) => ROLES.includes(r)).slice(0, 3),
      idea: cut(a.idea, 2000),
    };
    if (!EMAIL_RE.test(email) || !person.firstName || !person.whatsapp) {
      throw new Error("Missing or invalid details");
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        lastName: existing.lastName || person.lastName,
        whatsapp: existing.whatsapp || person.whatsapp,
        roles: existing.roles.length ? existing.roles : person.roles,
        idea: existing.idea || person.idea,
        signups: existing.signups + 1,
        updatedAt: now,
      });
      return existing._id;
    }
    return await ctx.db.insert("waitlist", {
      ...person,
      status: "waitlist",
      signups: 1,
      createdAt: now,
      updatedAt: now,
    });
  },
});
