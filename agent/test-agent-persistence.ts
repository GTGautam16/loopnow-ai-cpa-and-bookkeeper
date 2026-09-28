import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import { createAgent } from "./agent";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== AGENT PERSISTENCE TEST ===");

  const receiptId = "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const agent = createAgent(modelConfig);

  const result = await agent.run(
    "Read the current receipt and briefly tell me its vendor and total amount.",
    { receiptId },
  );

  const rows = await db
    .select()
    .from(agentRuns)
    .where(eq(agentRuns.id, result.agentRunId));

  const run = rows[0];

  if (!run) {
    throw new Error("Persisted agent run was not found.");
  }

  if (run.status !== "completed") {
    throw new Error(`Expected completed status, got ${run.status}.`);
  }

  if (run.receiptId !== receiptId) {
    throw new Error("Receipt ID was not persisted correctly.");
  }

  if (!run.model) {
    throw new Error("Model was not persisted.");
  }

  if (!run.ruleVersion) {
    throw new Error("Rule version was not persisted.");
  }

  if (!run.completedAt) {
    throw new Error("Completion timestamp was not persisted.");
  }

  if (!run.finalResult) {
    throw new Error("Final agent result was not persisted.");
  }

  console.log("\n✅ AGENT PERSISTENCE TEST PASSED");

  console.log({
    agentRunId: run.id,
    receiptId: run.receiptId,
    status: run.status,
    model: run.model,
    ruleVersion: run.ruleVersion,
    completedAt: run.completedAt,
  });
}

main().catch((error) => {
  console.error("\n❌ TEST FAILED");
  console.error(error);
  process.exit(1);
});
