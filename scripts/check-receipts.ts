import { db } from "../db/client";
import { receipts } from "../db/schema";

async function main() {
  const rows = await db.select().from(receipts).limit(5);

  console.log("\n=== RECEIPTS ===");
  console.log(rows);
}

main().catch((error) => {
  console.error("Failed to fetch receipts:", error);
  process.exit(1);
});