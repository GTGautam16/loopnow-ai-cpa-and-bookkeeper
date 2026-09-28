import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { receipts } from "@/db/schema";

import {
  getReceiptInputSchema,
  getReceiptOutputSchema,
} from "./tool-contracts";

import type { ReceiptToolResult } from "./tool-types";

export async function getReceipt(
  input: unknown,
): Promise<ReceiptToolResult> {
  const parsedInput = getReceiptInputSchema.parse(input);

  const rows = await db
    .select({
      id: receipts.id,
      receiptNumber: receipts.receiptNumber,
      vendorName: receipts.vendorName,
      gstHstNumber: receipts.gstHstNumber,
      receiptDate: receipts.receiptDate,
      currency: receipts.currency,
      subtotal: receipts.subtotal,
      gstAmount: receipts.gstAmount,
      pstAmount: receipts.pstAmount,
      totalAmount: receipts.totalAmount,
      status: receipts.status,
    })
    .from(receipts)
    .where(eq(receipts.id, parsedInput.receiptId))
    .limit(1);

  const receipt = rows[0];

  if (!receipt) {
    throw new Error(
      `Receipt ${parsedInput.receiptId} was not found.`,
    );
  }

  const result = {
    id: receipt.id,
    receiptNumber: receipt.receiptNumber,
    vendorName: receipt.vendorName,
    gstHstNumber: receipt.gstHstNumber,
    receiptDate: receipt.receiptDate
      ? receipt.receiptDate.toISOString()
      : null,
    currency: receipt.currency,
    subtotal: receipt.subtotal,
    gstAmount: receipt.gstAmount,
    pstAmount: receipt.pstAmount,
    totalAmount: receipt.totalAmount,
    status: receipt.status,
  };

  return getReceiptOutputSchema.parse(result);
}