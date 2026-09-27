import type {
  DocumentationResult,
  DocumentationTier,
} from "./types";
import { CRA_SOURCES } from "./index";

export interface DocumentationInput {
  totalAmount: number;
  vendorName?: string | null;
  receiptDate?: string | null;
  receiptNumber?: string | null;
  subtotal?: number | null;
  taxAmount?: number | null;
  gstHstNumber?: string | null;
  description?: string | null;
}

interface DocumentationRequirement {
  key: string;
  label: string;
  required: boolean;
}

interface DocumentationTierDefinition {
  tier: DocumentationTier;
  minAmount: number;
  maxAmount: number | null;
  requirements: DocumentationRequirement[];
}

/**
 * Assessment-required documentation tiers.
 *
 * IMPORTANT:
 * The assessment specifies:
 *   Tier 1: < $30
 *   Tier 2: $30 to < $150
 *   Tier 3: >= $150
 *
 * These thresholds are kept explicit here so the assessment scenario
 * can be tested independently from any future/current CRA rule version.
 */
const ASSESSMENT_DOCUMENTATION_TIERS: DocumentationTierDefinition[] = [
  {
    tier: 1,
    minAmount: 0,
    maxAmount: 30,
    requirements: [
      {
        key: "receiptEvidence",
        label: "Evidence sufficient to determine the ITC amount",
        required: true,
      },
    ],
  },
  {
    tier: 2,
    minAmount: 30,
    maxAmount: 150,
    requirements: [
      {
        key: "vendorName",
        label: "Vendor or supplier name",
        required: true,
      },
      {
        key: "receiptDate",
        label: "Receipt date",
        required: true,
      },
      {
        key: "receiptNumber",
        label: "Receipt or invoice number",
        required: true,
      },
      {
        key: "subtotal",
        label: "Subtotal or amount before tax",
        required: true,
      },
      {
        key: "taxAmount",
        label: "GST/HST amount",
        required: true,
      },
      {
        key: "receiptEvidence",
        label: "Evidence sufficient to determine the ITC amount",
        required: true,
      },
    ],
  },
  {
    tier: 3,
    minAmount: 150,
    maxAmount: null,
    requirements: [
      {
        key: "vendorName",
        label: "Vendor or supplier name",
        required: true,
      },
      {
        key: "receiptDate",
        label: "Receipt date",
        required: true,
      },
      {
        key: "receiptNumber",
        label: "Receipt or invoice number",
        required: true,
      },
      {
        key: "subtotal",
        label: "Subtotal or amount before tax",
        required: true,
      },
      {
        key: "taxAmount",
        label: "GST/HST amount",
        required: true,
      },
      {
        key: "gstHstNumber",
        label: "GST/HST registration number where required",
        required: true,
      },
      {
        key: "receiptEvidence",
        label: "Complete documentary evidence supporting the ITC",
        required: true,
      },
    ],
  },
];

function getTier(totalAmount: number): DocumentationTier {
  if (totalAmount < 30) {
    return 1;
  }

  if (totalAmount < 150) {
    return 2;
  }

  return 3;
}

function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  return true;
}

function requirementSatisfied(
  requirement: DocumentationRequirement,
  input: DocumentationInput,
): boolean {
  if (requirement.key === "receiptEvidence") {
    return true;
  }

  return hasValue(input[requirement.key as keyof DocumentationInput]);
}

function getRequirements(
  tier: DocumentationTier,
): DocumentationRequirement[] {
  const definition = ASSESSMENT_DOCUMENTATION_TIERS.find(
    (item) => item.tier === tier,
  );

  if (!definition) {
    throw new Error(`Unsupported documentation tier: ${tier}`);
  }

  return definition.requirements;
}

export function determineDocumentationTier(
  totalAmount: number,
): DocumentationTier {
  if (!Number.isFinite(totalAmount) || totalAmount < 0) {
    throw new Error("totalAmount must be a finite non-negative number");
  }

  return getTier(totalAmount);
}

export function validateCRADocumentation(
  input: DocumentationInput,
): DocumentationResult {
  if (!Number.isFinite(input.totalAmount) || input.totalAmount < 0) {
    throw new Error("totalAmount must be a finite non-negative number");
  }

  const tier = getTier(input.totalAmount);
  const requirements = getRequirements(tier);

  const missingInformation = requirements
    .filter(
      (requirement) =>
        requirement.required && !requirementSatisfied(requirement, input),
    )
    .map((requirement) => requirement.label);

    const Status =
        missingInformation.length === 0
            ? "satisfied"
            : "insufficient";

    const status =
        missingInformation.length === 0
        ? "eligible"
        : "review";

  return {
    status,
    reasonCode:
      missingInformation.length === 0
        ? `DOCUMENTATION_TIER_${tier}_SATISFIED`
        : `DOCUMENTATION_TIER_${tier}_MISSING_INFORMATION`,
    explanation:
      missingInformation.length === 0
        ? `Required documentation checks for Tier ${tier} are satisfied.`
        : `Tier ${tier} documentation is incomplete. Missing: ${missingInformation.join(
            ", ",
          )}.`,
    ruleVersion: "2026.09.1",
    source: CRA_SOURCES.documentation,
    tier,
    requiredInformation: requirements.map(
      (requirement) => requirement.label,
    ),
    missingInformation,
  };
}