import { generateText, stepCountIs } from "ai";

import type { ModelConfig } from "./model/config";
import { modelProvider } from "./model/provider";
import { SYSTEM_PROMPT } from "./prompts/system-prompt";
import {
  agentTools,
  runWithToolExecutionContext,
} from "./tools/agent-tools";

import type { AppState } from "@/application/state/app-state";
import { AppStateManager } from "@/application/state/app-state-manager";
import { updateProcessingStage } from "@/application/state/processing-state";
import { syncAppStateFromPersistence } from "@/application/state/sync-app-state";

import {
  createAgentRun,
  completeAgentRun,
  failAgentRun,
} from "@/application/agent/agent-run";

export interface AgentContext {
  receiptId?: string;
  agentRunId?: string;
  appState?: AppState;
  appStateManager?: AppStateManager;
}

export interface AgentRunResult {
  agentRunId: string;
  text: string;
  usage: unknown;
  toolCalls: unknown[];
  toolResults: unknown[];
}

export interface Agent {
  readonly config: ModelConfig;
  readonly systemPrompt: string;

  run(
    input: string,
    context?: AgentContext,
  ): Promise<AgentRunResult>;
}

export function createAgent(
  config: ModelConfig,
): Agent {
  return {
    config,
    systemPrompt: SYSTEM_PROMPT,

    async run(
      input: string,
      context?: AgentContext,
    ) {
      const appStateManager =
        context?.appStateManager ??
        new AppStateManager(
          context?.appState,
        );

      try {
        // 1. Read current shared state
        appStateManager.updateState(
          (state) =>
            updateProcessingStage(
              state,
              "reading",
              "Reading current application state.",
            ),
        );

        // 2. Synchronize selected receipt from persistence
        await syncAppStateFromPersistence(
          appStateManager,
        );

        const selectedReceiptId =
          appStateManager.getState().selectedReceiptId ??
          context?.receiptId;

        // 3. Create persistent agent run
        const run = await createAgentRun({
          receiptId: selectedReceiptId,
          model: config.model,
        });

        // 4. Validate
        appStateManager.updateState(
          (state) =>
            updateProcessingStage(
              state,
              "validating",
              "Validating receipt and available information.",
            ),
        );

        const contextPrompt = selectedReceiptId
          ? `Current selected receipt ID: ${selectedReceiptId}\n\n`
          : "";

        // 5. Categorize
        appStateManager.updateState(
          (state) =>
            updateProcessingStage(
              state,
              "categorizing",
              "Analyzing and categorizing the expense.",
            ),
        );

        const result =
          await runWithToolExecutionContext(
            {
              agentRunId: run.id,
              appStateManager,
            },
            () =>
              generateText({
                model: modelProvider.getModel(),
                system: SYSTEM_PROMPT,
                prompt: `${contextPrompt}${input}`,
                tools: agentTools,
                stopWhen: stepCountIs(5),
                temperature: config.temperature,
                maxOutputTokens:
                  config.maxOutputTokens,
              }),
          );

        // 6. Calculate
        appStateManager.updateState(
          (state) =>
            updateProcessingStage(
              state,
              "calculating",
              "Calculating applicable tax and ITC amounts.",
            ),
        );

        // 7. Map GIFI
        appStateManager.updateState(
          (state) =>
            updateProcessingStage(
              state,
              "mapping",
              "Mapping the expense to the appropriate GIFI code.",
            ),
        );

        const finalResult = {
          text: result.text,
          usage: result.usage,
          toolCalls: result.toolCalls,
          toolResults: result.toolResults,
        };

        await completeAgentRun(
          run.id,
          finalResult,
        );

        // 8. Complete
        appStateManager.updateState(
          (state) =>
            updateProcessingStage(
              state,
              "complete",
              "Agent processing completed.",
            ),
        );

        return {
          agentRunId: run.id,
          ...finalResult,
        };
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unknown agent execution error.";

        appStateManager.updateState(
          (state) => ({
            ...state,
            processingStatus: {
              stage: "error",
              error: message,
            },
          }),
        );

        throw error;
      }
    },
  };
}