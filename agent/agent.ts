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

import { verifyAgentResult } from "@/application/agent/verify-agent-result";
import { verifyComplianceResult } from "@/application/agent/verify-compliance-result";
import { decideAgentRecovery } from "@/application/agent/recover-agent-result";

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
  run(input: string, context?: AgentContext): Promise<AgentRunResult>;
}

function syncAgentResultsToAppState(
  appStateManager: AppStateManager,
  toolResults: unknown[],
) {
  const receipt = toolResults.find(
    (toolResult) =>
      toolResult &&
      typeof toolResult === "object" &&
      "receiptNumber" in toolResult &&
      "totalAmount" in toolResult &&
      "gstAmount" in toolResult,
  );

  const expense = toolResults.find(
    (toolResult) =>
      toolResult &&
      typeof toolResult === "object" &&
      "receiptId" in toolResult &&
      "classificationConfidence" in toolResult &&
      "eligibleItcAmount" in toolResult,
  );

  const gifi = toolResults.find(
    (toolResult) =>
      toolResult &&
      typeof toolResult === "object" &&
      "code" in toolResult &&
      "description" in toolResult &&
      "category" in toolResult,
  );

  const compliance = toolResults.find(
    (toolResult) =>
      toolResult &&
      typeof toolResult === "object" &&
      "documentation" in toolResult &&
      "gstHstValidation" in toolResult &&
      "itcCalculation" in toolResult,
  );

  appStateManager.updateState((state) => ({
    ...state,
    currentAnalysis: {
      ...(state.currentAnalysis ?? {
        receipt: null,
        expense: null,
        documentation: null,
        gstHstValidation: null,
        itcCalculation: null,
        mealsEligibility: null,
        gifi: null,
        complianceStatus: null,
        explanation: null,
      }),
      receipt: receipt ?? state.currentAnalysis?.receipt ?? null,
      expense: expense ?? state.currentAnalysis?.expense ?? null,
      documentation:
        compliance && typeof compliance === "object"
          ? "documentation" in compliance
            ? compliance.documentation
            : state.currentAnalysis?.documentation ?? null
          : state.currentAnalysis?.documentation ?? null,
      gstHstValidation:
        compliance && typeof compliance === "object"
          ? "gstHstValidation" in compliance
            ? compliance.gstHstValidation
            : state.currentAnalysis?.gstHstValidation ?? null
          : state.currentAnalysis?.gstHstValidation ?? null,
      itcCalculation:
        compliance && typeof compliance === "object"
          ? "itcCalculation" in compliance
            ? compliance.itcCalculation
            : state.currentAnalysis?.itcCalculation ?? null
          : state.currentAnalysis?.itcCalculation ?? null,
      mealsEligibility:
        compliance && typeof compliance === "object"
          ? "mealsEligibility" in compliance
            ? compliance.mealsEligibility ?? null
            : state.currentAnalysis?.mealsEligibility ?? null
          : state.currentAnalysis?.mealsEligibility ?? null,
      gifi: gifi ?? state.currentAnalysis?.gifi ?? null,
      complianceStatus:
        compliance && typeof compliance === "object"
          ? "status" in compliance
            ? String(compliance.status)
            : state.currentAnalysis?.complianceStatus ?? null
          : state.currentAnalysis?.complianceStatus ?? null,
      explanation:
        compliance && typeof compliance === "object"
          ? "explanation" in compliance
            ? String(compliance.explanation)
            : state.currentAnalysis?.explanation ?? null
          : state.currentAnalysis?.explanation ?? null,
    },
  }));
}

export function createAgent(config: ModelConfig): Agent {
  return {
    config,
    systemPrompt: SYSTEM_PROMPT,

    async run(input: string, context?: AgentContext) {
      const appStateManager =
        context?.appStateManager ?? new AppStateManager(context?.appState);

      let runId: string | undefined;

      if (context?.receiptId) {
        appStateManager.updateState((state) => ({
          ...state,
          selectedReceiptId:
            state.selectedReceiptId ?? context.receiptId!,
        }));
      }

      try {
        // 1. Read current shared state
        appStateManager.updateState((state) =>
          updateProcessingStage(
            state,
            "reading",
            "Reading current application state.",
          ),
        );

        // 2. Synchronize selected receipt from persistence
        await syncAppStateFromPersistence(appStateManager);

        const selectedReceiptId =
          appStateManager.getState().selectedReceiptId ?? context?.receiptId;

        // 3. Create persistent agent run
        const run = await createAgentRun({
          receiptId: selectedReceiptId,
          model: config.model,
        });

        runId = run.id;

        // 4. Validate
        appStateManager.updateState((state) =>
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
        appStateManager.updateState((state) =>
          updateProcessingStage(
            state,
            "categorizing",
            "Analyzing and categorizing the expense.",
          ),
        );

        let result = await runWithToolExecutionContext(
          { agentRunId: run.id, appStateManager },
          () =>
            generateText({
              model: modelProvider.getModel(),
              system: SYSTEM_PROMPT,
              prompt: `${contextPrompt}${input}`,
              tools: agentTools,
              stopWhen: stepCountIs(5),
              temperature: config.temperature,
              maxOutputTokens: config.maxOutputTokens,
            }),
        );

        // 6. Calculate
        appStateManager.updateState((state) =>
          updateProcessingStage(
            state,
            "calculating",
            "Calculating applicable tax and ITC amounts.",
          ),
        );

        // 7. Map GIFI
        appStateManager.updateState((state) =>
          updateProcessingStage(
            state,
            "mapping",
            "Mapping the expense to the appropriate GIFI code.",
          ),
        );

        let verification = verifyAgentResult({
          text: result.text,
          toolCalls: result.toolCalls,
          toolResults: result.toolResults,
        });

        let complianceToolResult = result.toolResults.find(
          (toolResult) =>
            toolResult &&
            typeof toolResult === "object" &&
            "documentation" in toolResult &&
            "gstHstValidation" in toolResult &&
            "itcCalculation" in toolResult,
        );

        let complianceVerification = complianceToolResult
          ? verifyComplianceResult(complianceToolResult)
          : null;

        // 9.5 Controlled recovery / retry
        if (
          verification.status === "failed" ||
          complianceVerification?.status === "failed"
        ) {
          const recovery = decideAgentRecovery({
            verificationStatus: "failed",
            retryCount: 0,
            maxRetries: 1,
          });

          if (recovery.shouldRetry) {
            appStateManager.updateState((state) =>
              updateProcessingStage(
                state,
                "categorizing",
                recovery.reason,
              ),
            );

            const retryResult = await runWithToolExecutionContext(
              { agentRunId: run.id, appStateManager },
              () =>
                generateText({
                  model: modelProvider.getModel(),
                  system: SYSTEM_PROMPT,
                  prompt: `${contextPrompt}${input}`,
                  tools: agentTools,
                  stopWhen: stepCountIs(5),
                  temperature: config.temperature,
                  maxOutputTokens: config.maxOutputTokens,
                }),
            );

            const retryVerification = verifyAgentResult({
              text: retryResult.text,
              toolCalls: retryResult.toolCalls,
              toolResults: retryResult.toolResults,
            });

            const retryComplianceToolResult =
              retryResult.toolResults.find(
                (toolResult) =>
                  toolResult &&
                  typeof toolResult === "object" &&
                  "documentation" in toolResult &&
                  "gstHstValidation" in toolResult &&
                  "itcCalculation" in toolResult,
              );

            const retryComplianceVerification =
              retryComplianceToolResult
                ? verifyComplianceResult(retryComplianceToolResult)
                : null;

            if (
              retryVerification.status === "failed" ||
              retryComplianceVerification?.status === "failed"
            ) {
              const verificationError = [
                "Agent result verification failed after recovery attempt.",
                ...retryVerification.issues,
                ...(retryComplianceVerification?.issues ?? []),
              ].join(" ");

              await failAgentRun(run.id, verificationError);

              throw new Error(verificationError);
            }

            result = retryResult;
            verification = retryVerification;
            complianceToolResult = retryComplianceToolResult;
            complianceVerification = retryComplianceVerification;
          } else {
            const verificationError = [
              "Agent result verification failed.",
              ...verification.issues,
              ...(complianceVerification?.issues ?? []),
            ].join(" ");

            await failAgentRun(run.id, verificationError);

            throw new Error(verificationError);
          }
        }

        // 10.10.1 Sync verified agent results into application state
        syncAgentResultsToAppState(
          appStateManager,
          result.toolResults,
        );

        const finalResult = {
          text: result.text,
          usage: result.usage,
          toolCalls: result.toolCalls,
          toolResults: result.toolResults,
          verification: {
            agent: verification,
            compliance: complianceVerification,
          },
        };

        await completeAgentRun(run.id, finalResult);

        // 8. Complete
        appStateManager.updateState((state) =>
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

        if (runId) {
          await failAgentRun(runId, message);
        }

        appStateManager.updateState((state) => ({
          ...state,
          processingStatus: {
            stage: "error",
            error: message,
          },
        }));

        throw error;
      }
    },
  };
}