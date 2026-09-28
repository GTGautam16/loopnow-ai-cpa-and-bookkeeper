import { db } from "../db/client";
import { toolCalls } from "../db/schema";
import { desc } from "drizzle-orm";

async function main() {
  const rows = await db
    .select()
    .from(toolCalls)
    .orderBy(desc(toolCalls.startedAt))
    .limit(5);

  console.log("\n=== RECENT TOOL CALLS ===");
  console.dir(rows, { depth: null });
}

main().catch((error) => {
  console.error("Failed to query tool calls:", error);
  process.exit(1);
});