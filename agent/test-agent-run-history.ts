import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { agentRuns, toolCalls } from "@/db/schema";
import { createAgent } from "./agent";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== AGENT RUN HISTORY TEST ===");

  const receiptId = "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const agent = createAgent(modelConfig);

  const result = await agent.run(
    "Retrieve the current receipt using the get_receipt tool and tell me the vendor and total amount.",
    { receiptId },
  );

  const runRows = await db
    .select()
    .from(agentRuns)
    .where(eq(agentRuns.id, result.agentRunId));

  const run = runRows[0];

  if (!run) {
    throw new Error("Agent run was not found.");
  }

  const calls = await db
    .select()
    .from(toolCalls)
    .where(eq(toolCalls.agentRunId, result.agentRunId));

  if (calls.length === 0) {
    throw new Error("No tool-call history found for the agent run.");
  }

  if (run.status !== "completed") {
    throw new Error(`Expected completed run, got ${run.status}.`);
  }

  if (!calls.some((call) => call.toolName === "get_receipt")) {
    throw new Error("get_receipt was not found in tool-call history.");
  }

  console.log("\n✅ AGENT RUN HISTORY TEST PASSED");

  console.log({
    agentRunId: run.id,
    status: run.status,
    toolCallCount: calls.length,
    tools: calls.map((call) => ({
      id: call.id,
      toolName: call.toolName,
      status: call.status,
    })),
  });
}

main().catch((error) => {
  console.error("\n❌ TEST FAILED");
  console.error(error);
  process.exit(1);
});
