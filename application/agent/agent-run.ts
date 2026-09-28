import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import { CRA_RULESET_VERSION } from "@/domain/cra/types";

export async function createAgentRun(input: {
  receiptId?: string;
  model?: string;
}) {
  const rows = await db
    .insert(agentRuns)
    .values({
      receiptId: input.receiptId,
      status: "running",
      model: input.model,
      ruleVersion: CRA_RULESET_VERSION,
    })
    .returning({
      id: agentRuns.id,
      receiptId: agentRuns.receiptId,
      status: agentRuns.status,
      model: agentRuns.model,
      ruleVersion: agentRuns.ruleVersion,
      startedAt: agentRuns.startedAt,
    });

  const run = rows[0];

  if (!run) {
    throw new Error("Failed to create agent run.");
  }

  return run;
}

export async function completeAgentRun(
  agentRunId: string,
  finalResult: unknown,
) {
  const rows = await db
    .update(agentRuns)
    .set({
      status: "completed",
      completedAt: new Date(),
      finalResult,
    })
    .where(eq(agentRuns.id, agentRunId))
    .returning({
      id: agentRuns.id,
      status: agentRuns.status,
      completedAt: agentRuns.completedAt,
    });

  const run = rows[0];

  if (!run) {
    throw new Error(`Agent run ${agentRunId} was not found.`);
  }

  return run;
}

export async function failAgentRun(
  agentRunId: string,
  errorMessage: string,
) {
  const rows = await db
    .update(agentRuns)
    .set({
      status: "failed",
      completedAt: new Date(),
      errorMessage,
    })
    .where(eq(agentRuns.id, agentRunId))
    .returning({
      id: agentRuns.id,
      status: agentRuns.status,
      completedAt: agentRuns.completedAt,
      errorMessage: agentRuns.errorMessage,
    });

  const run = rows[0];

  if (!run) {
    throw new Error(`Agent run ${agentRunId} was not found.`);
  }

  return run;
}