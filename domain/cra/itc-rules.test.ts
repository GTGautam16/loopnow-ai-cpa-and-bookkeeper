import { describe, expect, it } from "vitest";
import { calculateITC } from "./itc-rules";

describe("ITC Calculation", () => {
  it("calculates a fully eligible ITC", () => {
    const result = calculateITC("13.00", "100");

    expect(result.grossTax).toBe("13.00");
    expect(result.eligibilityPercentage).toBe("100.00");
    expect(result.eligibleITC).toBe("13.00");
    expect(result.status).toBe("eligible");
    expect(result.reasonCode).toBe("ITC_FULLY_ELIGIBLE");
  });

  it("calculates a partially eligible ITC", () => {
    const result = calculateITC("13.00", "50");

    expect(result.grossTax).toBe("13.00");
    expect(result.eligibilityPercentage).toBe("50.00");
    expect(result.eligibleITC).toBe("6.50");
    expect(result.status).toBe("partial");
    expect(result.reasonCode).toBe("ITC_PARTIALLY_ELIGIBLE");
  });

  it("returns zero for 0 percent eligibility", () => {
    const result = calculateITC("13.00", "0");

    expect(result.eligibleITC).toBe("0.00");
    expect(result.status).toBe("ineligible");
    expect(result.reasonCode).toBe("ITC_NOT_ELIGIBLE");
  });

  it("rounds using decimal arithmetic", () => {
    const result = calculateITC("17.37", "50");

    expect(result.eligibleITC).toBe("8.69");
  });

  it("handles fractional eligibility percentages", () => {
    const result = calculateITC("100.00", "12.5");

    expect(result.eligibleITC).toBe("12.50");
    expect(result.status).toBe("partial");
  });

  it("handles zero tax", () => {
    const result = calculateITC("0.00", "100");

    expect(result.eligibleITC).toBe("0.00");
    expect(result.status).toBe("eligible");
  });

  it("rejects negative gross tax", () => {
    const result = calculateITC("-10.00", "50");

    expect(result.status).toBe("review");
    expect(result.reasonCode).toBe("NEGATIVE_GROSS_TAX");
    expect(result.eligibleITC).toBe("0.00");
  });

  it("rejects negative eligibility percentages", () => {
    const result = calculateITC("10.00", "-1");

    expect(result.status).toBe("review");
    expect(result.reasonCode).toBe("INVALID_ELIGIBILITY_PERCENTAGE");
  });

  it("rejects eligibility percentages greater than 100", () => {
    const result = calculateITC("10.00", "101");

    expect(result.status).toBe("review");
    expect(result.reasonCode).toBe("INVALID_ELIGIBILITY_PERCENTAGE");
  });

  it("rejects invalid numeric input", () => {
    const result = calculateITC("abc", "50");

    expect(result.status).toBe("review");
    expect(result.reasonCode).toBe("INVALID_NUMERIC_INPUT");
  });

  it("rejects invalid eligibility input", () => {
    const result = calculateITC("10.00", "abc");

    expect(result.status).toBe("review");
    expect(result.reasonCode).toBe("INVALID_NUMERIC_INPUT");
  });

  it("returns deterministic results for repeated calculations", () => {
    const first = calculateITC("123.45", "37.5");
    const second = calculateITC("123.45", "37.5");

    expect(first).toEqual(second);
  });
});