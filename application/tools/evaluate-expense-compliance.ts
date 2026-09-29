import {
  evaluateExpenseComplianceInputSchema,
  evaluateExpenseComplianceOutputSchema,
} from "./tool-contracts";

import { evaluateExpenseFromDatabase } from "@/application/bookkeeping/evaluate-expense-from-db";

export async function evaluateExpenseCompliance(
  input: unknown,
) {
  const parsedInput =
    evaluateExpenseComplianceInputSchema.parse(input);

  const evaluation =
    await evaluateExpenseFromDatabase(
      parsedInput.expenseId,
    );

  const result = {
    status: evaluation.result.status,
    reasonCode:
      evaluation.result.reviewReasons.length > 0
        ? evaluation.result.reviewReasons.join(" | ")
        : `EXPENSE_COMPLIANCE_${evaluation.result.status.toUpperCase()}`,
    explanation:
      evaluation.result.reviewReasons.length > 0
        ? evaluation.result.reviewReasons.join(" ")
        : `Expense compliance evaluation completed with status "${evaluation.result.status}".`,
    ruleVersion: evaluation.result.ruleVersion,
    documentation: evaluation.result.documentation,
    gstHstValidation: evaluation.result.gstHst,
    itcCalculation: evaluation.result.itc,
    mealsEligibility: evaluation.result.meals,
  };

  return evaluateExpenseComplianceOutputSchema.parse(
    result,
  );
}