import { describe, expect, it } from "vitest";
import { executeTool } from "@/application/tools/execute-tool";

describe("Approval gateway", () => {
  it("blocks approval-required tools without approval", async () => {
    await expect(
      executeTool("request_expense_review", {
        expenseId: "00000000-0000-0000-0000-000000000000",
        reason: "Testing approval enforcement.",
      }),
    ).rejects.toThrow(
      'Tool "request_expense_review" requires human approval before execution.',
    );
  });
});
