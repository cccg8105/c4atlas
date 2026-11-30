// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { parseC4ModelSchema } from "@c4atlas/core";
import { App } from "../apps/desktop/src/renderer/App.js";
import type { C4AtlasDesktopApi } from "../apps/desktop/src/shared/ipc.js";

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

function createExportUiModel() {
  return parseC4ModelSchema({
    projectName: "ExportUiDemo",
    elements: [
      { id: "sys", type: "SoftwareSystem", name: "Sistema Publico", sensitivity: "public" },
      { id: "sec", type: "Container", name: "Vault", parentId: "sys", sensitivity: "restricted" }
    ]
  });
}

describe("MOD-DESKTOP: Dialogo UI de Exportacion, Privacidad y Control MCP (REQ-DESK-DESKTOP-005)", () => {
  it("abre dialogo con Ctrl+E, ejecuta runExport con excludeRestricted y alterna MCP", async () => {
    const model = createExportUiModel();
    const runExportMock = vi.fn().mockResolvedValue({
      generatedPaths: ["docs/diagrams/ctx.svg", "docs/diagrams/ctx.mmd", "docs/diagrams/architecture.llm.md"],
      redactedCount: 1
    });
    const toggleMcpMock = vi.fn().mockResolvedValue({
      active: true,
      commandHint: 'c4atlas mcp --dir "/repos/export-ui"'
    });

    const api: C4AtlasDesktopApi = {
      openRepository: vi.fn().mockResolvedValue({
        projectRoot: "/repos/export-ui",
        filePath: "c4atlas.yaml",
        model,
        nodesIndexed: 2,
        edgesIndexed: 0
      }),
      loadModel: vi.fn(),
      saveModel: vi.fn(),
      runExport: runExportMock,
      toggleMcp: toggleMcpMock,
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

    // Abrir con Ctrl+E
    fireEvent.keyDown(window, { key: "e", ctrlKey: true });
    expect(screen.getByTestId("export-privacy-dialog")).toBeTruthy();

    // Seleccionar tambien RAG Markdown
    fireEvent.click(screen.getByLabelText(/RAG Markdown/i));

    // Ejecutar exportacion
    fireEvent.click(screen.getByRole("button", { name: /^Exportar$/i }));
    await waitFor(() => {
      expect(runExportMock).toHaveBeenCalledWith({
        projectRoot: "/repos/export-ui",
        model,
        outputDir: "docs/diagrams",
        formats: ["svg", "mermaid", "llm-md"],
        excludeRestricted: true
      });
      expect(screen.getByText(/Exportados 3 archivos \(1 elementos redactados\)/)).toBeTruthy();
    });

    // Alternar servidor MCP local
    fireEvent.click(screen.getByLabelText("Activar servidor MCP local"));
    await waitFor(() => {
      expect(toggleMcpMock).toHaveBeenCalledWith("/repos/export-ui", true);
      expect(screen.getByText("MCP Activo")).toBeTruthy();
    });

    // Cerrar con Escape
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("export-privacy-dialog")).toBeNull();
    });
  });
});
