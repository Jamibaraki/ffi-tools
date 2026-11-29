
"use node";

import { createHmac } from "node:crypto";
import { internalAction } from "./_generated/server";
import { v } from "convex/values";

export const send = internalAction({
  args: {
    requestId: v.id("borrowRequests"),
    toolTitle: v.string(),
    borrowerName: v.string(),
    ownerName: v.string(),
    startDate: v.number(),
    endDate: v.number(),
    message: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const webhookUrl = process.env.N8N_BORROW_REQUEST_WEBHOOK_URL;
    const secret = process.env.LENDLOOP_WEBHOOK_SECRET;

    if (!webhookUrl || !secret) {
      throw new Error("Missing n8n webhook configuration.");
    }

    const payload = {
      event: "borrow_request.created",
      ...args,
    };

    const body = JSON.stringify(payload);

    const signature = createHmac("sha256", secret)
      .update(body)
      .digest("hex");

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-lendloop-signature": signature,
      },
      body,
    });

    if (!response.ok) {
      throw new Error(
        `n8n webhook failed with status ${response.status}`
      );
    }
  },
});

