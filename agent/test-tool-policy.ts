import {
  getToolPolicy,
  isDeterministicTool,
  requiresApproval,
  mutatesData,
} from "@/application/agent/tool-policy";

async function main() {
  console.log("\n=== TOOL POLICY TEST ===");

  // Read tool
  if (getToolPolicy("get_receipt") !== "read") {
    throw new Error("get_receipt should have read policy.");
  }

  // Deterministic tool
  if (getToolPolicy("calculate_itc") !== "deterministic") {
    throw new Error("calculate_itc should have deterministic policy.");
  }

  if (!isDeterministicTool("calculate_itc")) {
    throw new Error("calculate_itc should be deterministic.");
  }

  // Mutation tool
  if (getToolPolicy("evaluate_expense_compliance") !== "mutation") {
    throw new Error(
      "evaluate_expense_compliance should have mutation policy.",
    );
  }

  if (!mutatesData("evaluate_expense_compliance")) {
    throw new Error(
      "evaluate_expense_compliance should be marked as mutating.",
    );
  }

  // Approval-required tool
  if (getToolPolicy("request_expense_review") !== "approval_required") {
    throw new Error(
      "request_expense_review should require approval.",
    );
  }

  if (!requiresApproval("request_expense_review")) {
    throw new Error(
      "request_expense_review should require approval.",
    );
  }

  console.log("\n✅ ALL TOOL POLICY TESTS PASSED");
}

main().catch((error) => {
  console.error("\n❌ TOOL POLICY TEST FAILED");
  console.error(error);
  process.exit(1);
});
