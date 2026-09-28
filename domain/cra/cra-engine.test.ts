import { describe, expect, it } from "vitest";
import { validateCRADocumentation } from "./documentation-rules";
import { validateGSTHSTNumber } from "./gst-hst-rules";
import { calculateITC } from "./itc-rules";
import { determineMealsITCEligibility } from "./meals-rules";
import {
  findGIFIByExpenseType,
  isValidGIFICode,
} from "./gifi-rules";

describe("CRA Cross-Rule Engine", () => {
  it("processes a standard meals expense across multiple CRA rules", () => {
    const documentation = validateCRADocumentation({
      totalAmount: 75,
      vendorName: "Example Restaurant",
      receiptDate: "2026-09-28",
      receiptNumber: "R-1001",
      subtotal: 66.67,
      taxAmount: 8.33,
      receiptEvidence: true,
    });

    const gstHst = validateGSTHSTNumber("123456789RT0001");

    const meals = determineMealsITCEligibility({
      entityType: "business",
    });

    const itc = calculateITC("8.33", meals.eligibilityPercentage);

    const gifi = findGIFIByExpenseType("meals");

    expect(documentation.status).toBe("eligible");

    expect(gstHst.status).toBe("valid_format");
    expect(gstHst.formatValid).toBe(true);
    expect(gstHst.externallyVerified).toBe(false);

    expect(meals.eligibilityPercentage).toBe("50.00");

    expect(itc.eligibleITC).toBe("4.17");
    expect(itc.status).toBe("partial");

    expect(gifi).toHaveLength(1);
    expect(gifi[0]?.code).toBe("8523");
  });

  it("applies the long-haul truck driver exception before ITC calculation", () => {
    const meals = determineMealsITCEligibility({
      entityType: "business",
      isLongHaulTruckDriver: true,
    });

    const itc = calculateITC("80.00", meals.eligibilityPercentage);

    expect(meals.eligibilityPercentage).toBe("80.00");
    expect(itc.eligibleITC).toBe("64.00");
  });

  it("applies the charity/public institution exception before ITC calculation", () => {
    const meals = determineMealsITCEligibility({
      entityType: "charity",
    });

    const itc = calculateITC("80.00", meals.eligibilityPercentage);

    expect(meals.eligibilityPercentage).toBe("100.00");
    expect(itc.eligibleITC).toBe("80.00");
    expect(itc.status).toBe("eligible");
  });

  it("does not treat a valid GST/HST format as external verification", () => {
    const result = validateGSTHSTNumber("123456789RT0001");

    expect(result.status).toBe("valid_format");
    expect(result.formatValid).toBe(true);
    expect(result.externallyVerified).toBe(false);
  });

  it("routes missing GST/HST information to a non-final state", () => {
    const result = validateGSTHSTNumber();

    expect(result.status).toBe("missing");
    expect(result.formatValid).toBe(false);
    expect(result.externallyVerified).toBe(false);
  });

  it("does not allow an unknown GIFI code", () => {
    expect(isValidGIFICode("999999")).toBe(false);
  });

  it("routes incomplete documentation to review", () => {
    const result = validateCRADocumentation({
      totalAmount: 175,
      vendorName: "Example Vendor",
      receiptDate: "2026-09-28",
      subtotal: 150,
      taxAmount: 25,
      receiptEvidence: true,
    });

    expect(result.status).toBe("review");
    expect(result.missingInformation.length).toBeGreaterThan(0);
  });

  it("keeps the ITC calculation deterministic across the complete flow", () => {
    const meals = determineMealsITCEligibility({
      entityType: "business",
    });

    const first = calculateITC("123.45", meals.eligibilityPercentage);
    const second = calculateITC("123.45", meals.eligibilityPercentage);

    expect(first).toEqual(second);
    expect(first.eligibleITC).toBe("61.73");
  });
});