// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { parseC4ModelSchema } from "@c4atlas/core";
import { computeC4Layout } from "../apps/desktop/src/renderer/layout/elk-layout.js";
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
  delete (window as unknown as { c4atlasApi?: C4AtlasDesktopApi }).c4atlasApi;
});

function createBaseModel() {
  return parseC4ModelSchema({
    schemaVersion: "1.0.0",
    projectName: "Mi Plataforma",
    elements: [
      {
        id: "mi-plataforma",
        type: "SoftwareSystem",
        name: "Mi Plataforma",
        description: "Sistema principal",
        tags: [],
        external: false,
        sensitivity: "internal"
      }
    ],
    relations: [],
    views: [
      {
        id: "ctx-main",
        title: "Contexto - Mi Plataforma",
        type: "context",
        includeTags: [],
        excludeTags: [],
        steps: []
      }
    ]
  });
}

describe("Creador Manual de Diagramas (REQ-DESK-DESKTOP-006)", () => {
  it("crea proyecto nuevo, agrega elementos por nivel con auto-drill-down y confirma eliminacion en cascada", async () => {
    const initialModel = createBaseModel();
    const createProjectMock = vi.fn(async (projectName: string) => ({
      projectRoot: "/tmp/mi-plataforma",
      filePath: "c4atlas.yaml",
      model: { ...initialModel, projectName },
      nodesIndexed: 1,
      edgesIndexed: 0
    }));
    const saveModelMock = vi.fn(async (_root, model) => ({
      projectRoot: "/tmp/mi-plataforma",
      filePath: "c4atlas.yaml",
      model,
      nodesIndexed: model.elements.length,
      edgesIndexed: model.relations.length
    }));

    (window as unknown as { c4atlasApi: C4AtlasDesktopApi }).c4atlasApi = {
      openRepository: vi.fn(async () => null),
      createProject: createProjectMock,
      loadModel: vi.fn(),
      saveModel: saveModelMock,
      runExport: vi.fn(),
      toggleMcp: vi.fn(),
      queryDependencies: vi.fn(),
      filterElements: vi.fn(),
      getSystemTheme: vi.fn(async () => "light" as const)
    };

    render(<App />);

    // 1. Crear proyecto nuevo desde bienvenida
    const newProjectBtns = screen.getAllByRole("button", {
      name: /Nuevo Proyecto \/ Diagrama/i
    });
    fireEvent.click(newProjectBtns[0]!);

    const projectNameInput = screen.getByLabelText("Nombre del proyecto");
    fireEvent.change(projectNameInput, { target: { value: "Mi Plataforma" } });
    fireEvent.click(screen.getByRole("button", { name: "Seleccionar carpeta y crear" }));

    await waitFor(() => {
      expect(createProjectMock).toHaveBeenCalledWith("Mi Plataforma");
    });

    // 2. Barra contextual en nivel context: crear Persona
    const toolbar = await screen.findByRole("toolbar", {
      name: "Creacion contextual C4"
    });
    expect(toolbar).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Persona" }));

    await waitFor(() => {
      expect(screen.getByText("Nueva Persona (Person)")).toBeTruthy();
    });

    // 3. Crear relacion entre Nueva Persona y Mi Plataforma
    fireEvent.click(screen.getByRole("button", { name: "Relacion" }));
    const relDialog = screen.getByRole("dialog", { name: "Nueva Relacion C4" });
    fireEvent.change(within(relDialog).getByLabelText("Descripcion"), {
      target: { value: "Consulta arquitectura" }
    });
    fireEvent.click(within(relDialog).getByRole("button", { name: "Crear relacion" }));

    // 4. Doble clic en Mi Plataforma para auto-crear vista container y navegar al nivel Contenedor
    const systemNode = await screen.findByTestId("c4-node-mi-plataforma");
    fireEvent.doubleClick(systemNode);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Contenedor" })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Contenedor" }));
    await waitFor(() => {
      expect(screen.getByText("Nuevo Contenedor (Container)")).toBeTruthy();
    });

    // 5. Volver a Contexto, seleccionar Mi Plataforma y eliminar con confirmacion en cascada
    fireEvent.click(screen.getByRole("button", { name: /Contexto/i }));
    fireEvent.click(screen.getByRole("button", { name: "Mi Plataforma (SoftwareSystem)" }));
    fireEvent.click(screen.getByRole("button", { name: "Eliminar elemento" }));

    const cascadeDialog = await screen.findByRole("dialog", {
      name: "Confirmar eliminacion en cascada"
    });
    expect(cascadeDialog.textContent).toContain("Nuevo Contenedor (Container)");
    expect(cascadeDialog.textContent).toContain("Contenedores - Mi Plataforma");

    fireEvent.click(screen.getByRole("button", { name: "Confirmar eliminacion" }));

    await waitFor(() => {
      expect(screen.queryByText("Nuevo Contenedor (Container)")).toBeNull();
    });

    // 6. Guardar cambios explicitamente con Ctrl+S
    expect(screen.getByTestId("dirty-indicator")).toBeTruthy();
    fireEvent.keyDown(window, { key: "s", ctrlKey: true });

    await waitFor(() => {
      expect(saveModelMock).toHaveBeenCalledTimes(1);
    });
  });

  it("aplica tema oscuro en controles del lienzo y configura flechas dirigidas en aristas", async () => {
    const model = createBaseModel();
    const layout = await computeC4Layout(
      model.elements,
      [
        {
          id: "rel-1",
          sourceId: "mi-plataforma",
          targetId: "mi-plataforma",
          description: "Usa",
          tags: [],
          sensitivity: "internal"
        }
      ],
      new Map()
    );
    expect(layout.edges[0]?.markerEnd).toEqual({ type: "arrowclosed" });

    (window as unknown as { c4atlasApi: C4AtlasDesktopApi }).c4atlasApi = {
      openRepository: vi.fn(async () => ({
        projectRoot: "/tmp/mi-plataforma",
        filePath: "c4atlas.yaml",
        model,
        nodesIndexed: 1,
        edgesIndexed: 0
      })),
      loadModel: vi.fn(),
      saveModel: vi.fn(),
      runExport: vi.fn(),
      toggleMcp: vi.fn(),
      queryDependencies: vi.fn(),
      filterElements: vi.fn(),
      getSystemTheme: vi.fn(async () => "light" as const)
    };

    const { container } = render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: /Abrir Repositorio/i })[0]!);

    await screen.findByTestId("c4-react-flow-wrapper");

    fireEvent.change(screen.getByLabelText("Selector de tema"), {
      target: { value: "dark" }
    });

    await waitFor(() => {
      expect(container.querySelector(".react-flow.dark")).toBeTruthy();
    });
  });
});
