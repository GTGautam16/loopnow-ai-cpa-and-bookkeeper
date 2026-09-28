import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { approvals, expenses } from "@/db/schema";

import {
  requestExpenseReviewInputSchema,
  requestExpenseReviewOutputSchema,
} from "./tool-contracts";

import type { RequestExpenseReviewResult } from "./tool-types";

export async function requestExpenseReview(
  input: unknown,
): Promise<RequestExpenseReviewResult> {
  const parsedInput =
    requestExpenseReviewInputSchema.parse(input);

  const rows = await db
    .select({
      expenseId: expenses.id,
      receiptId: expenses.receiptId,
    })
    .from(expenses)
    .where(eq(expenses.id, parsedInput.expenseId))
    .limit(1);

  const expense = rows[0];

  if (!expense) {
    throw new Error(
      `Expense ${parsedInput.expenseId} was not found.`,
    );
  }

  const inserted = await db
    .insert(approvals)
    .values({
      receiptId: expense.receiptId,
      expenseId: expense.expenseId,
      status: "pending",
      requestedBy: parsedInput.requestedBy,
      reason: parsedInput.reason,
    })
    .returning({
      id: approvals.id,
      receiptId: approvals.receiptId,
      expenseId: approvals.expenseId,
      status: approvals.status,
      reason: approvals.reason,
      requestedBy: approvals.requestedBy,
    });

  const approval = inserted[0];

  if (!approval) {
    throw new Error(
      "Failed to create the expense review request.",
    );
  }

  const result = {
    approvalId: approval.id,
    expenseId: approval.expenseId!,
    receiptId: approval.receiptId,
    status: approval.status,
    reason: approval.reason!,
    requestedBy: approval.requestedBy,
  };

  return requestExpenseReviewOutputSchema.parse(result);
}