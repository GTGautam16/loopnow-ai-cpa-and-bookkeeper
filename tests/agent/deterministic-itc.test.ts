import { describe, expect, it } from "vitest";
import { executeTool } from "@/application/tools/execute-tool";

describe("Deterministic ITC tool", () => {
  it("calculates ITC through the deterministic tool", async () => {
    const result = await executeTool("calculate_itc", {
      grossTax: "5.00",
      eligibilityPercentage: "50",
    });

    expect(result.eligibleITC).toBe("2.50");
    expect(result.status).toBe("partial");
    expect(result.ruleVersion).toBe("2026.09.1");
  });

  it("rejects malformed numeric input through deterministic validation", async () => {
    const result = await executeTool("calculate_itc", {
      grossTax: "5.00 CAD",
      eligibilityPercentage: "50%",
    });

    expect(result.reasonCode).toBe("INVALID_NUMERIC_INPUT");
    expect(result.status).toBe("review");
  });
});
