import { db } from "../db/client";
import { agentRuns, toolCalls } from "../db/schema";
import { desc } from "drizzle-orm";

async function checkPersistence() {
  const runs = await db
    .select()
    .from(agentRuns)
    .orderBy(desc(agentRuns.startedAt))
    .limit(5);

  console.log("\n=== AGENT RUNS ===");
  console.log(runs);

  const calls = await db
    .select()
    .from(toolCalls)
    .orderBy(desc(toolCalls.startedAt))
    .limit(10);

  console.log("\n=== TOOL CALLS ===");
  console.log(calls);
}

checkPersistence().catch((error) => {
  console.error("\n❌ PERSISTENCE CHECK FAILED");
  console.error(error);
  process.exit(1);
});