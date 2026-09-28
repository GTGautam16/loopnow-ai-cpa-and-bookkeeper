import {
  calculateITC,
  determineMealsITCEligibility,
  findGIFIByExpenseType,
  validateCRADocumentation,
  validateGSTHSTNumber,
} from "@/domain/cra";

export interface EvaluateExpenseInput {
  amount: string;
  gstAmount?: string | null;

  vendorName?: string | null;
  receiptDate?: string | null;
  receiptNumber?: string | null;
  subtotal?: string | null;
  gstHstNumber?: string | null;

  receiptEvidence: boolean;

  expenseType: string;

  entityType?: "business" | "charity" | "public_institution";
  isLongHaulTruckDriver?: boolean;
}

export interface EvaluateExpenseResult {
  status: "eligible" | "partial" | "ineligible" | "review";

  documentation: ReturnType<typeof validateCRADocumentation>;
  gstHst: ReturnType<typeof validateGSTHSTNumber>;
  meals: ReturnType<typeof determineMealsITCEligibility>;
  itc: ReturnType<typeof calculateITC>;

  gifi: {
    code: string | null;
    description: string | null;
    matched: boolean;
  };

  reviewReasons: string[];
  ruleVersion: string;
}

export function evaluateExpense(
  input: EvaluateExpenseInput,
): EvaluateExpenseResult {
  const amount = Number(input.amount);
  const gstAmount = input.gstAmount
    ? Number(input.gstAmount)
    : 0;

  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Expense amount must be a finite non-negative number.");
  }

  if (!Number.isFinite(gstAmount) || gstAmount < 0) {
    throw new Error("GST amount must be a finite non-negative number.");
  }

  const documentation = validateCRADocumentation({
    totalAmount: amount,
    vendorName: input.vendorName,
    receiptDate: input.receiptDate,
    receiptNumber: input.receiptNumber,
    subtotal: input.subtotal
      ? Number(input.subtotal)
      : null,
    taxAmount: input.gstAmount
      ? Number(input.gstAmount)
      : null,
    gstHstNumber: input.gstHstNumber,
    receiptEvidence: input.receiptEvidence,
  });

  const gstHst = validateGSTHSTNumber(input.gstHstNumber);

  const meals = determineMealsITCEligibility({
    entityType: input.entityType ?? "business",
    isLongHaulTruckDriver:
      input.isLongHaulTruckDriver ?? false,
  });

  const gifiMatches = findGIFIByExpenseType(input.expenseType);
  const gifi = gifiMatches[0] ?? null;

  const eligibilityPercentage =
    input.expenseType.trim().toLowerCase() === "meals" ||
    input.expenseType.trim().toLowerCase() ===
      "meals and entertainment"
      ? meals.eligibilityPercentage
      : "100.00";

  const itc = calculateITC(
    gstAmount.toFixed(2),
    eligibilityPercentage,
  );

  const reviewReasons: string[] = [];

  if (documentation.status === "review") {
    reviewReasons.push(
      "Required CRA documentation is incomplete.",
    );
  }

  if (
  gstHst.status === "invalid_format" ||
  gstHst.status === "malformed"
) {
  reviewReasons.push(
    "GST/HST registration information requires review.",
  );
}

  if (!gifi) {
    reviewReasons.push(
      "No deterministic GIFI mapping was found for this expense type.",
    );
  }

  if (itc.status === "review") {
    reviewReasons.push(
      "ITC calculation requires review.",
    );
  }

  const status =
    reviewReasons.length > 0
      ? "review"
      : itc.status;

  return {
    status,
    documentation,
    gstHst,
    meals,
    itc,
    gifi: {
      code: gifi?.code ?? null,
      description: gifi?.description ?? null,
      matched: gifi !== null,
    },
    reviewReasons,
    ruleVersion: "2026.09.1",
  };
}