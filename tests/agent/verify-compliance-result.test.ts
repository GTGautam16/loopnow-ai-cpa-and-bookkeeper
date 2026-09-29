import { describe, expect, it } from "vitest";

import {
  verifyComplianceResult,
} from "@/application/agent/verify-compliance-result";

import { CRA_RULESET_VERSION } from "@/domain/cra/types";

function createValidComplianceResult() {
  return {
    status: "eligible",
    reasonCode: "EXPENSE_COMPLIANCE_ELIGIBLE",
    explanation: "Expense is compliant.",
    ruleVersion: CRA_RULESET_VERSION,

    documentation: {
      status: "eligible",
      reasonCode: "DOCUMENTATION_ELIGIBLE",
      explanation: "Documentation is sufficient.",
      ruleVersion: CRA_RULESET_VERSION,
      tier: 1,
      requiredInformation: [],
      missingInformation: [],
    },

    gstHstValidation: {
      status: "valid_format",
      normalizedNumber: "123456789RT0001",
      formatValid: true,
      externallyVerified: false,
      explanation: "GST/HST number format is valid.",
      ruleVersion: CRA_RULESET_VERSION,
    },

    itcCalculation: {
      grossTax: "13.00",
      eligibilityPercentage: "100",
      eligibleITC: "13.00",
      reasonCode: "ITC_ELIGIBLE",
      status: "eligible",
      explanation: "Full ITC is eligible.",
      ruleVersion: CRA_RULESET_VERSION,
    },
  };
}

describe("verifyComplianceResult", () => {
  it("passes a complete and consistent compliance result", () => {
    const result = verifyComplianceResult(
      createValidComplianceResult(),
    );

    expect(result.status).toBe("passed");
    expect(result.issues).toHaveLength(0);
  });

  it("fails when compliance result is missing", () => {
    const result = verifyComplianceResult(null);

    expect(result.status).toBe("failed");
    expect(result.issues).toContain(
      "Compliance result is missing or invalid.",
    );
  });

  it("fails when a required compliance component is missing", () => {
    const compliance = createValidComplianceResult();

    delete (
      compliance as {
        documentation?: unknown;
      }
    ).documentation;

    const result = verifyComplianceResult(compliance);

    expect(result.status).toBe("failed");
    expect(result.issues).toContain(
      "Compliance result is missing documentation.",
    );
  });

  it("fails when rule versions are inconsistent", () => {
    const compliance = createValidComplianceResult();

    (compliance.itcCalculation as { ruleVersion: string }).ruleVersion =
  "2025.01.1";

    const result = verifyComplianceResult(compliance);

    expect(result.status).toBe("failed");
    expect(result.issues).toContain(
      `Compliance result contains inconsistent rule versions. Expected ${CRA_RULESET_VERSION}.`,
    );
  });

  it("fails when top-level status contradicts ITC status", () => {
    const compliance = createValidComplianceResult();

    compliance.status = "eligible";
    compliance.itcCalculation.status = "ineligible";

    const result = verifyComplianceResult(compliance);

    expect(result.status).toBe("failed");
    expect(result.issues).toContain(
      "Compliance result is contradictory: top-level status is eligible but ITC status is ineligible.",
    );
  });

  it("fails when top-level status contradicts documentation status", () => {
    const compliance = createValidComplianceResult();

    compliance.status = "eligible";
    compliance.documentation.status = "ineligible";

    const result = verifyComplianceResult(compliance);

    expect(result.status).toBe("failed");
    expect(result.issues).toContain(
      "Compliance result is contradictory: top-level status is eligible but documentation is ineligible.",
    );
  });
});