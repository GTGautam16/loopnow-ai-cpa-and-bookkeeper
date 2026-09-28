import { describe, expect, it } from "vitest";
import { validateGSTHSTNumber } from "./gst-hst-rules";

describe("GST/HST Number Validation", () => {
  it("returns missing when no number is provided", () => {
    const result = validateGSTHSTNumber();

    expect(result.status).toBe("missing");
    expect(result.formatValid).toBe(false);
    expect(result.externallyVerified).toBe(false);
  });

  it("returns missing for an empty string", () => {
    const result = validateGSTHSTNumber("   ");

    expect(result.status).toBe("missing");
  });

  it("normalizes spaces and lowercase letters", () => {
    const result = validateGSTHSTNumber("123 456 789 rt 0001");

    expect(result.status).toBe("valid_format");
    expect(result.normalizedNumber).toBe("123456789RT0001");
    expect(result.formatValid).toBe(true);
    expect(result.externallyVerified).toBe(false);
  });

  it("accepts the standard GST/HST structure", () => {
    const result = validateGSTHSTNumber("123456789RT0001");

    expect(result.status).toBe("valid_format");
    expect(result.formatValid).toBe(true);
    expect(result.externallyVerified).toBe(false);
  });

  it("accepts the simplified GST/HST RT9999 structure", () => {
    const result = validateGSTHSTNumber("123456789RT9999");

    expect(result.status).toBe("valid_format");
    expect(result.formatValid).toBe(true);
    expect(result.externallyVerified).toBe(false);
  });

  it("rejects an incorrect program identifier", () => {
    const result = validateGSTHSTNumber("123456789RP0001");

    expect(result.status).toBe("invalid_format");
    expect(result.formatValid).toBe(false);
  });

  it("rejects an incorrectly sized number", () => {
    const result = validateGSTHSTNumber("12345678RT0001");

    expect(result.status).toBe("invalid_format");
  });

  it("rejects letters inside the business number", () => {
    const result = validateGSTHSTNumber("12345678ART0001");

    expect(result.status).toBe("invalid_format");
  });

  it("does not claim external verification from format validation alone", () => {
    const result = validateGSTHSTNumber("123456789RT0001");

    expect(result.formatValid).toBe(true);
    expect(result.externallyVerified).toBe(false);
    expect(result.status).toBe("valid_format");
  });
});