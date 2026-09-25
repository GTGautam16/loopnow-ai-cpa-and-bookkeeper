"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { initialExecutions, initialReceipts } from "./mock-data";
import { LoopnowContext, analysisFor } from "./context";
import type { Receipt, ToolExecution } from "./types";

function processedReceipt(receipt: Receipt): Receipt {
  const analysis = analysisFor(receipt);

  const classification =
    receipt.kind === "deposit"
      ? {
          category: "Cash / Deposit",
          gifi: { code: "1060", label: "Cash" },
        }
      : receipt.id === "receipt_002"
        ? {
            category: "Meals & Entertainment",
            gifi: { code: "8523", label: "Meals and entertainment" },
          }
        : receipt.id === "receipt_001"
          ? {
              category: "Office Expenses / Supplies",
              gifi: { code: "8810", label: "Office stationery" },
            }
          : {
              category: receipt.category,
              gifi: receipt.gifi,
            };

  return {
    ...receipt,
    ...classification,
    analysis,
    status: analysis.reviewRequired ? "review" : "processed",
    lastProcessed: "Just now",
    approval: "pending",
  };
}

export function LoopnowProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [receipts, setReceipts] = useState<Receipt[]>(initialReceipts);
  const [selectedReceiptId, setSelectedReceiptId] = useState("receipt_003");
  const [executions, setExecutions] =
    useState<ToolExecution[]>(initialExecutions);
  const [processing, setProcessing] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const selectedReceipt =
    receipts.find((receipt) => receipt.id === selectedReceiptId) ??
    receipts[0] ??
    null;

  const startProcessing = useCallback(() => {
    if (processing) return;

    setProcessing(true);

    setReceipts((current) =>
      current.map((receipt) => {
        if (receipt.id !== selectedReceiptId) return receipt;

        const { analysis: _analysis, ...withoutAnalysis } = receipt;

        return {
          ...withoutAnalysis,
          status: "processing",
        };
      }),
    );

    setExecutions(
      initialExecutions.map((step) => ({
        ...step,
      })),
    );

    initialExecutions.forEach((_, index) => {
      window.setTimeout(() => {
        setExecutions((current) =>
          current.map((step, stepIndex) => ({
            ...step,
            status:
              stepIndex < index
                ? "completed"
                : stepIndex === index
                  ? "active"
                  : "pending",
            timestamp:
              stepIndex <= index
                ? new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : step.timestamp,
          })),
        );

        if (index === initialExecutions.length - 1) {
          window.setTimeout(() => {
            setReceipts((current) =>
              current.map((receipt) =>
                receipt.id === selectedReceiptId
                  ? processedReceipt(receipt)
                  : receipt,
              ),
            );

            setProcessing(false);
          }, 240);
        }
      }, index * 620);
    });
  }, [processing, selectedReceiptId]);

  const decideReceipt = useCallback(
    (decision: "approved" | "edited" | "rejected") => {
      setReceipts((current) =>
        current.map((receipt) =>
          receipt.id === selectedReceiptId
            ? {
                ...receipt,
                approval: decision,
                status: decision === "rejected" ? "error" : "processed",
              }
            : receipt,
        ),
      );
    },
    [selectedReceiptId],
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

  return (
    <LoopnowContext.Provider value={value}>
      {children}
    </LoopnowContext.Provider>
  );
}