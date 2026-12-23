import { mutationGeneric as mutation } from "convex/server";
import { v } from "convex/values";

// Called only by the site's /api/waitlist route. The shared secret keeps
// anyone else from writing to the table directly. Signing up again with the
// same email updates that person's row instead of adding a duplicate.
export const add = mutation({
  args: {
    secret: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    whatsapp: v.string(),
    roles: v.array(v.string()),
    idea: v.string(),
  },
  handler: async (ctx, { secret, ...person }) => {
    const expected = process.env.WAITLIST_SECRET;
    if (!expected || secret !== expected) throw new Error("Not allowed");

    const now = Date.now();
    const existing = await ctx.db
      .query("waitlist")
      .withIndex("by_email", (q) => q.eq("email", person.email))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...person,
        // keep earlier answers if this signup left them blank
        roles: person.roles.length ? person.roles : existing.roles,
        idea: person.idea || existing.idea,
        lastName: person.lastName || existing.lastName,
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
