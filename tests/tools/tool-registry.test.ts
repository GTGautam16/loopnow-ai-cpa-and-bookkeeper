import { describe, expect, it } from "vitest";

import {
  TOOL_REGISTRY,
  type RegisteredToolName,
} from "@/application/tools/tool-registry";

describe("TOOL_REGISTRY", () => {
  it("contains all Phase 6 tools", () => {
    const expectedTools: RegisteredToolName[] = [
      "get_receipt",
      "get_expense",
      "lookup_gifi_code",
      "validate_documentation",
      "validate_gst_hst",
      "calculate_itc",
      "evaluate_meals",
      "evaluate_expense_compliance",
      "request_expense_review",
    ];

    for (const toolName of expectedTools) {
      expect(TOOL_REGISTRY[toolName]).toBeDefined();
      expect(typeof TOOL_REGISTRY[toolName].execute).toBe(
        "function",
      );
    }
  });

  it("marks read tools as non-mutating", () => {
    expect(TOOL_REGISTRY.get_receipt.mutatesData).toBe(false);
    expect(TOOL_REGISTRY.get_expense.mutatesData).toBe(false);
    expect(TOOL_REGISTRY.lookup_gifi_code.mutatesData).toBe(false);
  });

  it("marks deterministic CRA tools correctly", () => {
    expect(
      TOOL_REGISTRY.validate_documentation.riskLevel,
    ).toBe("deterministic");

    expect(
      TOOL_REGISTRY.validate_gst_hst.riskLevel,
    ).toBe("deterministic");

    expect(
      TOOL_REGISTRY.calculate_itc.riskLevel,
    ).toBe("deterministic");

    expect(
      TOOL_REGISTRY.evaluate_meals.riskLevel,
    ).toBe("deterministic");
  });

  it("marks mutation tools correctly", () => {
    expect(
      TOOL_REGISTRY.evaluate_expense_compliance.mutatesData,
    ).toBe(true);

    expect(
      TOOL_REGISTRY.request_expense_review.mutatesData,
    ).toBe(true);
  });

  it("requires approval for review requests", () => {
    expect(
      TOOL_REGISTRY.request_expense_review.requiresApproval,
    ).toBe(true);
  });
});