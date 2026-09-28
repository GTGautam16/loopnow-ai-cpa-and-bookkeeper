import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { expenses, gifiCodes } from "@/db/schema";

import {
  getExpenseInputSchema,
  getExpenseOutputSchema,
} from "./tool-contracts";

import type { ExpenseToolResult } from "./tool-types";

export async function getExpense(
  input: unknown,
): Promise<ExpenseToolResult> {
  const parsedInput = getExpenseInputSchema.parse(input);

  const rows = await db
    .select({
      id: expenses.id,
      receiptId: expenses.receiptId,
      description: expenses.description,
      amount: expenses.amount,
      currency: expenses.currency,
      gifiCode: gifiCodes.code,
      gifiDescription: gifiCodes.description,
      gstAmount: expenses.gstAmount,
      eligibleItcAmount: expenses.eligibleItcAmount,
      classificationConfidence: expenses.classificationConfidence,
      classificationReason: expenses.classificationReason,
    })
    .from(expenses)
    .leftJoin(
      gifiCodes,
      eq(expenses.gifiCodeId, gifiCodes.id),
    )
    .where(eq(expenses.id, parsedInput.expenseId))
    .limit(1);

  const expense = rows[0];

  if (!expense) {
    throw new Error(
      `Expense ${parsedInput.expenseId} was not found.`,
    );
  }

  const result = {
    id: expense.id,
    receiptId: expense.receiptId,
    description: expense.description,
    amount: expense.amount,
    currency: expense.currency,
    gifiCode: expense.gifiCode,
    gifiDescription: expense.gifiDescription,
    gstAmount: expense.gstAmount,
    eligibleItcAmount: expense.eligibleItcAmount,
    classificationConfidence:
      expense.classificationConfidence,
    classificationReason: expense.classificationReason,
  };

  return getExpenseOutputSchema.parse(result);
}