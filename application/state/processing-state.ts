import type { AppState, ProcessingStage } from "./app-state";

export function updateProcessingStage(
  state: AppState,
  stage: ProcessingStage,
  message?: string,
): AppState {
  return {
    ...state,
    processingStatus: {
      stage,
      ...(message ? { message } : {}),
    },
  };
}