import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import { createAgent } from "@/agent/agent";
import { modelConfig } from "@/agent/model/config";

describe("Agent run persistence", () => {
  it(
    "persists a completed agent run",
    async () => {
      const agent = createAgent(modelConfig);

      const result = await agent.run(
        "Reply briefly with the word: successful.",
      );

      const rows = await db
        .select()
        .from(agentRuns)
        .where(eq(agentRuns.id, result.agentRunId));

      const run = rows[0];

      expect(run).toBeDefined();
      expect(run?.status).toBe("completed");
      expect(run?.model).toBe(modelConfig.model);
      expect(run?.ruleVersion).toBe("2026.09.1");
      expect(run?.completedAt).toBeTruthy();
      expect(run?.finalResult).toBeTruthy();
    },
    30_000,
  );
});
