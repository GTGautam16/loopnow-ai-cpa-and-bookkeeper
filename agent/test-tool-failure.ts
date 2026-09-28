import { createAgentRun, failAgentRun } from "@/application/agent/agent-run";
import {
  createToolCall,
  failToolCall,
} from "@/application/agent/tool-call";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== TOOL FAILURE TEST ===");

  // 1. Create a valid agent run without attaching an invalid receipt.
  const agentRun = await createAgentRun({
    model: modelConfig.model,
  });

  console.log("\nAgent run created:");
  console.log(agentRun);

  // 2. Create a tool call.
  const toolCall = await createToolCall({
    agentRunId: agentRun.id,
    toolName: "test_failure_tool",
    input: {
      test: true,
    },
  });

  console.log("\nTool call created:");
  console.log(toolCall);

  // 3. Simulate a backend/tool failure.
  const simulatedError =
    "Simulated tool failure for 7.5.7 testing.";

  await failToolCall(
    toolCall.id,
    simulatedError,
  );

  // 4. Mark the agent run as failed.
  await failAgentRun(
    agentRun.id,
    simulatedError,
  );

  console.log("\n=== EXPECTED FAILURE RECORDED ===");
  console.log("Agent Run ID:", agentRun.id);
  console.log("Tool Call ID:", toolCall.id);
  console.log("Tool status: failed");
  console.log("Agent status: failed");
  console.log("Error:", simulatedError);
}

main().catch((error) => {
  console.error("\n=== TEST FAILED ===");
  console.error(error);
  process.exit(1);
});