import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { receipts } from "@/db/schema";

import {
  validateDocumentationInputSchema,
  validateDocumentationOutputSchema,
} from "./tool-contracts";

import type { DocumentationResult } from "@/domain/cra/types";

export async function validateDocumentation(
  input: unknown,
): Promise<DocumentationResult> {
  const parsedInput =
    validateDocumentationInputSchema.parse(input);

  const rows = await db
    .select({
      id: receipts.id,
      receiptNumber: receipts.receiptNumber,
      vendorName: receipts.vendorName,
      receiptDate: receipts.receiptDate,
      subtotal: receipts.subtotal,
      gstAmount: receipts.gstAmount,
      pstAmount: receipts.pstAmount,
      totalAmount: receipts.totalAmount,
      gstHstNumber: receipts.gstHstNumber,
      rawText: receipts.rawText,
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

  const hasReceiptEvidence =
    Boolean(receipt.rawText) ||
    Boolean(receipt.receiptNumber);

  const result = {
    receiptNumber: receipt.receiptNumber,
    vendorName: receipt.vendorName,
    receiptDate: receipt.receiptDate
      ? receipt.receiptDate.toISOString()
      : null,
    subtotal: receipt.subtotal,
    taxAmount: receipt.gstAmount,
    totalAmount: receipt.totalAmount,
    gstHstNumber: receipt.gstHstNumber,
    hasReceiptEvidence,
  };

  return validateDocumentationOutputSchema.parse(result);
}