import { describe, expect, it } from "vitest";
import {
  getToolPolicy,
  isDeterministicTool,
  requiresApproval,
  mutatesData,
} from "@/application/agent/tool-policy";

describe("Agent tool policies", () => {
  it("classifies read tools correctly", () => {
    expect(getToolPolicy("get_receipt")).toBe("read");
  });

  it("classifies deterministic tools correctly", () => {
    expect(getToolPolicy("calculate_itc")).toBe("deterministic");
    expect(isDeterministicTool("calculate_itc")).toBe(true);
  });

  it("classifies mutation tools correctly", () => {
    expect(
      getToolPolicy("evaluate_expense_compliance"),
    ).toBe("mutation");

    expect(
      mutatesData("evaluate_expense_compliance"),
    ).toBe(true);
  });

  it("classifies approval-required tools correctly", () => {
    expect(
      getToolPolicy("request_expense_review"),
    ).toBe("approval_required");

    expect(
      requiresApproval("request_expense_review"),
    ).toBe(true);
  });
});
