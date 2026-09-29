import { createAgent } from "@/agent/agent";
import { AppStateManager } from "@/application/state/app-state-manager";
import { initialAppState } from "@/application/state/initial-app-state";
import type { AppState } from "@/application/state/app-state";
import type { ModelConfig } from "@/agent/model/config";

async function main() {
  const selectedReceiptId =
    "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const appState: AppState = {
    ...initialAppState,
    selectedReceiptId,
  };

  const appStateManager =
    new AppStateManager(appState);

  const config: ModelConfig = {
    provider: "openrouter",
    model: "openrouter/free",
    apiKey: process.env.OPENROUTER_API_KEY ?? "",
    temperature: 0,
    maxOutputTokens: 500,
  };

  const agent = createAgent(config);

  console.log("Initial application state:");
  console.log({
    selectedReceiptId:
      appStateManager.getState().selectedReceiptId,

    processingStage:
      appStateManager.getState().processingStatus.stage,
  });

  const result = await agent.run(
    "Analyze the currently selected receipt.",
    {
      appStateManager,
    },
  );

  const finalState =
    appStateManager.getState();

  console.log("\nAgent run:");
  console.log({
    agentRunId: result.agentRunId,
    text: result.text,
  });

  console.log("\nAgent → App final state:");
  console.log({
    selectedReceiptId:
      finalState.selectedReceiptId,

    receiptInAnalysis:
      finalState.currentAnalysis?.receipt?.id,

    processingStage:
      finalState.processingStatus.stage,

    toolExecution:
      finalState.toolExecution?.toolName,

    toolStatus:
      finalState.toolExecution?.status,
  });

  if (
    finalState.selectedReceiptId !==
    selectedReceiptId
  ) {
    throw new Error(
      "Agent → App synchronization failed: selectedReceiptId changed.",
    );
  }

  if (
    finalState.currentAnalysis?.receipt?.id !==
    selectedReceiptId
  ) {
    throw new Error(
      "Agent → App synchronization failed: receipt analysis was not synchronized.",
    );
  }

  if (
    finalState.processingStatus.stage !==
    "complete"
  ) {
    throw new Error(
      `Expected processing stage "complete", got "${finalState.processingStatus.stage}".`,
    );
  }

  if (
    finalState.toolExecution === null
  ) {
    throw new Error(
      "Agent → App synchronization failed: tool execution state is missing.",
    );
  }

  console.log(
    "\n✅ Agent → App shared-state test passed.",
  );
}

main().catch((error) => {
  console.error(
    "\n❌ Agent → App test failed:",
    error,
  );

  process.exit(1);
});