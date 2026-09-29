import type {
  DocumentationResult,
  GSTHSTValidationResult,
  ITCCalculationResult,
  MealsEligibilityResult,
} from "@/domain/cra/types";

import type {
  ExpenseToolResult,
  ReceiptToolResult,
  GIFICodeToolResult,
} from "@/application/tools/tool-types";

export type ProcessingStage =
  | "idle"
  | "reading"
  | "validating"
  | "categorizing"
  | "calculating"
  | "mapping"
  | "review"
  | "complete"
  | "error";

export interface ProcessingStatus {
  stage: ProcessingStage;
  message?: string;
  error?: string;
}

export interface CurrentAnalysis {
  receipt: ReceiptToolResult | null;
  expense: ExpenseToolResult | null;
  documentation: DocumentationResult | null;
  gstHstValidation: GSTHSTValidationResult | null;
  itcCalculation: ITCCalculationResult | null;
  mealsEligibility: MealsEligibilityResult | null;
  gifi: GIFICodeToolResult | null;
  complianceStatus: string | null;
  explanation: string | null;
}

export interface ToolExecutionState {
  toolName: string;
  status: "pending" | "running" | "success" | "failed";
  input?: unknown;
  output?: unknown;
  error?: string;
}

export interface PendingApproval {
  approvalId: string;
  expenseId: string;
  receiptId: string;
  reason: string;
  status: "pending";
}

export interface AppState {
  selectedReceiptId: string | null;

  receipts: ReceiptToolResult[];

  processingStatus: ProcessingStatus;

  currentAnalysis: CurrentAnalysis | null;

  toolExecution: ToolExecutionState | null;

  pendingApproval: PendingApproval | null;
}