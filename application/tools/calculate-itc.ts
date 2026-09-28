import {
  calculateITCInputSchema,
  calculateITCOutputSchema,
} from "./tool-contracts";

import { calculateITC } from "@/domain/cra/itc-rules";

export async function calculateItc(input: unknown) {
  const parsedInput =
    calculateITCInputSchema.parse(input);

  const result = calculateITC(
    parsedInput.grossTax,
    parsedInput.eligibilityPercentage,
  );

  return calculateITCOutputSchema.parse(result);
}
