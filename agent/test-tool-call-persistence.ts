import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { toolCalls } from "@/db/schema";
import { createAgent } from "./agent";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== TOOL-CALL PERSISTENCE TEST ===");

  const receiptId = "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const agent = createAgent(modelConfig);

  const result = await agent.run(
    "Use the get_receipt tool to retrieve the current receipt. Report the vendor name and total amount.",
    { receiptId },
  );

  const rows = await db
    .select()
    .from(toolCalls)
    .where(eq(toolCalls.agentRunId, result.agentRunId));

  if (rows.length === 0) {
    throw new Error("No tool calls were persisted.");
  }

  const toolCall = rows[0];

  if (toolCall.agentRunId !== result.agentRunId) {
    throw new Error("Agent run ID was not persisted correctly.");
  }

  if (toolCall.toolName !== "get_receipt") {
    throw new Error(
      `Expected get_receipt, got ${toolCall.toolName}.`,
    );
  }

  if (toolCall.status !== "success") {
    throw new Error(
      `Expected successful tool call, got ${toolCall.status}.`,
    );
  }

  if (!toolCall.input) {
    throw new Error("Tool input was not persisted.");
  }

  if (!toolCall.output) {
    throw new Error("Tool output was not persisted.");
  }

  if (!toolCall.startedAt) {
    throw new Error("Tool start timestamp was not persisted.");
  }

  if (!toolCall.completedAt) {
    throw new Error("Tool completion timestamp was not persisted.");
  }

  console.log("\n✅ TOOL-CALL PERSISTENCE TEST PASSED");

  console.log({
    toolCallId: toolCall.id,
    agentRunId: toolCall.agentRunId,
    toolName: toolCall.toolName,
    status: toolCall.status,
    startedAt: toolCall.startedAt,
    completedAt: toolCall.completedAt,
  });
}

main().catch((error) => {
  console.error("\n❌ TEST FAILED");
  console.error(error);
  process.exit(1);
});
