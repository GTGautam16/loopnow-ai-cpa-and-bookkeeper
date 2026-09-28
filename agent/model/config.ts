export interface ModelConfig {
  provider: string;
  model: string;
  apiKey: string;
  temperature: number;
  maxOutputTokens: number;
}

export const modelConfig: ModelConfig = {
  provider: process.env.AI_PROVIDER ?? "",
  model: process.env.AI_MODEL ?? "",
  apiKey: process.env.AI_API_KEY ?? "",
  temperature: 0.2,
  maxOutputTokens: 1000,
};