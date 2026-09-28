import {
  validateGSTHSTInputSchema,
  validateGSTHSTOutputSchema,
} from "./tool-contracts";

import { validateGSTHSTNumber } from "@/domain/cra/gst-hst-rules";

export async function validateGSTHST(
  input: unknown,
) {
  const parsedInput =
    validateGSTHSTInputSchema.parse(input);

  const result = validateGSTHSTNumber(
    parsedInput.gstHstNumber,
  );

  return validateGSTHSTOutputSchema.parse(result);
}