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

describe("Agent failure and recovery", () => {
  it("allows exactly one recovery attempt after verification failure", () => {
    const failedVerification = verifyAgentResult({
      text: "",
      toolCalls: [],
      toolResults: [],
    });

    expect(failedVerification.status).toBe("failed");

    const firstRecovery = decideAgentRecovery({
      verificationStatus: failedVerification.status,
      retryCount: 0,
      maxRetries: 1,
    });

    expect(firstRecovery.shouldRetry).toBe(true);

    const secondRecovery = decideAgentRecovery({
      verificationStatus: failedVerification.status,
      retryCount: 1,
      maxRetries: 1,
    });

    expect(secondRecovery.shouldRetry).toBe(false);
  });

  it("does not recover an already verified result", () => {
    const verification = verifyAgentResult({
      text: "Valid result.",
      toolCalls: [],
      toolResults: [],
    });

    expect(verification.status).toBe("passed");

    const recovery = decideAgentRecovery({
      verificationStatus: verification.status,
      retryCount: 0,
      maxRetries: 1,
    });

    expect(recovery.shouldRetry).toBe(false);
  });

  it("persists failure after recovery is exhausted", async () => {
    const run = await createAgentRun({
      model: "test-recovery-failure-model",
    });

    const verification = verifyAgentResult({
      text: "",
      toolCalls: [],
      toolResults: [],
    });

    expect(verification.status).toBe("failed");

    const recovery = decideAgentRecovery({
      verificationStatus: verification.status,
      retryCount: 1,
      maxRetries: 1,
    });

    expect(recovery.shouldRetry).toBe(false);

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
    expect(persistedRun?.errorMessage).toBe(errorMessage);
    expect(persistedRun?.completedAt).toBeTruthy();
  });

  it("does not complete a run after recovery failure", async () => {
    const run = await createAgentRun({
      model: "test-recovery-no-complete-model",
    });

    const errorMessage =
      "Recovery attempt failed verification.";

    await failAgentRun(run.id, errorMessage);

    const rows = await db
      .select()
      .from(agentRuns)
      .where(eq(agentRuns.id, run.id));

    const persistedRun = rows[0];

    expect(persistedRun).toBeDefined();
    expect(persistedRun?.status).toBe("failed");
    expect(persistedRun?.status).not.toBe("completed");
  });
});