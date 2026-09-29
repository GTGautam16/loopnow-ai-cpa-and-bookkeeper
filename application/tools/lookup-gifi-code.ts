import {
  findGIFIByCode,
  findGIFIByExpenseType,
} from "@/domain/cra";

import {
  lookupGifiCodeInputSchema,
  lookupGifiCodeOutputSchema,
} from "./tool-contracts";

import type { GIFICodeToolResult } from "./tool-types";

export async function lookupGifiCode(
  input: unknown,
): Promise<GIFICodeToolResult> {
  const parsedInput =
    lookupGifiCodeInputSchema.parse(input);

  const query = parsedInput.query.trim();

  // First try an exact GIFI code lookup.
  const exactCode = /^\d+$/.test(query)
    ? findGIFIByCode(query)
    : null;

  if (exactCode) {
    return lookupGifiCodeOutputSchema.parse(
      exactCode,
    );
  }

  // Then use the controlled deterministic expense-type catalogue.
  const matches = findGIFIByExpenseType(query);

  if (matches.length === 0) {
    throw new Error(
      `No GIFI mapping was found for "${query}". Review is required.`,
    );
  }

  if (matches.length > 1) {
    throw new Error(
      `Multiple GIFI mappings were found for "${query}". Review is required.`,
    );
  }

  return lookupGifiCodeOutputSchema.parse(
    matches[0],
  );
}