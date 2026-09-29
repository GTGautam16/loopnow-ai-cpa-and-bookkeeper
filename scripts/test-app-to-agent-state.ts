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

  console.log("App selected receipt:");
  console.log(selectedReceiptId);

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

  console.log("\nFinal shared state:");
  console.log({
    selectedReceiptId:
      finalState.selectedReceiptId,

    receiptInAnalysis:
      finalState.currentAnalysis?.receipt?.id,

    processingStage:
      finalState.processingStatus.stage,
  });

  if (
    finalState.selectedReceiptId !==
    selectedReceiptId
  ) {
    throw new Error(
      "Agent did not preserve the selected receipt ID.",
    );
  }

  if (
    finalState.currentAnalysis?.receipt?.id !==
    selectedReceiptId
  ) {
    throw new Error(
      "Agent did not process the selected receipt.",
    );
  }

  if (
    finalState.processingStatus.stage !==
    "complete"
  ) {
    throw new Error(
      `Expected complete state, got ${finalState.processingStatus.stage}.`,
    );
  }

  console.log(
    "\n✅ App → Agent shared-state test passed.",
  );
}

main().catch((error) => {
  console.error(
    "\n❌ App → Agent test failed:",
    error,
  );

  process.exit(1);
});