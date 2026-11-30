import type { C4Model } from "@c4atlas/core";

export type EditorUIState =
  | "Idle"
  | "Dirty"
  | "Submitting"
  | "DirtyError"
  | "ConfirmingClose";

export interface EditorState {
  uiState: EditorUIState;
  hasUnsavedChanges: boolean;
  draftModel: C4Model | null;
  draftText: string;
  syntaxError: string | null;
  submitError: string | null;
}

export type EditorAction =
  | { type: "LOAD_SUCCESS"; model: C4Model; text: string }
  | { type: "EDIT_MODEL"; model: C4Model; text: string }
  | { type: "EDIT_TEXT"; text: string; parsedModel: C4Model | null; syntaxError: string | null }
  | { type: "SUBMIT_START" }
  | { type: "SUBMIT_SUCCESS"; model: C4Model; text: string }
  | { type: "SUBMIT_ERROR"; error: string }
  | { type: "REQUEST_CLOSE" }
  | { type: "CANCEL_CLOSE" }
  | { type: "DISCARD_CHANGES"; model: C4Model; text: string };

export const INITIAL_EDITOR_STATE: EditorState = {
  uiState: "Idle",
  hasUnsavedChanges: false,
  draftModel: null,
  draftText: "",
  syntaxError: null,
  submitError: null
};

/**
 * Maquina de estados finita de edicion hibrida (UF-DESKTOP-001):
 * - NoDoubleSubmit: ignora SUBMIT_START cuando uiState === "Submitting".
 * - PreserveDraftOnError: conserva draftModel y draftText intactos ante SUBMIT_ERROR.
 * - GuardUnsavedChangesOnClose: transiciona a ConfirmingClose si hasUnsavedChanges === true.
 */
export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "LOAD_SUCCESS":
      return {
        uiState: "Idle",
        hasUnsavedChanges: false,
        draftModel: action.model,
        draftText: action.text,
        syntaxError: null,
        submitError: null
      };

    case "EDIT_MODEL":
      if (state.uiState === "Submitting") {
        return state;
      }
      return {
        ...state,
        uiState: "Dirty",
        hasUnsavedChanges: true,
        draftModel: action.model,
        draftText: action.text,
        syntaxError: null,
        submitError: null
      };

    case "EDIT_TEXT":
      if (state.uiState === "Submitting") {
        return state;
      }
      return {
        ...state,
        uiState: action.syntaxError ? "DirtyError" : "Dirty",
        hasUnsavedChanges: true,
        draftText: action.text,
        draftModel: action.parsedModel ?? state.draftModel,
        syntaxError: action.syntaxError,
        submitError: null
      };

    case "SUBMIT_START":
      // Invariante NoDoubleSubmit
      if (state.uiState === "Submitting" || !state.hasUnsavedChanges || state.syntaxError) {
        return state;
      }
      return {
        ...state,
        uiState: "Submitting",
        submitError: null
      };

    case "SUBMIT_SUCCESS":
      return {
        uiState: "Idle",
        hasUnsavedChanges: false,
        draftModel: action.model,
        draftText: action.text,
        syntaxError: null,
        submitError: null
      };

    case "SUBMIT_ERROR":
      // Invariante PreserveDraftOnError: mantiene draftModel y draftText intactos
      return {
        ...state,
        uiState: "DirtyError",
        hasUnsavedChanges: true,
        submitError: action.error
      };

    case "REQUEST_CLOSE":
      if (!state.hasUnsavedChanges) {
        return state;
      }
      return {
        ...state,
        uiState: "ConfirmingClose"
      };

    case "CANCEL_CLOSE":
      if (state.uiState !== "ConfirmingClose") {
        return state;
      }
      return {
        ...state,
        uiState: state.syntaxError || state.submitError ? "DirtyError" : "Dirty"
      };

    case "DISCARD_CHANGES":
      return {
        uiState: "Idle",
        hasUnsavedChanges: false,
        draftModel: action.model,
        draftText: action.text,
        syntaxError: null,
        submitError: null
      };

    default:
      return state;
  }
}
