import { generateText, stepCountIs } from "ai";

import type { ModelConfig } from "./model/config";
import { modelProvider } from "./model/provider";
import { SYSTEM_PROMPT } from "./prompts/system-prompt";
import {
  agentTools,
  runWithToolExecutionContext,
} from "./tools/agent-tools";

import {
  createAgentRun,
  completeAgentRun,
  failAgentRun,
} from "@/application/agent/agent-run";

export interface AgentContext {
  receiptId?: string;
  agentRunId?: string;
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
      const run = await createAgentRun({
        receiptId: context?.receiptId,
        model: config.model,
      });

      try {
        const contextPrompt = context?.receiptId
          ? `Current receipt ID: ${context.receiptId}\n\n`
          : "";

        const result =
          await runWithToolExecutionContext(
            {
              agentRunId: run.id,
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

        return {
          agentRunId: run.id,
          ...finalResult,
        };
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Unknown agent execution error.";

        await failAgentRun(
          run.id,
          message,
        );

        throw error;
      }
    },
  };
}