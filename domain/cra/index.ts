import type { ComplianceSource } from "./types";

export const CRA_SOURCES = {
  documentation: {
    id: "cra-documentation",
    authority: "CRA",
    title: "CRA documentation requirements for input tax credits",
    url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/rc4022/general-information-gst-hst-registrants.html",
    ruleVersion: "2026.09.1",
  },

  itc: {
    id: "cra-itc",
    authority: "CRA",
    title: "CRA input tax credits",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/input-tax-credits.html",
    ruleVersion: "2026.09.1",
  },

  gifi: {
    id: "cra-gifi",
    authority: "CRA",
    title: "CRA General Index of Financial Information",
    url: "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/rc4088/general-index-financial-information-gifi.html",
    ruleVersion: "2026.09.1",
  },
} satisfies Record<string, ComplianceSource>;

export { CRA_RULESET_VERSION } from "./types";

export type {
  ComplianceSource,
  ComplianceStatus,
  DocumentationTier,
  DocumentationStatus,
  GSTHSTNumberStatus,
  RuleResult,
  DocumentationResult,
  GSTHSTValidationResult,
  ITCCalculationResult,
  GIFICode,
} from "./types";