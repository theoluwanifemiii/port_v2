import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Everyone who joins the waitlist, one row per email. A row starts as a lead
  // and becomes a student when it's marked as paid, so all of a person's
  // details stay in one place.
  waitlist: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    whatsapp: v.string(),
    roles: v.array(v.string()),
    idea: v.string(),
    // Lead status: "new" | "contacted" | "interested" | "not_now".
    // Rows from before the admin say "waitlist", which means "new".
    status: v.string(),
    stage: v.optional(v.string()), // "lead" (or missing) | "student"
    source: v.optional(v.string()), // where they came from: instagram, whatsapp...
    followUpAt: v.optional(v.number()),
    notes: v.optional(v.array(v.object({ text: v.string(), by: v.string(), at: v.number() }))),
    payment: v.optional(
      v.object({
        plan: v.string(), // "early" | "full" | "other"
        amount: v.number(),
        reference: v.string(),
        paidAt: v.number(),
        recordedBy: v.string(),
      }),
    ),
    onboarding: v.optional(
      v.object({ whatsappGroup: v.boolean(), classLink: v.boolean(), claudePro: v.boolean() }),
    ),
    attendance: v.optional(v.array(v.boolean())), // one per session: 11, 18, 25 Jan
    projectTitle: v.optional(v.string()),
    projectLink: v.optional(v.string()),
    certificateSent: v.optional(v.boolean()),
    signups: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_stage", ["stage"]),

  // Admin sign in: a 6 digit code sent by email, then a session token.
  loginCodes: defineTable({
    email: v.string(),
    codeHash: v.string(),
    expiresAt: v.number(),
    attempts: v.number(),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  sessions: defineTable({
    email: v.string(),
    tokenHash: v.string(),
    expiresAt: v.number(),
  }).index("by_token", ["tokenHash"]),

  // Who changed what, newest first in the admin.
  activity: defineTable({
    actor: v.string(),
    personId: v.optional(v.id("waitlist")),
    personName: v.string(),
    action: v.string(),
    at: v.number(),
  }).index("by_at", ["at"]),
});
