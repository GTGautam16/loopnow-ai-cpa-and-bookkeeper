import { db } from "@/db/client";
import { expenses } from "@/db/schema";

async function main() {
  const rows = await db
    .select({
      id: expenses.id,
      receiptId: expenses.receiptId,
      description: expenses.description,
      amount: expenses.amount,
      currency: expenses.currency,
    })
    .from(expenses);

  console.log("\n=== EXPENSES ===");
  console.table(rows);
}

main().catch((error) => {
  console.error("\n=== FAILED ===");
  console.error(error);
  process.exit(1);
});
