import { eq } from "drizzle-orm";

import { db } from "@/db/client";
import { receipts } from "@/db/schema";

import {
  validateDocumentationInputSchema,
  validateDocumentationOutputSchema,
} from "./tool-contracts";

import {
  validateCRADocumentation,
} from "@/domain/cra";

import type { DocumentationResult } from "@/domain/cra/types";

export async function validateDocumentation(
  input: unknown,
): Promise<DocumentationResult> {
  const parsedInput =
    validateDocumentationInputSchema.parse(input);

  const rows = await db
    .select({
      receiptNumber: receipts.receiptNumber,
      vendorName: receipts.vendorName,
      receiptDate: receipts.receiptDate,
      subtotal: receipts.subtotal,
      gstAmount: receipts.gstAmount,
      totalAmount: receipts.totalAmount,
      gstHstNumber: receipts.gstHstNumber,
      rawText: receipts.rawText,
      imageUrl: receipts.imageUrl,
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

  if (!receipt.totalAmount) {
    throw new Error(
      `Receipt ${parsedInput.receiptId} does not have a total amount.`,
    );
  }

  const result = validateCRADocumentation({
    totalAmount: Number(receipt.totalAmount),
    vendorName: receipt.vendorName,
    receiptDate: receipt.receiptDate
      ? receipt.receiptDate.toISOString()
      : null,
    receiptNumber: receipt.receiptNumber,
    subtotal: receipt.subtotal
      ? Number(receipt.subtotal)
      : null,
    taxAmount: receipt.gstAmount
      ? Number(receipt.gstAmount)
      : null,
    gstHstNumber: receipt.gstHstNumber,
    receiptEvidence:
      Boolean(receipt.rawText) ||
      Boolean(receipt.imageUrl),
  });

  return validateDocumentationOutputSchema.parse(result);
}