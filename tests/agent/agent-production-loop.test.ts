import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import {
  createAgentRun,
  completeAgentRun,
  failAgentRun,
} from "@/application/agent/agent-run";

import {
  decideAgentRecovery,
} from "@/application/agent/recover-agent-result";

import {
  verifyAgentResult,
} from "@/application/agent/verify-agent-result";

describe("Agent production execution loop", () => {
  it("completes a verified agent execution", async () => {
    const run = await createAgentRun({
      model: "test-production-loop-model",
    });

    const verification = verifyAgentResult({
      text: "Expense analysis completed.",
      toolCalls: [],
      toolResults: [],
    });

    expect(verification.status).toBe("passed");

    const finalResult = {
      text: "Expense analysis completed.",
      usage: {
        inputTokens: 10,
        outputTokens: 5,
      },
      toolCalls: [],
      toolResults: [],
      verification: {
        agent: verification,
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
    expect(persistedRun?.completedAt).toBeTruthy();
    expect(persistedRun?.finalResult).toBeTruthy();
  });

  it("detects a failed verification and allows controlled recovery", () => {
    const verification = verifyAgentResult({
      text: "",
      toolCalls: [],
      toolResults: [],
    });

    expect(verification.status).toBe("failed");

    const recovery = decideAgentRecovery({
      verificationStatus: verification.status,
      retryCount: 0,
      maxRetries: 1,
    });

    expect(recovery.shouldRetry).toBe(true);
    expect(recovery.reason).toBe(
      "Agent result verification failed and recovery is allowed.",
    );
  });

  it("stops recovery after the maximum retry count", () => {
    const recovery = decideAgentRecovery({
      verificationStatus: "failed",
      retryCount: 1,
      maxRetries: 1,
    });

    expect(recovery.shouldRetry).toBe(false);
    expect(recovery.reason).toBe(
      "Maximum agent recovery attempts reached.",
    );
  });

  it("persists a failed agent execution", async () => {
    const run = await createAgentRun({
      model: "test-production-loop-failure-model",
    });

    const errorMessage =
      "Agent result verification failed after recovery attempt.";

    await failAgentRun(run.id, errorMessage);

    const rows = await db
      .select()
      .from(agentRuns)
      .where(eq(agentRuns.id, run.id));

    const persistedRun = rows[0];

    expect(persistedRun).toBeDefined();
    expect(persistedRun?.status).toBe("failed");
    expect(persistedRun?.completedAt).toBeTruthy();
    expect(persistedRun?.errorMessage).toBe(errorMessage);
  });
});