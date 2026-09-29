import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import {
  createAgentRun,
  completeAgentRun,
} from "@/application/agent/agent-run";

describe("Agent run persistence", () => {
  it("persists verification information in the completed agent run", async () => {
    const run = await createAgentRun({
      model: "test-model",
    });

    const finalResult = {
      text: "Test agent result.",
      usage: {
        inputTokens: 10,
        outputTokens: 5,
      },
      toolCalls: [],
      toolResults: [],
      verification: {
        agent: {
          status: "passed",
          checks: [
            "Agent produced a final response.",
            "Agent completed without tool calls.",
          ],
          issues: [],
        },
        compliance: null,
      },
    };

    await completeAgentRun(run.id, finalResult);

    const rows = await db
      .select()
      .from(agentRuns)
      .where(eq(agentRuns.id, run.id));

    const persistedRun = rows[0];

    expect(persistedRun).toBeDefined();
    expect(persistedRun?.status).toBe("completed");
    expect(persistedRun?.model).toBe("test-model");
    expect(persistedRun?.ruleVersion).toBe("2026.09.1");
    expect(persistedRun?.completedAt).toBeTruthy();
    expect(persistedRun?.finalResult).toBeTruthy();

    const persistedFinalResult = persistedRun?.finalResult as {
      text?: string;
      verification?: {
        agent?: {
          status?: string;
          checks?: string[];
          issues?: string[];
        };
        compliance?: unknown;
      };
    };

    expect(persistedFinalResult.text).toBe(
      "Test agent result.",
    );

    expect(persistedFinalResult.verification).toBeDefined();

    expect(
      persistedFinalResult.verification?.agent,
    ).toBeDefined();

    expect(
      persistedFinalResult.verification?.agent?.status,
    ).toBe("passed");

    expect(
      persistedFinalResult.verification?.agent?.issues,
    ).toEqual([]);

    expect(
      persistedFinalResult.verification?.agent?.checks,
    ).toHaveLength(2);
  });
});