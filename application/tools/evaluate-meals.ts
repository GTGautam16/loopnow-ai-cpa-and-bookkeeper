import {
  evaluateMealsInputSchema,
  evaluateMealsOutputSchema,
} from "./tool-contracts";

import { determineMealsITCEligibility } from "@/domain/cra/meals-rules";

export async function evaluateMeals(input: unknown) {
  const parsedInput =
    evaluateMealsInputSchema.parse(input);

  const result = determineMealsITCEligibility({
    entityType: parsedInput.entityType,
    isLongHaulTruckDriver:
      parsedInput.isLongHaulTruckDriver,
  });

  return evaluateMealsOutputSchema.parse(result);
}