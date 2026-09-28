import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import {
  auditEvents,
  expenses,
  gifiCodes,
  receipts,
} from "@/db/schema";
import {
  evaluateExpense,
  type EvaluateExpenseResult,
} from "@/application/cra";

export async function evaluateExpenseFromDatabase(
  expenseId: string,
): Promise<{
  expenseId: string;
  receiptId: string;
  result: EvaluateExpenseResult;
}> {
  const rows = await db
    .select({
      expense: expenses,
      receipt: receipts,
    })
    .from(expenses)
    .innerJoin(
      receipts,
      eq(expenses.receiptId, receipts.id),
    )
    .where(eq(expenses.id, expenseId))
    .limit(1);

  const row = rows[0];

  if (!row) {
    throw new Error(
      `Expense ${expenseId} was not found.`,
    );
  }

  const result = evaluateExpense({
    amount: row.expense.amount,
    gstAmount: row.expense.gstAmount,

    vendorName: row.receipt.vendorName,

    receiptDate: row.receipt.receiptDate
      ? row.receipt.receiptDate.toISOString()
      : null,

    receiptNumber: row.receipt.receiptNumber,
    subtotal: row.receipt.subtotal,

    gstHstNumber: row.receipt.gstHstNumber,
    receiptEvidence: Boolean(
      row.receipt.imageUrl || row.receipt.rawText,
    ),

    expenseType: row.expense.description,
  });

  /*
   * Resolve the deterministic GIFI code against
   * the persisted GIFI catalogue.
   */
  const gifiRow = result.gifi.code
    ? (
        await db
          .select()
          .from(gifiCodes)
          .where(
            eq(
              gifiCodes.code,
              result.gifi.code,
            ),
          )
          .limit(1)
      )[0]
    : null;

  /*
   * Persist the deterministic bookkeeping result.
   */
  await db
    .update(expenses)
    .set({
      gifiCodeId: gifiRow?.id ?? null,

      eligibleItcAmount:
        result.itc.eligibleITC,

      classificationReason:
        result.gifi.description ??
        (result.reviewReasons.join(" ") ||
          result.itc.explanation),

      updatedAt: new Date(),
    })
    .where(eq(expenses.id, expenseId));

  /*
   * Record an immutable audit event for
   * the deterministic CRA evaluation.
   */
  await db.insert(auditEvents).values({
    actor: "system",

    receiptId: row.receipt.id,

    action: "CRA_EXPENSE_EVALUATION",

    ruleVersion: result.ruleVersion,

    status: result.status,

    metadata: {
      expenseId: row.expense.id,

      gifiCode: result.gifi.code,

      gifiDescription:
        result.gifi.description,

      persistedGifiCodeId:
        gifiRow?.id ?? null,

      documentationStatus:
        result.documentation.status,

      documentationTier:
        result.documentation.tier,

      gstHstStatus:
        result.gstHst.status,

      gstHstFormatValid:
        result.gstHst.formatValid,

      gstHstExternallyVerified:
        result.gstHst.externallyVerified,

      itc: {
        grossTax: result.itc.grossTax,

        eligibilityPercentage:
          result.itc.eligibilityPercentage,

        eligibleITC:
          result.itc.eligibleITC,
      },

      reviewReasons:
        result.reviewReasons,
    },
  });

  return {
    expenseId: row.expense.id,
    receiptId: row.receipt.id,
    result,
  };
}