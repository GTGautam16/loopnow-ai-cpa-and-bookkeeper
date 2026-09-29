import { z } from "zod";

/**
 * Common UUID validation.
 */
const uuidSchema = z.uuid();

/**
 * get_receipt
 *
 * Reads a receipt from the application/database layer.
 */
export const getReceiptInputSchema = z.object({
  receiptId: uuidSchema,
});

export const getReceiptOutputSchema = z.object({
  id: uuidSchema,
  receiptNumber: z.string(),
  vendorName: z.string().nullable(),
  gstHstNumber: z.string().nullable(),
  receiptDate: z.string().nullable(),
  currency: z.string(),
  subtotal: z.string().nullable(),
  gstAmount: z.string().nullable(),
  pstAmount: z.string().nullable(),
  totalAmount: z.string().nullable(),
  status: z.string(),
});

/**
 * get_expense
 *
 * Reads an expense and its associated GIFI information.
 */
export const getExpenseInputSchema = z.object({
  expenseId: uuidSchema,
});

export const getExpenseOutputSchema = z.object({
  id: uuidSchema,
  receiptId: uuidSchema,
  description: z.string(),
  amount: z.string(),
  currency: z.string(),
  gifiCode: z.string().nullable(),
  gifiDescription: z.string().nullable(),
  gstAmount: z.string().nullable(),
  eligibleItcAmount: z.string().nullable(),
  classificationConfidence: z.string().nullable(),
  classificationReason: z.string().nullable(),
});

export const getExpenseByReceiptInputSchema = z.object({
  receiptId: uuidSchema,
});

export const getExpenseByReceiptOutputSchema = z.object({
  expenses: z.array(getExpenseOutputSchema),
});

/**
 * lookup_gifi_code
 */
export const lookupGifiCodeInputSchema = z.object({
  query: z.string().min(1),
});

export const lookupGifiCodeOutputSchema = z.object({
  code: z.string(),
  description: z.string(),
  category: z.string(),
  parentCategory: z.string(),
  applicableExpenseTypes: z.array(z.string()),
  source: z.object({
    id: z.string(),
    authority: z.literal("CRA"),
    title: z.string(),
    url: z.string(),
    retrievedAt: z.string().optional(),
    ruleVersion: z.string(),
  }),
});

/**
 * validate_documentation
 */
export const validateDocumentationInputSchema = z.object({
  receiptId: uuidSchema,
});

export const validateDocumentationOutputSchema = z.object({
  status: z.enum([
    "eligible",
    "partial",
    "ineligible",
    "review",
  ]),
  reasonCode: z.string(),
  explanation: z.string(),
  ruleVersion: z.string(),

  tier: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
  ]),

  requiredInformation: z.array(z.string()),
  missingInformation: z.array(z.string()),
});

/**
 * validate_gst_hst
 */
export const validateGSTHSTInputSchema = z.object({
  gstHstNumber: z.string().nullable(),
});

export const validateGSTHSTOutputSchema = z.object({
  status: z.enum([
    "valid_format",
    "invalid_format",
    "missing",
    "malformed",
    "suspicious",
    "unknown",
  ]),
  normalizedNumber: z.string().nullable(),
  formatValid: z.boolean(),
  externallyVerified: z.boolean(),
  explanation: z.string(),
  ruleVersion: z.string(),
  verificationMessage: z.string().optional(),
});

/**
 * calculate_itc
 */
export const calculateITCInputSchema = z.object({
  grossTax: z.string(),
  eligibilityPercentage: z.string(),
});

export const calculateITCOutputSchema = z.object({
  grossTax: z.string(),
  eligibilityPercentage: z.string(),
  eligibleITC: z.string(),
  reasonCode: z.string(),
  status: z.enum([
    "eligible",
    "partial",
    "ineligible",
    "review",
  ]),
  explanation: z.string(),
  ruleVersion: z.string(),
});

/**
 * evaluate_meals
 */
export const evaluateMealsInputSchema = z.object({
  entityType: z.enum([
    "business",
    "charity",
    "public_institution",
  ]),

  expenseType: z.string(),

  isLongHaulTruckDriver: z.boolean().optional(),
});

export const evaluateMealsOutputSchema = z.object({
  eligible: z.boolean(),
  eligibilityPercentage: z.string(),
  reasonCode: z.enum([
    "STANDARD_MEALS_ENTERTAINMENT",
    "CHARITY_OR_PUBLIC_INSTITUTION",
    "LONG_HAUL_TRUCK_DRIVER",
  ]),
  explanation: z.string(),
  ruleVersion: z.string(),
});

/**
 * Full expense compliance evaluation.
 */
export const evaluateExpenseComplianceInputSchema = z.object({
  expenseId: uuidSchema,
});

export const evaluateExpenseComplianceOutputSchema = z.object({
  status: z.enum([
    "eligible",
    "partial",
    "ineligible",
    "review",
  ]),

  reasonCode: z.string(),

  explanation: z.string(),

  ruleVersion: z.string(),

  documentation: validateDocumentationOutputSchema,

  gstHstValidation: validateGSTHSTOutputSchema,

  itcCalculation: calculateITCOutputSchema,

  mealsEligibility: evaluateMealsOutputSchema.optional(),
});

export const requestExpenseReviewInputSchema = z.object({
  expenseId: uuidSchema,
  reason: z.string().min(1),
  requestedBy: z.string().optional(),
});

export const requestExpenseReviewOutputSchema = z.object({
  approvalId: uuidSchema,
  expenseId: uuidSchema,
  receiptId: uuidSchema,
  status: z.literal("pending"),
  reason: z.string(),
  requestedBy: z.string().nullable(),
});