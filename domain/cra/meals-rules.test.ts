import { describe, expect, it } from "vitest";
import { determineMealsITCEligibility } from "./meals-rules";

describe("Meals and Entertainment Rules", () => {
  it("uses 50% for ordinary businesses", () => {
    const result = determineMealsITCEligibility({
      entityType: "business",
    });

    expect(result.eligible).toBe(true);
    expect(result.eligibilityPercentage).toBe("50.00");
    expect(result.reasonCode).toBe("STANDARD_MEALS_ENTERTAINMENT");
  });

  it("uses 100% for charities", () => {
    const result = determineMealsITCEligibility({
      entityType: "charity",
    });

    expect(result.eligible).toBe(true);
    expect(result.eligibilityPercentage).toBe("100.00");
    expect(result.reasonCode).toBe("CHARITY_OR_PUBLIC_INSTITUTION");
  });

  it("uses 100% for public institutions", () => {
    const result = determineMealsITCEligibility({
      entityType: "public_institution",
    });

    expect(result.eligible).toBe(true);
    expect(result.eligibilityPercentage).toBe("100.00");
    expect(result.reasonCode).toBe("CHARITY_OR_PUBLIC_INSTITUTION");
  });

  it("uses 80% for long-haul truck drivers", () => {
    const result = determineMealsITCEligibility({
      entityType: "business",
      isLongHaulTruckDriver: true,
    });

    expect(result.eligible).toBe(true);
    expect(result.eligibilityPercentage).toBe("80.00");
    expect(result.reasonCode).toBe("LONG_HAUL_TRUCK_DRIVER");
  });

  it("uses 50% when long-haul truck driver flag is false", () => {
    const result = determineMealsITCEligibility({
      entityType: "business",
      isLongHaulTruckDriver: false,
    });

    expect(result.eligibilityPercentage).toBe("50.00");
    expect(result.reasonCode).toBe("STANDARD_MEALS_ENTERTAINMENT");
  });

  it("prioritizes charity/public institution treatment", () => {
    const result = determineMealsITCEligibility({
      entityType: "charity",
      isLongHaulTruckDriver: true,
    });

    expect(result.eligibilityPercentage).toBe("100.00");
    expect(result.reasonCode).toBe("CHARITY_OR_PUBLIC_INSTITUTION");
  });

  it("returns the configured rule version", () => {
    const result = determineMealsITCEligibility({
      entityType: "business",
    });

    expect(result.ruleVersion).toBe("2026.09.1");
  });
});