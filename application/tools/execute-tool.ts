import { TOOL_REGISTRY } from "./tool-registry";
import type { RegisteredToolName } from "./tool-registry";
import {
  getToolPolicy,
  requiresApproval,
} from "@/application/agent/tool-policy";

export interface ToolExecutionOptions {
  approvalGranted?: boolean;
}

type ToolResult<T extends RegisteredToolName> =
  Awaited<ReturnType<(typeof TOOL_REGISTRY)[T]["execute"]>>;

export async function executeTool<T extends RegisteredToolName>(
  toolName: T,
  input: unknown,
  options: ToolExecutionOptions = {},
): Promise<ToolResult<T>> {
  const tool = TOOL_REGISTRY[toolName];

  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`);
  }

  const policy = getToolPolicy(toolName);

  if (
    requiresApproval(toolName) &&
    options.approvalGranted !== true
  ) {
    throw new Error(
      `Tool "${toolName}" requires human approval before execution.`,
    );
  }

  if (policy === "deterministic") {
    return tool.execute(input) as ToolResult<T>;
  }

  return tool.execute(input) as ToolResult<T>;
}