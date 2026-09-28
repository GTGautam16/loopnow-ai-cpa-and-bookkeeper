import { executeTool } from "@/application/tools/execute-tool";

async function main() {
  console.log("\n=== APPROVAL ENFORCEMENT TEST ===");

  const fakeExpenseId =
    "00000000-0000-0000-0000-000000000000";

  try {
    await executeTool(
      "request_expense_review",
      {
        expenseId: fakeExpenseId,
        reason: "Testing approval enforcement.",
      },
    );

    console.error(
      "\n❌ TEST FAILED: approval-required tool executed without approval.",
    );

    process.exit(1);
  } catch (error) {
    console.log(
      "\n✅ EXPECTED BLOCK:",
    );

    if (error instanceof Error) {
      console.log("Error:", error.message);
    } else {
      console.log("Error:", error);
    }
  }
}

main().catch((error) => {
  console.error("\n=== TEST SCRIPT FAILURE ===");
  console.error(error);
  process.exit(1);
});
