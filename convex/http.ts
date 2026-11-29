
import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

const http = httpRouter();

function isAuthorized(request: Request) {
  const token = process.env.N8N_OVERDUE_API_TOKEN;

  return (
    token &&
    request.headers.get("Authorization") === `Bearer ${token}`
  );
}

http.route({
  path: "/overdue-loans",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    if (!isAuthorized(request)) {
      return new Response("Unauthorized", { status: 401 });
    }

    const url = new URL(request.url);
    const today = url.searchParams.get("today");

    if (!today || !/^\d{4}-\d{2}-\d{2}$/.test(today)) {
      return new Response("Invalid or missing today parameter", {
        status: 400,
      });
    }

    const loans = await ctx.runQuery(
      internal.overdueReminders.getOverdueLoans,
      { today }
    );

    return Response.json({ loans });
  }),
});

http.route({
  path: "/mark-overdue-reminder",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    if (!isAuthorized(request)) {
      return new Response("Unauthorized", { status: 401 });
    }

    let body: { requestId?: string; reminderDate?: string };

    try {
      body = await request.json();
    } catch {
      return new Response("Invalid JSON body", { status: 400 });
    }

    if (
      typeof body.requestId !== "string" ||
      typeof body.reminderDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.reminderDate)
    ) {
      return new Response("Invalid request data", { status: 400 });
    }

    await ctx.runMutation(
      internal.overdueReminders.markReminderSent,
      {
        requestId: body.requestId as Id<"borrowRequests">,
        reminderDate: body.reminderDate,
      }
    );

    return Response.json({ success: true });
  }),
});

export default http;

