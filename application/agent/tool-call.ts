import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { toolCalls } from "@/db/schema";

export async function createToolCall(input: {
  agentRunId: string;
  toolName: string;
  input?: unknown;
}) {
  const rows = await db
    .insert(toolCalls)
    .values({
      agentRunId: input.agentRunId,
      toolName: input.toolName,
      status: "running",
      input: input.input,
    })
    .returning({
      id: toolCalls.id,
      agentRunId: toolCalls.agentRunId,
      toolName: toolCalls.toolName,
      status: toolCalls.status,
      startedAt: toolCalls.startedAt,
    });

  const toolCall = rows[0];

  if (!toolCall) {
    throw new Error("Failed to create tool call.");
  }

  return toolCall;
}

export async function completeToolCall(
  toolCallId: string,
  output: unknown,
) {
  const rows = await db
    .update(toolCalls)
    .set({
      status: "success",
      output,
      completedAt: new Date(),
    })
    .where(eq(toolCalls.id, toolCallId))
    .returning({
      id: toolCalls.id,
      status: toolCalls.status,
      completedAt: toolCalls.completedAt,
    });

  const toolCall = rows[0];

  if (!toolCall) {
    throw new Error(`Tool call ${toolCallId} was not found.`);
  }

  return toolCall;
}

export async function failToolCall(
  toolCallId: string,
  errorMessage: string,
) {
  const rows = await db
    .update(toolCalls)
    .set({
      status: "failed",
      errorMessage,
      completedAt: new Date(),
    })
    .where(eq(toolCalls.id, toolCallId))
    .returning({
      id: toolCalls.id,
      status: toolCalls.status,
      errorMessage: toolCalls.errorMessage,
      completedAt: toolCalls.completedAt,
    });

  const toolCall = rows[0];

  if (!toolCall) {
    throw new Error(`Tool call ${toolCallId} was not found.`);
  }

  return toolCall;
}
