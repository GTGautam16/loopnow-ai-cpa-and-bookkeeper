import { TOOL_REGISTRY } from "@/application/tools/tool-registry";
import type { RegisteredToolName } from "@/application/tools/tool-registry";

export type ToolPolicy =
  | "read"
  | "deterministic"
  | "mutation"
  | "approval_required";

export function getToolPolicy(
  toolName: RegisteredToolName,
): ToolPolicy {
  const tool = TOOL_REGISTRY[toolName];

  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`);
  }

  if (tool.requiresApproval) {
    return "approval_required";
  }

  if (tool.mutatesData) {
    return "mutation";
  }

  if (tool.riskLevel === "deterministic") {
    return "deterministic";
  }

  return "read";
}

export function isDeterministicTool(
  toolName: RegisteredToolName,
): boolean {
  return getToolPolicy(toolName) === "deterministic";
}

export function requiresApproval(
  toolName: RegisteredToolName,
): boolean {
  return getToolPolicy(toolName) === "approval_required";
}

export function mutatesData(
  toolName: RegisteredToolName,
): boolean {
  return getToolPolicy(toolName) === "mutation";
}