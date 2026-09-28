import { executeTool } from "@/application/tools/execute-tool";

async function main() {
  console.log("\n=== APPROVED EXECUTION TEST ===");

  const expenseId = "c582fee8-acf0-42c7-8f08-19e25c264670";

  const result = await executeTool(
    "request_expense_review",
    {
      expenseId,
      reason: "Testing approved execution path.",
    },
    {
      approvalGranted: true,
    },
  );

  console.log("\n=== TOOL EXECUTED SUCCESSFULLY ===");
  console.dir(result, { depth: null });
}

main().catch((error) => {
  console.error("\n=== TEST FAILED ===");
  console.error(error);
  process.exit(1);
});