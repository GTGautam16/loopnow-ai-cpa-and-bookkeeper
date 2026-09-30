"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { initialExecutions, initialReceipts } from "./mock-data";
import { LoopnowContext } from "./context";
import type { Receipt, ToolExecution } from "./types";

interface ApiReceipt {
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

function apiReceiptToReceipt(receipt: ApiReceipt): Receipt {
  const subtotal = Number(receipt.subtotal ?? 0);
  const gst = Number(receipt.gstAmount ?? 0);
  const pst = Number(receipt.pstAmount ?? 0);
  const total = Number(receipt.totalAmount ?? 0);

  const status: Receipt["status"] =
    receipt.status === "pending"
      ? "pending"
      : receipt.status === "processing"
        ? "processing"
        : receipt.status === "review"
          ? "review"
          : receipt.status === "failed"
            ? "error"
            : "processed";

  return {
    id: receipt.id,
    receiptNumber: receipt.receiptNumber,
    vendor: receipt.vendorName ?? "Unknown vendor",
    description: "Business expense",
    date: receipt.receiptDate
      ? new Date(receipt.receiptDate).toLocaleDateString("en-CA")
      : "Unknown date",
    subtotal,
    tax: gst + pst,
    total,
    category: "Unknown",
    gifi: {
      code: "—",
      label: "Unmapped",
    },
    status,
    kind: "expense",
    gstNumber: receipt.gstHstNumber ?? undefined,
    commercialUse: 100,
    receiptAvailable: true,
  };
}

interface AgentResult {
  text: string;
  toolResults: unknown[];
}

interface ExpenseResult {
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

interface GifiResult {
  code: string;
  description: string;
  category: string;
}

interface ComplianceResult {
  status: string;
  explanation: string;
  documentation: {
    status: string;
    explanation: string;
  };
  gstHstValidation: {
    status: string;
    explanation: string;
  };
  itcCalculation: {
    eligibleITC: string;
    explanation: string;
  };
  mealsEligibility?: {
    eligible: boolean;
    eligibilityPercentage: string;
    explanation: string;
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function findExpenseResult(
  toolResults: unknown[],
): ExpenseResult | undefined {
  const result = toolResults.find(
    (toolResult): toolResult is ExpenseResult =>
      isObject(toolResult) &&
      typeof toolResult.receiptId === "string" &&
      typeof toolResult.description === "string" &&
      "eligibleItcAmount" in toolResult,
  );

  return result;
}

function findGifiResult(
  toolResults: unknown[],
): GifiResult | undefined {
  const result = toolResults.find(
    (toolResult): toolResult is GifiResult =>
      isObject(toolResult) &&
      typeof toolResult.code === "string" &&
      typeof toolResult.description === "string" &&
      typeof toolResult.category === "string",
  );

  return result;
}

function findComplianceResult(
  toolResults: unknown[],
): ComplianceResult | undefined {
  const result = toolResults.find(
    (toolResult): toolResult is ComplianceResult =>
      isObject(toolResult) &&
      typeof toolResult.status === "string" &&
      typeof toolResult.explanation === "string" &&
      "documentation" in toolResult &&
      "gstHstValidation" in toolResult &&
      "itcCalculation" in toolResult,
  );

  return result;
}

function documentationStatus(status: string) {
  if (status === "eligible") {
    return "Sufficient" as const;
  }

  if (
    status === "partial" ||
    status === "review" ||
    status === "ineligible"
  ) {
    return "Review Required" as const;
  }

  return "Review Required" as const;
}

function gstStatus(status: string) {
  if (status === "missing") {
    return "Missing registration number" as const;
  }

  if (
    status === "valid_format"
  ) {
    return "Validated" as const;
  }

  return "Security hold" as const;
}

function buildReceiptFromAgentResult(
  receipt: Receipt,
  result: AgentResult,
): Receipt {
  const expense = findExpenseResult(result.toolResults);
  const gifi = findGifiResult(result.toolResults);
  const compliance = findComplianceResult(result.toolResults);

  const eligibleItc = Number(
    compliance?.itcCalculation.eligibleITC ??
      expense?.eligibleItcAmount ??
      0,
  );

  const analysis = compliance
    ? {
        documentation: documentationStatus(
          compliance.documentation.status,
        ),
        gstStatus: gstStatus(
          compliance.gstHstValidation.status,
        ),
        eligibleItc,
        confidence: expense?.classificationConfidence
          ? Number(expense.classificationConfidence)
          : 0,
        reason:
          expense?.classificationReason ??
          compliance.explanation,
        source: `CRA rules · ${expense?.gifiCode ?? "compliance evaluation"}`,
        reviewRequired:
          compliance.status === "review" ||
          compliance.status === "partial" ||
          compliance.status === "ineligible",
      }
    : undefined;

  const category =
    gifi?.category ??
    expense?.gifiDescription ??
    receipt.category;

  const gifiCode =
    gifi?.code ??
    expense?.gifiCode ??
    receipt.gifi.code;

  const gifiLabel =
    gifi?.description ??
    expense?.gifiDescription ??
    receipt.gifi.label;

  return {
    ...receipt,
    description:
      expense?.description ??
      receipt.description,
    category,
    gifi: {
      code: gifiCode,
      label: gifiLabel,
    },
    status: analysis?.reviewRequired
      ? "review"
      : "processed",
    lastProcessed: "Just now",
    approval: "pending",
    analysis,
  };
}

export function LoopnowProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [receipts, setReceipts] =
    useState<Receipt[]>(initialReceipts);

  const [selectedReceiptId, setSelectedReceiptId] =
    useState("receipt_003");

  const [executions, setExecutions] =
    useState<ToolExecution[]>(initialExecutions);

  const [processing, setProcessing] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadReceipts() {
      try {
        const response = await fetch("/api/receipts");

        if (!response.ok) {
          throw new Error("Failed to load receipts.");
        }

        const data: ApiReceipt[] = await response.json();

        if (cancelled) return;

        const loadedReceipts = data.map(apiReceiptToReceipt);

        setReceipts(loadedReceipts);

        if (loadedReceipts.length > 0) {
          setSelectedReceiptId((currentId) => {
            const exists = loadedReceipts.some(
              (receipt) => receipt.id === currentId,
            );

            return exists
              ? currentId
              : loadedReceipts[0].id;
          });
        }
      } catch (error) {
        console.error(
          "Failed to load receipts:",
          error,
        );
      }
    }

    loadReceipts();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedReceipt =
    receipts.find(
      (receipt) => receipt.id === selectedReceiptId,
    ) ?? receipts[0];

  const startProcessing = useCallback(async () => {
    if (processing || !selectedReceiptId) return;

    setProcessing(true);

    setReceipts((current) =>
      current.map((receipt) => {
        if (receipt.id !== selectedReceiptId) {
          return receipt;
        }

        const { analysis: _analysis, ...withoutAnalysis } =
          receipt;

        return {
          ...withoutAnalysis,
          status: "processing",
        };
      }),
    );

    setExecutions(
      initialExecutions.map((step) => ({
        ...step,
        status: "pending",
      })),
    );

    try {
      setExecutions((current) =>
        current.map((step, index) => ({
          ...step,
          status:
            index === 0 ? "active" : "pending",
          timestamp:
            index === 0
              ? new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : step.timestamp,
        })),
      );

      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiptId: selectedReceiptId,
        }),
      });

      const result: AgentResult = await response.json();

      if (!response.ok) {
        throw new Error(
          "text" in result && typeof result.text === "string"
            ? result.text
            : "Agent execution failed.",
        );
      }

      setExecutions((current) =>
        current.map((step) => ({
          ...step,
          status: "completed",
          timestamp: new Date().toLocaleTimeString(
            [],
            {
              hour: "2-digit",
              minute: "2-digit",
            },
          ),
        })),
      );

      setReceipts((current) =>
        current.map((receipt) =>
          receipt.id === selectedReceiptId
            ? buildReceiptFromAgentResult(
                receipt,
                result,
              )
            : receipt,
        ),
      );
    } catch (error) {
      console.error(
        "Agent processing failed:",
        error,
      );

      setExecutions((current) =>
        current.map((step, index) => ({
          ...step,
          status:
            index === 0 ? "error" : "pending",
          timestamp:
            index === 0
              ? new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : step.timestamp,
        })),
      );

      setReceipts((current) =>
        current.map((receipt) =>
          receipt.id === selectedReceiptId
            ? {
                ...receipt,
                status: "error",
                flagged:
                  error instanceof Error
                    ? error.message
                    : "Agent processing failed.",
              }
            : receipt,
        ),
      );
    } finally {
      setProcessing(false);
    }
  }, [processing, selectedReceiptId]);

  const decideReceipt = useCallback(
  async (
    decision: "approved" | "edited" | "rejected",
  ) => {
    if (!selectedReceiptId) return;

    // "edited" is not a database approval state yet.
    // For now, route it to the review UI without approving/rejecting.
    if (decision === "edited") {
      setDetailsOpen(true);
      return;
    }

    try {
      setProcessing(true);

      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiptId: selectedReceiptId,
          decision,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to process review.");
      }

      setReceipts((current) =>
        current.map((receipt) =>
          receipt.id === selectedReceiptId
            ? {
                ...receipt,
                approval: decision,
                status:
                  decision === "approved"
                    ? "processed"
                    : "error",
              }
            : receipt,
        ),
      );
    } catch (error) {
      console.error("Human review failed:", error);
    } finally {
      setProcessing(false);
    }
  },
  [selectedReceiptId, setDetailsOpen],
);

  const value = useMemo(
    () => ({
      receipts,
      selectedReceiptId,
      selectedReceipt,
      executions,
      processing,
      detailsOpen,
      setSelectedReceiptId,
      startProcessing,
      setDetailsOpen,
      decideReceipt,
    }),
    [
      receipts,
      selectedReceiptId,
      selectedReceipt,
      executions,
      processing,
      detailsOpen,
      startProcessing,
      decideReceipt,
    ],
  );

  if (!selectedReceipt) {
    return null;
  }

  return (
    <LoopnowContext.Provider value={value}>
      {children}
    </LoopnowContext.Provider>
  );
}