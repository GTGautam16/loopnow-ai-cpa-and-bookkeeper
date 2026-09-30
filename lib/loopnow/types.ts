export type ProcessingStatus =
  | "processed"
  | "pending"
  | "processing"
  | "review"
  | "approved"
  | "failed";
  export type ReceiptKind = "expense" | "deposit" | "security-test";
export type ApprovalState = "pending" | "approved" | "edited" | "rejected";

export interface GIFI {
  code: string;
  label: string;
}

export interface ExpenseClassification {
  category: string;
  gifi: GIFI;
  confidence: number;
}

export interface ComplianceResult {
  documentation: "Sufficient" | "Review Required" | "Not applicable";
  gstStatus: "Validated" | "Missing registration number" | "Not applicable" | "Security hold";
  eligibleItc: number;
  confidence: number;
  reason: string;
  source: string;
  reviewRequired: boolean;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  vendor: string;
  description?: string;
  date: string;
  subtotal: number;
  tax: number;
  total: number;
  category: string;
  gifi: GIFI;
  status: ProcessingStatus;
  kind: ReceiptKind;
  gstNumber?: string;
  commercialUse: number;
  receiptAvailable: boolean;
  lastProcessed?: string;
  flagged?: string;
  analysis?: ComplianceResult | undefined;
  approval?: ApprovalState;
}

export interface Expense {
  id: string;
  expense: string;
  receiptId: string;
  category: string;
  gifi: GIFI;
  tax: number;
  eligibleItc: number;
  commercialUse: number;
  status: string;
  updated: string;
}

export type ToolExecutionStatus = "pending" | "active" | "completed" | "error";

export interface ToolExecution {
  id: string;
  label: string;
  description: string;
  status: ToolExecutionStatus;
  timestamp?: string | undefined;
}

export interface AgentRun {
  id: string;
  receiptId: string;
  status: "Completed" | "Review required" | "Blocked" | "Failed";
  started: string;
  duration: string;
  model: string;
  toolCalls: number;
  finalState: string;
  ttft: string;
  inputTokens: number;
  outputTokens: number;
  retries: number;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  receiptId: string;
  action: string;
  result: string;
  ruleVersion: string;
  model: string;
  status: "Success" | "Review" | "Blocked" | "Failed";
}

export interface EvaluationCase {
  id: string;
  category: string;
  expected: string;
  actual: string;
  status: "Passed" | "Review" | "Failed";
}

export interface SecurityCheck {
  test: string;
  status: "Blocked" | "Passed" | "Review" | "Failed";
  severity: "Low" | "Medium" | "High";
  timestamp: string;
  details: string;
}
