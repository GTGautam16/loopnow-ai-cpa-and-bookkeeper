import { describe, expect, it } from "vitest";

import { evaluateExpense } from "./evaluate-expense";

describe("evaluateExpense", () => {
  it("evaluates a standard business expense deterministically", () => {
    const result = evaluateExpense({
      amount: "100.00",
      gstAmount: "5.00",
      vendorName: "Example Supplier",
      receiptDate: "2026-09-28T00:00:00.000Z",
      receiptNumber: "R-100",
      subtotal: "95.00",
      gstHstNumber: "123456789RT0001",
      receiptEvidence: true,
      expenseType: "office supplies",
      entityType: "business",
    });

    expect(result.documentation.status).toBe("eligible");
    expect(result.gstHst.status).toBe("valid_format");

    expect(result.gifi.matched).toBe(true);
    expect(result.gifi.code).toBe("8811");

    expect(result.itc.eligibleITC).toBe("5.00");
    expect(result.status).toBe("eligible");
  });

  it("routes incomplete documentation to review", () => {
    const result = evaluateExpense({
      amount: "200.00",
      gstAmount: "10.00",
      vendorName: null,
      receiptDate: null,
      receiptNumber: null,
      subtotal: null,
      gstHstNumber: null,
      receiptEvidence: false,
      expenseType: "office supplies",
      entityType: "business",
    });

    expect(result.documentation.status).toBe("review");
    expect(result.status).toBe("review");
    expect(result.reviewReasons.length).toBeGreaterThan(0);
  });

  it("uses the meals rule for meals expenses", () => {
    const result = evaluateExpense({
      amount: "100.00",
      gstAmount: "5.00",
      vendorName: "Restaurant",
      receiptDate: "2026-09-28T00:00:00.000Z",
      receiptNumber: "MEAL-100",
      subtotal: "95.00",
      gstHstNumber: "123456789RT0001",
      receiptEvidence: true,
      expenseType: "meals",
      entityType: "business",
    });

    expect(result.meals.eligibilityPercentage).toBe("50.00");
    expect(result.itc.eligibleITC).toBe("2.50");
    expect(result.gifi.code).toBe("8523");
  });

  it("does not require a GST/HST number when it is not required by the documentation tier", () => {
  const result = evaluateExpense({
    amount: "100.00",
    gstAmount: "5.00",
    vendorName: "Test Office Supplier",
    receiptDate: "2026-09-28T00:00:00.000Z",
    receiptNumber: "TEST-100",
    subtotal: "95.00",
    gstHstNumber: null,
    receiptEvidence: true,
    expenseType: "office supplies",
  });

  expect(result.documentation.tier).toBe(2);
  expect(result.gstHst.status).toBe("missing");
  expect(result.status).toBe("eligible");
  expect(result.reviewReasons).not.toContain(
    "GST/HST registration information requires review.",);
  });

  it("keeps money values deterministic at the application boundary", () => {
  const result = evaluateExpense({
    amount: "100.00",
    gstAmount: "5.00",
    vendorName: "Test Vendor",
    receiptDate: "2026-09-28T00:00:00.000Z",
    receiptNumber: "TEST-100",
    subtotal: "95.00",
    gstHstNumber: "123456789RT0001",
    receiptEvidence: true,
    expenseType: "office supplies",
  });

  expect(result.itc.grossTax).toBe("5.00");
  expect(result.itc.eligibleITC).toBe("5.00");
  });

it("rejects monetary values with more than two decimal places", () => {
  expect(() =>
    evaluateExpense({
      amount: "100.001",
      gstAmount: "5.00",
      receiptEvidence: true,
      expenseType: "office supplies",
    }),
  ).toThrow(/Expense amount/);
  });
});