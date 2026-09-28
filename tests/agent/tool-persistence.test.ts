import { describe, expect, it } from "vitest";
import { createAgent } from "@/agent/agent";
import { modelConfig } from "@/agent/model/config";
import { db } from "@/db/client";
import { toolCalls } from "@/db/schema";
import { eq } from "drizzle-orm";

describe("Agent tool persistence", () => {
  it(
    "persists the tool call for an agent run",
    async () => {
      const agent = createAgent(modelConfig);

      const receiptId =
        "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

      const result = await agent.run(
        "Use the get_receipt tool to retrieve the receipt and tell me the vendor name.",
        { receiptId },
      );

      const calls = await db
        .select()
        .from(toolCalls)
        .where(eq(toolCalls.agentRunId, result.agentRunId));

      expect(calls.length).toBeGreaterThan(0);

      const getReceiptCall = calls.find(
        (call) => call.toolName === "get_receipt",
      );

      expect(getReceiptCall).toBeDefined();
      expect(getReceiptCall?.status).toBe("success");
      expect(getReceiptCall?.input).toBeTruthy();
      expect(getReceiptCall?.output).toBeTruthy();
    },
    30_000,
  );
});