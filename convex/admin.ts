import { ConvexError, v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { adminName, fullName, naira, TOTAL_SEATS } from "./lib";

// Everything the admin dashboard reads and changes. Every function takes the
// session token; queries return null when signed out, mutations refuse.

const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  interested: "Interested",
  not_now: "Not now",
};
const SESSIONS = ["11 Jan", "18 Jan", "25 Jan"];
const ONBOARDING_LABEL: Record<string, string> = {
  whatsappGroup: "added to the WhatsApp group",
  classLink: "sent the class link",
  claudePro: "Claude Pro ready",
};

async function requireAdmin(ctx: MutationCtx, token: string) {
  const name = await adminName(ctx, token);
  if (!name) throw new ConvexError("signed_out");
  return name;
}

async function getPerson(ctx: MutationCtx, id: Id<"waitlist">) {
  const p = await ctx.db.get(id);
  if (!p) throw new ConvexError("This person is no longer on the list.");
  return p;
}

async function log(ctx: MutationCtx, actor: string, personId: Id<"waitlist"> | undefined, personName: string, action: string) {
  await ctx.db.insert("activity", { actor, personId, personName, action, at: Date.now() });
}

const day = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });

export const overview = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const me = await adminName(ctx, token);
    if (!me) return null;
    const people = await ctx.db.query("waitlist").collect();
    people.sort((a, b) => b.createdAt - a.createdAt);
    const activity = await ctx.db.query("activity").withIndex("by_at").order("desc").take(80);
    const taken = people.filter((p) => p.stage === "student").length;
    return { me, people, activity, seats: { total: TOTAL_SEATS, taken } };
  },
});

export const updateLead = mutation({
  args: {
    token: v.string(),
    id: v.id("waitlist"),
    status: v.optional(v.string()),
    followUpAt: v.optional(v.union(v.number(), v.null())),
    source: v.optional(v.string()),
  },
  handler: async (ctx, { token, id, status, followUpAt, source }) => {
    const me = await requireAdmin(ctx, token);
    const p = await getPerson(ctx, id);
    const name = fullName(p);
    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    if (status !== undefined) {
      if (!STATUS_LABEL[status]) throw new ConvexError("Unknown status");
      patch.status = status;
      await log(ctx, me, id, name, `moved to ${STATUS_LABEL[status]}`);
    }
    if (followUpAt !== undefined) {
      patch.followUpAt = followUpAt ?? undefined;
      await log(ctx, me, id, name, followUpAt ? `set a follow up for ${day(followUpAt)}` : "cleared the follow up");
    }
    if (source !== undefined) {
      patch.source = source.trim().toLowerCase().slice(0, 40) || undefined;
      await log(ctx, me, id, name, `set the source to ${patch.source ?? "unknown"}`);
    }
    await ctx.db.patch(id, patch);
  },
});

export const addNote = mutation({
  args: { token: v.string(), id: v.id("waitlist"), text: v.string() },
  handler: async (ctx, { token, id, text }) => {
    const me = await requireAdmin(ctx, token);
    const p = await getPerson(ctx, id);
    const clean = text.trim().slice(0, 2000);
    if (!clean) return;
    const now = Date.now();
    await ctx.db.patch(id, { notes: [...(p.notes ?? []), { text: clean, by: me, at: now }], updatedAt: now });
    await log(ctx, me, id, fullName(p), "added a note");
  },
});

export const markPaid = mutation({
  args: {
    token: v.string(),
    id: v.id("waitlist"),
    plan: v.string(),
    amount: v.number(),
    reference: v.string(),
    paidAt: v.number(),
  },
  handler: async (ctx, a) => {
    const me = await requireAdmin(ctx, a.token);
    const p = await getPerson(ctx, a.id);
    if (p.stage === "student") throw new ConvexError("Already a student.");
    const students = await ctx.db.query("waitlist").withIndex("by_stage", (q) => q.eq("stage", "student")).collect();
    if (students.length >= TOTAL_SEATS) throw new ConvexError(`All ${TOTAL_SEATS} seats are taken.`);
    if (!(a.amount > 0)) throw new ConvexError("Add the amount paid.");
    const plan = ["early", "full", "other"].includes(a.plan) ? a.plan : "other";
    await ctx.db.patch(a.id, {
      stage: "student",
      payment: { plan, amount: a.amount, reference: a.reference.trim().slice(0, 120), paidAt: a.paidAt, recordedBy: me },
      onboarding: p.onboarding ?? { whatsappGroup: false, classLink: false, claudePro: false },
      attendance: p.attendance ?? [false, false, false],
      followUpAt: undefined,
      updatedAt: Date.now(),
    });
    await log(ctx, me, a.id, fullName(p), `marked as paid (${naira(a.amount)}) and moved to Students`);
  },
});

export const moveBackToLeads = mutation({
  args: { token: v.string(), id: v.id("waitlist") },
  handler: async (ctx, { token, id }) => {
    const me = await requireAdmin(ctx, token);
    const p = await getPerson(ctx, id);
    await ctx.db.patch(id, { stage: "lead", payment: undefined, updatedAt: Date.now() });
    await log(ctx, me, id, fullName(p), "moved back to Leads (payment removed)");
  },
});

export const updateStudent = mutation({
  args: {
    token: v.string(),
    id: v.id("waitlist"),
    onboarding: v.optional(v.object({ key: v.string(), value: v.boolean() })),
    attendance: v.optional(v.object({ session: v.number(), value: v.boolean() })),
    projectTitle: v.optional(v.string()),
    projectLink: v.optional(v.string()),
    certificateSent: v.optional(v.boolean()),
  },
  handler: async (ctx, a) => {
    const me = await requireAdmin(ctx, a.token);
    const p = await getPerson(ctx, a.id);
    const name = fullName(p);
    const patch: Record<string, unknown> = { updatedAt: Date.now() };

    if (a.onboarding) {
      const { key, value } = a.onboarding;
      if (!ONBOARDING_LABEL[key]) throw new ConvexError("Unknown checklist item");
      patch.onboarding = { ...(p.onboarding ?? { whatsappGroup: false, classLink: false, claudePro: false }), [key]: value };
      await log(ctx, me, a.id, name, `${value ? "ticked" : "unticked"}: ${ONBOARDING_LABEL[key]}`);
    }
    if (a.attendance) {
      const { session, value } = a.attendance;
      if (!(session >= 0 && session < SESSIONS.length)) throw new ConvexError("Unknown session");
      const att = [...(p.attendance ?? [false, false, false])];
      att[session] = value;
      patch.attendance = att;
      await log(ctx, me, a.id, name, `${value ? "marked present" : "marked absent"} for ${SESSIONS[session]}`);
    }
    if (a.projectTitle !== undefined && a.projectTitle.trim() !== (p.projectTitle ?? "")) {
      patch.projectTitle = a.projectTitle.trim().slice(0, 200);
      await log(ctx, me, a.id, name, "updated the project");
    }
    if (a.projectLink !== undefined && a.projectLink.trim() !== (p.projectLink ?? "")) {
      patch.projectLink = a.projectLink.trim().slice(0, 500);
      await log(ctx, me, a.id, name, "updated the project link");
    }
    if (a.certificateSent !== undefined) {
      patch.certificateSent = a.certificateSent;
      await log(ctx, me, a.id, name, a.certificateSent ? "marked the certificate as sent" : "unmarked the certificate");
    }
    await ctx.db.patch(a.id, patch);
  },
});

export const removePerson = mutation({
  args: { token: v.string(), id: v.id("waitlist") },
  handler: async (ctx, { token, id }) => {
    const me = await requireAdmin(ctx, token);
    const p = await getPerson(ctx, id);
    await ctx.db.delete(id);
    await log(ctx, me, undefined, fullName(p), "removed from the list");
  },
});
