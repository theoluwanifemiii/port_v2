import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Everyone who joins the Idea to Real waitlist, one row per email.
export default defineSchema({
  waitlist: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    email: v.string(),
    whatsapp: v.string(),
    roles: v.array(v.string()),
    idea: v.string(),
    status: v.string(), // "waitlist" now; "invited" or "paid" later
    signups: v.number(), // how many times this email has signed up
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_email", ["email"]),
});
