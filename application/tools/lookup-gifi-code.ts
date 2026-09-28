import { or, ilike, eq } from "drizzle-orm";

import { db } from "@/db/client";
import { gifiCodes } from "@/db/schema";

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

  const search = `%${parsedInput.query.trim()}%`;

  const rows = await db
    .select({
      code: gifiCodes.code,
      description: gifiCodes.description,
      category: gifiCodes.category,
      active: gifiCodes.active,
    })
    .from(gifiCodes)
    .where(
      or(
        ilike(gifiCodes.code, search),
        ilike(gifiCodes.description, search),
        ilike(gifiCodes.category, search),
      ),
    )
    .limit(10);

  const result = {
    matches: rows,
  };

  return lookupGifiCodeOutputSchema.parse(result);
}