export interface AgentVerificationResult {
  status: "passed" | "failed";
  checks: string[];
  issues: string[];
}

export function verifyAgentResult(input: {
  text: string;
  toolCalls: unknown[];
  toolResults: unknown[];
}): AgentVerificationResult {
  const checks: string[] = [];
  const issues: string[] = [];

  // Check 1: final response exists
  if (input.text.trim().length > 0) {
    checks.push("Agent produced a final response.");
  } else {
    issues.push("Agent produced an empty final response.");
  }

  // Check 2: tool calls and results are structurally consistent
  if (input.toolCalls.length === 0) {
    checks.push("Agent completed without tool calls.");
  } else if (input.toolResults.length === 0) {
    issues.push(
      "Agent produced tool calls but no tool results.",
    );
  } else {
    checks.push(
      `Agent produced ${input.toolCalls.length} tool call(s) and ${input.toolResults.length} tool result(s).`,
    );
  }

  // Check 3: no undefined tool results
  const hasUndefinedResult = input.toolResults.some(
    (result) => result === undefined,
  );

  if (hasUndefinedResult) {
    issues.push("Agent produced an undefined tool result.");
  } else if (input.toolResults.length > 0) {
    checks.push("All recorded tool results contain values.");
  }

  return {
    status: issues.length === 0 ? "passed" : "failed",
    checks,
    issues,
  };
}