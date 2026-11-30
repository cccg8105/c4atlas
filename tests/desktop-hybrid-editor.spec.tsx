// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { parseC4ModelSchema } from "@c4atlas/core";
import {
  editorReducer,
  INITIAL_EDITOR_STATE
} from "../apps/desktop/src/renderer/state/editor-fsm.js";
import { App } from "../apps/desktop/src/renderer/App.js";
import type { C4AtlasDesktopApi } from "../apps/desktop/src/shared/ipc.js";

vi.mock("../apps/desktop/src/renderer/components/CodeSidePanel.js", () => ({
  CodeSidePanel: ({
    value,
    onChange
  }: {
    value: string;
    onChange: (val: string) => void;
  }) => (
    <textarea
      data-testid="mock-monaco-editor"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}));

beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get: () => 1024
  });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
    configurable: true,
    get: () => 768
  });
});

afterEach(() => {
  cleanup();
  delete window.c4atlasApi;
});

function createEditableModel() {
  return parseC4ModelSchema({
    projectName: "HybridDemo",
    elements: [
      { id: "sys", type: "SoftwareSystem", name: "Sistema Original", sensitivity: "internal" }
    ]
  });
}

describe("MOD-DESKTOP: FSM de Edicion Hibrida (UF-DESKTOP-001)", () => {
  it("cumple NoDoubleSubmit, PreserveDraftOnError y GuardUnsavedChangesOnClose", () => {
    const model = createEditableModel();
    let state = editorReducer(INITIAL_EDITOR_STATE, {
      type: "LOAD_SUCCESS",
      model,
      text: "projectName: HybridDemo\n"
    });
    expect(state.uiState).toBe("Idle");

    const editedModel = { ...model, projectName: "HybridEdited" };
    state = editorReducer(state, {
      type: "EDIT_MODEL",
      model: editedModel,
      text: "projectName: HybridEdited\n"
    });
    expect(state.uiState).toBe("Dirty");
    expect(state.hasUnsavedChanges).toBe(true);

    // NoDoubleSubmit
    state = editorReducer(state, { type: "SUBMIT_START" });
    expect(state.uiState).toBe("Submitting");
    const ignored = editorReducer(state, { type: "SUBMIT_START" });
    expect(ignored).toBe(state);

    // PreserveDraftOnError
    state = editorReducer(state, { type: "SUBMIT_ERROR", error: "Error de validacion" });
    expect(state.uiState).toBe("DirtyError");
    expect(state.draftModel?.projectName).toBe("HybridEdited");
    expect(state.draftText).toBe("projectName: HybridEdited\n");

    // GuardUnsavedChangesOnClose
    state = editorReducer(state, { type: "REQUEST_CLOSE" });
    expect(state.uiState).toBe("ConfirmingClose");
    state = editorReducer(state, { type: "CANCEL_CLOSE" });
    expect(state.uiState).toBe("DirtyError");
  });
});

describe("MOD-DESKTOP: Edicion Hibrida Bidireccional y Guardado IPC (REQ-DESK-DESKTOP-004)", () => {
  it("sincroniza ElementInspector con CodeSidePanel YAML y guarda via Ctrl+S", async () => {
    const model = createEditableModel();
    const saveMock = vi.fn().mockImplementation(async (_root, nextModel) => ({
      projectRoot: "/repos/hybrid",
      filePath: "c4atlas.yaml",
      model: nextModel,
      nodesIndexed: nextModel.elements.length,
      edgesIndexed: nextModel.relations.length
    }));

    const api: C4AtlasDesktopApi = {
      openRepository: vi.fn().mockResolvedValue({
        projectRoot: "/repos/hybrid",
        filePath: "c4atlas.yaml",
        model,
        nodesIndexed: 1,
        edgesIndexed: 0
      }),
      loadModel: vi.fn(),
      saveModel: saveMock,
      runExport: vi.fn(),
      toggleMcp: vi.fn(),
      queryDependencies: vi.fn(),
      filterElements: vi.fn().mockResolvedValue({ matchingElementIds: [], relationIds: [] }),
      getSystemTheme: vi.fn().mockResolvedValue("light")
    };
    window.c4atlasApi = api;

    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: /Abrir Repositorio/i })[0]!);
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-sys")).toBeTruthy();
    });

    // Abrir panel de codigo Monaco
    fireEvent.click(screen.getByRole("button", { name: /Alternar editor de codigo/i }));
    const monaco = screen.getByTestId("mock-monaco-editor") as HTMLTextAreaElement;
    expect(monaco.value).toContain("Sistema Original");

    // Editar en ElementInspector y verificar sincronizacion hacia YAML
    fireEvent.click(screen.getByTestId("c4-node-sys"));
    const nameInput = screen.getByLabelText("Nombre") as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Sistema Actualizado" } });

    expect(screen.getByTestId("dirty-indicator")).toBeTruthy();
    expect((screen.getByTestId("mock-monaco-editor") as HTMLTextAreaElement).value).toContain(
      "Sistema Actualizado"
    );

    // Guardar con Ctrl+S
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });
    await waitFor(() => {
      expect(saveMock).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId("dirty-indicator")).toBeNull();
    });
  });
});
