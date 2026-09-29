import { initialAppState } from "./initial-app-state";
import type { AppState } from "./app-state";

export class AppStateManager {
  private state: AppState;

  constructor(initialState: AppState = initialAppState) {
    this.state = initialState;
  }

  getState(): AppState {
    return this.state;
  }

  setState(state: AppState): void {
    this.state = state;
  }

  updateState(
    updater: (currentState: AppState) => AppState,
  ): AppState {
    this.state = updater(this.state);
    return this.state;
  }
}