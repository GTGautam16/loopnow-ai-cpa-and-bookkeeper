import { tool } from "ai";
import { z } from "zod";
import { AsyncLocalStorage } from "node:async_hooks";

import { executeTool } from "@/application/tools/execute-tool";
import type { RegisteredToolName } from "@/application/tools/tool-registry";

import {
  createToolCall,
  completeToolCall,
  failToolCall,
} from "@/application/agent/tool-call";

import type { AppStateManager } from "@/application/state/app-state-manager";
import type { AppState } from "@/application/state/app-state";

interface ToolExecutionContext {
  agentRunId: string;
  appStateManager?: AppStateManager;
}

const toolExecutionContext =
  new AsyncLocalStorage<ToolExecutionContext>();

export function runWithToolExecutionContext<T>(
  context: ToolExecutionContext,
  callback: () => Promise<T>,
): Promise<T> {
  return toolExecutionContext.run(context, callback);
}

function updateCurrentAnalysis(
  state: AppState,
  toolName: RegisteredToolName,
  output: unknown,
): AppState {
  const currentAnalysis = state.currentAnalysis ?? {
    receipt: null,
    expense: null,
    documentation: null,
    gstHstValidation: null,
    itcCalculation: null,
    mealsEligibility: null,
    gifi: null,
    complianceStatus: null,
    explanation: null,
  };

  switch (toolName) {
    case "get_receipt":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          receipt: output as typeof currentAnalysis.receipt,
        },
      };

    case "get_expense":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          expense: output as typeof currentAnalysis.expense,
        },
      };

    case "validate_documentation":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          documentation:
            output as typeof currentAnalysis.documentation,
        },
      };

    case "validate_gst_hst":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          gstHstValidation:
            output as typeof currentAnalysis.gstHstValidation,
        },
      };

    case "calculate_itc":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          itcCalculation:
            output as typeof currentAnalysis.itcCalculation,
        },
      };

    case "evaluate_meals":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          mealsEligibility:
            output as typeof currentAnalysis.mealsEligibility,
        },
      };

    case "lookup_gifi_code":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          gifi: output as typeof currentAnalysis.gifi,
        },
      };

    case "evaluate_expense_compliance":
      return {
        ...state,
        currentAnalysis: {
          ...currentAnalysis,
          complianceStatus:
            typeof output === "object" &&
            output !== null &&
            "status" in output
              ? String(
                  (output as { status: unknown }).status,
                )
              : null,
        },
      };

    default:
      return state;
  }
}

async function executeWithPersistence(
  toolName: RegisteredToolName,
  input: unknown,
) {
  const context = toolExecutionContext.getStore();

  const agentRunId = context?.agentRunId;
  const appStateManager = context?.appStateManager;

  if (appStateManager) {
    appStateManager.updateState(
      (state) => ({
        ...state,
        toolExecution: {
          toolName,
          status: "running",
          input,
        },
      }),
    );
  }

  if (!agentRunId) {
    try {
      const output = await executeTool(
        toolName,
        input,
      );

      if (appStateManager) {
        appStateManager.updateState(
          (state) => {
            const toolState: AppState = {
              ...state,
              toolExecution: {
                toolName,
                status: "success",
                input,
                output,
              },
            };

            return updateCurrentAnalysis(
              toolState,
              toolName,
              output,
            );
          },
        );
      }

      return output;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown tool execution error.";

      if (appStateManager) {
        appStateManager.updateState(
          (state) => ({
            ...state,
            toolExecution: {
              toolName,
              status: "failed",
              input,
              error: message,
            },
          }),
        );
      }

      throw error;
    }
  }

  const toolCall = await createToolCall({
    agentRunId,
    toolName,
    input,
  });

  try {
    const output = await executeTool(
      toolName,
      input,
    );

    await completeToolCall(
      toolCall.id,
      output,
    );

    if (appStateManager) {
  appStateManager.updateState(
    (state) => {
      let nextState: AppState = {
        ...state,
        toolExecution: {
          toolName,
          status: "success",
          input,
          output,
        },
      };

      nextState = updateCurrentAnalysis(
        nextState,
        toolName,
        output,
      );

      if (
        toolName === "request_expense_review" &&
        typeof output === "object" &&
        output !== null
      ) {
        const review = output as {
          approvalId?: string;
          expenseId?: string;
          receiptId?: string;
          reason?: string;
          status?: string;
        };

        if (
          review.approvalId &&
          review.expenseId &&
          review.receiptId &&
          review.reason &&
          review.status === "pending"
        ) {
          nextState = {
            ...nextState,
            pendingApproval: {
              approvalId: review.approvalId,
              expenseId: review.expenseId,
              receiptId: review.receiptId,
              reason: review.reason,
              status: "pending",
            },
          };
        }
      }

      return nextState;
        },
      );
    }

    return output;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unknown tool execution error.";

    await failToolCall(
      toolCall.id,
      message,
    );

    if (appStateManager) {
      appStateManager.updateState(
        (state) => ({
          ...state,
          toolExecution: {
            toolName,
            status: "failed",
            input,
            error: message,
          },
        }),
      );
    }

    throw error;
  }
}

export const agentTools = {
  get_receipt: tool({
    description:
      "Retrieve a receipt from the database.",
    inputSchema: z.object({
      receiptId: z.string().uuid(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "get_receipt",
        input,
      ),
  }),

  get_expense: tool({
    description:
      "Retrieve an expense and its GIFI classification.",
    inputSchema: z.object({
      expenseId: z.string().uuid(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "get_expense",
        input,
      ),
  }),

    get_expense_by_receipt: tool({
    description:
      "Retrieve the expense records associated with a receipt. Use this when you have a receipt ID and need the expense ID before calling expense-level compliance tools.",
    inputSchema: z.object({
      receiptId: z.string().uuid(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "get_expense_by_receipt",
        input,
      ),
  }),

  lookup_gifi_code: tool({
    description:
      "Search the persisted GIFI catalogue.",
    inputSchema: z.object({
      query: z.string().min(1),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "lookup_gifi_code",
        input,
      ),
  }),

  validate_documentation: tool({
    description:
      "Validate receipt documentation completeness.",
    inputSchema: z.object({
      receiptId: z.string().uuid(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "validate_documentation",
        input,
      ),
  }),

  validate_gst_hst: tool({
    description:
      "Validate the structure of a GST/HST registration number.",
    inputSchema: z.object({
      gstHstNumber: z.string().nullable(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "validate_gst_hst",
        input,
      ),
  }),

  calculate_itc: tool({
    description:
      "Calculate the eligible input tax credit.",
    inputSchema: z.object({
      grossTax: z.string(),
      eligibilityPercentage: z.string(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "calculate_itc",
        input,
      ),
  }),

  evaluate_meals: tool({
    description:
      "Evaluate CRA meals and entertainment ITC eligibility.",
    inputSchema: z.object({
      entityType: z.enum([
        "business",
        "charity",
        "public_institution",
      ]),
      isLongHaulTruckDriver: z.boolean(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "evaluate_meals",
        input,
      ),
  }),

    evaluate_expense_compliance: tool({
    description:
      "Evaluate and persist CRA expense compliance results. This tool requires an expense ID, not a receipt ID. If you only have a receipt ID, first use get_expense_by_receipt and use the returned expense ID.",
    inputSchema: z.object({
      expenseId: z.string().uuid(),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "evaluate_expense_compliance",
        input,
      ),
  }),

  request_expense_review: tool({
    description:
      "Create a pending human review request for an expense.",
    inputSchema: z.object({
      expenseId: z.string().uuid(),
      reason: z.string().min(1),
    }),
    execute: async (input) =>
      executeWithPersistence(
        "request_expense_review",
        input,
      ),
  }),
};