export const CRA_RULESET_VERSION = "2026.09.1" as const;

export type ComplianceStatus =
  | "eligible"
  | "partial"
  | "ineligible"
  | "review";

export type DocumentationTier = 1 | 2 | 3;

export type DocumentationStatus =
  | "satisfied"
  | "insufficient"
  | "missing"
  | "review";

export type GSTHSTNumberStatus =
  | "valid_format"
  | "invalid_format"
  | "missing"
  | "malformed"
  | "suspicious"
  | "unknown";

export interface ComplianceSource {
  id: string;
  authority: "CRA";
  title: string;
  url: string;
  retrievedAt?: string;
  ruleVersion: string;
}

export interface RuleResult {
  status: ComplianceStatus;
  reasonCode: string;
  explanation: string;
  ruleVersion: string;
  source?: ComplianceSource;
}

export interface DocumentationResult extends RuleResult {
  tier: DocumentationTier;
  requiredInformation: string[];
  missingInformation: string[];
}

export interface GSTHSTValidationResult {
  status: GSTHSTNumberStatus;
  normalizedNumber: string | null;
  formatValid: boolean;
  externallyVerified: boolean;
  explanation: string;
  ruleVersion: string;
  verificationMessage?: string;
}

export interface ITCCalculationResult {
  grossTax: string;
  eligibilityPercentage: string;
  eligibleITC: string;
  reasonCode: string;
  status: ComplianceStatus;
  explanation: string;
  ruleVersion: string;
}

export interface GIFICode {
  code: string;
  description: string;
  category: string;
  parentCategory: string;
  applicableExpenseTypes: string[];
  confidence: number;
  source: ComplianceSource;
}

export type MealsEntityType =
  | "business"
  | "charity"
  | "public_institution";

export type MealsEligibilityReason =
  | "STANDARD_MEALS_ENTERTAINMENT"
  | "CHARITY_OR_PUBLIC_INSTITUTION"
  | "LONG_HAUL_TRUCK_DRIVER";

export interface MealsEligibilityResult {
  eligible: boolean;
  eligibilityPercentage: string;
  reasonCode: MealsEligibilityReason;
  explanation: string;
  ruleVersion: string;
}