import { query } from "./_generated/server";
import { TOTAL_SEATS } from "./lib";

// Read by the landing page: how many of the 30 seats are left.
export const seats = query({
  args: {},
  handler: async (ctx) => {
    const taken = (await ctx.db.query("waitlist").withIndex("by_stage", (q) => q.eq("stage", "student")).collect()).length;
    return { total: TOTAL_SEATS, taken, left: Math.max(0, TOTAL_SEATS - taken) };
  },
});
