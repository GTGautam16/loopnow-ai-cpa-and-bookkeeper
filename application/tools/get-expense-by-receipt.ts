import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { expenses, gifiCodes } from "@/db/schema";

import {
  getExpenseByReceiptInputSchema,
  getExpenseByReceiptOutputSchema,
} from "./tool-contracts";

export async function getExpenseByReceipt(
  input: unknown,
) {
  const parsedInput =
    getExpenseByReceiptInputSchema.parse(input);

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
      classificationConfidence:
        expenses.classificationConfidence,
      classificationReason:
        expenses.classificationReason,
    })
    .from(expenses)
    .leftJoin(
      gifiCodes,
      eq(expenses.gifiCodeId, gifiCodes.id),
    )
    .where(
      eq(expenses.receiptId, parsedInput.receiptId),
    );

  const result = {
    expenses: rows,
  };

  return getExpenseByReceiptOutputSchema.parse(
    result,
  );
}