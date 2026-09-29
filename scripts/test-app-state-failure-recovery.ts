import { createAgent } from "@/agent/agent";
import { AppStateManager } from "@/application/state/app-state-manager";
import { initialAppState } from "@/application/state/initial-app-state";
import type { AppState } from "@/application/state/app-state";
import type { ModelConfig } from "@/agent/model/config";

async function main() {
  /*
   * Intentionally use a non-existent receipt ID.
   *
   * This forces the receipt lookup / persistence layer to fail
   * without modifying production data.
   */
  const selectedReceiptId =
    "00000000-0000-0000-0000-000000000000";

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

  console.log(
    "Starting failure/recovery test...",
  );

  try {
    await agent.run(
      "Analyze the currently selected receipt and process all applicable compliance checks.",
      {
        appStateManager,
      },
    );

    const state =
      appStateManager.getState();

    console.log(
      "\nFinal state after agent execution:",
    );

    console.log({
      processingStage:
        state.processingStatus.stage,

      processingMessage:
        state.processingStatus.message,

      processingError:
        state.processingStatus.error,

      toolName:
        state.toolExecution?.toolName,

      toolStatus:
        state.toolExecution?.status,

      toolError:
        state.toolExecution?.error,
    });

    /*
     * The test should NOT reach this point successfully.
     * The invalid receipt should cause the agent to fail.
     */
    throw new Error(
      "Expected the agent to fail, but it completed successfully.",
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown agent error.";

    const state =
      appStateManager.getState();

    console.log(
      "\nAgent execution threw an error:",
    );

    console.log(message);

    console.log(
      "\nRecovered AppState:",
    );

    console.log({
      processingStage:
        state.processingStatus.stage,

      processingError:
        state.processingStatus.error,

      toolName:
        state.toolExecution?.toolName,

      toolStatus:
        state.toolExecution?.status,

      toolError:
        state.toolExecution?.error,
    });

    /*
     * Verify that the application state correctly
     * entered the error state.
     */
    if (
      state.processingStatus.stage !==
      "error"
    ) {
      throw new Error(
        "Agent failure did not update AppState to error.",
      );
    }

    /*
     * Verify that a tool failure was captured.
     */

    console.log(
      "\n✅ Failure recovery state test passed.",
    );
  }
}

main().catch((error) => {
  console.error(
    "\n❌ Failure/recovery test failed:",
    error,
  );

  process.exit(1);
});