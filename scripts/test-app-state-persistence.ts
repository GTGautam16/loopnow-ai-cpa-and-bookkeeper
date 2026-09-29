import { getReceipt } from "@/application/tools/get-receipt";
import { AppStateManager } from "@/application/state/app-state-manager";
import { syncAppStateFromPersistence } from "@/application/state/sync-app-state";

async function main() {
  const receiptId =
    "7a4ac492-e0e0-44ee-9152-856a4a60b34f";

  const receipt = await getReceipt({
    receiptId,
  });

  console.log("Database receipt:");
  console.log(receipt);

  const appStateManager =
    new AppStateManager({
      selectedReceiptId: receiptId,
      receipts: [],
      processingStatus: {
        stage: "idle",
      },
      currentAnalysis: null,
      toolExecution: null,
      pendingApproval: null,
    });

  await syncAppStateFromPersistence(
    appStateManager,
  );

  const state =
    appStateManager.getState();

  console.log("\nShared AppState:");
  console.log({
    selectedReceiptId:
      state.selectedReceiptId,

    receiptsCount:
      state.receipts.length,

    currentAnalysisReceipt:
      state.currentAnalysis?.receipt,
  });

  if (
    state.selectedReceiptId !== receiptId
  ) {
    throw new Error(
      "selectedReceiptId was not preserved.",
    );
  }

  if (
    state.receipts.length !== 1
  ) {
    throw new Error(
      "Receipt was not synchronized into AppState.",
    );
  }

  if (
    state.currentAnalysis?.receipt?.id !==
    receiptId
  ) {
    throw new Error(
      "currentAnalysis.receipt was not synchronized.",
    );
  }

  console.log(
    "\n✅ Persistence → AppState synchronization passed.",
  );
}

main().catch((error) => {
  console.error(
    "\n❌ Persistence synchronization failed:",
    error,
  );

  process.exit(1);
});
