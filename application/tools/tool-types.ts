import type {
  DocumentationResult,
  GSTHSTValidationResult,
  GIFICode,
  ITCCalculationResult,
  MealsEligibilityResult,
  ComplianceStatus,
} from "@/domain/cra/types";

export const TOOL_NAMES = [
  "get_receipt",
  "get_expense",
  "lookup_gifi_code",
  "validate_documentation",
  "validate_gst_hst",
  "calculate_itc",
  "evaluate_meals",
  "evaluate_expense_compliance",
] as const;

export type ToolName = (typeof TOOL_NAMES)[number];

export type ToolRiskLevel = "read" | "deterministic" | "approval_required";

export interface ToolMetadata {
  name: ToolName;
  description: string;
  riskLevel: ToolRiskLevel;
  requiresApproval: boolean;
  mutatesData: boolean;
}

export interface ReceiptToolResult {
  id: string;
  receiptNumber: string;
  vendorName: string | null;
  gstHstNumber: string | null;
  receiptDate: string | null;
  currency: string;
  subtotal: string | null;
  gstAmount: string | null;
  pstAmount: string | null;
  totalAmount: string | null;
  status: string;
}

export interface ExpenseToolResult {
  id: string;
  receiptId: string;
  description: string;
  amount: string;
  currency: string;
  gifiCode: string | null;
  gifiDescription: string | null;
  gstAmount: string | null;
  eligibleItcAmount: string | null;
  classificationConfidence: string | null;
  classificationReason: string | null;
}

export interface GIFICodeToolResult extends GIFICode {}

export interface ExpenseComplianceToolResult {
  status: ComplianceStatus;
  reasonCode: string;
  explanation: string;
  ruleVersion: string;

  documentation: DocumentationResult;
  gstHstValidation: GSTHSTValidationResult;
  itcCalculation: ITCCalculationResult;
  mealsEligibility?: MealsEligibilityResult;
}

export interface ToolContext {
  agentRunId: string;
  receiptId?: string;
  userId?: string;
}

export type RequestExpenseReviewInput = {
  expenseId: string;
  reason: string;
  requestedBy?: string;
};

export type RequestExpenseReviewResult = {
  approvalId: string;
  expenseId: string;
  receiptId: string;
  status: "pending";
  reason: string;
  requestedBy: string | null;
};