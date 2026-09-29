import type { AppState } from "./app-state";
import type { AppStateManager } from "./app-state-manager";

import { getReceipt } from "@/application/tools/get-receipt";

export async function syncAppStateFromPersistence(
  appStateManager: AppStateManager,
): Promise<AppState> {
  const state = appStateManager.getState();

  if (!state.selectedReceiptId) {
    return state;
  }

  const receipt = await getReceipt({
    receiptId: state.selectedReceiptId,
  });

  return appStateManager.updateState(
    (currentState) => ({
      ...currentState,
      receipts: [
        receipt,
      ],
      currentAnalysis: {
        ...(currentState.currentAnalysis ?? {
          receipt: null,
          expense: null,
          documentation: null,
          gstHstValidation: null,
          itcCalculation: null,
          mealsEligibility: null,
          gifi: null,
          complianceStatus: null,
          explanation: null,
        }),
        receipt,
      },
    }),
  );
}