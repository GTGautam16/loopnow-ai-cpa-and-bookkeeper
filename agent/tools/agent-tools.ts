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

interface ToolExecutionContext {
  agentRunId: string;
}

const toolExecutionContext =
  new AsyncLocalStorage<ToolExecutionContext>();

export function runWithToolExecutionContext<T>(
  context: ToolExecutionContext,
  callback: () => Promise<T>,
): Promise<T> {
  return toolExecutionContext.run(context, callback);
}

async function executeWithPersistence(
  toolName: RegisteredToolName,
  input: unknown,
) {
  const agentRunId =
    toolExecutionContext.getStore()?.agentRunId;

  if (!agentRunId) {
    return executeTool(toolName, input);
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
      "Evaluate and persist CRA expense compliance results.",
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