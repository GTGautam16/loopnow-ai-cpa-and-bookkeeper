import { TOOL_REGISTRY } from "./tool-registry";
import type { RegisteredToolName } from "./tool-registry";

export async function executeTool(
  toolName: RegisteredToolName,
  input: unknown,
) {
  const tool = TOOL_REGISTRY[toolName];

  if (!tool) {
    throw new Error(`Unknown tool: ${toolName}`);
  }

  return tool.execute(input);
}