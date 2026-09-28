import { db } from "../db/client";
import { agentRuns, toolCalls } from "../db/schema";
import { desc, eq } from "drizzle-orm";

async function main() {
  const run = await db
    .select()
    .from(agentRuns)
    .where(eq(agentRuns.status, "failed"))
    .orderBy(desc(agentRuns.startedAt))
    .limit(1);

  console.log("\n=== FAILED AGENT RUN ===");
  console.dir(run, { depth: null });

  if (run[0]) {
    const calls = await db
      .select()
      .from(toolCalls)
      .where(eq(toolCalls.agentRunId, run[0].id))
      .orderBy(desc(toolCalls.startedAt));

    console.log("\n=== FAILED TOOL CALLS ===");
    console.dir(calls, { depth: null });
  }
}

main().catch((error) => {
  console.error("Database verification failed:", error);
  process.exit(1);
});