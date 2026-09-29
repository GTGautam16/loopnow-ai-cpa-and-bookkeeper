import { describe, expect, it } from "vitest";

import {
  decideAgentRecovery,
} from "@/application/agent/recover-agent-result";

describe("decideAgentRecovery", () => {
  it("does not retry when verification passes", () => {
    const result = decideAgentRecovery({
      verificationStatus: "passed",
      retryCount: 0,
    });

    expect(result.shouldRetry).toBe(false);
    expect(result.reason).toBe(
      "Agent result verification passed.",
    );
  });

  it("allows one recovery attempt after verification failure", () => {
    const result = decideAgentRecovery({
      verificationStatus: "failed",
      retryCount: 0,
    });

    expect(result.shouldRetry).toBe(true);
    expect(result.reason).toBe(
      "Agent result verification failed and recovery is allowed.",
    );
  });

  it("does not retry after the maximum recovery attempts", () => {
    const result = decideAgentRecovery({
      verificationStatus: "failed",
      retryCount: 1,
    });

    expect(result.shouldRetry).toBe(false);
    expect(result.reason).toBe(
      "Maximum agent recovery attempts reached.",
    );
  });

  it("respects a custom retry limit", () => {
    const result = decideAgentRecovery({
      verificationStatus: "failed",
      retryCount: 1,
      maxRetries: 2,
    });

    expect(result.shouldRetry).toBe(true);
  });
});