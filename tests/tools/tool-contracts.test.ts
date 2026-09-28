import { describe, expect, it } from "vitest";

import {
  calculateITCInputSchema,
  evaluateExpenseComplianceInputSchema,
  getReceiptInputSchema,
  lookupGifiCodeInputSchema,
  validateDocumentationInputSchema,
  validateGSTHSTInputSchema,
} from "@/application/tools/tool-contracts";

describe("Tool contracts", () => {
  it("validates get_receipt input", () => {
    const result = getReceiptInputSchema.safeParse({
      receiptId: "550e8400-e29b-41d4-a716-446655440000",
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid get_receipt input", () => {
    const result = getReceiptInputSchema.safeParse({
      receiptId: "not-a-uuid",
    });

    expect(result.success).toBe(false);
  });

  it("validates GIFI lookup input", () => {
    const result = lookupGifiCodeInputSchema.safeParse({
      query: "office supplies",
    });

    expect(result.success).toBe(true);
  });

  it("rejects empty GIFI lookup queries", () => {
    const result = lookupGifiCodeInputSchema.safeParse({
      query: "",
    });

    expect(result.success).toBe(false);
  });

  it("validates documentation input", () => {
    const result = validateDocumentationInputSchema.safeParse({
      receiptId: "550e8400-e29b-41d4-a716-446655440000",
    });

    expect(result.success).toBe(true);
  });

  it("validates GST/HST input", () => {
    const result = validateGSTHSTInputSchema.safeParse({
      gstHstNumber: "123456789RT0001",
    });

    expect(result.success).toBe(true);
  });

  it("allows missing GST/HST number", () => {
    const result = validateGSTHSTInputSchema.safeParse({
      gstHstNumber: null,
    });

    expect(result.success).toBe(true);
  });

  it("validates ITC calculation input", () => {
    const result = calculateITCInputSchema.safeParse({
      grossTax: "15.00",
      eligibilityPercentage: "50",
    });

    expect(result.success).toBe(true);
  });

  it("validates full expense compliance input", () => {
    const result = evaluateExpenseComplianceInputSchema.safeParse({
      expenseId: "550e8400-e29b-41d4-a716-446655440000",
    });

    expect(result.success).toBe(true);
  });
});