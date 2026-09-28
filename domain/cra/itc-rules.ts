import Decimal from "decimal.js";
import type { ITCCalculationResult } from "./types";

const ITC_RULE_VERSION = "2026.09.1";

function createResult(
  grossTax: Decimal,
  eligibilityPercentage: Decimal,
  eligibleITC: Decimal,
  reasonCode: string,
  status: ITCCalculationResult["status"],
  explanation: string,
): ITCCalculationResult {
  return {
    grossTax: grossTax.toFixed(2),
    eligibilityPercentage: eligibilityPercentage.toFixed(2),
    eligibleITC: eligibleITC.toFixed(2),
    reasonCode,
    status,
    explanation,
    ruleVersion: ITC_RULE_VERSION,
  };
}

export function calculateITC(
  grossTaxInput: string,
  eligibilityPercentageInput: string,
): ITCCalculationResult {
  let grossTax: Decimal;
  let eligibilityPercentage: Decimal;

  try {
    grossTax = new Decimal(grossTaxInput);
    eligibilityPercentage = new Decimal(eligibilityPercentageInput);
  } catch {
    return {
      grossTax: "0.00",
      eligibilityPercentage: "0.00",
      eligibleITC: "0.00",
      reasonCode: "INVALID_NUMERIC_INPUT",
      status: "review",
      explanation:
        "Gross tax and eligibility percentage must be valid numeric values.",
      ruleVersion: ITC_RULE_VERSION,
    };
  }

  if (!grossTax.isFinite() || !eligibilityPercentage.isFinite()) {
    return {
      grossTax: "0.00",
      eligibilityPercentage: "0.00",
      eligibleITC: "0.00",
      reasonCode: "NON_FINITE_INPUT",
      status: "review",
      explanation:
        "Gross tax and eligibility percentage must be finite numeric values.",
      ruleVersion: ITC_RULE_VERSION,
    };
  }

  if (grossTax.isNegative()) {
    return {
      grossTax: grossTax.toFixed(2),
      eligibilityPercentage: eligibilityPercentage.toFixed(2),
      eligibleITC: "0.00",
      reasonCode: "NEGATIVE_GROSS_TAX",
      status: "review",
      explanation: "Gross tax cannot be negative.",
      ruleVersion: ITC_RULE_VERSION,
    };
  }

  if (eligibilityPercentage.isNegative() || eligibilityPercentage.gt(100)) {
    return {
      grossTax: grossTax.toFixed(2),
      eligibilityPercentage: eligibilityPercentage.toFixed(2),
      eligibleITC: "0.00",
      reasonCode: "INVALID_ELIGIBILITY_PERCENTAGE",
      status: "review",
      explanation: "Eligibility percentage must be between 0 and 100.",
      ruleVersion: ITC_RULE_VERSION,
    };
  }

  const eligibleITC = grossTax
    .mul(eligibilityPercentage)
    .div(100)
    .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  if (eligibilityPercentage.eq(0)) {
    return createResult(
      grossTax,
      eligibilityPercentage,
      eligibleITC,
      "ITC_NOT_ELIGIBLE",
      "ineligible",
      "No input tax credit is eligible because the eligibility percentage is 0%.",
    );
  }

  if (eligibilityPercentage.eq(100)) {
    return createResult(
      grossTax,
      eligibilityPercentage,
      eligibleITC,
      "ITC_FULLY_ELIGIBLE",
      "eligible",
      "The full eligible input tax amount is available for the stated eligibility percentage.",
    );
  }

  return createResult(
    grossTax,
    eligibilityPercentage,
    eligibleITC,
    "ITC_PARTIALLY_ELIGIBLE",
    "partial",
    "A partial input tax credit is available based on the stated eligibility percentage.",
  );
}