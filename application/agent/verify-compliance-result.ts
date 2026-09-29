import { CRA_RULESET_VERSION } from "@/domain/cra/types";

export interface ComplianceVerificationResult {
  status: "passed" | "failed";
  checks: string[];
  issues: string[];
}

export function verifyComplianceResult(
  compliance: unknown,
): ComplianceVerificationResult {
  const checks: string[] = [];
  const issues: string[] = [];

  if (
    !compliance ||
    typeof compliance !== "object"
  ) {
    return {
      status: "failed",
      checks,
      issues: ["Compliance result is missing or invalid."],
    };
  }

  const result = compliance as Record<string, unknown>;

  // Required deterministic components
  const requiredComponents = [
    "documentation",
    "gstHstValidation",
    "itcCalculation",
  ];

  for (const component of requiredComponents) {
    if (!result[component]) {
      issues.push(
        `Compliance result is missing ${component}.`,
      );
    }
  }

  if (issues.length > 0) {
    return {
      status: "failed",
      checks,
      issues,
    };
  }

  checks.push(
    "Compliance result contains all required deterministic components.",
  );

  const documentation =
    result.documentation as Record<string, unknown>;

  const gstHstValidation =
    result.gstHstValidation as Record<string, unknown>;

  const itcCalculation =
    result.itcCalculation as Record<string, unknown>;

  // Rule-version consistency
  const ruleVersions = [
    result.ruleVersion,
    documentation.ruleVersion,
    gstHstValidation.ruleVersion,
    itcCalculation.ruleVersion,
  ];

  const hasConsistentRuleVersion = ruleVersions.every(
    (version) => version === CRA_RULESET_VERSION,
  );

  if (!hasConsistentRuleVersion) {
    issues.push(
      `Compliance result contains inconsistent rule versions. Expected ${CRA_RULESET_VERSION}.`,
    );
  } else {
    checks.push(
      `All compliance components use CRA ruleset ${CRA_RULESET_VERSION}.`,
    );
  }

  // Top-level status consistency with ITC
  const topLevelStatus = result.status;
  const itcStatus = itcCalculation.status;

  if (
    topLevelStatus === "eligible" &&
    itcStatus === "ineligible"
  ) {
    issues.push(
      "Compliance result is contradictory: top-level status is eligible but ITC status is ineligible.",
    );
  }

  // Documentation inconsistency
  const documentationStatus =
    documentation.status;

  if (
    topLevelStatus === "eligible" &&
    documentationStatus === "ineligible"
  ) {
    issues.push(
      "Compliance result is contradictory: top-level status is eligible but documentation is ineligible.",
    );
  }

  if (issues.length === 0) {
    checks.push(
      "No contradictory compliance statuses were detected.",
    );
  }

  return {
    status: issues.length === 0 ? "passed" : "failed",
    checks,
    issues,
  };
}
