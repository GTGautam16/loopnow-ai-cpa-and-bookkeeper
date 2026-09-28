import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { agentRuns } from "@/db/schema";
import { createAgent } from "./agent";
import { modelConfig } from "./model/config";

async function main() {
  console.log("\n=== PERSISTENCE INTEGRITY TEST ===");

  const receiptId = "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const agent = createAgent(modelConfig);

  const firstRun = await agent.run(
    "Read the current receipt and tell me the vendor name.",
    { receiptId },
  );

  const secondRun = await agent.run(
    "Read the current receipt and tell me the total amount.",
    { receiptId },
  );

  if (firstRun.agentRunId === secondRun.agentRunId) {
    throw new Error("Two agent executions share the same run ID.");
  }

  const rows = await db
    .select({
      id: agentRuns.id,
      receiptId: agentRuns.receiptId,
      status: agentRuns.status,
      finalResult: agentRuns.finalResult,
    })
    .from(agentRuns)
    .where(eq(agentRuns.receiptId, receiptId));

  const firstPersisted = rows.find(
    (row) => row.id === firstRun.agentRunId,
  );

  const secondPersisted = rows.find(
    (row) => row.id === secondRun.agentRunId,
  );

  if (!firstPersisted) {
    throw new Error("First agent run was not persisted.");
  }

  if (!secondPersisted) {
    throw new Error("Second agent run was not persisted.");
  }

  if (firstPersisted.status !== "completed") {
    throw new Error("First agent run was not completed.");
  }

  if (secondPersisted.status !== "completed") {
    throw new Error("Second agent run was not completed.");
  }

  if (!firstPersisted.finalResult) {
    throw new Error("First run final result is missing.");
  }

  if (!secondPersisted.finalResult) {
    throw new Error("Second run final result is missing.");
  }

  console.log("\n✅ PERSISTENCE INTEGRITY TEST PASSED");

  console.log({
    firstRun: {
      id: firstPersisted.id,
      status: firstPersisted.status,
    },
    secondRun: {
      id: secondPersisted.id,
      status: secondPersisted.status,
    },
    totalPersistedRunsForReceipt: rows.length,
  });
}

main().catch((error) => {
  console.error("\n❌ TEST FAILED");
  console.error(error);
  process.exit(1);
});