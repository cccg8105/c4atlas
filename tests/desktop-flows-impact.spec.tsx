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

function createFlowAndImpactModel() {
  return parseC4ModelSchema({
    projectName: "FlowImpactDemo",
    elements: [
      { id: "user", type: "Person", name: "Usuario" },
      { id: "api", type: "SoftwareSystem", name: "API Gateway" },
      { id: "db", type: "SoftwareSystem", name: "Database" }
    ],
    relations: [
      { id: "r1", sourceId: "user", targetId: "api", description: "Envia peticion" },
      { id: "r2", sourceId: "api", targetId: "db", description: "Consulta datos" }
    ],
    views: [
      {
        id: "flow_login",
        title: "Flujo Login",
        type: "dynamic",
        steps: [
          { order: 1, sourceId: "user", targetId: "api", description: "Login", protocol: "HTTPS" },
          { order: 2, sourceId: "api", targetId: "db", description: "Verifica usuario", protocol: "SQL" }
        ]
      }
    ]
  });
}

function setupMockApi(queryDepsMock?: C4AtlasDesktopApi["queryDependencies"]): C4AtlasDesktopApi {
  const model = createFlowAndImpactModel();
  const api: C4AtlasDesktopApi = {
    openRepository: vi.fn().mockResolvedValue({
      projectRoot: "/repos/flow-demo",
      filePath: "c4atlas.yaml",
      model,
      nodesIndexed: 3,
      edgesIndexed: 2
    }),
    loadModel: vi.fn(),
    saveModel: vi.fn(),
    runExport: vi.fn(),
    toggleMcp: vi.fn(),
    queryDependencies:
      queryDepsMock ??
      vi.fn().mockResolvedValue({
        matchingElementIds: ["db"],
        relationIds: ["r2"]
      }),
    filterElements: vi.fn().mockResolvedValue({ matchingElementIds: [], relationIds: [] }),
    getSystemTheme: vi.fn().mockResolvedValue("light")
  };
  window.c4atlasApi = api;
  return api;
}

describe("MOD-DESKTOP: Flujos Dinamicos y Analisis de Impacto (REQ-DESK-DESKTOP-003)", () => {
  it("reproduce pasos dinamicos con botones y atajos ArrowRight, ArrowLeft y Escape", async () => {
    setupMockApi();
    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /Abrir Repositorio/i })[0]!);
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-user")).toBeTruthy();
    });

    const flowSelect = screen.getByLabelText("Selector de flujo dinamico");
    fireEvent.change(flowSelect, { target: { value: "flow_login" } });

    await waitFor(() => {
      expect(screen.getByTestId("dynamic-flow-player")).toBeTruthy();
      expect(screen.getByText(/Paso 1 de 2:/)).toBeTruthy();
      expect(screen.getByTestId("c4-node-user").getAttribute("data-highlighted")).toBe("true");
      expect(screen.getByTestId("c4-node-db").getAttribute("data-dimmed")).toBe("true");
    });

    fireEvent.keyDown(window, { key: "ArrowRight" });
    await waitFor(() => {
      expect(screen.getByText(/Paso 2 de 2:/)).toBeTruthy();
      expect(screen.getByTestId("c4-node-db").getAttribute("data-highlighted")).toBe("true");
      expect(screen.getByTestId("c4-node-user").getAttribute("data-dimmed")).toBe("true");
    });

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    await waitFor(() => {
      expect(screen.getByText(/Paso 1 de 2:/)).toBeTruthy();
    });

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("dynamic-flow-player")).toBeNull();
    });
  });

  it("ejecuta analisis de impacto Cypher via IPC y resalta nodos afectados", async () => {
    const queryMock = vi.fn().mockResolvedValue({
      matchingElementIds: ["db"],
      relationIds: ["r2"]
    });
    setupMockApi(queryMock);
    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /Abrir Repositorio/i })[0]!);
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-api")).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId("c4-node-api"));
    fireEvent.click(screen.getByRole("button", { name: "Saliente" }));

    await waitFor(() => {
      expect(queryMock).toHaveBeenCalledWith({
        targetElementId: "api",
        direction: "outbound",
        maxDepth: 5
      });
      expect(screen.getByTestId("impact-overlay-banner")).toBeTruthy();
      expect(screen.getByTestId("c4-node-api").getAttribute("data-highlighted")).toBe("true");
      expect(screen.getByTestId("c4-node-db").getAttribute("data-highlighted")).toBe("true");
      expect(screen.getByTestId("c4-node-user").getAttribute("data-dimmed")).toBe("true");
    });

    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByTestId("impact-overlay-banner")).toBeNull();
    });
  });
});
