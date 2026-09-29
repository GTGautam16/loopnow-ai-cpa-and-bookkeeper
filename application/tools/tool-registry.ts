import { getReceipt } from "./get-receipt";
import { getExpense } from "./get-expense";
import { lookupGifiCode } from "./lookup-gifi-code";
import { validateDocumentation } from "./validate-documentation";
import { validateGSTHST } from "./validate-gst-hst";
import { calculateItc } from "./calculate-itc";
import { evaluateMeals } from "./evaluate-meals";
import { evaluateExpenseCompliance } from "./evaluate-expense-compliance";
import { requestExpenseReview } from "./request-expense-review";
import { getExpenseByReceipt } from "./get-expense-by-receipt";

export const TOOL_REGISTRY = {
  get_receipt: {
    name: "get_receipt",
    description: "Retrieve a receipt from the database.",
    riskLevel: "read",
    mutatesData: false,
    requiresApproval: false,
    execute: getReceipt,
  },

  get_expense: {
    name: "get_expense",
    description: "Retrieve an expense and its GIFI classification.",
    riskLevel: "read",
    mutatesData: false,
    requiresApproval: false,
    execute: getExpense,
  },

    get_expense_by_receipt: {
    name: "get_expense_by_receipt",
    description:
      "Retrieve expenses associated with a receipt.",
    riskLevel: "read",
    mutatesData: false,
    requiresApproval: false,
    execute: getExpenseByReceipt,
  },

  lookup_gifi_code: {
    name: "lookup_gifi_code",
    description: "Search the persisted GIFI catalogue.",
    riskLevel: "read",
    mutatesData: false,
    requiresApproval: false,
    execute: lookupGifiCode,
  },

  validate_documentation: {
    name: "validate_documentation",
    description: "Validate receipt documentation completeness.",
    riskLevel: "deterministic",
    mutatesData: false,
    requiresApproval: false,
    execute: validateDocumentation,
  },

  validate_gst_hst: {
    name: "validate_gst_hst",
    description: "Validate the structure of a GST/HST registration number.",
    riskLevel: "deterministic",
    mutatesData: false,
    requiresApproval: false,
    execute: validateGSTHST,
  },

  calculate_itc: {
    name: "calculate_itc",
    description: "Calculate the eligible input tax credit.",
    riskLevel: "deterministic",
    mutatesData: false,
    requiresApproval: false,
    execute: calculateItc,
  },

  evaluate_meals: {
    name: "evaluate_meals",
    description: "Evaluate CRA meals and entertainment ITC eligibility.",
    riskLevel: "deterministic",
    mutatesData: false,
    requiresApproval: false,
    execute: evaluateMeals,
  },

  evaluate_expense_compliance: {
    name: "evaluate_expense_compliance",
    description: "Evaluate and persist CRA expense compliance results.",
    riskLevel: "deterministic",
    mutatesData: true,
    requiresApproval: false,
    execute: evaluateExpenseCompliance,
  },

  request_expense_review: {
    name: "request_expense_review",
    description: "Create a pending human review request for an expense.",
    riskLevel: "approval_required",
    mutatesData: true,
    requiresApproval: true,
    execute: requestExpenseReview,
  },
} as const;

export type RegisteredToolName = keyof typeof TOOL_REGISTRY;