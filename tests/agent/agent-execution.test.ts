import { describe, expect, it } from "vitest";
import { createAgent } from "@/agent/agent";
import { modelConfig } from "@/agent/model/config";

describe("Agent execution", () => {
  it("creates a completed agent run", async () => {
    const agent = createAgent(modelConfig);

    const result = await agent.run(
      "Reply briefly with the word: successful.",
    );

    expect(result.agentRunId).toBeTruthy();
    expect(result.text).toBeTruthy();
    expect(result.usage).toBeTruthy();
  });
});
