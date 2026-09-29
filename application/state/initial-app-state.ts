import type { AppState } from "./app-state";

export const initialAppState: AppState = {
  selectedReceiptId: null,

  receipts: [],

  processingStatus: {
    stage: "idle",
  },

  currentAnalysis: null,

  toolExecution: null,

  pendingApproval: null,
};
