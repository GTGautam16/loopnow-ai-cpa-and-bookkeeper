import { TOOL_REGISTRY } from "./tool-registry";
import type { RegisteredToolName } from "./tool-registry";
import {
  getToolPolicy,
  requiresApproval,
} from "@/application/agent/tool-policy";

export interface ToolExecutionOptions {
  approvalGranted?: boolean;
}

export async function executeTool(
  toolName: RegisteredToolName,
  input: unknown,
  options: ToolExecutionOptions = {},
) {
  const tool = TOOL_REGISTRY[toolName];

  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`);
  }

  const policy = getToolPolicy(toolName);

  /*
   * Approval-required tools cannot execute unless
   * explicit approval has been provided.
   */
  if (
    requiresApproval(toolName) &&
    options.approvalGranted !== true
  ) {
    throw new Error(
      `Tool "${toolName}" requires human approval before execution.`,
    );
  }

  /*
   * Deterministic tools are executed only through
   * the registered application implementation.
   *
   * The LLM never supplies or replaces the calculation.
   */
  if (policy === "deterministic") {
    return tool.execute(input);
  }

  /*
   * Read and mutation tools also execute only through
   * their registered application implementation.
   */
  return tool.execute(input);
}