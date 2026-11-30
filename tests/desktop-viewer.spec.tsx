// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { parseC4ModelSchema } from "@c4atlas/core";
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

import { App } from "../apps/desktop/src/renderer/App.js";

afterEach(() => {
  cleanup();
  delete window.c4atlasApi;
});

function createViewerModel() {
  return parseC4ModelSchema({
    projectName: "ViewerDemo",
    elements: [
      { id: "user", type: "Person", name: "Arquitecto", tags: ["actor"] },
      {
        id: "atlas",
        type: "SoftwareSystem",
        name: "C4Atlas System",
        ownerTeam: "architecture",
        tags: ["core"]
      },
      {
        id: "ui",
        type: "Container",
        name: "Desktop UI",
        parentId: "atlas",
        technology: "React",
        ownerTeam: "frontend",
        tags: ["ui"]
      },
      {
        id: "graph",
        type: "Container",
        name: "Graph Engine",
        parentId: "atlas",
        technology: "LadybugDB",
        ownerTeam: "platform",
        tags: ["db"]
      },
      {
        id: "cypher",
        type: "Component",
        name: "Cypher Runner",
        parentId: "graph",
        technology: "TypeScript",
        ownerTeam: "platform",
        tags: ["db"]
      }
    ],
    relations: [
      { id: "r1", sourceId: "user", targetId: "atlas", description: "Usa" },
      { id: "r2", sourceId: "ui", targetId: "graph", description: "Consulta" }
    ]
  });
}

function setupMockApi(filterImpl?: C4AtlasDesktopApi["filterElements"]): C4AtlasDesktopApi {
  const model = createViewerModel();
  const api: C4AtlasDesktopApi = {
    openRepository: vi.fn().mockResolvedValue({
      projectRoot: "/repos/viewer-demo",
      filePath: "c4atlas.yaml",
      model,
      nodesIndexed: model.elements.length,
      edgesIndexed: model.relations.length
    }),
    loadModel: vi.fn(),
    saveModel: vi.fn(),
    runExport: vi.fn(),
    toggleMcp: vi.fn(),
    queryDependencies: vi.fn(),
    filterElements:
      filterImpl ??
      vi.fn().mockResolvedValue({
        matchingElementIds: ["graph"],
        relationIds: []
      }),
    getSystemTheme: vi.fn().mockResolvedValue("light")
  };
  window.c4atlasApi = api;
  return api;
}

describe("MOD-DESKTOP: Visor Interactivo C4, Drill-down y Filtros (REQ-DESK-DESKTOP-002)", () => {
  it("renderiza nivel Contexto, permite drill-down con doble clic y volver con BreadcrumbNav", async () => {
    setupMockApi();
    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /Abrir Repositorio/i })[0]!);

    await waitFor(() => {
      expect(screen.getByTestId("c4-node-atlas")).toBeTruthy();
      expect(screen.getByTestId("c4-node-user")).toBeTruthy();
    });
    expect(screen.queryByTestId("c4-node-ui")).toBeNull();

    // Clic selecciona en el Inspector
    fireEvent.click(screen.getByTestId("c4-node-atlas"));
    const inspector = screen.getByLabelText("Inspector de elemento");
    expect(within(inspector).getByDisplayValue("architecture")).toBeTruthy();

    // Doble clic en SoftwareSystem desciende a sus Contenedores
    fireEvent.doubleClick(screen.getByTestId("c4-node-atlas"));
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-ui")).toBeTruthy();
      expect(screen.getByTestId("c4-node-graph")).toBeTruthy();
    });

    // Doble clic en Container desciende a sus Componentes
    fireEvent.doubleClick(screen.getByTestId("c4-node-graph"));
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-cypher")).toBeTruthy();
    });

    // Regresar al nivel Contexto desde BreadcrumbNav
    fireEvent.click(screen.getByRole("button", { name: /Contexto/i }));
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-atlas")).toBeTruthy();
    });
  });

  it("filtra elementos via IPC filterElements y muestra estado vacio con Limpiar filtros", async () => {
    const filterMock = vi
      .fn()
      .mockResolvedValueOnce({ matchingElementIds: ["graph"], relationIds: [] })
      .mockResolvedValueOnce({ matchingElementIds: [], relationIds: [] });

    setupMockApi(filterMock);
    render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: /Abrir Repositorio/i })[0]!);
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-atlas")).toBeTruthy();
    });

    const techSelect = screen.getByLabelText("Filtrar por tecnologia");
    fireEvent.change(techSelect, { target: { value: "LadybugDB" } });

    await waitFor(() => {
      expect(filterMock).toHaveBeenCalledWith({ technology: "LadybugDB" });
      expect(screen.getByTestId("c4-node-graph")).toBeTruthy();
      expect(screen.queryByTestId("c4-node-ui")).toBeNull();
    });

    const teamSelect = screen.getByLabelText("Filtrar por equipo");
    fireEvent.change(teamSelect, { target: { value: "frontend" } });

    await waitFor(() => {
      expect(screen.getByText(/Sin coincidencias para los filtros activos/)).toBeTruthy();
    });

    fireEvent.click(screen.getAllByRole("button", { name: /Limpiar filtros/i })[0]!);
    await waitFor(() => {
      expect(screen.getByTestId("c4-node-atlas")).toBeTruthy();
    });
  });
});
