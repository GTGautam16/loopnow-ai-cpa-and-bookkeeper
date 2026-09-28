import type {
  MealsEligibilityResult,
  MealsEntityType,
} from "./types";

const MEALS_RULE_VERSION = "2026.09.1";

export interface MealsEligibilityInput {
  entityType: MealsEntityType;
  isLongHaulTruckDriver?: boolean;
}

export function determineMealsITCEligibility(
  input: MealsEligibilityInput,
): MealsEligibilityResult {
  if (
    input.entityType === "charity" ||
    input.entityType === "public_institution"
  ) {
    return {
      eligible: true,
      eligibilityPercentage: "100.00",
      reasonCode: "CHARITY_OR_PUBLIC_INSTITUTION",
      explanation:
        "Eligible meals and entertainment expenses for charities and public institutions may qualify for a 100% ITC.",
      ruleVersion: MEALS_RULE_VERSION,
    };
  }

  if (input.isLongHaulTruckDriver === true) {
    return {
      eligible: true,
      eligibilityPercentage: "80.00",
      reasonCode: "LONG_HAUL_TRUCK_DRIVER",
      explanation:
        "Eligible meal and beverage expenses of long-haul truck drivers may qualify for an 80% ITC eligibility rate.",
      ruleVersion: MEALS_RULE_VERSION,
    };
  }

  return {
    eligible: true,
    eligibilityPercentage: "50.00",
    reasonCode: "STANDARD_MEALS_ENTERTAINMENT",
    explanation:
      "Reasonable meals and entertainment expenses generally have a 50% ITC eligibility rate.",
    ruleVersion: MEALS_RULE_VERSION,
  };
}