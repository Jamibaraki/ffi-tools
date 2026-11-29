
import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

export const getOverdueLoans = internalQuery({
  args: {
    today: v.string(),
  },
  handler: async (ctx, args) => {
    const requests = await ctx.db
      .query("borrowRequests")
      .withIndex("by_status", (q) => q.eq("status", "borrowed"))
      .collect();

    return Promise.all(
      requests
        .filter(
          (request) =>
request.endDate <
	  new Date(`${args.today}T00:00:00+09:00`).getTime() &&
	            request.lastOverdueReminderDate !== args.today
        )
        .map(async (request) => {
          const tool = await ctx.db.get(request.toolId);
          const borrower = await ctx.db.get(request.borrowerId);
          const owner = await ctx.db.get(request.ownerId);

          return {
            requestId: request._id,
            toolTitle: tool?.title ?? "Deleted tool",
            borrowerName: borrower?.name ?? "Unknown borrower",
            ownerName: owner?.name ?? "Unknown owner",
            borrowerId: request.borrowerId,
            endDate: request.endDate,
          };
        })
    );
  },
});

export const markReminderSent = internalMutation({
  args: {
    requestId: v.id("borrowRequests"),
    reminderDate: v.string(),
  },
  handler: async (ctx, args) => {
    const request = await ctx.db.get(args.requestId);

    if (!request || request.status !== "borrowed") {
      return;
    }

    await ctx.db.patch(request._id, {
      lastOverdueReminderDate: args.reminderDate,
    });
  },
});

