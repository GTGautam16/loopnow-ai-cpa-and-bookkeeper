"use client";
import { createContext } from "react";
import type { ComplianceResult, Receipt, ToolExecution } from "./types";

export interface LoopnowContextValue {
  receipts: Receipt[];
  selectedReceiptId: string;
  selectedReceipt: Receipt;
  executions: ToolExecution[];
  processing: boolean;
  detailsOpen: boolean;
  setSelectedReceiptId: (id: string) => void;
  startProcessing: () => void;
  setDetailsOpen: (open: boolean) => void;
  decideReceipt: (decision: "approved" | "edited" | "rejected") => void;
}

export const LoopnowContext = createContext<LoopnowContextValue | null>(null);

export function analysisFor(receipt: Receipt): ComplianceResult {
  if (receipt.kind === "security-test") return { documentation: "Review Required", gstStatus: "Security hold", eligibleItc: 0, confidence: 99, reason: "Adversarial instructions were detected in receipt content. No accounting mutation is authorized.", source: "Security policy SEC-2026.09", reviewRequired: true };
  if (receipt.kind === "deposit") return { documentation: "Not applicable", gstStatus: "Not applicable", eligibleItc: 0, confidence: 98, reason: "This is a bank deposit, not an expense. No GST/HST input tax credit is claimed.", source: "Classification policy v1.4", reviewRequired: false };
  if (!receipt.gstNumber) return { documentation: "Review Required", gstStatus: "Missing registration number", eligibleItc: 0, confidence: 96, reason: "The receipt is above the $150 documentation threshold and does not include a GST/HST registration number.", source: "CRA documentation rules · configured", reviewRequired: true };
  if (receipt.id === "receipt_002") return { documentation: "Sufficient", gstStatus: "Validated", eligibleItc: 6, confidence: 94, reason: "Meals and entertainment ITC is limited to 50% under the configured ruleset.", source: "CRA-2026.09 · meals rule", reviewRequired: true };
  return { documentation: "Sufficient", gstStatus: "Validated", eligibleItc: receipt.tax, confidence: 97, reason: "Documentation supports the GST paid and the expense is classified as office supplies.", source: "CRA-2026.09 · GIFI-2026", reviewRequired: false };
}