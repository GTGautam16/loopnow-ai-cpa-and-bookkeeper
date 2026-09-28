import type { GSTHSTValidationResult } from "./types";

const GST_HST_RULE_VERSION = "2026.09.1";

function normalizeGSTHSTNumber(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function validateGSTHSTNumber(
  value?: string | null,
): GSTHSTValidationResult {
  if (value === null || value === undefined || value.trim() === "") {
    return {
      status: "missing",
      normalizedNumber: null,
      formatValid: false,
      externallyVerified: false,
      explanation: "GST/HST registration number is missing.",
      ruleVersion: GST_HST_RULE_VERSION,
    };
  }

  const normalizedNumber = normalizeGSTHSTNumber(value);

  if (!/^\d{9}RT\d{4}$/.test(normalizedNumber)) {
    return {
      status: "invalid_format",
      normalizedNumber,
      formatValid: false,
      externallyVerified: false,
      explanation:
        "GST/HST account number does not match the expected CRA program-account structure.",
      ruleVersion: GST_HST_RULE_VERSION,
      };
  }

    return {
        status: "unknown",
        normalizedNumber,
        formatValid: true,
        externallyVerified: false,
        explanation:
            "GST/HST account number matches the expected CRA format, but registration status has not been externally verified.",
        ruleVersion: GST_HST_RULE_VERSION,
        verificationMessage:
            "External CRA registry verification is required to confirm registration.",
  };
}