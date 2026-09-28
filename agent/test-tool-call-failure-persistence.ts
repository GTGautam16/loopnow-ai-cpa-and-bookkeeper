import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { toolCalls } from "@/db/schema";
import {
  createAgentRun,
} from "@/application/agent/agent-run";
import {
  createToolCall,
  failToolCall,
} from "@/application/agent/tool-call";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== FAILED TOOL-CALL PERSISTENCE TEST ===");

  const errorMessage =
    "Simulated tool failure for persistence testing.";

  const agentRun = await createAgentRun({
    model: modelConfig.model,
  });

  const toolCall = await createToolCall({
    agentRunId: agentRun.id,
    toolName: "test_failure_tool",
    input: { test: true },
  });

  await failToolCall(toolCall.id, errorMessage);

  const rows = await db
    .select()
    .from(toolCalls)
    .where(eq(toolCalls.id, toolCall.id));

  const persistedToolCall = rows[0];

  if (!persistedToolCall) {
    throw new Error("Failed tool call was not found.");
  }

  if (persistedToolCall.status !== "failed") {
    throw new Error(
      `Expected failed status, got ${persistedToolCall.status}.`,
    );
  }

  if (persistedToolCall.errorMessage !== errorMessage) {
    throw new Error("Tool failure message was not persisted correctly.");
  }

  if (!persistedToolCall.completedAt) {
    throw new Error(
      "Tool failure completion timestamp was not persisted.",
    );
  }

  if (persistedToolCall.output !== null) {
    throw new Error("Failed tool call should not contain output.");
  }

  console.log("\n✅ FAILED TOOL-CALL PERSISTENCE TEST PASSED");

  console.log({
    toolCallId: persistedToolCall.id,
    agentRunId: persistedToolCall.agentRunId,
    status: persistedToolCall.status,
    errorMessage: persistedToolCall.errorMessage,
    completedAt: persistedToolCall.completedAt,
    output: persistedToolCall.output,
  });
}

main().catch((error) => {
  console.error("\n❌ TEST FAILED");
  console.error(error);
  process.exit(1);
});
