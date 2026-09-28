import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import {
  auditEvents,
  expenses,
  gifiCodes,
  receipts,
} from "@/db/schema";

import {
  evaluateExpenseFromDatabase,
} from "./evaluate-expense-from-db";

describe("evaluateExpenseFromDatabase", () => {
  it("throws when the expense does not exist", async () => {
    await expect(
      evaluateExpenseFromDatabase(
        "00000000-0000-0000-0000-000000000000",
      ),
    ).rejects.toThrow(/was not found/);
  });

  it("evaluates an existing expense and persists the result", async () => {
    const [receipt] = await db
      .insert(receipts)
      .values({
        receiptNumber: `TEST-${Date.now()}`,

        vendorName:
          "Test Office Supplier",

        receiptDate:
          new Date(
            "2026-09-28T00:00:00.000Z",
          ),

        currency: "CAD",

        subtotal: "95.00",

        gstAmount: "5.00",

        totalAmount: "100.00",

        rawText:
          "Test receipt evidence",

        status: "processed",
      })
      .returning();

    const [expense] = await db
      .insert(expenses)
      .values({
        receiptId: receipt.id,

        description:
          "office supplies",

        amount: "100.00",

        currency: "CAD",

        gstAmount: "5.00",
      })
      .returning();

    const result =
      await evaluateExpenseFromDatabase(
        expense.id,
      );

    /*
     * Basic relationship checks.
     */
    expect(result.expenseId).toBe(
      expense.id,
    );

    expect(result.receiptId).toBe(
      receipt.id,
    );

    /*
     * Deterministic ITC result.
     */
    expect(
      result.result.itc.eligibleITC,
    ).toBe("5.00");

    /*
     * Deterministic GIFI classification.
     */
    expect(
      result.result.gifi.code,
    ).toBe("8811");

    expect(
      result.result.gifi.description,
    ).toBe(
      "Office stationery and supplies",
    );

    /*
     * Verify the expense row was updated.
     */
    const [updatedExpense] =
      await db
        .select()
        .from(expenses)
        .where(
          eq(
            expenses.id,
            expense.id,
          ),
        );

    expect(
      updatedExpense.eligibleItcAmount,
    ).toBe("5.00");

    /*
     * Verify the GIFI foreign key was persisted.
     */
    expect(
      updatedExpense.gifiCodeId,
    ).not.toBeNull();

    /*
     * Verify the foreign key points to
     * the expected persisted GIFI record.
     */
    const [persistedGifi] =
      await db
        .select()
        .from(gifiCodes)
        .where(
          eq(
            gifiCodes.id,
            updatedExpense.gifiCodeId!,
          ),
        );

    expect(
      persistedGifi.code,
    ).toBe("8811");

    expect(
      persistedGifi.description,
    ).toBe(
      "Office stationery and supplies",
    );

    /*
     * Verify an audit event was created.
     */
    const auditRows =
      await db
        .select()
        .from(auditEvents)
        .where(
          eq(
            auditEvents.receiptId,
            receipt.id,
          ),
        );

    expect(
      auditRows.length,
    ).toBeGreaterThan(0);

    const audit =
      auditRows.at(-1);

    expect(
      audit?.action,
    ).toBe(
      "CRA_EXPENSE_EVALUATION",
    );

    expect(
      audit?.status,
    ).toBe("eligible");

    expect(
      audit?.ruleVersion,
    ).toBe(
      "2026.09.1",
    );

    /*
     * Verify GIFI information was also
     * captured in the audit metadata.
     */
    const metadata =
      audit?.metadata as
        | {
            gifiCode?: string;
            persistedGifiCodeId?: string;
          }
        | null
        | undefined;

    expect(
      metadata?.gifiCode,
    ).toBe("8811");

    expect(
      metadata?.persistedGifiCodeId,
    ).toBe(
      updatedExpense.gifiCodeId,
    );
  });
});