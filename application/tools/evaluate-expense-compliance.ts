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

  const result = await evaluateExpenseFromDatabase(
    parsedInput.expenseId,
  );

  return evaluateExpenseComplianceOutputSchema.parse(result);
}