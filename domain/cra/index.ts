export { CRA_SOURCES } from "./sources";

export { CRA_RULESET_VERSION } from "./types";

export type {
  ComplianceSource,
  ComplianceStatus,
  DocumentationTier,
  DocumentationStatus,
  RuleResult,
  DocumentationResult,
  GSTHSTValidationResult,
  ITCCalculationResult,
  GIFICode,
  MealsEntityType,
  MealsEligibilityReason,
  MealsEligibilityResult,
} from "./types";

export {
  findGIFIByCode,
  findGIFIByExpenseType,
  getGIFICatalogue,
  isValidGIFICode,
} from "./gifi-rules";