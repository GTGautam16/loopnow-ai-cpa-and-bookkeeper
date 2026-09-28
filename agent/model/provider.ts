import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import type { LanguageModel } from "ai";
import { modelConfig } from "./config";

const openrouter = createOpenAICompatible({
  name: "openrouter",
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: modelConfig.apiKey,
  includeUsage: true,
});

export const modelProvider = {
  name: modelConfig.provider,

  getModel(): LanguageModel {
    if (!modelConfig.apiKey) {
      throw new Error("AI_API_KEY is not configured.");
    }

    if (!modelConfig.model) {
      throw new Error("AI_MODEL is not configured.");
    }

    return openrouter.chatModel(modelConfig.model);
  },
};