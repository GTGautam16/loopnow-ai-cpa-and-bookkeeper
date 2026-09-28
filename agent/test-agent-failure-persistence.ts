import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import {
  createAgentRun,
  failAgentRun,
} from "@/application/agent/agent-run";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== FAILED AGENT PERSISTENCE TEST ===");

  const errorMessage = "Simulated agent failure for persistence testing.";

  const run = await createAgentRun({
    model: modelConfig.model,
  });

  await failAgentRun(run.id, errorMessage);

  const rows = await db
    .select()
    .from(agentRuns)
    .where(eq(agentRuns.id, run.id));

  const persistedRun = rows[0];

  if (!persistedRun) {
    throw new Error("Failed agent run was not found.");
  }

  if (persistedRun.status !== "failed") {
    throw new Error(
      `Expected failed status, got ${persistedRun.status}.`,
    );
  }

  if (persistedRun.errorMessage !== errorMessage) {
    throw new Error("Failure message was not persisted correctly.");
  }

  if (!persistedRun.completedAt) {
    throw new Error("Failure completion timestamp was not persisted.");
  }

  if (persistedRun.finalResult !== null) {
    throw new Error("Failed run should not contain a final result.");
  }

  console.log("\n✅ FAILED AGENT PERSISTENCE TEST PASSED");

  console.log({
    agentRunId: persistedRun.id,
    status: persistedRun.status,
    errorMessage: persistedRun.errorMessage,
    completedAt: persistedRun.completedAt,
    finalResult: persistedRun.finalResult,
  });
}

main().catch((error) => {
  console.error("\n❌ TEST FAILED");
  console.error(error);
  process.exit(1);
});
