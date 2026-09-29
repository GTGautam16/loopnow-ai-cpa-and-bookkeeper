export interface AgentRecoveryDecision {
  shouldRetry: boolean;
  reason: string;
}

export function decideAgentRecovery(input: {
  verificationStatus: "passed" | "failed";
  retryCount: number;
  maxRetries?: number;
}): AgentRecoveryDecision {
  const maxRetries = input.maxRetries ?? 1;

  if (input.verificationStatus === "passed") {
    return {
      shouldRetry: false,
      reason: "Agent result verification passed.",
    };
  }

  if (input.retryCount >= maxRetries) {
    return {
      shouldRetry: false,
      reason: "Maximum agent recovery attempts reached.",
    };
  }

  return {
    shouldRetry: true,
    reason: "Agent result verification failed and recovery is allowed.",
  };
}